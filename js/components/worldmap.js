/* =========================================================
   VocabQuest Component — Interactive Stylized SVG World Map
   Uses real simplified lat/lng outlines + smooth region zoom
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.components = VQ.components || {};

  // Equirectangular projection into a 1000x520 SVG canvas
  // Lon: [-168, 190], Lat: [80, -58]
  function proj(lon, lat) {
    const x = ((lon + 168) / 358) * 1000;
    const y = ((80 - lat) / 138) * 520;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  }

  function poly(coords) {
    return coords.map((p) => proj(p[0], p[1]).join(',')).join(' ');
  }

  // Simplified realistic world continent polygons [lon, lat]
  const LANDMASSES = [
    // North America + Central America
    [
      [-164, 65], [-152, 70], [-132, 70], [-115, 70], [-95, 72], [-78, 70],
      [-74, 62], [-64, 60], [-56, 52], [-66, 44], [-71, 41], [-76, 35],
      [-80, 26], [-83, 29], [-92, 29], [-97, 25], [-96, 19], [-88, 21],
      [-84, 15], [-81, 8], [-78, 9], [-84, 10], [-92, 15], [-104, 19],
      [-110, 24], [-114, 30], [-117, 33], [-123, 38], [-125, 48], [-135, 56],
      [-148, 60], [-162, 57], [-166, 61]
    ],
    // Greenland
    [
      [-55, 62], [-44, 60], [-28, 68], [-20, 76], [-35, 81], [-56, 78], [-64, 71], [-58, 66]
    ],
    // Cuba / Caribbean hint
    [[-85, 22], [-76, 20], [-74, 21], [-82, 23]],
    // South America
    [
      [-78, 9], [-72, 11], [-62, 10], [-50, 1], [-36, -6], [-38, -14],
      [-43, -23], [-52, -32], [-60, -39], [-66, -48], [-70, -55], [-74, -50],
      [-73, -38], [-71, -24], [-78, -14], [-81, -5], [-79, 2]
    ],
    // Iceland
    [[-24, 65], [-14, 66], [-14, 63.5], [-23, 64]],
    // UK (Great Britain)
    [[-5.5, 50.2], [1.4, 51.3], [1.2, 53.5], [-1.5, 56], [-3.2, 58.6], [-5.2, 57.5], [-4.5, 53.5], [-5, 51.5]],
    // Ireland
    [[-10.2, 51.8], [-6, 52.3], [-5.7, 55.2], [-8.5, 55], [-10, 53.5]],
    // Eurasia (main)
    [
      [-9, 37], [-9.2, 43], [-2, 43.5], [-4.5, 48], [2, 51], [8.5, 54],
      [9, 57.5], [14, 54.5], [20, 55], [25, 59], [30, 60], [22, 61],
      [21, 65], [26, 66], [30, 69], [42, 68], [58, 70], [72, 72],
      [100, 74], [126, 72], [150, 70], [174, 67], [172, 62], [160, 57],
      [158, 52], [142, 53], [136, 46], [129, 41], [129, 35], [125, 35],
      [126, 39], [121, 40], [118, 38], [122, 36], [122, 30], [120, 24],
      [114, 22], [108, 20], [109, 13], [105, 9], [101, 13], [100, 6],
      [103.8, 1.3], [101.2, 3], [98, 11], [95, 16], [90, 22], [85, 19],
      [80, 12], [77, 8], [73, 16], [70, 22], [64, 25], [58, 25],
      [54, 26.5], [50, 29], [44, 29], [40, 21], [43, 13], [52, 16],
      [59, 22], [55, 25.5], [48, 30], [36, 32], [36, 36.5], [27, 36.8],
      [26, 40], [23.5, 38], [20, 40], [14, 45.5], [17, 40.5], [13, 39],
      [9.5, 44], [5, 43.3], [3, 42], [0, 38.5], [-5.5, 36]
    ],
    // Scandinavia
    [[5, 59], [11, 59], [18, 60], [20, 64], [25, 66], [30, 69], [21, 70], [13, 68], [6, 62]],
    // Africa
    [
      [-17, 15], [-16, 21], [-10, 31], [-5, 35.5], [5, 36.8], [11, 36],
      [12, 33], [20, 32], [25, 31.5], [32.5, 31.5], [34, 28], [41, 16],
      [43, 12], [51, 11], [44, 2], [40, -10], [35, -20], [32, -28],
      [24, -34], [18, -34], [14, -22], [12, -10], [9, 2], [1, 6],
      [-7, 5], [-14, 10]
    ],
    // Madagascar
    [[44, -25], [49, -13], [50, -16], [47, -25]],
    // Sri Lanka
    [[79.8, 9.5], [81.6, 8], [80.8, 6], [79.8, 7]],
    // Japan
    [[130.5, 31.5], [133, 34], [137, 35], [140.5, 36], [141.5, 40], [145, 44], [141, 45], [139, 39], [135, 36], [130.5, 33]],
    // Taiwan
    [[120.2, 22.5], [121.8, 25], [121.3, 25.2], [120, 23]],
    // Philippines
    [[120, 18], [122.5, 17], [124.5, 12], [126, 7], [123, 6.5], [121, 12]],
    // Indonesia (Sumatra + Java + Borneo + Sulawesi + Papua)
    [[96, 5], [104, -5], [106, -6], [98, 2]],
    [[105.5, -6.5], [114.5, -8.3], [114.5, -7.4], [106, -5.8]],
    [[109, 2], [117, 6], [118.5, 0], [114, -3.5], [110, -2]],
    [[119, -4], [124, 1], [121, -2], [122, -5]],
    [[132, -2], [141, -3], [145, -7], [139, -8], [133, -5]],
    // Australia
    [
      [114, -22], [122, -17], [131, -12], [136, -12], [141, -17],
      [142.5, -11], [146, -18], [153, -27], [150, -37], [140, -38],
      [130, -32], [115, -34], [113, -26]
    ],
    // Tasmania
    [[144.8, -40.8], [148.2, -41], [147.2, -43.4], [145.3, -42.2]],
    // New Zealand (North + South)
    [[173.2, -35], [178, -38], [175, -41.4], [174, -39]],
    [[172, -41], [173.8, -42.2], [169, -46.2], [167, -45]]
  ];

  // Visual nudge offsets in SVG units so tight European flags stay comfortably clickable
  const PIN_OFFSETS = {
    gb: [-14, -14],
    ie: [-24, 2],
    nl: [-4, -15],
    de: [2, 1],
    fr: [-9, 10],
    pt: [-15, 4],
    es: [-2, 11],
    cz: [10, -8],
    pl: [18, -11],
    sk: [19, 2],
    gr: [7, 15],
    tr: [24, 8],
    sg: [-4, 14],
    id: [10, 14],
    ph: [15, -4],
    kr: [-4, -10],
    jp: [17, -6],
    nz: [0, 0]
  };

  // Dedicated spread-out offsets for Europe zoom view so all 12 flags & labels have zero overlap
  const EUROPE_ZOOM_OFFSETS = {
    ie: [-18, -2],
    gb: [-4, -16],
    nl: [-2, -24],
    de: [1, -4],
    fr: [-14, 12],
    pt: [-16, 4],
    es: [2, 12],
    cz: [16, -7],
    pl: [22, -22],
    sk: [34, 8],
    gr: [0, 12],
    tr: [10, 4]
  };

  function viewBoxForRegion(regionId) {
    const regions = VQ.data.unit01.regions;
    const reg = regions.find((r) => r.id === regionId) || regions[0];
    const [x1, y1] = proj(reg.bounds.minLon, reg.bounds.maxLat);
    const [x2, y2] = proj(reg.bounds.maxLon, reg.bounds.minLat);
    const w = Math.max(80, x2 - x1);
    const h = Math.max(60, y2 - y1);
    return `${x1.toFixed(1)} ${y1.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  }

  VQ.components.renderWorldMap = function renderWorldMap(container, opts) {
    const o = opts || {};
    const region = o.region || 'all';
    const activeId = o.activeId || null;
    const stamped = o.stamped || {};
    const visited = o.visited || {};
    const highlightIds = o.highlightIds || null;
    const showFlags = o.showFlags !== false;
    const compact = !!o.compact;
    const countries = VQ.data.unit01.countries;

    const vb = viewBoxForRegion(region);
    const isZoomed = region !== 'all';
    const pinScale = isZoomed ? (region === 'europe' ? 0.5 : 0.78) : 1;

    // Subtle lat/lng graticule lines
    let grid = '';
    for (let lon = -150; lon <= 180; lon += 30) {
      const [x] = proj(lon, 0);
      grid += `<line x1="${x}" y1="0" x2="${x}" y2="520" stroke="#B7DCE0" stroke-width="0.6" stroke-dasharray="3 4"/>`;
    }
    for (let lat = -40; lat <= 70; lat += 20) {
      const [, y] = proj(0, lat);
      grid += `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="#B7DCE0" stroke-width="0.6" stroke-dasharray="3 4"/>`;
    }

    const landSVG = LANDMASSES.map(
      (pts) => `<polygon points="${poly(pts)}" fill="#A8D39A" stroke="#76A868" stroke-width="${isZoomed ? 0.8 : 1.1}" stroke-linejoin="round"/>`
    ).join('');

    const pinsSVG = countries
      .filter((c) => !highlightIds || highlightIds.includes(c.id))
      .map((c) => {
        const [rx, ry] = proj(c.lng, c.lat);
        const off = isZoomed && region === 'europe' ? (EUROPE_ZOOM_OFFSETS[c.id] || [0, 0]) : (PIN_OFFSETS[c.id] || [0, 0]);
        const fx = rx + off[0] * (isZoomed && region !== 'europe' ? 0.45 : 1);
        const fy = ry + off[1] * (isZoomed && region !== 'europe' ? 0.45 : 1);
        const isActive = c.id === activeId;
        const isStamped = !!stamped[c.id];
        const isVisited = !!visited[c.id];
        const fw = (compact ? 18 : 24) * pinScale;
        const fh = fw * (2 / 3);
        const strokeCol = isActive ? '#F38B1C' : isStamped ? '#16A34A' : '#1F2A33';
        const sw = (isActive ? 2.4 : 1.2) * pinScale;

        const connector =
          Math.abs(fx - rx) > 1 || Math.abs(fy - ry) > 1
            ? `<line x1="${rx}" y1="${ry}" x2="${fx}" y2="${fy}" stroke="#2F6F69" stroke-width="${0.9 * pinScale}" stroke-dasharray="${isZoomed ? '1.5 1.5' : '2 2'}"/>`
            : '';

        if (!showFlags) {
          return `
            <g class="map-pin ${isActive ? 'is-active' : ''}" data-country="${c.id}">
              <circle cx="${rx}" cy="${ry}" r="${(isActive ? 6 : 4) * pinScale}" fill="${isActive ? '#F38B1C' : '#E05D5D'}" stroke="#FFFFFF" stroke-width="${1.2 * pinScale}"/>
            </g>`;
        }

        const badge = isStamped
          ? `<circle cx="${fx + fw / 2}" cy="${fy - fh / 2}" r="${4.2 * pinScale}" fill="#16A34A" stroke="#FFFFFF" stroke-width="${1 * pinScale}"/>
             <text x="${fx + fw / 2}" y="${fy - fh / 2 + 1.5 * pinScale}" text-anchor="middle" font-size="${5.2 * pinScale}" fill="#FFFFFF" font-weight="800">✓</text>`
          : isVisited
          ? `<circle cx="${fx + fw / 2}" cy="${fy - fh / 2}" r="${3.2 * pinScale}" fill="#F38B1C" stroke="#FFFFFF" stroke-width="${0.8 * pinScale}"/>`
          : '';

        const shortLabel = c.shortName
          .replace('United Kingdom (UK)', 'UK')
          .replace('United States (US)', 'US')
          .replace('Republic of Ireland (ROI)', 'Ireland')
          .replace('Czech Republic', 'Czechia');

        const label =
          isZoomed || isActive
            ? `<text x="${fx}" y="${fy + fh / 2 + 8.5 * pinScale}" text-anchor="middle" font-size="${7.1 * pinScale}" font-weight="800" fill="#1F2A33" stroke="#FFFDF6" stroke-width="${2.6 * pinScale}" paint-order="stroke">${shortLabel}</text>`
            : '';

        return `
          <g class="map-pin ${isActive ? 'is-active' : ''} ${isStamped ? 'is-stamped' : ''}" data-country="${c.id}" tabindex="0" role="button" aria-label="${c.name} ${c.zh}">
            ${connector}
            <circle cx="${rx}" cy="${ry}" r="${2.7 * pinScale}" fill="${isActive ? '#F38B1C' : '#1F2A33'}" stroke="#FFFDF6" stroke-width="${0.9 * pinScale}"/>
            <g transform="translate(${(fx - fw / 2).toFixed(1)}, ${(fy - fh / 2).toFixed(1)})">
              <rect x="-1.5" y="-1.5" width="${fw + 3}" height="${fh + 3}" rx="${2.4 * pinScale}" fill="#FFFFFF" stroke="${strokeCol}" stroke-width="${sw}"/>
              <svg width="${fw}" height="${fh}" viewBox="0 0 90 60" preserveAspectRatio="xMidYMid slice">
                ${VQ.components.flagSVG(c.id).replace(/^<svg[^>]*>|<\/svg>$/g, '')}
              </svg>
            </g>
            ${badge}
            ${label}
          </g>
        `;
      })
      .join('');

    container.innerHTML = `
      <svg class="world-map-svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#D4EFF2"/>
            <stop offset="100%" stop-color="#C1E5EA"/>
          </linearGradient>
        </defs>
        <rect x="-20" y="-20" width="1040" height="560" fill="url(#oceanGrad)"/>
        ${grid}
        ${landSVG}
        ${pinsSVG}
      </svg>
    `;

    if (typeof o.onSelect === 'function') {
      container.querySelectorAll('.map-pin').forEach((el) => {
        el.addEventListener('click', () => o.onSelect(el.dataset.country));
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            o.onSelect(el.dataset.country);
          }
        });
      });
    }
  };
})(window);
