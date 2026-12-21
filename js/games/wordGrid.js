/* =========================================================
   VocabQuest Stage 02 — Word Grid Radar (词海寻宝)
   Faithfully recreates DK Unit 01 Exercise 1.4 (10x11 Grid)
   + Random Grid Generator using the other 24 countries!
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  const PALETTE = ['#F59E0B', '#0E9AA7', '#E05D5D', '#7C52A5', '#2B9348', '#3B82F6', '#EC4899', '#14B8A6', '#F97316'];

  function cellsBetween(r1, c1, r2, c2) {
    const dr = r2 - r1;
    const dc = c2 - c1;
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    if (steps === 0) return [[r1, c1]];
    // Allow horizontal, vertical, or perfect 45° diagonal
    if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
    const sr = dr === 0 ? 0 : dr / Math.abs(dr);
    const sc = dc === 0 ? 0 : dc / Math.abs(dc);
    const pts = [];
    for (let i = 0; i <= steps; i++) pts.push([r1 + sr * i, c1 + sc * i]);
    return pts;
  }

  function generateRandomPuzzle() {
    const R = 10;
    const C = 11;
    const grid = Array.from({ length: R }, () => Array(C).fill(''));
    const pool = VQ.data.unit01.countries
      .map((c) => ({ id: c.id, label: c.shortName, word: c.shortName.replace(/\(.*?\)/g, '').replace(/[^A-Za-z]/g, '').toUpperCase() }))
      .filter((x) => x.word.length >= 4 && x.word.length <= 10)
      .sort(() => Math.random() - 0.5);

    const chosen = [];
    const dirs = [[0, 1], [1, 0], [1, 1]];

    for (const item of pool) {
      if (chosen.length >= 7) break;
      const w = item.word;
      let placed = false;
      for (let attempt = 0; attempt < 80; attempt++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        const sr = Math.floor(Math.random() * R);
        const sc = Math.floor(Math.random() * C);
        const er = sr + dr * (w.length - 1);
        const ec = sc + dc * (w.length - 1);
        if (er < 0 || er >= R || ec < 0 || ec >= C) continue;
        let ok = true;
        for (let k = 0; k < w.length; k++) {
          const ch = grid[sr + dr * k][sc + dc * k];
          if (ch !== '' && ch !== w[k]) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;
        for (let k = 0; k < w.length; k++) {
          grid[sr + dr * k][sc + dc * k] = w[k];
        }
        chosen.push({
          id: item.id,
          word: w,
          label: item.label,
          start: [sr, sc],
          end: [er, ec],
          color: PALETTE[chosen.length % PALETTE.length]
        });
        placed = true;
        break;
      }
      if (!placed) continue;
    }

    const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const rows = grid.map((row) =>
      row.map((ch) => ch || alpha[Math.floor(Math.random() * alpha.length)]).join('')
    );
    return { grid: rows, words: chosen };
  }

  VQ.games.wordGrid = function mountWordGrid(container, ctx) {
    const unit = VQ.data.unit01;
    let mode = 'book'; // 'book' | 'random'
    let puzzle = unit.ex14;
    let found = new Set();
    let hintsUsed = 0;
    let hintCell = null; // "r,c"
    let focusId = null;
    let startCell = null; // [r,c]
    let previewCells = [];
    let isDragging = false;
    let finished = false;
    let score = 0;
    let startTime = Date.now();

    function initPuzzle(newMode) {
      mode = newMode || mode;
      puzzle = mode === 'book' ? unit.ex14 : generateRandomPuzzle();
      found = new Set();
      hintsUsed = 0;
      hintCell = null;
      focusId = null;
      startCell = null;
      previewCells = [];
      isDragging = false;
      finished = false;
      score = 0;
      startTime = Date.now();
      render();
    }

    function cellColorMap() {
      const map = {};
      puzzle.words.forEach((w) => {
        if (!found.has(w.id)) return;
        const pts = cellsBetween(w.start[0], w.start[1], w.end[0], w.end[1]) || [];
        pts.forEach(([r, c]) => {
          const key = `${r},${c}`;
          if (!map[key]) map[key] = [];
          map[key].push(w.color);
        });
      });
      return map;
    }

    function tryMatch(pts) {
      if (!pts || pts.length < 2) return false;
      const forward = pts.map(([r, c]) => puzzle.grid[r][c]).join('');
      const backward = forward.split('').reverse().join('');
      const match = puzzle.words.find(
        (w) => !found.has(w.id) && (w.word === forward || w.word === backward)
      );
      if (match) {
        found.add(match.id);
        hintCell = null;
        focusId = match.id;
        score += 20;
        VQ.state.unlockStamp(match.id);
        VQ.state.addXP(8);
        VQ.state.recordAnswer(true, found.size);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(found.size, 5));
        VQ.audio.speak(unit.countriesById[match.id].name);

        if (found.size === puzzle.words.length) {
          finished = true;
          const stars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
          score += Math.max(0, 60 - hintsUsed * 15);
          VQ.state.recordStage('wordGrid', score, stars);
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
        render();
        return true;
      }
      return false;
    }

    function updatePreviewDOM() {
      const set = new Set(previewCells.map(([r, c]) => `${r},${c}`));
      container.querySelectorAll('.grid-cell').forEach((el) => {
        const key = `${el.dataset.r},${el.dataset.c}`;
        el.classList.toggle('is-selected', set.has(key));
      });
    }

    function triggerHint() {
      const target =
        puzzle.words.find((w) => w.id === focusId && !found.has(w.id)) ||
        puzzle.words.find((w) => !found.has(w.id));
      if (!target) return;
      hintsUsed += 1;
      focusId = target.id;
      hintCell = `${target.start[0]},${target.start[1]}`;
      VQ.audio.pop();
      VQ.audio.speak(unit.countriesById[target.id].name);
      render();
    }

    function getCellFromPoint(clientX, clientY) {
      const el = document.elementFromPoint(clientX, clientY);
      const cell = el && el.closest && el.closest('.grid-cell');
      if (!cell) return null;
      return [Number(cell.dataset.r), Number(cell.dataset.c)];
    }

    function renderResultBanner() {
      const secs = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const stars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
      return `
        <div class="result-card">
          <div class="pill-tag">关卡 02 · 词海寻宝</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">火眼金睛！全部国名已圈出！</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">用时 ${secs} 秒 · 使用提示 ${hintsUsed} 次</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${found.size}/${puzzle.words.length}</strong><span>已寻国名</span></div>
            <div class="r-metric"><strong>${secs}s</strong><span>通关用时</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplayGrid">🔄 重玩本图</button>
            <button class="btn btn-teal" type="button" id="btnRandomGrid">🎲 生成新词海</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：听力电台 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const rows = puzzle.grid.length;
      VQ.audio.prime(puzzle.words.map(w => unit.countriesById[w.id].name), Math.min(found.size+1,5));
      const cols = puzzle.grid[0].length;
      const colors = cellColorMap();

      container.innerHTML = `
        <div class="game-shell" style="max-width:1060px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHub">← 返回</button>
              <div>
                <h2>🔎 词海寻宝 · 1.4</h2>
                <small>拖拽划线（或先点首字母、再点尾字母）找出右侧国旗对应的英文国名！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 1.4</button>
                <button type="button" data-mode="random" class="${mode === 'random' ? 'is-active' : ''}">随机新题</button>
              </div>
              <span class="stat-pill">🎯 ${found.size}/${puzzle.words.length}</span>
              <button class="btn btn-sm btn-coral" type="button" id="btnHint">💡 雷达提示</button>
            </div>
          </div>

          ${
            finished
              ? renderResultBanner()
              : `
                <div class="grid-layout">
                  <div class="word-grid-card">
                    <div class="letter-grid" id="letterGrid" style="grid-template-columns: repeat(${cols}, 1fr);">
                      ${puzzle.grid
                        .map((row, r) =>
                          row
                            .split('')
                            .map((ch, c) => {
                              const key = `${r},${c}`;
                              const colsArr = colors[key];
                              const bgStyle = colsArr
                                ? colsArr.length > 1
                                  ? `background:linear-gradient(135deg, ${colsArr[0]}55 50%, ${colsArr[1]}55 50%);`
                                  : `background:${colsArr[0]}44;box-shadow:inset 0 0 0 2px ${colsArr[0]};`
                                : '';
                              const cls = `grid-cell ${colsArr ? 'is-found' : ''} ${hintCell === key ? 'is-hint' : ''}`;
                              return `<div class="${cls}" style="${bgStyle}" data-r="${r}" data-c="${c}">${ch}</div>`;
                            })
                            .join('')
                        )
                        .join('')}
                    </div>
                  </div>

                  <div class="target-flags-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <h3 style="margin:0;font-size:17px;">🚩 目标国旗清单</h3>
                      <span class="pill-tag">${mode === 'book' ? '1:1 还原原书' : '随机矩阵'}</span>
                    </div>
                    <p style="margin:6px 0 0;font-size:12.5px;color:#51606d;font-weight:700;">点击任意国旗可听读音提示，猜出国名再在左侧圈词！</p>
                    <div class="target-flag-list">
                      ${puzzle.words
                        .map((w) => {
                          const isFound = found.has(w.id);
                          const c = unit.countriesById[w.id];
                          return `
                            <button class="target-flag-item ${isFound ? 'is-found' : ''} ${focusId === w.id ? 'is-focus' : ''}" type="button" data-flag="${w.id}">
                              ${VQ.components.flagSVG(w.id)}
                              <div class="t-label">
                                ${isFound ? `✅ ${c.shortName}` : w.example ? '例：MEXICO' : '???'}
                              </div>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>
                    <div class="tip-box" style="margin-top:14px;">
                      <strong>操作小技巧：</strong>支持横向、纵向${mode === 'random' ? '与斜向' : ''}！鼠标或手指按住拖动即可像荧光笔一样圈词；也可以<strong>先点开头字母，再点结尾字母</strong>。
                      ${mode === 'book' ? '<br><span>彩蛋：原书矩阵中 <b>INDONESIA</b> 与 <b>SOUTH KOREA</b> 共用了右下角最后一个字母 <b>A</b>！</span>' : ''}
                    </div>
                  </div>
                </div>
              `
          }
        </div>
      `;

      container.querySelector('#btnBackHub').addEventListener('click', () => ctx.go('hub'));
      container.querySelector('#btnHint')?.addEventListener('click', triggerHint);
      container.querySelectorAll('[data-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          initPuzzle(b.dataset.mode);
        });
      });

      if (finished) {
        container.querySelector('#btnReplayGrid').addEventListener('click', () => initPuzzle(mode));
        container.querySelector('#btnRandomGrid').addEventListener('click', () => initPuzzle('random'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('radioDispatch'));
        return;
      }

      container.querySelectorAll('[data-flag]').forEach((b) => {
        b.addEventListener('click', () => {
          focusId = b.dataset.flag;
          const c = unit.countriesById[focusId];
          VQ.audio.click();
          VQ.audio.speak(c.name, { force: true });
          container.querySelectorAll('[data-flag]').forEach((x) => x.classList.toggle('is-focus', x.dataset.flag === focusId));
        });
      });

      const gridEl = container.querySelector('#letterGrid');
      let tapAnchor = null;

      gridEl.addEventListener('pointerdown', (e) => {
        const pt = getCellFromPoint(e.clientX, e.clientY);
        if (!pt) return;
        e.preventDefault();
        VQ.audio.click();

        // Support click-start then click-end OR press-drag-release
        if (tapAnchor && (tapAnchor[0] !== pt[0] || tapAnchor[1] !== pt[1])) {
          const line = cellsBetween(tapAnchor[0], tapAnchor[1], pt[0], pt[1]);
          if (line && tryMatch(line)) {
            tapAnchor = null;
            return;
          }
        }

        isDragging = true;
        startCell = pt;
        tapAnchor = pt;
        previewCells = [pt];
        updatePreviewDOM();
        try { gridEl.setPointerCapture(e.pointerId); } catch (_) {}
      });

      gridEl.addEventListener('pointermove', (e) => {
        if (!isDragging || !startCell) return;
        const pt = getCellFromPoint(e.clientX, e.clientY);
        if (!pt) return;
        const line = cellsBetween(startCell[0], startCell[1], pt[0], pt[1]);
        if (line) {
          previewCells = line;
          updatePreviewDOM();
        }
      });

      gridEl.addEventListener('pointerup', () => {
        if (!isDragging) return;
        isDragging = false;
        if (previewCells.length >= 2) {
          const matched = tryMatch(previewCells);
          if (matched) {
            tapAnchor = null;
          } else {
            VQ.audio.wrong();
            tapAnchor = null;
          }
          previewCells = [];
          updatePreviewDOM();
        }
      });

      void rows;
    }

    initPuzzle('book');
    return () => VQ.audio.stopSpeak();
  };
})(window);
