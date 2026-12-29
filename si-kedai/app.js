/* =========================================================
   WARUNG MOZZA — Core Application Router, Store & UI Engine
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  WM.views = WM.views || {};
  WM.cart = [];
  WM.currentUser = null;
  WM.currentView = 'dashboard';

  const STORAGE_KEY = 'wm_app_state_v1';
  const SESSION_KEY = 'wm_session_user_id_v1';

  const ICONS = {
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    pos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="7" y1="15" x2="11" y2="15"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M8 11h8"/><path d="M8 15h5"/></svg>',
    expense: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    trending: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09c-.658.003-1.25.396-1.51 1Z"/></svg>',
    database: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>'
  };

  WM.icon = function (name) {
    return ICONS[name] || '';
  };

  const NAV_META = [
    { section: 'MENU UTAMA' },
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', subtitle: 'Ringkasan omzet, keuntungan & aktivitas harian' },
    { id: 'pos', label: 'Kasir / POS', icon: 'pos', subtitle: 'Pilih menu, atur keranjang & cetak struk cepat' },
    { id: 'products', label: 'Produk & Menu', icon: 'box', subtitle: 'Kelola data makanan, minuman, harga & resep' },
    { id: 'categories', label: 'Kategori', icon: 'tag', subtitle: 'Pengelompokan makanan, minuman & snack' },
    { id: 'stock', label: 'Stok & Persediaan', icon: 'layers', subtitle: 'Stok masuk, keluar & peringatan stok menipis', badgeKey: 'lowProducts' },
    { id: 'ingredients', label: 'Bahan Baku', icon: 'layers', subtitle: 'Persediaan bahan & pemakaian resep otomatis', badgeKey: 'lowIngredients' },
    { id: 'transactions', label: 'Riwayat Transaksi', icon: 'receipt', subtitle: 'Pencarian nota, detail & cetak ulang struk' },
    { id: 'expenses', label: 'Pengeluaran', icon: 'expense', subtitle: 'Pencatatan belanja bahan & biaya operasional' },
    { id: 'reports', label: 'Laporan Penjualan', icon: 'trending', subtitle: 'Laporan harian, mingguan, bulanan & laba bersih' },
    { section: 'PENGATURAN' },
    { id: 'users', label: 'Karyawan & Akses', icon: 'users', subtitle: 'Data akun Owner, Admin, Kasir & hak akses' },
    { id: 'settings', label: 'Pengaturan', icon: 'settings', subtitle: 'Profil usaha, printer thermal & Firebase online' },
    { id: 'backup', label: 'Backup Data', icon: 'database', subtitle: 'Pencadangan, restore & ekspor laporan' }
  ];

  /* ---------- STATE & PERSISTENCE ---------- */
  WM.loadState = function () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.users)) {
          WM.state = Object.assign(WM.createSeedData(), parsed);
          return;
        }
      }
    } catch (e) {
      console.warn('Gagal membaca state lokal:', e);
    }
    WM.state = WM.createSeedData();
    WM.saveState();
  };

  WM.saveState = function () {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(WM.state));
    } catch (e) {
      WM.toast('Penyimpanan lokal hampir penuh. Pertimbangkan backup atau hapus gambar besar.', 'warning');
    }
  };

  WM.persistDoc = function (colName, doc) {
    if (WM.Firebase && WM.Firebase.connected) WM.Firebase.putDoc(colName, doc);
  };
  WM.deleteDoc = function (colName, id) {
    if (WM.Firebase && WM.Firebase.connected) WM.Firebase.deleteDoc(colName, id);
  };
  WM.persistSettings = function () {
    if (WM.Firebase && WM.Firebase.connected) WM.Firebase.saveSettings(WM.state.settings);
  };

  WM.handleRemoteUpdate = function (colName, payload) {
    if (colName === 'settings' && payload) {
      WM.state.settings = Object.assign({}, WM.state.settings, payload);
    } else if (Array.isArray(payload)) {
      WM.state[colName] = payload;
    }
    WM.saveState();
    WM.updateSidebarBadges();
    if (WM.currentUser && WM.views[WM.currentView]) {
      // Avoid interrupting typing in active forms/POS search
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) {
        WM.views[WM.currentView](document.getElementById('view-container'));
      }
    }
  };

  /* ---------- TOAST & MODAL HELPERS ---------- */
  WM.toast = function (message, type) {
    const root = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  };

  WM.openModal = function (opts) {
    const root = document.getElementById('modal-root');
    const dialog = document.getElementById('modal-dialog');
    dialog.className = 'modal-dialog' + (opts.size ? ' modal-' + opts.size : '');
    document.getElementById('modal-title').textContent = opts.title || '';
    document.getElementById('modal-body').innerHTML = opts.body || '';
    document.getElementById('modal-footer').innerHTML = opts.footer || '';
    root.classList.remove('hidden');
    if (typeof opts.onReady === 'function') opts.onReady();
  };

  WM.closeModal = function () {
    document.getElementById('modal-root').classList.add('hidden');
  };

  WM.confirmModal = function (message, onConfirm) {
    WM.openModal({
      title: 'Konfirmasi',
      size: 'sm',
      body: `<p style="margin:0;font-size:14.5px;line-height:1.6">${WM.esc(message)}</p>`,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-danger" id="confirm-yes-btn">Ya, Lanjutkan</button>
      `,
      onReady: () => {
        document.getElementById('confirm-yes-btn').onclick = () => {
          WM.closeModal();
          if (typeof onConfirm === 'function') onConfirm();
        };
      }
    });
  };

  WM.downloadCSV = function (filename, headers, rows) {
    const escapeCell = (c) => `"${String(c == null ? '' : c).replace(/"/g, '""')}"`;
    const csv = [headers.map(escapeCell).join(',')].concat(rows.map((r) => r.map(escapeCell).join(','))).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    WM.toast(`File ${filename} berhasil diunduh.`, 'success');
  };

  /* ---------- NAVIGATION & SIDEBAR ---------- */
  WM.renderSidebar = function () {
    const navEl = document.getElementById('sidebar-nav');
    const perm = WM.ROLE_PERMISSIONS[WM.currentUser.role];
    const allowed = new Set(perm.menus);

    let html = '';
    let pendingSection = null;
    NAV_META.forEach((item) => {
      if (item.section) {
        pendingSection = item.section;
        return;
      }
      if (!allowed.has(item.id)) return;
      if (pendingSection) {
        html += `<div class="nav-section-label">${pendingSection}</div>`;
        pendingSection = null;
      }
      html += `
        <button type="button" class="nav-item ${WM.currentView === item.id ? 'active' : ''}" data-nav="${item.id}" title="${WM.esc(item.label)}">
          ${WM.icon(item.icon)}
          <span class="nav-label">${WM.esc(item.label)}</span>
          ${item.badgeKey ? `<span class="nav-badge hidden" id="nav-badge-${item.badgeKey}">0</span>` : ''}
        </button>
      `;
    });
    navEl.innerHTML = html;
    WM.updateSidebarBadges();
  };

  WM.updateSidebarBadges = function () {
    if (!WM.state) return;
    const lowProd = WM.state.products.filter((p) => p.active !== false && p.stock <= p.minStock).length;
    const lowIng = WM.state.ingredients.filter((i) => i.stock <= i.minStock).length;
    const total = lowProd + lowIng;

    const prodBadge = document.getElementById('nav-badge-lowProducts');
    if (prodBadge) { prodBadge.textContent = lowProd; prodBadge.classList.toggle('hidden', lowProd === 0); }
    const ingBadge = document.getElementById('nav-badge-lowIngredients');
    if (ingBadge) { ingBadge.textContent = lowIng; ingBadge.classList.toggle('hidden', lowIng === 0); }

    const bellBadge = document.getElementById('alerts-badge');
    if (bellBadge) {
      bellBadge.textContent = total;
      bellBadge.classList.toggle('hidden', total === 0);
    }
  };

  WM.updateSyncUI = function () {
    const isOnline = WM.Firebase && WM.Firebase.connected;
    const topBtn = document.getElementById('topbar-sync-btn');
    const topLbl = document.getElementById('topbar-sync-label');
    const loginChip = document.getElementById('login-sync-status');

    if (topBtn) topBtn.classList.toggle('online', isOnline);
    if (topLbl) topLbl.textContent = isOnline ? 'Firebase Online' : 'Lokal Demo';
    if (loginChip) {
      loginChip.classList.toggle('online', isOnline);
      loginChip.lastElementChild.textContent = isOnline
        ? 'Terhubung ke Firebase Firestore'
        : 'Mode Demo Lokal (Siap Firebase)';
    }
  };

  WM.navigate = function (viewId) {
    if (!WM.currentUser) return;
    const perm = WM.ROLE_PERMISSIONS[WM.currentUser.role];
    if (!perm.menus.includes(viewId)) {
      WM.toast('Akses dibatasi untuk peran ' + perm.label + '.', 'warning');
      viewId = 'dashboard';
    }
    WM.currentView = viewId;
    window.location.hash = '#' + viewId;

    const meta = NAV_META.find((m) => m.id === viewId) || { label: 'Warung Mozza', subtitle: '' };
    document.getElementById('topbar-title').textContent = meta.label;
    document.getElementById('topbar-subtitle').textContent = meta.subtitle;

    document.querySelectorAll('.nav-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.nav === viewId);
    });

    // Close mobile sidebar
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebar-backdrop').classList.add('hidden');

    const vc = document.getElementById('view-container');
    vc.innerHTML = '';
    if (typeof WM.views[viewId] === 'function') {
      WM.views[viewId](vc);
    }
    window.scrollTo({ top: 0 });
  };

  /* ---------- AUTH ---------- */
  WM.loginWithUser = function (user) {
    WM.currentUser = user;
    sessionStorage.setItem(SESSION_KEY, user.id);

    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');

    document.getElementById('sidebar-store-name').textContent = WM.state.settings.storeName || 'Warung Mozza';
    document.getElementById('sidebar-user-avatar').textContent = WM.initials(user.name);
    document.getElementById('sidebar-user-name').textContent = user.name;
    document.getElementById('sidebar-user-role').textContent = WM.ROLE_PERMISSIONS[user.role].label;

    WM.renderSidebar();
    WM.updateSyncUI();

    const hashView = window.location.hash.replace('#', '');
    const startView = WM.ROLE_PERMISSIONS[user.role].menus.includes(hashView) ? hashView : 'dashboard';
    WM.navigate(startView);
  };

  WM.logout = function () {
    WM.currentUser = null;
    WM.cart = [];
    sessionStorage.removeItem(SESSION_KEY);
    document.getElementById('app-shell').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('login-error').classList.add('hidden');
  };

  function showAlertsModal() {
    const lowProds = WM.state.products.filter((p) => p.active !== false && p.stock <= p.minStock);
    const lowIngs = WM.state.ingredients.filter((i) => i.stock <= i.minStock);
    const perm = WM.ROLE_PERMISSIONS[WM.currentUser.role];

    WM.openModal({
      title: `Peringatan Stok Menipis (${lowProds.length + lowIngs.length})`,
      size: 'sm',
      body: (lowProds.length + lowIngs.length) === 0
        ? `<div class="empty-state" style="padding:20px"><div class="emoji">✅</div><h4>Semua stok aman!</h4><p>Tidak ada produk atau bahan baku di bawah batas minimum.</p></div>`
        : `
          <div class="list-stack">
            ${lowProds.map((p) => `
              <div class="list-row">
                <div><strong>${WM.esc(p.name)}</strong><div class="text-muted" style="font-size:12px">Produk • Min ${p.minStock} ${WM.esc(p.unit || '')}</div></div>
                <span class="badge ${p.stock <= 0 ? 'badge-rose' : 'badge-amber'}">Sisa ${p.stock}</span>
              </div>
            `).join('')}
            ${lowIngs.map((i) => `
              <div class="list-row">
                <div><strong>${WM.esc(i.name)}</strong><div class="text-muted" style="font-size:12px">Bahan Baku • Min ${i.minStock} ${WM.esc(i.unit)}</div></div>
                <span class="badge ${i.stock <= 0 ? 'badge-rose' : 'badge-amber'}">Sisa ${i.stock}</span>
              </div>
            `).join('')}
          </div>
        `,
      footer: perm.menus.includes('stock')
        ? `<button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Tutup</button><button type="button" class="btn btn-accent" onclick="WM.closeModal();WM.navigate('stock')">Kelola Stok</button>`
        : `<button type="button" class="btn btn-primary" onclick="WM.closeModal()">Tutup</button>`
    });
  }

  /* ---------- INIT ---------- */
  document.addEventListener('DOMContentLoaded', async () => {
    WM.loadState();

    // Date clock
    const updateDateLabel = () => {
      const el = document.getElementById('topbar-date');
      if (!el) return;
      el.textContent = new Date().toLocaleDateString('id-ID', {
        weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'
      });
    };
    updateDateLabel();

    // Try auto-connecting Firebase if config was saved
    if (WM.Firebase && WM.Firebase.getSavedConfig()) {
      const res = await WM.Firebase.connect();
      if (res.ok) WM.Firebase.subscribeAll(WM.handleRemoteUpdate);
    }
    WM.updateSyncUI();

    // Global delegated navigation clicks
    document.addEventListener('click', (e) => {
      const navTarget = e.target.closest('[data-nav]');
      if (navTarget && WM.currentUser) {
        e.preventDefault();
        WM.navigate(navTarget.dataset.nav);
      }
    });

    // Login events
    document.getElementById('login-form').onsubmit = (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pw = document.getElementById('login-password').value;
      const errBox = document.getElementById('login-error');
      const matched = WM.state.users.find((u) => u.email.toLowerCase() === email && u.password === pw);
      if (!matched) {
        errBox.textContent = 'Email atau password tidak sesuai. Coba gunakan akun demo di bawah.';
        errBox.classList.remove('hidden');
        return;
      }
      if (matched.active === false) {
        errBox.textContent = 'Akun ini sedang dinonaktifkan oleh Owner.';
        errBox.classList.remove('hidden');
        return;
      }
      errBox.classList.add('hidden');
      WM.loginWithUser(matched);
      WM.toast(`Selamat datang, ${matched.name}!`, 'success');
    };

    document.getElementById('toggle-login-pw').onclick = () => {
      const inp = document.getElementById('login-password');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    };

    document.querySelectorAll('[data-demo-email]').forEach((btn) => {
      btn.onclick = () => {
        const email = btn.dataset.demoEmail;
        const pw = btn.dataset.demoPw;
        document.getElementById('login-email').value = email;
        document.getElementById('login-password').value = pw;
        const matched = WM.state.users.find((u) => u.email.toLowerCase() === email);
        if (matched) {
          WM.loginWithUser(matched);
          WM.toast(`Masuk sebagai ${matched.name} (${WM.ROLE_PERMISSIONS[matched.role].label}).`, 'success');
        }
      };
    });

    // Shell controls
    document.getElementById('logout-btn').onclick = WM.logout;
    document.getElementById('sidebar-collapse-btn').onclick = () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    };
    document.getElementById('mobile-menu-btn').onclick = () => {
      document.getElementById('sidebar').classList.add('mobile-open');
      document.getElementById('sidebar-backdrop').classList.remove('hidden');
    };
    document.getElementById('sidebar-backdrop').onclick = () => {
      document.getElementById('sidebar').classList.remove('mobile-open');
      document.getElementById('sidebar-backdrop').classList.add('hidden');
    };
    document.getElementById('alerts-btn').onclick = showAlertsModal;
    document.getElementById('topbar-sync-btn').onclick = () => {
      if (WM.ROLE_PERMISSIONS[WM.currentUser.role].menus.includes('settings')) {
        WM.navigate('settings');
      } else {
        WM.toast(WM.Firebase.connected ? 'Terhubung real-time ke Firebase.' : 'Berjalan pada Mode Lokal Demo.', 'success');
      }
    };

    // Modal close handlers
    document.getElementById('modal-close-btn').onclick = WM.closeModal;
    document.getElementById('modal-backdrop').onclick = WM.closeModal;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') WM.closeModal();
    });

    // Restore active session
    const savedUid = sessionStorage.getItem(SESSION_KEY);
    if (savedUid) {
      const user = WM.state.users.find((u) => u.id === savedUid && u.active !== false);
      if (user) WM.loginWithUser(user);
    }
  });
})();
