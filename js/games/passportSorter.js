/* =========================================================
   VocabQuest Stage 04 — Passport Sorter (护照分拣台)
   Phase 1: Sort COUNTRIES vs NATIONALITIES (DK 1.6 exact + All 21 pairs)
   Phase 2: Match each Country to its Nationality & reveal Suffix Family!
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

  VQ.games.passportSorter = function mountPassportSorter(container, ctx) {
    const unit = VQ.data.unit01;
    let mode = 'book'; // 'book' (1.6: 5 pairs) | 'all' (1.2: 8 random pairs)
    let phase = 'sort'; // 'sort' | 'pair' | 'done'
    let queue = [];
    let pairs = []; // array of country objects
    let sortedCountries = [];
    let sortedNats = [];
    let score = 0;
    let mistakes = 0;
    let combo = 0;
    let feedback = null;
    let selectedCountry = null;
    let matchedIds = new Set();
    let destroyed = false;

    function startRound(newMode) {
      mode = newMode || mode;
      phase = 'sort';
      score = 0;
      mistakes = 0;
      combo = 0;
      feedback = null;
      selectedCountry = null;
      matchedIds = new Set();

      if (mode === 'book') {
        const pairIds = ['ru', 'gb', 'pl', 'pk', 'jp'];
        pairs = pairIds.map((id) => unit.countriesById[id]);
        // Pre-place Russia / Russian as DK 1.6 example!
        sortedCountries = ['Russia (例)'];
        sortedNats = ['Russian (例)'];
        queue = shuffle(unit.ex16.filter((x) => !x.example));
      } else {
        const chosen = shuffle(unit.nationalityOrder.map((id) => unit.countriesById[id])).slice(0, 7);
        pairs = chosen;
        sortedCountries = [];
        sortedNats = [];
        const items = [];
        chosen.forEach((c) => {
          items.push({ text: c.shortName, group: 'country', pairId: c.id });
          items.push({ text: c.nationality, group: 'nationality', pairId: c.id });
        });
        queue = shuffle(items);
      }
      render();
    }

    function handleSort(group) {
      if (phase !== 'sort' || !queue.length) return;
      const item = queue[0];
      const ok = item.group === group;

      if (ok) {
        queue.shift();
        combo += 1;
        score += 10 * Math.min(combo, 3);
        if (group === 'country') sortedCountries.push(item.text);
        else sortedNats.push(item.text);
        VQ.state.addXP(4);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.stamp();
        VQ.audio.speak(item.text);
        feedback = { ok: true, msg: `归类正确！${item.text} → ${group === 'country' ? '国家' : '国籍'}` };
        if (!queue.length) {
          setTimeout(() => {
            if (destroyed) return;
            phase = 'pair';
            feedback = { ok: true, msg: '分拣完成！进入第二阶段：把左边国家与右边国籍一一配对！' };
            VQ.audio.whoosh();
            render();
          }, 520);
        }
      } else {
        combo = 0;
        mistakes += 1;
        VQ.state.recordAnswer(false, 0);
        VQ.audio.wrong();
        feedback = {
          ok: false,
          msg: `不对哦！${item.text} 是${item.group === 'country' ? '「国家 Country」' : '「国籍 Nationality」'}，再试一次！`
        };
      }
      render();
    }

    function handlePairClick(kind, id) {
      if (phase !== 'pair' || matchedIds.has(id)) return;
      if (kind === 'country') {
        selectedCountry = id;
        VQ.audio.click();
        VQ.audio.speak(unit.countriesById[id].name);
        render();
        return;
      }
      if (!selectedCountry) {
        VQ.audio.click();
        feedback = { ok: false, msg: '请先点左侧一个国家，再点右侧对应的国籍！' };
        render();
        return;
      }
      if (selectedCountry === id) {
        const c = unit.countriesById[id];
        matchedIds.add(id);
        selectedCountry = null;
        combo += 1;
        score += 20;
        VQ.state.unlockStamp(id);
        VQ.state.masterNationality(id);
        VQ.state.addXP(8);
        VQ.state.recordAnswer(true, combo);
        VQ.audio.correct(Math.min(combo, 5));
        VQ.audio.speak(`${c.name}, ${c.nationality}`);
        feedback = { ok: true, msg: `配对成功！${c.shortName} → ${c.nationality}（后缀 ${c.suffix}）` };
        if (matchedIds.size === pairs.length) {
          phase = 'done';
          const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
          VQ.state.recordStage('passportSorter', score, stars);
          VQ.audio.fanfare();
          if (VQ.ui && VQ.ui.confetti) VQ.ui.confetti();
        }
      } else {
        mistakes += 1;
        combo = 0;
        VQ.state.recordAnswer(false, 0);
        VQ.audio.wrong();
        const c = unit.countriesById[selectedCountry];
        VQ.state.recordMistake({
          key: `nat_${c.id}`,
          kind: '国籍配对',
          prompt: `${c.name} 的国籍词`,
          answer: c.nationality,
          zh: c.natZh,
          countryId: c.id
        });
        feedback = { ok: false, msg: `配错啦！提示：${c.shortName} 的国籍词尾家族是 ${c.suffix}` };
      }
      render();
    }

    function renderResult() {
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      return `
        <div class="result-card">
          <div class="pill-tag">关卡 04 · 护照分拣台</div>
          <div class="result-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</div>
          <h2 style="margin:0 0 6px;font-size:28px;">${stars === 3 ? '完美分拣！后缀规律全掌握！' : '分拣与配对全部完成！'}</h2>
          <p style="margin:0;color:#51606d;font-weight:700;">本轮失误 ${mistakes} 次 · 已掌握 ${pairs.length} 组国家与国籍</p>
          <div class="result-metrics">
            <div class="r-metric"><strong>${score}</strong><span>本局得分</span></div>
            <div class="r-metric"><strong>${pairs.length}/${pairs.length}</strong><span>完成配对</span></div>
            <div class="r-metric"><strong>${mistakes}</strong><span>分拣失误</span></div>
          </div>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <button class="btn" type="button" id="btnReplay">🔄 再玩一轮</button>
            <button class="btn btn-teal" type="button" id="btnSwitchMode">${mode === 'book' ? '🧩 随机 7 组进阶' : '📘 回到原书 1.6'}</button>
            <button class="btn btn-primary" type="button" id="btnNextStage">终极关：环球登机口 →</button>
          </div>
        </div>
      `;
    }

    function renderSortPhase() {
      const cur = queue[0];
      return `
        <div class="sorter-arena">
          <div class="sort-bin bin-country" id="binCountry" role="button" tabindex="0">
            <h3>🌍 国家 COUNTRIES</h3>
            <small>按 ← 键 或拖到这里</small>
            <div class="sorted-list">
              ${sortedCountries.map((t) => `<span class="sorted-chip">${t}</span>`).join('')}
            </div>
          </div>

          <div class="conveyor-card">
            <div class="pill-tag">第一阶段 · 剩余 ${queue.length} 张</div>
            ${
              cur
                ? `
                  <div class="active-word-ticket" id="dragTicket" draggable="true">
                    ${cur.text}
                    <div style="font-size:12px;color:#8a97a2;margin-top:6px;font-weight:700;">拖动或用按钮分类</div>
                  </div>
                  <div style="display:flex;gap:8px;width:100%;">
                    <button class="btn btn-teal" style="flex:1;" type="button" id="btnSortCountry">← 国家</button>
                    <button class="btn btn-primary" style="flex:1;" type="button" id="btnSortNat">国籍 →</button>
                  </div>
                `
                : `<div style="font-size:20px;font-weight:900;color:#229954;">✅ 正在进入配对阶段…</div>`
            }
          </div>

          <div class="sort-bin bin-nat" id="binNat" role="button" tabindex="0">
            <h3>🧑‍🤝‍🧑 国籍 NATIONALITIES</h3>
            <small>按 → 键 或拖到这里</small>
            <div class="sorted-list">
              ${sortedNats.map((t) => `<span class="sorted-chip">${t}</span>`).join('')}
            </div>
          </div>
        </div>
        ${feedback ? `<div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:16px;">${feedback.ok ? '✅' : '❌'} ${feedback.msg}</div>` : ''}
      `;
    }

    function renderPairPhase() {
      const rightOrder = pairs
        .slice()
        .sort((a, b) => a.nationality.localeCompare(b.nationality));
      return `
        <div class="card" style="padding:20px;text-align:center;">
          <div class="pill-tag" style="background:#e3f7eb;">第二阶段 · 国家 ⇄ 国籍配对（${matchedIds.size}/${pairs.length}）</div>
          <p style="margin:10px 0 0;color:#51606d;font-weight:700;">先点左侧国家，再点右侧对应的国籍词，触发后缀家族解锁！</p>
          <div class="pair-board">
            <div class="pair-col">
              ${pairs
                .map((c) => {
                  const isMatched = matchedIds.has(c.id);
                  const isSel = selectedCountry === c.id;
                  return `
                    <button class="pair-tile ${isMatched ? 'is-matched' : ''} ${isSel ? 'is-selected' : ''}" type="button" data-pair-country="${c.id}" ${isMatched ? 'disabled' : ''}>
                      <span style="display:flex;align-items:center;gap:8px;">
                        <span style="width:28px;display:inline-block;">${VQ.components.flagSVG(c.id)}</span>
                        <span>${c.shortName}</span>
                      </span>
                      <span style="font-size:12px;color:#8a97a2;">${isMatched ? '✓' : c.zh}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
            <div class="pair-col">
              ${rightOrder
                .map((c) => {
                  const isMatched = matchedIds.has(c.id);
                  return `
                    <button class="pair-tile ${isMatched ? 'is-matched' : ''}" type="button" data-pair-nat="${c.id}" ${isMatched ? 'disabled' : ''}>
                      <span>${isMatched ? `${c.stem}<u style="color:#186f3c;">${c.ending}</u>` : c.nationality}</span>
                      <span class="pill-tag" style="font-size:11px;">${isMatched ? c.suffix : '?'}</span>
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
          ${feedback ? `<div class="feedback-banner ${feedback.ok ? 'ok' : 'no'}" style="margin-top:16px;">${feedback.ok ? '✅' : '❌'} ${feedback.msg}</div>` : ''}
        </div>
      `;
    }

    function render() {
      const upcoming = phase === 'sort' ? queue.slice(0, 2).map(x => x.text) : pairs.map(c => c.name);
      if (selectedCountry) {
        const c = unit.countriesById[selectedCountry];
        upcoming.unshift(c.name + ', ' + c.nationality);
      }
      VQ.audio.prime(upcoming, Math.min(combo + 1, 5));
      container.innerHTML = `
        <div class="game-shell">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHub">← 返回</button>
              <div>
                <h2>🗂️ 护照分拣台 · 1.6</h2>
                <small>先分拣「国家」与「国籍」，再完成配对连击（支持 ← → 快捷键）</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-mode="book" class="${mode === 'book' ? 'is-active' : ''}">原书 1.6</button>
                <button type="button" data-mode="all" class="${mode === 'all' ? 'is-active' : ''}">进阶 7 组</button>
              </div>
              <span class="stat-pill">⭐ ${score}</span>
            </div>
          </div>
          ${phase === 'done' ? renderResult() : phase === 'sort' ? renderSortPhase() : renderPairPhase()}
        </div>
      `;

      container.querySelector('#btnBackHub').addEventListener('click', () => ctx.go('hub'));
      container.querySelectorAll('[data-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          startRound(b.dataset.mode);
        });
      });

      if (phase === 'done') {
        container.querySelector('#btnReplay').addEventListener('click', () => startRound(mode));
        container.querySelector('#btnSwitchMode').addEventListener('click', () => startRound(mode === 'book' ? 'all' : 'book'));
        container.querySelector('#btnNextStage').addEventListener('click', () => ctx.go('boardingGate'));
      } else if (phase === 'sort') {
        container.querySelector('#btnSortCountry')?.addEventListener('click', () => handleSort('country'));
        container.querySelector('#btnSortNat')?.addEventListener('click', () => handleSort('nationality'));
        container.querySelector('#binCountry')?.addEventListener('click', () => handleSort('country'));
        container.querySelector('#binNat')?.addEventListener('click', () => handleSort('nationality'));

        const ticket = container.querySelector('#dragTicket');
        const binC = container.querySelector('#binCountry');
        const binN = container.querySelector('#binNat');
        if (ticket) {
          ticket.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', 'card'));
        }
        [
          [binC, 'country'],
          [binN, 'nationality']
        ].forEach(([el, grp]) => {
          if (!el) return;
          el.addEventListener('dragover', (e) => {
            e.preventDefault();
            el.classList.add('is-dragover');
          });
          el.addEventListener('dragleave', () => el.classList.remove('is-dragover'));
          el.addEventListener('drop', (e) => {
            e.preventDefault();
            el.classList.remove('is-dragover');
            handleSort(grp);
          });
        });
      } else {
        container.querySelectorAll('[data-pair-country]').forEach((b) => {
          b.addEventListener('click', () => handlePairClick('country', b.dataset.pairCountry));
        });
        container.querySelectorAll('[data-pair-nat]').forEach((b) => {
          b.addEventListener('click', () => handlePairClick('nat', b.dataset.pairNat));
        });
      }
    }

    function onKey(e) {
      if (destroyed || phase !== 'sort') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSort('country');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSort('nationality');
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
