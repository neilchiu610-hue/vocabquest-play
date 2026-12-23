/* =========================================================
   VocabQuest Unit 03 Stage 05 — Word Chain Cutter Boss (词链切割 · 原书 3.7)
   Click between letters to slice out all 9 time words/expressions!
   Exact DK chain: millenniumweeklyseptemberafternoonhourlysometimeseverydayusuallytwiceaweek
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  const PALETTE = ['#FDE68A', '#A7F3D0', '#BFDBFE', '#FBCFE8', '#DDD6FE', '#FED7AA', '#99F6E4', '#FECACA', '#D9F99D'];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  VQ.games.wordChain = function mountWordChain(container, ctx) {
    const unit = VQ.data.unit03;
    let mode = 'book'; // 'book' (3.7 exact) | 'random'
    let words = [];
    let chain = '';
    let validCuts = new Set(); // index after which a word ends (1..len-1)
    let lockedCuts = new Set(); // correct cuts found!
    let wrongAttempts = 0;
    let hintsUsed = 0;
    let feedback = null;
    let finished = false;
    let score = 0;

    function computeRanges() {
      const ranges = [];
      let pos = 0;
      words.forEach((w, i) => {
        ranges.push({ start: pos, end: pos + w.word.length, word: w.word, display: w.display, idx: i, example: !!w.example });
        pos += w.word.length;
      });
      return ranges;
    }

    function isWordUnlocked(range) {
      const leftOk = range.start === 0 || lockedCuts.has(range.start);
      const rightOk = range.end === chain.length || lockedCuts.has(range.end);
      return leftOk && rightOk;
    }

    function startRound(newMode) {
      mode = newMode || mode;
      words = mode === 'book' ? unit.ex37.words.slice() : shuffle(unit.extraChainWords).slice(0, 7);
      chain = words.map((w) => w.word).join('');
      validCuts = new Set();
      lockedCuts = new Set();
      let pos = 0;
      for (let i = 0; i < words.length - 1; i++) {
        pos += words[i].word.length;
        validCuts.add(pos);
      }
      // Pre-slice the DK 3.7 example word: millennium|weekly...
      if (mode === 'book') lockedCuts.add(words[0].word.length);
      wrongAttempts = 0;
      hintsUsed = 0;
      score = 0;
      feedback = null;
      finished = false;
      render();
    }

    function handleCut(pos) {
      if (finished || lockedCuts.has(pos)) return;
      if (validCuts.has(pos)) {
        lockedCuts.add(pos);
        score += 25;
        VQ.audio.stamp();
        const ranges = computeRanges();
        const unlocked = ranges.filter(isWordUnlocked);
        const justFound = unlocked.find((r) => r.end === pos || r.start === pos);
        if (justFound) {
          VQ.state.masterTime(justFound.display.toLowerCase());
          VQ.state.addXP(10);
          VQ.audio.correct(Math.min(unlocked.length, 6));
          VQ.audio.speak(justFound.display, { force: true, ttsOnly: true });
          feedback = { ok: true, msg: `✂️ 切得太准啦！切出「${justFound.display}」(+25 分)` };
        }
        if (lockedCuts.size === validCuts.size) {
          finished = true;
          const stars = wrongAttempts <= 1 && hintsUsed === 0 ? 3 : wrongAttempts <= 4 ? 2 : 1;
          VQ.state.recordTimeStage('wordChain', stars, score);
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
      } else {
        wrongAttempts += 1;
        VQ.audio.wrong();
        feedback = { ok: false, msg: `这里不能切哦！它会把单词拦腰截断，再找单词边界！` };
      }
      render();
    }

    function hintCut() {
      const nextPos = Array.from(validCuts).find((p) => !lockedCuts.has(p));
      if (!nextPos) return;
      hintsUsed += 1;
      handleCut(nextPos);
    }

    function renderResult() {
      const stars = wrongAttempts <= 1 && hintsUsed === 0 ? 3 : wrongAttempts <= 4 ? 2 : 1;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#ffe08a;">👑 终极关卡 · 词链切割</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">🎉 恭喜拿到第三章「特快金票」！</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">你已完成 DK Unit 03「Time expressions」全套 3.3–3.7 互动挑战！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${words.length}/${words.length}</strong><span>切出词条</span></div>
            <div class="r-metric"><strong>${wrongAttempts}</strong><span>误切次数</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再切一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '🎲 生成新词链' : '📘 回到原书 3.7'}</button>
            <button class="btn btn-primary" type="button" id="btnBackU3End">🚂 返回列车主页</button>
          </div>
        </div>
      `;
    }

    function render() {
      const ranges = computeRanges();
      const foundRanges = ranges.filter(isWordUnlocked);
      const pct = Math.round((lockedCuts.size / Math.max(1, validCuts.size)) * 100);

      // Build character colors for unlocked words
      const charBg = {};
      foundRanges.forEach((r) => {
        for (let i = r.start; i < r.end; i++) charBg[i] = PALETTE[r.idx % PALETTE.length];
      });

      const tokens = [];
      for (let i = 0; i < chain.length; i++) {
        const bg = charBg[i];
        tokens.push(`<span class="chain-ch ${bg ? 'is-found' : ''}" style="${bg ? `background:${bg};` : ''}">${chain[i]}</span>`);
        if (i < chain.length - 1) {
          const cutPos = i + 1;
          const isCut = lockedCuts.has(cutPos);
          tokens.push(`<button class="chain-cut ${isCut ? 'is-locked' : ''}" type="button" data-cut="${cutPos}" title="${isCut ? '已切开' : '点击这里切一刀'}" ${isCut ? 'disabled' : ''}></button>`);
        }
      }

      container.innerHTML = `
        <div class="game-shell" style="max-width:1040px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU3">← 返回</button>
              <div>
                <h2>✂️ 词链切割 · 3.7</h2>
                <small>把鼠标移到字母缝隙处，咔嚓切出全部隐藏的时间单词与短语！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 3.7</button>
                <button type="button" data-mode="random" class="${mode === 'random' ? 'is-active' : ''}">随机新链</button>
              </div>
              <span class="stat-pill">✂️ ${lockedCuts.size}/${validCuts.size}</span>
              <button class="btn btn-sm btn-coral" type="button" id="btnHint">💡 帮切一刀</button>
            </div>
          </div>

          ${
            finished
              ? renderResult()
              : `
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="card" style="padding:22px;text-align:center;">
                  <div class="pill-tag" style="background:#fff1dc;">${mode === 'book' ? '1:1 还原原书蛇形词链（已切出例词 millennium）' : '随机生成的 7 词新挑战链'}</div>
                  <div class="chain-wrap">${tokens.join('')}</div>
                  <div style="font-size:13px;font-weight:800;color:#51606d;margin-bottom:8px;">已切出的车票（${foundRanges.length} / ${words.length}）：</div>
                  <div class="chain-chips">
                    ${ranges
                      .map((r) => {
                        const ok = isWordUnlocked(r);
                        return `<span class="chain-chip ${ok ? 'is-found' : ''}">${ok ? `✓ ${r.display}` : '???'}</span>`;
                      })
                      .join('')}
                  </div>
                  ${feedback ? `<div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:16px;">${feedback.ok ? '✅' : '❌'} ${feedback.msg}</div>` : ''}
                </div>
              `
          }
        </div>
      `;

      container.querySelector('#btnBackU3').addEventListener('click', () => ctx.go('timeExpress'));
      container.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { VQ.audio.click(); startRound(b.dataset.mode); }));
      container.querySelector('#btnHint')?.addEventListener('click', hintCut);

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(mode));
        container.querySelector('#btnSwitchMode').addEventListener('click', () => startRound(mode === 'book' ? 'random' : 'book'));
        container.querySelector('#btnBackU3End').addEventListener('click', () => ctx.go('timeExpress'));
        return;
      }

      container.querySelectorAll('[data-cut]').forEach((b) => {
        b.addEventListener('click', () => handleCut(Number(b.dataset.cut)));
      });
    }

    startRound('book');
    return () => VQ.audio.stopSpeak();
  };
})(window);
