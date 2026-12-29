/* =========================================================
   WARUNG MOZZA — Zero-Dependency Responsive SVG Charts
   ========================================================= */

(function () {
  window.WM = window.WM || {};
  const Charts = {};

  function niceMax(val) {
    if (!val || val <= 0) return 100000;
    const pow = Math.pow(10, Math.floor(Math.log10(val)));
    const ratio = val / pow;
    if (ratio <= 1) return pow;
    if (ratio <= 2) return 2 * pow;
    if (ratio <= 5) return 5 * pow;
    return 10 * pow;
  }

  function compactRp(v) {
    if (v >= 1000000) return (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1) + 'jt';
    if (v >= 1000) return Math.round(v / 1000) + 'rb';
    return String(Math.round(v));
  }

  Charts.renderBarChart = function (container, labels, seriesA, options) {
    if (!container) return;
    const opts = options || {};
    const seriesB = opts.seriesB || null;
    const colorA = opts.colorA || '#7c3aed';
    const colorB = opts.colorB || '#f97316';
    const labelA = opts.labelA || 'Omzet';
    const labelB = opts.labelB || 'Pengeluaran';

    const w = 640;
    const h = 230;
    const padL = 52;
    const padR = 16;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const allVals = seriesB ? seriesA.concat(seriesB) : seriesA.slice();
    const maxVal = niceMax(Math.max.apply(null, allVals.concat([1])));
    const steps = 4;

    let grid = '';
    for (let i = 0; i <= steps; i++) {
      const y = padT + plotH - (i / steps) * plotH;
      const val = (maxVal * i) / steps;
      grid += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#ece9f6" stroke-width="1"/>`;
      grid += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b" font-weight="600">${compactRp(val)}</text>`;
    }

    const n = Math.max(labels.length, 1);
    const groupW = plotW / n;
    const barGap = seriesB ? 4 : 0;
    const barW = Math.min(seriesB ? 22 : 34, (groupW - 14 - barGap) / (seriesB ? 2 : 1));
    const gradId = 'wm-bar-' + Math.random().toString(36).slice(2, 7);

    let bars = '';
    labels.forEach((lbl, idx) => {
      const centerX = padL + idx * groupW + groupW / 2;
      const vA = Math.max(0, Number(seriesA[idx]) || 0);
      const hA = (vA / maxVal) * plotH;
      const yA = padT + plotH - hA;

      if (seriesB) {
        const xA = centerX - barW - barGap / 2;
        const vB = Math.max(0, Number(seriesB[idx]) || 0);
        const hB = (vB / maxVal) * plotH;
        const yB = padT + plotH - hB;
        const xB = centerX + barGap / 2;
        bars += `<rect x="${xA}" y="${yA}" width="${barW}" height="${Math.max(hA, 2)}" rx="5" fill="${colorA}"><title>${WM.esc(lbl)} • ${labelA}: ${WM.formatRupiah(vA)}</title></rect>`;
        bars += `<rect x="${xB}" y="${yB}" width="${barW}" height="${Math.max(hB, 2)}" rx="5" fill="${colorB}"><title>${WM.esc(lbl)} • ${labelB}: ${WM.formatRupiah(vB)}</title></rect>`;
      } else {
        const xA = centerX - barW / 2;
        bars += `<rect x="${xA}" y="${yA}" width="${barW}" height="${Math.max(hA, 2)}" rx="6" fill="url(#${gradId})"><title>${WM.esc(lbl)} • ${labelA}: ${WM.formatRupiah(vA)}</title></rect>`;
      }

      const showLbl = labels.length <= 10 || idx % Math.ceil(labels.length / 8) === 0 || idx === labels.length - 1;
      if (showLbl) {
        bars += `<text x="${centerX}" y="${h - 10}" text-anchor="middle" font-size="11" fill="#64748b" font-weight="600">${WM.esc(lbl)}</text>`;
      }
    });

    const legend = seriesB
      ? `<div class="chart-legend">
           <span class="legend-item"><span class="legend-dot" style="background:${colorA}"></span>${WM.esc(labelA)}</span>
           <span class="legend-item"><span class="legend-dot" style="background:${colorB}"></span>${WM.esc(labelB)}</span>
         </div>`
      : '';

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="Grafik Penjualan">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${colorA}" />
            <stop offset="100%" stop-color="${colorB}" />
          </linearGradient>
        </defs>
        ${grid}
        ${bars}
      </svg>
      ${legend}
    `;
  };

  Charts.renderDonutChart = function (container, items) {
    if (!container) return;
    const valid = items.filter((i) => i.value > 0);
    const total = valid.reduce((s, i) => s + i.value, 0);
    if (!valid.length || total <= 0) {
      container.innerHTML = '<div class="empty-state" style="padding:24px"><p>Belum ada data pembayaran pada periode ini.</p></div>';
      return;
    }

    const r = 62;
    const cx = 86;
    const cy = 86;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = valid.map((item) => {
      const frac = item.value / total;
      const dash = frac * circ;
      const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="24" stroke-dasharray="${dash} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"><title>${WM.esc(item.label)}: ${WM.formatRupiah(item.value)} (${Math.round(frac * 100)}%)</title></circle>`;
      offset += dash;
      return seg;
    }).join('');

    const legendRows = valid.map((item) => {
      const pct = Math.round((item.value / total) * 100);
      return `
        <div class="flex-between" style="gap:16px;padding:6px 0;border-bottom:1px solid #f1effa;">
          <span class="legend-item"><span class="legend-dot" style="background:${item.color}"></span><strong>${WM.esc(item.label)}</strong></span>
          <span style="font-size:12.5px"><strong>${WM.formatRupiah(item.value)}</strong> <span class="text-muted">(${pct}%)</span></span>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="donut-layout">
        <svg viewBox="0 0 172 172" style="width:168px;height:168px;flex-shrink:0">
          ${slices}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" fill="#64748b" font-weight="700">TOTAL</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="14" fill="#1e1b4b" font-weight="800">${compactRp(total)}</text>
        </svg>
        <div style="flex:1;min-width:170px">${legendRows}</div>
      </div>
    `;
  };

  WM.Charts = Charts;
})();
