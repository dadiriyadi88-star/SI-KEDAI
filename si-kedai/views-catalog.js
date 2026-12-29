/* =========================================================
   WARUNG MOZZA — Produk, Kategori, Stok & Bahan Baku Views
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  WM.views = WM.views || {};

  /* -------------------- PRODUK & MENU -------------------- */
  let prodSearch = '';
  let prodCatFilter = 'all';

  WM.views.products = function (container) {
    const cats = WM.state.categories;
    const catMap = Object.fromEntries(cats.map((c) => [c.id, c]));

    const rows = WM.state.products.filter((p) => {
      if (prodCatFilter !== 'all' && p.categoryId !== prodCatFilter) return false;
      if (prodSearch) {
        const q = prodSearch.toLowerCase();
        return p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
      }
      return true;
    });

    container.innerHTML = `
      <div class="toolbar">
        <div class="toolbar-left" style="flex:1">
          <div class="search-box" style="max-width:320px">
            ${WM.icon('search')}
            <input type="text" class="input" id="prod-search" placeholder="Cari nama produk atau SKU..." value="${WM.esc(prodSearch)}" />
          </div>
          <select class="select" id="prod-cat-filter" style="width:auto;min-width:170px">
            <option value="all">Semua Kategori</option>
            ${cats.map((c) => `<option value="${WM.esc(c.id)}" ${prodCatFilter === c.id ? 'selected' : ''}>${WM.esc(c.icon || '')} ${WM.esc(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="toolbar-right">
          <button type="button" class="btn btn-primary" id="btn-add-product">${WM.icon('plus')} Tambah Produk</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Produk</th>
                <th>Kategori</th>
                <th class="text-right">Modal (HPP)</th>
                <th class="text-right">Harga Jual</th>
                <th class="text-right">Margin</th>
                <th class="text-center">Stok</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${rows.length ? rows.map((p) => {
                const cat = catMap[p.categoryId];
                const margin = p.price - (p.cost || 0);
                const thumb = p.image
                  ? `<img src="${WM.esc(p.image)}" class="cell-thumb" alt="${WM.esc(p.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" /><div class="cell-thumb-fallback" style="display:none">${WM.esc(p.emoji || '🍽️')}</div>`
                  : `<div class="cell-thumb-fallback">${WM.esc(p.emoji || '🍽️')}</div>`;
                const stockBadge = p.stock <= 0 ? 'badge-rose' : (p.stock <= p.minStock ? 'badge-amber' : 'badge-emerald');
                return `
                  <tr>
                    <td>
                      <div class="cell-product">
                        ${thumb}
                        <div>
                          <div class="fw-700">${WM.esc(p.name)}</div>
                          <div class="text-muted" style="font-size:11.5px">${WM.esc(p.sku || '-')} • ${(p.recipe || []).length} bahan resep</div>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge badge-purple">${WM.esc(cat ? cat.name : '-')}</span></td>
                    <td class="text-right text-muted">${WM.formatRupiah(p.cost || 0)}</td>
                    <td class="text-right fw-800 text-orange">${WM.formatRupiah(p.price)}</td>
                    <td class="text-right text-emerald fw-700">${WM.formatRupiah(margin)}</td>
                    <td class="text-center"><span class="badge ${stockBadge}">${p.stock} ${WM.esc(p.unit || '')}</span></td>
                    <td>${p.active !== false ? '<span class="badge badge-emerald">Aktif</span>' : '<span class="badge badge-slate">Nonaktif</span>'}</td>
                    <td>
                      <div class="action-btns">
                        <button type="button" class="btn btn-xs btn-soft-purple" data-edit-prod="${WM.esc(p.id)}">Edit</button>
                        <button type="button" class="btn btn-xs btn-soft-orange" data-toggle-prod="${WM.esc(p.id)}">${p.active !== false ? 'Nonaktif' : 'Aktifkan'}</button>
                        <button type="button" class="btn btn-xs btn-soft-danger" data-del-prod="${WM.esc(p.id)}">Hapus</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('') : `<tr><td colspan="8" class="text-center text-muted" style="padding:32px">Tidak ada produk yang cocok.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('prod-search').oninput = (e) => {
      prodSearch = e.target.value;
      const pos = e.target.selectionStart;
      WM.views.products(container);
      const next = document.getElementById('prod-search');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    };
    document.getElementById('prod-cat-filter').onchange = (e) => { prodCatFilter = e.target.value; WM.views.products(container); };
    document.getElementById('btn-add-product').onclick = () => openProductModal(null, container);

    container.querySelectorAll('[data-edit-prod]').forEach((b) => {
      b.onclick = () => {
        const p = WM.state.products.find((x) => x.id === b.dataset.editProd);
        if (p) openProductModal(p, container);
      };
    });
    container.querySelectorAll('[data-toggle-prod]').forEach((b) => {
      b.onclick = () => {
        const p = WM.state.products.find((x) => x.id === b.dataset.toggleProd);
        if (!p) return;
        p.active = p.active === false;
        WM.persistDoc('products', p);
        WM.saveState();
        WM.toast(`${p.name} ${p.active ? 'diaktifkan' : 'dinonaktifkan'}.`, 'success');
        WM.views.products(container);
      };
    });
    container.querySelectorAll('[data-del-prod]').forEach((b) => {
      b.onclick = () => {
        const p = WM.state.products.find((x) => x.id === b.dataset.delProd);
        if (!p) return;
        WM.confirmModal(`Hapus produk "${p.name}" secara permanen?`, () => {
          WM.state.products = WM.state.products.filter((x) => x.id !== p.id);
          WM.state.inventory = WM.state.inventory.filter((x) => x.productId !== p.id);
          WM.deleteDoc('products', p.id);
          WM.saveState();
          WM.updateSidebarBadges();
          WM.toast('Produk berhasil dihapus.', 'success');
          WM.views.products(container);
        });
      };
    });
  };

  function openProductModal(product, parentContainer) {
    const isEdit = !!product;
    const p = product || {
      sku: 'WM-' + Math.floor(100 + Math.random() * 899),
      name: '', categoryId: WM.state.categories[0] ? WM.state.categories[0].id : '',
      price: 15000, cost: 7000, stock: 20, minStock: 5, unit: 'porsi',
      emoji: '🍽️', image: '', active: true, description: '', recipe: []
    };
    let draftRecipe = (p.recipe || []).map((r) => ({ ...r }));
    let draftImage = p.image || '';

    function renderRecipeRows() {
      const wrap = document.getElementById('pm-recipe-rows');
      if (!wrap) return;
      if (!draftRecipe.length) {
        wrap.innerHTML = '<div class="text-muted" style="font-size:12.5px">Belum ada bahan baku tertaut. Tambahkan agar stok bahan terpotong otomatis saat terjual.</div>';
        return;
      }
      wrap.innerHTML = draftRecipe.map((r, idx) => `
        <div style="display:grid;grid-template-columns:1fr 110px 36px;gap:8px;align-items:center;margin-bottom:6px">
          <select class="select" data-rec-ing="${idx}">
            ${WM.state.ingredients.map((g) => `<option value="${WM.esc(g.id)}" ${r.ingredientId === g.id ? 'selected' : ''}>${WM.esc(g.name)} (${WM.esc(g.unit)})</option>`).join('')}
          </select>
          <input type="number" step="0.1" min="0.1" class="input" data-rec-qty="${idx}" value="${r.qty}" placeholder="Qty" />
          <button type="button" class="btn btn-xs btn-soft-danger" data-rec-del="${idx}">&times;</button>
        </div>
      `).join('');
      wrap.querySelectorAll('[data-rec-ing]').forEach((el) => { el.onchange = () => { draftRecipe[el.dataset.recIng].ingredientId = el.value; }; });
      wrap.querySelectorAll('[data-rec-qty]').forEach((el) => { el.oninput = () => { draftRecipe[el.dataset.recQty].qty = Number(el.value) || 0; }; });
      wrap.querySelectorAll('[data-rec-del]').forEach((el) => {
        el.onclick = () => { draftRecipe.splice(Number(el.dataset.recDel), 1); renderRecipeRows(); };
      });
    }

    WM.openModal({
      title: isEdit ? `Edit Produk: ${p.name}` : 'Tambah Produk Baru',
      size: 'lg',
      body: `
        <form id="prod-form" class="form-stack">
          <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">
            <div class="img-preview-box" id="pm-img-preview">
              ${draftImage ? `<img src="${WM.esc(draftImage)}" alt="" onerror="this.parentElement.textContent='${WM.esc(p.emoji || '🍽️')}'" />` : WM.esc(p.emoji || '🍽️')}
            </div>
            <div style="flex:1;min-width:220px;gap:8px" class="form-stack">
              <div class="form-group">
                <label>URL / Path Foto Produk</label>
                <input type="text" class="input" id="pm-image-url" value="${WM.esc(draftImage)}" placeholder="assets/images/... atau https://..." />
              </div>
              <div class="flex gap-2 flex-wrap">
                <label class="btn btn-xs btn-soft-purple" style="cursor:pointer">
                  Upload Foto Lokal
                  <input type="file" id="pm-image-file" accept="image/*" style="display:none" />
                </label>
                <input type="text" class="input" id="pm-emoji" value="${WM.esc(p.emoji || '🍽️')}" style="width:74px;padding:4px 8px;text-align:center" title="Emoji alternatif" />
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group"><label>Nama Produk *</label><input type="text" class="input" id="pm-name" value="${WM.esc(p.name)}" required /></div>
            <div class="form-group"><label>Kode SKU</label><input type="text" class="input" id="pm-sku" value="${WM.esc(p.sku || '')}" /></div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label>Kategori *</label>
              <select class="select" id="pm-cat">
                ${WM.state.categories.map((c) => `<option value="${WM.esc(c.id)}" ${p.categoryId === c.id ? 'selected' : ''}>${WM.esc(c.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Satuan</label><input type="text" class="input" id="pm-unit" value="${WM.esc(p.unit || 'porsi')}" placeholder="porsi / cup / pcs" /></div>
          </div>

          <div class="form-grid-2">
            <div class="form-group"><label>Harga Jual (Rp) *</label><input type="number" class="input" id="pm-price" value="${p.price}" min="0" required /></div>
            <div class="form-group"><label>Harga Modal / HPP (Rp)</label><input type="number" class="input" id="pm-cost" value="${p.cost || 0}" min="0" /></div>
          </div>

          <div class="form-grid-2">
            <div class="form-group"><label>Stok Saat Ini</label><input type="number" class="input" id="pm-stock" value="${p.stock}" min="0" /></div>
            <div class="form-group"><label>Stok Minimum (Alert)</label><input type="number" class="input" id="pm-min" value="${p.minStock || 5}" min="0" /></div>
          </div>

          <div class="form-group"><label>Deskripsi Singkat</label><textarea class="textarea" id="pm-desc" style="min-height:58px">${WM.esc(p.description || '')}</textarea></div>

          <div class="card" style="padding:14px;background:var(--bg-subtle)">
            <div class="flex-between mb-2">
              <strong style="font-size:13px">Resep / Pemakaian Bahan Baku per 1 ${WM.esc(p.unit || 'porsi')}</strong>
              <button type="button" class="btn btn-xs btn-soft-purple" id="pm-add-recipe">+ Tambah Bahan</button>
            </div>
            <div id="pm-recipe-rows"></div>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-primary" id="pm-save-btn">Simpan Produk</button>
      `,
      onReady: () => {
        renderRecipeRows();
        document.getElementById('pm-add-recipe').onclick = () => {
          if (!WM.state.ingredients.length) return WM.toast('Tambahkan bahan baku terlebih dahulu.', 'warning');
          draftRecipe.push({ ingredientId: WM.state.ingredients[0].id, qty: 1 });
          renderRecipeRows();
        };
        document.getElementById('pm-image-url').oninput = (e) => {
          draftImage = e.target.value.trim();
          const box = document.getElementById('pm-img-preview');
          box.innerHTML = draftImage ? `<img src="${WM.esc(draftImage)}" alt="" />` : WM.esc(document.getElementById('pm-emoji').value || '🍽️');
        };
        document.getElementById('pm-image-file').onchange = (e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (file.size > 400000) WM.toast('Tips: gunakan gambar < 400KB agar penyimpanan tetap ringan.', 'warning');
          const reader = new FileReader();
          reader.onload = () => {
            draftImage = reader.result;
            document.getElementById('pm-image-url').value = '(Gambar Lokal Base64)';
            document.getElementById('pm-img-preview').innerHTML = `<img src="${draftImage}" alt="" />`;
          };
          reader.readAsDataURL(file);
        };

        document.getElementById('pm-save-btn').onclick = () => {
          const name = document.getElementById('pm-name').value.trim();
          if (!name) return WM.toast('Nama produk wajib diisi.', 'error');
          const price = Math.max(0, Number(document.getElementById('pm-price').value) || 0);
          const cost = Math.max(0, Number(document.getElementById('pm-cost').value) || 0);
          const stock = Math.max(0, Number(document.getElementById('pm-stock').value) || 0);
          const minStock = Math.max(0, Number(document.getElementById('pm-min').value) || 0);

          const updated = {
            id: isEdit ? p.id : WM.uid('p'),
            sku: document.getElementById('pm-sku').value.trim() || 'WM-NEW',
            name,
            categoryId: document.getElementById('pm-cat').value,
            unit: document.getElementById('pm-unit').value.trim() || 'porsi',
            price, cost, stock, minStock,
            emoji: document.getElementById('pm-emoji').value.trim() || '🍽️',
            image: draftImage,
            active: isEdit ? p.active !== false : true,
            description: document.getElementById('pm-desc').value.trim(),
            recipe: draftRecipe.filter((r) => r.ingredientId && r.qty > 0)
          };

          if (isEdit) {
            const idx = WM.state.products.findIndex((x) => x.id === p.id);
            WM.state.products[idx] = updated;
          } else {
            WM.state.products.unshift(updated);
          }
          const inv = WM.state.inventory.find((x) => x.productId === updated.id);
          if (inv) { inv.stock = updated.stock; inv.minStock = updated.minStock; inv.updatedAt = new Date().toISOString(); }
          else { WM.state.inventory.push({ id: 'inv-' + updated.id, productId: updated.id, stock: updated.stock, minStock: updated.minStock, updatedAt: new Date().toISOString() }); }

          WM.persistDoc('products', updated);
          WM.saveState();
          WM.updateSidebarBadges();
          WM.closeModal();
          WM.toast(`Produk "${updated.name}" berhasil disimpan.`, 'success');
          WM.views.products(parentContainer);
        };
      }
    });
  }

  /* -------------------- KATEGORI -------------------- */
  WM.views.categories = function (container) {
    const countMap = {};
    WM.state.products.forEach((p) => { countMap[p.categoryId] = (countMap[p.categoryId] || 0) + 1; });

    container.innerHTML = `
      <div class="toolbar">
        <div>
          <p class="text-muted" style="margin:0">Kelompokkan menu makanan, minuman, snack, dan tambahan lainnya.</p>
        </div>
        <button type="button" class="btn btn-primary" id="btn-add-cat">${WM.icon('plus')} Tambah Kategori</button>
      </div>

      <div class="grid-3">
        ${WM.state.categories.map((c) => `
          <div class="cat-card">
            <div class="flex-between">
              <div class="cat-icon-box" style="background:${WM.esc(c.bg || '#f5f3ff')};color:${WM.esc(c.color || '#7c3aed')}">${WM.esc(c.icon || '📦')}</div>
              <span class="badge badge-purple">${countMap[c.id] || 0} Produk</span>
            </div>
            <div>
              <h3 style="margin:0 0 4px;font-size:17px;font-weight:800">${WM.esc(c.name)}</h3>
              <p class="text-muted" style="margin:0;font-size:13px">${WM.esc(c.description || 'Kategori produk Warung Mozza')}</p>
            </div>
            <div class="action-btns mt-1">
              <button type="button" class="btn btn-xs btn-soft-purple" data-edit-cat="${WM.esc(c.id)}">Edit</button>
              <button type="button" class="btn btn-xs btn-soft-danger" data-del-cat="${WM.esc(c.id)}">Hapus</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('btn-add-cat').onclick = () => openCategoryModal(null, container);
    container.querySelectorAll('[data-edit-cat]').forEach((b) => {
      b.onclick = () => {
        const c = WM.state.categories.find((x) => x.id === b.dataset.editCat);
        if (c) openCategoryModal(c, container);
      };
    });
    container.querySelectorAll('[data-del-cat]').forEach((b) => {
      b.onclick = () => {
        const c = WM.state.categories.find((x) => x.id === b.dataset.delCat);
        if (!c) return;
        const used = countMap[c.id] || 0;
        if (used > 0) return WM.toast(`Kategori "${c.name}" masih digunakan oleh ${used} produk.`, 'warning');
        WM.confirmModal(`Hapus kategori "${c.name}"?`, () => {
          WM.state.categories = WM.state.categories.filter((x) => x.id !== c.id);
          WM.deleteDoc('categories', c.id);
          WM.saveState();
          WM.toast('Kategori dihapus.', 'success');
          WM.views.categories(container);
        });
      };
    });
  };

  function openCategoryModal(cat, parentContainer) {
    const isEdit = !!cat;
    const c = cat || { name: '', icon: '🍽️', color: '#7c3aed', bg: '#f5f3ff', description: '' };
    WM.openModal({
      title: isEdit ? `Edit Kategori: ${c.name}` : 'Tambah Kategori',
      size: 'sm',
      body: `
        <div class="form-stack">
          <div class="form-group"><label>Nama Kategori *</label><input type="text" class="input" id="cm-name" value="${WM.esc(c.name)}" /></div>
          <div class="form-grid-2">
            <div class="form-group"><label>Ikon Emoji</label><input type="text" class="input" id="cm-icon" value="${WM.esc(c.icon || '📦')}" /></div>
            <div class="form-group"><label>Warna Aksen</label><input type="color" class="input" id="cm-color" value="${WM.esc(c.color || '#7c3aed')}" style="height:42px;padding:4px" /></div>
          </div>
          <div class="form-group"><label>Deskripsi</label><textarea class="textarea" id="cm-desc">${WM.esc(c.description || '')}</textarea></div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-primary" id="cm-save-btn">Simpan</button>
      `,
      onReady: () => {
        document.getElementById('cm-save-btn').onclick = () => {
          const name = document.getElementById('cm-name').value.trim();
          if (!name) return WM.toast('Nama kategori wajib diisi.', 'error');
          const updated = {
            id: isEdit ? c.id : WM.uid('cat'),
            name,
            icon: document.getElementById('cm-icon').value.trim() || '📦',
            color: document.getElementById('cm-color').value || '#7c3aed',
            bg: '#f5f3ff',
            description: document.getElementById('cm-desc').value.trim()
          };
          if (isEdit) {
            const idx = WM.state.categories.findIndex((x) => x.id === c.id);
            WM.state.categories[idx] = updated;
          } else {
            WM.state.categories.push(updated);
          }
          WM.persistDoc('categories', updated);
          WM.saveState();
          WM.closeModal();
          WM.toast('Kategori berhasil disimpan.', 'success');
          WM.views.categories(parentContainer);
        };
      }
    });
  }

  /* -------------------- STOK & PERSEDIAAN -------------------- */
  let stockTab = 'overview';
  let stockFilter = 'all';

  WM.views.stock = function (container) {
    const prods = WM.state.products;
    const lowCount = prods.filter((p) => p.stock > 0 && p.stock <= p.minStock).length;
    const emptyCount = prods.filter((p) => p.stock <= 0).length;
    const totalUnits = prods.reduce((s, p) => s + p.stock, 0);

    const filteredProds = prods.filter((p) => {
      if (stockFilter === 'low') return p.stock <= p.minStock;
      if (stockFilter === 'empty') return p.stock <= 0;
      return true;
    });

    const movements = WM.state.stock_movements
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 60);

    container.innerHTML = `
      <div class="kpi-grid mb-3">
        <div class="kpi-card hero-purple">
          <div><div class="kpi-label">Total Unit Produk</div><div class="kpi-value">${WM.formatNumber(totalUnits)}</div><div class="kpi-meta">${prods.length} SKU terdaftar</div></div>
          <div class="kpi-icon white-translucent">${WM.icon('box')}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Stok Menipis</div><div class="kpi-value text-amber">${lowCount}</div><div class="kpi-meta">Perlu restock segera</div></div>
          <div class="kpi-icon orange">${WM.icon('alert')}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Stok Habis</div><div class="kpi-value text-rose">${emptyCount}</div><div class="kpi-meta">Tidak bisa dijual di POS</div></div>
          <div class="kpi-icon rose">${WM.icon('alert')}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Riwayat Pergerakan</div><div class="kpi-value">${WM.state.stock_movements.length}</div><div class="kpi-meta">Log masuk &amp; keluar</div></div>
          <div class="kpi-icon emerald">${WM.icon('history')}</div>
        </div>
      </div>

      <div class="tabs">
        <button type="button" class="tab-btn ${stockTab === 'overview' ? 'active' : ''}" data-stab="overview">Daftar Stok Produk</button>
        <button type="button" class="tab-btn ${stockTab === 'history' ? 'active' : ''}" data-stab="history">Riwayat Stok Masuk/Keluar</button>
      </div>

      ${stockTab === 'overview' ? `
        <div class="toolbar">
          <div class="filter-pills">
            <button type="button" class="filter-pill ${stockFilter === 'all' ? 'active' : ''}" data-sfilt="all">Semua</button>
            <button type="button" class="filter-pill ${stockFilter === 'low' ? 'active' : ''}" data-sfilt="low">Menipis &amp; Habis</button>
            <button type="button" class="filter-pill ${stockFilter === 'empty' ? 'active' : ''}" data-sfilt="empty">Habis Saja</button>
          </div>
          <button type="button" class="btn btn-primary" id="btn-stock-move">${WM.icon('plus')} Catat Stok Masuk / Keluar</button>
        </div>

        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>Produk</th>
                  <th>SKU</th>
                  <th class="text-center">Stok Saat Ini</th>
                  <th class="text-center">Batas Minimum</th>
                  <th>Status</th>
                  <th>Aksi Cepat</th>
                </tr>
              </thead>
              <tbody>
                ${filteredProds.map((p) => {
                  const statusBadge = p.stock <= 0
                    ? '<span class="badge badge-rose">Habis</span>'
                    : (p.stock <= p.minStock ? '<span class="badge badge-amber">Menipis</span>' : '<span class="badge badge-emerald">Aman</span>');
                  return `
                    <tr>
                      <td><strong>${WM.esc(p.name)}</strong></td>
                      <td class="text-muted">${WM.esc(p.sku || '-')}</td>
                      <td class="text-center fw-800">${p.stock} ${WM.esc(p.unit || '')}</td>
                      <td class="text-center text-muted">${p.minStock} ${WM.esc(p.unit || '')}</td>
                      <td>${statusBadge}</td>
                      <td>
                        <div class="action-btns">
                          <button type="button" class="btn btn-xs btn-emerald" data-quick-in="${WM.esc(p.id)}">+ Masuk</button>
                          <button type="button" class="btn btn-xs btn-soft-danger" data-quick-out="${WM.esc(p.id)}">− Keluar</button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="card">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Jenis</th>
                  <th>Item</th>
                  <th>Arah</th>
                  <th class="text-right">Jumlah</th>
                  <th>Alasan</th>
                  <th>Petugas</th>
                </tr>
              </thead>
              <tbody>
                ${movements.map((m) => `
                  <tr>
                    <td class="text-muted">${WM.formatDateTime(m.createdAt)}</td>
                    <td><span class="badge badge-slate">${m.targetType === 'ingredient' ? 'Bahan Baku' : 'Produk'}</span></td>
                    <td><strong>${WM.esc(m.targetName)}</strong></td>
                    <td>${m.direction === 'in' ? '<span class="badge badge-emerald">↑ Masuk</span>' : '<span class="badge badge-rose">↓ Keluar</span>'}</td>
                    <td class="text-right fw-700">${m.direction === 'in' ? '+' : '-'}${m.qty} ${WM.esc(m.unit || '')}</td>
                    <td>${WM.esc(m.reason || '-')}</td>
                    <td>${WM.esc(m.userName || '-')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;

    container.querySelectorAll('[data-stab]').forEach((b) => { b.onclick = () => { stockTab = b.dataset.stab; WM.views.stock(container); }; });
    container.querySelectorAll('[data-sfilt]').forEach((b) => { b.onclick = () => { stockFilter = b.dataset.sfilt; WM.views.stock(container); }; });
    const addMoveBtn = document.getElementById('btn-stock-move');
    if (addMoveBtn) addMoveBtn.onclick = () => openStockMoveModal('product', null, 'in', container);
    container.querySelectorAll('[data-quick-in]').forEach((b) => { b.onclick = () => openStockMoveModal('product', b.dataset.quickIn, 'in', container); });
    container.querySelectorAll('[data-quick-out]').forEach((b) => { b.onclick = () => openStockMoveModal('product', b.dataset.quickOut, 'out', container); });
  };

  function openStockMoveModal(targetType, preselectedId, defaultDir, parentContainer) {
    const items = targetType === 'ingredient' ? WM.state.ingredients : WM.state.products;
    WM.openModal({
      title: targetType === 'ingredient' ? 'Stok Masuk / Keluar Bahan Baku' : 'Stok Masuk / Keluar Produk',
      size: 'sm',
      body: `
        <div class="form-stack">
          <div class="form-group">
            <label>${targetType === 'ingredient' ? 'Pilih Bahan Baku' : 'Pilih Produk'}</label>
            <select class="select" id="sm-target">
              ${items.map((it) => `<option value="${WM.esc(it.id)}" ${it.id === preselectedId ? 'selected' : ''}>${WM.esc(it.name)} (Stok: ${it.stock} ${WM.esc(it.unit || '')})</option>`).join('')}
            </select>
          </div>
          <div class="form-grid-2">
            <div class="form-group">
              <label>Jenis Pergerakan</label>
              <select class="select" id="sm-dir">
                <option value="in" ${defaultDir === 'in' ? 'selected' : ''}>Stok Masuk (+)</option>
                <option value="out" ${defaultDir === 'out' ? 'selected' : ''}>Stok Keluar (−)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Jumlah</label>
              <input type="number" step="any" min="0.1" class="input" id="sm-qty" value="10" />
            </div>
          </div>
          <div class="form-group">
            <label>Keterangan / Alasan</label>
            <input type="text" class="input" id="sm-reason" placeholder="Contoh: Restock pagi / rusak / opname" />
          </div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-primary" id="sm-save-btn">Simpan Perubahan Stok</button>
      `,
      onReady: () => {
        document.getElementById('sm-save-btn').onclick = () => {
          const id = document.getElementById('sm-target').value;
          const dir = document.getElementById('sm-dir').value;
          const qty = Number(document.getElementById('sm-qty').value) || 0;
          if (qty <= 0) return WM.toast('Jumlah harus lebih dari 0.', 'error');
          const reason = document.getElementById('sm-reason').value.trim() || (dir === 'in' ? 'Restock manual' : 'Penyesuaian keluar');

          const target = items.find((x) => x.id === id);
          if (!target) return;
          target.stock = dir === 'in'
            ? Math.round((target.stock + qty) * 100) / 100
            : Math.max(0, Math.round((target.stock - qty) * 100) / 100);

          const colName = targetType === 'ingredient' ? 'ingredients' : 'products';
          WM.persistDoc(colName, target);
          if (targetType === 'product') {
            const inv = WM.state.inventory.find((x) => x.productId === target.id);
            if (inv) { inv.stock = target.stock; inv.updatedAt = new Date().toISOString(); WM.persistDoc('inventory', inv); }
          }

          const mv = {
            id: WM.uid('mv'), targetType, targetId: target.id, targetName: target.name,
            direction: dir, qty, unit: target.unit || '', reason,
            userName: WM.currentUser.name, createdAt: new Date().toISOString()
          };
          WM.state.stock_movements.unshift(mv);
          WM.persistDoc('stock_movements', mv);
          WM.saveState();
          WM.updateSidebarBadges();
          WM.closeModal();
          WM.toast(`Stok ${target.name} diperbarui (${target.stock} ${target.unit || ''}).`, 'success');
          if (targetType === 'ingredient') WM.views.ingredients(parentContainer);
          else WM.views.stock(parentContainer);
        };
      }
    });
  }

  /* -------------------- BAHAN BAKU & RESEP -------------------- */
  WM.views.ingredients = function (container) {
    const ings = WM.state.ingredients;
    const lowIngs = ings.filter((i) => i.stock <= i.minStock).length;
    const totalAsset = ings.reduce((s, i) => s + i.stock * (i.costPerUnit || 0), 0);

    // Count how many products use each ingredient
    const usageMap = {};
    WM.state.products.forEach((p) => {
      (p.recipe || []).forEach((r) => {
        if (!usageMap[r.ingredientId]) usageMap[r.ingredientId] = [];
        usageMap[r.ingredientId].push(`${p.name} (${r.qty})`);
      });
    });

    container.innerHTML = `
      <div class="kpi-grid mb-3" style="grid-template-columns:repeat(3,1fr)">
        <div class="kpi-card hero-purple">
          <div><div class="kpi-label">Total Jenis Bahan Baku</div><div class="kpi-value">${ings.length}</div><div class="kpi-meta">Terhubung ke resep menu</div></div>
          <div class="kpi-icon white-translucent">${WM.icon('layers')}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Bahan Baku Menipis</div><div class="kpi-value text-amber">${lowIngs}</div><div class="kpi-meta">Perlu belanja supplier</div></div>
          <div class="kpi-icon orange">${WM.icon('alert')}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Estimasi Nilai Persediaan</div><div class="kpi-value">${WM.formatRupiah(totalAsset)}</div><div class="kpi-meta">Berdasarkan harga beli/unit</div></div>
          <div class="kpi-icon emerald">${WM.icon('wallet')}</div>
        </div>
      </div>

      <div class="toolbar">
        <p class="text-muted" style="margin:0">Stok bahan baku akan otomatis terpotong setiap kali transaksi kasir selesai sesuai resep produk.</p>
        <div class="toolbar-right">
          <button type="button" class="btn btn-soft-orange" id="btn-ing-move">Stok Masuk / Keluar</button>
          <button type="button" class="btn btn-primary" id="btn-add-ing">${WM.icon('plus')} Tambah Bahan Baku</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>Bahan Baku</th>
                <th>Supplier</th>
                <th class="text-right">Stok</th>
                <th class="text-right">Minimum</th>
                <th class="text-right">Harga/Unit</th>
                <th>Dipakai di Resep</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${ings.map((g) => {
                const usedBy = usageMap[g.id] || [];
                const statusBadge = g.stock <= 0 ? '<span class="badge badge-rose">Habis</span>' : (g.stock <= g.minStock ? '<span class="badge badge-amber">Menipis</span>' : '<span class="badge badge-emerald">Aman</span>');
                return `
                  <tr>
                    <td><strong>${WM.esc(g.name)}</strong></td>
                    <td class="text-muted">${WM.esc(g.supplier || '-')}</td>
                    <td class="text-right fw-800">${WM.formatNumber(g.stock)} ${WM.esc(g.unit)}</td>
                    <td class="text-right text-muted">${WM.formatNumber(g.minStock)} ${WM.esc(g.unit)}</td>
                    <td class="text-right">${WM.formatRupiah(g.costPerUnit || 0)}</td>
                    <td style="font-size:12px;max-width:220px">${usedBy.length ? WM.esc(usedBy.join(', ')) : '<span class="text-muted">Belum ditautkan</span>'}</td>
                    <td>${statusBadge}</td>
                    <td>
                      <div class="action-btns">
                        <button type="button" class="btn btn-xs btn-emerald" data-ing-in="${WM.esc(g.id)}">+</button>
                        <button type="button" class="btn btn-xs btn-soft-purple" data-edit-ing="${WM.esc(g.id)}">Edit</button>
                        <button type="button" class="btn btn-xs btn-soft-danger" data-del-ing="${WM.esc(g.id)}">Hapus</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btn-ing-move').onclick = () => openStockMoveModal('ingredient', null, 'in', container);
    document.getElementById('btn-add-ing').onclick = () => openIngredientModal(null, container);
    container.querySelectorAll('[data-ing-in]').forEach((b) => { b.onclick = () => openStockMoveModal('ingredient', b.dataset.ingIn, 'in', container); });
    container.querySelectorAll('[data-edit-ing]').forEach((b) => {
      b.onclick = () => {
        const g = WM.state.ingredients.find((x) => x.id === b.dataset.editIng);
        if (g) openIngredientModal(g, container);
      };
    });
    container.querySelectorAll('[data-del-ing]').forEach((b) => {
      b.onclick = () => {
        const g = WM.state.ingredients.find((x) => x.id === b.dataset.delIng);
        if (!g) return;
        WM.confirmModal(`Hapus bahan baku "${g.name}"?`, () => {
          WM.state.ingredients = WM.state.ingredients.filter((x) => x.id !== g.id);
          WM.deleteDoc('ingredients', g.id);
          WM.saveState();
          WM.updateSidebarBadges();
          WM.toast('Bahan baku dihapus.', 'success');
          WM.views.ingredients(container);
        });
      };
    });
  };

  function openIngredientModal(ing, parentContainer) {
    const isEdit = !!ing;
    const g = ing || { name: '', unit: 'gram', stock: 1000, minStock: 300, costPerUnit: 50, supplier: '' };
    WM.openModal({
      title: isEdit ? `Edit Bahan: ${g.name}` : 'Tambah Bahan Baku',
      size: 'sm',
      body: `
        <div class="form-stack">
          <div class="form-group"><label>Nama Bahan Baku *</label><input type="text" class="input" id="im-name" value="${WM.esc(g.name)}" /></div>
          <div class="form-grid-2">
            <div class="form-group">
              <label>Satuan</label>
              <select class="select" id="im-unit">
                ${['gram', 'kg', 'ml', 'liter', 'pcs', 'butir', 'pack'].map((u) => `<option value="${u}" ${g.unit === u ? 'selected' : ''}>${u}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><label>Harga Beli / Unit (Rp)</label><input type="number" class="input" id="im-cost" value="${g.costPerUnit || 0}" min="0" /></div>
          </div>
          <div class="form-grid-2">
            <div class="form-group"><label>Stok Saat Ini</label><input type="number" step="any" class="input" id="im-stock" value="${g.stock}" min="0" /></div>
            <div class="form-group"><label>Stok Minimum</label><input type="number" step="any" class="input" id="im-min" value="${g.minStock}" min="0" /></div>
          </div>
          <div class="form-group"><label>Supplier</label><input type="text" class="input" id="im-supplier" value="${WM.esc(g.supplier || '')}" placeholder="Nama pasar / toko supplier" /></div>
        </div>
      `,
      footer: `
        <button type="button" class="btn btn-secondary" onclick="WM.closeModal()">Batal</button>
        <button type="button" class="btn btn-primary" id="im-save-btn">Simpan Bahan</button>
      `,
      onReady: () => {
        document.getElementById('im-save-btn').onclick = () => {
          const name = document.getElementById('im-name').value.trim();
          if (!name) return WM.toast('Nama bahan wajib diisi.', 'error');
          const updated = {
            id: isEdit ? g.id : WM.uid('ing'),
            name,
            unit: document.getElementById('im-unit').value,
            costPerUnit: Math.max(0, Number(document.getElementById('im-cost').value) || 0),
            stock: Math.max(0, Number(document.getElementById('im-stock').value) || 0),
            minStock: Math.max(0, Number(document.getElementById('im-min').value) || 0),
            supplier: document.getElementById('im-supplier').value.trim()
          };
          if (isEdit) {
            const idx = WM.state.ingredients.findIndex((x) => x.id === g.id);
            WM.state.ingredients[idx] = updated;
          } else {
            WM.state.ingredients.push(updated);
          }
          WM.persistDoc('ingredients', updated);
          WM.saveState();
          WM.updateSidebarBadges();
          WM.closeModal();
          WM.toast('Bahan baku berhasil disimpan.', 'success');
          WM.views.ingredients(parentContainer);
        };
      }
    });
  }
})();
