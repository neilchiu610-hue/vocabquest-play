/* =========================================================
   VocabQuest Unit 02 Stage 01 — Bid Match (举牌连线 · 原书 2.5)
   Exact DK 2.5 match exercise + Random All-Types Challenge mode
   Draws live SVG curved connector lines between paired lots!
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const LINE_COLORS = ['#0E9AA7', '#F38B1C', '#229954', '#7C52A5', '#E05252', '#2563EB', '#D97706', '#059669', '#DB2777'];

  VQ.games.bidMatch = function mountBidMatch(container, ctx) {
    const unit = VQ.data.unit02;
    let mode = 'book'; // 'book' (exact 2.5) | 'random'
    let leftList = [];
    let rightList = [];
    let matched = new Set(); // values
    let colorMap = {};
    let selectedLeft = null;
    let score = 0;
    let combo = 0;
    let mistakes = 0;
    let missedSet = new Set();
    let feedback = null;
    let finished = false;
    let startTime = Date.now();
    let destroyed = false;

    function buildRound(newMode) {
      mode = newMode || mode;
      matched = new Set();
      colorMap = {};
      missedSet = new Set();
      selectedLeft = null;
      score = 0;
      combo = 0;
      mistakes = 0;
      feedback = null;
      finished = false;
      startTime = Date.now();

      if (mode === 'book') {
        const items = unit.ex25.map((x) => ({ ...unit.cards[x.value], example: !!x.example }));
        // Pre-match DK example (10 -> ten) so players immediately see the mechanic!
        leftList = items;
        rightList = shuffle(items);
        matched.add('10');
        colorMap['10'] = '#229954';
      } else {
        const picks = shuffle([
          ...shuffle(unit.cardsList.filter((c) => c.group === 'cardinal')).slice(0, 2),
          ...shuffle(unit.cardsList.filter((c) => c.group === 'ordinal')).slice(0, 2),
          ...shuffle(unit.cardsList.filter((c) => c.group === 'large' && c.words.length <= 28)).slice(0, 1),
          ...shuffle(unit.cardsList.filter((c) => c.group === 'fraction' || c.group === 'percent')).slice(0, 2)
        ]);
        leftList = picks;
        rightList = shuffle(picks);
      }
      VQ.audio.prime(leftList.map((c) => c.words));
      render();
    }

    function drawLines() {
      const board = container.querySelector('#bidBoard');
      const svg = container.querySelector('#bidLines');
      if (!board || !svg) return;
      const br = board.getBoundingClientRect();
      if (!br.width || !br.height) return;
      svg.setAttribute('width', br.width);
      svg.setAttribute('height', br.height);
      svg.setAttribute('viewBox', `0 0 ${br.width} ${br.height}`);
      const leftEls = Array.from(board.querySelectorAll('[data-left]'));
      const rightEls = Array.from(board.querySelectorAll('[data-right]'));
      let paths = '';
      matched.forEach((val) => {
        const lEl = leftEls.find((el) => el.dataset.left === val);
        const rEl = rightEls.find((el) => el.dataset.right === val);
        if (!lEl || !rEl) return;
        const lr = lEl.getBoundingClientRect();
        const rr = rEl.getBoundingClientRect();
        const x1 = lr.right - br.left;
        const y1 = lr.top + lr.height / 2 - br.top;
        const x2 = rr.left - br.left;
        const y2 = rr.top + rr.height / 2 - br.top;
        const cx = (x1 + x2) / 2;
        const col = colorMap[val] || '#0E9AA7';
        paths += `<path d="M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2}" fill="none" stroke="${col}" stroke-width="4.5" stroke-linecap="round" opacity="0.9"/>`;
        paths += `<circle cx="${x1}" cy="${y1}" r="5.5" fill="${col}" stroke="#1F2A33" stroke-width="1.8"/>`;
        paths += `<circle cx="${x2}" cy="${y2}" r="5.5" fill="${col}" stroke="#1F2A33" stroke-width="1.8"/>`;
      });
      svg.innerHTML = paths;
    }

    function onPair(val) {
      if (matched.has(val)) return;
      if (!selectedLeft) {
        VQ.audio.click();
        feedback = { ok: false, msg: '先点击左侧数字拍牌，再点右侧英文读法！' };
        render();
        return;
      }
      const c = unit.cards[selectedLeft];
      if (selectedLeft === val) {
        matched.add(val);
        colorMap[val] = LINE_COLORS[matched.size % LINE_COLORS.length];
        selectedLeft = null;
        combo += 1;
        const pts = (missedSet.has(val) ? 10 : 20) * Math.min(combo, 3);
        score += pts;
        VQ.state.masterNumber(val);
        VQ.state.addXP(6);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(combo, 6));
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: true, msg: `成交！${c.value} = ${c.words} (+${pts} 分)` };

        if (matched.size === leftList.length) {
          finished = true;
          const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
          VQ.state.recordNumberStage('bidMatch', stars, score);
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
      } else {
        combo = 0;
        mistakes += 1;
        missedSet.add(selectedLeft);
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `num_match_${c.value}`,
          kind: '数字连线',
          prompt: `数字读法：${c.value}`,
          answer: c.words,
          zh: unit.groups.find((g) => g.id === c.group)?.short || '',
          numValue: c.value
        });
        VQ.audio.wrong();
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: false, msg: `配错啦！${c.value} 读作「${c.words}」，再找一次！` };
      }
      render();
    }

    function renderResult() {
      const secs = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#dcf4f6;">关卡 01 · 举牌连线</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '手速惊人！零失误全成交！' : '全部拍品已成功配对！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">用时 ${secs} 秒 · 失误 ${mistakes} 次</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${leftList.length}/${leftList.length}</strong><span>连线拍品</span></div>
            <div class="r-metric"><strong>${secs}s</strong><span>用时</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再玩一局</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '🎲 随机混合挑战' : '📘 回到原书 2.5'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：标签纠错 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const pct = Math.round((matched.size / Math.max(1, leftList.length)) * 100);
      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU2">← 返回</button>
              <div>
                <h2>⇄ 举牌连线 · 2.5</h2>
                <small>先点左侧数字拍牌，再点右侧英文读法，连出彩色成交线！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 2.5</button>
                <button type="button" data-mode="random" class="${mode === 'random' ? 'is-active' : ''}">混合挑战</button>
              </div>
              <span class="stat-pill ${combo >= 2 ? 'combo-hot' : ''}">🔥 ×${combo}</span>
              <span class="stat-pill">⭐ ${score}</span>
            </div>
          </div>

          ${
            finished
              ? renderResult()
              : `
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="card" style="padding:20px;">
                  <div class="bid-board" id="bidBoard">
                    <svg class="bid-lines" id="bidLines" aria-hidden="true"></svg>
                    <div class="bid-col">
                      ${leftList
                        .map((c) => {
                          const isM = matched.has(c.value);
                          const isSel = selectedLeft === c.value;
                          const col = colorMap[c.value] || '';
                          return `
                            <button class="bid-tile bid-left ${isM ? 'is-matched' : ''} ${isSel ? 'is-selected' : ''}"
                              style="${isM ? `border-color:${col};background:${col}1f;` : ''}"
                              type="button" data-left="${c.value}" ${isM ? 'disabled' : ''}>
                              <span>${c.value}</span>
                              ${c.example ? `<em class="bid-ex">例</em>` : ''}
                            </button>`;
                        })
                        .join('')}
                    </div>
                    <div class="bid-col">
                      ${rightList
                        .map((c) => {
                          const isM = matched.has(c.value);
                          const col = colorMap[c.value] || '';
                          return `
                            <button class="bid-tile bid-right ${isM ? 'is-matched' : ''}"
                              style="${isM ? `border-color:${col};background:${col}1f;` : ''}"
                              type="button" data-right="${c.value}" ${isM ? 'disabled' : ''}>
                              <span>${isM ? `✓ ${c.words}` : c.words}</span>
                            </button>`;
                        })
                        .join('')}
                    </div>
                  </div>
                  ${
                    feedback
                      ? `<div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:16px;">${feedback.ok ? '✅' : '❌'} ${feedback.msg}</div>`
                      : `<div class="tip-box" style="margin:14px auto 0;max-width:560px;text-align:center;">已完成 <b>${matched.size}/${leftList.length}</b> · 点击数字牌即可连线并听发音！</div>`
                  }
                </div>
              `
          }
        </div>
      `;

      container.querySelector('#btnBackU2').addEventListener('click', () => ctx.go('numbers'));
      container.querySelectorAll('[data-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          buildRound(b.dataset.mode);
        });
      });

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => buildRound(mode));
        container.querySelector('#btnSwitchMode').addEventListener('click', () => buildRound(mode === 'book' ? 'random' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('spellDoctor'));
        return;
      }

      container.querySelectorAll('[data-left]').forEach((b) => {
        b.addEventListener('click', () => {
          selectedLeft = b.dataset.left;
          VQ.audio.click();
          render();
        });
      });
      container.querySelectorAll('[data-right]').forEach((b) => {
        b.addEventListener('click', () => onPair(b.dataset.right));
      });

      drawLines();
      requestAnimationFrame(() => {
        if (!destroyed) drawLines();
      });
    }

    const onResize = () => drawLines();
    root.addEventListener('resize', onResize);
    buildRound('book');

    return () => {
      destroyed = true;
      VQ.audio.stopSpeak();
      root.removeEventListener('resize', onResize);
    };
  };
})(window);
