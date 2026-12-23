/* =========================================================
   VocabQuest Unit 03 — Interactive Time Atlas & Labs (pp. 18–19)
   4 Tabs: 分类词卡 · 时间尺度列车 · 频率刻度盘 · 英美对照
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  VQ.games.timeAtlas = function mountTimeAtlas(container, ctx) {
    const unit = VQ.data.unit03;
    const vis = VQ.components.time;
    let tab = 'cards'; // 'cards' | 'scale' | 'freq' | 'ukus'
    let groupId = 'span';
    let scaleId = 'decade';
    let freqId = 'usually';

    function speakItem(item, rate) {
      if (!item) return;
      VQ.audio.pop();
      VQ.audio.speak(item.speak || item.word, { force: true, rate: rate || 0.94, ttsOnly: true });
      VQ.state.markTimeVisited(item.id);
    }

    function renderCards() {
      const grp = unit.groups.find((g) => g.id === groupId) || unit.groups[0];
      const list = unit.items.filter((x) => x.group === groupId);
      const st = VQ.state.get();
      return `
        <div class="num-group-tabs">
          ${unit.groups
            .map(
              (g) => `<button class="num-group-pill ${g.id === groupId ? 'is-active' : ''}" type="button" data-group="${g.id}" style="--gcol:${g.color};">${g.icon} ${g.short} <small>${g.ref}</small></button>`
            )
            .join('')}
        </div>
        <div class="tip-box" style="margin:12px 0 16px;background:${grp.bg};border-color:${grp.color};color:#1f2a33;">
          <strong>${grp.icon} ${grp.zh}（${grp.title} · 原书 ${grp.ref}）：</strong>${grp.rule}
        </div>
        <div class="num-card-grid">
          ${list
            .map((it) => {
              const mastered = !!st.timeMastered[it.id];
              return `
                <article class="num-atlas-card ${mastered ? 'is-mastered' : ''}" style="--gcol:${grp.color};">
                  ${mastered ? `<span class="num-check" title="已掌握">✓</span>` : ''}
                  <button class="num-atlas-main" type="button" data-say="${it.id}">
                    <div class="num-graphic">${vis.render(it)}</div>
                    <strong class="num-val" style="font-size:19px;">${it.word}</strong>
                    <span class="num-words" style="color:#51606d;font-size:12.5px;">${it.zh}</span>
                    ${it.alt ? `<span class="pill-tag" style="font-size:10.5px;">${it.alt}</span>` : ''}
                    ${it.tip ? `<em class="num-tip">${it.tip}</em>` : ''}
                  </button>
                  <div class="num-atlas-actions">
                    <button class="btn btn-sm" type="button" data-say-slow="${it.id}">🐢 慢速</button>
                  </div>
                </article>`;
            })
            .join('')}
        </div>
      `;
    }

    function renderScale() {
      const cur = unit.itemsById[scaleId] || unit.itemsById.decade;
      return `
        <div class="card pv-lab">
          <div style="text-align:center;max-width:680px;margin:0 auto;">
            <span class="pill-tag" style="background:#dcf4f6;">🚂 时间尺度列车 · 从分钟到千年</span>
            <h3 style="margin:10px 0 6px;font-size:24px;">按从小到大的顺序坐完这趟列车</h3>
            <p style="margin:0 0 12px;color:#51606d;font-weight:700;">点击任意站台听读音，对比 <b>decade (10年)</b>、<b>century (100年)</b> 与 <b>millennium (1000年)</b>！</p>
          </div>
          <div class="time-ladder">
            ${unit.scaleLadder
              .map((id, i) => {
                const it = unit.itemsById[id];
                return `
                  <button class="ladder-stop ${id === scaleId ? 'is-active' : ''}" type="button" data-scale="${id}">
                    ${vis.render(it)}
                    <strong>${i + 1}. ${it.word}</strong>
                    <small>${it.zh}</small>
                  </button>`;
              })
              .join('')}
          </div>
          <div class="pv-stage">
            <div class="tv-lg">${vis.render(cur)}</div>
            <div style="font-size:30px;font-weight:900;margin-top:6px;">${cur.word} <span style="font-size:18px;color:#51606d;">· ${cur.zh}</span></div>
            <div class="tip-box" style="max-width:560px;margin:12px auto;"><strong>站台笔记：</strong>${cur.tip}</div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-primary" type="button" data-say="${cur.id}">🔊 朗读</button>
              <button class="btn btn-teal" type="button" data-say-slow="${cur.id}">🐢 慢速跟读</button>
              <button class="btn" type="button" id="btnToCross">去「纵横时刻表」实战 →</button>
            </div>
          </div>
        </div>
      `;
    }

    function renderFreq() {
      const examples = {
        never: 'I am <b>never</b> late for the morning train.',
        sometimes: 'I <b>sometimes</b> walk to work in spring.',
        often: 'She <b>often</b> reads in the evening.',
        usually: 'He <b>usually</b> drinks tea in the morning.',
        always: 'The sun <b>always</b> rises in the morning.'
      };
      const cur = unit.itemsById[freqId] || unit.itemsById.usually;
      return `
        <div class="card pv-lab" style="background:linear-gradient(180deg,#fff,#f0f9ff);">
          <div style="text-align:center;max-width:680px;margin:0 auto;">
            <span class="pill-tag" style="background:#e0f2fe;">📊 频率副词刻度盘 · 原书 3.2</span>
            <h3 style="margin:10px 0 6px;font-size:24px;">五个蓝饼一眼分清频率高低</h3>
            <p style="margin:0;color:#51606d;font-weight:700;">从 0% 到 100%，点击任意圆饼听读音与地道例句！</p>
          </div>
          <div class="freq-meter-row">
            ${unit.freqLadder
              .map((id) => {
                const it = unit.itemsById[id];
                return `
                  <button class="freq-meter-btn ${id === freqId ? 'is-active' : ''}" type="button" data-freq="${id}">
                    ${vis.render(it)}
                    <strong style="display:block;font-size:16px;margin-top:6px;">${it.word}</strong>
                    <small style="color:#51606d;font-weight:800;">${it.short}%</small>
                  </button>`;
              })
              .join('')}
          </div>
          <div class="pv-stage">
            <div style="font-size:24px;font-weight:900;">${cur.word} <span style="color:#0284c7;">(${cur.short}%)</span></div>
            <p style="font-size:17px;margin:10px 0;">${examples[cur.id]}</p>
            <div class="tip-box" style="max-width:540px;margin:10px auto;"><strong>小贴士：</strong>${cur.tip}</div>
            <button class="btn btn-primary" type="button" data-say="${cur.id}">🔊 朗读单词</button>
          </div>
        </div>
      `;
    }

    function renderUkUs() {
      return `
        <div class="card" style="padding:20px;background:linear-gradient(135deg,#fff,#f2ebfb);">
          <h3 style="margin:0 0 6px;font-size:20px;">🇬🇧 / 🇺🇸 英美时间表达对照</h3>
          <p style="margin:0;color:#51606d;font-size:13.5px;font-weight:700;">原书 3.1 与 3.2 特别标出的英美差异，点击标签可听英音 / 美音对比！</p>
        </div>
        <div class="ukus-grid">
          ${unit.ukUsPairs
            .map(
              (p) => `
              <div class="ukus-card">
                <h4 style="margin:0;font-size:17px;">${p.title}</h4>
                <div class="ukus-pair">
                  <button class="btn btn-sm btn-teal" type="button" data-say-raw="${p.uk}" data-lang="en-GB">🇬🇧 UK: ${p.uk}</button>
                  <button class="btn btn-sm btn-primary" type="button" data-say-raw="${p.us}" data-lang="en-US">🇺🇸 US: ${p.us}</button>
                </div>
                <p style="margin:0;font-size:13px;color:#51606d;line-height:1.5;">${p.tip}</p>
              </div>`
            )
            .join('')}
        </div>
      `;
    }

    function render() {
      const counts = VQ.state.getCounts();
      const body = tab === 'cards' ? renderCards() : tab === 'scale' ? renderScale() : tab === 'freq' ? renderFreq() : renderUkUs();
      container.innerHTML = `
        <div class="game-shell" style="max-width:1120px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackU3">← 返回</button>
              <div>
                <h2>📅 时间图鉴 · 3.1 & 3.2</h2>
                <small>点击词卡听朗读（本章节自动使用浏览器原生英音/美音语音引擎）</small>
              </div>
            </div>
            <div class="game-hud">
              <span class="stat-pill">👀 已浏览 ${counts.timeVisitedCount}/${unit.totalCards}</span>
              <div class="mode-switch">
                <button type="button" data-tab="cards" class="${tab === 'cards' ? 'is-active' : ''}">🗂️ 分类词卡</button>
                <button type="button" data-tab="scale" class="${tab === 'scale' ? 'is-active' : ''}">🚂 尺度列车</button>
                <button type="button" data-tab="freq" class="${tab === 'freq' ? 'is-active' : ''}">📊 频率盘</button>
                <button type="button" data-tab="ukus" class="${tab === 'ukus' ? 'is-active' : ''}">🇬🇧/🇺🇸 对照</button>
              </div>
            </div>
          </div>
          ${body}
        </div>
      `;

      container.querySelector('#btnBackU3').addEventListener('click', () => ctx.go('timeExpress'));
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
      container.querySelectorAll('[data-scale]').forEach((b) => {
        b.addEventListener('click', () => {
          scaleId = b.dataset.scale;
          speakItem(unit.itemsById[scaleId]);
          render();
        });
      });
      container.querySelectorAll('[data-freq]').forEach((b) => {
        b.addEventListener('click', () => {
          freqId = b.dataset.freq;
          speakItem(unit.itemsById[freqId]);
          render();
        });
      });
      container.querySelectorAll('[data-say]').forEach((b) => {
        b.addEventListener('click', () => speakItem(unit.itemsById[b.dataset.say]));
      });
      container.querySelectorAll('[data-say-slow]').forEach((b) => {
        b.addEventListener('click', () => speakItem(unit.itemsById[b.dataset.saySlow], 0.65));
      });
      container.querySelectorAll('[data-say-raw]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.pop();
          VQ.audio.speak(b.dataset.sayRaw, { force: true, lang: b.dataset.lang, ttsOnly: true });
        });
      });
      container.querySelector('#btnToCross')?.addEventListener('click', () => ctx.go('timeCrossword'));
    }

    render();
    return () => VQ.audio.stopSpeak();
  };
})(window);
