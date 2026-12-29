/* =========================================================
   WARUNG MOZZA — Riwayat Transaksi, Pengeluaran & Laporan
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  WM.views = WM.views || {};

  let txSearch = '', txMethod = 'all', txDateFilter = '';

  WM.views.transactions = function (container) {
    const user = WM.currentUser, perm = WM.ROLE_PERMISSIONS[user.role], isLimited = perm.dashboardScope === 'limited';
    let list = WM.state.transactions.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (isLimited) list = list.filter((t) => t.cashierId === user.id);
    const filtered = list.filter((t) => {
      if (txMethod !== 'all' && t.paymentMethod !== txMethod) return false;
      if (txDateFilter && WM.toDateInputValue(t.createdAt) !== txDateFilter) return false;
      if (txSearch) {
        const q = txSearch.toLowerCase();
        return (t.invoiceNo || '').toLowerCase().includes(q) || (t.cashierName || '').toLowerCase().includes(q) || (t.items || []).some((it) => it.name.toLowerCase().includes(q));
      }
      return true;
    });
    const totalCompleted = filtered.filter((t) => t.status !== 'void').reduce((s, t) => s + t.total, 0);

    container.innerHTML = `<div class="toolbar"><div class="toolbar-left" style="flex:1"><div class="search-box" style="max-width:290px">${WM.icon('search')}<input type="text" class="input" id="tx-search" placeholder="Cari no. nota, kasir, menu..." value="${WM.esc(txSearch)}" /></div><select class="select" id="tx-method" style="width:auto;min-width:140px"><option value="all">Semua Metode</option>${['Tunai', 'QRIS', 'Transfer', 'Debit'].map((m) => `<option value="${m}" ${txMethod === m ? 'selected' : ''}>${m}</option>`).join('')}</select><input type="date" class="input" id="tx-date" style="width:auto" value="${WM.esc(txDateFilter)}" />${(txSearch || txMethod !== 'all' || txDateFilter) ? `<button type="button" class="btn btn-sm btn-secondary" id="tx-reset-filter">Reset</button>` : ''}</div><div class="toolbar-right"><span class="badge badge-purple" style="padding:8px 13px;font-size:12.5px">Total: ${WM.formatRupiah(totalCompleted)} (${filtered.length} nota)</span><button type="button" class="btn btn-sm btn-soft-orange" id="tx-export-csv">${WM.icon('download')} Export CSV</button></div></div>
      <div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>No. Nota</th><th>Waktu</th><th>Pelanggan</th><th>Kasir</th><th>Item</th><th>Metode</th><th class="text-right">Total</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        ${filtered.length ? filtered.map((t) => `<tr><td><strong>${WM.esc(t.invoiceNo)}</strong></td><td class="text-muted" style="white-space:nowrap">${WM.formatDateTime(t.createdAt)}</td><td>${WM.esc(t.customerName || 'Umum')}</td><td>${WM.esc(t.cashierName)}</td><td style="max-width:220px;font-size:12.5px">${WM.esc((t.items || []).map((i) => `${i.name} (${i.qty})`).join(', '))}</td><td><span class="badge badge-purple">${WM.esc(t.paymentMethod)}</span></td><td class="text-right fw-800">${WM.formatRupiah(t.total)}</td><td>${t.status === 'void' ? '<span class="badge badge-rose">Batal</span>' : '<span class="badge badge-emerald">Selesai</span>'}</td><td><div class="action-btns"><button type="button" class="btn btn-xs btn-soft-purple" data-tx-view="${WM.esc(t.id)}">Struk</button>${perm.canVoid && t.status !== 'void' ? `<button type="button" class="btn btn-xs btn-soft-danger" data-tx-void="${WM.esc(t.id)}">Void</button>` : ''}</div></td></tr>`).join('') : `<tr><td colspan="9" class="text-center text-muted" style="padding:32px">Tidak ada transaksi.</td></tr>`}
      </tbody></table></div></div>`;

    document.getElementById('tx-search').oninput = (e) => { txSearch = e.target.value; const pos = e.target.selectionStart; WM.views.transactions(container); const n = document.getElementById('tx-search'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } };
    document.getElementById('tx-method').onchange = (e) => { txMethod = e.target.value; WM.views.transactions(container); };
    document.getElementById('tx-date').onchange = (e) => { txDateFilter = e.target.value; WM.views.transactions(container); };
    const rBtn = document.getElementById('tx-reset-filter'); if (rBtn) rBtn.onclick = () => { txSearch = ''; txMethod = 'all'; txDateFilter = ''; WM.views.transactions(container); };
    document.getElementById('tx-export-csv').onclick = () => WM.downloadCSV('riwayat-transaksi-warung-mozza.csv', ['No Nota', 'Waktu', 'Kasir', 'Pelanggan', 'Metode', 'Subtotal', 'Diskon', 'Total', 'Status'], filtered.map((t) => [t.invoiceNo, WM.formatDateTime(t.createdAt), t.cashierName, t.customerName || 'Umum', t.paymentMethod, t.subtotal, t.discountAmount || 0, t.total, t.status]));
    container.querySelectorAll('[data-tx-view]').forEach((b) => { b.onclick = () => { const tx = WM.state.transactions.find((x) => x.id === b.dataset.txView); if (tx) WM.showReceiptModal(tx); }; });
    container.querySelectorAll('[data-tx-void]').forEach((b) => { b.onclick = () => {
      const tx = WM.state.transactions.find((x) => x.id === b.dataset.txVoid); if (!tx) return;
      WM.confirmModal(`Batalkan transaksi ${tx.invoiceNo}? Stok produk & bahan akan dikembalikan.`, () => {
        tx.status = 'void';
        (tx.items || []).forEach((it) => { const p = WM.state.products.find((x) => x.id === it.productId); if (p) { p.stock += it.qty; WM.persistDoc('products', p); (p.recipe || []).forEach((r) => { const g = WM.state.ingredients.find((x) => x.id === r.ingredientId); if (g) { g.stock = Math.round((g.stock + r.qty * it.qty) * 100) / 100; WM.persistDoc('ingredients', g); } }); } });
        WM.persistDoc('transactions', tx); WM.saveState(); WM.updateSidebarBadges(); WM.toast(`Transaksi ${tx.invoiceNo} dibatalkan.`, 'warning'); WM.views.transactions(container);
      });
    }; });
  };

  let expCatFilter = 'all';

  WM.views.expenses = function (container) {
    const expList = WM.state.expenses.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const filtered = expList.filter((e) => expCatFilter === 'all' || e.category === expCatFilter);
    const totalAll = filtered.reduce((s, e) => s + e.amount, 0);
    const todayTotal = expList.filter((e) => WM.isSameDay(e.date, new Date().toISOString())).reduce((s, e) => s + e.amount, 0);
    const bahanTotal = expList.filter((e) => e.category === 'Bahan Baku').reduce((s, e) => s + e.amount, 0);

    container.innerHTML = `<div class="kpi-grid mb-3" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi-card hero-orange"><div><div class="kpi-label">Total Pengeluaran</div><div class="kpi-value">${WM.formatRupiah(totalAll)}</div><div class="kpi-meta">${filtered.length} catatan</div></div><div class="kpi-icon white-translucent">${WM.icon('expense')}</div></div>
        <div class="kpi-card"><div><div class="kpi-label">Hari Ini</div><div class="kpi-value">${WM.formatRupiah(todayTotal)}</div><div class="kpi-meta">Biaya operasional</div></div><div class="kpi-icon rose">${WM.icon('wallet')}</div></div>
        <div class="kpi-card"><div><div class="kpi-label">Belanja Bahan Baku</div><div class="kpi-value">${WM.formatRupiah(bahanTotal)}</div><div class="kpi-meta">Total belanja</div></div><div class="kpi-icon purple">${WM.icon('layers')}</div></div>
      </div>
      <div class="toolbar"><div class="filter-pills">${['all', 'Bahan Baku', 'Operasional', 'Listrik/Air/Gas', 'Gaji', 'Lainnya'].map((cat) => `<button type="button" class="filter-pill ${expCatFilter === cat ? 'active' : ''}" data-exp-cat="${cat}">${cat === 'all' ? 'Semua' : cat}</button>`).join('')}</div><button type="button" class="btn btn-primary" id="btn-add-exp">${WM.icon('plus')} Catat Pengeluaran</button></div>
      <div class="card"><div class="table-wrap"><table class="table"><thead><tr><th>Tanggal</th><th>Keperluan</th><th>Kategori</th><th>Catatan</th><th>Petugas</th><th class="text-right">Nominal</th><th>Aksi</th></tr></thead><tbody>
        ${filtered.map((e) => `<tr><td class="text-muted">${WM.formatDate(e.date)}</td><td><strong>${WM.esc(e.title)}</strong></td><td><span class="badge badge-orange">${WM.esc(e.category)}</span></td><td class="text-muted">${WM.esc(e.note || '-')}</td><td>${WM.esc(e.userName || '-')}</td><td class="text-right fw-800 text-rose">${WM.formatRupiah(e.amount)}</td><td><div class="action-btns"><button type="button" class="btn btn-xs btn-soft-purple" data-edit-exp="${WM.esc(e.id)}">Edit</button><button type="button" class="btn btn-xs btn-soft-danger" data-del-exp="${WM.esc(e.id)}">Hapus</button></div></td></tr>`).join('')}
      </tbody></table></div></div>`;

    container.querySelectorAll('[data-exp-cat]').forEach((b) => { b.onclick = () => { expCatFilter = b.dataset.expCat; WM.views.expenses(container); }; });
    document.getElementById('btn-add-exp').onclick = () => openExpenseModal(null, container);
    container.querySelectorAll('[data-edit-exp]').forEach((b) => { b.onclick = () => { const exp = WM.state.expenses.find((x) => x.id === b.dataset.editExp); if (exp) openExpenseModal(exp, container); }; });
    container.querySelectorAll('[data-del-exp]').forEach((b) => { b.onclick = () => { const exp = WM.state.expenses.find((x) => x.id === b.dataset.delExp); if (!exp) return; WM.confirmModal(`Hapus "${exp.title}"?`, () => { WM.state.expenses = WM.state.expenses.filter((x) => x.id !== exp.id); WM.deleteDoc('expenses', exp.id); WM.saveState(); WM.toast('Pengeluaran dihapus.', 'success'); WM.views.expenses(container); }); }; });
  };

  function openExpenseModal(exp, parentContainer) {
    const isEdit = !!exp, e = exp || { title: '', category: 'Bahan Baku', amount: 0, date: new Date().toISOString(), note: '' };
    WM.openModal({ title: isEdit ? 'Edit Pengeluaran' : 'Catat Pengeluaran Baru', size: 'sm',
      body: `<div class="form-stack"><div class="form-group"><label>Keperluan *</label><input type="text" class="input" id="em-title" value="${WM.esc(e.title)}" /></div><div class="form-grid-2"><div class="form-group"><label>Kategori</label><select class="select" id="em-cat">${['Bahan Baku', 'Operasional', 'Listrik/Air/Gas', 'Gaji', 'Lainnya'].map((c) => `<option value="${c}" ${e.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="form-group"><label>Tanggal</label><input type="date" class="input" id="em-date" value="${WM.toDateInputValue(e.date)}" /></div></div><div class="form-group"><label>Nominal (Rp) *</label><input type="number" min="0" class="input" id="em-amount" value="${e.amount || ''}" /></div><div class="form-group"><label>Catatan</label><textarea class="textarea" id="em-note">${WM.esc(e.note || '')}</textarea></div></div>`,
      footer: `<button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button><button type="button" class="btn btn-primary" id="em-save-btn">Simpan</button>`,
      onReady: () => { document.getElementById('em-save-btn').onclick = () => {
        const title = document.getElementById('em-title').value.trim(), amount = Math.max(0, Number(document.getElementById('em-amount').value) || 0);
        if (!title || amount <= 0) return WM.toast('Keperluan & nominal wajib diisi.', 'error');
        const updated = { id: isEdit ? e.id : WM.uid('exp'), title, category: document.getElementById('em-cat').value, amount, date: new Date((document.getElementById('em-date').value || WM.toDateInputValue()) + 'T10:00:00').toISOString(), note: document.getElementById('em-note').value.trim(), userName: isEdit ? (e.userName || WM.currentUser.name) : WM.currentUser.name };
        if (isEdit) WM.state.expenses[WM.state.expenses.findIndex((x) => x.id === e.id)] = updated; else WM.state.expenses.unshift(updated);
        WM.persistDoc('expenses', updated); WM.saveState(); WM.closeModal(); WM.toast('Pengeluaran disimpan.', 'success'); WM.views.expenses(parentContainer);
      }; }
    });
  }

  let reportPeriod = 'weekly';

  WM.views.reports = function (container) {
    const now = new Date(), startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let startDate = new Date(startOfToday), periodLabel = 'Harian (Hari Ini)';
    if (reportPeriod === 'weekly') { startDate.setDate(startOfToday.getDate() - 6); periodLabel = 'Mingguan (7 Hari)'; }
    else if (reportPeriod === 'monthly') { startDate.setDate(startOfToday.getDate() - 29); periodLabel = 'Bulanan (30 Hari)'; }
    else if (reportPeriod === 'all') { startDate = new Date(2020, 0, 1); periodLabel = 'Semua Periode'; }

    const txInRange = WM.state.transactions.filter((t) => t.status !== 'void' && new Date(t.createdAt) >= startDate);
    const expInRange = WM.state.expenses.filter((e) => new Date(e.date) >= startDate);
    const revenue = txInRange.reduce((s, t) => s + t.total, 0);
    const cogs = txInRange.reduce((s, t) => s + (t.totalCost || 0), 0);
    const grossProfit = revenue - cogs;
    const totalExpense = expInRange.reduce((s, e) => s + e.amount, 0);
    const netProfit = grossProfit - totalExpense;

    const dayCount = reportPeriod === 'daily' ? 1 : (reportPeriod === 'weekly' ? 7 : 14);
    const labels = [], revSeries = [], expSeries = [];
    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(startOfToday); d.setDate(d.getDate() - i); const iso = d.toISOString();
      labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
      revSeries.push(txInRange.filter((t) => WM.isSameDay(t.createdAt, iso)).reduce((s, t) => s + t.total, 0));
      expSeries.push(expInRange.filter((e) => WM.isSameDay(e.date, iso)).reduce((s, e) => s + e.amount, 0));
    }

    const pmColors = { Tunai: '#7c3aed', QRIS: '#f97316', Transfer: '#10b981', Debit: '#0ea5e9' };
    const pmTotals = { Tunai: 0, QRIS: 0, Transfer: 0, Debit: 0 };
    txInRange.forEach((t) => { pmTotals[t.paymentMethod] = (pmTotals[t.paymentMethod] || 0) + t.total; });
    const prodAgg = {};
    txInRange.forEach((t) => (t.items || []).forEach((it) => { if (!prodAgg[it.productId]) prodAgg[it.productId] = { name: it.name, qty: 0, rev: 0, cost: 0 }; prodAgg[it.productId].qty += it.qty; prodAgg[it.productId].rev += it.subtotal; prodAgg[it.productId].cost += (it.cost || 0) * it.qty; }));
    const topProds = Object.values(prodAgg).sort((a, b) => b.rev - a.rev);

    container.innerHTML = `<div class="toolbar"><div class="tabs" style="margin-bottom:0">${['daily', 'weekly', 'monthly', 'all'].map((k) => `<button type="button" class="tab-btn ${reportPeriod === k ? 'active' : ''}" data-rper="${k}">${{ daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan', all: 'Semua' }[k]}</button>`).join('')}</div><div class="toolbar-right"><button type="button" class="btn btn-sm btn-soft-orange" id="rep-export-csv">${WM.icon('download')} Export CSV</button><button type="button" class="btn btn-sm btn-primary" id="rep-print-btn">${WM.icon('printer')} Cetak Laporan</button></div></div>
      <div class="kpi-grid mb-3">
        <div class="kpi-card hero-purple"><div><div class="kpi-label">Total Omzet</div><div class="kpi-value">${WM.formatRupiah(revenue)}</div><div class="kpi-meta">${txInRange.length} transaksi</div></div><div class="kpi-icon white-translucent">${WM.icon('wallet')}</div></div>
        <div class="kpi-card"><div><div class="kpi-label">HPP (Modal)</div><div class="kpi-value">${WM.formatRupiah(cogs)}</div><div class="kpi-meta">Laba kotor ${WM.formatRupiah(grossProfit)}</div></div><div class="kpi-icon orange">${WM.icon('layers')}</div></div>
        <div class="kpi-card"><div><div class="kpi-label">Pengeluaran</div><div class="kpi-value text-rose">${WM.formatRupiah(totalExpense)}</div><div class="kpi-meta">${expInRange.length} catatan</div></div><div class="kpi-icon rose">${WM.icon('expense')}</div></div>
        <div class="kpi-card ${netProfit >= 0 ? 'hero-orange' : ''}"><div><div class="kpi-label">Laba Bersih</div><div class="kpi-value">${WM.formatRupiah(netProfit)}</div><div class="kpi-meta">${revenue ? Math.round((netProfit / revenue) * 100) : 0}% margin</div></div><div class="kpi-icon ${netProfit >= 0 ? 'white-translucent' : 'rose'}">${WM.icon('trending')}</div></div>
      </div>
      <div class="grid-dashboard-main mb-3"><div class="card"><div class="card-header"><div><h3 class="card-title">Omzet vs Pengeluaran</h3><p class="card-subtitle">${periodLabel}</p></div></div><div class="chart-box" id="rep-bar-chart"></div></div><div class="card"><div class="card-header"><div><h3 class="card-title">Metode Pembayaran</h3><p class="card-subtitle">Distribusi penerimaan</p></div></div><div id="rep-donut-chart"></div></div></div>
      <div class="card"><div class="card-header"><h3 class="card-title">Performa per Menu</h3></div><div class="table-wrap"><table class="table"><thead><tr><th>Menu</th><th class="text-center">Qty</th><th class="text-right">Omzet</th><th class="text-right">HPP</th><th class="text-right">Laba Kotor</th></tr></thead><tbody>
        ${topProds.map((p) => `<tr><td><strong>${WM.esc(p.name)}</strong></td><td class="text-center fw-700">${p.qty}</td><td class="text-right">${WM.formatRupiah(p.rev)}</td><td class="text-right text-muted">${WM.formatRupiah(p.cost)}</td><td class="text-right fw-800 text-emerald">${WM.formatRupiah(p.rev - p.cost)}</td></tr>`).join('')}
      </tbody></table></div></div>`;

    WM.Charts.renderBarChart(document.getElementById('rep-bar-chart'), labels, revSeries, { seriesB: expSeries });
    WM.Charts.renderDonutChart(document.getElementById('rep-donut-chart'), Object.keys(pmTotals).map((k) => ({ label: k, value: pmTotals[k], color: pmColors[k] })));
    container.querySelectorAll('[data-rper]').forEach((b) => { b.onclick = () => { reportPeriod = b.dataset.rper; WM.views.reports(container); }; });
    document.getElementById('rep-export-csv').onclick = () => WM.downloadCSV(`laporan-penjualan-${reportPeriod}.csv`, ['Menu', 'Qty', 'Omzet', 'HPP', 'Laba Kotor'], topProds.map((p) => [p.name, p.qty, p.rev, p.cost, p.rev - p.cost]));
    document.getElementById('rep-print-btn').onclick = () => {
      document.body.classList.add('print-report');
      document.getElementById('print-area').innerHTML = `<h2>Laporan Penjualan — ${WM.esc(WM.state.settings.storeName)}</h2><p>${periodLabel}</p><table><tr><th>Omzet</th><th>HPP</th><th>Pengeluaran</th><th>Laba Bersih</th></tr><tr><td>${WM.formatRupiah(revenue)}</td><td>${WM.formatRupiah(cogs)}</td><td>${WM.formatRupiah(totalExpense)}</td><td><strong>${WM.formatRupiah(netProfit)}</strong></td></tr></table>`;
      window.print(); setTimeout(() => document.body.classList.remove('print-report'), 500);
    };
  };
})();
