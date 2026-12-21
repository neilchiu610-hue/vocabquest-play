/* =========================================================
   VocabQuest Component — Crisp Inline SVG Flag Renderer
   33 Countries from DK English Vocabulary Builder Unit 01
   Standard 3:2 viewBox (0 0 90 60) for crisp universal display
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.components = VQ.components || {};

  function starPath(cx, cy, outerR, innerR, points, rotDeg) {
    const pts = [];
    const step = Math.PI / points;
    const rot = ((rotDeg || -90) * Math.PI) / 180;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = rot + i * step;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    return `M${pts.join('L')}Z`;
  }

  function unionJack(w, h) {
    // Draws Union Jack inside (0,0,w,h)
    return `
      <rect width="${w}" height="${h}" fill="#012169"/>
      <path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#FFFFFF" stroke-width="${h * 0.2}"/>
      <path d="M0,0 L${w},${h} M${w},0 L0,${h}" stroke="#C8102E" stroke-width="${h * 0.08}"/>
      <path d="M${w / 2},0 V${h} M0,${h / 2} H${w}" stroke="#FFFFFF" stroke-width="${h * 0.31}"/>
      <path d="M${w / 2},0 V${h} M0,${h / 2} H${w}" stroke="#C8102E" stroke-width="${h * 0.18}"/>
    `;
  }

  function usStars() {
    let s = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 6; c++) {
        s += `<circle cx="${3.5 + c * 5.8}" cy="${3.6 + r * 6.2}" r="1.25" fill="#FFFFFF"/>`;
      }
    }
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        s += `<circle cx="${6.4 + c * 5.8}" cy="${6.7 + r * 6.2}" r="1.25" fill="#FFFFFF"/>`;
      }
    }
    return s;
  }

  function usStripes() {
    let s = '';
    const h = 60 / 13;
    for (let i = 0; i < 13; i++) {
      s += `<rect y="${(i * h).toFixed(2)}" width="90" height="${(h + 0.2).toFixed(2)}" fill="${i % 2 === 0 ? '#B22234' : '#FFFFFF'}"/>`;
    }
    return s;
  }

  function grStripes() {
    let s = '';
    const h = 60 / 9;
    for (let i = 0; i < 9; i++) {
      s += `<rect y="${(i * h).toFixed(2)}" width="90" height="${(h + 0.2).toFixed(2)}" fill="${i % 2 === 0 ? '#0D5EAF' : '#FFFFFF'}"/>`;
    }
    return s;
  }

  function krTrigram(cx, cy, angle, gaps) {
    // gaps: array of 3 booleans (true = broken bar)
    let bars = '';
    [-4.2, 0, 4.2].forEach((offset, idx) => {
      if (gaps[idx]) {
        bars += `<rect x="${-7}" y="${offset - 1.15}" width="6.1" height="2.3" fill="#111827"/>`;
        bars += `<rect x="${0.9}" y="${offset - 1.15}" width="6.1" height="2.3" fill="#111827"/>`;
      } else {
        bars += `<rect x="${-7}" y="${offset - 1.15}" width="14" height="2.3" fill="#111827"/>`;
      }
    });
    return `<g transform="translate(${cx},${cy}) rotate(${angle})">${bars}</g>`;
  }

  function nzStar(cx, cy, r) {
    return `<path d="${starPath(cx, cy, r + 1.1, (r + 1.1) * 0.42, 5)}" fill="#FFFFFF"/>
            <path d="${starPath(cx, cy, r - 0.1, (r - 0.1) * 0.42, 5)}" fill="#CC142B"/>`;
  }

  const SVGS = {
    ca: () => `
      <rect width="90" height="60" fill="#FFFFFF"/>
      <rect width="22.5" height="60" fill="#D52B1E"/>
      <rect x="67.5" width="22.5" height="60" fill="#D52B1E"/>
      <path d="M45 10 L47.6 18.6 L52.5 16.5 L50.2 26.8 L56.8 23.2 L55.8 27.6 L61.5 29.8 L57.5 34.4 L58.8 38.6 L49.6 37.8 L46.2 41 L46.2 49.5 L43.8 49.5 L43.8 41 L40.4 37.8 L31.2 38.6 L32.5 34.4 L28.5 29.8 L34.2 27.6 L33.2 23.2 L39.8 26.8 L37.5 16.5 L42.4 18.6 Z" fill="#D52B1E"/>
    `,
    us: () => `
      ${usStripes()}
      <rect width="36.5" height="${(60 * 7) / 13}" fill="#3C3B6E"/>
      ${usStars()}
    `,
    mx: () => `
      <rect width="30" height="60" fill="#006847"/>
      <rect x="30" width="30" height="60" fill="#FFFFFF"/>
      <rect x="60" width="30" height="60" fill="#CE1126"/>
      <circle cx="45" cy="30" r="6.5" fill="none" stroke="#1E7D45" stroke-width="2" stroke-dasharray="18 22" stroke-dashoffset="-1"/>
      <path d="M40 31 Q45 24 50 31 Q46 34 45 36 Q44 34 40 31Z" fill="#8C5A2B"/>
      <circle cx="45" cy="27" r="2.1" fill="#6E441F"/>
      <path d="M41.5 35.5 Q45 39 48.5 35.5" stroke="#1E7D45" stroke-width="1.8" fill="none"/>
    `,
    br: () => `
      <rect width="90" height="60" fill="#009B3A"/>
      <polygon points="45,7 81,30 45,53 9,30" fill="#FEDF00"/>
      <circle cx="45" cy="30" r="13" fill="#002776"/>
      <path d="M32.4 27.5 Q45 21.5 57.6 31.8" stroke="#FFFFFF" stroke-width="2.9" fill="none"/>
    `,
    ar: () => `
      <rect width="90" height="20" fill="#74ACDF"/>
      <rect y="20" width="90" height="20" fill="#FFFFFF"/>
      <rect y="40" width="90" height="20" fill="#74ACDF"/>
      <path d="${starPath(45, 30, 8.2, 5.1, 16)}" fill="#F6B40E" stroke="#A66D00" stroke-width="0.5"/>
      <circle cx="45" cy="30" r="4.3" fill="#F6B40E" stroke="#A66D00" stroke-width="0.5"/>
    `,
    gb: () => unionJack(90, 60),
    ie: () => `
      <rect width="30" height="60" fill="#169B62"/>
      <rect x="30" width="30" height="60" fill="#FFFFFF"/>
      <rect x="60" width="30" height="60" fill="#FF883E"/>
    `,
    nl: () => `
      <rect width="90" height="20" fill="#AE1C28"/>
      <rect y="20" width="90" height="20" fill="#FFFFFF"/>
      <rect y="40" width="90" height="20" fill="#21468B"/>
    `,
    de: () => `
      <rect width="90" height="20" fill="#111827"/>
      <rect y="20" width="90" height="20" fill="#DD0000"/>
      <rect y="40" width="90" height="20" fill="#FFCE00"/>
    `,
    fr: () => `
      <rect width="30" height="60" fill="#002395"/>
      <rect x="30" width="30" height="60" fill="#FFFFFF"/>
      <rect x="60" width="30" height="60" fill="#ED2939"/>
    `,
    pt: () => `
      <rect width="36" height="60" fill="#006600"/>
      <rect x="36" width="54" height="60" fill="#FF0000"/>
      <circle cx="36" cy="30" r="9.8" fill="none" stroke="#FFCC00" stroke-width="2.2"/>
      <path d="M27 30 H45 M36 21 V39" stroke="#FFCC00" stroke-width="1.4"/>
      <path d="M31.5 25.2 H40.5 V32 C40.5 35.8 36 37.6 36 37.6 C36 37.6 31.5 35.8 31.5 32 Z" fill="#FFFFFF" stroke="#DA291C" stroke-width="2"/>
      <circle cx="36" cy="30.8" r="1.5" fill="#003399"/>
    `,
    es: () => `
      <rect width="90" height="15" fill="#AA151B"/>
      <rect y="15" width="90" height="30" fill="#F1BF00"/>
      <rect y="45" width="90" height="15" fill="#AA151B"/>
      <rect x="20" y="21" width="12" height="18" rx="3" fill="#C60B1E" stroke="#7A4F01" stroke-width="1"/>
      <rect x="20" y="21" width="6" height="9" fill="#D4AF37"/>
      <rect x="26" y="30" width="6" height="9" fill="#E695A2"/>
      <rect x="23" y="26" width="6" height="6" rx="2" fill="#0033A0"/>
      <rect x="16.5" y="22" width="2.2" height="16" fill="#B5B5B5"/>
      <rect x="33.3" y="22" width="2.2" height="16" fill="#B5B5B5"/>
      <path d="M21 21 Q26 16.5 31 21" fill="#D4AF37" stroke="#7A4F01" stroke-width="0.7"/>
    `,
    cz: () => `
      <rect width="90" height="30" fill="#FFFFFF"/>
      <rect y="30" width="90" height="30" fill="#D7141A"/>
      <polygon points="0,0 45,30 0,60" fill="#11457E"/>
    `,
    pl: () => `
      <rect width="90" height="30" fill="#FFFFFF"/>
      <rect y="30" width="90" height="30" fill="#DC143C"/>
    `,
    sk: () => `
      <rect width="90" height="20" fill="#FFFFFF"/>
      <rect y="20" width="90" height="20" fill="#0B4EA2"/>
      <rect y="40" width="90" height="20" fill="#EE1C25"/>
      <path d="M18 17 H36 V32 C36 40.5 27 45 27 45 C27 45 18 40.5 18 32 Z" fill="#EE1C25" stroke="#FFFFFF" stroke-width="2"/>
      <path d="M27 21 V37 M22.5 25 H31.5 M21.2 29.5 H32.8" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="square"/>
      <path d="M20 39 Q27 33 34 39 C31.5 42.2 27 43.8 27 43.8 C27 43.8 22.5 42.2 20 39Z" fill="#0B4EA2"/>
    `,
    gr: () => `
      ${grStripes()}
      <rect width="${(60 / 9) * 5}" height="${(60 / 9) * 5}" fill="#0D5EAF"/>
      <rect x="${(60 / 9) * 2}" y="0" width="${60 / 9}" height="${(60 / 9) * 5}" fill="#FFFFFF"/>
      <rect x="0" y="${(60 / 9) * 2}" width="${(60 / 9) * 5}" height="${60 / 9}" fill="#FFFFFF"/>
    `,
    tr: () => `
      <rect width="90" height="60" fill="#E30A17"/>
      <circle cx="36" cy="30" r="14.5" fill="#FFFFFF"/>
      <circle cx="40.2" cy="30" r="11.6" fill="#E30A17"/>
      <path d="${starPath(55.5, 30, 7.2, 2.8, 5, -18)}" fill="#FFFFFF"/>
    `,
    eg: () => `
      <rect width="90" height="20" fill="#CE1126"/>
      <rect y="20" width="90" height="20" fill="#FFFFFF"/>
      <rect y="40" width="90" height="20" fill="#111827"/>
      <path d="M39 25 H51 L48 35 L45 37 L42 35 Z" fill="#C09300"/>
      <circle cx="45" cy="24" r="2.2" fill="#C09300"/>
      <rect x="43" y="27" width="4" height="6" fill="#FFFFFF" stroke="#C09300" stroke-width="0.6"/>
    `,
    za: () => `
      <rect width="90" height="30" fill="#DE3831"/>
      <rect y="30" width="90" height="30" fill="#002395"/>
      <polygon points="0,0 44,30 0,60" fill="#FFFFFF"/>
      <rect y="21" width="90" height="18" fill="#FFFFFF"/>
      <polygon points="0,0 42,30 0,60 0,49 27,30 0,11" fill="#007A4D"/>
      <rect y="24" width="90" height="12" fill="#007A4D"/>
      <polygon points="0,7.5 32.5,30 0,52.5" fill="#FFB612"/>
      <polygon points="0,12.5 25.5,30 0,47.5" fill="#111827"/>
    `,
    ae: () => `
      <rect width="90" height="20" fill="#00732F"/>
      <rect y="20" width="90" height="20" fill="#FFFFFF"/>
      <rect y="40" width="90" height="20" fill="#111827"/>
      <rect width="23" height="60" fill="#FF0000"/>
    `,
    ru: () => `
      <rect width="90" height="20" fill="#FFFFFF"/>
      <rect y="20" width="90" height="20" fill="#0039A6"/>
      <rect y="40" width="90" height="20" fill="#D52B1E"/>
    `,
    mn: () => `
      <rect width="30" height="60" fill="#C4272F"/>
      <rect x="30" width="30" height="60" fill="#015197"/>
      <rect x="60" width="30" height="60" fill="#C4272F"/>
      <g fill="#F9CF02">
        <path d="M15 11 L17.6 15.6 L12.4 15.6 Z"/>
        <circle cx="15" cy="19" r="3"/>
        <rect x="11.5" y="23.5" width="7" height="2.2"/>
        <rect x="7.5" y="26.5" width="2.8" height="20"/>
        <rect x="19.7" y="26.5" width="2.8" height="20"/>
        <circle cx="15" cy="35" r="5" fill="none" stroke="#F9CF02" stroke-width="2"/>
        <rect x="11.5" y="42.5" width="7" height="2.2"/>
      </g>
    `,
    cn: () => `
      <rect width="90" height="60" fill="#DE2910"/>
      <path d="${starPath(15, 16, 8.8, 3.4, 5)}" fill="#FFDE00"/>
      <path d="${starPath(29, 7, 3, 1.15, 5, -67)}" fill="#FFDE00"/>
      <path d="${starPath(35, 13, 3, 1.15, 5, -44)}" fill="#FFDE00"/>
      <path d="${starPath(35, 22, 3, 1.15, 5, -20)}" fill="#FFDE00"/>
      <path d="${starPath(29, 28, 3, 1.15, 5, -6)}" fill="#FFDE00"/>
    `,
    kr: () => `
      <rect width="90" height="60" fill="#FFFFFF"/>
      <g transform="translate(45,30) rotate(-33.7)">
        <circle r="13.5" fill="#CD2E3A"/>
        <path d="M-13.5,0 A13.5,13.5 0 0,0 13.5,0 A6.75,6.75 0 0,0 0,0 A6.75,6.75 0 0,1 -13.5,0Z" fill="#0047A0"/>
        <circle cx="-6.75" cy="0" r="6.75" fill="#CD2E3A"/>
      </g>
      ${krTrigram(22, 14.5, -56.3, [false, false, false])}
      ${krTrigram(68, 45.5, -56.3, [true, true, true])}
      ${krTrigram(68, 14.5, 56.3, [true, false, true])}
      ${krTrigram(22, 45.5, 56.3, [false, true, false])}
    `,
    jp: () => `
      <rect width="90" height="60" fill="#FFFFFF"/>
      <circle cx="45" cy="30" r="16.8" fill="#BC002D"/>
    `,
    th: () => `
      <rect width="90" height="10" fill="#A51931"/>
      <rect y="10" width="90" height="10" fill="#FFFFFF"/>
      <rect y="20" width="90" height="20" fill="#2D2A4A"/>
      <rect y="40" width="90" height="10" fill="#FFFFFF"/>
      <rect y="50" width="90" height="10" fill="#A51931"/>
    `,
    ph: () => `
      <rect width="90" height="30" fill="#0038A8"/>
      <rect y="30" width="90" height="30" fill="#CE1126"/>
      <polygon points="0,0 44,30 0,60" fill="#FFFFFF"/>
      <path d="${starPath(16, 30, 9.2, 4.4, 8)}" fill="#FCD116"/>
      <circle cx="16" cy="30" r="4.5" fill="#FCD116"/>
      <path d="${starPath(6.5, 11.5, 3, 1.15, 5)}" fill="#FCD116"/>
      <path d="${starPath(6.5, 48.5, 3, 1.15, 5)}" fill="#FCD116"/>
      <path d="${starPath(35, 30, 3, 1.15, 5)}" fill="#FCD116"/>
    `,
    in: () => `
      <rect width="90" height="20" fill="#FF9933"/>
      <rect y="20" width="90" height="20" fill="#FFFFFF"/>
      <rect y="40" width="90" height="20" fill="#138808"/>
      <circle cx="45" cy="30" r="7.8" fill="none" stroke="#000080" stroke-width="1.3"/>
      <circle cx="45" cy="30" r="1.4" fill="#000080"/>
      ${Array.from({ length: 12 }, (_, i) => `<line x1="45" y1="22.4" x2="45" y2="37.6" stroke="#000080" stroke-width="0.7" transform="rotate(${i * 15} 45 30)"/>`).join('')}
    `,
    pk: () => `
      <rect width="90" height="60" fill="#01411C"/>
      <rect width="23" height="60" fill="#FFFFFF"/>
      <circle cx="56" cy="30" r="15.5" fill="#FFFFFF"/>
      <circle cx="60.5" cy="26.5" r="13.5" fill="#01411C"/>
      <path d="${starPath(65, 22, 5.6, 2.2, 5, -20)}" fill="#FFFFFF"/>
    `,
    sg: () => `
      <rect width="90" height="30" fill="#EF3340"/>
      <rect y="30" width="90" height="30" fill="#FFFFFF"/>
      <circle cx="22" cy="15" r="9.6" fill="#FFFFFF"/>
      <circle cx="25.8" cy="15" r="8.6" fill="#EF3340"/>
      ${Array.from({ length: 5 }, (_, i) => {
        const a = (-90 + i * 72) * (Math.PI / 180);
        return `<path d="${starPath(27 + Math.cos(a) * 5.6, 15 + Math.sin(a) * 5.6, 2.2, 0.85, 5)}" fill="#FFFFFF"/>`;
      }).join('')}
    `,
    id: () => `
      <rect width="90" height="30" fill="#CE1126"/>
      <rect y="30" width="90" height="30" fill="#FFFFFF"/>
    `,
    au: () => `
      <rect width="90" height="60" fill="#012169"/>
      <g>${unionJack(45, 30)}</g>
      <path d="${starPath(22.5, 45.5, 7, 3.1, 7)}" fill="#FFFFFF"/>
      <path d="${starPath(67.5, 49, 4, 1.8, 7)}" fill="#FFFFFF"/>
      <path d="${starPath(67.5, 13, 3.8, 1.7, 7)}" fill="#FFFFFF"/>
      <path d="${starPath(57, 26, 3.8, 1.7, 7)}" fill="#FFFFFF"/>
      <path d="${starPath(78, 22.5, 3.8, 1.7, 7)}" fill="#FFFFFF"/>
      <path d="${starPath(73, 33.5, 2.3, 0.95, 5)}" fill="#FFFFFF"/>
    `,
    nz: () => `
      <rect width="90" height="60" fill="#012169"/>
      <g>${unionJack(45, 30)}</g>
      ${nzStar(67.5, 13, 3.3)}
      ${nzStar(77.5, 23, 3.1)}
      ${nzStar(58, 26, 3.1)}
      ${nzStar(67.5, 48, 3.7)}
    `
  };

  VQ.components.flagSVG = function flagSVG(id, className) {
    const draw = SVGS[id];
    const body = draw ? draw() : `<rect width="90" height="60" fill="#E5E7EB"/><text x="45" y="35" text-anchor="middle" font-size="14" fill="#6B7280">${(id || '?').toUpperCase()}</text>`;
    const cls = className ? ` class="flag-svg ${className}"` : ' class="flag-svg"';
    return `<svg${cls} viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id} flag">${body}</svg>`;
  };
})(window);
