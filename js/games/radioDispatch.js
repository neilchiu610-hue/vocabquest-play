/* =========================================================
   VocabQuest Stage 03 — Radio Dispatch (听力电台)
   Maps to DK Unit 01 Exercise 1.5 + Live UK/US Speech Synthesis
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

  function buildExtraListening() {
    const unit = VQ.data.unit01;
    const natList = unit.nationalityOrder.map((id) => unit.countriesById[id]).filter(Boolean);
    return shuffle(natList)
      .slice(0, 9)
      .map((c) => {
        const askNat = Math.random() > 0.4;
        const target = askNat ? c.nationality : c.shortName.replace(/\(.*?\)/g, '').trim();
        const other = askNat ? c.shortName.replace(/\(.*?\)/g, '').trim() : c.nationality;
        const randomPeer = shuffle(natList.filter((x) => x.id !== c.id))[0];
        const third = askNat ? randomPeer.nationality : randomPeer.shortName.replace(/\(.*?\)/g, '').trim();
        return {
          target,
          options: shuffle([target, other, third]),
          countryId: c.id,
          isNat: askNat,
          note: `${c.name}（${c.zh}）→ ${c.nationality}（${c.tip || ''}）`
        };
      });
  }

  VQ.games.radioDispatch = function mountRadioDispatch(container, ctx) {
    const unit = VQ.data.unit01;
    let mode = 'book'; // 'book' (exact 1.5) | 'extra'
    let questions = [];
    let idx = 0;
    let score = 0;
    let combo = 0;
    let bestCombo = 0;
    let correctCount = 0;
    let locked = false;
    let feedback = null;
    let playing = false;
    let finished = false;
    let destroyed = false;

    function playCurrent(rate) {
      const q = questions[idx];
      if (!q) return;
      VQ.audio.prime([q.target, questions[idx+1]?.target], combo + 1);
      VQ.audio.speak(q.target, {
        force: true,
        rate: rate || 0.94,
        onStart: () => {
          if (destroyed) return;
          playing = true;
          updateWaveUI();
        },
        onEnd: () => {
          if (destroyed) return;
          playing = false;
          updateWaveUI();
        }
      });
    }

    function updateWaveUI() {
      const wave = container.querySelector('#radioWave');
      if (wave) wave.classList.toggle('is-playing', playing);
    }

    function startRound(newMode) {
      mode = newMode || mode;
      questions = mode === 'book' ? unit.ex15.slice() : buildExtraListening();
      idx = 0;
      score = 0;
      combo = 0;
      bestCombo = 0;
      correctCount = 0;
      locked = false;
      feedback = null;
      finished = false;
      render();
      playCurrent(0.94);
    }

    function handlePick(choice) {
      if (locked || finished) return;
      locked = true;
      const q = questions[idx];
      const ok = choice === q.target;

      if (ok) {
        combo += 1;
        if (combo > bestCombo) bestCombo = combo;
        correctCount += 1;
        const pts = 15 * Math.min(combo, 4);
        score += pts;
        VQ.state.addXP(7);
        if (q.isNat) VQ.state.masterNationality(q.countryId);
        else VQ.state.unlockStamp(q.countryId);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.correct(combo);
        feedback = { ok: true, choice, msg: `听辨准确！+${pts} 分 · ${q.note}` };
      } else {
        combo = 0;
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `listen_${q.target.toLowerCase()}`,
          kind: '听力辨词',
          prompt: `听音分辨：${q.options.join(' / ')}`,
          answer: q.target,
          zh: unit.countriesById[q.countryId]?.zh || '',
          countryId: q.countryId
        });
        VQ.audio.wrong();
        feedback = { ok: false, choice, msg: `正确答案是 ${q.target}。${q.note}` };
      }
      render();
    }

    function nextQ() {
      VQ.audio.stopSpeak();
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.89 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
        VQ.state.recordStage('radioDispatch', score, stars);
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
      playCurrent(0.94);
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.89 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag">关卡 03 · 听力电台</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '顺风耳调度员！零误差辨音！' : '电台信号稳定，通关成功！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">提示：点击右上角 UK/US 按钮还能体验英音与美音切换练习！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>听对题数</span></div>
            <div class="r-metric"><strong>×${bestCombo}</strong><span>最高连击</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再听一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '🎲 随机加练 9 题' : '📘 回到原书 1.5'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：护照分拣台 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const accentLabel = VQ.state.get().accent === 'en-GB' ? '英音 UK' : '美音 US';

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHub">← 返回</button>
              <div>
                <h2>📻 听力电台 · 1.5</h2>
                <small>听清词尾 /n/ /k/ /s/ 和后缀，选出电台播报的准确单词！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 1.5</button>
                <button type="button" data-mode="extra" class="${mode === 'extra' ? 'is-active' : ''}">随机加练</button>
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
                    <span>${q.example ? '📘 原书例题热身' : `📡 频道 ${idx + 1} / ${questions.length}`}</span>
                    <span>当前播音：${accentLabel}</span>
                  </div>
                  <div class="radio-screen">
                    <div class="wave-bars ${playing ? 'is-playing' : ''}" id="radioWave">
                      <i></i><i></i><i></i><i></i><i></i><i></i><i></i>
                    </div>
                    <div style="font-size:13px;color:#93e5dc;font-weight:800;margin-bottom:12px;">
                      ${locked ? `播报原文：${q.target}` : '正在等待你识别播报单词…（没听清可以点慢速重播）'}
                    </div>
                    <div class="radio-controls">
                      <button class="btn btn-primary btn-sm" type="button" id="btnPlayNormal">▶ 播放播报</button>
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
                          <button class="${cls}" type="button" data-choice="${opt}" ${locked ? 'disabled' : ''}>
                            <span class="hotkey">${i + 1}</span>
                            ${opt}
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '查看成绩 →' : '下一频道 →'}</button>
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
        container.querySelector('#btnSwitchMode').addEventListener('click', () => startRound(mode === 'book' ? 'extra' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('passportSorter'));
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
