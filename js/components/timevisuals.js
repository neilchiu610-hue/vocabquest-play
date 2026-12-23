/* =========================================================
   VocabQuest Component — Inline SVG Time Visuals (Unit 03)
   Crisp DK Atlas aesthetic: Calendars, Sky Scenes, Trees, Clocks,
   Frequency Grids/Pies, and the Time Express Train Hero Emblem
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.components = VQ.components || {};

  function expressHeroSVG() {
    return `
      <svg class="u3-hero-art" viewBox="0 0 220 155" aria-hidden="true">
        <!-- Tracks -->
        <path d="M12 134 H210" stroke="#1f2a33" stroke-width="5" stroke-linecap="round"/>
        <path d="M18 140 H204" stroke="#8b5e3c" stroke-width="4" stroke-dasharray="10 10"/>
        <!-- Steam puffs -->
        <circle cx="152" cy="30" r="10" fill="#ffffff" stroke="#1f2a33" stroke-width="3"/>
        <circle cx="132" cy="22" r="13" fill="#ffffff" stroke="#1f2a33" stroke-width="3"/>
        <circle cx="106" cy="19" r="9" fill="#fff8ea" stroke="#1f2a33" stroke-width="2.5"/>
        <!-- Locomotive body -->
        <g stroke="#1f2a33" stroke-width="3.5" stroke-linejoin="round">
          <rect x="34" y="48" width="58" height="66" rx="8" fill="#7c52a5"/>
          <rect x="28" y="42" width="70" height="12" rx="5" fill="#ffd166"/>
          <rect x="46" y="60" width="28" height="22" rx="4" fill="#d4eff2"/>
          <rect x="92" y="68" width="74" height="46" rx="8" fill="#0e9aa7"/>
          <rect x="142" y="46" width="16" height="24" rx="3" fill="#e05252"/>
          <polygon points="166,86 190,114 166,114" fill="#f38b1c"/>
          <!-- Giant station clock face on front boiler -->
          <circle cx="118" cy="91" r="17" fill="#fffdf6" stroke="#1f2a33" stroke-width="3"/>
          <path d="M118 91 V80 M118 91 L126 95" stroke="#e05252" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="118" cy="91" r="2.2" fill="#1f2a33"/>
          <!-- Wheels -->
          <circle cx="62" cy="119" r="14" fill="#f38b1c"/>
          <circle cx="62" cy="119" r="5" fill="#fff8ea"/>
          <circle cx="108" cy="121" r="12" fill="#ffd166"/>
          <circle cx="108" cy="121" r="4" fill="#1f2a33"/>
          <circle cx="144" cy="121" r="12" fill="#ffd166"/>
          <circle cx="144" cy="121" r="4" fill="#1f2a33"/>
        </g>
        <path fill="#ffd166" stroke="#1f2a33" stroke-width="2.4" d="m42 14 3.5 9 9 3.5-9 3.5-3.5 9-3.5-9-9-3.5 9-3.5z"/>
      </svg>
    `;
  }

  function calShell(headerColor, inner) {
    return `<svg class="tv-svg" viewBox="0 0 84 78" aria-hidden="true">
        <rect x="6" y="12" width="72" height="60" rx="10" fill="#FFFDF8" stroke="#1F2A33" stroke-width="3"/>
        <path d="M6 22 Q6 12 16 12 H68 Q78 12 78 22 V28 H6 Z" fill="${headerColor}" stroke="#1F2A33" stroke-width="3"/>
        <rect x="20" y="5" width="7" height="14" rx="3.5" fill="#E5E7EB" stroke="#1F2A33" stroke-width="2.4"/>
        <rect x="57" y="5" width="7" height="14" rx="3.5" fill="#E5E7EB" stroke="#1F2A33" stroke-width="2.4"/>
        ${inner}
      </svg>`;
  }

  function calGrid(mode) {
    let cells = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        let on = false;
        if (mode === 'cal_day') on = r === 0 && c === 0;
        else if (mode === 'cal_week') on = r === 0;
        else if (mode === 'cal_2weeks') on = r <= 1;
        else if (mode === 'cal_month') on = true;
        else if (mode === 'cal_weekend') on = c >= 4;
        cells += `<rect x="${13 + c * 9.8}" y="${34 + r * 8.2}" width="8" height="6.4" rx="1.5" fill="${on ? '#E05252' : '#E9F2F5'}" stroke="#1F2A33" stroke-width="0.9"/>`;
      }
    }
    return calShell('#38BDF8', cells);
  }

  function calYear() {
    let minis = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        minis += `<rect x="${14 + c * 14.5}" y="${34 + r * 11}" width="11" height="8" rx="1.5" fill="#0E9AA7" stroke="#1F2A33" stroke-width="1"/>`;
      }
    }
    return calShell('#FDE68A', minis);
  }

  function calRange(short) {
    const [top, bot] = String(short || '').split('|');
    return calShell(
      '#FDE68A',
      `<text x="42" y="43" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0E7490">${top || ''}</text>
       <line x1="42" y1="47" x2="42" y2="53" stroke="#1F2A33" stroke-width="2" stroke-linecap="round"/>
       <text x="42" y="65" text-anchor="middle" font-size="13.5" font-weight="900" fill="#0E7490">${bot || ''}</text>`
    );
  }

  function calBadge(short, color) {
    const col = color || '#99F6E4';
    return calShell(
      col,
      `<text x="42" y="57" text-anchor="middle" font-size="${short.length > 3 ? 18 : 22}" font-weight="900" fill="#1F2A33">${short}</text>`
    );
  }

  function skyScene(kind) {
    if (kind === 'sky_night') {
      return `<svg class="tv-svg" viewBox="0 0 84 68" aria-hidden="true">
        <rect x="4" y="4" width="76" height="60" rx="10" fill="#172554" stroke="#1F2A33" stroke-width="3"/>
        <circle cx="46" cy="28" r="14" fill="#FEF08A"/>
        <circle cx="52" cy="24" r="12" fill="#172554"/>
        <circle cx="22" cy="18" r="2" fill="#fff"/><circle cx="64" cy="18" r="1.8" fill="#fff"/><circle cx="28" cy="36" r="1.5" fill="#fff"/>
        <path d="M4 52 Q28 42 52 50 Q68 44 80 50 V60 Q80 64 70 64 H14 Q4 64 4 56 Z" fill="#166534"/>
      </svg>`;
    }
    const bg = kind === 'sky_morning' ? '#BAE6FD' : kind === 'sky_afternoon' ? '#7DD3FC' : kind === 'sky_evening' ? '#FDBA74' : '#60A5FA';
    const sunY = kind === 'sky_evening' ? 46 : kind === 'sky_morning' ? 35 : 27;
    const sunCol = kind === 'sky_evening' ? '#FDE047' : '#FACC15';
    return `<svg class="tv-svg" viewBox="0 0 84 68" aria-hidden="true">
      <rect x="4" y="4" width="76" height="60" rx="10" fill="${bg}" stroke="#1F2A33" stroke-width="3"/>
      <circle cx="42" cy="${sunY}" r="13" fill="${sunCol}" stroke="#EA580C" stroke-width="1.5"/>
      <path d="M4 51 Q28 42 52 50 Q68 44 80 50 V60 Q80 64 70 64 H14 Q4 64 4 56 Z" fill="#229954"/>
    </svg>`;
  }

  function seasonTree(kind) {
    const bg = kind === 'tree_spring' ? '#FCE7F3' : kind === 'tree_summer' ? '#DBEAFE' : kind === 'tree_autumn' ? '#FFEDD5' : '#E2E8F0';
    const crown =
      kind === 'tree_winter'
        ? `<path d="M42 46 L42 22 M42 36 L29 25 M42 33 L55 24 M42 29 L33 17 M42 28 L51 17" stroke="#5C4033" stroke-width="3.2" stroke-linecap="round"/>`
        : kind === 'tree_spring'
        ? `<circle cx="42" cy="27" r="16" fill="#86EFAC" stroke="#1F2A33" stroke-width="2.2"/><circle cx="34" cy="22" r="4" fill="#F9A8D4"/><circle cx="49" cy="24" r="3.6" fill="#F9A8D4"/><circle cx="41" cy="32" r="3.5" fill="#FBCFE8"/>`
        : kind === 'tree_summer'
        ? `<circle cx="32" cy="30" r="12" fill="#22C55E" stroke="#1F2A33" stroke-width="2"/><circle cx="52" cy="30" r="12" fill="#16A34A" stroke="#1F2A33" stroke-width="2"/><circle cx="42" cy="22" r="14" fill="#4ADE80" stroke="#1F2A33" stroke-width="2"/>`
        : `<circle cx="32" cy="30" r="12" fill="#F97316" stroke="#1F2A33" stroke-width="2"/><circle cx="52" cy="30" r="12" fill="#EA580C" stroke="#1F2A33" stroke-width="2"/><circle cx="42" cy="22" r="14" fill="#FACC15" stroke="#1F2A33" stroke-width="2"/>`;
    return `<svg class="tv-svg" viewBox="0 0 84 68" aria-hidden="true">
      <rect x="4" y="4" width="76" height="60" rx="10" fill="${bg}" stroke="#1F2A33" stroke-width="3"/>
      <rect x="38" y="40" width="8" height="20" rx="2" fill="#7C4A2D" stroke="#1F2A33" stroke-width="1.8"/>
      ${crown}
    </svg>`;
  }

  function clockFace(isHour) {
    return `<svg class="tv-svg" viewBox="0 0 76 76" aria-hidden="true">
      <circle cx="38" cy="38" r="32" fill="#FFFDF8" stroke="#1F2A33" stroke-width="3.5"/>
      <circle cx="38" cy="38" r="24" fill="${isHour ? '#FDE68A' : '#DCF4F6'}" opacity="0.65"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 - 90) * (Math.PI / 180);
        return `<circle cx="${(38 + Math.cos(a) * 26).toFixed(1)}" cy="${(38 + Math.sin(a) * 26).toFixed(1)}" r="1.8" fill="#1F2A33"/>`;
      }).join('')}
      ${
        isHour
          ? `<path d="M38 14 A24 24 0 1 1 37.9 14" fill="none" stroke="#F38B1C" stroke-width="6" opacity="0.7"/>
             <line x1="38" y1="38" x2="38" y2="18" stroke="#E05252" stroke-width="3.5" stroke-linecap="round"/>`
          : `<path d="M38 38 L38 14 A24 24 0 0 1 50 17 Z" fill="#0E9AA7" opacity="0.75"/>
             <line x1="38" y1="38" x2="46" y2="19" stroke="#E05252" stroke-width="3.2" stroke-linecap="round"/>`
      }
      <circle cx="38" cy="38" r="3.5" fill="#1F2A33"/>
    </svg>`;
  }

  function freqCal(kind) {
    const marks =
      kind === '1' ? [[0, 0]]
      : kind === '2' ? [[0, 0], [1, 0]]
      : kind === '3' ? [[0, 0], [1, 0], [1, 2]]
      : kind === 'alt' ? [[0, 0], [0, 2], [2, 0], [2, 2]]
      : [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]];
    let grid = '';
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const hit = marks.some(([mr, mc]) => mr === r && mc === c);
        grid += `<rect x="${15 + c * 19}" y="${33 + r * 11.5}" width="16" height="9.5" rx="2" fill="${hit ? '#FED7AA' : '#FFFBF0'}" stroke="#1F2A33" stroke-width="1"/>`;
        if (hit) grid += `<path d="M${19 + c * 19},${38 + r * 11.5} l2.5,2.5 l5,-5" fill="none" stroke="#166534" stroke-width="2" stroke-linecap="round"/>`;
      }
    }
    return calShell('#F59E0B', grid);
  }

  function freqList(short) {
    const rows = String(short || '').split('|').slice(0, 4);
    const lines = rows.map((t, i) => `<text x="14" y="${41 + i * 8.6}" font-size="7.6" font-weight="900" fill="#1F2A33">• ${t}</text>`).join('');
    return calShell('#FDBA74', lines);
  }

  function freqPie(pctRaw) {
    const pct = Number(pctRaw) || 0;
    const r = 24;
    const cx = 36;
    const cy = 36;
    let body = '';
    if (pct >= 100) {
      body = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0284C7" stroke="#1F2A33" stroke-width="3"/>`;
    } else if (pct <= 0) {
      body = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFDF8" stroke="#0284C7" stroke-width="4.5"/>`;
    } else {
      const a = -Math.PI / 2 - (pct / 100) * 2 * Math.PI;
      const x = cx + r * Math.cos(a);
      const y = cy + r * Math.sin(a);
      const large = pct > 50 ? 1 : 0;
      body = `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFDF8" stroke="#1F2A33" stroke-width="2.6"/>
        <path d="M${cx},${cy} L${cx},${cy - r} A${r},${r} 0 ${large},0 ${x.toFixed(2)},${y.toFixed(2)} Z" fill="#0284C7" stroke="#1F2A33" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1F2A33" stroke-width="3"/>`;
    }
    return `<svg class="tv-svg" viewBox="0 0 72 72" role="img" aria-label="${pct}%">${body}</svg>`;
  }

  function render(itemOrId) {
    const item = typeof itemOrId === 'string' ? VQ.data.unit03.itemsById[itemOrId] : itemOrId;
    if (!item) return '';
    switch (item.visual) {
      case 'cal_day':
      case 'cal_week':
      case 'cal_2weeks':
      case 'cal_month':
      case 'cal_weekend':
        return calGrid(item.visual);
      case 'cal_year': return calYear();
      case 'cal_range': return calRange(item.short);
      case 'cal_badge': return calBadge(item.short, item.color || '#99F6E4');
      case 'cal_month_badge': return calBadge(item.short, '#C4B5FD');
      case 'sky_day':
      case 'sky_night':
      case 'sky_morning':
      case 'sky_afternoon':
      case 'sky_evening':
        return skyScene(item.visual);
      case 'tree_spring':
      case 'tree_summer':
      case 'tree_autumn':
      case 'tree_winter':
        return seasonTree(item.visual);
      case 'clock_min': return clockFace(false);
      case 'clock_hour': return clockFace(true);
      case 'freq_cal': return freqCal(item.short);
      case 'freq_list': return freqList(item.short);
      case 'freq_pie': return freqPie(item.short);
      default: return calBadge(item.short || 'TIME', '#FDE68A');
    }
  }

  VQ.components.time = {
    expressHeroSVG,
    freqPie,
    render
  };
})(window);
