/* =========================================================
   WARUNG MOZZA — Seed Data & Schema Utilities
   Collections (mirrors Firebase Firestore):
   users, categories, products, inventory, stock_movements,
   ingredients, transactions, transaction_details, expenses, settings
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  window.WM.views = window.WM.views || {};

  function daysAgoISO(days, hour, minute) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    d.setHours(hour != null ? hour : 12, minute != null ? minute : 0, 0, 0);
    return d.toISOString();
  }

  WM.ROLE_PERMISSIONS = {
    owner: {
      label: 'Owner',
      badge: 'badge-purple',
      menus: [
        'dashboard', 'pos', 'products', 'categories', 'stock',
        'ingredients', 'transactions', 'expenses', 'reports',
        'users', 'settings', 'backup'
      ],
      canVoid: true,
      canEditStore: true,
      canEditFirebase: true,
      canSeeProfit: true,
      dashboardScope: 'full'
    },
    admin: {
      label: 'Admin',
      badge: 'badge-orange',
      menus: [
        'dashboard', 'pos', 'products', 'categories', 'stock',
        'ingredients', 'transactions', 'expenses', 'reports', 'settings'
      ],
      canVoid: true,
      canEditStore: false,
      canEditFirebase: false,
      canSeeProfit: true,
      dashboardScope: 'full'
    },
    kasir: {
      label: 'Kasir',
      badge: 'badge-emerald',
      menus: ['dashboard', 'pos', 'transactions'],
      canVoid: false,
      canEditStore: false,
      canEditFirebase: false,
      canSeeProfit: false,
      dashboardScope: 'limited'
    }
  };

  WM.createSeedData = function () {
    const users = [
      {
        id: 'u-owner',
        name: 'Raka Pratama',
        email: 'owner@warungmozza.id',
        password: 'owner123',
        role: 'owner',
        phone: '0812-8800-1001',
        shift: 'Full Day',
        active: true,
        createdAt: daysAgoISO(120, 8, 0)
      },
      {
        id: 'u-admin',
        name: 'Dina Sari',
        email: 'admin@warungmozza.id',
        password: 'admin123',
        role: 'admin',
        phone: '0812-8800-1002',
        shift: 'Pagi - Sore',
        active: true,
        createdAt: daysAgoISO(90, 8, 30)
      },
      {
        id: 'u-kasir',
        name: 'Budi Santoso',
        email: 'kasir@warungmozza.id',
        password: 'kasir123',
        role: 'kasir',
        phone: '0812-8800-1003',
        shift: 'Siang - Malam',
        active: true,
        createdAt: daysAgoISO(60, 9, 0)
      },
      {
        id: 'u-kasir2',
        name: 'Siti Rahma',
        email: 'siti@warungmozza.id',
        password: 'siti123',
        role: 'kasir',
        phone: '0812-8800-1004',
        shift: 'Pagi',
        active: true,
        createdAt: daysAgoISO(30, 9, 15)
      }
    ];

    const categories = [
      { id: 'cat-makanan', name: 'Makanan', icon: '🍗', color: '#7c3aed', bg: '#f5f3ff', description: 'Menu utama nasi, ayam, dan hidangan hangat' },
      { id: 'cat-minuman', name: 'Minuman', icon: '🧋', color: '#f97316', bg: '#fff7ed', description: 'Es teh, jus segar, kopi susu, dan minuman kafe' },
      { id: 'cat-snack', name: 'Snack', icon: '🍟', color: '#10b981', bg: '#ecfdf5', description: 'Camilan gurih dan teman santai' },
      { id: 'cat-lainnya', name: 'Lainnya', icon: '✨', color: '#0ea5e9', bg: '#f0f9ff', description: 'Tambahan nasi, sambal, topping, dan kemasan' }
    ];

    const ingredients = [
      { id: 'ing-ayam', name: 'Daging Ayam Fillet', unit: 'gram', stock: 4200, minStock: 1000, costPerUnit: 45, supplier: 'Pasar Segar Jaya' },
      { id: 'ing-beras', name: 'Beras Pulen', unit: 'gram', stock: 12000, minStock: 3000, costPerUnit: 14, supplier: 'Agen Beras Barokah' },
      { id: 'ing-mozza', name: 'Keju Mozzarella', unit: 'gram', stock: 450, minStock: 600, costPerUnit: 125, supplier: 'Dairy Mart' },
      { id: 'ing-cabe', name: 'Cabai Rawit & Hijau', unit: 'gram', stock: 850, minStock: 400, costPerUnit: 55, supplier: 'Pasar Segar Jaya' },
      { id: 'ing-teh', name: 'Daun Teh & Gula Cair', unit: 'ml', stock: 3800, minStock: 1000, costPerUnit: 4, supplier: 'Toko Minuman Prima' },
      { id: 'ing-kopi', name: 'Espresso Kopi Arabika', unit: 'ml', stock: 620, minStock: 500, costPerUnit: 65, supplier: 'Roastery Nusantara' },
      { id: 'ing-susu', name: 'Susu Fresh Milk', unit: 'ml', stock: 1400, minStock: 1500, costPerUnit: 19, supplier: 'Dairy Mart' },
      { id: 'ing-aren', name: 'Sirup Gula Aren', unit: 'ml', stock: 950, minStock: 300, costPerUnit: 35, supplier: 'Toko Minuman Prima' },
      { id: 'ing-jeruk', name: 'Jeruk Peras Segar', unit: 'pcs', stock: 38, minStock: 15, costPerUnit: 1100, supplier: 'Pasar Segar Jaya' },
      { id: 'ing-sosis', name: 'Sosis Sapi Jumbo', unit: 'pcs', stock: 26, minStock: 10, costPerUnit: 3800, supplier: 'Frozen Food Express' },
      { id: 'ing-kentang', name: 'Kentang Shoestring', unit: 'gram', stock: 1600, minStock: 800, costPerUnit: 32, supplier: 'Frozen Food Express' },
      { id: 'ing-tekwan', name: 'Pentol Tekwan Ikan', unit: 'pcs', stock: 65, minStock: 30, costPerUnit: 1200, supplier: 'Sumber Rasa Palembang' },
      { id: 'ing-matcha', name: 'Bubuk Matcha Ceremonial', unit: 'gram', stock: 140, minStock: 150, costPerUnit: 250, supplier: 'Roastery Nusantara' },
      { id: 'ing-cup', name: 'Cup & Sedotan 16oz', unit: 'pcs', stock: 185, minStock: 50, costPerUnit: 650, supplier: 'Plastik Kemasan Kita' }
    ];

    const products = [
      {
        id: 'p-geprek', sku: 'WM-MK01', name: 'Ayam Geprek', categoryId: 'cat-makanan',
        price: 18000, cost: 9800, stock: 32, minStock: 8, unit: 'porsi', emoji: '🍗',
        image: 'assets/images/ayam-geprek.jpg', active: true,
        description: 'Ayam goreng krispi geprek sambal bawang pedas + nasi hangat.',
        recipe: [
          { ingredientId: 'ing-ayam', qty: 140 },
          { ingredientId: 'ing-beras', qty: 150 },
          { ingredientId: 'ing-cabe', qty: 25 }
        ]
      },
      {
        id: 'p-sambal-ijo', sku: 'WM-MK02', name: 'Ayam Sambal Ijo', categoryId: 'cat-makanan',
        price: 19000, cost: 10200, stock: 24, minStock: 8, unit: 'porsi', emoji: '🌶️',
        image: 'assets/images/ayam-sambal-ijo.jpg', active: true,
        description: 'Ayam krispi dengan siraman sambal ijo segar dan lalapan.',
        recipe: [
          { ingredientId: 'ing-ayam', qty: 140 },
          { ingredientId: 'ing-beras', qty: 150 },
          { ingredientId: 'ing-cabe', qty: 30 }
        ]
      },
      {
        id: 'p-tekwan', sku: 'WM-MK03', name: 'Sate Tekwan', categoryId: 'cat-makanan',
        price: 15000, cost: 7200, stock: 28, minStock: 8, unit: 'porsi', emoji: '🍢',
        image: 'assets/images/sate-tekwan.jpg', active: true,
        description: 'Sate pentol ikan tekwan bakar kecap dengan kuah gurih hangat.',
        recipe: [
          { ingredientId: 'ing-tekwan', qty: 5 }
        ]
      },
      {
        id: 'p-nasgor-mozza', sku: 'WM-MK04', name: 'Nasi Goreng Mozza', categoryId: 'cat-makanan',
        price: 22000, cost: 11800, stock: 6, minStock: 8, unit: 'porsi', emoji: '🧀',
        image: '', active: true,
        description: 'Signature nasi goreng spesial topping keju mozzarella leleh & telur.',
        recipe: [
          { ingredientId: 'ing-beras', qty: 180 },
          { ingredientId: 'ing-mozza', qty: 45 },
          { ingredientId: 'ing-ayam', qty: 40 }
        ]
      },
      {
        id: 'p-esteh', sku: 'WM-MN01', name: 'Es Teh Manis', categoryId: 'cat-minuman',
        price: 5000, cost: 1500, stock: 85, minStock: 15, unit: 'cup', emoji: '🧊',
        image: 'assets/images/es-teh-manis.jpg', active: true,
        description: 'Teh melati seduh segar dengan es batu dan gula cair pas.',
        recipe: [
          { ingredientId: 'ing-teh', qty: 150 },
          { ingredientId: 'ing-cup', qty: 1 }
        ]
      },
      {
        id: 'p-esjeruk', sku: 'WM-MN02', name: 'Es Jeruk Segar', categoryId: 'cat-minuman',
        price: 8000, cost: 3100, stock: 42, minStock: 10, unit: 'cup', emoji: '🍊',
        image: '', active: true,
        description: 'Perasan jeruk segar asli tanpa pemanis buatan.',
        recipe: [
          { ingredientId: 'ing-jeruk', qty: 2 },
          { ingredientId: 'ing-cup', qty: 1 }
        ]
      },
      {
        id: 'p-kopisusu', sku: 'WM-MN03', name: 'Kopi Susu Gula Aren', categoryId: 'cat-minuman',
        price: 15000, cost: 6400, stock: 30, minStock: 10, unit: 'cup', emoji: '☕',
        image: '', active: true,
        description: 'Espresso arabika creamy berpadu fresh milk dan gula aren asli.',
        recipe: [
          { ingredientId: 'ing-kopi', qty: 30 },
          { ingredientId: 'ing-susu', qty: 120 },
          { ingredientId: 'ing-aren', qty: 25 },
          { ingredientId: 'ing-cup', qty: 1 }
        ]
      },
      {
        id: 'p-matcha', sku: 'WM-MN04', name: 'Iced Matcha Latte', categoryId: 'cat-minuman',
        price: 17000, cost: 7200, stock: 5, minStock: 8, unit: 'cup', emoji: '🍵',
        image: '', active: true,
        description: 'Matcha creamy premium dengan susu segar dingin.',
        recipe: [
          { ingredientId: 'ing-matcha', qty: 12 },
          { ingredientId: 'ing-susu', qty: 140 },
          { ingredientId: 'ing-cup', qty: 1 }
        ]
      },
      {
        id: 'p-sosis', sku: 'WM-SN01', name: 'Sosis Panggang', categoryId: 'cat-snack',
        price: 12000, cost: 5500, stock: 22, minStock: 8, unit: 'porsi', emoji: '🌭',
        image: 'assets/images/sosis-panggang.jpg', active: true,
        description: 'Sosis sapi jumbo panggang bumbu BBQ pedas manis + mayo.',
        recipe: [
          { ingredientId: 'ing-sosis', qty: 1 }
        ]
      },
      {
        id: 'p-kentang', sku: 'WM-SN02', name: 'Kentang Goreng', categoryId: 'cat-snack',
        price: 13000, cost: 5200, stock: 18, minStock: 8, unit: 'porsi', emoji: '🍟',
        image: '', active: true,
        description: 'Kentang goreng shoestring renyah dengan saus sambal & keju.',
        recipe: [
          { ingredientId: 'ing-kentang', qty: 150 }
        ]
      },
      {
        id: 'p-risoles', sku: 'WM-SN03', name: 'Risoles Mayo Mozza', categoryId: 'cat-snack',
        price: 10000, cost: 4800, stock: 3, minStock: 6, unit: 'porsi', emoji: '🥟',
        image: '', active: true,
        description: 'Isi 2 pcs risoles smoked beef, telur, mayo & keju mozzarella.',
        recipe: [
          { ingredientId: 'ing-mozza', qty: 20 }
        ]
      },
      {
        id: 'p-nasi', sku: 'WM-LN01', name: 'Nasi Putih Extra', categoryId: 'cat-lainnya',
        price: 5000, cost: 2000, stock: 50, minStock: 10, unit: 'porsi', emoji: '🍚',
        image: '', active: true,
        description: 'Tambahan seporsi nasi putih pulen hangat.',
        recipe: [
          { ingredientId: 'ing-beras', qty: 150 }
        ]
      },
      {
        id: 'p-sambal', sku: 'WM-LN02', name: 'Extra Sambal Geprek', categoryId: 'cat-lainnya',
        price: 4000, cost: 1300, stock: 40, minStock: 10, unit: 'cup', emoji: '🔥',
        image: '', active: true,
        description: 'Tambahan sambal bawang pedas nampol.',
        recipe: [
          { ingredientId: 'ing-cabe', qty: 20 }
        ]
      }
    ];

    // Mirror inventory docs for Firestore schema compatibility
    const inventory = products.map((p) => ({
      id: 'inv-' + p.id,
      productId: p.id,
      stock: p.stock,
      minStock: p.minStock,
      updatedAt: daysAgoISO(0, 8, 0)
    }));

    // Build realistic 14-day + today transactions
    const sampleCombos = [
      [{ id: 'p-geprek', qty: 1 }, { id: 'p-esteh', qty: 2 }, { id: 'p-sosis', qty: 1 }],
      [{ id: 'p-nasgor-mozza', qty: 2 }, { id: 'p-kopisusu', qty: 2 }],
      [{ id: 'p-sambal-ijo', qty: 1 }, { id: 'p-esjeruk', qty: 1 }, { id: 'p-kentang', qty: 1 }],
      [{ id: 'p-tekwan', qty: 2 }, { id: 'p-esteh', qty: 2 }],
      [{ id: 'p-geprek', qty: 2 }, { id: 'p-matcha', qty: 1 }, { id: 'p-nasi', qty: 1 }],
      [{ id: 'p-kopisusu', qty: 2 }, { id: 'p-kentang', qty: 1 }, { id: 'p-risoles', qty: 1 }],
      [{ id: 'p-nasgor-mozza', qty: 1 }, { id: 'p-sosis', qty: 1 }, { id: 'p-esjeruk', qty: 1 }],
      [{ id: 'p-sambal-ijo', qty: 2 }, { id: 'p-esteh', qty: 2 }, { id: 'p-sambal', qty: 1 }]
    ];
    const methods = ['Tunai', 'QRIS', 'Transfer', 'Debit', 'Tunai', 'QRIS'];
    const kasirPool = [users[2], users[3], users[1]];
    const productMap = Object.fromEntries(products.map((p) => [p.id, p]));

    const transactions = [];
    const transaction_details = [];
    let invoiceSeq = 1220;

    // 13 past days + today (5 tx today so Dashboard looks lively immediately)
    for (let day = 13; day >= 0; day--) {
      const txCount = day === 0 ? 5 : (day % 3 === 0 ? 4 : 3);
      for (let i = 0; i < txCount; i++) {
        invoiceSeq++;
        const combo = sampleCombos[(day * 3 + i) % sampleCombos.length];
        const method = methods[(day + i) % methods.length];
        const kasir = kasirPool[(day + i) % kasirPool.length];
        const hour = 10 + i * 2;
        const minute = (day * 7 + i * 13) % 55;
        const createdAt = daysAgoISO(day, hour, minute);

        let subtotal = 0;
        let totalCost = 0;
        const items = combo.map((entry) => {
          const prod = productMap[entry.id];
          const lineSub = prod.price * entry.qty;
          const lineCost = prod.cost * entry.qty;
          subtotal += lineSub;
          totalCost += lineCost;
          return {
            productId: prod.id,
            name: prod.name,
            price: prod.price,
            cost: prod.cost,
            qty: entry.qty,
            subtotal: lineSub,
            note: ''
          };
        });

        const discountAmount = (i === 1 && subtotal >= 40000) ? 5000 : 0;
        const total = Math.max(0, subtotal - discountAmount);
        const amountPaid = method === 'Tunai' ? Math.ceil(total / 10000) * 10000 + (total % 10000 === 0 ? 10000 : 0) : total;
        const txId = 'tx-' + invoiceSeq;
        const invoiceNo = 'WM-' + String(invoiceSeq).padStart(8, '0');

        transactions.push({
          id: txId,
          invoiceNo,
          items,
          subtotal,
          discountType: 'nominal',
          discountValue: discountAmount,
          discountAmount,
          taxAmount: 0,
          total,
          totalCost,
          profit: total - totalCost,
          paymentMethod: method,
          amountPaid,
          changeAmount: amountPaid - total,
          customerName: i === 2 ? 'Pelanggan Meja ' + (i + 2) : 'Umum',
          cashierId: kasir.id,
          cashierName: kasir.name,
          status: 'completed',
          createdAt
        });

        items.forEach((it, idx) => {
          transaction_details.push({
            id: `${txId}-d${idx}`,
            transactionId: txId,
            invoiceNo,
            productId: it.productId,
            productName: it.name,
            qty: it.qty,
            price: it.price,
            cost: it.cost,
            subtotal: it.subtotal,
            createdAt
          });
        });
      }
    }

    const expenses = [
      { id: 'exp-1', title: 'Belanja Ayam & Cabai Pasar', category: 'Bahan Baku', amount: 285000, date: daysAgoISO(0, 7, 30), note: 'Stok harian pagi', userName: 'Dina Sari' },
      { id: 'exp-2', title: 'Susu Fresh Milk & Sirup Aren', category: 'Bahan Baku', amount: 145000, date: daysAgoISO(1, 10, 0), note: 'Dairy Mart', userName: 'Dina Sari' },
      { id: 'exp-3', title: 'Gas LPG 12kg Refill', category: 'Operasional', amount: 195000, date: daysAgoISO(2, 13, 15), note: 'Tabung dapur utama', userName: 'Raka Pratama' },
      { id: 'exp-4', title: 'Token Listrik & Air', category: 'Listrik/Air/Gas', amount: 200000, date: daysAgoISO(4, 9, 45), note: 'Operasional minggu ini', userName: 'Raka Pratama' },
      { id: 'exp-5', title: 'Cup Sablon & Kemasan Paper', category: 'Operasional', amount: 130000, date: daysAgoISO(6, 11, 20), note: '200 pcs cup 16oz', userName: 'Dina Sari' },
      { id: 'exp-6', title: 'Uang Harian & Bonus Shift', category: 'Gaji', amount: 350000, date: daysAgoISO(7, 17, 0), note: 'Tunjangan kasir', userName: 'Raka Pratama' },
      { id: 'exp-7', title: 'Belanja Kentang & Sosis Frozen', category: 'Bahan Baku', amount: 215000, date: daysAgoISO(10, 8, 50), note: 'Frozen Food Express', userName: 'Dina Sari' }
    ];

    const stock_movements = [
      { id: 'mv-1', targetType: 'product', targetId: 'p-geprek', targetName: 'Ayam Geprek', direction: 'in', qty: 40, unit: 'porsi', reason: 'Restock pagi', userName: 'Dina Sari', createdAt: daysAgoISO(0, 8, 0) },
      { id: 'mv-2', targetType: 'product', targetId: 'p-esteh', targetName: 'Es Teh Manis', direction: 'in', qty: 100, unit: 'cup', reason: 'Persiapan operasional', userName: 'Dina Sari', createdAt: daysAgoISO(0, 8, 10) },
      { id: 'mv-3', targetType: 'ingredient', targetId: 'ing-ayam', targetName: 'Daging Ayam Fillet', direction: 'in', qty: 5000, unit: 'gram', reason: 'Belanja Pasar Segar Jaya', userName: 'Dina Sari', createdAt: daysAgoISO(0, 7, 35) },
      { id: 'mv-4', targetType: 'ingredient', targetId: 'ing-mozza', targetName: 'Keju Mozzarella', direction: 'out', qty: 200, unit: 'gram', reason: 'Pemakaian batch risoles', userName: 'Budi Santoso', createdAt: daysAgoISO(1, 16, 15) }
    ];

    const settings = {
      storeName: 'Warung Mozza',
      tagline: 'Warung Makan, Minuman & Kafe',
      address: 'Jl. Melati Raya No. 28, Kemang, Jakarta Selatan',
      phone: '0812-8800-2026',
      invoicePrefix: 'WM',
      taxPercent: 0,
      receiptPaper: '80',
      receiptFooter: 'Terima kasih telah berbelanja di Warung Mozza! Sampai jumpa kembali 🙏',
      showCashierOnReceipt: true,
      showCustomerOnReceipt: true,
      showNoteOnReceipt: true,
      invoiceCounter: invoiceSeq
    };

    return {
      users,
      categories,
      products,
      inventory,
      stock_movements,
      ingredients,
      transactions,
      transaction_details,
      expenses,
      settings
    };
  };

  /* ---------- Formatting & Helper Utilities ---------- */
  WM.formatRupiah = function (num) {
    const val = Math.round(Number(num) || 0);
    const sign = val < 0 ? '-' : '';
    return sign + 'Rp' + Math.abs(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  WM.formatNumber = function (num) {
    return (Number(num) || 0).toLocaleString('id-ID');
  };

  WM.formatDateTime = function (iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${dd}-${mm}-${yyyy} | ${hh}:${mi}`;
  };

  WM.formatDate = function (iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  WM.toDateInputValue = function (iso) {
    const d = iso ? new Date(iso) : new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  WM.isSameDay = function (isoA, isoB) {
    const a = new Date(isoA);
    const b = new Date(isoB);
    return a.getFullYear() === b.getFullYear() &&
           a.getMonth() === b.getMonth() &&
           a.getDate() === b.getDate();
  };

  WM.esc = function (str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  WM.uid = function (prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  };

  WM.initials = function (name) {
    return String(name || 'WM')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0] ? s[0].toUpperCase() : '')
      .join('') || 'WM';
  };
})();
