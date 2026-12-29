/* =========================================================
   WARUNG MOZZA — Firebase Auth & Cloud Firestore Adapter
   Seamless dual-mode:
   1. Offline / Local Demo Mode (default, works out of the box)
   2. Online Firebase Mode (real-time multi-device sync)
   ========================================================= */

(function () {
  window.WM = window.WM || {};

  const FIREBASE_CONFIG_KEY = 'wm_firebase_config_v1';
  const COLLECTIONS = [
    'users', 'categories', 'products', 'inventory',
    'stock_movements', 'ingredients', 'transactions',
    'transaction_details', 'expenses'
  ];

  // Optional: Isi objek di bawah jika ingin langsung terkoneksi Firebase saat deploy
  const DEFAULT_INLINE_CONFIG = null;

  const adapter = {
    mode: 'local', // 'local' | 'firebase'
    connected: false,
    config: null,
    app: null,
    auth: null,
    db: null,
    unsubscribers: [],
    lastError: null,
    onRemoteUpdate: null
  };

  adapter.getSavedConfig = function () {
    if (DEFAULT_INLINE_CONFIG && DEFAULT_INLINE_CONFIG.apiKey) {
      return DEFAULT_INLINE_CONFIG;
    }
    try {
      const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && parsed.apiKey && parsed.projectId) ? parsed : null;
    } catch (e) {
      return null;
    }
  };

  adapter.saveConfig = function (cfg) {
    if (!cfg) {
      localStorage.removeItem(FIREBASE_CONFIG_KEY);
      adapter.config = null;
      adapter.disconnect();
      return;
    }
    localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(cfg));
    adapter.config = cfg;
  };

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === '1') return resolve();
        existing.addEventListener('load', () => resolve());
        existing.addEventListener('error', () => reject(new Error('Gagal memuat ' + src)));
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = () => reject(new Error('Gagal memuat SDK Firebase (periksa koneksi internet).'));
      document.head.appendChild(s);
    });
  }

  adapter.ensureSdkLoaded = async function () {
    if (window.firebase && window.firebase.firestore && window.firebase.auth) return;
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    await loadScript(base + 'firebase-app-compat.js');
    await loadScript(base + 'firebase-auth-compat.js');
    await loadScript(base + 'firebase-firestore-compat.js');
  };

  adapter.connect = async function (configOverride) {
    const cfg = configOverride || adapter.getSavedConfig();
    if (!cfg || !cfg.apiKey || !cfg.projectId) {
      adapter.mode = 'local';
      adapter.connected = false;
      return { ok: false, reason: 'Konfigurasi Firebase belum diisi.' };
    }
    try {
      await adapter.ensureSdkLoaded();
      if (window.firebase.apps && window.firebase.apps.length) {
        adapter.app = window.firebase.apps[0];
      } else {
        adapter.app = window.firebase.initializeApp(cfg);
      }
      adapter.auth = window.firebase.auth();
      adapter.db = window.firebase.firestore();
      try {
        await adapter.db.enablePersistence({ synchronizeTabs: true });
      } catch (pErr) {
        // Ignore multi-tab or unsupported persistence warnings
      }
      adapter.config = cfg;
      adapter.mode = 'firebase';
      adapter.connected = true;
      adapter.lastError = null;
      return { ok: true };
    } catch (err) {
      adapter.mode = 'local';
      adapter.connected = false;
      adapter.lastError = err.message || String(err);
      return { ok: false, reason: adapter.lastError };
    }
  };

  adapter.disconnect = function () {
    adapter.unsubscribers.forEach((unsub) => {
      try { unsub(); } catch (e) {}
    });
    adapter.unsubscribers = [];
    adapter.mode = 'local';
    adapter.connected = false;
  };

  adapter.subscribeAll = function (onUpdate) {
    if (!adapter.connected || !adapter.db) return;
    adapter.unsubscribers.forEach((u) => { try { u(); } catch (e) {} });
    adapter.unsubscribers = [];
    adapter.onRemoteUpdate = onUpdate;

    COLLECTIONS.forEach((colName) => {
      const unsub = adapter.db.collection(colName).onSnapshot(
        (snapshot) => {
          const docs = [];
          snapshot.forEach((doc) => {
            docs.push(Object.assign({ id: doc.id }, doc.data()));
          });
          if (docs.length > 0 && typeof onUpdate === 'function') {
            onUpdate(colName, docs);
          }
        },
        (err) => {
          console.warn('[Warung Mozza Firestore]', colName, err.message);
        }
      );
      adapter.unsubscribers.push(unsub);
    });

    const settingsUnsub = adapter.db.collection('settings').doc('store').onSnapshot(
      (doc) => {
        if (doc.exists && typeof onUpdate === 'function') {
          onUpdate('settings', doc.data());
        }
      },
      () => {}
    );
    adapter.unsubscribers.push(settingsUnsub);
  };

  adapter.putDoc = async function (colName, docData) {
    if (!adapter.connected || !adapter.db || !docData || !docData.id) return;
    try {
      await adapter.db.collection(colName).doc(docData.id).set(docData, { merge: true });
    } catch (err) {
      console.warn('[Firestore putDoc]', colName, err.message);
    }
  };

  adapter.deleteDoc = async function (colName, id) {
    if (!adapter.connected || !adapter.db || !id) return;
    try {
      await adapter.db.collection(colName).doc(id).delete();
    } catch (err) {
      console.warn('[Firestore deleteDoc]', colName, err.message);
    }
  };

  adapter.saveSettings = async function (settingsObj) {
    if (!adapter.connected || !adapter.db) return;
    try {
      await adapter.db.collection('settings').doc('store').set(settingsObj, { merge: true });
    } catch (err) {
      console.warn('[Firestore saveSettings]', err.message);
    }
  };

  adapter.pushFullStateToCloud = async function (state) {
    if (!adapter.connected || !adapter.db) {
      throw new Error('Firebase belum terhubung.');
    }
    const batchSize = 400;
    let ops = [];

    COLLECTIONS.forEach((colName) => {
      const list = state[colName] || [];
      list.forEach((item) => {
        if (item && item.id) {
          ops.push({ colName, id: item.id, data: item });
        }
      });
    });

    for (let i = 0; i < ops.length; i += batchSize) {
      const batch = adapter.db.batch();
      ops.slice(i, i + batchSize).forEach((op) => {
        batch.set(adapter.db.collection(op.colName).doc(op.id), op.data, { merge: true });
      });
      await batch.commit();
    }
    await adapter.db.collection('settings').doc('store').set(state.settings || {}, { merge: true });
    return ops.length + 1;
  };

  adapter.COLLECTIONS = COLLECTIONS;
  WM.Firebase = adapter;
})();
