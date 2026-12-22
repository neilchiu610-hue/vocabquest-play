/* =========================================================
   VocabQuest Unit 02 — Interactive Number Atlas & Labs
   Covers DK pp. 14–15 (2.1 Cardinals, 2.2 Ordinals, 2.3 Large, 2.4 F/D/%)
   4 Interactive Tabs: 分类词卡 · 数位拆解器 · 易混对决 · 分数可视化
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  VQ.games.numAtlas = function mountNumAtlas(container, ctx) {
    const unit = VQ.data.unit02;
    const vis = VQ.components.num;
    let tab = 'cards'; // 'cards' | 'place' | 'duel' | 'fraction'
    let groupId = 'cardinal';
    let pvValue = '3,089,342';
    let fracValue = '3/5';

    const fracChoices = Object.values(unit.cards)
      .filter((c) => c.group === 'fraction')
      .map((c) => c.value);

    function playWord(text, rate) {
      VQ.audio.pop();
      VQ.audio.speak(text, { force: true, rate: rate || 0.94 });
    }

    function renderCardsTab() {
      const grp = unit.groups.find((g) => g.id === groupId) || unit.groups[0];
      const list = unit.cardsList.filter((c) => c.group === groupId);
      if (groupId === 'large' && !list.find((c) => c.value === '100')) {
        list.unshift(unit.cards['100']);
      }
      const st = VQ.state.get();

      return `
        <div class="num-group-tabs">
          ${unit.groups
            .map(
              (g) => `
              <button class="num-group-pill ${g.id === groupId ? 'is-active' : ''}" type="button" data-group="${g.id}" style="--gcol:${g.color};">
                ${g.icon} ${g.short} <small>${g.ref}</small>
              </button>`
            )
            .join('')}
        </div>

        <div class="tip-box" style="margin:12px 0 16px;background:${grp.bg};border-color:${grp.color};color:#1f2a33;">
          <strong>${grp.icon} ${grp.zh}（${grp.title} · 原书 ${grp.ref}）：</strong>${grp.rule}
          <span style="display:inline-block;margin-left:6px;color:#51606d;font-weight:700;">点击卡片听发音，再点「慢速」跟读！</span>
        </div>

        <div class="num-card-grid">
          ${list
            .map((c) => {
              const mastered = !!st.numberMastered[c.value];
              let graphic = '';
              if (c.group === 'fraction') graphic = vis.fractionPieSVG(c.value, { size: 70 });
              else if (c.group === 'percent') graphic = vis.percentRingSVG(c.value, 60, grp.color);
              else if (c.group === 'ordinal') graphic = vis.ordinalBadge(c.value);
              else if (c.group === 'decimal') graphic = vis.decimalMeterSVG(c.value);

              return `
                <article class="num-atlas-card ${mastered ? 'is-mastered' : ''}" style="--gcol:${grp.color};">
                  ${mastered ? `<span class="num-check" title="已掌握">✓</span>` : ''}
                  <button class="num-atlas-main" type="button" data-say-card="${c.value}">
                    ${graphic ? `<div class="num-graphic">${graphic}</div>` : ''}
                    <strong class="num-val">${c.value}</strong>
                    <span class="num-words">🔊 ${c.words}</span>
                    ${c.tip ? `<em class="num-tip">${c.tip}</em>` : ''}
                  </button>
                  <div class="num-atlas-actions">
                    ${c.alt ? `<button class="btn btn-sm" type="button" data-say-alt="${c.value}">另读: ${c.alt}</button>` : ''}
                    <button class="btn btn-sm" type="button" data-say-slow="${c.value}">🐢 慢速</button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    }

    function renderPlaceTab() {
      const c = unit.cards[pvValue];
      return `
        <div class="card pv-lab">
          <div style="text-align:center;max-width:680px;margin:0 auto;">
            <span class="pill-tag" style="background:#e6f0ff;">🏦 数位拆解实验室 · 原书 2.3</span>
            <h3 style="margin:10px 0 6px;font-size:24px;">一眼读懂超大英文数字</h3>
            <p style="margin:0 0 16px;color:#51606d;font-weight:700;">选择任意拍品大数，观察 <b>Million / Thousand / Hundred</b> 三级色块拆解与 <b>and</b> 的位置！</p>
          </div>
          <div class="pv-samples">
            ${unit.placeValueSamples
              .map(
                (v) => `<button class="region-tab ${v === pvValue ? 'is-active' : ''}" type="button" data-pv="${v}">${v}</button>`
              )
              .join('')}
          </div>
          <div class="pv-stage">
            <div class="pv-big-num">${pvValue}</div>
            ${vis.placeValueHTML(pvValue)}
            <div class="pv-reading">${c.words}</div>
            <div class="tip-box" style="max-width:600px;margin:12px auto;">
              <strong>读法秘诀：</strong>${c.tip || '每三位逗号切开，逐组读完单位 million / thousand，注意 hundred 永不加 s！'}
            </div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:12px;">
              <button class="btn btn-primary" type="button" data-say-card="${pvValue}">🔊 正常朗读</button>
              <button class="btn btn-teal" type="button" data-say-slow="${pvValue}">🐢 0.7x 慢速跟读</button>
              <button class="btn" type="button" id="btnPvToBuild">去「报价拼装」实战 →</button>
            </div>
          </div>
        </div>
      `;
    }

    function renderDuelTab() {
      const pairs = unit.teenTyPairs.slice(0, 12);
      return `
        <div class="card" style="padding:20px;margin-bottom:14px;background:linear-gradient(135deg,#fff,#f2ebfb);">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div>
              <h3 style="margin:0 0 4px;font-size:20px;">⚔️ 易混音对决：-teen vs -ty 听力特训</h3>
              <p style="margin:0;color:#51606d;font-size:13.5px;font-weight:700;">逐个点击 A / B / C 对比重音位置和尾音 /n/，再去「听声竞拍」拿下 3 星！</p>
            </div>
            <button class="btn btn-plum btn-sm" type="button" id="btnDuelToEar">去「听声竞拍」挑战 →</button>
          </div>
        </div>
        <div class="duel-grid">
          ${pairs
            .map((row) => {
              return `
                <div class="duel-card">
                  ${row
                    .map((v) => {
                      const c = unit.cards[v];
                      if (!c) return '';
                      return `
                        <button class="duel-btn" type="button" data-say-card="${v}">
                          <strong>${v}</strong>
                          <span>🔊 ${c.words}</span>
                        </button>`;
                    })
                    .join('')}
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    function renderFractionTab() {
      const c = unit.cards[fracValue];
      const [a, b] = fracValue.split('/').map(Number);
      const pct = Math.round((a / b) * 1000) / 10;
      const dec = (a / b).toFixed(b === 8 ? 3 : 2).replace(/\.?0+$/, '');
      return `
        <div class="card frac-lab">
          <div class="frac-lab-grid">
            <div class="frac-lab-visual">
              ${vis.fractionPieSVG(fracValue, { size: 190, color: '#F38B1C' })}
              <div style="width:100%;max-width:260px;margin-top:14px;">
                ${vis.fractionBarSVG(fracValue, '#0E9AA7')}
              </div>
            </div>
            <div>
              <span class="pill-tag" style="background:#fff1dc;">🍰 分数可视化工作台 · 原书 2.4</span>
              <h3 style="margin:10px 0 6px;font-size:32px;">${fracValue} · ${c.words}</h3>
              <p style="margin:0 0 12px;color:#51606d;font-weight:700;">
                ≈ 小数 <b>${dec}</b> · 约占 <b>${pct}%</b> ${c.alt ? `· 也可说 <b>${c.alt}</b>` : ''}
              </p>
              <div class="tip-box">
                <strong>单复数规则：</strong>分子是 <b>${a}</b> ${a > 1 ? '（大于 1，分母必须加 <b>s</b>！）' : '（等于 1，分母用单数）'} · ${c.tip}
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin:14px 0 16px;">
                <button class="btn btn-primary" type="button" data-say-card="${fracValue}">🔊 听：${c.words}</button>
                ${c.alt ? `<button class="btn" type="button" data-say-alt="${fracValue}">另读：${c.alt}</button>` : ''}
                <button class="btn btn-teal" type="button" data-say-slow="${fracValue}">🐢 慢速</button>
              </div>
              <div class="frac-chip-grid">
                ${fracChoices
                  .map(
                    (fv) => `<button class="region-tab ${fv === fracValue ? 'is-active' : ''}" type="button" data-frac="${fv}">${fv}</button>`
                  )
                  .join('')}
              </div>
              <div style="margin-top:16px;">
                <button class="btn btn-dark btn-sm" type="button" id="btnFracToStudio">去「分数工坊」亲手切披萨 →</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function render() {
      const counts = VQ.state.getCounts();
      const body =
        tab === 'cards'
          ? renderCardsTab()
          : tab === 'place'
          ? renderPlaceTab()
          : tab === 'duel'
          ? renderDuelTab()
          : renderFractionTab();

      container.innerHTML = `
        <div class="game-shell" style="max-width:1120px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU2">← 返回</button>
              <div>
                <h2>📚 数字图鉴 · 2.1–2.4</h2>
                <small>点击词卡听英音/美音，也可切换数位拆解器、易混音对决和分数工作台！</small>
              </div>
            </div>
            <div class="game-hud">
              <span class="stat-pill">👀 已浏览 ${counts.numVisitedCount}/${unit.totalCards}</span>
              <div class="mode-switch">
                <button type="button" data-tab="cards" class="${tab === 'cards' ? 'is-active' : ''}">🔢 分类词卡</button>
                <button type="button" data-tab="place" class="${tab === 'place' ? 'is-active' : ''}">🏦 数位拆解</button>
                <button type="button" data-tab="duel" class="${tab === 'duel' ? 'is-active' : ''}">⚔️ 易混对决</button>
                <button type="button" data-tab="fraction" class="${tab === 'fraction' ? 'is-active' : ''}">🍰 分数工坊</button>
              </div>
            </div>
          </div>
          ${body}
        </div>
      `;

      container.querySelector('#btnBackU2').addEventListener('click', () => ctx.go('numbers'));
      container.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          tab = b.dataset.tab;
          render();
        });
      });
      container.querySelectorAll('[data-group]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          groupId = b.dataset.group;
          render();
        });
      });
      container.querySelectorAll('[data-pv]').forEach((b) => {
        b.addEventListener('click', () => {
          pvValue = b.dataset.pv;
          VQ.state.markNumberVisited(pvValue);
          playWord(unit.cards[pvValue].words);
          render();
        });
      });
      container.querySelectorAll('[data-frac]').forEach((b) => {
        b.addEventListener('click', () => {
          fracValue = b.dataset.frac;
          VQ.state.markNumberVisited(fracValue);
          playWord(unit.cards[fracValue].words);
          render();
        });
      });
      container.querySelectorAll('[data-say-card]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = b.dataset.sayCard;
          const card = unit.cards[val];
          if (!card) return;
          VQ.state.markNumberVisited(val);
          playWord(card.words);
        });
      });
      container.querySelectorAll('[data-say-alt]').forEach((b) => {
        b.addEventListener('click', () => {
          const card = unit.cards[b.dataset.sayAlt];
          if (card && card.alt) playWord(card.alt);
        });
      });
      container.querySelectorAll('[data-say-slow]').forEach((b) => {
        b.addEventListener('click', () => {
          const card = unit.cards[b.dataset.saySlow];
          if (card) playWord(card.words, 0.65);
        });
      });
      container.querySelector('#btnPvToBuild')?.addEventListener('click', () => ctx.go('priceBuilder'));
      container.querySelector('#btnDuelToEar')?.addEventListener('click', () => ctx.go('auctionEar'));
      container.querySelector('#btnFracToStudio')?.addEventListener('click', () => ctx.go('fractionStudio'));
    }

    render();
    return () => VQ.audio.stopSpeak();
  };
})(window);
