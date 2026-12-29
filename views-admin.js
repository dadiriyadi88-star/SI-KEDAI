/* =========================================================
   SI-KEDAI — Karyawan, Pengaturan, Firebase & Backup
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  WM.views = WM.views || {};

  WM.views.users = function (container) {
    container.innerHTML = `<div class="toolbar"><p class="text-muted" style="margin:0">Kelola akun Owner, Admin, dan Kasir beserta hak akses.</p><button type="button" class="btn btn-primary" id="btn-add-user">${WM.icon('plus')} Tambah Pengguna</button></div>
      <div class="card mb-3"><div class="table-wrap"><table class="table"><thead><tr><th>Pengguna</th><th>Email</th><th>Role</th><th>No. HP</th><th>Shift</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        ${WM.state.users.map((u) => {
          const badge = u.role === 'owner' ? 'badge-purple' : (u.role === 'admin' ? 'badge-orange' : 'badge-emerald');
          return `<tr><td><div class="flex" style="align-items:center;gap:10px"><div class="user-avatar" style="width:34px;height:34px;font-size:12px">${WM.initials(u.name)}</div><strong>${WM.esc(u.name)}</strong></div></td><td>${WM.esc(u.email)}</td><td><span class="badge ${badge}">${WM.ROLE_PERMISSIONS[u.role].label}</span></td><td class="text-muted">${WM.esc(u.phone || '-')}</td><td>${WM.esc(u.shift || '-')}</td><td>${u.active !== false ? '<span class="badge badge-emerald">Aktif</span>' : '<span class="badge badge-slate">Nonaktif</span>'}</td><td><div class="action-btns"><button type="button" class="btn btn-xs btn-soft-purple" data-edit-user="${WM.esc(u.id)}">Edit</button>${u.id !== WM.currentUser.id ? `<button type="button" class="btn btn-xs btn-soft-danger" data-del-user="${WM.esc(u.id)}">Hapus</button>` : '<span class="text-muted" style="font-size:11.5px">(Anda)</span>'}</div></td></tr>`;
        }).join('')}
      </tbody></table></div></div>
      <div class="card"><div class="card-header"><div><h3 class="card-title">Matriks Hak Akses (RBAC)</h3></div></div><div class="table-wrap"><table class="table"><thead><tr><th>Fitur</th><th class="text-center">Owner</th><th class="text-center">Admin</th><th class="text-center">Kasir</th></tr></thead><tbody>
        <tr><td>Dashboard</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-limit">Terbatas</td></tr>
        <tr><td>Transaksi Kasir / POS</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td></tr>
        <tr><td>Produk, Kategori, Stok &amp; Bahan</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td></tr>
        <tr><td>Laporan &amp; Pengeluaran</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td></tr>
        <tr><td>Karyawan &amp; Backup</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-none">–</td><td class="text-center matrix-none">–</td></tr>
        <tr><td>Pengaturan &amp; Firebase</td><td class="text-center matrix-check">✓</td><td class="text-center matrix-limit">Terbatas</td><td class="text-center matrix-none">–</td></tr>
      </tbody></table></div></div>`;

    document.getElementById('btn-add-user').onclick = () => openUserModal(null, container);
    container.querySelectorAll('[data-edit-user]').forEach((b) => { b.onclick = () => { const u = WM.state.users.find((x) => x.id === b.dataset.editUser); if (u) openUserModal(u, container); }; });
    container.querySelectorAll('[data-del-user]').forEach((b) => { b.onclick = () => { const u = WM.state.users.find((x) => x.id === b.dataset.delUser); if (!u) return; WM.confirmModal(`Hapus akun "${u.name}"?`, () => { WM.state.users = WM.state.users.filter((x) => x.id !== u.id); WM.deleteDoc('users', u.id); WM.saveState(); if (WM.renderDemoCards) WM.renderDemoCards(); WM.toast('Akun dihapus.', 'success'); WM.views.users(container); }); }; });
  };

  function openUserModal(userObj, parentContainer) {
    const isEdit = !!userObj, u = userObj || { name: '', email: '', password: '', role: 'kasir', phone: '', shift: 'Pagi', active: true };
    WM.openModal({ title: isEdit ? `Edit Pengguna: ${u.name}` : 'Tambah Pengguna', size: 'sm',
      body: `<div class="form-stack"><div class="form-group"><label>Nama *</label><input type="text" class="input" id="um-name" value="${WM.esc(u.name)}" /></div><div class="form-group"><label>Email *</label><input type="email" class="input" id="um-email" value="${WM.esc(u.email)}" /></div><div class="form-group"><label>Password *</label><input type="text" class="input" id="um-pw" value="${WM.esc(u.password || '')}" /></div><div class="form-grid-2"><div class="form-group"><label>Role</label><select class="select" id="um-role"><option value="owner" ${u.role === 'owner' ? 'selected' : ''}>Owner</option><option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option><option value="kasir" ${u.role === 'kasir' ? 'selected' : ''}>Kasir</option></select></div><div class="form-group"><label>Status</label><select class="select" id="um-active"><option value="1" ${u.active !== false ? 'selected' : ''}>Aktif</option><option value="0" ${u.active === false ? 'selected' : ''}>Nonaktif</option></select></div></div><div class="form-grid-2"><div class="form-group"><label>No. HP</label><input type="text" class="input" id="um-phone" value="${WM.esc(u.phone || '')}" /></div><div class="form-group"><label>Shift</label><input type="text" class="input" id="um-shift" value="${WM.esc(u.shift || '')}" /></div></div></div>`,
      footer: `<button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button><button type="button" class="btn btn-primary" id="um-save-btn">Simpan</button>`,
      onReady: () => { document.getElementById('um-save-btn').onclick = () => {
        const name = document.getElementById('um-name').value.trim(), email = document.getElementById('um-email').value.trim().toLowerCase(), pw = document.getElementById('um-pw').value;
        if (!name || !email || !pw) return WM.toast('Nama, email & password wajib diisi.', 'error');
        const updated = { id: isEdit ? u.id : WM.uid('u'), name, email, password: pw, role: document.getElementById('um-role').value, active: document.getElementById('um-active').value === '1', phone: document.getElementById('um-phone').value.trim(), shift: document.getElementById('um-shift').value.trim(), createdAt: isEdit ? u.createdAt : new Date().toISOString() };
        if (isEdit) WM.state.users[WM.state.users.findIndex((x) => x.id === u.id)] = updated; else WM.state.users.push(updated);
        if (WM.currentUser && WM.currentUser.id === updated.id) {
          WM.currentUser = updated;
          document.getElementById('sidebar-user-name').textContent = updated.name;
          document.getElementById('sidebar-user-avatar').textContent = WM.initials(updated.name);
        }
        WM.persistDoc('users', updated); WM.saveState(); if (WM.renderDemoCards) WM.renderDemoCards(); WM.closeModal(); WM.toast('Pengguna disimpan.', 'success'); WM.views.users(parentContainer);
      }; }
    });
  }

  let settingsTab = 'store';

  WM.views.settings = function (container) {
    const perm = WM.ROLE_PERMISSIONS[WM.currentUser.role], s = WM.state.settings;
    if (!perm.canEditStore && settingsTab === 'store') settingsTab = 'receipt';
    if (!perm.canEditFirebase && settingsTab === 'firebase') settingsTab = 'receipt';
    const sampleTx = { invoiceNo: (s.invoicePrefix || 'SK') + '-00001234', createdAt: new Date().toISOString(), cashierName: WM.currentUser.name, customerName: 'Meja 3', items: [{ name: 'Es Teh Manis', qty: 2, price: 5000, subtotal: 10000 }, { name: 'Ayam Geprek', qty: 1, price: 18000, subtotal: 18000, note: 'Pedas sedang' }, { name: 'Sosis Panggang', qty: 1, price: 12000, subtotal: 12000 }], subtotal: 40000, discountAmount: 0, taxAmount: 0, total: 40000, paymentMethod: 'Tunai', amountPaid: 50000, changeAmount: 10000, status: 'completed' };
    const savedFb = WM.Firebase.getSavedConfig();

    container.innerHTML = `<div class="tabs">${perm.canEditStore ? `<button type="button" class="tab-btn ${settingsTab === 'store' ? 'active' : ''}" data-settab="store">Profil Usaha</button>` : ''}<button type="button" class="tab-btn ${settingsTab === 'accounts' ? 'active' : ''}" data-settab="accounts">Akun Login &amp; Password</button><button type="button" class="tab-btn ${settingsTab === 'receipt' ? 'active' : ''}" data-settab="receipt">Pengaturan Struk &amp; Printer</button>${perm.canEditFirebase ? `<button type="button" class="tab-btn ${settingsTab === 'firebase' ? 'active' : ''}" data-settab="firebase">Firebase Online Sync</button>` : ''}</div>
      ${settingsTab === 'store' ? `<div class="card" style="max-width:680px"><h3 class="card-title mb-2">Identitas Usaha</h3><div class="form-stack"><div class="form-grid-2"><div class="form-group"><label>Nama Usaha</label><input type="text" class="input" id="set-store-name" value="${WM.esc(s.storeName || '')}" /></div><div class="form-group"><label>Prefix Nota</label><input type="text" class="input" id="set-prefix" value="${WM.esc(s.invoicePrefix || 'SK')}" /></div></div><div class="form-group"><label>Tagline</label><input type="text" class="input" id="set-tagline" value="${WM.esc(s.tagline || '')}" /></div><div class="form-group"><label>Alamat</label><textarea class="textarea" id="set-address">${WM.esc(s.address || '')}</textarea></div><div class="form-grid-2"><div class="form-group"><label>Telepon</label><input type="text" class="input" id="set-phone" value="${WM.esc(s.phone || '')}" /></div><div class="form-group"><label>Pajak/Service (%)</label><input type="number" min="0" max="50" step="0.5" class="input" id="set-tax" value="${s.taxPercent || 0}" /></div></div><div><button type="button" class="btn btn-primary" id="save-store-btn">Simpan Profil</button></div></div></div>` : ''}
      ${settingsTab === 'accounts' ? renderAccountsSettingsTab(perm, s) : ''}
      ${settingsTab === 'receipt' ? `<div class="grid-2" style="align-items:start"><div class="card"><h3 class="card-title mb-2">Konfigurasi Printer Thermal</h3><div class="form-stack"><div class="form-group"><label>Lebar Kertas</label><select class="select" id="rcp-paper"><option value="58" ${s.receiptPaper === '58' ? 'selected' : ''}>58mm (Bluetooth)</option><option value="80" ${s.receiptPaper !== '58' ? 'selected' : ''}>80mm (Standar)</option></select></div><div class="form-group"><label>Footer Struk</label><textarea class="textarea" id="rcp-footer">${WM.esc(s.receiptFooter || '')}</textarea></div><label class="flex" style="align-items:center;gap:8px"><input type="checkbox" id="rcp-show-cashier" ${s.showCashierOnReceipt !== false ? 'checked' : ''} /> Tampilkan nama kasir</label><label class="flex" style="align-items:center;gap:8px"><input type="checkbox" id="rcp-show-cust" ${s.showCustomerOnReceipt !== false ? 'checked' : ''} /> Tampilkan pelanggan</label><label class="flex" style="align-items:center;gap:8px"><input type="checkbox" id="rcp-show-note" ${s.showNoteOnReceipt !== false ? 'checked' : ''} /> Tampilkan catatan item</label><div class="flex gap-2"><button type="button" class="btn btn-primary" id="save-receipt-btn">Simpan</button><button type="button" class="btn btn-secondary" id="test-print-btn">${WM.icon('printer')} Tes Cetak</button></div></div></div><div class="card" style="background:var(--bg-subtle)"><h3 class="card-title mb-2 text-center">Preview Struk Thermal</h3><div class="receipt-wrapper" id="live-receipt-preview">${WM.buildReceiptHTML(sampleTx)}</div></div></div>` : ''}
      ${settingsTab === 'firebase' ? `<div class="grid-2" style="align-items:start"><div class="card"><div class="flex-between mb-2"><h3 class="card-title">Firebase Online Sync</h3><span class="badge ${WM.Firebase.connected ? 'badge-emerald' : 'badge-orange'}">${WM.Firebase.connected ? '● Online' : '● Lokal Demo'}</span></div><div class="form-group"><label>firebaseConfig JSON</label><textarea class="textarea" id="fb-config-json" style="font-family:monospace;font-size:12px;min-height:170px">${savedFb ? WM.esc(JSON.stringify(savedFb, null, 2)) : ''}</textarea></div><div class="flex gap-2 flex-wrap mt-3"><button type="button" class="btn btn-primary" id="fb-connect-btn">Simpan &amp; Hubungkan</button><button type="button" class="btn btn-accent" id="fb-push-btn" ${WM.Firebase.connected ? '' : 'disabled'}>Upload Data Lokal ke Cloud</button>${savedFb ? `<button type="button" class="btn btn-soft-danger" id="fb-disconnect-btn">Putuskan</button>` : ''}</div></div><div class="card"><h3 class="card-title mb-2">Koleksi Firestore</h3><div class="code-box">• users\n• categories\n• products\n• inventory\n• stock_movements\n• ingredients\n• transactions\n• transaction_details\n• expenses\n• settings</div></div></div>` : ''}`;

    container.querySelectorAll('[data-settab]').forEach((b) => { b.onclick = () => { settingsTab = b.dataset.settab; WM.views.settings(container); }; });
    if (settingsTab === 'accounts') bindAccountsSettingsEvents(container, perm, s);
    if (settingsTab === 'store') document.getElementById('save-store-btn').onclick = () => {
      s.storeName = document.getElementById('set-store-name').value.trim() || 'SI-KEDAI'; s.invoicePrefix = document.getElementById('set-prefix').value.trim().toUpperCase() || 'SK';
      s.tagline = document.getElementById('set-tagline').value.trim(); s.address = document.getElementById('set-address').value.trim(); s.phone = document.getElementById('set-phone').value.trim(); s.taxPercent = Math.max(0, Number(document.getElementById('set-tax').value) || 0);
      WM.persistSettings(); WM.saveState(); document.getElementById('sidebar-store-name').textContent = s.storeName; WM.toast('Profil disimpan.', 'success');
    };
    if (settingsTab === 'receipt') {
      const refresh = () => { document.getElementById('live-receipt-preview').innerHTML = WM.buildReceiptHTML(sampleTx, Object.assign({}, s, { receiptPaper: document.getElementById('rcp-paper').value, receiptFooter: document.getElementById('rcp-footer').value, showCashierOnReceipt: document.getElementById('rcp-show-cashier').checked, showCustomerOnReceipt: document.getElementById('rcp-show-cust').checked, showNoteOnReceipt: document.getElementById('rcp-show-note').checked })); };
      ['rcp-paper', 'rcp-footer', 'rcp-show-cashier', 'rcp-show-cust', 'rcp-show-note'].forEach((id) => { document.getElementById(id).oninput = refresh; document.getElementById(id).onchange = refresh; });
      document.getElementById('save-receipt-btn').onclick = () => { s.receiptPaper = document.getElementById('rcp-paper').value; s.receiptFooter = document.getElementById('rcp-footer').value.trim(); s.showCashierOnReceipt = document.getElementById('rcp-show-cashier').checked; s.showCustomerOnReceipt = document.getElementById('rcp-show-cust').checked; s.showNoteOnReceipt = document.getElementById('rcp-show-note').checked; WM.persistSettings(); WM.saveState(); WM.toast('Pengaturan struk disimpan.', 'success'); };
      document.getElementById('test-print-btn').onclick = () => WM.printReceipt(sampleTx);
    }
    if (settingsTab === 'firebase') {
      document.getElementById('fb-connect-btn').onclick = async () => {
        try {
          const parsed = JSON.parse(document.getElementById('fb-config-json').value.trim());
          WM.Firebase.saveConfig(parsed); const res = await WM.Firebase.connect(parsed);
          if (res.ok) { WM.Firebase.subscribeAll(WM.handleRemoteUpdate); WM.updateSyncUI(); WM.toast('Terhubung ke Firebase!', 'success'); WM.views.settings(container); }
          else WM.toast('Gagal: ' + res.reason, 'error');
        } catch (e) { WM.toast('JSON tidak valid.', 'error'); }
      };
      const pushBtn = document.getElementById('fb-push-btn');
      if (pushBtn) pushBtn.onclick = async () => { try { const n = await WM.Firebase.pushFullStateToCloud(WM.state); WM.toast(`${n} dokumen diunggah!`, 'success'); } catch (e) { WM.toast(e.message, 'error'); } };
      const discBtn = document.getElementById('fb-disconnect-btn');
      if (discBtn) discBtn.onclick = () => { WM.Firebase.saveConfig(null); WM.updateSyncUI(); WM.views.settings(container); };
    }
  };

  function renderAccountsSettingsTab(perm, s) {
    const isOwner = perm.canEditStore;
    const list = isOwner ? WM.state.users : [WM.currentUser];
    const cards = list.map((u) => {
      const badge = u.role === 'owner' ? 'badge-purple' : (u.role === 'admin' ? 'badge-orange' : 'badge-emerald');
      const roleLabel = WM.ROLE_PERMISSIONS[u.role] ? WM.ROLE_PERMISSIONS[u.role].label : u.role;
      return `<div class="card" style="padding:18px" data-acc-card="${WM.esc(u.id)}">
        <div class="flex-between mb-2">
          <div class="flex" style="align-items:center;gap:10px">
            <div class="user-avatar" style="width:36px;height:36px;font-size:12.5px">${WM.initials(u.name)}</div>
            <div>
              <strong>${WM.esc(u.name)}</strong>
              <div class="text-muted" style="font-size:11.5px">${WM.esc(u.shift || 'Akun Aktif')}</div>
            </div>
          </div>
          <span class="badge ${badge}">${roleLabel}</span>
        </div>
        <div class="form-stack" style="gap:10px">
          <div class="form-group">
            <label>Nama Tampilan</label>
            <input type="text" class="input" data-acc-name="${WM.esc(u.id)}" value="${WM.esc(u.name)}" />
          </div>
          <div class="form-group">
            <label>Email Login</label>
            <input type="email" class="input" data-acc-email="${WM.esc(u.id)}" value="${WM.esc(u.email)}" />
          </div>
          <div class="form-group">
            <label>Password / PIN Login</label>
            <div class="input-password-wrap">
              <input type="password" class="input" data-acc-pw="${WM.esc(u.id)}" value="${WM.esc(u.password || '')}" placeholder="Minimal 4 karakter" />
              <button type="button" class="btn-icon-ghost" data-acc-toggle-pw="${WM.esc(u.id)}" title="Tampilkan/sembunyikan password">👁</button>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-acc-save="${WM.esc(u.id)}">Simpan Akun ${roleLabel}</button>
        </div>
      </div>`;
    }).join('');

    return `
      ${isOwner ? `
      <div class="card mb-3" style="background:linear-gradient(135deg,#f5f3ff,#fff7ed);border-color:#ddd6fe;">
        <div class="flex-between flex-wrap">
          <div>
            <h3 class="card-title">Pengaturan Halaman Login</h3>
            <p class="card-subtitle">Semua perubahan nama, email, dan password di bawah otomatis tersinkronisasi ke kartu login &amp; database.</p>
          </div>
          <button type="button" class="btn btn-sm btn-soft-purple" data-nav="users">Kelola Semua Karyawan →</button>
        </div>
        <label class="flex mt-2" style="align-items:center;gap:9px;cursor:pointer;font-weight:600;font-size:13.5px">
          <input type="checkbox" id="set-show-demo-cards" ${s.showDemoCards !== false ? 'checked' : ''} />
          Tampilkan kartu "Akun Demo Cepat" (Owner / Admin / Kasir) di halaman login
        </label>
      </div>` : `<div class="alert-banner info mb-3"><div><strong>Akun Saya</strong> — Anda dapat mengubah nama tampilan, email, dan password login Anda sendiri di sini.</div></div>`}
      <div class="grid-2">${cards}</div>
    `;
  }

  function bindAccountsSettingsEvents(container, perm, s) {
    const toggleDemo = document.getElementById('set-show-demo-cards');
    if (toggleDemo) {
      toggleDemo.onchange = () => {
        s.showDemoCards = toggleDemo.checked;
        WM.persistSettings();
        WM.saveState();
        if (WM.renderDemoCards) WM.renderDemoCards();
        WM.toast(toggleDemo.checked ? 'Kartu akun cepat ditampilkan di halaman login.' : 'Kartu akun cepat disembunyikan (login manual email & password).', 'success');
      };
    }

    container.querySelectorAll('[data-acc-toggle-pw]').forEach((btn) => {
      btn.onclick = () => {
        const inp = container.querySelector(`[data-acc-pw="${btn.dataset.accTogglePw}"]`);
        if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
      };
    });

    container.querySelectorAll('[data-acc-save]').forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.dataset.accSave;
        const u = WM.state.users.find((x) => x.id === uid);
        if (!u) return;
        const name = (container.querySelector(`[data-acc-name="${uid}"]`).value || '').trim();
        const email = (container.querySelector(`[data-acc-email="${uid}"]`).value || '').trim().toLowerCase();
        const pw = container.querySelector(`[data-acc-pw="${uid}"]`).value || '';
        if (!name || !email || pw.length < 4) return WM.toast('Nama, email, dan password (min. 4 karakter) wajib diisi.', 'error');
        const dup = WM.state.users.find((x) => x.email.toLowerCase() === email && x.id !== uid);
        if (dup) return WM.toast('Email sudah dipakai akun lain.', 'error');
        u.name = name; u.email = email; u.password = pw;
        if (WM.currentUser && WM.currentUser.id === u.id) {
          WM.currentUser = u;
          document.getElementById('sidebar-user-name').textContent = u.name;
          document.getElementById('sidebar-user-avatar').textContent = WM.initials(u.name);
        }
        WM.persistDoc('users', u);
        WM.saveState();
        if (WM.renderDemoCards) WM.renderDemoCards();
        WM.toast(`Akun "${u.name}" berhasil diperbarui!`, 'success');
        WM.views.settings(container);
      };
    });
  }

  WM.views.backup = function (container) {
    const counts = { Produk: WM.state.products.length, Kategori: WM.state.categories.length, 'Bahan Baku': WM.state.ingredients.length, Transaksi: WM.state.transactions.length, Pengeluaran: WM.state.expenses.length, Pengguna: WM.state.users.length };
    container.innerHTML = `<div class="grid-3 mb-3">${Object.entries(counts).map(([k, v]) => `<div class="card" style="padding:16px"><div class="text-muted" style="font-size:12.5px;font-weight:600">${k}</div><div style="font-size:26px;font-weight:800;color:var(--purple-700)">${v}</div></div>`).join('')}</div>
      <div class="grid-2">
        <div class="card"><h3 class="card-title mb-1">Backup Database (.JSON)</h3><p class="text-muted" style="font-size:13px">Unduh salinan lengkap database SI-KEDAI.</p><div class="flex gap-2 mt-3"><button type="button" class="btn btn-primary" id="btn-backup-json">${WM.icon('download')} Download Backup JSON</button></div><hr style="border:none;border-top:1px solid var(--border);margin:18px 0" /><div class="flex gap-2 flex-wrap"><button type="button" class="btn btn-sm btn-soft-purple" id="exp-csv-products">CSV Produk</button><button type="button" class="btn btn-sm btn-soft-purple" id="exp-csv-tx">CSV Transaksi</button><button type="button" class="btn btn-sm btn-soft-purple" id="exp-csv-exp">CSV Pengeluaran</button></div></div>
        <div class="card"><h3 class="card-title mb-1">Restore Data (.JSON)</h3><p class="text-muted" style="font-size:13px">Pulihkan dari file backup sebelumnya.</p><label class="btn btn-accent mt-2" style="cursor:pointer">Pilih File JSON<input type="file" id="restore-json-input" accept="application/json" style="display:none" /></label><hr style="border:none;border-top:1px solid var(--border);margin:18px 0" /><button type="button" class="btn btn-sm btn-soft-danger" id="btn-reset-demo">Reset ke Data Demo Awal</button></div>
      </div>`;
    document.getElementById('btn-backup-json').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'SI-KEDAI POS', exportedAt: new Date().toISOString(), data: WM.state }, null, 2)], { type: 'application/json' })); a.download = `backup-si-kedai-${WM.toDateInputValue()}.json`; a.click(); WM.toast('Backup diunduh!', 'success'); };
    document.getElementById('exp-csv-products').onclick = () => WM.downloadCSV('produk-si-kedai.csv', ['SKU', 'Nama', 'Harga', 'HPP', 'Stok', 'Satuan'], WM.state.products.map((p) => [p.sku, p.name, p.price, p.cost || 0, p.stock, p.unit]));
    document.getElementById('exp-csv-tx').onclick = () => WM.downloadCSV('transaksi-si-kedai.csv', ['No Nota', 'Waktu', 'Kasir', 'Metode', 'Total', 'Status'], WM.state.transactions.map((t) => [t.invoiceNo, WM.formatDateTime(t.createdAt), t.cashierName, t.paymentMethod, t.total, t.status]));
    document.getElementById('exp-csv-exp').onclick = () => WM.downloadCSV('pengeluaran-si-kedai.csv', ['Tanggal', 'Keperluan', 'Kategori', 'Nominal'], WM.state.expenses.map((e) => [WM.formatDate(e.date), e.title, e.category, e.amount]));
    document.getElementById('restore-json-input').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { try { const d = (JSON.parse(r.result)).data || JSON.parse(r.result); WM.state = Object.assign(WM.createSeedData(), d); WM.saveState(); WM.updateSidebarBadges(); WM.toast('Restore berhasil!', 'success'); WM.views.backup(container); } catch (err) { WM.toast('File tidak valid.', 'error'); } }; r.readAsText(f); };
    document.getElementById('btn-reset-demo').onclick = () => WM.confirmModal('Reset semua data ke data demo awal?', () => { WM.state = WM.createSeedData(); WM.cart = []; WM.saveState(); WM.updateSidebarBadges(); WM.toast('Data demo di-reset.', 'success'); WM.views.backup(container); });
  };
})();
