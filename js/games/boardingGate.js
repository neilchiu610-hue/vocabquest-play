/* =========================================================
   VocabQuest Stage 05 — Boarding Gate Boss (环球登机口)
   Maps to DK Unit 01 Exercise 1.7 (Write the country under each flag)
   Toggleable: Letter Tile Builder (friendly) OR Keyboard Typing (pro)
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

  function normalize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function canonicalSpellWord(country) {
    if (country.id === 'us') return 'UNITED STATES';
    if (country.id === 'ie') return 'IRELAND';
    if (country.id === 'gb') return 'UNITED KINGDOM';
    if (country.id === 'ae') return 'UAE';
    return country.shortName.replace(/\(.*?\)/g, '').trim().toUpperCase();
  }

  function buildTileBank(targetWord) {
    const letters = targetWord.replace(/\s+/g, '').split('');
    const extras = 'AEIOURSTLNMP'.split('').filter((ch) => !letters.includes(ch));
    const decoyCount = Math.min(3, extras.length);
    const pool = [...letters, ...shuffle(extras).slice(0, decoyCount)];
    return shuffle(pool.map((ch, i) => ({ id: i, ch, used: false })));
  }

  VQ.games.boardingGate = function mountBoardingGate(container, ctx) {
    const unit = VQ.data.unit01;
    let inputMode = 'tiles'; // 'tiles' | 'type'
    let questions = [];
    let idx = 0;
    let score = 0;
    let correctCount = 0;
    let hintLevel = 0;
    let locked = false;
    let feedback = null;
    let finished = false;

    // tile state
    let targetWord = '';
    let slots = []; // array of { isSpace, bankId, ch }
    let bank = [];
    let typed = '';

    function prepareQuestion() {
      const q = questions[idx];
      const c = unit.countriesById[q.countryId];
      targetWord = canonicalSpellWord(c);
      VQ.audio.prime([c.name], 3);
      slots = targetWord.split('').map((ch) => ({ isSpace: ch === ' ', bankId: null, ch: ch === ' ' ? ' ' : '' }));
      bank = buildTileBank(targetWord);
      typed = '';
      hintLevel = 0;
      locked = false;
      feedback = null;
    }

    function startRound() {
      questions = unit.ex17.slice();
      idx = 0;
      score = 0;
      correctCount = 0;
      finished = false;
      prepareQuestion();
      render();
    }

    function checkAnswer(rawGuess) {
      if (locked || finished) return;
      const q = questions[idx];
      const c = unit.countriesById[q.countryId];
      const guess = normalize(rawGuess);
      if (!guess) return;

      const accepted = [
        normalize(targetWord),
        normalize(c.shortName),
        normalize(c.name),
        ...(c.aliases || []).map(normalize)
      ];

      const ok = accepted.includes(guess);
      locked = true;
      if (ok) {
        correctCount += 1;
        const pts = Math.max(15, 30 - hintLevel * 8) + (inputMode === 'type' ? 10 : 0);
        score += pts;
        VQ.state.unlockStamp(c.id);
        VQ.state.addXP(12);
        VQ.state.recordAnswer(true, correctCount);
        VQ.audio.stamp();
        VQ.audio.correct(3);
        VQ.audio.speak(c.name);
        feedback = { ok: true, msg: `登机牌签发成功！${c.name}（${c.zh}）+${pts} 分` };
      } else {
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `spell_${c.id}`,
          kind: '拼写过关',
          prompt: `国旗拼写：${c.zh}`,
          answer: c.name,
          zh: c.zh,
          countryId: c.id
        });
        VQ.audio.wrong();
        VQ.audio.speak(c.name);
        feedback = { ok: false, msg: `拼写差一点！正确是 ${c.name}（${c.zh}）` };
      }
      render();
    }

    function giveHint() {
      if (locked) return;
      const q = questions[idx];
      const c = unit.countriesById[q.countryId];
      hintLevel += 1;
      VQ.audio.pop();
      if (hintLevel === 1) {
        VQ.audio.speak(c.name, { force: true, rate: 0.78 });
        feedback = { ok: true, msg: `🎧 语音提示已播放！中文：${c.zh}` };
      } else {
        // Fill first empty slot if in tile mode
        if (inputMode === 'tiles') {
          const emptyIdx = slots.findIndex((s) => !s.isSpace && !s.ch);
          if (emptyIdx >= 0) {
            const needed = targetWord[emptyIdx];
            const tile = bank.find((b) => !b.used && b.ch === needed);
            if (tile) {
              tile.used = true;
              slots[emptyIdx].bankId = tile.id;
              slots[emptyIdx].ch = tile.ch;
            }
          }
        } else {
          typed = targetWord.slice(0, Math.min(targetWord.length, typed.length + 2));
        }
        feedback = { ok: true, msg: `提示：首字母是 ${targetWord[0]}，完整中文是 ${c.zh}` };
      }
      render();
    }

    function nextQ() {
      VQ.audio.stopSpeak();
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 4 ? 1 : 0;
        VQ.state.recordStage('boardingGate', score, stars);
        VQ.audio.fanfare();
        if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        render();
        return;
      }
      idx += 1;
      prepareQuestion();
      VQ.audio.whoosh();
      render();
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 4 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#ffe08a;">👑 终极关卡 · 环球登机口</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">🎉 恭喜拿到第一章登机签证！</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">你已完成 DK Unit 01「Countries and nationalities」全套 1.3–1.7 互动挑战！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>拼写通关</span></div>
            <div class="r-metric"><strong>${VQ.state.getCounts().stampCount}/33</strong><span>累计护照章</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再挑战一次</button>
            <button class="btn btn-teal" type="button" id="btnGoPassport">🛂 查看我的护照集章</button>
            <button class="btn btn-primary" type="button" id="btnBackHubEnd">🗺️ 返回章节主页</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const c = unit.countriesById[q.countryId];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const currentTileWord = slots.map((s) => s.ch).join('');
      const allFilled = slots.every((s) => s.isSpace || !!s.ch);

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHub">← 返回</button>
              <div>
                <h2>🛫 环球登机口 · 1.7</h2>
                <small>终极拼写关！可自由切换「字母积木」或「键盘盲拼」模式</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-input="tiles" class="${inputMode === 'tiles' ? 'is-active' : ''}">🧩 字母积木</button>
                <button type="button" data-input="type" class="${inputMode === 'type' ? 'is-active' : ''}">⌨️ 键盘拼写</button>
              </div>
              <span class="stat-pill">⭐ ${score}</span>
            </div>
          </div>

          ${
            finished
              ? renderResult()
              : `
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="desk-card ${feedback && !feedback.ok ? 'is-shaking' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:13px;font-weight:800;color:#51606d;">
                    <span>${q.example ? '📘 原书例题热身' : `登机口 ${idx + 1} / ${questions.length}`}</span>
                    <span>提示：${c.zh}</span>
                  </div>
                  <div class="flag-stage" style="max-width:250px;">
                    ${VQ.components.flagSVG(c.id)}
                  </div>
                  <p style="margin:0;color:#51606d;font-weight:800;">
                    ${c.id === 'us' || c.id === 'ie' ? '填写简称或全称均可过关！' : '请拼出这面国旗对应的英文国家名：'}
                  </p>

                  ${
                    inputMode === 'tiles'
                      ? `
                        <div class="tile-slots">
                          ${slots
                            .map((s, si) =>
                              s.isSpace
                                ? `<div class="slot-box is-space"></div>`
                                : `<div class="slot-box ${s.ch ? 'is-filled' : ''}" data-slot="${si}">${s.ch}</div>`
                            )
                            .join('')}
                        </div>
                        <div class="letter-bank">
                          ${bank
                            .map(
                              (b) => `<button class="letter-tile ${b.used ? 'is-used' : ''}" type="button" data-bank="${b.id}" ${b.used || locked ? 'disabled' : ''}>${b.ch}</button>`
                            )
                            .join('')}
                        </div>
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-sm" type="button" id="btnClearTiles" ${locked ? 'disabled' : ''}>清空重拼</button>
                          <button class="btn btn-sm btn-coral" type="button" id="btnHint" ${locked ? 'disabled' : ''}>💡 听音/字母提示</button>
                          <button class="btn btn-primary" type="button" id="btnSubmit" ${locked || !allFilled ? 'disabled' : ''}>核验登机牌 ✓</button>
                        </div>
                      `
                      : `
                        <input class="type-input" id="typeInput" type="text" placeholder="输入英文国家名…" value="${typed.replace(/"/g, '&quot;')}" ${locked ? 'disabled' : ''} autocomplete="off" />
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-sm btn-coral" type="button" id="btnHint" ${locked ? 'disabled' : ''}>💡 听音/首字母提示</button>
                          <button class="btn btn-primary" type="button" id="btnSubmit" ${locked ? 'disabled' : ''}>核验登机牌 ✓</button>
                        </div>
                      `
                  }

                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          ${locked ? `<button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '领取签证 →' : '下一位 →'}</button>` : ''}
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
      container.querySelectorAll('[data-input]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          inputMode = b.dataset.input;
          render();
          if (inputMode === 'type') container.querySelector('#typeInput')?.focus();
        });
      });

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', startRound);
        container.querySelector('#btnGoPassport').addEventListener('click', () => ctx.go('passport'));
        container.querySelector('#btnBackHubEnd').addEventListener('click', () => ctx.go('hub'));
        return;
      }

      container.querySelector('#btnHint')?.addEventListener('click', giveHint);
      container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);

      if (inputMode === 'tiles') {
        container.querySelectorAll('[data-bank]').forEach((b) => {
          b.addEventListener('click', () => {
            if (locked) return;
            const id = Number(b.dataset.bank);
            const tile = bank.find((x) => x.id === id);
            const emptySlot = slots.find((s) => !s.isSpace && !s.ch);
            if (!tile || tile.used || !emptySlot) return;
            tile.used = true;
            emptySlot.bankId = tile.id;
            emptySlot.ch = tile.ch;
            VQ.audio.pop();
            render();
          });
        });
        container.querySelectorAll('[data-slot]').forEach((sEl) => {
          sEl.addEventListener('click', () => {
            if (locked) return;
            const si = Number(sEl.dataset.slot);
            const s = slots[si];
            if (!s || !s.ch) return;
            const tile = bank.find((x) => x.id === s.bankId);
            if (tile) tile.used = false;
            s.bankId = null;
            s.ch = '';
            VQ.audio.click();
            render();
          });
        });
        container.querySelector('#btnClearTiles')?.addEventListener('click', () => {
          bank.forEach((b) => (b.used = false));
          slots.forEach((s) => {
            if (!s.isSpace) {
              s.bankId = null;
              s.ch = '';
            }
          });
          VQ.audio.click();
          render();
        });
        container.querySelector('#btnSubmit')?.addEventListener('click', () => checkAnswer(currentTileWord));
      } else {
        const inp = container.querySelector('#typeInput');
        if (inp) {
          inp.focus();
          inp.addEventListener('input', (e) => { typed = e.target.value; });
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (locked) nextQ();
              else checkAnswer(typed);
            }
          });
        }
        container.querySelector('#btnSubmit')?.addEventListener('click', () => checkAnswer(typed));
      }
    }

    startRound();
    return () => VQ.audio.stopSpeak();
  };
})(window);
