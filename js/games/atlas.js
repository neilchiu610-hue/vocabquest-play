/* =========================================================
   VocabQuest — Interactive World Atlas & Suffix Codex
   Covers DK Unit 01 Modules 1.1 (33 Countries) & 1.2 (21 Nationalities)
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.games = VQ.games || {};

  VQ.games.atlas = function mountAtlas(container, ctx) {
    const unit = VQ.data.unit01;
    let tab = 'map'; // 'map' | 'suffix'
    let region = 'all';
    let activeId = 'cn';

    function renderInspector(countryId) {
      const c = unit.countriesById[countryId];
      if (!c) return '';
      const st = VQ.state.get();
      const isStamped = !!st.stamps[c.id];
      const natHTML = c.nationality
        ? `
          <div class="nat-box">
            <div class="label">1.2 国籍 / 语言 · ${c.suffix}</div>
            <div class="nat-word">${c.stem}<span class="ending">${c.ending}</span></div>
            <div style="font-size:12.5px;color:#51606d;font-weight:700;margin-bottom:8px;">${c.natZh}</div>
            <button class="btn btn-sm btn-primary" type="button" id="btnSpeakNat">🔊 听国籍：${c.nationality}</button>
          </div>
        `
        : `<div class="tip-box" style="background:#f4ebd8;border-color:#8a97a2;color:#3d4852;">本书 1.2 表未单独列出该国国籍词，重点掌握国家名与国旗识别！</div>`;

      return `
        <div class="inspector-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="pill-tag" style="background:${isStamped ? '#e3f7eb' : '#fff1dc'};">
              ${isStamped ? '✅ 已获护照章' : '👀 浏览图鉴'}
            </span>
            <span style="font-size:12px;color:#8a97a2;font-weight:800;">${unit.countries.findIndex((x) => x.id === c.id) + 1} / ${unit.countries.length}</span>
          </div>
          <div class="inspector-flag">${VQ.components.flagSVG(c.id)}</div>
          <h3>${c.name}</h3>
          <div class="inspector-zh">${c.zh}</div>
          <div style="display:flex;gap:8px;justify-content:center;margin-bottom:10px;">
            <button class="btn btn-sm btn-teal" type="button" id="btnSpeakCountry">🔊 朗读国家</button>
            <button class="btn btn-sm" type="button" id="btnSpeakSlow">🐢 慢速</button>
          </div>
          ${natHTML}
          ${c.tip ? `<div class="tip-box"><strong>记忆小贴士：</strong>${c.tip}</div>` : ''}
          <div style="display:flex;justify-content:space-between;gap:8px;margin-top:12px;">
            <button class="btn btn-sm" type="button" id="btnPrevCountry">← 上一个</button>
            <button class="btn btn-sm btn-dark" type="button" id="btnNextCountry">下一个 →</button>
          </div>
        </div>
      `;
    }

    function renderSuffixView() {
      const groups = ['-an', '-ian', '-ish', '-ese', '-i', 'special'];
      const natCountries = unit.nationalityOrder.map((id) => unit.countriesById[id]).filter(Boolean);
      return `
        <div class="card" style="padding:18px;margin-bottom:14px;background:linear-gradient(135deg,#fff,#fff6e6);">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <div>
              <h3 style="margin:0 0 4px;font-size:19px;">🧩 国籍变形后缀家族（共 21 组）</h3>
              <p style="margin:0;color:#51606d;font-size:13.5px;font-weight:700;">点击任意词卡即可听英音/美音朗读，并牢记红色高亮的词尾变化规律！</p>
            </div>
            <button class="btn btn-green btn-sm" type="button" id="btnJumpSorter">去「护照分拣台」实战 →</button>
          </div>
        </div>
        <div class="suffix-grid">
          ${groups
            .map((g) => {
              const meta = unit.suffixMeta[g];
              const list = natCountries.filter((c) => c.suffix === g);
              return `
                <div class="suffix-card" style="border-top:6px solid ${meta.color};">
                  <h4 style="color:${meta.color};">${meta.label} <span style="font-size:12px;color:#8a97a2;">(${list.length})</span></h4>
                  <p>${meta.desc}</p>
                  <div class="nat-chip-list">
                    ${list
                      .map(
                        (c) => `
                        <button class="nat-chip" type="button" data-nat="${c.id}">
                          <span style="display:flex;align-items:center;gap:7px;">
                            <span class="mini-flag">${VQ.components.flagSVG(c.id)}</span>
                            <span>${c.shortName.replace('United States (US)', 'US').replace('United Kingdom (UK)', 'UK')}</span>
                          </span>
                          <span style="color:${meta.color};font-weight:900;">${c.stem}<u style="color:#b43434;">${c.ending}</u></span>
                        </button>
                      `
                      )
                      .join('')}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    }

    function selectCountry(id, speak) {
      activeId = id;
      VQ.state.markAtlasVisited(id);
      if (speak) {
        const c = unit.countriesById[id];
        if (c) {
          VQ.audio.flip();
          VQ.audio.speak(c.name);
        }
      }
      render();
    }

    function render() {
      const counts = VQ.state.getCounts();
      const st = VQ.state.get();

      container.innerHTML = `
        <div class="game-shell" style="max-width:1120px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHub">← 返回</button>
              <div>
                <h2>📖 世界图鉴 · 1.1 & 1.2</h2>
                <small>点击地图国旗或后缀词卡，先熟悉发音与变形，再闯关拿三星！</small>
              </div>
            </div>
            <div class="game-hud">
              <span class="stat-pill">👀 已浏览 ${counts.atlasCount}/33</span>
              <div class="mode-switch">
                <button type="button" data-tab="map" class="${tab === 'map' ? 'is-active' : ''}">🗺️ 世界地图</button>
                <button type="button" data-tab="suffix" class="${tab === 'suffix' ? 'is-active' : ''}">🧩 国籍后缀表</button>
              </div>
            </div>
          </div>

          ${
            tab === 'map'
              ? `
                <div class="atlas-layout">
                  <div class="map-card">
                    <div class="region-tabs">
                      ${unit.regions
                        .map(
                          (r) =>
                            `<button class="region-tab ${region === r.id ? 'is-active' : ''}" type="button" data-region="${r.id}">${r.label}</button>`
                        )
                        .join('')}
                    </div>
                    <div class="world-map-wrap" id="atlasMapMount"></div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;font-size:12px;font-weight:800;color:#144d54;flex-wrap:wrap;gap:6px;">
                      <span>💡 提示：切换到「欧洲」可放大点击欧洲 12 国，绿色 ✓ 代表已通过闯关集章！</span>
                      <button class="btn btn-sm btn-primary" type="button" id="btnStartStage1">去「边境快检」闯关 →</button>
                    </div>
                  </div>
                  ${renderInspector(activeId)}
                </div>
              `
              : renderSuffixView()
          }
        </div>
      `;

      container.querySelector('#btnBackHub').addEventListener('click', () => ctx.go('hub'));
      container.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          tab = b.dataset.tab;
          render();
        });
      });

      if (tab === 'map') {
        container.querySelectorAll('[data-region]').forEach((b) => {
          b.addEventListener('click', () => {
            VQ.audio.click();
            region = b.dataset.region;
            render();
          });
        });
        VQ.components.renderWorldMap(container.querySelector('#atlasMapMount'), {
          region,
          activeId,
          stamped: st.stamps,
          visited: st.atlasVisited,
          onSelect: (id) => selectCountry(id, true)
        });
        const c = unit.countriesById[activeId];
        VQ.audio.prime([c.name, c.nationality]);
        container.querySelector('#btnSpeakCountry')?.addEventListener('click', () => VQ.audio.speak(c.name, { force: true }));
        container.querySelector('#btnSpeakSlow')?.addEventListener('click', () => VQ.audio.speak(c.name, { force: true, rate: 0.65 }));
        container.querySelector('#btnSpeakNat')?.addEventListener('click', () => {
          VQ.audio.speak(c.nationality, { force: true });
          VQ.state.masterNationality(c.id);
        });
        container.querySelector('#btnStartStage1')?.addEventListener('click', () => ctx.go('flagDash'));
        const idx = unit.countries.findIndex((x) => x.id === activeId);
        container.querySelector('#btnPrevCountry')?.addEventListener('click', () => {
          const nextIdx = (idx - 1 + unit.countries.length) % unit.countries.length;
          selectCountry(unit.countries[nextIdx].id, true);
        });
        container.querySelector('#btnNextCountry')?.addEventListener('click', () => {
          const nextIdx = (idx + 1) % unit.countries.length;
          selectCountry(unit.countries[nextIdx].id, true);
        });
      } else {
        container.querySelector('#btnJumpSorter')?.addEventListener('click', () => ctx.go('passportSorter'));
        container.querySelectorAll('[data-nat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const c = unit.countriesById[btn.dataset.nat];
            if (!c) return;
            VQ.audio.pop();
            VQ.audio.speak(`${c.name}. ${c.nationality}`, { force: true });
            VQ.state.masterNationality(c.id);
          });
        });
      }
    }

    VQ.state.markAtlasVisited(activeId);
    render();
    return () => VQ.audio.stopSpeak();
  };
})(window);
