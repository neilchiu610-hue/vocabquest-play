/* =========================================================
   VocabQuest Unit 02 Stage 04 — Price Builder (报价拼装 · 原书 2.8)
   Shows real-world auction/life context + optional Place-Value hint!
   Switchable: 🧩 词块拼装 (friendly) OR ⌨️ 键盘盲拼 (pro)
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

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/,/g, ' ')
      .replace(/-/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildWordBank(words, extraDistractors) {
    const tokens = words.split(' ');
    const fallback = ['hundred', 'thousand', 'million', 'and', 'point', 'percent', 'zero', 'fifty', 'forty'];
    const extras = shuffle(
      [...(extraDistractors || []), ...fallback].filter((w) => !tokens.includes(w))
    ).slice(0, 3);
    const pool = shuffle([...tokens, ...extras]);
    return pool.map((word, id) => ({ id, word, used: false }));
  }

  VQ.games.priceBuilder = function mountPriceBuilder(container, ctx) {
    const unit = VQ.data.unit02;
    const vis = VQ.components.num;
    let pack = 'book'; // 'book' (exact 2.8) | 'extra' (big numbers)
    let inputMode = 'tiles'; // 'tiles' | 'type'
    let questions = [];
    let idx = 0;
    let score = 0;
    let correctCount = 0;
    let showPV = false;
    let hintUsed = false;
    let bank = [];
    let picked = []; // bank ids
    let typed = '';
    let locked = false;
    let feedback = null;
    let finished = false;

    function loadQuestion() {
      const q = questions[idx];
      const c = unit.cards[q.value];
      bank = buildWordBank(c.words, q.distractors);
      picked = [];
      typed = '';
      showPV = false;
      hintUsed = false;
      locked = false;
      feedback = null;
      VQ.audio.prime([c.words]);
    }

    function startRound(newPack) {
      pack = newPack || pack;
      questions = pack === 'book' ? unit.ex28.slice() : shuffle(unit.extraBuild).slice(0, 8);
      idx = 0;
      score = 0;
      correctCount = 0;
      finished = false;
      loadQuestion();
      render();
    }

    function acceptedForms(c) {
      const set = new Set([norm(c.words)]);
      if (c.alt) set.add(norm(c.alt));
      // Accept with/without "and" for large numbers (US vs UK flexibility!)
      if (c.group === 'large') {
        set.add(norm(c.words.replace(/\band\b/g, ' ')));
      }
      if (c.value === '0.5') set.add(norm('zero point five'));
      return set;
    }

    function checkAnswer(rawGuess) {
      if (locked || finished) return;
      const q = questions[idx];
      const c = unit.cards[q.value];
      const g = norm(rawGuess);
      if (!g) return;
      const ok = acceptedForms(c).has(g);
      locked = true;

      if (ok) {
        correctCount += 1;
        const pts = (inputMode === 'type' ? 30 : 20) - (hintUsed ? 5 : 0);
        score += Math.max(10, pts);
        VQ.state.masterNumber(c.value);
        VQ.state.addXP(inputMode === 'type' ? 12 : 8);
        VQ.state.recordAnswer(true, correctCount);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(correctCount, 6));
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: true, msg: `成交报价！${c.value} = ${c.words} (+${Math.max(10, pts)} 分)` };
      } else {
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `num_build_${c.value}`,
          kind: '报价拼装',
          prompt: `${q.context}：${c.value}`,
          answer: c.words,
          zh: c.tip || '',
          numValue: c.value
        });
        VQ.audio.wrong();
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: false, msg: `差一点！标准读法：${c.words}${c.tip ? ' · ' + c.tip : ''}` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.88 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
        VQ.state.recordNumberStage('priceBuilder', stars, score);
        if (stars >= 2) {
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
        render();
        return;
      }
      idx += 1;
      loadQuestion();
      VQ.audio.whoosh();
      render();
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.88 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#e6f0ff;">关卡 04 · 报价拼装</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '百万报价师！大数小数全拿下！' : '本轮报价单已完成！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">支持英式带 and / 美式省 and 双兼容判分！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>报价准确</span></div>
            <div class="r-metric"><strong>${pack === 'book' ? '2.8' : '大数'}</strong><span>挑战包</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再拼一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchPack">${pack === 'book' ? '🏦 挑战百万大数包' : '📘 回到原书 2.8'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">终极关：分数工坊 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const c = unit.cards[q.value];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const isInt = /^\d+$/.test(q.value.replace(/,/g, ''));
      const currentPhrase = picked.map((id) => bank.find((x) => x.id === id)?.word).join(' ');

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU2">← 返回</button>
              <div>
                <h2>🏷️ 报价拼装 · 2.8</h2>
                <small>看生活场景数字拼出完整英文读法，可随时打开「数位板」辅助！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-pack="book" class="${pack === 'book' ? 'is-active' : ''}">原书 2.8</button>
                <button type="button" data-pack="extra" class="${pack === 'extra' ? 'is-active' : ''}">大数加练</button>
              </div>
              <div class="mode-switch">
                <button type="button" data-imode="tiles" class="${inputMode === 'tiles' ? 'is-active' : ''}">🧩 词块</button>
                <button type="button" data-imode="type" class="${inputMode === 'type' ? 'is-active' : ''}">⌨️ 盲拼</button>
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
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:13px;font-weight:800;color:#51606d;flex-wrap:wrap;gap:8px;">
                    <span>${q.example ? '📘 原书例题热身' : `报价单 ${idx + 1} / ${questions.length}`} · <b style="color:#1f2a33;">${q.context}</b></span>
                    <div style="display:flex;gap:6px;">
                      ${isInt ? `<button class="btn btn-sm" type="button" id="btnTogglePV">${showPV ? '隐藏数位板' : '🏦 数位板'}</button>` : ''}
                      <button class="btn btn-sm" type="button" id="btnHearHint">🔊 听音提示</button>
                    </div>
                  </div>

                  <div class="price-display">
                    ${q.value.endsWith('%') ? vis.percentRingSVG(q.value, 74) : ''}
                    <div class="price-big">${q.value}</div>
                  </div>

                  ${showPV && isInt ? vis.placeValueHTML(q.value) : ''}

                  ${
                    inputMode === 'tiles'
                      ? `
                        <div class="word-build-tray">
                          ${
                            picked.length
                              ? picked
                                  .map((bid) => {
                                    const t = bank.find((x) => x.id === bid);
                                    return `<button class="btn btn-sm btn-dark" type="button" data-unpick="${bid}" ${locked ? 'disabled' : ''}>${t.word} ×</button>`;
                                  })
                                  .join('')
                              : `<span style="color:#8a97a2;font-weight:700;font-size:14px;">按顺序点击下方词块拼出英文读法…</span>`
                          }
                        </div>
                        <div class="word-bank-row">
                          ${bank
                            .map(
                              (t) => `<button class="btn btn-sm ${t.used ? 'is-used-word' : ''}" type="button" data-pick="${t.id}" ${t.used || locked ? 'disabled' : ''}>${t.word}</button>`
                            )
                            .join('')}
                        </div>
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-sm" type="button" id="btnClear" ${locked ? 'disabled' : ''}>清空重拼</button>
                          <button class="btn btn-primary" type="button" id="btnSubmit" ${locked || !picked.length ? 'disabled' : ''}>确认报价 ✓</button>
                        </div>
                      `
                      : `
                        <input class="type-input" id="priceInput" type="text" placeholder="输入完整英文读法…" value="${typed.replace(/"/g, '&quot;')}" ${locked ? 'disabled' : ''} autocomplete="off" />
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-primary" type="button" id="btnSubmit" ${locked ? 'disabled' : ''}>确认报价 ✓</button>
                        </div>
                      `
                  }

                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '查看成绩 →' : '下一单 →'}</button>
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
      container.querySelectorAll('[data-pack]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          startRound(b.dataset.pack);
        });
      });
      container.querySelectorAll('[data-imode]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          inputMode = b.dataset.imode;
          render();
          if (inputMode === 'type') container.querySelector('#priceInput')?.focus();
        });
      });

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(pack));
        container.querySelector('#btnSwitchPack').addEventListener('click', () => startRound(pack === 'book' ? 'extra' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('fractionStudio'));
        return;
      }

      container.querySelector('#btnTogglePV')?.addEventListener('click', () => {
        showPV = !showPV;
        VQ.audio.click();
        render();
      });
      container.querySelector('#btnHearHint')?.addEventListener('click', () => {
        hintUsed = true;
        VQ.audio.speak(c.words, { force: true, rate: 0.85 });
      });
      container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);

      if (inputMode === 'tiles') {
        container.querySelectorAll('[data-pick]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = Number(b.dataset.pick);
            const t = bank.find((x) => x.id === id);
            if (!t || t.used) return;
            t.used = true;
            picked.push(id);
            VQ.audio.pop();
            render();
          });
        });
        container.querySelectorAll('[data-unpick]').forEach((b) => {
          b.addEventListener('click', () => {
            const id = Number(b.dataset.unpick);
            const t = bank.find((x) => x.id === id);
            if (t) t.used = false;
            picked = picked.filter((x) => x !== id);
            VQ.audio.click();
            render();
          });
        });
        container.querySelector('#btnClear')?.addEventListener('click', () => {
          bank.forEach((t) => (t.used = false));
          picked = [];
          VQ.audio.click();
          render();
        });
        container.querySelector('#btnSubmit')?.addEventListener('click', () => checkAnswer(currentPhrase));
      } else {
        const inp = container.querySelector('#priceInput');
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

    startRound('book');
    return () => VQ.audio.stopSpeak();
  };
})(window);
