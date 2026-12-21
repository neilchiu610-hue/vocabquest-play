/* =========================================================
   VocabQuest App Shell — Router, Hub, Passport, Review, FX
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  const mainStage = document.getElementById('mainStage');
  let cleanupView = null;
  let currentRoute = 'hub';
  let inNumbers = location.hash === '#numbers';

  // ---------- Toast & Confetti UI Helpers ----------
  VQ.ui = {
    toast(msg, kind) {
      const stack = document.getElementById('toastStack');
      if (!stack) return;
      const el = document.createElement('div');
      el.className = `toast ${kind ? `toast-${kind}` : ''}`;
      el.textContent = msg;
      stack.appendChild(el);
      setTimeout(() => {
        el.style.transition = 'opacity 0.25s, transform 0.25s';
        el.style.opacity = '0';
        el.style.transform = 'translateY(10px)';
        setTimeout(() => el.remove(), 260);
      }, 2800);
    },

    confetti() {
      const canvas = document.getElementById('fxCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = root.innerWidth;
      canvas.height = root.innerHeight;
      const colors = ['#F38B1C', '#0E9AA7', '#229954', '#E05252', '#FFD166', '#7C52A5'];
      const parts = Array.from({ length: 85 }, () => ({
        x: canvas.width * (0.2 + Math.random() * 0.6),
        y: canvas.height * 0.28,
        vx: (Math.random() - 0.5) * 11,
        vy: -5 - Math.random() * 9,
        w: 7 + Math.random() * 7,
        h: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.22,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      }));
      let frame = 0;
      function tick() {
        frame += 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        parts.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.28;
          p.rot += p.vr;
          p.life -= 0.014;
          if (p.life <= 0) return;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        });
        if (frame < 95) requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      tick();
    }
  };

  // ---------- Persistent HUD Updater ----------
  function syncHUD() {
    const st = VQ.state.get();
    const lv = VQ.state.getLevel();
    const counts = VQ.state.getCounts();

    const lvEl = document.getElementById('hudLevel');
    if (lvEl) {
      lvEl.innerHTML = `<span class="hud-lv">Lv.${lv.level}</span><span class="hud-xp-num">${st.xp} XP</span>`;
    }
    const stampEl = document.getElementById('hudStampNum');
    if (stampEl) stampEl.textContent = `${counts.stampCount}/33`;

    const badge = document.getElementById('reviewCountBadge');
    if (badge) {
      badge.textContent = String(counts.reviewCount);
      badge.classList.toggle('hidden', counts.reviewCount === 0);
    }

    const accentBtn = document.getElementById('btnAccent');
    if (accentBtn) accentBtn.textContent = st.accent === 'en-GB' ? 'UK' : 'US';

    const soundBtn = document.getElementById('btnSound');
    if (soundBtn) {
      soundBtn.textContent = st.sfxEnabled ? '🔊' : '🔇';
      soundBtn.classList.toggle('is-muted', !st.sfxEnabled);
    }

    document.querySelectorAll('[data-nav]').forEach((b) => {
      const target = b.dataset.nav;
      const isStage = ['numbers', 'flagDash', 'wordGrid', 'radioDispatch', 'passportSorter', 'boardingGate'].includes(currentRoute);
      const active = target === currentRoute || (target === 'hub' && isStage);
      b.classList.toggle('is-active', active);
    });
  }

  function chapters(active) {
    return `<nav class="unit-tabs" aria-label="选择章节">
      <button data-go="hub" aria-pressed="${!active}">01　国家与国籍</button>
      <button data-go="numbers" aria-pressed="${active}">02　数字拍卖行</button>
    </nav>`;
  }

  // ---------- Hub View ----------
  function renderHub() {
    const unit = VQ.data.unit01;
    const st = VQ.state.get();
    const lv = VQ.state.getLevel();
    const counts = VQ.state.getCounts();
    const gs = VQ.series.themes[0];
    const otherThemes = VQ.series.themes.slice(1);
    const totalStars = 15;

    const nextStage =
      unit.stages.find((s) => !st.stages[s.id]?.cleared) || unit.stages[0];

    mainStage.innerHTML = `
      ${chapters(false)}
      <section class="hero">
        <div class="hero-main">
          <div class="hero-stamp-deco">UNIT 01<br/>APPROVED<br/>2026</div>
          <div>
            <div class="hero-kicker">🧭 DK 英语图鉴游戏系列 · 第 01 章</div>
            <h1>环球护照大冒险：<br/><span>国家与国籍</span></h1>
            <p class="hero-desc">
              把《English for Everyone: English Vocabulary Builder》原书 <b>pp. 10–13</b> 变成真正好玩的互动闯关！
              内置 <b>33 枚高清矢量国旗</b>、<b>21 组国籍变形规律</b>、<b>英美双口音实时朗读</b> 与完整 <b>1.3–1.7 五大趣味关卡</b>。
            </p>
          </div>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" type="button" data-go="${nextStage.id}">
              ${counts.clearedStages === 0 ? '🚀 开始闯关之旅' : `▶ 继续闯关：${nextStage.title}`}
            </button>
            <button class="btn btn-teal btn-lg" type="button" data-go="atlas">
              📖 先逛世界图鉴
            </button>
            <button class="btn" type="button" id="btnTestAudio">🔊 试听声音</button>
          </div>
        </div>

        <aside class="hero-passport">
          <div class="passport-top">
            <div>
              <div class="passport-emblem">PASSPORT · VOCABQUEST</div>
              <div class="passport-title">${lv.title}</div>
            </div>
            <span style="font-size:32px;">🛂</span>
          </div>
          <div class="passport-stats">
            <div class="p-stat">
              <strong>${counts.stampCount}/33</strong>
              <span>国家印章</span>
            </div>
            <div class="p-stat">
              <strong>${counts.totalStars}/${totalStars}</strong>
              <span>关卡星星</span>
            </div>
            <div class="p-stat">
              <strong>${counts.natCount}/21</strong>
              <span>国籍词掌握</span>
            </div>
          </div>
          <div class="xp-bar-wrap">
            <div class="xp-bar-meta">
              <span>Lv.${lv.level} · ${st.xp} XP</span>
              <span>${lv.next ? `距 Lv.${lv.next.level} 还差 ${lv.next.min - st.xp} XP` : '已达最高头衔！'}</span>
            </div>
            <div class="xp-bar"><i style="width:${Math.round(lv.progress * 100)}%"></i></div>
          </div>
        </aside>
      </section>

      <div class="section-head">
        <h2>🎮 第一章五大闯关 <span class="pill-tag" style="background:#e3f7eb;">已完成 ${counts.clearedStages}/5</span></h2>
        <p>完整对应原书 1.3–1.7，通关可解锁隐藏成就与签证章</p>
      </div>
      <section class="stage-grid">
        ${unit.stages
          .map((s) => {
            const p = st.stages[s.id] || { stars: 0, bestScore: 0 };
            return `
              <button class="stage-card" type="button" data-go="${s.id}">
                <div class="stage-icon-row">
                  <span class="stage-icon" style="background:${s.color};">${s.icon}</span>
                  <span class="stage-ref">原书 ${s.ref}</span>
                </div>
                <h3>${s.num}. ${s.title}</h3>
                <div class="stage-en">${s.en}</div>
                <p class="stage-desc">${s.desc}</p>
                <div class="stage-footer">
                  <span class="stars">${[1, 2, 3].map((i) => `<span class="${i <= p.stars ? 'star-on' : 'star-off'}">★</span>`).join('')}</span>
                  <span class="stage-xp">${p.bestScore > 0 ? `最高 ${p.bestScore}` : s.xp}</span>
                </div>
              </button>
            `;
          })
          .join('')}
      </section>

      <div class="section-head">
        <h2>📚 全书系列蓝图（12 大主题 · 78 单元 · 3,000+ 词）</h2>
        <p>采用统一数据驱动引擎，第 02–78 章可按同套 JSON 模板持续上线</p>
      </div>
      <section class="card" style="padding:18px;background:#fffdf8;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:15.5px;">${gs.icon} ${gs.zh} · ${gs.title}（Unit ${gs.range}）</strong>
          <span class="pill-tag" style="background:#fff1dc;">已开放 Unit 01–02</span>
        </div>
        <div class="series-grid">
          ${gs.units
            .map(
              (u) => `
              <div class="unit-mini ${u.status === 'live' ? 'is-live' : ''}" ${u.status === 'live' ? `data-go="${u.num === '02' ? 'numbers' : 'atlas'}" role="button" tabindex="0"` : ''}>
                <div class="unit-mini-num">${u.num}</div>
                <div class="unit-mini-body">
                  <strong>${u.icon} ${u.zh}</strong>
                  <span>${u.status === 'live' ? '✅ 已上线 · 点击体验' : `规划玩法：${u.genre}`}</span>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
        <div class="theme-strip">
          ${otherThemes
            .map((t) => `<span class="theme-chip" title="${t.sample}">${t.icon} ${t.zh} <i>${t.range}</i></span>`)
            .join('')}
        </div>
      </section>
    `;

    mainStage.querySelector('#btnTestAudio').addEventListener('click', () => {
      VQ.audio.click();
      VQ.audio.speak('Canada', { force: true });
      VQ.ui.toast(VQ.state.get().sfxEnabled ? '试听提示音和 Canada（加拿大）' : '试听 Canada（加拿大），顶部可开启音效');
    });
    mainStage.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => {
        VQ.audio.click();
        go(el.dataset.go);
      });
    });
  }

  // ---------- Passport & Badges View ----------
  function renderPassport() {
    const unit = VQ.data.unit01;
    const st = VQ.state.get();
    const counts = VQ.state.getCounts();

    mainStage.innerHTML = `
      <div class="game-shell" style="max-width:1080px;">
        <div class="game-top">
          <div class="game-title-grp">
            <button class="btn btn-sm" type="button" data-go="hub">← 返回</button>
            <div>
              <h2>🛂 我的护照与成就徽章</h2>
              <small>点击已获得的印章可重温发音；灰色国旗需在闯关中答对解锁！</small>
            </div>
          </div>
          <div class="game-hud">
            <span class="stat-pill">🎫 ${counts.stampCount}/33</span>
            <button class="btn btn-sm btn-coral" type="button" id="btnResetProgress">重置存档</button>
          </div>
        </div>

        <div class="section-head" style="margin-top:8px;">
          <h2>🏅 成就徽章 (${Object.keys(st.badges).length}/${unit.badges.length})</h2>
        </div>
        <div class="badge-grid">
          ${unit.badges
            .map((b) => {
              const unlocked = !!st.badges[b.id];
              return `
                <div class="badge-card ${unlocked ? 'is-unlocked' : ''}">
                  <div class="badge-ico">${unlocked ? b.icon : '🔒'}</div>
                  <div>
                    <strong style="font-size:15px;">${b.title}</strong>
                    <div style="font-size:12.5px;color:#51606d;font-weight:700;margin-top:2px;">${b.desc}</div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="section-head">
          <h2>🌍 33 国护照印章墙</h2>
          <p>已集齐 ${counts.stampCount} / 33 枚</p>
        </div>
        <div class="stamp-grid">
          ${unit.countries
            .map((c) => {
              const earned = !!st.stamps[c.id];
              return `
                <div class="stamp-slot ${earned ? 'is-earned' : ''}" data-speak="${c.name}" style="cursor:pointer;">
                  ${VQ.components.flagSVG(c.id)}
                  <strong>${earned ? `✅ ${c.shortName}` : '???'}</strong>
                  <span>${c.zh}${c.nationality ? ` · ${earned ? c.nationality : '国籍未解锁'}` : ''}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    mainStage.querySelector('[data-go="hub"]')?.addEventListener('click', () => go(inNumbers ? 'numbers' : 'hub'));
    mainStage.querySelectorAll('[data-speak]').forEach((el) => {
      el.addEventListener('click', () => {
        VQ.audio.click();
        VQ.audio.speak(el.dataset.speak, { force: true });
      });
    });
    mainStage.querySelector('#btnResetProgress')?.addEventListener('click', () => {
      if (confirm('确定要清空所有印章、分数和徽章进度吗？')) {
        VQ.state.reset();
        VQ.ui.toast('进度已重置，重新出发！');
        renderPassport();
      }
    });
  }

  // ---------- Review Deck View ----------
  function renderReview() {
    const unit = VQ.data.unit01;
    const items = Object.values(VQ.state.get().reviewDeck);

    mainStage.innerHTML = `
      <div class="game-shell" style="max-width:980px;">
        <div class="game-top">
          <div class="game-title-grp">
            <button class="btn btn-sm" type="button" data-go="${inNumbers ? 'numbers' : 'hub'}">← 返回</button>
            <div>
              <h2>📒 错题复习本</h2>
              <small>闯关中答错的词会自动收进这里，连续答对 2 次即可移出！</small>
            </div>
          </div>
          <span class="stat-pill">待复习：${items.length}</span>
        </div>

        ${
          items.length === 0
            ? `
              <div class="result-card">
                <div style="font-size:52px;margin-bottom:8px;">✨</div>
                <h3 style="margin:0 0 8px;font-size:22px;">错题本空空如也！</h3>
                <p style="margin:0 0 18px;color:#51606d;font-weight:700;">目前没有需要攻克的错题，快去挑战下一关吧！</p>
                <button class="btn btn-primary" type="button" data-go="${inNumbers ? 'numbers' : 'flagDash'}">去闯关练习 →</button>
              </div>
            `
            : `
              <div class="review-list">
                ${items
                  .map(
                    (it) => `
                    <div class="review-item">
                      <div class="r-head">
                        <span class="pill-tag">${it.kind}</span>
                        <span style="font-size:12px;color:#b43434;font-weight:900;">错 ${it.misses} 次 · 连对 ${it.streak || 0}/2</span>
                      </div>
                      <div style="display:flex;align-items:center;gap:12px;">
                        ${it.countryId && unit.countriesById[it.countryId] ? `<div style="width:58px;flex-shrink:0;">${VQ.components.flagSVG(it.countryId)}</div>` : ''}
                        <div>
                          <div style="font-size:12.5px;color:#51606d;font-weight:700;">${it.prompt}</div>
                          <div style="font-size:18px;font-weight:900;">${it.answer}</div>
                          <div style="font-size:12.5px;color:#51606d;font-weight:700;">${it.zh || ''}</div>
                        </div>
                      </div>
                      <div style="display:flex;gap:8px;margin-top:4px;">
                        <button class="btn btn-sm btn-teal" style="flex:1;" type="button" data-say="${it.answer}">🔊 听读音</button>
                        <button class="btn btn-sm btn-green" style="flex:1;" type="button" data-master="${it.key}">✓ 我记住了</button>
                      </div>
                    </div>
                  `
                  )
                  .join('')}
              </div>
            `
        }
      </div>
    `;

    mainStage.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => go(el.dataset.go));
    });
    mainStage.querySelectorAll('[data-say]').forEach((el) => {
      el.addEventListener('click', () => VQ.audio.speak(el.dataset.say, { force: true }));
    });
    mainStage.querySelectorAll('[data-master]').forEach((el) => {
      el.addEventListener('click', () => {
        const done = VQ.state.resolveMistake(el.dataset.master);
        VQ.audio.correct(done ? 3 : 1);
        VQ.ui.toast(done ? '🎉 已彻底掌握，移出错题本 (+15 XP)' : '👍 进度 +1/2，再复习一次即可移出！');
        renderReview();
      });
    });
  }

  function prepareAudio() {
    if (currentRoute !== 'numbers') VQ.audio.prepare(1);
    if (currentRoute === 'numbers' || currentRoute === 'review') VQ.audio.prepare(2);
  }

  // ---------- Router ----------
  function go(route) {
    VQ.audio.stopSpeak();
    if (typeof cleanupView === 'function') {
      cleanupView();
      cleanupView = null;
    }
    if (route === 'numbers' || route === 'hub') {
      inNumbers = route === 'numbers';
      const hash = inNumbers ? '#numbers' : '';
      if (location.hash !== hash) history.replaceState(null, '', hash || location.href.split('#')[0]);
    }
    currentRoute = route;
    VQ.audio.prime(route === 'hub' ? ['Canada', 'Australian', 'South Korea'] : []);
    prepareAudio();
    root.scrollTo({ top: 0, behavior: 'smooth' });
    const ctx = { go, chapters };

    if (route === 'hub') renderHub();
    else if (route === 'passport') renderPassport();
    else if (route === 'review') renderReview();
    else if (VQ.games[route]) cleanupView = VQ.games[route](mainStage, ctx) || null;
    else renderHub();

    syncHUD();
  }

  // ---------- Wire Global Shell Controls ----------
  document.getElementById('btnHome').addEventListener('click', () => {
    VQ.audio.unlock();
    VQ.audio.click();
    go('hub');
  });

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      VQ.audio.unlock();
      VQ.audio.click();
      go(inNumbers && btn.dataset.nav === 'hub' ? 'numbers' : btn.dataset.nav);
    });
  });

  document.getElementById('btnAccent').addEventListener('click', () => {
    VQ.audio.unlock();
    const cur = VQ.state.get().accent;
    const next = cur === 'en-GB' ? 'en-US' : 'en-GB';
    VQ.audio.stopSpeak();
    VQ.state.setPref('accent', next);
    prepareAudio();
    VQ.audio.click();
    VQ.ui.toast(`语音已切换为：${next === 'en-GB' ? '英式英语 UK' : '美式英语 US'}`);
  });

  document.getElementById('btnSound').addEventListener('click', () => {
    const next = !VQ.state.get().sfxEnabled;
    VQ.state.setPref('sfxEnabled', next);
    if (next) VQ.audio.click();
    else VQ.audio.stopEffects();
  });

  root.addEventListener('hashchange', () => go(location.hash === '#numbers' ? 'numbers' : 'hub'));
  VQ.state.subscribe(syncHUD);
  go(inNumbers ? 'numbers' : 'hub');
})(window);
