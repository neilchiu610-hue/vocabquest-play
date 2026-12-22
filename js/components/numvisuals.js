/* =========================================================
   VocabQuest Component — Number Visuals (SVG Pies, Bars, Gauges, Place-Value)
   Consistent bold-ink DK Atlas aesthetic
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.components = VQ.components || {};

  function auctionEmblemSVG() {
    return `
      <svg class="u2-hero-art" viewBox="0 0 210 155" aria-hidden="true">
        <g stroke="#1f2a33" stroke-width="4" stroke-linejoin="round" transform="rotate(14 142 78)">
          <rect x="134" y="68" width="16" height="82" rx="8" fill="#d97706"/>
          <circle cx="142" cy="55" r="42" fill="#f59e0b"/>
          <circle cx="142" cy="55" r="33" fill="#fff8e1"/>
          <text x="142" y="68" font-size="34" font-weight="900" text-anchor="middle" stroke="none" fill="#1f2a33">02</text>
        </g>
        <g stroke="#1f2a33" stroke-width="4" stroke-linejoin="round" transform="rotate(-24 66 94)">
          <rect x="8" y="94" width="96" height="14" rx="7" fill="#f59e0b"/>
          <rect x="70" y="68" width="42" height="62" rx="8" fill="#e05252"/>
          <rect x="70" y="80" width="42" height="10" fill="#ffd166"/>
          <rect x="70" y="109" width="42" height="10" fill="#ffd166"/>
        </g>
        <circle cx="46" cy="40" r="14" fill="#0e9aa7" stroke="#1f2a33" stroke-width="3.5"/>
        <text x="46" y="45" font-size="14" font-weight="900" text-anchor="middle" fill="#fff">%</text>
        <path fill="#ffd166" stroke="#1f2a33" stroke-width="2.5" d="m88 18 4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/>
      </svg>
    `;
  }

  function fractionPieSVG(value, opts) {
    const o = opts || {};
    const size = o.size || 96;
    const fillCol = o.color || '#F38B1C';
    const [a, b] = String(value).split('/').map(Number);
    if (!a || !b) return '';
    const r = 46;
    const cx = 56;
    const cy = 56;
    let wedges = '';
    for (let i = 0; i < b; i++) {
      const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / b;
      const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / b;
      const x0 = cx + r * Math.cos(a0);
      const y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1);
      const y1 = cy + r * Math.sin(a1);
      const large = b === 1 ? 1 : 0;
      const isFilled = i < a;
      const interactive = o.interactive ? ` class="pie-slice" data-slice="${i}" style="cursor:pointer;"` : '';
      wedges += `<path d="M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large},1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" fill="${isFilled ? fillCol : '#FFFBF0'}" stroke="#1F2A33" stroke-width="2.6" stroke-linejoin="round"${interactive}/>`;
    }
    return `<svg class="num-pie-svg" width="${size}" height="${size}" viewBox="0 0 112 112" role="img" aria-label="${a}/${b}">${wedges}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1F2A33" stroke-width="3.2"/></svg>`;
  }

  function fractionBarSVG(value, color) {
    const [a, b] = String(value).split('/').map(Number);
    if (!b) return '';
    const w = 180;
    const cellW = w / b;
    const rects = Array.from({ length: b }, (_, i) => {
      const filled = i < a;
      return `<rect x="${(i * cellW).toFixed(2)}" y="2" width="${cellW.toFixed(2)}" height="24" fill="${filled ? (color || '#F38B1C') : '#FFFBF0'}" stroke="#1F2A33" stroke-width="2"/>`;
    }).join('');
    return `<svg class="num-bar-svg" viewBox="0 0 ${w} 28" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
  }

  function percentRingSVG(value, size, color) {
    const pct = Math.max(0, Math.min(100, parseFloat(String(value).replace('%', '')) || 0));
    const s = size || 62;
    const r = 24;
    const circ = 2 * Math.PI * r;
    const dash = (circ * pct) / 100;
    return `
      <svg class="num-ring-svg" width="${s}" height="${s}" viewBox="0 0 60 60" role="img" aria-label="${pct}%">
        <circle cx="30" cy="30" r="${r}" fill="#F6F0FF" stroke="#1F2A33" stroke-width="2"/>
        <circle cx="30" cy="30" r="${r}" fill="none" stroke="#E5DAF7" stroke-width="7"/>
        <circle cx="30" cy="30" r="${r}" fill="none" stroke="${color || '#7C52A5'}" stroke-width="7"
          stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" transform="rotate(-90 30 30)" stroke-linecap="round"/>
        <text x="30" y="34" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1F2A33">${pct}%</text>
      </svg>
    `;
  }

  function ordinalBadge(value) {
    const n = parseInt(String(value), 10);
    const medal = n === 1 ? '🥇' : n === 2 ? '🥈' : n === 3 ? '🥉' : '🏅';
    const suf = String(value).replace(/\d+/g, '');
    return `<span class="ord-pill"><i>${medal}</i><b>${n}</b><sup>${suf}</sup></span>`;
  }

  function decimalMeterSVG(value) {
    const num = parseFloat(value) || 0;
    const frac = num - Math.floor(num);
    const pct = Math.round(frac * 100);
    return `
      <div class="dec-meter">
        <div class="dec-meter-bar"><i style="width:${pct}%"></i></div>
        <div class="dec-meter-ticks">
          <span>${Math.floor(num)}</span>
          <span>${(Math.floor(num) + 0.5).toFixed(1)}</span>
          <span>${Math.floor(num) + 1}</span>
        </div>
      </div>
    `;
  }

  // Color-coded place-value breakdown card for any integer string (e.g. "3,089,342")
  function placeValueHTML(value) {
    const raw = String(value).replace(/,/g, '');
    if (!/^\d+$/.test(raw)) return '';
    const digits = raw.padStart(7, ' ').split('');
    const labels = [
      { name: 'M', zh: '百万', cls: 'pv-m' },
      { name: 'HT', zh: '十万', cls: 'pv-t' },
      { name: 'TT', zh: '万', cls: 'pv-t' },
      { name: 'T', zh: '千', cls: 'pv-t' },
      { name: 'H', zh: '百', cls: 'pv-h' },
      { name: 'Te', zh: '十', cls: 'pv-o' },
      { name: 'O', zh: '个', cls: 'pv-o' }
    ];
    const startIdx = digits.findIndex((d) => d !== ' ');
    const slice = digits.slice(Math.max(0, startIdx));
    const sliceLabels = labels.slice(Math.max(0, startIdx));
    return `
      <div class="pv-board" aria-label="数位分解">
        ${slice
          .map(
            (d, i) => `
            <div class="pv-cell ${sliceLabels[i].cls}">
              <small>${sliceLabels[i].name}</small>
              <strong>${d}</strong>
              <span>${sliceLabels[i].zh}</span>
            </div>`
          )
          .join('')}
      </div>
    `;
  }

  // Compact visual thumbnail for Review Deck & Vault cards
  function numberMiniVisual(value) {
    const s = String(value);
    if (s.includes('/')) return fractionPieSVG(s, { size: 54 });
    if (s.endsWith('%')) return percentRingSVG(s, 54);
    if (/^\d+(st|nd|rd|th)$/.test(s)) return ordinalBadge(s);
    if (s.includes('.')) {
      return `<div class="num-mini-chip num-mini-dec">${s}</div>`;
    }
    if (s.includes(',') || Number(s) >= 100) {
      return `<div class="num-mini-chip num-mini-big">${s}</div>`;
    }
    return `<div class="num-mini-chip">${s}</div>`;
  }

  VQ.components.num = {
    auctionEmblemSVG,
    fractionPieSVG,
    fractionBarSVG,
    percentRingSVG,
    ordinalBadge,
    decimalMeterSVG,
    placeValueHTML,
    numberMiniVisual
  };
})(window);
