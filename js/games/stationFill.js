/* =========================================================
   VocabQuest Unit 03 Stage 01 — Station Fill (车站填词 · 原书 3.3)
   Fill missing letters using visual calendar clues (Tiles OR Typing)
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

  VQ.games.stationFill = function mountStationFill(container, ctx) {
    const unit = VQ.data.unit03;
    const vis = VQ.components.time;
    let pack = 'book'; // 'book' (3.3) | 'extra'
    let inputMode = 'tiles'; // 'tiles' | 'type'
    let questions = [];
    let idx = 0;
    let score = 0;
    let correctCount = 0;
    let locked = false;
    let feedback = null;
    let finished = false;
    let slots = []; // { target, fixed, ch, bankId }
    let bank = [];
    let typed = '';

    function prepare() {
      const q = questions[idx];
      slots = q.answer.split('').map((target, i) => {
        const masked = q.mask[i] === '_';
        return { target, fixed: !masked, ch: masked ? '' : target, bankId: null };
      });
      const needed = slots.filter((s) => !s.fixed).map((s) => s.target.toLowerCase());
      const decoys = shuffle('aeiourstlnmdy'.split('').filter((c) => !needed.includes(c))).slice(0, 3);
      bank = shuffle([...needed, ...decoys]).map((ch, id) => ({ id, ch, used: false }));
      typed = '';
      locked = false;
      feedback = null;
    }

    function startRound(newPack) {
      pack = newPack || pack;
      questions = pack === 'book' ? unit.ex33.slice() : shuffle([...unit.ex33.filter((x) => !x.example), ...unit.extraFill]).slice(0, 7);
      idx = 0;
      score = 0;
      correctCount = 0;
      finished = false;
      prepare();
      render();
    }

    function judge(raw) {
      if (locked) return;
      const q = questions[idx];
      const guess = String(raw || '').trim().toLowerCase();
      if (!guess) return;
      const ok = guess === q.answer.toLowerCase();
      locked = true;
      const masterKey = q.useId || q.itemId;
      if (ok) {
        correctCount += 1;
        const pts = inputMode === 'type' ? 25 : 18;
        score += pts;
        VQ.state.masterTime(masterKey);
        VQ.state.addXP(inputMode === 'type' ? 10 : 7);
        VQ.state.recordAnswer(true, correctCount);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(correctCount, 6));
        VQ.audio.speak(q.answer, { force: true, ttsOnly: true });
        feedback = { ok: true, msg: `车票核验通过！${q.answer} (+${pts} 分) · ${q.tip}` };
      } else {
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `time_fill_${q.answer.toLowerCase()}`,
          kind: '车站填词',
          prompt: `补全字母：${q.mask}`,
          answer: q.answer,
          zh: q.tip,
          timeId: q.itemId
        });
        VQ.audio.wrong();
        VQ.audio.speak(q.answer, { force: true, ttsOnly: true });
        feedback = { ok: false, msg: `差一点！正确拼写：${q.answer} · ${q.tip}` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : correctCount >= 3 ? 1 : 0;
        VQ.state.recordTimeStage('stationFill', stars, score);
        if (stars >= 2) {
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
        render();
        return;
      }
      idx += 1;
      prepare();
      VQ.audio.whoosh();
      render();
    }

    function renderResult() {
      const ratio = correctCount / questions.length;
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : correctCount >= 3 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#dcf4f6;">关卡 01 · 车站填词</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '拼词站长！全票无误！' : '本站检票完成！'}</h2>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>填对词数</span></div>
            <div class="r-metric"><strong>${pack === 'book' ? '3.3' : '进阶'}</strong><span>题组</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再玩一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchPack">${pack === 'book' ? '🔥 挑战进阶难词' : '📘 回到原书 3.3'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：异类快检 →</button>
          </div>
        </div>
      `;
    }

    function render() {
      const q = questions[idx];
      const item = unit.itemsById[q.itemId];
      const pct = Math.round(((idx + (locked ? 1 : 0)) / questions.length) * 100);
      const allFilled = slots.every((s) => !!s.ch);

      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU3">← 返回</button>
              <div>
                <h2>🧩 车站填词 · 3.3</h2>
                <small>看日历图标补全缺失字母，支持积木点填与键盘盲拼！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-pack="book" class="${pack === 'book' ? 'is-active' : ''}">原书 3.3</button>
                <button type="button" data-pack="extra" class="${pack === 'extra' ? 'is-active' : ''}">进阶难词</button>
              </div>
              <div class="mode-switch">
                <button type="button" data-imode="tiles" class="${inputMode === 'tiles' ? 'is-active' : ''}">🧩 积木</button>
                <button type="button" data-imode="type" class="${inputMode === 'type' ? 'is-active' : ''}">⌨️ 拼写</button>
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
                    <span>${q.example ? '📘 原书例题热身' : `第 ${idx + 1} / ${questions.length} 站`} · ${item?.zh || ''}</span>
                    <button class="btn btn-sm" type="button" id="btnHear">🔊 听读音提示</button>
                  </div>
                  <div class="tv-lg" style="margin:6px auto;">${vis.render(item)}</div>

                  ${
                    inputMode === 'tiles'
                      ? `
                        <div class="mask-word">
                          ${slots
                            .map((s, si) => {
                              if (s.fixed) return `<div class="mask-char">${s.ch}</div>`;
                              return `<div class="mask-char ${s.ch ? 'is-filled' : 'is-blank'}" data-slot="${si}">${s.ch || '?'}</div>`;
                            })
                            .join('')}
                        </div>
                        <div class="letter-bank">
                          ${bank
                            .map((b) => `<button class="letter-tile ${b.used ? 'is-used' : ''}" type="button" data-bank="${b.id}" ${b.used || locked ? 'disabled' : ''}>${b.ch}</button>`)
                            .join('')}
                        </div>
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-sm" type="button" id="btnClear" ${locked ? 'disabled' : ''}>重填</button>
                          <button class="btn btn-primary" type="button" id="btnSubmit" ${locked || !allFilled ? 'disabled' : ''}>核验车票 ✓</button>
                        </div>
                      `
                      : `
                        <div style="font-size:26px;font-weight:900;letter-spacing:0.18em;color:#0a747e;margin:10px 0;">${q.mask.replace(/_/g, ' _ ')}</div>
                        <input class="type-input" id="fillInput" type="text" placeholder="输入完整英文单词…" value="${typed.replace(/"/g, '&quot;')}" ${locked ? 'disabled' : ''} autocomplete="off" />
                        <button class="btn btn-primary" type="button" id="btnSubmit" ${locked ? 'disabled' : ''}>核验车票 ✓</button>
                      `
                  }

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
      container.querySelectorAll('[data-pack]').forEach((b) => b.addEventListener('click', () => { VQ.audio.click(); startRound(b.dataset.pack); }));
      container.querySelectorAll('[data-imode]').forEach((b) => b.addEventListener('click', () => {
        VQ.audio.click();
        inputMode = b.dataset.imode;
        render();
        if (inputMode === 'type') container.querySelector('#fillInput')?.focus();
      }));

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(pack));
        container.querySelector('#btnSwitchPack').addEventListener('click', () => startRound(pack === 'book' ? 'extra' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('oddTicket'));
        return;
      }

      container.querySelector('#btnHear')?.addEventListener('click', () => VQ.audio.speak(q.answer, { force: true, ttsOnly: true }));
      container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);

      if (inputMode === 'tiles') {
        container.querySelectorAll('[data-bank]').forEach((b) => b.addEventListener('click', () => {
          if (locked) return;
          const tile = bank.find((x) => x.id === Number(b.dataset.bank));
          const empty = slots.find((s) => !s.fixed && !s.ch);
          if (!tile || tile.used || !empty) return;
          tile.used = true;
          empty.bankId = tile.id;
          empty.ch = tile.ch;
          VQ.audio.pop();
          render();
        }));
        container.querySelectorAll('[data-slot]').forEach((sEl) => sEl.addEventListener('click', () => {
          if (locked) return;
          const s = slots[Number(sEl.dataset.slot)];
          if (!s || s.fixed || !s.ch) return;
          const tile = bank.find((x) => x.id === s.bankId);
          if (tile) tile.used = false;
          s.bankId = null;
          s.ch = '';
          VQ.audio.click();
          render();
        }));
        container.querySelector('#btnClear')?.addEventListener('click', () => {
          bank.forEach((b) => (b.used = false));
          slots.forEach((s) => { if (!s.fixed) { s.bankId = null; s.ch = ''; } });
          VQ.audio.click();
          render();
        });
        container.querySelector('#btnSubmit')?.addEventListener('click', () => judge(slots.map((s) => s.ch).join('')));
      } else {
        const inp = container.querySelector('#fillInput');
        if (inp) {
          inp.focus();
          inp.addEventListener('input', (e) => { typed = e.target.value; });
          inp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (locked) nextQ();
              else judge(typed);
            }
          });
        }
        container.querySelector('#btnSubmit')?.addEventListener('click', () => judge(typed));
      }
    }

    startRound('book');
    return () => VQ.audio.stopSpeak();
  };
})(window);
