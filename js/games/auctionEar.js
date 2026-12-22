/* =========================================================
   VocabQuest Unit 02 Stage 03 — Auction Ear (听声竞拍 · 原书 2.7)
   Matches Unit 01's dark Radio Dispatch console aesthetic!
   Exact DK 2.7 + "-teen vs -ty" Devil Pairs Mode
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

  VQ.games.auctionEar = function mountAuctionEar(container, ctx) {
    const unit = VQ.data.unit02;
    let mode = 'book'; // 'book' (exact 2.7) | 'pairs' (devil pairs)
    let questions = [];
    let idx = 0;
    let score = 0;
    let combo = 0;
    let bestCombo = 0;
    let correctCount = 0;
    let locked = false;
    let playing = false;
    let feedback = null;
    let finished = false;
    let destroyed = false;

    function buildPairs() {
      return shuffle(unit.teenTyPairs)
        .slice(0, 8)
        .map((row) => {
          const target = row[Math.floor(Math.random() * row.length)];
          const c = unit.cards[target];
          return {
            target,
            options: shuffle(row),
            note: `${target} 读作「${c.words}」${c.tip ? ' · ' + c.tip : ''}`
          };
        });
    }

    function updateWaveUI() {
      const wave = container.querySelector('#earWave');
      if (wave) wave.classList.toggle('is-playing', playing);
    }

    function playCurrent(rate) {
      const q = questions[idx];
      if (!q) return;
      const c = unit.cards[q.target];
      if (!c) return;
      playing = true;
      updateWaveUI();
      VQ.audio.speak(c.words, {
        force: true,
        rate: rate || 0.94,
        onEnd: () => {
          if (destroyed) return;
          playing = false;
          updateWaveUI();
        }
      });
    }

    function startRound(newMode) {
      mode = newMode || mode;
      questions = mode === 'book' ? unit.ex27.slice() : buildPairs();
      idx = 0;
      score = 0;
      combo = 0;
      bestCombo = 0;
      correctCount = 0;
      locked = false;
      feedback = null;
      finished = false;
      VQ.audio.prime(questions.map((q) => unit.cards[q.target]?.words));
      render();
      setTimeout(() => {
        if (!destroyed && !finished) playCurrent(0.94);
      }, 280);
    }

    function handlePick(choice) {
      if (locked || finished) return;
      locked = true;
      const q = questions[idx];
      const c = unit.cards[q.target];
      const ok = choice === q.target;

      if (ok) {
        combo += 1;
        if (combo > bestCombo) bestCombo = combo;
        correctCount += 1;
        const pts = 15 * Math.min(combo, 4);
        score += pts;
        VQ.state.masterNumber(q.target);
        VQ.state.addXP(8);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.correct(Math.min(combo, 6));
        feedback = { ok: true, choice, msg: `举牌精准！${q.target}（${c.words}）+${pts} 分 · ${q.note}` };
      } else {
        combo = 0;
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `num_ear_${q.target}`,
          kind: '听声竞拍',
          prompt: `听音分辨：${q.options.join(' / ')}`,
          answer: `${q.target} (${c.words})`,
          zh: q.note,
          numValue: q.target
        });
        VQ.audio.wrong();
        feedback = { ok: false, choice, msg: `听岔啦！答案是 ${q.target}（${c.words}）· ${q.note}` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.89 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
        VQ.state.recordNumberStage('auctionEar', stars, score);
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
      setTimeout(() => {
        if (!destroyed && !finished) playCurrent(0.94);
      }, 220);
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.89 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#f2ebfb;">关卡 03 · 听声竞拍</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '辨音猎手！-teen/-ty 零失误！' : '报价捕捉完成！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">提示：点右上角 UK / US 切换按钮，可以对比英音与美音报价习惯！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>听对题数</span></div>
            <div class="r-metric"><strong>×${bestCombo}</strong><span>最高连击</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再听一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '⚔️ 挑战 -teen/-ty 对决' : '📘 回到原书 2.7'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：报价拼装 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const c = unit.cards[q.target];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const accentLabel = VQ.state.get().accent === 'en-GB' ? '英音 UK' : '美音 US';

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU2">← 返回</button>
              <div>
                <h2>📻 听声竞拍 · 2.7</h2>
                <small>听清拍卖师报价，抓准重音与 /n/ 尾音（1/2/3 秒选，R 重播）</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 2.7</button>
                <button type="button" data-mode="pairs" class="${mode === 'pairs' ? 'is-active' : ''}">⚔️ 易混加练</button>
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
                <div class="radio-console ${feedback && !feedback.ok ? 'is-shaking' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;opacity:0.9;">
                    <span>${q.example ? '📘 原书例题热身' : `🔨 拍品报价 ${idx + 1} / ${questions.length}`}</span>
                    <span>当前播音：${accentLabel}</span>
                  </div>
                  <div class="radio-screen">
                    <div class="wave-bars ${playing ? 'is-playing' : ''}" id="earWave">
                      <i></i><i></i><i></i><i></i><i></i><i></i><i></i>
                    </div>
                    <div style="font-size:13px;color:#93e5dc;font-weight:800;margin-bottom:12px;">
                      ${locked ? `报价原文：${c.words}` : '正在等待你举牌选中听到的数字…'}
                    </div>
                    <div class="radio-controls">
                      <button class="btn btn-primary btn-sm" type="button" id="btnPlayNormal">▶ 播放报价</button>
                      <button class="btn btn-teal btn-sm" type="button" id="btnPlaySlow">🐢 0.7x 慢速</button>
                    </div>
                  </div>
                  <div class="option-grid-3">
                    ${q.options
                      .map((opt, i) => {
                        let cls = 'choice-btn';
                        if (locked) {
                          if (opt === q.target) cls += ' is-correct';
                          else if (opt === feedback?.choice) cls += ' is-wrong';
                        }
                        return `
                          <button class="${cls}" type="button" data-choice="${opt}" style="font-size:24px;" ${locked ? 'disabled' : ''}>
                            <span class="hotkey">${i + 1}</span>
                            ${opt}
                            ${locked && unit.cards[opt] ? `<small>${unit.cards[opt].words}</small>` : ''}
                          </button>`;
                      })
                      .join('')}
                  </div>
                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '查看成交单 →' : '下一拍品 →'}</button>
                        </div>
                      `
                      : ''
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
          startRound(b.dataset.mode);
        });
      });

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(mode));
        container.querySelector('#btnSwitchMode').addEventListener('click', () => startRound(mode === 'book' ? 'pairs' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('priceBuilder'));
      } else {
        container.querySelector('#btnPlayNormal').addEventListener('click', () => playCurrent(0.94));
        container.querySelector('#btnPlaySlow').addEventListener('click', () => playCurrent(0.68));
        container.querySelectorAll('[data-choice]').forEach((b) => {
          b.addEventListener('click', () => handlePick(b.dataset.choice));
        });
        container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);
      }
    }

    function onKey(e) {
      if (destroyed || finished) return;
      if (!locked && ['1', '2', '3'].includes(e.key)) {
        const opt = questions[idx].options[Number(e.key) - 1];
        if (opt) handlePick(opt);
      } else if (!locked && e.key.toLowerCase() === 'r') {
        playCurrent(0.94);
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
