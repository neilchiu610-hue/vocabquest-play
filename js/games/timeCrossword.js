/* =========================================================
   VocabQuest Unit 03 Stage 03 — Time Crossword (纵横时刻表 · 原书 3.5)
   Exact interactive 8x8 crossword grid with picture clues!
   Words: spring (ex), Friday, decade, April, day, never
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  VQ.games.timeCrossword = function mountTimeCrossword(container, ctx) {
    const unit = VQ.data.unit03;
    const vis = VQ.components.time;
    const cw = unit.ex35;
    let activeNum = 2; // focus first non-example word
    let letters = {}; // "r,c" -> char
    let solved = new Set(); // word nums
    let hintsUsed = 0;
    let finished = false;

    function buildCellMap() {
      const map = {};
      cw.words.forEach((w) => {
        for (let i = 0; i < w.answer.length; i++) {
          const r = w.dir === 'across' ? w.row : w.row + i;
          const c = w.dir === 'across' ? w.col + i : w.col;
          const key = `${r},${c}`;
          if (!map[key]) map[key] = { r, c, words: [], nums: [] };
          map[key].words.push(w.num);
          if (i === 0) map[key].nums.push(w.num);
        }
      });
      return map;
    }

    const cellMap = buildCellMap();

    function initGrid() {
      letters = {};
      solved = new Set();
      hintsUsed = 0;
      finished = false;
      activeNum = 2;
      // Pre-fill DK example word #1: SPRING
      const ex = cw.words.find((w) => w.example);
      if (ex) {
        for (let i = 0; i < ex.answer.length; i++) {
          letters[`${ex.row},${ex.col + i}`] = ex.answer[i];
        }
        solved.add(ex.num);
      }
      render();
    }

    function wordCells(w) {
      return Array.from({ length: w.answer.length }, (_, i) => ({
        r: w.dir === 'across' ? w.row : w.row + i,
        c: w.dir === 'across' ? w.col + i : w.col,
        expected: w.answer[i]
      }));
    }

    function checkWords() {
      let newlySolved = 0;
      cw.words.forEach((w) => {
        if (solved.has(w.num)) return;
        const ok = wordCells(w).every((cell) => (letters[`${cell.r},${cell.c}`] || '').toUpperCase() === cell.expected);
        if (ok) {
          solved.add(w.num);
          newlySolved += 1;
          VQ.state.masterTime(w.itemId);
          VQ.state.addXP(12);
          VQ.state.recordAnswer(true, solved.size);
          VQ.audio.stamp();
          VQ.audio.correct(Math.min(solved.size, 6));
          VQ.audio.speak(unit.itemsById[w.itemId]?.word || w.answer, { force: true, ttsOnly: true });
        }
      });

      if (solved.size === cw.words.length && !finished) {
        finished = true;
        const stars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
        const score = Math.max(80, 180 - hintsUsed * 20);
        VQ.state.recordTimeStage('timeCrossword', stars, score);
        VQ.audio.fanfare();
        if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        render();
        return true;
      }
      if (newlySolved > 0) render();
      return false;
    }

    function revealHint() {
      const w = cw.words.find((x) => x.num === activeNum && !solved.has(x.num)) || cw.words.find((x) => !solved.has(x.num));
      if (!w) return;
      activeNum = w.num;
      const missing = wordCells(w).find((c) => (letters[`${c.r},${c.c}`] || '').toUpperCase() !== c.expected);
      if (missing) {
        letters[`${missing.r},${missing.c}`] = missing.expected;
        hintsUsed += 1;
        VQ.audio.pop();
        if (!checkWords()) render();
      }
    }

    function renderResult() {
      const stars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
      const score = Math.max(80, 180 - hintsUsed * 20);
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#e6f0ff;">关卡 03 · 纵横时刻表</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">纵横时刻表全部填通！</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">使用提示 ${hintsUsed} 次 · 6 个交叉词全部解锁</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>6/6</strong><span>完成词条</span></div>
            <div class="r-metric"><strong>${hintsUsed}</strong><span>提示次数</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再填一次</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：站台广播 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const pct = Math.round((solved.size / cw.words.length) * 100);
      const gridHTML = [];
      for (let r = 0; r < cw.rows; r++) {
        for (let c = 0; c < cw.cols; c++) {
          const key = `${r},${c}`;
          const info = cellMap[key];
          if (!info) {
            gridHTML.push(`<div class="cw-cell cw-void"></div>`);
          } else {
            const isSolvedCell = info.words.some((wn) => solved.has(wn));
            const isSel = info.words.includes(activeNum);
            const ch = letters[key] || '';
            gridHTML.push(`
              <div class="cw-cell cw-active ${isSel ? 'is-selected-word' : ''} ${isSolvedCell ? 'is-solved' : ''}">
                ${info.nums.length ? `<span class="cw-num">${info.nums[0]}</span>` : ''}
                <input class="cw-input" maxlength="1" data-r="${r}" data-c="${c}" value="${ch}" ${isSolvedCell ? 'readonly' : ''} aria-label="row ${r + 1} col ${c + 1}" />
              </div>`);
          }
        }
      }

      container.innerHTML = `
        <div class="game-shell" style="max-width:1060px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU3">← 返回</button>
              <div>
                <h2>▦ 纵横时刻表 · 3.5</h2>
                <small>1:1 还原原书 8×8 填字棋盘！点右侧线索图卡自动定位并可听读音提示</small>
              </div>
            </div>
            <div class="game-hud">
              <span class="stat-pill">🎯 ${solved.size}/${cw.words.length}</span>
              <button class="btn btn-sm btn-coral" type="button" id="btnHint">💡 提示一个字母</button>
            </div>
          </div>

          ${
            finished
              ? renderResult()
              : `
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="cw-layout">
                  <div class="cw-board" id="cwBoard">${gridHTML.join('')}</div>
                  <div class="card" style="padding:16px;">
                    <h3 style="margin:0 0 10px;font-size:17px;">🖼️ 线索图卡（点卡片听发音）</h3>
                    <div class="cw-clues">
                      ${cw.words
                        .map((w) => {
                          const isS = solved.has(w.num);
                          const isA = w.num === activeNum;
                          return `
                            <button class="cw-clue-card ${isA ? 'is-active' : ''} ${isS ? 'is-solved' : ''}" type="button" data-clue="${w.num}">
                              ${vis.render(w.itemId)}
                              <strong>${isS ? `✅ ${w.answer}` : `${w.num} ${w.dir === 'across' ? '横' : '竖'}`}</strong>
                              <small>${w.clue.replace(/^\d+ [横竖] · /, '')}</small>
                            </button>`;
                        })
                        .join('')}
                    </div>
                  </div>
                </div>
              `
          }
        </div>
      `;

      container.querySelector('#btnBackU3').addEventListener('click', () => ctx.go('timeExpress'));
      container.querySelector('#btnHint')?.addEventListener('click', revealHint);

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', initGrid);
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('stationRadio'));
        return;
      }

      container.querySelectorAll('[data-clue]').forEach((b) => {
        b.addEventListener('click', () => {
          activeNum = Number(b.dataset.clue);
          const w = cw.words.find((x) => x.num === activeNum);
          if (w) {
            VQ.audio.click();
            VQ.audio.speak(unit.itemsById[w.itemId]?.word || w.answer, { force: true, ttsOnly: true });
          }
          render();
          // Focus first editable cell in that word
          const firstEmpty = w && wordCells(w).find((c) => !letters[`${c.r},${c.c}`]);
          if (firstEmpty) {
            container.querySelector(`.cw-input[data-r="${firstEmpty.r}"][data-c="${firstEmpty.c}"]`)?.focus();
          }
        });
      });

      container.querySelectorAll('.cw-input').forEach((inp) => {
        inp.addEventListener('focus', () => {
          const info = cellMap[`${inp.dataset.r},${inp.dataset.c}`];
          if (info && !info.words.includes(activeNum)) {
            activeNum = info.words[0];
          }
        });
        inp.addEventListener('input', (e) => {
          const r = Number(e.target.dataset.r);
          const c = Number(e.target.dataset.c);
          const val = (e.target.value || '').replace(/[^a-zA-Z]/g, '').toUpperCase().slice(-1);
          e.target.value = val;
          letters[`${r},${c}`] = val;
          if (val) {
            VQ.audio.click();
            if (!checkWords()) {
              // Move cursor to next cell in active word
              const w = cw.words.find((x) => x.num === activeNum);
              if (w) {
                const list = wordCells(w);
                const pos = list.findIndex((x) => x.r === r && x.c === c);
                for (let k = pos + 1; k < list.length; k++) {
                  const nx = container.querySelector(`.cw-input[data-r="${list[k].r}"][data-c="${list[k].c}"]:not([readonly])`);
                  if (nx) { nx.focus(); break; }
                }
              }
            }
          }
        });
      });
    }

    initGrid();
    return () => VQ.audio.stopSpeak();
  };
})(window);
