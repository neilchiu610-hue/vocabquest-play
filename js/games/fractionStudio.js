/* =========================================================
   VocabQuest Unit 02 Stage 05 — Fraction Studio Boss (分数工坊 · 原书 2.9)
   Dual-mode interactive boss stage:
   Mode A (原书 2.9): Look at the shaded pie/bar & build/type the English fraction
   Mode B (切饼实战): Read/hear an English fraction and TAP the pizza slices to match!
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
    return String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  VQ.games.fractionStudio = function mountFractionStudio(container, ctx) {
    const unit = VQ.data.unit02;
    const vis = VQ.components.num;
    let mode = 'read'; // 'read' (2.9 write words) | 'slice' (interactive pizza cutter!)
    let questions = [];
    let idx = 0;
    let score = 0;
    let correctCount = 0;
    let locked = false;
    let feedback = null;
    let finished = false;

    // Read mode state
    let bank = [];
    let picked = [];
    // Slice mode state
    let shadedSlices = new Set();

    function prepare() {
      const q = questions[idx];
      const c = unit.cards[q.value];
      locked = false;
      feedback = null;
      picked = [];
      shadedSlices = new Set();
      const tokens = c.words.split(' ');
      const extras = ['one', 'two', 'three', 'half', 'quarter', 'quarters', 'third', 'thirds', 'fifth', 'fifths', 'eighth', 'eighths'];
      bank = shuffle([...tokens, ...shuffle(extras.filter((w) => !tokens.includes(w))).slice(0, 3)]).map((word, id) => ({
        id, word, used: false
      }));
      VQ.audio.prime([c.words]);
    }

    function startRound(newMode) {
      mode = newMode || mode;
      if (mode === 'read') {
        questions = [...unit.ex29, ...shuffle(unit.extraFractions).slice(0, 3).map((v) => ({ value: v }))];
      } else {
        questions = shuffle([...unit.ex29.map((x) => x.value), ...unit.extraFractions])
          .slice(0, 8)
          .map((value) => ({ value }));
      }
      idx = 0;
      score = 0;
      correctCount = 0;
      finished = false;
      prepare();
      render();
      if (mode === 'slice') {
        setTimeout(() => VQ.audio.speak(unit.cards[questions[0].value].words, { force: true }), 260);
      }
    }

    function submitRead() {
      if (locked) return;
      const q = questions[idx];
      const c = unit.cards[q.value];
      const guess = norm(picked.map((id) => bank.find((x) => x.id === id)?.word).join(' '));
      if (!guess) return;
      const accepted = [norm(c.words), ...(c.alt ? [norm(c.alt)] : [])];
      const ok = accepted.includes(guess);
      locked = true;
      if (ok) {
        correctCount += 1;
        score += 25;
        VQ.state.masterNumber(c.value);
        VQ.state.addXP(12);
        VQ.state.recordAnswer(true, correctCount);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(correctCount, 6));
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: true, msg: `切法精准！${c.value} = ${c.words} (+25 分)` };
      } else {
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `num_frac_${c.value}`,
          kind: '分数工坊',
          prompt: `看图读分数：${c.value}`,
          answer: c.words,
          zh: c.tip,
          numValue: c.value
        });
        VQ.audio.wrong();
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: false, msg: `标准读法是「${c.words}」· ${c.tip}` };
      }
      render();
    }

    function submitSlice() {
      if (locked) return;
      const q = questions[idx];
      const c = unit.cards[q.value];
      const [need] = q.value.split('/').map(Number);
      const got = shadedSlices.size;
      const ok = got === need;
      locked = true;
      if (ok) {
        correctCount += 1;
        score += 30;
        VQ.state.masterNumber(c.value);
        VQ.state.addXP(12);
        VQ.state.recordAnswer(true, correctCount);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(correctCount, 6));
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: true, msg: `太棒啦！${c.words} 就是涂满 ${need} 块 (${c.value}) +30 分！` };
      } else {
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `num_slice_${c.value}`,
          kind: '分数切饼',
          prompt: `听词涂色：${c.words}`,
          answer: `${c.value} (${c.words})`,
          zh: c.tip,
          numValue: c.value
        });
        VQ.audio.wrong();
        VQ.audio.speak(c.words, { force: true });
        feedback = { ok: false, msg: `你涂了 ${got} 块，但 ${c.words} 应该涂 ${need} 块 (${c.value})！` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.88 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
        VQ.state.recordNumberStage('fractionStudio', stars, score);
        VQ.audio.fanfare();
        if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        render();
        return;
      }
      idx += 1;
      prepare();
      VQ.audio.whoosh();
      render();
      if (mode === 'slice') {
        setTimeout(() => VQ.audio.speak(unit.cards[questions[idx].value].words, { force: true }), 220);
      }
    }

    function interactivePizzaSVG(denom) {
      const r = 74;
      const cx = 86;
      const cy = 86;
      const wedges = Array.from({ length: denom }, (_, i) => {
        const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / denom;
        const a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / denom;
        const x0 = cx + r * Math.cos(a0);
        const y0 = cy + r * Math.sin(a0);
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const active = shadedSlices.has(i);
        return `<path class="pizza-wedge ${active ? 'is-on' : ''}" data-slice="${i}"
          d="M${cx},${cy} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0,1 ${x1.toFixed(2)},${y1.toFixed(2)} Z"
          fill="${active ? '#F38B1C' : '#FFFBF0'}" stroke="#1F2A33" stroke-width="3" stroke-linejoin="round"/>`;
      }).join('');
      return `
        <svg class="pizza-svg" width="186" height="186" viewBox="0 0 172 172" role="img" aria-label="点击披萨切片涂色">
          <circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="#E6B26B" stroke="#1F2A33" stroke-width="3.2"/>
          ${wedges}
          <circle cx="${cx}" cy="${cy}" r="16" fill="#FFF8EA" stroke="#1F2A33" stroke-width="2.5"/>
          <text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-size="12" font-weight="900" fill="#1F2A33">${shadedSlices.size}/${denom}</text>
        </svg>
      `;
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.88 ? 3 : ratio >= 0.65 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#ffe08a;">👑 终极关卡 · 分数工坊</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">🎉 恭喜拿下第二章「金槌认证」！</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">你已完成 DK Unit 02「Numbers」全套 2.5–2.9 互动挑战！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>通关题数</span></div>
            <div class="r-metric"><strong>${VQ.state.getCounts().numMasteredCount}/${unit.totalCards}</strong><span>金库掌握</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再玩一轮</button>
            <button class="btn btn-teal" type="button" id="btnGoVault">🏆 查看数字金库</button>
            <button class="btn btn-primary" type="button" id="btnBackU2End">🏛️ 返回拍卖主页</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const c = unit.cards[q.value];
      const [, denom] = q.value.split('/').map(Number);
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU2">← 返回</button>
              <div>
                <h2>🍰 分数工坊 · 2.9</h2>
                <small>双玩法 Boss 关：看披萨拼英语读法，或听英语亲手切披萨涂色！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="read" class="${mode === 'read' ? 'is-active' : ''}">📖 看图拼词</button>
                <button type="button" data-mode="slice" class="${mode === 'slice' ? 'is-active' : ''}">🍕 切饼实战</button>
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
                    <span>${q.example ? '📘 原书例题热身' : `工坊订单 ${idx + 1} / ${questions.length}`}</span>
                    <button class="btn btn-sm" type="button" id="btnSayFrac">🔊 ${mode === 'slice' ? '再听一遍订单' : '听读音提示'}</button>
                  </div>

                  ${
                    mode === 'read'
                      ? `
                        <div class="frac-boss-stage">
                          ${vis.fractionPieSVG(q.value, { size: 150, color: '#F38B1C' })}
                          <div class="frac-boss-num">${q.value}</div>
                        </div>
                        <p style="margin:0 0 10px;color:#51606d;font-weight:800;">拼出这块披萨对应的英文分数：</p>
                        <div class="word-build-tray">
                          ${
                            picked.length
                              ? picked
                                  .map((bid) => {
                                    const t = bank.find((x) => x.id === bid);
                                    return `<button class="btn btn-sm btn-dark" type="button" data-unpick="${bid}" ${locked ? 'disabled' : ''}>${t.word} ×</button>`;
                                  })
                                  .join('')
                              : `<span style="color:#8a97a2;font-weight:700;font-size:14px;">点选下方词块组成英文分数…</span>`
                          }
                        </div>
                        <div class="word-bank-row">
                          ${bank
                            .map((t) => `<button class="btn btn-sm ${t.used ? 'is-used-word' : ''}" type="button" data-pick="${t.id}" ${t.used || locked ? 'disabled' : ''}>${t.word}</button>`)
                            .join('')}
                        </div>
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-sm" type="button" id="btnClear" ${locked ? 'disabled' : ''}>重排</button>
                          <button class="btn btn-primary" type="button" id="btnSubmit" ${locked || !picked.length ? 'disabled' : ''}>提交订单 ✓</button>
                        </div>
                      `
                      : `
                        <div class="slice-prompt">
                          <span>请为顾客切出</span>
                          <strong>${c.words}</strong>
                        </div>
                        <div class="pizza-stage">${interactivePizzaSVG(denom)}</div>
                        <p style="margin:6px 0 14px;color:#51606d;font-weight:700;font-size:13.5px;">直接点击披萨扇形即可上色 / 取消上色（已选 <b>${shadedSlices.size}</b> / ${denom} 块）</p>
                        <button class="btn btn-primary btn-lg" type="button" id="btnSubmitSlice" ${locked ? 'disabled' : ''}>出炉交付 🍕</button>
                      `
                  }

                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          <button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '领取金槌章 →' : '下一单 →'}</button>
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
        container.querySelector('#btnGoVault').addEventListener('click', () => ctx.go('passport'));
        container.querySelector('#btnBackU2End').addEventListener('click', () => ctx.go('numbers'));
        return;
      }

      container.querySelector('#btnSayFrac')?.addEventListener('click', () => VQ.audio.speak(c.words, { force: true }));
      container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);

      if (mode === 'read') {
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
        container.querySelector('#btnSubmit')?.addEventListener('click', submitRead);
      } else {
        container.querySelectorAll('[data-slice]').forEach((el) => {
          el.addEventListener('click', () => {
            if (locked) return;
            const si = Number(el.dataset.slice);
            if (shadedSlices.has(si)) shadedSlices.delete(si);
            else shadedSlices.add(si);
            VQ.audio.pop();
            render();
          });
        });
        container.querySelector('#btnSubmitSlice')?.addEventListener('click', submitSlice);
      }
    }

    startRound('read');
    return () => VQ.audio.stopSpeak();
  };
})(window);
