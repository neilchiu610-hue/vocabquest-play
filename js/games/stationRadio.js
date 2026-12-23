/* =========================================================
   VocabQuest Unit 03 Stage 04 — Station Radio (站台广播 · 原书 3.6)
   Listen to station announcements & pick the matching SVG picture card!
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

  function buildExtra() {
    const unit = VQ.data.unit03;
    const poolCats = ['weekday', 'month', 'season', 'daypart', 'frequency'];
    const out = [];
    for (let i = 0; i < 8; i++) {
      const cat = poolCats[i % poolCats.length];
      const candidates = shuffle(unit.uniqueCards.filter((x) => x.group === cat)).slice(0, 3);
      if (candidates.length < 3) continue;
      const target = candidates[0];
      out.push({
        targetId: target.id,
        options: shuffle(candidates.map((x) => x.id)),
        note: `${target.word}（${target.zh}）· ${target.tip || ''}`
      });
    }
    return out;
  }

  VQ.games.stationRadio = function mountStationRadio(container, ctx) {
    const unit = VQ.data.unit03;
    const vis = VQ.components.time;
    let mode = 'book';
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

    function updateWave() {
      const el = container.querySelector('#stWave');
      if (el) el.classList.toggle('is-playing', playing);
    }

    function playCurrent(rate) {
      const q = questions[idx];
      if (!q) return;
      const it = unit.itemsById[q.targetId];
      playing = true;
      updateWave();
      VQ.audio.speak(it.word, {
        force: true,
        ttsOnly: true,
        rate: rate || 0.92,
        onEnd: () => {
          if (destroyed) return;
          playing = false;
          updateWave();
        }
      });
    }

    function startRound(newMode) {
      mode = newMode || mode;
      questions = mode === 'book' ? unit.ex36.slice() : buildExtra();
      idx = 0;
      score = 0;
      combo = 0;
      bestCombo = 0;
      correctCount = 0;
      locked = false;
      feedback = null;
      finished = false;
      render();
      setTimeout(() => { if (!destroyed && !finished) playCurrent(0.92); }, 280);
    }

    function pick(id) {
      if (locked || finished) return;
      locked = true;
      const q = questions[idx];
      const it = unit.itemsById[q.targetId];
      const ok = id === q.targetId;
      if (ok) {
        combo += 1;
        if (combo > bestCombo) bestCombo = combo;
        correctCount += 1;
        const pts = 15 * Math.min(combo, 4);
        score += pts;
        VQ.state.masterTime(it.id);
        VQ.state.addXP(7);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.correct(Math.min(combo, 6));
        feedback = { ok: true, pick: id, msg: `听辨准确！${it.word}（${it.zh}）+${pts} 分` };
      } else {
        combo = 0;
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `time_radio_${it.id}`,
          kind: '站台广播',
          prompt: `听音选图：${q.options.map((o) => unit.itemsById[o]?.word).join(' / ')}`,
          answer: it.word,
          zh: it.zh,
          timeId: it.id
        });
        VQ.audio.wrong();
        feedback = { ok: false, pick: id, msg: `播报的是「${it.word}」（${it.zh}）· ${q.note}` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.88 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
        VQ.state.recordTimeStage('stationRadio', stars, score);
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
      setTimeout(() => { if (!destroyed && !finished) playCurrent(0.92); }, 220);
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.88 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#f2ebfb;">关卡 04 · 站台广播</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '站台听音王！零失误听辨！' : '站台播报挑战完成！'}</h2>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>听对题数</span></div>
            <div class="r-metric"><strong>×${bestCombo}</strong><span>最高连击</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再听一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '🎲 随机看图加练' : '📘 回到原书 3.6'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">终极关：词链切割 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const it = unit.itemsById[q.targetId];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const accentLabel = VQ.state.get().accent === 'en-GB' ? '英音 UK' : '美音 US';

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU3">← 返回</button>
              <div>
                <h2>📻 站台广播 · 3.6</h2>
                <small>听播报看图三选一！分辨晨午暮、四季树与每周次数（1/2/3 秒选）</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 3.6</button>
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
                    <span>${q.example ? '📘 原书例题热身' : `📡 站台 ${idx + 1} / ${questions.length}`}</span>
                    <span>播音：${accentLabel}</span>
                  </div>
                  <div class="radio-screen">
                    <div class="wave-bars ${playing ? 'is-playing' : ''}" id="stWave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                    <div style="font-size:13px;color:#93e5dc;font-weight:800;margin-bottom:12px;">
                      ${locked ? `播报原文：${it.word}` : '听清单词后，点选下方对应的图卡…'}
                    </div>
                    <div class="radio-controls">
                      <button class="btn btn-primary btn-sm" type="button" id="btnPlay">▶ 播放广播</button>
                      <button class="btn btn-teal btn-sm" type="button" id="btnSlow">🐢 0.7x 慢速</button>
                    </div>
                  </div>
                  <div class="option-grid-3">
                    ${q.options
                      .map((oid, i) => {
                        const o = unit.itemsById[oid];
                        let cls = 'choice-btn radio-pic-btn';
                        if (locked) {
                          if (oid === q.targetId) cls += ' is-correct';
                          else if (oid === feedback?.pick) cls += ' is-wrong';
                        }
                        return `
                          <button class="${cls}" type="button" data-pick="${oid}" ${locked ? 'disabled' : ''}>
                            <span class="hotkey">${i + 1}</span>
                            ${vis.render(o)}
                            ${locked ? `<small style="font-size:13px;color:#1f2a33;">${o.word}</small>` : ''}
                          </button>`;
                      })
                      .join('')}
                  </div>
                  ${
                    feedback
                      ? `<div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                           <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                           <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '查看成绩 →' : '下一站 →'}</button>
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
        container.querySelector('#btnSwitchMode').addEventListener('click', () => startRound(mode === 'book' ? 'extra' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('wordChain'));
      } else {
        container.querySelector('#btnPlay').addEventListener('click', () => playCurrent(0.92));
        container.querySelector('#btnSlow').addEventListener('click', () => playCurrent(0.68));
        container.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => pick(b.dataset.pick)));
        container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);
      }
    }

    function onKey(e) {
      if (destroyed || finished) return;
      if (!locked && ['1', '2', '3'].includes(e.key)) {
        const oid = questions[idx].options[Number(e.key) - 1];
        if (oid) pick(oid);
      } else if (!locked && e.key.toLowerCase() === 'r') {
        playCurrent(0.92);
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
