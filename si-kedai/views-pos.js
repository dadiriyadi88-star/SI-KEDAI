/* =========================================================
   WARUNG MOZZA — Dashboard & Kasir / POS Views
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  WM.views = WM.views || {};

  // Thermal Receipt HTML Builder (Reusable by POS, Riwayat, Settings preview)
  WM.buildReceiptHTML = function (tx, settingsOverride) {
    const s = settingsOverride || WM.state.settings || {};
    const paperClass = s.receiptPaper === '58' ? 'paper-58' : 'paper-80';
    const itemsHtml = (tx.items || []).map((it) => {
      const noteLine = (s.showNoteOnReceipt !== false && it.note)
        ? `<div style="font-size:10.5px;color:#475569">  * ${WM.esc(it.note)}</div>` : '';
      return `
        <div class="receipt-item-block">
          <div class="receipt-item-name">${WM.esc(it.name)}</div>
          <div class="receipt-row">
            <span>${it.qty} x ${WM.formatRupiah(it.price)}</span>
            <span>${WM.formatRupiah(it.subtotal)}</span>
          </div>
          ${noteLine}
        </div>
      `;
    }).join('');

    const cashierRow = s.showCashierOnReceipt !== false
      ? `<div class="receipt-row"><span>Kasir</span><span>${WM.esc(tx.cashierName || '-')}</span></div>` : '';
    const custRow = (s.showCustomerOnReceipt !== false && tx.customerName && tx.customerName !== 'Umum')
      ? `<div class="receipt-row"><span>Pelanggan</span><span>${WM.esc(tx.customerName)}</span></div>` : '';
    const taxRow = tx.taxAmount > 0
      ? `<div class="receipt-row"><span>Pajak/Service</span><span>${WM.formatRupiah(tx.taxAmount)}</span></div>` : '';
    const statusStamp = tx.status === 'void'
      ? `<div style="text-align:center;border:1.5px solid #dc2626;color:#dc2626;font-weight:800;padding:3px;margin:6px 0;">*** TRANSAKSI DIBATALKAN ***</div>` : '';

    return `
      <div class="receipt-paper ${paperClass}">
        <div class="receipt-center">
          <p class="receipt-brand">${WM.esc((s.storeName || 'WARUNG MOZZA').toUpperCase())}</p>
          <div>${WM.esc(s.tagline || 'Warung Makan & Minuman')}</div>
          ${s.address ? `<div style="font-size:10.5px;margin-top:2px">${WM.esc(s.address)}</div>` : ''}
          ${s.phone ? `<div style="font-size:10.5px">Telp: ${WM.esc(s.phone)}</div>` : ''}
        </div>
        ${statusStamp}
        <hr class="receipt-hr" />
        <div class="receipt-row"><span>No</span><strong>${WM.esc(tx.invoiceNo)}</strong></div>
        <div class="receipt-row"><span>Waktu</span><span>${WM.formatDateTime(tx.createdAt)}</span></div>
        ${cashierRow}
        ${custRow}
        <hr class="receipt-hr" />
        ${itemsHtml}
        <hr class="receipt-hr" />
        <div class="receipt-row"><span>Subtotal</span><span>${WM.formatRupiah(tx.subtotal)}</span></div>
        <div class="receipt-row"><span>Diskon</span><span>${tx.discountAmount > 0 ? '-' : ''}${WM.formatRupiah(tx.discountAmount || 0)}</span></div>
        ${taxRow}
        <hr class="receipt-hr" />
        <div class="receipt-row receipt-total-row"><span>TOTAL</span><span>${WM.formatRupiah(tx.total)}</span></div>
        <hr class="receipt-hr" />
        <div class="receipt-row"><span>${WM.esc(tx.paymentMethod || 'Tunai')}</span><span>${WM.formatRupiah(tx.amountPaid)}</span></div>
        <div class="receipt-row"><span>Kembalian</span><span>${WM.formatRupiah(tx.changeAmount || 0)}</span></div>
        <div class="receipt-footer-msg">
          ${WM.esc(s.receiptFooter || 'Terima kasih telah berbelanja 🙏')}
        </div>
      </div>
    `;
  };

  WM.showReceiptModal = function (tx, options) {
    const isNew = options && options.isNew;
    const textReceipt = WM.buildReceiptText(tx);
    WM.openModal({
      title: isNew ? 'Transaksi Berhasil! Struk Siap Cetak' : `Struk ${tx.invoiceNo}`,
      size: 'sm',
      body: `
        ${isNew ? `<div class="alert-banner info" style="margin-bottom:12px"><div><strong>✅ Pembayaran ${WM.esc(tx.paymentMethod)} diterima</strong><div style="font-size:12px">Kembalian: <strong>${WM.formatRupiah(tx.changeAmount || 0)}</strong></div></div></div>` : ''}
        <div class="receipt-wrapper">${WM.buildReceiptHTML(tx)}</div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary btn-sm" id="rcp-copy-btn">Salin Teks</button>
        <button type="button" class="btn btn-primary btn-sm" id="rcp-print-btn">${WM.icon('printer')} Cetak Thermal</button>
        <button type="button" class="btn btn-accent btn-sm" id="rcp-done-btn">${isNew ? 'Transaksi Baru' : 'Tutup'}</button>
      `,
      onReady: () => {
        document.getElementById('rcp-copy-btn').onclick = () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(textReceipt).then(() => WM.toast('Teks struk disalin!', 'success'));
          } else {
            WM.toast('Salin manual tidak didukung browser ini.', 'warning');
          }
        };
        document.getElementById('rcp-print-btn').onclick = () => WM.printReceipt(tx);
        document.getElementById('rcp-done-btn').onclick = () => WM.closeModal();
      }
    });
  };

  WM.buildReceiptText = function (tx) {
    const s = WM.state.settings || {};
    const lines = [
      (s.storeName || 'WARUNG MOZZA').toUpperCase(),
      s.tagline || '',
      '--------------------------------',
      `No    : ${tx.invoiceNo}`,
      `Waktu : ${WM.formatDateTime(tx.createdAt)}`,
      `Kasir : ${tx.cashierName || '-'}`,
      '--------------------------------'
    ];
    (tx.items || []).forEach((it) => {
      lines.push(it.name);
      lines.push(`${it.qty} x ${WM.formatRupiah(it.price)} = ${WM.formatRupiah(it.subtotal)}`);
    });
    lines.push('--------------------------------');
    lines.push(`Subtotal  : ${WM.formatRupiah(tx.subtotal)}`);
    lines.push(`Diskon    : ${WM.formatRupiah(tx.discountAmount || 0)}`);
    if (tx.taxAmount > 0) lines.push(`Pajak     : ${WM.formatRupiah(tx.taxAmount)}`);
    lines.push(`TOTAL     : ${WM.formatRupiah(tx.total)}`);
    lines.push(`${tx.paymentMethod.padEnd(10)}: ${WM.formatRupiah(tx.amountPaid)}`);
    lines.push(`Kembalian : ${WM.formatRupiah(tx.changeAmount || 0)}`);
    lines.push('--------------------------------');
    lines.push(s.receiptFooter || 'Terima kasih!');
    return lines.join('\n');
  };

  WM.printReceipt = function (tx) {
    document.body.classList.remove('print-report');
    const pa = document.getElementById('print-area');
    pa.innerHTML = WM.buildReceiptHTML(tx);
    window.print();
  };

  /* -------------------- DASHBOARD VIEW -------------------- */
  WM.views.dashboard = function (container) {
    const user = WM.currentUser;
    const perm = WM.ROLE_PERMISSIONS[user.role];
    const isLimited = perm.dashboardScope === 'limited';
    const todayIso = new Date().toISOString();

    const completedTx = WM.state.transactions.filter((t) => t.status !== 'void');
    const todayTxAll = completedTx.filter((t) => WM.isSameDay(t.createdAt, todayIso));
    const todayTx = isLimited ? todayTxAll.filter((t) => t.cashierId === user.id) : todayTxAll;

    const todayRevenue = todayTx.reduce((s, t) => s + t.total, 0);
    const todayProfit = todayTx.reduce((s, t) => s + (t.profit != null ? t.profit : (t.total - (t.totalCost || 0))), 0);
    const todayExpenses = WM.state.expenses
      .filter((e) => WM.isSameDay(e.date, todayIso))
      .reduce((s, e) => s + e.amount, 0);
    const activeProducts = WM.state.products.filter((p) => p.active !== false).length;

    const lowProducts = WM.state.products.filter((p) => p.active !== false && p.stock <= p.minStock);
    const lowIngredients = WM.state.ingredients.filter((i) => i.stock <= i.minStock);
    const totalLowAlerts = lowProducts.length + lowIngredients.length;

    // 7-day trend
    const labels = [];
    const revSeries = [];
    const expSeries = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString();
      labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
      const dayRev = completedTx.filter((t) => WM.isSameDay(t.createdAt, iso)).reduce((s, t) => s + t.total, 0);
      const dayExp = WM.state.expenses.filter((e) => WM.isSameDay(e.date, iso)).reduce((s, e) => s + e.amount, 0);
      revSeries.push(dayRev);
      expSeries.push(dayExp);
    }

    // Top products across completed transactions (last 14 days)
    const soldMap = {};
    completedTx.forEach((t) => {
      (t.items || []).forEach((it) => {
        if (!soldMap[it.productId]) {
          soldMap[it.productId] = { name: it.name, qty: 0, revenue: 0 };
        }
        soldMap[it.productId].qty += it.qty;
        soldMap[it.productId].revenue += it.subtotal;
      });
    });
    const topProducts = Object.values(soldMap).sort((a, b) => b.qty - a.qty).slice(0, 5);
    const maxQty = topProducts.length ? topProducts[0].qty : 1;

    // Recent transactions
    const recentSource = isLimited ? completedTx.filter((t) => t.cashierId === user.id) : WM.state.transactions;
    const recentTx = recentSource.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);

    // Alert banner
    const alertBanner = (!isLimited && totalLowAlerts > 0)
      ? `<div class="alert-banner">
           <div><strong>⚠️ ${totalLowAlerts} Peringatan Stok Menipis</strong> — ${lowProducts.length} produk &amp; ${lowIngredients.length} bahan baku perlu segera diisi ulang.</div>
           <div class="flex gap-1">
             <button type="button" class="btn btn-sm btn-soft-orange" data-nav="stock">Cek Stok Produk</button>
             <button type="button" class="btn btn-sm btn-secondary" data-nav="ingredients">Cek Bahan Baku</button>
           </div>
         </div>`
      : '';

    const kpiHtml = isLimited
      ? `
        <div class="kpi-grid">
          <div class="kpi-card hero-purple">
            <div><div class="kpi-label">Penjualan Shift Anda</div><div class="kpi-value">${WM.formatRupiah(todayRevenue)}</div><div class="kpi-meta">Hari ini</div></div>
            <div class="kpi-icon white-translucent">${WM.icon('wallet')}</div>
          </div>
          <div class="kpi-card hero-orange">
            <div><div class="kpi-label">Transaksi Anda</div><div class="kpi-value">${todayTx.length}</div><div class="kpi-meta">Nota berhasil hari ini</div></div>
            <div class="kpi-icon white-translucent">${WM.icon('receipt')}</div>
          </div>
          <div class="kpi-card">
            <div><div class="kpi-label">Rata-rata Nota</div><div class="kpi-value">${WM.formatRupiah(todayTx.length ? todayRevenue / todayTx.length : 0)}</div><div class="kpi-meta">Per pelanggan</div></div>
            <div class="kpi-icon purple">${WM.icon('trending')}</div>
          </div>
          <div class="kpi-card">
            <div><div class="kpi-label">Produk Siap Jual</div><div class="kpi-value">${activeProducts}</div><div class="kpi-meta">${lowProducts.length} stok menipis</div></div>
            <div class="kpi-icon emerald">${WM.icon('box')}</div>
          </div>
        </div>
      `
      : `
        <div class="kpi-grid">
          <div class="kpi-card hero-purple">
            <div><div class="kpi-label">Omzet Hari Ini</div><div class="kpi-value">${WM.formatRupiah(todayRevenue)}</div><div class="kpi-meta">${todayTx.length} transaksi selesai</div></div>
            <div class="kpi-icon white-translucent">${WM.icon('wallet')}</div>
          </div>
          <div class="kpi-card hero-orange">
            <div><div class="kpi-label">Laba Bersih Hari Ini</div><div class="kpi-value">${WM.formatRupiah(todayProfit - todayExpenses)}</div><div class="kpi-meta">Laba kotor ${WM.formatRupiah(todayProfit)}</div></div>
            <div class="kpi-icon white-translucent">${WM.icon('trending')}</div>
          </div>
          <div class="kpi-card">
            <div><div class="kpi-label">Pengeluaran Hari Ini</div><div class="kpi-value">${WM.formatRupiah(todayExpenses)}</div><div class="kpi-meta">Belanja &amp; operasional</div></div>
            <div class="kpi-icon rose">${WM.icon('expense')}</div>
          </div>
          <div class="kpi-card">
            <div><div class="kpi-label">Produk Aktif</div><div class="kpi-value">${activeProducts}</div><div class="kpi-meta">${totalLowAlerts} item stok menipis</div></div>
            <div class="kpi-icon emerald">${WM.icon('box')}</div>
          </div>
        </div>
      `;

    container.innerHTML = `
      ${alertBanner}
      ${kpiHtml}

      ${isLimited ? `
        <div class="card mt-3" style="background:linear-gradient(135deg,#f5f3ff,#fff7ed);border-color:#ddd6fe;">
          <div class="flex-between flex-wrap">
            <div>
              <h3 class="card-title">Halo, ${WM.esc(user.name)}! Siap melayani pelanggan?</h3>
              <p class="card-subtitle">Buka halaman Kasir / POS untuk memproses pesanan cepat dan mencetak struk thermal.</p>
            </div>
            <button type="button" class="btn btn-accent btn-lg" data-nav="pos">${WM.icon('pos')} Mulai Transaksi Kasir</button>
          </div>
        </div>
      ` : `
        <div class="grid-dashboard-main mt-3">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Tren Omzet vs Pengeluaran (7 Hari)</h3>
                <p class="card-subtitle">Pantau performa harian usaha secara real-time</p>
              </div>
              <button type="button" class="btn btn-sm btn-soft-purple" data-nav="reports">Lihat Laporan</button>
            </div>
            <div class="chart-box" id="dash-bar-chart"></div>
          </div>
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">Menu Terlaris</h3>
                <p class="card-subtitle">Berdasarkan jumlah porsi terjual</p>
              </div>
            </div>
            <div class="list-stack">
              ${topProducts.length ? topProducts.map((tp, idx) => `
                <div class="list-row">
                  <div class="list-row-left" style="flex:1">
                    <span class="rank-badge ${idx === 0 ? 'top1' : ''}">${idx + 1}</span>
                    <div style="flex:1;min-width:0">
                      <div class="flex-between" style="gap:8px">
                        <strong style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${WM.esc(tp.name)}</strong>
                        <span class="text-purple fw-700" style="font-size:12px">${tp.qty} terjual</span>
                      </div>
                      <div class="progress-track"><div class="progress-fill" style="width:${Math.round((tp.qty / maxQty) * 100)}%"></div></div>
                    </div>
                  </div>
                </div>
              `).join('') : '<div class="empty-state"><p>Belum ada data penjualan.</p></div>'}
            </div>
          </div>
        </div>
      `}

      <div class="card mt-3">
        <div class="card-header">
          <div>
            <h3 class="card-title">Transaksi Terbaru</h3>
            <p class="card-subtitle">${isLimited ? 'Riwayat transaksi Anda' : 'Aktivitas kasir terkini dari semua perangkat'}</p>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" data-nav="transactions">Semua Riwayat</button>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>No. Nota</th>
                <th>Waktu</th>
                <th>Kasir</th>
                <th>Metode</th>
                <th class="text-right">Total</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${recentTx.map((t) => `
                <tr>
                  <td><strong>${WM.esc(t.invoiceNo)}</strong></td>
                  <td class="text-muted">${WM.formatDateTime(t.createdAt)}</td>
                  <td>${WM.esc(t.cashierName)}</td>
                  <td><span class="badge badge-purple">${WM.esc(t.paymentMethod)}</span></td>
                  <td class="text-right fw-800">${WM.formatRupiah(t.total)}</td>
                  <td>${t.status === 'void' ? '<span class="badge badge-rose">Batal</span>' : '<span class="badge badge-emerald">Selesai</span>'}</td>
                  <td><button type="button" class="btn btn-xs btn-soft-purple" data-reprint-tx="${WM.esc(t.id)}">Struk</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    if (!isLimited) {
      WM.Charts.renderBarChart(
        document.getElementById('dash-bar-chart'),
        labels,
        revSeries,
        { seriesB: expSeries, labelA: 'Omzet', labelB: 'Pengeluaran', colorA: '#7c3aed', colorB: '#f97316' }
      );
    }

    container.querySelectorAll('[data-reprint-tx]').forEach((btn) => {
      btn.onclick = () => {
        const tx = WM.state.transactions.find((x) => x.id === btn.dataset.reprintTx);
        if (tx) WM.showReceiptModal(tx);
      };
    });
  };

  /* -------------------- KASIR / POS VIEW -------------------- */
  WM.posState = {
    categoryId: 'all',
    search: '',
    discountType: 'nominal',
    discountValue: 0,
    customerName: '',
    mobileCartOpen: false
  };

  function calcCartTotals() {
    const subtotal = WM.cart.reduce((s, it) => s + it.price * it.qty, 0);
    const totalQty = WM.cart.reduce((s, it) => s + it.qty, 0);
    let discountAmount = 0;
    const rawDisc = Math.max(0, Number(WM.posState.discountValue) || 0);
    if (WM.posState.discountType === 'percent') {
      discountAmount = Math.round(subtotal * Math.min(100, rawDisc) / 100);
    } else {
      discountAmount = Math.min(subtotal, Math.round(rawDisc));
    }
    const afterDisc = Math.max(0, subtotal - discountAmount);
    const taxPct = Math.max(0, Number(WM.state.settings.taxPercent) || 0);
    const taxAmount = Math.round(afterDisc * taxPct / 100);
    const total = afterDisc + taxAmount;
    return { subtotal, totalQty, discountAmount, taxAmount, taxPct, total };
  }

  WM.views.pos = function (container) {
    const cats = WM.state.categories;
    const cartMap = Object.fromEntries(WM.cart.map((c) => [c.productId, c.qty]));

    const filteredProducts = WM.state.products.filter((p) => {
      if (p.active === false) return false;
      if (WM.posState.categoryId !== 'all' && p.categoryId !== WM.posState.categoryId) return false;
      if (WM.posState.search) {
        const q = WM.posState.search.toLowerCase();
        return p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      }
      return true;
    });

    const catNameMap = Object.fromEntries(cats.map((c) => [c.id, c.name]));
    const totals = calcCartTotals();

    container.innerHTML = `
      <div class="pos-layout">
        <!-- CATALOG PANE -->
        <section class="pos-catalog-pane">
          <div class="pos-search-row">
            <div class="search-box">
              ${WM.icon('search')}
              <input type="text" class="input" id="pos-search-input" placeholder="Cari menu makanan, minuman, atau kode SKU..." value="${WM.esc(WM.posState.search)}" />
            </div>
            <span class="badge badge-purple" style="padding:8px 13px;font-size:12.5px">${filteredProducts.length} Menu</span>
          </div>

          <div class="pos-cat-strip">
            <button type="button" class="filter-pill ${WM.posState.categoryId === 'all' ? 'active' : ''}" data-pos-cat="all">🍽️ Semua</button>
            ${cats.map((c) => `
              <button type="button" class="filter-pill ${WM.posState.categoryId === c.id ? 'active' : ''}" data-pos-cat="${WM.esc(c.id)}">
                ${WM.esc(c.icon || '📦')} ${WM.esc(c.name)}
              </button>
            `).join('')}
          </div>

          <div class="pos-product-grid" id="pos-product-grid">
            ${filteredProducts.length ? filteredProducts.map((p) => {
              const inCartQty = cartMap[p.id] || 0;
              const isOut = p.stock <= 0;
              const isLow = !isOut && p.stock <= p.minStock;
              const stockClass = isOut ? 'empty' : (isLow ? 'low' : '');
              const stockLabel = isOut ? 'Habis' : `Stok ${p.stock}`;
              const media = p.image
                ? `<img src="${WM.esc(p.image)}" alt="${WM.esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='block'" /><span class="product-emoji-fallback" style="display:none">${WM.esc(p.emoji || '🍽️')}</span>`
                : `<span class="product-emoji-fallback">${WM.esc(p.emoji || '🍽️')}</span>`;
              return `
                <button type="button" class="product-card ${inCartQty ? 'in-cart' : ''} ${isOut ? 'out-of-stock' : ''}" data-add-prod="${WM.esc(p.id)}" ${isOut ? 'disabled' : ''}>
                  <div class="product-img-wrap">
                    ${media}
                    <span class="product-stock-chip ${stockClass}">${stockLabel}</span>
                    ${inCartQty ? `<span class="product-qty-badge">${inCartQty}x</span>` : ''}
                  </div>
                  <div class="product-body">
                    <span class="product-cat-label">${WM.esc(catNameMap[p.categoryId] || 'Menu')}</span>
                    <span class="product-name">${WM.esc(p.name)}</span>
                    <div class="product-footer-row">
                      <span class="product-price">${WM.formatRupiah(p.price)}</span>
                      <span class="product-add-dot">+</span>
                    </div>
                  </div>
                </button>
              `;
            }).join('') : `
              <div class="empty-state" style="grid-column:1/-1">
                <div class="emoji">🔍</div>
                <h4>Menu tidak ditemukan</h4>
                <p>Coba kata kunci atau kategori lain.</p>
              </div>
            `}
          </div>
        </section>

        <!-- CART PANE -->
        <aside class="pos-cart-pane ${WM.posState.mobileCartOpen ? 'mobile-open' : ''}" id="pos-cart-pane">
          <div class="cart-header">
            <h3>Keranjang <span class="cart-count-pill">${totals.totalQty}</span></h3>
            <div class="flex gap-1">
              ${WM.cart.length ? `<button type="button" class="btn btn-xs btn-soft-danger" id="pos-clear-cart">Kosongkan</button>` : ''}
              <button type="button" class="btn-icon-ghost mobile-cart-close" id="mobile-cart-close" aria-label="Tutup keranjang">&times;</button>
            </div>
          </div>

          <div style="padding:10px 14px 0">
            <input type="text" class="input" id="pos-customer-name" style="padding:7px 11px;font-size:12.5px" placeholder="Nama pelanggan / No. Meja (opsional)" value="${WM.esc(WM.posState.customerName)}" />
          </div>

          <div class="cart-items">
            ${WM.cart.length ? WM.cart.map((it) => `
              <div class="cart-item">
                <div class="cart-item-top">
                  <div>
                    <div class="cart-item-title">${WM.esc(it.name)}</div>
                    <div class="cart-item-unit">${WM.formatRupiah(it.price)} / ${WM.esc(it.unit || 'porsi')}</div>
                  </div>
                  <button type="button" class="btn-icon-ghost" style="width:26px;height:26px;font-size:15px" data-cart-remove="${WM.esc(it.productId)}" title="Hapus">&times;</button>
                </div>
                <div class="cart-item-bottom">
                  <div class="qty-stepper">
                    <button type="button" class="qty-btn" data-cart-dec="${WM.esc(it.productId)}">−</button>
                    <span class="qty-val">${it.qty}</span>
                    <button type="button" class="qty-btn" data-cart-inc="${WM.esc(it.productId)}">+</button>
                  </div>
                  <span class="cart-item-subtotal">${WM.formatRupiah(it.price * it.qty)}</span>
                </div>
                <input type="text" class="cart-note-input" placeholder="Catatan (pedas, tanpa es, dll)..." data-cart-note="${WM.esc(it.productId)}" value="${WM.esc(it.note || '')}" />
              </div>
            `).join('') : `
              <div class="cart-empty">
                <div class="cart-empty-icon">🛒</div>
                <strong>Keranjang masih kosong</strong>
                <p style="font-size:12.5px;margin:4px 0 0">Ketuk produk di sebelah kiri untuk menambahkan pesanan.</p>
              </div>
            `}
          </div>

          <div class="cart-summary">
            <div class="cart-discount-row">
              <select class="select" id="pos-disc-type">
                <option value="nominal" ${WM.posState.discountType === 'nominal' ? 'selected' : ''}>Diskon Rp</option>
                <option value="percent" ${WM.posState.discountType === 'percent' ? 'selected' : ''}>Diskon %</option>
              </select>
              <input type="number" min="0" class="input" id="pos-disc-value" placeholder="0" value="${WM.posState.discountValue || ''}" />
            </div>

            <div class="summary-lines">
              <div class="summary-line"><span>Subtotal</span><strong id="pos-sum-sub">${WM.formatRupiah(totals.subtotal)}</strong></div>
              <div class="summary-line"><span>Diskon</span><span class="text-rose" id="pos-sum-disc">-${WM.formatRupiah(totals.discountAmount)}</span></div>
              ${totals.taxPct > 0 ? `<div class="summary-line"><span>Pajak/Service (${totals.taxPct}%)</span><span id="pos-sum-tax">${WM.formatRupiah(totals.taxAmount)}</span></div>` : ''}
              <div class="summary-line total"><span>TOTAL</span><span id="pos-sum-total">${WM.formatRupiah(totals.total)}</span></div>
            </div>

            <button type="button" class="btn btn-accent btn-lg btn-block" id="pos-checkout-btn" ${WM.cart.length ? '' : 'disabled'}>
              ${WM.icon('wallet')} Proses Pembayaran
            </button>
          </div>
        </aside>
      </div>

      <!-- MOBILE FLOATING CART BAR -->
      <button type="button" class="mobile-cart-bar" id="mobile-cart-bar">
        <span><strong>${totals.totalQty} Item</strong> • Lihat Keranjang</span>
        <strong style="font-size:16px">${WM.formatRupiah(totals.total)} →</strong>
      </button>
    `;

    // Events
    const searchEl = document.getElementById('pos-search-input');
    searchEl.oninput = (e) => {
      WM.posState.search = e.target.value;
      const pos = e.target.selectionStart;
      WM.views.pos(container);
      const next = document.getElementById('pos-search-input');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    };

    container.querySelectorAll('[data-pos-cat]').forEach((btn) => {
      btn.onclick = () => {
        WM.posState.categoryId = btn.dataset.posCat;
        WM.views.pos(container);
      };
    });

    container.querySelectorAll('[data-add-prod]').forEach((btn) => {
      btn.onclick = () => {
        const p = WM.state.products.find((x) => x.id === btn.dataset.addProd);
        if (!p || p.stock <= 0) return;
        const existing = WM.cart.find((c) => c.productId === p.id);
        if (existing) {
          if (existing.qty >= p.stock) {
            WM.toast(`Stok ${p.name} hanya tersisa ${p.stock}.`, 'warning');
            return;
          }
          existing.qty += 1;
        } else {
          WM.cart.push({
            productId: p.id, name: p.name, price: p.price, cost: p.cost || 0,
            unit: p.unit || 'porsi', qty: 1, note: ''
          });
        }
        WM.views.pos(container);
      };
    });

    container.querySelectorAll('[data-cart-inc]').forEach((b) => {
      b.onclick = () => {
        const it = WM.cart.find((c) => c.productId === b.dataset.cartInc);
        const prod = WM.state.products.find((p) => p.id === b.dataset.cartInc);
        if (!it || !prod) return;
        if (it.qty >= prod.stock) return WM.toast(`Stok maksimal ${prod.stock}.`, 'warning');
        it.qty += 1;
        WM.views.pos(container);
      };
    });
    container.querySelectorAll('[data-cart-dec]').forEach((b) => {
      b.onclick = () => {
        const idx = WM.cart.findIndex((c) => c.productId === b.dataset.cartDec);
        if (idx === -1) return;
        WM.cart[idx].qty -= 1;
        if (WM.cart[idx].qty <= 0) WM.cart.splice(idx, 1);
        WM.views.pos(container);
      };
    });
    container.querySelectorAll('[data-cart-remove]').forEach((b) => {
      b.onclick = () => {
        WM.cart = WM.cart.filter((c) => c.productId !== b.dataset.cartRemove);
        WM.views.pos(container);
      };
    });
    container.querySelectorAll('[data-cart-note]').forEach((inp) => {
      inp.onchange = () => {
        const it = WM.cart.find((c) => c.productId === inp.dataset.cartNote);
        if (it) it.note = inp.value;
      };
    });

    const custInp = document.getElementById('pos-customer-name');
    custInp.oninput = (e) => { WM.posState.customerName = e.target.value; };

    const discType = document.getElementById('pos-disc-type');
    const discVal = document.getElementById('pos-disc-value');
    function updateSummaryOnly() {
      const t = calcCartTotals();
      document.getElementById('pos-sum-sub').textContent = WM.formatRupiah(t.subtotal);
      document.getElementById('pos-sum-disc').textContent = '-' + WM.formatRupiah(t.discountAmount);
      const taxEl = document.getElementById('pos-sum-tax');
      if (taxEl) taxEl.textContent = WM.formatRupiah(t.taxAmount);
      document.getElementById('pos-sum-total').textContent = WM.formatRupiah(t.total);
    }
    discType.onchange = (e) => { WM.posState.discountType = e.target.value; updateSummaryOnly(); };
    discVal.oninput = (e) => { WM.posState.discountValue = Number(e.target.value) || 0; updateSummaryOnly(); };

    const clearBtn = document.getElementById('pos-clear-cart');
    if (clearBtn) {
      clearBtn.onclick = () => {
        WM.cart = [];
        WM.posState.discountValue = 0;
        WM.posState.customerName = '';
        WM.views.pos(container);
      };
    }

    const mobBar = document.getElementById('mobile-cart-bar');
    if (mobBar) mobBar.onclick = () => { WM.posState.mobileCartOpen = true; document.getElementById('pos-cart-pane').classList.add('mobile-open'); };
    const mobClose = document.getElementById('mobile-cart-close');
    if (mobClose) mobClose.onclick = () => { WM.posState.mobileCartOpen = false; document.getElementById('pos-cart-pane').classList.remove('mobile-open'); };

    document.getElementById('pos-checkout-btn').onclick = () => openPaymentModal(container);
  };

  function openPaymentModal(posContainer) {
    if (!WM.cart.length) return;
    const totals = calcCartTotals();
    let selectedMethod = 'Tunai';
    let cashReceived = totals.total;

    const quickAmounts = [totals.total, 20000, 50000, 100000, 150000, 200000]
      .filter((v, idx, arr) => v >= totals.total && arr.indexOf(v) === idx)
      .slice(0, 5);

    WM.openModal({
      title: 'Pembayaran Transaksi',
      size: 'md',
      body: `
        <div class="card" style="background:linear-gradient(135deg,#6d28d9,#7c3aed);color:#fff;border:none;margin-bottom:16px;text-align:center">
          <div style="font-size:12.5px;opacity:0.88">Total Tagihan</div>
          <div style="font-size:32px;font-weight:800;letter-spacing:-0.02em">${WM.formatRupiah(totals.total)}</div>
          <div style="font-size:12px;opacity:0.85">${totals.totalQty} item ${WM.posState.customerName ? '• ' + WM.esc(WM.posState.customerName) : ''}</div>
        </div>

        <div class="form-group mb-2">
          <label>Metode Pembayaran</label>
          <div class="pay-method-grid">
            <button type="button" class="pay-method-btn active" data-pm="Tunai"><span class="icon">💵</span>Tunai</button>
            <button type="button" class="pay-method-btn" data-pm="QRIS"><span class="icon">📱</span>QRIS</button>
            <button type="button" class="pay-method-btn" data-pm="Transfer"><span class="icon">🏦</span>Transfer</button>
            <button type="button" class="pay-method-btn" data-pm="Debit"><span class="icon">💳</span>Debit</button>
          </div>
        </div>

        <div id="cash-payment-section" class="mt-3">
          <div class="form-group">
            <label for="pay-cash-input">Uang Diterima (Rp)</label>
            <input type="number" class="input" id="pay-cash-input" style="font-size:18px;font-weight:800" value="${totals.total}" min="0" />
          </div>
          <div class="quick-cash-row">
            ${quickAmounts.map((amt, idx) => `
              <button type="button" class="btn btn-sm btn-soft-purple" data-quick-cash="${amt}">
                ${idx === 0 ? 'Uang Pas' : WM.formatRupiah(amt)}
              </button>
            `).join('')}
          </div>
          <div class="change-display mt-3" id="pay-change-display">
            <span>Kembalian</span>
            <span id="pay-change-val">Rp0</span>
          </div>
        </div>

        <div id="noncash-info" class="alert-banner info hidden mt-3" style="margin-bottom:0">
          <div><strong>Pembayaran Non-Tunai</strong><div style="font-size:12px">Pastikan pembayaran <span id="noncash-label">QRIS</span> sudah terkonfirmasi sebesar <strong>${WM.formatRupiah(totals.total)}</strong>.</div></div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-accent btn-lg" id="confirm-pay-btn">Simpan &amp; Cetak Struk</button>
      `,
      onReady: () => {
        const cashInput = document.getElementById('pay-cash-input');
        const changeBox = document.getElementById('pay-change-display');
        const changeVal = document.getElementById('pay-change-val');
        const confirmBtn = document.getElementById('confirm-pay-btn');
        const cashSec = document.getElementById('cash-payment-section');
        const nonCashSec = document.getElementById('noncash-info');

        function refreshChange() {
          if (selectedMethod !== 'Tunai') {
            confirmBtn.disabled = false;
            return;
          }
          cashReceived = Math.max(0, Number(cashInput.value) || 0);
          const diff = cashReceived - totals.total;
          if (diff < 0) {
            changeBox.classList.add('short');
            changeBox.firstElementChild.textContent = 'Kurang Bayar';
            changeVal.textContent = WM.formatRupiah(Math.abs(diff));
            confirmBtn.disabled = true;
          } else {
            changeBox.classList.remove('short');
            changeBox.firstElementChild.textContent = 'Kembalian';
            changeVal.textContent = WM.formatRupiah(diff);
            confirmBtn.disabled = false;
          }
        }

        document.querySelectorAll('[data-pm]').forEach((btn) => {
          btn.onclick = () => {
            document.querySelectorAll('[data-pm]').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            selectedMethod = btn.dataset.pm;
            if (selectedMethod === 'Tunai') {
              cashSec.classList.remove('hidden');
              nonCashSec.classList.add('hidden');
            } else {
              cashSec.classList.add('hidden');
              nonCashSec.classList.remove('hidden');
              document.getElementById('noncash-label').textContent = selectedMethod;
              cashReceived = totals.total;
            }
            refreshChange();
          };
        });

        cashInput.oninput = refreshChange;
        document.querySelectorAll('[data-quick-cash]').forEach((b) => {
          b.onclick = () => {
            cashInput.value = b.dataset.quickCash;
            refreshChange();
          };
        });
        refreshChange();

        confirmBtn.onclick = () => {
          const paid = selectedMethod === 'Tunai' ? cashReceived : totals.total;
          if (selectedMethod === 'Tunai' && paid < totals.total) return;

          const nextSeq = (WM.state.settings.invoiceCounter || 1234) + 1;
          WM.state.settings.invoiceCounter = nextSeq;
          const prefix = WM.state.settings.invoicePrefix || 'WM';
          const invoiceNo = `${prefix}-${String(nextSeq).padStart(8, '0')}`;
          const txId = WM.uid('tx');
          const nowIso = new Date().toISOString();

          const itemsCopy = WM.cart.map((it) => ({
            productId: it.productId,
            name: it.name,
            price: it.price,
            cost: it.cost || 0,
            qty: it.qty,
            subtotal: it.price * it.qty,
            note: it.note || ''
          }));
          const totalCost = itemsCopy.reduce((s, it) => s + it.cost * it.qty, 0);

          const tx = {
            id: txId,
            invoiceNo,
            items: itemsCopy,
            subtotal: totals.subtotal,
            discountType: WM.posState.discountType,
            discountValue: Number(WM.posState.discountValue) || 0,
            discountAmount: totals.discountAmount,
            taxAmount: totals.taxAmount,
            total: totals.total,
            totalCost,
            profit: totals.total - totalCost,
            paymentMethod: selectedMethod,
            amountPaid: paid,
            changeAmount: paid - totals.total,
            customerName: WM.posState.customerName.trim() || 'Umum',
            cashierId: WM.currentUser.id,
            cashierName: WM.currentUser.name,
            status: 'completed',
            createdAt: nowIso
          };

          // Deduct product stock, inventory, and ingredient stock by recipe
          itemsCopy.forEach((it) => {
            const prod = WM.state.products.find((p) => p.id === it.productId);
            if (prod) {
              prod.stock = Math.max(0, prod.stock - it.qty);
              WM.persistDoc('products', prod);
              const inv = WM.state.inventory.find((x) => x.productId === prod.id);
              if (inv) {
                inv.stock = prod.stock;
                inv.updatedAt = nowIso;
                WM.persistDoc('inventory', inv);
              }
              const mv = {
                id: WM.uid('mv'), targetType: 'product', targetId: prod.id, targetName: prod.name,
                direction: 'out', qty: it.qty, unit: prod.unit || 'porsi',
                reason: `Penjualan ${invoiceNo}`, userName: WM.currentUser.name, createdAt: nowIso
              };
              WM.state.stock_movements.unshift(mv);
              WM.persistDoc('stock_movements', mv);

              // Auto-deduct ingredients from recipe
              (prod.recipe || []).forEach((rec) => {
                const ing = WM.state.ingredients.find((g) => g.id === rec.ingredientId);
                if (ing) {
                  const used = rec.qty * it.qty;
                  ing.stock = Math.max(0, Math.round((ing.stock - used) * 100) / 100);
                  WM.persistDoc('ingredients', ing);
                }
              });
            }

            const detail = {
              id: `${txId}-${WM.uid('d')}`,
              transactionId: txId, invoiceNo,
              productId: it.productId, productName: it.name,
              qty: it.qty, price: it.price, cost: it.cost, subtotal: it.subtotal,
              createdAt: nowIso
            };
            WM.state.transaction_details.push(detail);
            WM.persistDoc('transaction_details', detail);
          });

          WM.state.transactions.unshift(tx);
          WM.persistDoc('transactions', tx);
          WM.persistSettings();
          WM.saveState();

          // Reset cart
          WM.cart = [];
          WM.posState.discountValue = 0;
          WM.posState.customerName = '';
          WM.posState.mobileCartOpen = false;
          WM.updateSidebarBadges();
          WM.views.pos(posContainer);
          WM.toast(`Transaksi ${invoiceNo} berhasil disimpan!`, 'success');
          WM.showReceiptModal(tx, { isNew: true });
        };
      }
    });
  }
})();
