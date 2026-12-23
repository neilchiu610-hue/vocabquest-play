/* =========================================================
   VocabQuest Unit 03 Stage 02 — Odd Ticket (异类快检 · 原书 3.4)
   Spot the time word that does NOT belong in each group!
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

  function buildRandomOdd() {
    const unit = VQ.data.unit03;
    const cats = ['weekday', 'month', 'season', 'span', 'frequency'];
    const labels = { weekday: '星期', month: '月份', season: '季节', span: '时间跨度', frequency: '频率词' };
    const rounds = [];
    for (let i = 0; i < 9; i++) {
      const [mainCat, oddCat] = shuffle(cats).slice(0, 2);
      const mainWords = shuffle(unit.uniqueCards.filter((x) => x.group === mainCat)).slice(0, 2).map((x) => x.word);
      const oddWord = shuffle(unit.uniqueCards.filter((x) => x.group === oddCat))[0].word;
      rounds.push({
        words: shuffle([...mainWords, oddWord]),
        odd: oddWord,
        why: `${oddWord} 属于「${labels[oddCat]}」，另外两个属于「${labels[mainCat]}」。`
      });
    }
    return rounds;
  }

  VQ.games.oddTicket = function mountOddTicket(container, ctx) {
    const unit = VQ.data.unit03;
    let mode = 'book';
    let questions = [];
    let idx = 0;
    let score = 0;
    let combo = 0;
    let bestCombo = 0;
    let correctCount = 0;
    let locked = false;
    let feedback = null;
    let finished = false;
    let destroyed = false;

    function startRound(newMode) {
      mode = newMode || mode;
      questions = mode === 'book' ? unit.ex34.slice() : buildRandomOdd();
      idx = 0;
      score = 0;
      combo = 0;
      bestCombo = 0;
      correctCount = 0;
      locked = false;
      feedback = null;
      finished = false;
      render();
    }

    function pick(word) {
      if (locked || finished) return;
      locked = true;
      const q = questions[idx];
      const ok = word === q.odd;
      if (ok) {
        combo += 1;
        if (combo > bestCombo) bestCombo = combo;
        correctCount += 1;
        const pts = 15 * Math.min(combo, 4);
        score += pts;
        VQ.state.masterTime(q.odd);
        VQ.state.addXP(7);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(combo, 6));
        VQ.audio.speak(q.odd, { force: true, ttsOnly: true });
        feedback = { ok: true, pick: word, msg: `验票精准！异类是「${q.odd}」(+${pts} 分) · ${q.why}` };
      } else {
        combo = 0;
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `time_odd_${q.odd.toLowerCase()}`,
          kind: '异类快检',
          prompt: `找出不同类：${q.words.join(' / ')}`,
          answer: q.odd,
          zh: q.why,
          timeId: q.odd
        });
        VQ.audio.wrong();
        feedback = { ok: false, pick: word, msg: `看走眼啦！异类其实是「${q.odd}」· ${q.why}` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : correctCount >= 4 ? 1 : 0;
        VQ.state.recordTimeStage('oddTicket', stars, score);
        if (stars >= 2) {
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
        render();
        return;
      }
      idx += 1;
      locked = false;
      feedback = null;
      VQ.audio.whoosh();
      render();
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : correctCount >= 4 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#fde8e8;">关卡 02 · 异类快检</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '火眼验票员！一眼识破！' : '本趟列车查票完毕！'}</h2>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>查对题数</span></div>
            <div class="r-metric"><strong>×${bestCombo}</strong><span>最高连击</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再查一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '🎲 随机加练 9 组' : '📘 回到原书 3.4'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：纵横时刻表 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU3">← 返回</button>
              <div>
                <h2>🎫 异类快检 · 3.4</h2>
                <small>哪张车票不属于同一类时间词？按 1 / 2 / 3 极速盖章拦截！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 3.4</button>
                <button type="button" data-mode="random" class="${mode === 'random' ? 'is-active' : ''}">随机加练</button>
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
                <div class="desk-card ${feedback && !feedback.ok ? 'is-shaking' : ''}">
                  <div style="font-size:13px;font-weight:800;color:#51606d;margin-bottom:14px;">
                    ${q.example ? '📘 原书例题热身' : `第 ${idx + 1} / ${questions.length} 组车票`}
                  </div>
                  <h3 style="margin:0 0 20px;font-size:21px;">请揪出<span style="color:#b43434;">不属于同一类</span>的单词：</h3>
                  <div class="option-grid-3">
                    ${q.words
                      .map((w, i) => {
                        let cls = 'choice-btn';
                        if (locked) {
                          if (w === q.odd) cls += ' is-correct';
                          else if (w === feedback?.pick) cls += ' is-wrong';
                        }
                        return `
                          <button class="${cls}" type="button" data-word="${w}" style="padding:24px 12px;font-size:19px;" ${locked ? 'disabled' : ''}>
                            <span class="hotkey">${i + 1}</span>
                            ${w}
                          </button>`;
                      })
                      .join('')}
                  </div>
                  ${
                    feedback
                      ? `<div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:20px;">
                           <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                           <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '查看成绩 →' : '下一组 →'}</button>
                         </div>`
                      : ''
                  }
                </div>
              `
          }
        </div>
      `;

      container.querySelector('#btnBackU3').addEventListener('click', () => ctx.go('timeExpress'));
      container.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { VQ.audio.click(); startRound(b.dataset.mode); }));
      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(mode));
        container.querySelector('#btnSwitchMode').addEventListener('click', () => startRound(mode === 'book' ? 'random' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('timeCrossword'));
      } else {
        container.querySelectorAll('[data-word]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.word)));
        container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);
      }
    }

    function onKey(e) {
      if (destroyed || finished) return;
      if (!locked && ['1', '2', '3'].includes(e.key)) {
        const w = questions[idx].words[Number(e.key) - 1];
        if (w) pick(w);
      } else if (locked && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextQ();
      }
    }

    root.addEventListener('keydown', onKey);
    startRound('book');
    return () => {
      destroyed = true;
      VQ.audio.stopSpeak();
      root.removeEventListener('keydown', onKey);
    };
  };
})(window);
