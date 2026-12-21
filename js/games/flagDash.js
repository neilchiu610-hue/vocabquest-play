/* =========================================================
   VocabQuest Stage 01 — Flag Dash (边境快检)
   Maps to DK Unit 01 Exercise 1.3 + Full 33-Country Challenge Mode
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

  function buildFull33() {
    const allIds = VQ.data.unit01.countries.map((c) => c.id);
    return shuffle(allIds).map((id) => {
      const others = shuffle(allIds.filter((x) => x !== id)).slice(0, 2);
      return { answerId: id, options: shuffle([id, ...others]) };
    });
  }

  VQ.games.flagDash = function mountFlagDash(container, ctx) {
    const unit = VQ.data.unit01;
    let mode = 'book'; // 'book' (exact 1.3) | 'all' (33 flags)
    let questions = [];
    let idx = 0;
    let score = 0;
    let combo = 0;
    let bestCombo = 0;
    let correctCount = 0;
    let hearts = 3;
    let locked = false;
    let feedback = null;
    let timer = null;
    let timeLeft = 100;
    let finished = false;
    let destroyed = false;

    const QUESTION_MS = 11000;
    let startTime = 0;

    function clearTimer() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    function startRound(newMode) {
      clearTimer();
      mode = newMode || mode;
      questions = mode === 'book' ? unit.ex13.slice() : buildFull33();
      idx = 0;
      score = 0;
      combo = 0;
      bestCombo = 0;
      correctCount = 0;
      hearts = mode === 'book' ? 3 : 4;
      locked = false;
      feedback = null;
      finished = false;
      render();
      startTimer();
    }

    function startTimer() {
      clearTimer();
      if (finished || locked) return;
      startTime = Date.now();
      timeLeft = 100;
      const bar = container.querySelector('#dashTimerFill');
      VQ.audio.prime([unit.countriesById[questions[idx].answerId].name], combo + 1);
      if (bar) {
        bar.style.width = '100%';
        bar.classList.remove('is-low');
      }
      timer = setInterval(() => {
        if (destroyed || locked || finished) return;
        const elapsed = Date.now() - startTime;
        timeLeft = Math.max(0, 100 - (elapsed / QUESTION_MS) * 100);
        const el = container.querySelector('#dashTimerFill');
        if (el) {
          el.style.width = `${timeLeft.toFixed(1)}%`;
          if (timeLeft < 30) el.classList.add('is-low');
        }
        if (timeLeft <= 0) {
          clearTimer();
          handleAnswer(null, true);
        }
      }, 60);
    }

    function finishGame() {
      clearTimer();
      finished = true;
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      VQ.state.recordStage('flagDash', score, stars);
      if (stars >= 2) {
        VQ.audio.fanfare();
        if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
      } else {
        VQ.audio.stamp();
      }
      render();
    }

    function handleAnswer(chosenId, timedOut) {
      if (locked || finished) return;
      locked = true;
      clearTimer();
      const q = questions[idx];
      const target = unit.countriesById[q.answerId];
      const ok = !timedOut && chosenId === q.answerId;

      if (ok) {
        combo += 1;
        if (combo > bestCombo) bestCombo = combo;
        correctCount += 1;
        const speedBonus = Math.round((timeLeft / 100) * 10);
        const pts = (10 + speedBonus) * Math.min(combo, 4);
        score += pts;
        VQ.state.addXP(6 + (combo >= 3 ? 3 : 0));
        VQ.state.unlockStamp(q.answerId);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.stamp();
        VQ.audio.correct(combo);
        VQ.audio.speak(target.name);
        feedback = { ok: true, chosenId, msg: `盖章通过！${target.name}（${target.zh}）+${pts} 分` };
      } else {
        combo = 0;
        hearts = Math.max(0, hearts - 1);
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `flag_${q.answerId}`,
          kind: '看旗识国',
          prompt: target.zh,
          answer: target.name,
          zh: target.zh,
          countryId: q.answerId
        });
        VQ.audio.wrong();
        VQ.audio.speak(target.name);
        feedback = {
          ok: false,
          chosenId,
          msg: timedOut
            ? `超时啦！正确国旗是 ${target.name}（${target.zh}）`
            : `差一点！这面旗帜是 ${target.name}（${target.zh}）${target.tip ? ' · ' + target.tip : ''}`
        };
      }

      render();
    }

    function nextQuestion() {
      VQ.audio.stopSpeak();
      if (hearts <= 0 || idx + 1 >= questions.length) {
        finishGame();
        return;
      }
      idx += 1;
      locked = false;
      feedback = null;
      VQ.audio.whoosh();
      render();
      startTimer();
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag">关卡 01 · 边境快检</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '完美通关！金牌海关官！' : stars >= 1 ? '干得漂亮！护照盖章完成！' : '再试一次就能过关啦！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">本轮模式：${mode === 'book' ? '原书 1.3 精选 10 题' : '全球 33 国大挑战'}</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>答对题数</span></div>
            <div class="r-metric"><strong>×${bestCombo}</strong><span>最高连击</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再玩一局</button>
            <button class="btn btn-teal" type="button" id="btnSwitchAll">${mode === 'book' ? '🌍 挑战全部 33 国' : '📘 回到原书 1.3'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：词海寻宝 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const q = questions[idx];

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHub">← 返回</button>
              <div>
                <h2>🛂 边境快检 · 1.3</h2>
                <small>看国旗极速选择国家，可使用键盘 1 / 2 / 3 秒选，回车下一题</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 10 题</button>
                <button type="button" data-mode="all" class="${mode === 'all' ? 'is-active' : ''}">33 国挑战</button>
              </div>
              <span class="stat-pill">❤️ ${hearts}</span>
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
                  <div class="timer-bar"><i id="dashTimerFill" style="width:${timeLeft}%"></i></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:13px;font-weight:800;color:#51606d;">
                    <span>${q.example ? '📘 原书例题热身' : `第 ${idx + 1} / ${questions.length} 位旅客`}</span>
                    <span>按下 1 / 2 / 3 快速盖章</span>
                  </div>
                  <div class="flag-stage">
                    ${VQ.components.flagSVG(q.answerId)}
                    <div class="stamp-overlay ${feedback ? (feedback.ok ? 'show-ok' : 'show-no') : ''}">
                      ${feedback ? (feedback.ok ? 'PASS!' : 'HOLD!') : ''}
                    </div>
                  </div>
                  <p style="margin:0 0 14px;font-weight:800;color:#51606d;">这面国旗属于哪个国家？</p>
                  <div class="option-grid-3">
                    ${q.options
                      .map((oid, i) => {
                        const c = unit.countriesById[oid];
                        let cls = 'choice-btn';
                        if (locked) {
                          if (oid === q.answerId) cls += ' is-correct';
                          else if (oid === feedback?.chosenId) cls += ' is-wrong';
                        }
                        return `
                          <button class="${cls}" type="button" data-opt="${oid}" ${locked ? 'disabled' : ''}>
                            <span class="hotkey">${i + 1}</span>
                            ${c.shortName}
                            ${locked ? `<small>${c.zh}</small>` : ''}
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          <div style="display:flex;gap:8px;">
                            <button class="btn btn-sm" type="button" id="btnHearAgain">🔊 再听一遍</button>
                            <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${hearts <= 0 || idx + 1 >= questions.length ? '查看成绩 →' : '下一位 →'}</button>
                          </div>
                        </div>
                      `
                      : ''
                  }
                </div>
              `
          }
        </div>
      `;

      container.querySelector('#btnBackHub').addEventListener('click', () => ctx.go('hub'));
      container.querySelectorAll('[data-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          startRound(b.dataset.mode);
        });
      });

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(mode));
        container.querySelector('#btnSwitchAll').addEventListener('click', () => startRound(mode === 'book' ? 'all' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('wordGrid'));
      } else {
        container.querySelectorAll('[data-opt]').forEach((b) => {
          b.addEventListener('click', () => handleAnswer(b.dataset.opt, false));
        });
        container.querySelector('#btnHearAgain')?.addEventListener('click', () => {
          VQ.audio.speak(unit.countriesById[q.answerId].name, { force: true });
        });
        container.querySelector('#btnNextQ')?.addEventListener('click', nextQuestion);
      }
    }

    function onKey(e) {
      if (destroyed || finished) return;
      if (!locked && ['1', '2', '3'].includes(e.key)) {
        const opt = questions[idx].options[Number(e.key) - 1];
        if (opt) handleAnswer(opt, false);
      } else if (locked && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextQuestion();
      }
    }

    root.addEventListener('keydown', onKey);
    startRound('book');

    return () => {
      destroyed = true;
      clearTimer();
      VQ.audio.stopSpeak();
      root.removeEventListener('keydown', onKey);
    };
  };
})(window);
