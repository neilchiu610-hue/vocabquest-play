/* =========================================================
   VocabQuest Unit 02 Stage 02 — Spell Doctor (标签纠错 · 原书 2.6)
   Actually displays the misspelled tag (e.g. "fourty", "eightth")
   Modes: 选项抢修 (Pick Fix) OR 亲手重写 (Type Rewrite Pro)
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
    return String(s || '').toLowerCase().replace(/[^a-z\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function buildOptions(item) {
    const decoys = new Set([item.typo]);
    const extra = [
      item.answer.replace(/u/g, ''),
      item.answer + 'th',
      item.answer.replace('th', 'eth'),
      item.answer.replace('ie', 'y'),
      item.answer.replace('fif', 'fiv'),
      item.answer.replace('thir', 'three'),
      item.answer.replace('hundred', 'hundrid'),
      item.answer.replace('thousand', 'thousend'),
      item.answer.replace('eight', 'eightt')
    ];
    for (const d of shuffle(extra)) {
      if (decoys.size >= 2) break;
      if (d && norm(d) !== norm(item.answer)) decoys.add(d);
    }
    return shuffle([item.answer, ...Array.from(decoys).slice(0, 2)]);
  }

  VQ.games.spellDoctor = function mountSpellDoctor(container, ctx) {
    const unit = VQ.data.unit02;
    let pack = 'book'; // 'book' (exact 2.6) | 'extra' (bonus traps)
    let inputMode = 'pick'; // 'pick' | 'type'
    let questions = [];
    let idx = 0;
    let score = 0;
    let combo = 0;
    let correctCount = 0;
    let locked = false;
    let options = [];
    let typed = '';
    let feedback = null;
    let finished = false;
    let destroyed = false;

    function loadQuestion() {
      const q = questions[idx];
      options = buildOptions(q);
      typed = '';
      locked = false;
      feedback = null;
      VQ.audio.prime([q.answer]);
    }

    function startRound(newPack) {
      pack = newPack || pack;
      questions = pack === 'book' ? unit.ex26.slice() : shuffle([...unit.ex26.filter((x) => !x.example), ...unit.extraSpelling]).slice(0, 10);
      idx = 0;
      score = 0;
      combo = 0;
      correctCount = 0;
      finished = false;
      loadQuestion();
      render();
    }

    function judge(guess) {
      if (locked || finished) return;
      const q = questions[idx];
      const g = norm(guess);
      if (!g) return;
      const accepted = [norm(q.answer), ...(q.alt || []).map(norm)];
      const ok = accepted.includes(g);
      locked = true;

      if (ok) {
        combo += 1;
        correctCount += 1;
        const pts = (inputMode === 'type' ? 25 : 15) + Math.min(combo, 4) * 3;
        score += pts;
        VQ.state.masterNumber(q.value);
        VQ.state.addXP(inputMode === 'type' ? 10 : 7);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.stamp();
        VQ.audio.correct(Math.min(combo, 6));
        VQ.audio.speak(q.answer, { force: true });
        feedback = { ok: true, guess, msg: `修复成功！${q.typo} → ${q.answer} (+${pts} 分) · ${q.tip}` };
      } else {
        combo = 0;
        VQ.state.recordAnswer(false, 0);
        VQ.state.recordMistake({
          key: `num_spell_${q.value}`,
          kind: '标签纠错',
          prompt: `纠错：${q.value}（错写 ${q.typo}）`,
          answer: q.answer,
          zh: q.tip,
          numValue: q.value
        });
        VQ.audio.wrong();
        VQ.audio.speak(q.answer, { force: true });
        feedback = { ok: false, guess, msg: `再诊一次！正确拼写是「${q.answer}」· ${q.tip}` };
      }
      render();
    }

    function nextQ() {
      if (idx + 1 >= questions.length) {
        finished = true;
        const ratio = correctCount / questions.length;
        const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : correctCount >= 4 ? 1 : 0;
        VQ.state.recordNumberStage('spellDoctor', stars, score);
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
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : correctCount >= 4 ? 1 : 0;
      return `
        <div class="result-card">
          <div class="pill-tag" style="background:#fde8e8;">关卡 02 · 标签纠错</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '纠错神医！错别字无处遁形！' : '拍品标签已全部诊断完毕！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">想挑战更高难度？试试切换右上角「亲手重写」盲拼模式！</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${correctCount}/${questions.length}</strong><span>修复成功</span></div>
            <div class="r-metric"><strong>${inputMode === 'type' ? '盲拼' : '选项'}</strong><span>模式</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再修一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchPack">${pack === 'book' ? '🔥 挑战隐藏陷阱题' : '📘 回到原书 2.6'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">下一关：听声竞拍 →</button>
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
              <button class="btn btn-sm" type="button" id="btnBackU2">← 返回</button>
              <div>
                <h2>🩺 标签纠错 · 2.6</h2>
                <small>拍品标签被实习生拼错啦！找出并修正拼写错误（支持 1/2/3 与回车）</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-pack="book" class="${pack === 'book' ? 'is-active' : ''}">原书 2.6</button>
                <button type="button" data-pack="extra" class="${pack === 'extra' ? 'is-active' : ''}">陷阱加练</button>
              </div>
              <div class="mode-switch">
                <button type="button" data-imode="pick" class="${inputMode === 'pick' ? 'is-active' : ''}">⚡ 选项</button>
                <button type="button" data-imode="type" class="${inputMode === 'type' ? 'is-active' : ''}">⌨️ 重写</button>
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
                    <span>${q.example ? '📘 原书例题热身' : `病历标签 ${idx + 1} / ${questions.length}`}</span>
                    <button class="btn btn-sm" type="button" id="btnHearWord">🔊 听正确读音</button>
                  </div>

                  <div class="spell-tag-card">
                    <div class="spell-num">${q.value}</div>
                    <div class="spell-broken">
                      <small>❌ 原标签错写</small>
                      <del>${q.typo}</del>
                    </div>
                  </div>

                  <p style="margin:0 0 14px;color:#51606d;font-weight:800;">
                    ${inputMode === 'pick' ? '请选择唯一正确的英文拼写：' : '请亲手输入正确的英文拼写：'}
                  </p>

                  ${
                    inputMode === 'pick'
                      ? `
                        <div class="option-grid-3">
                          ${options
                            .map((opt, i) => {
                              let cls = 'choice-btn';
                              if (locked) {
                                if (norm(opt) === norm(q.answer)) cls += ' is-correct';
                                else if (opt === feedback?.guess) cls += ' is-wrong';
                              }
                              return `
                                <button class="${cls}" type="button" data-opt="${i}" ${locked ? 'disabled' : ''}>
                                  <span class="hotkey">${i + 1}</span>
                                  ${opt}
                                </button>`;
                            })
                            .join('')}
                        </div>
                      `
                      : `
                        <input class="type-input" id="spellInput" type="text" placeholder="输入正确拼写…" value="${typed.replace(/"/g, '&quot;')}" ${locked ? 'disabled' : ''} autocomplete="off" />
                        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                          <button class="btn btn-sm btn-coral" type="button" id="btnSpellHint">💡 提示规则</button>
                          <button class="btn btn-primary" type="button" id="btnSpellSubmit" ${locked ? 'disabled' : ''}>盖章确认 ✓</button>
                        </div>
                      `
                  }

                  ${
                    feedback
                      ? `
                        <div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:18px;">
                          <span>${feedback.ok ? '✅' : '❌'} ${feedback.msg}</span>
                          ${locked ? `<button class="btn btn-sm btn-dark" type="button" id="btnNextQ">${idx + 1 >= questions.length ? '查看诊断单 →' : '下一张 →'}</button>` : ''}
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
          if (inputMode === 'type') container.querySelector('#spellInput')?.focus();
        });
      });

      if (finished) {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(pack));
        container.querySelector('#btnSwitchPack').addEventListener('click', () => startRound(pack === 'book' ? 'extra' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('auctionEar'));
        return;
      }

      container.querySelector('#btnHearWord')?.addEventListener('click', () => VQ.audio.speak(q.answer, { force: true }));
      container.querySelector('#btnNextQ')?.addEventListener('click', nextQ);

      if (inputMode === 'pick') {
        container.querySelectorAll('[data-opt]').forEach((b) => {
          b.addEventListener('click', () => judge(options[Number(b.dataset.opt)]));
        });
      } else {
        const inp = container.querySelector('#spellInput');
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
        container.querySelector('#btnSpellSubmit')?.addEventListener('click', () => judge(typed));
        container.querySelector('#btnSpellHint')?.addEventListener('click', () => {
          feedback = { ok: true, msg: `规则提示：${q.tip}（首字母：${q.answer[0]}）` };
          VQ.audio.pop();
          render();
        });
      }
    }

    function onKey(e) {
      if (destroyed || finished || inputMode === 'type') return;
      if (!locked && ['1', '2', '3'].includes(e.key)) {
        const opt = options[Number(e.key) - 1];
        if (opt) judge(opt);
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
