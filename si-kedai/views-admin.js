/* =========================================================
   WARUNG MOZZA — Karyawan, Pengaturan, Firebase & Backup
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  WM.views = WM.views || {};

  /* -------------------- MANAJEMEN KARYAWAN / PENGGUNA -------------------- */
  WM.views.users = function (container) {
    const users = WM.state.users;
    container.innerHTML = `
      <div class="toolbar">
        <p class="text-muted" style="margin:0">Kelola akun Owner, Admin, dan Kasir beserta hak akses masing-masing modul.</p>
        <button type="button" class="btn btn-primary" id="btn-add-user">${WM.icon('plus')} Tambah Pengguna</button>
      </div>

      <div class="card mb-3">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Pengguna</th>
                <th>Email</th>
                <th>Role</th>
                <th>No. HP</th>
                <th>Shift</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${users.map((u) => {
                const badge = u.role === 'owner' ? 'badge-purple' : (u.role === 'admin' ? 'badge-orange' : 'badge-emerald');
                return `
                  <tr>
                    <td>
                      <div class="flex" style="align-items:center;gap:10px">
                        <div class="user-avatar" style="width:34px;height:34px;font-size:12px">${WM.initials(u.name)}</div>
                        <strong>${WM.esc(u.name)}</strong>
                      </div>
                    </td>
                    <td>${WM.esc(u.email)}</td>
                    <td><span class="badge ${badge}">${WM.ROLE_PERMISSIONS[u.role] ? WM.ROLE_PERMISSIONS[u.role].label : u.role}</span></td>
                    <td class="text-muted">${WM.esc(u.phone || '-')}</td>
                    <td>${WM.esc(u.shift || '-')}</td>
                    <td>${u.active !== false ? '<span class="badge badge-emerald">Aktif</span>' : '<span class="badge badge-slate">Nonaktif</span>'}</td>
                    <td>
                      <div class="action-btns">
                        <button type="button" class="btn btn-xs btn-soft-purple" data-edit-user="${WM.esc(u.id)}">Edit</button>
                        ${u.id !== WM.currentUser.id ? `<button type="button" class="btn btn-xs btn-soft-danger" data-del-user="${WM.esc(u.id)}">Hapus</button>` : '<span class="text-muted" style="font-size:11.5px">(Anda)</span>'}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div><h3 class="card-title">Matriks Hak Akses Pengguna (RBAC)</h3><p class="card-subtitle">Berlaku otomatis pada navigasi aplikasi dan Firestore Security Rules</p></div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr><th>Fitur</th><th class="text-center">Owner</th><th class="text-center">Admin</th><th class="text-center">Kasir</th></tr>
            </thead>
            <tbody>
              <tr><td>Dashboard</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-limit">Terbatas</td></tr>
              <tr><td>Transaksi Kasir / POS</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td></tr>
              <tr><td>Kelola Produk &amp; Kategori</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td></tr>
              <tr><td>Kelola Stok &amp; Bahan Baku</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td></tr>
              <tr><td>Laporan Keuangan &amp; Pengeluaran</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td></tr>
              <tr><td>Kelola Karyawan</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td><td class="text-center matrix-none">–</td></tr>
              <tr><td>Pengaturan &amp; Firebase</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-limit">Terbatas</td><td class="text-center matrix-none">–</td></tr>
              <tr><td>Backup &amp; Restore Data</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td><td class="text-center matrix-none">–</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btn-add-user').onclick = () => openUserModal(null, container);
    container.querySelectorAll('[data-edit-user]').forEach((b) => {
      b.onclick = () => {
        const u = WM.state.users.find((x) => x.id === b.dataset.editUser);
        if (u) openUserModal(u, container);
      };
    });
    container.querySelectorAll('[data-del-user]').forEach((b) => {
      b.onclick = () => {
        const u = WM.state.users.find((x) => x.id === b.dataset.delUser);
        if (!u) return;
        WM.confirmModal(`Hapus akun "${u.name}"?`, () => {
          WM.state.users = WM.state.users.filter((x) => x.id !== u.id);
          WM.deleteDoc('users', u.id);
          WM.saveState();
          WM.toast('Pengguna dihapus.', 'success');
          WM.views.users(container);
        });
      };
    });
  };

  function openUserModal(userObj, parentContainer) {
    const isEdit = !!userObj;
    const u = userObj || { name: '', email: '', password: '', role: 'kasir', phone: '', shift: 'Pagi', active: true };
    WM.openModal({
      title: isEdit ? `Edit Pengguna: ${u.name}` : 'Tambah Karyawan / Pengguna',
      size: 'sm',
      body: `
        <div class="form-stack">
          <div class="form-group"><label>Nama Lengkap *</label><input type="text" class="input" id="um-name" value="${WM.esc(u.name)}" /></div>
          <div class="form-group"><label>Email *</label><input type="email" class="input" id="um-email" value="${WM.esc(u.email)}" /></div>
          <div class="form-group"><label>Password / PIN Login *</label><input type="text" class="input" id="um-pw" value="${WM.esc(u.password || '')}" placeholder="Minimal 4 karakter" /></div>
          <div class="form-grid-2">
            <div class="form-group">
              <label>Hak Akses (Role)</label>
              <select class="select" id="um-role">
                <option value="owner" ${u.role === 'owner' ? 'selected' : ''}>Owner</option>
                <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                <option value="kasir" ${u.role === 'kasir' ? 'selected' : ''}>Kasir</option>
              </select>
            </div>
            <div class="form-group">
              <label>Status</label>
              <select class="select" id="um-active">
                <option value="1" ${u.active !== false ? 'selected' : ''}>Aktif</option>
                <option value="0" ${u.active === false ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label>No. HP</label><input type="text" class="input" id="um-phone" value="${WM.esc(u.phone || '')}" /></div>
            <div class="form-group"><label>Shift</label><input type="text" class="input" id="um-shift" value="${WM.esc(u.shift || '')}" placeholder="Pagi / Malam" /></div>
          </div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-primary" id="um-save-btn">Simpan Akun</button>
      `,
      onReady: () => {
        document.getElementById('um-save-btn').onclick = () => {
          const name = document.getElementById('um-name').value.trim();
          const email = document.getElementById('um-email').value.trim().toLowerCase();
          const pw = document.getElementById('um-pw').value;
          if (!name || !email || !pw) return WM.toast('Nama, email, dan password wajib diisi.', 'error');
          const dup = WM.state.users.find((x) => x.email.toLowerCase() === email && (!isEdit || x.id !== u.id));
          if (dup) return WM.toast('Email sudah digunakan akun lain.', 'error');
          const updated = {
            id: isEdit ? u.id : WM.uid('u'),
            name, email, password: pw,
            role: document.getElementById('um-role').value,
            active: document.getElementById('um-active').value === '1',
            phone: document.getElementById('um-phone').value.trim(),
            shift: document.getElementById('um-shift').value.trim(),
            createdAt: isEdit ? u.createdAt : new Date().toISOString()
          };
          if (isEdit) {
            const idx = WM.state.users.findIndex((x) => x.id === u.id);
            WM.state.users[idx] = updated;
          } else {
            WM.state.users.push(updated);
          }
          WM.persistDoc('users', updated);
          WM.saveState();
          WM.closeModal();
          WM.toast('Akun pengguna berhasil disimpan.', 'success');
          WM.views.users(parentContainer);
        };
      }
    });
  }

  /* -------------------- PENGATURAN (PROFIL, STRUK, FIREBASE) -------------------- */
  let settingsTab = 'store';

  WM.views.settings = function (container) {
    const perm = WM.ROLE_PERMISSIONS[WM.currentUser.role];
    const s = WM.state.settings;
    if (!perm.canEditStore && settingsTab === 'store') settingsTab = 'receipt';
    if (!perm.canEditFirebase && settingsTab === 'firebase') settingsTab = 'receipt';

    const sampleTx = {
      invoiceNo: (s.invoicePrefix || 'WM') + '-00001234',
      createdAt: new Date().toISOString(),
      cashierName: WM.currentUser.name,
      customerName: 'Meja 3',
      items: [
        { name: 'Es Teh Manis', qty: 2, price: 5000, subtotal: 10000 },
        { name: 'Ayam Geprek', qty: 1, price: 18000, subtotal: 18000, note: 'Pedas sedang' },
        { name: 'Sosis Panggang', qty: 1, price: 12000, subtotal: 12000 }
      ],
      subtotal: 40000, discountAmount: 0, taxAmount: 0, total: 40000,
      paymentMethod: 'Tunai', amountPaid: 50000, changeAmount: 10000, status: 'completed'
    };

    const savedFb = WM.Firebase.getSavedConfig();

    container.innerHTML = `
      <div class="tabs">
        ${perm.canEditStore ? `<button type="button" class="tab-btn ${settingsTab === 'store' ? 'active' : ''}" data-settab="store">Profil Usaha</button>` : ''}
        <button type="button" class="tab-btn ${settingsTab === 'receipt' ? 'active' : ''}" data-settab="receipt">Pengaturan Struk &amp; Printer</button>
        ${perm.canEditFirebase ? `<button type="button" class="tab-btn ${settingsTab === 'firebase' ? 'active' : ''}" data-settab="firebase">Firebase Online Sync</button>` : ''}
      </div>

      ${settingsTab === 'store' ? `
        <div class="card" style="max-width:680px">
          <h3 class="card-title mb-2">Identitas Usaha</h3>
          <div class="form-stack">
            <div class="form-grid-2">
              <div class="form-group"><label>Nama Usaha / Brand</label><input type="text" class="input" id="set-store-name" value="${WM.esc(s.storeName || '')}" /></div>
              <div class="form-group"><label>Prefix No. Nota</label><input type="text" class="input" id="set-prefix" value="${WM.esc(s.invoicePrefix || 'WM')}" maxlength="6" /></div>
            </div>
            <div class="form-group"><label>Tagline / Subjudul</label><input type="text" class="input" id="set-tagline" value="${WM.esc(s.tagline || '')}" /></div>
            <div class="form-group"><label>Alamat Lengkap</label><textarea class="textarea" id="set-address">${WM.esc(s.address || '')}</textarea></div>
            <div class="form-grid-2">
              <div class="form-group"><label>No. Telepon / WhatsApp</label><input type="text" class="input" id="set-phone" value="${WM.esc(s.phone || '')}" /></div>
              <div class="form-group"><label>Pajak / Service Default (%)</label><input type="number" min="0" max="50" step="0.5" class="input" id="set-tax" value="${s.taxPercent || 0}" /></div>
            </div>
            <div>
              <button type="button" class="btn btn-primary" id="save-store-btn">Simpan Profil Usaha</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${settingsTab === 'receipt' ? `
        <div class="grid-2" style="align-items:start">
          <div class="card">
            <h3 class="card-title mb-2">Konfigurasi Printer Thermal</h3>
            <div class="form-stack">
              <div class="form-group">
                <label>Lebar Kertas Thermal</label>
                <select class="select" id="rcp-paper">
                  <option value="58" ${s.receiptPaper === '58' ? 'selected' : ''}>58mm (Bluetooth Mobile Printer)</option>
                  <option value="80" ${s.receiptPaper !== '58' ? 'selected' : ''}>80mm (Printer Kasir Standar)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Pesan Footer Struk</label>
                <textarea class="textarea" id="rcp-footer">${WM.esc(s.receiptFooter || '')}</textarea>
              </div>
              <label class="flex" style="align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="rcp-show-cashier" ${s.showCashierOnReceipt !== false ? 'checked' : ''} /> Tampilkan nama kasir pada struk
              </label>
              <label class="flex" style="align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="rcp-show-cust" ${s.showCustomerOnReceipt !== false ? 'checked' : ''} /> Tampilkan nama pelanggan / no. meja
              </label>
              <label class="flex" style="align-items:center;gap:8px;cursor:pointer">
                <input type="checkbox" id="rcp-show-note" ${s.showNoteOnReceipt !== false ? 'checked' : ''} /> Tampilkan catatan pesanan item
              </label>
              <div class="flex gap-2">
                <button type="button" class="btn btn-primary" id="save-receipt-btn">Simpan Pengaturan Struk</button>
                <button type="button" class="btn btn-secondary" id="test-print-btn">${WM.icon('printer')} Tes Cetak</button>
              </div>
            </div>
          </div>

          <div class="card" style="background:var(--bg-subtle)">
            <h3 class="card-title mb-2 text-center">Preview Struk Thermal</h3>
            <div class="receipt-wrapper" id="live-receipt-preview">${WM.buildReceiptHTML(sampleTx)}</div>
          </div>
        </div>
      ` : ''}

      ${settingsTab === 'firebase' ? `
        <div class="grid-2" style="align-items:start">
          <div class="card">
            <div class="flex-between mb-2">
              <h3 class="card-title">Koneksi Database Online (Firebase)</h3>
              <span class="badge ${WM.Firebase.connected ? 'badge-emerald' : 'badge-orange'}">
                ${WM.Firebase.connected ? '● Terhubung Online' : '● Mode Lokal Demo'}
              </span>
            </div>
            <p class="text-muted" style="font-size:13px">Paste objek JSON <code>firebaseConfig</code> dari Firebase Console (Project Settings → Web App) untuk mengaktifkan sinkronisasi real-time antar HP kasir &amp; laptop pemilik.</p>
            <div class="form-group mt-2">
              <label>firebaseConfig JSON</label>
              <textarea class="textarea" id="fb-config-json" style="font-family:monospace;font-size:12px;min-height:170px" placeholder='{\n  "apiKey": "...",\n  "authDomain": "...",\n  "projectId": "...",\n  "storageBucket": "...",\n  "messagingSenderId": "...",\n  "appId": "..."\n}'>${savedFb ? WM.esc(JSON.stringify(savedFb, null, 2)) : ''}</textarea>
            </div>
            <div class="flex gap-2 flex-wrap mt-3">
              <button type="button" class="btn btn-primary" id="fb-connect-btn">Simpan &amp; Hubungkan</button>
              <button type="button" class="btn btn-accent" id="fb-push-btn" ${WM.Firebase.connected ? '' : 'disabled'}>Upload Data Lokal ke Cloud</button>
              ${savedFb ? `<button type="button" class="btn btn-soft-danger" id="fb-disconnect-btn">Putuskan</button>` : ''}
            </div>
          </div>

          <div class="card">
            <h3 class="card-title mb-2">Koleksi Firestore &amp; Panduan Cepat</h3>
            <ol style="padding-left:18px;font-size:13px;color:var(--text-secondary);line-height:1.7">
              <li>Buat project baru di <strong>console.firebase.google.com</strong>.</li>
              <li>Aktifkan <strong>Authentication</strong> (Email/Password) dan <strong>Cloud Firestore</strong>.</li>
              <li>Salin <code>firebaseConfig</code> Web App dan tempel di form sebelah kiri.</li>
              <li>Pasang file <strong>firestore.rules</strong> yang sudah disertakan di folder proyek.</li>
              <li>Klik <em>Upload Data Lokal ke Cloud</em> untuk migrasi awal menu, kategori, dan bahan baku.</li>
            </ol>
            <div class="code-box mt-2">Koleksi Firestore yang disinkronkan:
• users               (Owner, Admin, Kasir)
• categories          (Makanan, Minuman, Snack)
• products            (Menu, HPP, harga, resep)
• inventory           (Snapshot stok produk)
• stock_movements     (Audit masuk/keluar)
• ingredients         (Persediaan bahan baku)
• transactions        (Header nota &amp; pembayaran)
• transaction_details (Rincian item terjual)
• expenses            (Belanja &amp; operasional)
• settings            (Profil usaha &amp; struk)</div>
          </div>
        </div>
      ` : ''}
    `;

    container.querySelectorAll('[data-settab]').forEach((b) => { b.onclick = () => { settingsTab = b.dataset.settab; WM.views.settings(container); }; });

    if (settingsTab === 'store') {
      document.getElementById('save-store-btn').onclick = () => {
        s.storeName = document.getElementById('set-store-name').value.trim() || 'Warung Mozza';
        s.invoicePrefix = document.getElementById('set-prefix').value.trim().toUpperCase() || 'WM';
        s.tagline = document.getElementById('set-tagline').value.trim();
        s.address = document.getElementById('set-address').value.trim();
        s.phone = document.getElementById('set-phone').value.trim();
        s.taxPercent = Math.max(0, Number(document.getElementById('set-tax').value) || 0);
        WM.persistSettings();
        WM.saveState();
        document.getElementById('sidebar-store-name').textContent = s.storeName;
        WM.toast('Profil usaha berhasil diperbarui.', 'success');
      };
    }

    if (settingsTab === 'receipt') {
      const refreshPreview = () => {
        const previewSettings = Object.assign({}, s, {
          receiptPaper: document.getElementById('rcp-paper').value,
          receiptFooter: document.getElementById('rcp-footer').value,
          showCashierOnReceipt: document.getElementById('rcp-show-cashier').checked,
          showCustomerOnReceipt: document.getElementById('rcp-show-cust').checked,
          showNoteOnReceipt: document.getElementById('rcp-show-note').checked
        });
        document.getElementById('live-receipt-preview').innerHTML = WM.buildReceiptHTML(sampleTx, previewSettings);
      };
      ['rcp-paper', 'rcp-footer', 'rcp-show-cashier', 'rcp-show-cust', 'rcp-show-note'].forEach((id) => {
        document.getElementById(id).oninput = refreshPreview;
        document.getElementById(id).onchange = refreshPreview;
      });
      document.getElementById('save-receipt-btn').onclick = () => {
        s.receiptPaper = document.getElementById('rcp-paper').value;
        s.receiptFooter = document.getElementById('rcp-footer').value.trim();
        s.showCashierOnReceipt = document.getElementById('rcp-show-cashier').checked;
        s.showCustomerOnReceipt = document.getElementById('rcp-show-cust').checked;
        s.showNoteOnReceipt = document.getElementById('rcp-show-note').checked;
        WM.persistSettings();
        WM.saveState();
        WM.toast('Pengaturan struk berhasil disimpan.', 'success');
      };
      document.getElementById('test-print-btn').onclick = () => WM.printReceipt(sampleTx);
    }

    if (settingsTab === 'firebase') {
      document.getElementById('fb-connect-btn').onclick = async () => {
        const raw = document.getElementById('fb-config-json').value.trim();
        try {
          const parsed = JSON.parse(raw);
          if (!parsed.apiKey || !parsed.projectId) throw new Error('Field apiKey dan projectId wajib ada.');
          WM.Firebase.saveConfig(parsed);
          WM.toast('Menghubungkan ke Firebase...', 'warning');
          const res = await WM.Firebase.connect(parsed);
          if (res.ok) {
            WM.Firebase.subscribeAll(WM.handleRemoteUpdate);
            WM.updateSyncUI();
            WM.toast('Berhasil terhubung ke Cloud Firestore!', 'success');
            WM.views.settings(container);
          } else {
            WM.toast('Gagal terhubung: ' + res.reason, 'error');
          }
        } catch (e) {
          WM.toast('JSON tidak valid: ' + e.message, 'error');
        }
      };

      const pushBtn = document.getElementById('fb-push-btn');
      if (pushBtn) {
        pushBtn.onclick = async () => {
          try {
            pushBtn.disabled = true;
            pushBtn.textContent = 'Mengunggah...';
            const count = await WM.Firebase.pushFullStateToCloud(WM.state);
            WM.toast(`Berhasil mengunggah ${count} dokumen ke Firebase Firestore!`, 'success');
          } catch (e) {
            WM.toast('Gagal upload: ' + e.message, 'error');
          } finally {
            WM.views.settings(container);
          }
        };
      }

      const discBtn = document.getElementById('fb-disconnect-btn');
      if (discBtn) {
        discBtn.onclick = () => {
          WM.Firebase.saveConfig(null);
          WM.updateSyncUI();
          WM.toast('Koneksi Firebase diputus. Beralih ke Mode Lokal.', 'warning');
          WM.views.settings(container);
        };
      }
    }
  };

  /* -------------------- BACKUP & RESTORE DATA -------------------- */
  WM.views.backup = function (container) {
    const counts = {
      Produk: WM.state.products.length,
      Kategori: WM.state.categories.length,
      'Bahan Baku': WM.state.ingredients.length,
      Transaksi: WM.state.transactions.length,
      Pengeluaran: WM.state.expenses.length,
      Pengguna: WM.state.users.length
    };

    container.innerHTML = `
      <div class="grid-3 mb-3">
        ${Object.entries(counts).map(([k, v]) => `
          <div class="card" style="padding:16px">
            <div class="text-muted" style="font-size:12.5px;font-weight:600">${k}</div>
            <div style="font-size:26px;font-weight:800;color:var(--purple-700)">${v}</div>
          </div>
        `).join('')}
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 class="card-title mb-1">Backup Database (.JSON)</h3>
          <p class="text-muted" style="font-size:13px">Unduh salinan lengkap seluruh data produk, stok, bahan baku, transaksi, pengeluaran, dan pengaturan ke komputer/HP Anda.</p>
          <div class="flex gap-2 flex-wrap mt-3">
            <button type="button" class="btn btn-primary" id="btn-backup-json">${WM.icon('download')} Download Backup JSON</button>
          </div>
          <hr style="border:none;border-top:1px solid var(--border);margin:18px 0" />
          <h4 style="margin:0 0 8px;font-size:14px">Export Laporan CSV</h4>
          <div class="flex gap-2 flex-wrap">
            <button type="button" class="btn btn-sm btn-soft-purple" id="exp-csv-products">CSV Produk</button>
            <button type="button" class="btn btn-sm btn-soft-purple" id="exp-csv-tx">CSV Transaksi</button>
            <button type="button" class="btn btn-sm btn-soft-purple" id="exp-csv-exp">CSV Pengeluaran</button>
          </div>
        </div>

        <div class="card">
          <h3 class="card-title mb-1">Restore dari File Backup (.JSON)</h3>
          <p class="text-muted" style="font-size:13px">Pulihkan database dari file backup JSON sebelumnya. Pastikan file berasal dari Warung Mozza.</p>
          <label class="btn btn-accent mt-2" style="cursor:pointer">
            Pilih File Backup JSON
            <input type="file" id="restore-json-input" accept="application/json" style="display:none" />
          </label>
          <hr style="border:none;border-top:1px solid var(--border);margin:18px 0" />
          <h4 style="margin:0 0 6px;font-size:14px;color:var(--rose-600)">Reset Data Demo</h4>
          <p class="text-muted" style="font-size:12.5px;margin-top:0">Mengembalikan seluruh data ke kondisi contoh awal Warung Mozza.</p>
          <button type="button" class="btn btn-sm btn-soft-danger" id="btn-reset-demo">Reset ke Data Demo Awal</button>
        </div>
      </div>
    `;

    document.getElementById('btn-backup-json').onclick = () => {
      const payload = {
        app: 'Warung Mozza POS',
        exportedAt: new Date().toISOString(),
        data: WM.state
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-warung-mozza-${WM.toDateInputValue()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      WM.toast('Backup JSON berhasil diunduh!', 'success');
    };

    document.getElementById('exp-csv-products').onclick = () => {
      WM.downloadCSV('produk-warung-mozza.csv',
        ['SKU', 'Nama', 'Harga Jual', 'HPP', 'Stok', 'Min Stok', 'Satuan'],
        WM.state.products.map((p) => [p.sku, p.name, p.price, p.cost || 0, p.stock, p.minStock, p.unit])
      );
    };
    document.getElementById('exp-csv-tx').onclick = () => {
      WM.downloadCSV('transaksi-warung-mozza.csv',
        ['No Nota', 'Waktu', 'Kasir', 'Metode', 'Subtotal', 'Diskon', 'Total', 'Status'],
        WM.state.transactions.map((t) => [t.invoiceNo, WM.formatDateTime(t.createdAt), t.cashierName, t.paymentMethod, t.subtotal, t.discountAmount || 0, t.total, t.status])
      );
    };
    document.getElementById('exp-csv-exp').onclick = () => {
      WM.downloadCSV('pengeluaran-warung-mozza.csv',
        ['Tanggal', 'Keperluan', 'Kategori', 'Nominal', 'Petugas', 'Catatan'],
        WM.state.expenses.map((e) => [WM.formatDate(e.date), e.title, e.category, e.amount, e.userName, e.note || ''])
      );
    };

    document.getElementById('restore-json-input').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const d = parsed.data || parsed;
          if (!Array.isArray(d.products) || !Array.isArray(d.transactions)) {
            throw new Error('Format file backup tidak valid.');
          }
          WM.confirmModal('Timpa seluruh data saat ini dengan isi file backup?', () => {
            WM.state = Object.assign(WM.createSeedData(), d);
            WM.saveState();
            WM.updateSidebarBadges();
            WM.toast('Restore data berhasil!', 'success');
            WM.views.backup(container);
          });
        } catch (err) {
          WM.toast('Gagal membaca backup: ' + err.message, 'error');
        }
      };
      reader.readAsText(file);
    };

    document.getElementById('btn-reset-demo').onclick = () => {
      WM.confirmModal('Reset semua data kembali ke data contoh awal? Transaksi baru akan terhapus.', () => {
        WM.state = WM.createSeedData();
        WM.cart = [];
        WM.saveState();
        WM.updateSidebarBadges();
        WM.toast('Data demo berhasil di-reset.', 'success');
        WM.views.backup(container);
      });
    };
  };
})();
