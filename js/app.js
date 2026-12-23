/* =========================================================
   VocabQuest App Shell — Unified Multi-Chapter Router & Hub
   Supports Unit 01 (Countries & Nationalities) & Unit 02 (Numbers Auction)
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  const mainStage = document.getElementById('mainStage');
  let cleanupView = null;
  let currentRoute = 'hub';
  let activeUnit = location.hash === '#numbers' ? 2 : location.hash === '#time' ? 3 : 1;

  const U1_ROUTES = ['hub', 'atlas', 'flagDash', 'wordGrid', 'radioDispatch', 'passportSorter', 'boardingGate'];
  const U2_ROUTES = ['numbers', 'numAtlas', 'bidMatch', 'spellDoctor', 'auctionEar', 'priceBuilder', 'fractionStudio'];
  const U3_ROUTES = ['timeExpress', 'timeAtlas', 'stationFill', 'oddTicket', 'timeCrossword', 'stationRadio', 'wordChain'];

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

  // ---------- Persistent Chapter-Aware HUD Updater ----------
  function syncHUD() {
    const st = VQ.state.get();
    const lv = VQ.state.getLevel();
    const counts = VQ.state.getCounts();
    const isU2 = activeUnit === 2;
    const isU3 = activeUnit === 3;

    const brandSub = document.getElementById('brandSub');
    if (brandSub) brandSub.textContent = isU3 ? '英语图鉴大冒险 · 03' : isU2 ? '英语图鉴大冒险 · 02' : '英语图鉴大冒险 · 01';

    const navHub = document.getElementById('navHub');
    const navAtlas = document.getElementById('navAtlas');
    const navPassport = document.getElementById('navPassport');
    if (navHub) navHub.textContent = isU3 ? '🚂 列车主页' : isU2 ? '🏛️ 拍卖主页' : '🗺️ 冒险主页';
    if (navAtlas) navAtlas.textContent = isU3 ? '📅 时间图鉴' : isU2 ? '📚 数字图鉴' : '📖 世界图鉴';
    if (navPassport) navPassport.textContent = isU3 ? '🎟️ 车票与徽章' : isU2 ? '🏆 金库与徽章' : '🛂 护照与徽章';

    const lvEl = document.getElementById('hudLevel');
    if (lvEl) {
      lvEl.innerHTML = `<span class="hud-lv">Lv.${lv.level}</span><span class="hud-xp-num">${st.xp} XP</span>`;
    }

    const stampIco = document.getElementById('hudStampIcon');
    const stampEl = document.getElementById('hudStampNum');
    if (isU3) {
      if (stampIco) stampIco.textContent = '🎟️';
      if (stampEl) stampEl.textContent = `${counts.timeMasteredCount}/${VQ.data.unit03.totalCards}`;
    } else if (isU2) {
      if (stampIco) stampIco.textContent = '💰';
      if (stampEl) stampEl.textContent = `${counts.numMasteredCount}/${VQ.data.unit02.totalCards}`;
    } else {
      if (stampIco) stampIco.textContent = '🎫';
      if (stampEl) stampEl.textContent = `${counts.stampCount}/33`;
    }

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
      const inStageU1 = ['flagDash', 'wordGrid', 'radioDispatch', 'passportSorter', 'boardingGate'].includes(currentRoute);
      const inStageU2 = ['bidMatch', 'spellDoctor', 'auctionEar', 'priceBuilder', 'fractionStudio'].includes(currentRoute);
      const inStageU3 = ['stationFill', 'oddTicket', 'timeCrossword', 'stationRadio', 'wordChain'].includes(currentRoute);
      const isActive =
        (target === 'hub' && (currentRoute === 'hub' || currentRoute === 'numbers' || currentRoute === 'timeExpress' || inStageU1 || inStageU2 || inStageU3)) ||
        (target === 'atlas' && (currentRoute === 'atlas' || currentRoute === 'numAtlas' || currentRoute === 'timeAtlas')) ||
        (target === currentRoute);
      b.classList.toggle('is-active', isActive);
    });
  }

  function chapterStrip(unitNum) {
    const counts = VQ.state.getCounts();
    return `
      <div class="chapter-strip">
        <div class="chapter-pills" role="tablist" aria-label="切换章节">
          <button class="chapter-pill ${unitNum === 1 ? 'is-active' : ''}" type="button" data-go="hub">
            🛂 01 国家 <small>★ ${counts.totalStars}/15</small>
          </button>
          <button class="chapter-pill ${unitNum === 2 ? 'is-active' : ''}" type="button" data-go="numbers">
            🔨 02 数字 <small>★ ${counts.u2TotalStars}/15</small>
          </button>
          <button class="chapter-pill ${unitNum === 3 ? 'is-active' : ''}" type="button" data-go="timeExpress">
            ⏰ 03 时间 <small>★ ${counts.u3TotalStars}/15</small>
          </button>
        </div>
        <div class="chapter-summary-chip">
          <span>系列总星</span>
          <strong>★ ${counts.totalStars + counts.u2TotalStars + counts.u3TotalStars} / 45</strong>
          <span>·</span>
          <span>已开放 3 / 78 章</span>
        </div>
      </div>
    `;
  }

  function roadmapSection(unitNum) {
    const gs = VQ.series.themes[0];
    const otherThemes = VQ.series.themes.slice(1);
    return `
      <div class="section-head">
        <h2>📚 全书系列蓝图（12 大主题 · 78 单元 · 3,000+ 词）</h2>
        <p>统一数据驱动引擎，第 01–03 章均已完整嵌入同一套图鉴、成就与错题系统</p>
      </div>
      <section class="card" style="padding:18px;background:#fffdf8;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:15.5px;">${gs.icon} ${gs.zh} · ${gs.title}（Unit ${gs.range}）</strong>
          <span class="pill-tag" style="background:#fff1dc;">当前正在浏览：Unit 0${unitNum}</span>
        </div>
        <div class="series-grid">
          ${gs.units
            .map(
              (u) => `
              <div class="unit-mini ${u.status === 'live' ? 'is-live' : ''}" ${u.status === 'live' ? `data-go="${u.num === '03' ? 'timeExpress' : u.num === '02' ? 'numbers' : 'hub'}" role="button" tabindex="0"` : ''}>
                <div class="unit-mini-num">${u.num}</div>
                <div class="unit-mini-body">
                  <strong>${u.icon} ${u.zh}</strong>
                  <span>${u.status === 'live' ? '✅ 已上线 · 点击进入' : `规划玩法：${u.genre}`}</span>
                </div>
              </div>`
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
  }

  // ---------- Unit 01 Hub ----------
  function renderHub() {
    const unit = VQ.data.unit01;
    const st = VQ.state.get();
    const lv = VQ.state.getLevel();
    const counts = VQ.state.getCounts();
    const nextStage = unit.stages.find((s) => !st.stages[s.id]?.cleared) || unit.stages[0];

    mainStage.innerHTML = `
      ${chapterStrip(1)}
      <section class="hero">
        <div class="hero-main">
          <div class="hero-stamp-deco">UNIT 01<br/>APPROVED<br/>2026</div>
          <div>
            <div class="hero-kicker">🧭 DK 英语图鉴游戏系列 · 第 01 章</div>
            <h1>环球护照大冒险：<br/><span>国家与国籍</span></h1>
            <p class="hero-desc">
              把《English for Everyone: English Vocabulary Builder》原书 <b>pp. 10–13</b> 变成互动闯关！
              内置 <b>33 枚高清矢量国旗</b>、<b>21 组国籍变形规律</b>、<b>英美双口音原声</b> 与完整 <b>1.3–1.7 五大关卡</b>。
            </p>
          </div>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" type="button" data-go="${nextStage.id}">
              ${counts.clearedStages === 0 ? '🚀 开始闯关之旅' : `▶ 继续闯关：${nextStage.title}`}
            </button>
            <button class="btn btn-teal btn-lg" type="button" data-go="atlas">📖 先逛世界图鉴</button>
            <button class="btn" type="button" id="btnTestAudio">🔊 试听声音</button>
          </div>
        </div>

        <aside class="hero-passport">
          <div class="passport-top">
            <div>
              <div class="passport-emblem">PASSPORT · UNIT 01</div>
              <div class="passport-title">${lv.title}</div>
            </div>
            <span style="font-size:32px;">🛂</span>
          </div>
          <div class="passport-stats">
            <div class="p-stat"><strong>${counts.stampCount}/33</strong><span>国家印章</span></div>
            <div class="p-stat"><strong>${counts.totalStars}/15</strong><span>关卡星星</span></div>
            <div class="p-stat"><strong>${counts.natCount}/21</strong><span>国籍词掌握</span></div>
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
              </button>`;
          })
          .join('')}
      </section>
      ${roadmapSection(1)}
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

  // ---------- Unit 02 Hub (Same First-Class Structure!) ----------
  function renderNumbersHub() {
    const unit = VQ.data.unit02;
    const st = VQ.state.get();
    const lv = VQ.state.getLevel();
    const counts = VQ.state.getCounts();
    const nextStage = unit.stages.find((s) => !st.unit02Stages[s.id]?.cleared) || unit.stages[0];

    mainStage.innerHTML = `
      ${chapterStrip(2)}
      <section class="hero">
        <div class="hero-main hero-u2">
          <div class="hero-u2-art-wrap">${VQ.components.num.auctionEmblemSVG()}</div>
          <div style="position:relative;z-index:2;">
            <div class="hero-kicker" style="background:#0e9aa7;">🔨 DK 英语图鉴游戏系列 · 第 02 章</div>
            <h1>数字拍卖行：<br/><span style="color:#0a747e;">数字与计量</span></h1>
            <p class="hero-desc">
              把《English for Everyone: English Vocabulary Builder》原书 <b>pp. 14–17</b> 全面重构为互动闯关！
              内置 <b>${unit.totalCards} 张图解数字卡</b>、<b>数位拆解器</b>、<b>-teen/-ty 易混对决</b>、<b>切披萨工坊</b> 与 <b>2.5–2.9 五大挑战</b>。
            </p>
          </div>
          <div class="hero-actions" style="position:relative;z-index:2;">
            <button class="btn btn-primary btn-lg" type="button" data-go="${nextStage.id}">
              ${counts.u2ClearedStages === 0 ? '🔨 开始竞拍闯关' : `▶ 继续闯关：${nextStage.title}`}
            </button>
            <button class="btn btn-teal btn-lg" type="button" data-go="numAtlas">📚 先逛数字图鉴</button>
            <button class="btn" type="button" id="btnTestNumAudio">🔊 试听报价</button>
          </div>
        </div>

        <aside class="hero-passport hero-ledger">
          <div class="passport-top">
            <div>
              <div class="passport-emblem">AUCTION LEDGER · UNIT 02</div>
              <div class="passport-title">${counts.u2ClearedStages >= 5 ? '金牌数字拍卖师' : lv.title}</div>
            </div>
            <span style="font-size:32px;">🏆</span>
          </div>
          <div class="passport-stats">
            <div class="p-stat"><strong>${counts.numMasteredCount}/${unit.totalCards}</strong><span>金库掌握</span></div>
            <div class="p-stat"><strong>${counts.u2TotalStars}/15</strong><span>关卡星星</span></div>
            <div class="p-stat"><strong>${counts.u2ClearedStages}/5</strong><span>已通关数</span></div>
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
        <h2>🎮 第二章五大闯关 <span class="pill-tag" style="background:#dcf4f6;">已完成 ${counts.u2ClearedStages}/5</span></h2>
        <p>完整对应原书 2.5–2.9，每种题型均配备独立交互玩法与进阶挑战模式</p>
      </div>
      <section class="stage-grid">
        ${unit.stages
          .map((s) => {
            const p = st.unit02Stages[s.id] || { stars: 0, bestScore: 0 };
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
              </button>`;
          })
          .join('')}
      </section>
      ${roadmapSection(2)}
    `;

    mainStage.querySelector('#btnTestNumAudio').addEventListener('click', () => {
      VQ.audio.click();
      VQ.audio.speak('two hundred and fifty', { force: true });
      VQ.ui.toast('试听报价：250 — two hundred and fifty');
    });
    mainStage.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => {
        VQ.audio.click();
        go(el.dataset.go);
      });
    });
  }

  // ---------- Unit 03 Hub (Same First-Class Structure!) ----------
  function renderTimeHub() {
    const unit = VQ.data.unit03;
    const st = VQ.state.get();
    const lv = VQ.state.getLevel();
    const counts = VQ.state.getCounts();
    const nextStage = unit.stages.find((s) => !st.unit03Stages[s.id]?.cleared) || unit.stages[0];

    mainStage.innerHTML = `
      ${chapterStrip(3)}
      <section class="hero">
        <div class="hero-main hero-u3">
          <div class="hero-u3-art-wrap">${VQ.components.time.expressHeroSVG()}</div>
          <div style="position:relative;z-index:2;">
            <div class="hero-kicker" style="background:#7c52a5;">🚂 DK 英语图鉴游戏系列 · 第 03 章</div>
            <h1>时钟特快列车：<br/><span style="color:#5b21b6;">时间表达</span></h1>
            <p class="hero-desc">
              把《English for Everyone: English Vocabulary Builder》原书 <b>pp. 18–21</b> 变成火车站闯关！
              内置 <b>${unit.totalCards} 张高清矢量时间卡</b>、<b>尺度列车</b>、<b>频率刻度盘</b>、<b>8×8 纵横填字</b> 与 <b>3.3–3.7 切词链 Boss 关</b>。
            </p>
          </div>
          <div class="hero-actions" style="position:relative;z-index:2;">
            <button class="btn btn-primary btn-lg" type="button" data-go="${nextStage.id}">
              ${counts.u3ClearedStages === 0 ? '🚂 登车开始闯关' : `▶ 继续闯关：${nextStage.title}`}
            </button>
            <button class="btn btn-teal btn-lg" type="button" data-go="timeAtlas">📅 先逛时间图鉴</button>
            <button class="btn" type="button" id="btnTestTimeAudio">🔊 试听广播</button>
          </div>
        </div>

        <aside class="hero-passport hero-timetable">
          <div class="passport-top">
            <div>
              <div class="passport-emblem">TIMETABLE · UNIT 03</div>
              <div class="passport-title">${counts.u3ClearedStages >= 5 ? '特快黄金列车长' : lv.title}</div>
            </div>
            <span style="font-size:32px;">⏰</span>
          </div>
          <div class="passport-stats">
            <div class="p-stat"><strong>${counts.timeMasteredCount}/${unit.totalCards}</strong><span>已集车票</span></div>
            <div class="p-stat"><strong>${counts.u3TotalStars}/15</strong><span>关卡星星</span></div>
            <div class="p-stat"><strong>${counts.u3ClearedStages}/5</strong><span>已通关数</span></div>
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
        <h2>🎮 第三章五大闯关 <span class="pill-tag" style="background:#f2ebfb;">已完成 ${counts.u3ClearedStages}/5</span></h2>
        <p>完整对应原书 3.3–3.7，含 8×8 纵横填字与蛇形词链切割</p>
      </div>
      <section class="stage-grid">
        ${unit.stages
          .map((s) => {
            const p = st.unit03Stages[s.id] || { stars: 0, bestScore: 0 };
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
              </button>`;
          })
          .join('')}
      </section>
      ${roadmapSection(3)}
    `;

    mainStage.querySelector('#btnTestTimeAudio').addEventListener('click', () => {
      VQ.audio.click();
      VQ.audio.speak('millennium', { force: true, ttsOnly: true });
      VQ.ui.toast('试听播报：millennium（一千年）');
    });
    mainStage.querySelectorAll('[data-go]').forEach((el) => {
      el.addEventListener('click', () => {
        VQ.audio.click();
        go(el.dataset.go);
      });
    });
  }

  // ---------- Unified Passport / Vault / Ticket Wall & All-Chapter Badges ----------
  function renderPassport() {
    const u1 = VQ.data.unit01;
    const u2 = VQ.data.unit02;
    const u3 = VQ.data.unit03;
    const st = VQ.state.get();
    const counts = VQ.state.getCounts();
    let vaultTab = activeUnit === 3 ? 'u3' : activeUnit === 2 ? 'u2' : 'u1';

    function draw() {
      const allBadges = [...u1.badges, ...u2.badges, ...u3.badges];
      const unlockedCount = allBadges.filter((b) => !!st.badges[b.id]).length;

      mainStage.innerHTML = `
        <div class="game-shell" style="max-width:1080px;">
          <div class="game-top">
            <div class="game-title-grp">
              <button class="btn btn-sm" type="button" id="btnBackHome">← 返回</button>
              <div>
                <h2>${vaultTab === 'u3' ? '🎟️ 时间车票与全书徽章' : vaultTab === 'u2' ? '🏆 数字金库与全书徽章' : '🛂 我的护照与全书徽章'}</h2>
                <small>点击已解锁词条可重温读音，跨章节收集全部 21 枚成就！</small>
              </div>
            </div>
            <div class="game-hud">
              <div class="mode-switch">
                <button type="button" data-vtab="u1" class="${vaultTab === 'u1' ? 'is-active' : ''}">🛂 01 国旗</button>
                <button type="button" data-vtab="u2" class="${vaultTab === 'u2' ? 'is-active' : ''}">💰 02 数字</button>
                <button type="button" data-vtab="u3" class="${vaultTab === 'u3' ? 'is-active' : ''}">🎟️ 03 时间</button>
              </div>
              <button class="btn btn-sm btn-coral" type="button" id="btnResetProgress">重置存档</button>
            </div>
          </div>

          <div class="section-head" style="margin-top:8px;">
            <h2>🏅 全系列成就徽章 (${unlockedCount}/${allBadges.length})</h2>
          </div>
          <div class="badge-grid">
            ${allBadges
              .map((b) => {
                const unlocked = !!st.badges[b.id];
                return `
                  <div class="badge-card ${unlocked ? 'is-unlocked' : ''}">
                    <div class="badge-ico">${unlocked ? b.icon : '🔒'}</div>
                    <div>
                      <strong style="font-size:14.5px;">${b.title}</strong>
                      <div style="font-size:12px;color:#51606d;font-weight:700;margin-top:2px;">${b.desc}</div>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>

          ${
            vaultTab === 'u1'
              ? `
                <div class="section-head">
                  <h2>🌍 33 国护照印章墙</h2>
                  <p>已集齐 ${counts.stampCount} / 33 枚</p>
                </div>
                <div class="stamp-grid">
                  ${u1.countries
                    .map((c) => {
                      const earned = !!st.stamps[c.id];
                      return `
                        <div class="stamp-slot ${earned ? 'is-earned' : ''}" data-speak="${c.name}" style="cursor:pointer;">
                          ${VQ.components.flagSVG(c.id)}
                          <strong>${earned ? `✅ ${c.shortName}` : '???'}</strong>
                          <span>${c.zh}${c.nationality ? ` · ${earned ? c.nationality : '国籍未解锁'}` : ''}</span>
                        </div>`;
                    })
                    .join('')}
                </div>
              `
              : vaultTab === 'u2'
              ? `
                <div class="section-head">
                  <h2>💰 第二章数字收藏金库（已掌握 ${counts.numMasteredCount} / ${u2.totalCards}）</h2>
                  <p>已点亮的拍品排在前面，涵盖分数、百分数、小数、大数、序数与易错基数词</p>
                </div>
                <div class="stamp-grid">
                  ${u2.cardsList
                    .filter((c) => c.group !== 'cardinal' || [12, 13, 14, 15, 18, 19, 20, 30, 40, 50, 80, 90, 100].includes(Number(c.value)))
                    .sort((a, b) => {
                      const ea = st.numberMastered[a.value] ? 1 : 0;
                      const eb = st.numberMastered[b.value] ? 1 : 0;
                      if (ea !== eb) return eb - ea;
                      const order = { fraction: 0, percent: 1, decimal: 2, ordinal: 3, large: 4, cardinal: 5 };
                      return (order[a.group] ?? 9) - (order[b.group] ?? 9);
                    })
                    .map((c) => {
                      const earned = !!st.numberMastered[c.value];
                      return `
                        <div class="stamp-slot ${earned ? 'is-earned' : ''}" data-speak="${c.words}" style="cursor:pointer;">
                          <div class="vault-slot-visual">${VQ.components.num.numberMiniVisual(c.value)}</div>
                          <strong>${earned ? `✅ ${c.value}` : '未解锁'}</strong>
                          <span>${earned ? c.words : '去闯关点亮'}</span>
                        </div>`;
                    })
                    .join('')}
                </div>
              `
              : `
                <div class="section-head">
                  <h2>🎟️ 第三章时间车票墙（已集齐 ${counts.timeMasteredCount} / ${u3.totalCards}）</h2>
                  <p>已解锁车票置顶展示，点击即可重听发音</p>
                </div>
                <div class="stamp-grid">
                  ${u3.uniqueCards
                    .slice()
                    .sort((a, b) => (st.timeMastered[b.id] ? 1 : 0) - (st.timeMastered[a.id] ? 1 : 0))
                    .map((it) => {
                      const earned = !!st.timeMastered[it.id];
                      return `
                        <div class="stamp-slot ${earned ? 'is-earned' : ''}" data-speak-tts="${it.word}" style="cursor:pointer;">
                          <div class="vault-slot-visual tv-sm">${VQ.components.time.render(it)}</div>
                          <strong>${earned ? `✅ ${it.word}` : '未解锁'}</strong>
                          <span>${it.zh}</span>
                        </div>`;
                    })
                    .join('')}
                </div>
              `
          }
        </div>
      `;

      mainStage.querySelector('#btnBackHome').addEventListener('click', () => go(activeUnit === 3 ? 'timeExpress' : activeUnit === 2 ? 'numbers' : 'hub'));
      mainStage.querySelectorAll('[data-vtab]').forEach((b) => {
        b.addEventListener('click', () => {
          VQ.audio.click();
          vaultTab = b.dataset.vtab;
          draw();
        });
      });
      mainStage.querySelectorAll('[data-speak]').forEach((el) => {
        el.addEventListener('click', () => {
          VQ.audio.click();
          VQ.audio.speak(el.dataset.speak, { force: true });
        });
      });
      mainStage.querySelectorAll('[data-speak-tts]').forEach((el) => {
        el.addEventListener('click', () => {
          VQ.audio.click();
          VQ.audio.speak(el.dataset.speakTts, { force: true, ttsOnly: true });
        });
      });
      mainStage.querySelector('#btnResetProgress')?.addEventListener('click', () => {
        if (confirm('确定要清空所有章节的印章、数字金库、时间车票和徽章进度吗？')) {
          VQ.state.reset();
          VQ.ui.toast('进度已重置，重新出发！');
          draw();
        }
      });
    }

    draw();
  }

  // ---------- Unified Review Deck ----------
  function renderReview() {
    const u1 = VQ.data.unit01;
    const items = Object.values(VQ.state.get().reviewDeck);

    mainStage.innerHTML = `
      <div class="game-shell" style="max-width:980px;">
        <div class="game-top">
          <div class="game-title-grp">
            <button class="btn btn-sm" type="button" data-go="${activeUnit === 3 ? 'timeExpress' : activeUnit === 2 ? 'numbers' : 'hub'}">← 返回</button>
            <div>
              <h2>📒 跨章节错题复习本</h2>
              <small>Unit 01–03 答错的词都会自动收进这里，连续复习 2 次即可移出！</small>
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
                <button class="btn btn-primary" type="button" data-go="${activeUnit === 2 ? 'numbers' : 'flagDash'}">去闯关练习 →</button>
              </div>
            `
            : `
              <div class="review-list">
                ${items
                  .map((it) => {
                    const visual =
                      it.countryId && u1.countriesById[it.countryId]
                        ? `<div style="width:58px;flex-shrink:0;">${VQ.components.flagSVG(it.countryId)}</div>`
                        : it.numValue
                        ? `<div style="flex-shrink:0;">${VQ.components.num.numberMiniVisual(it.numValue)}</div>`
                        : it.timeId && VQ.data.unit03.itemsById[it.timeId]
                        ? `<div class="tv-sm" style="flex-shrink:0;">${VQ.components.time.render(it.timeId)}</div>`
                        : '';
                    const sayText = it.numValue && VQ.data.unit02.cards[it.numValue]
                      ? VQ.data.unit02.cards[it.numValue].words
                      : String(it.answer).replace(/\s*\(.*?\)/g, '').trim();
                    return `
                      <div class="review-item">
                        <div class="r-head">
                          <span class="pill-tag">${it.kind}</span>
                          <span style="font-size:12px;color:#b43434;font-weight:900;">错 ${it.misses} 次 · 连对 ${it.streak || 0}/2</span>
                        </div>
                        <div style="display:flex;align-items:center;gap:12px;">
                          ${visual}
                          <div>
                            <div style="font-size:12.5px;color:#51606d;font-weight:700;">${it.prompt}</div>
                            <div style="font-size:17px;font-weight:900;">${it.answer}</div>
                            <div style="font-size:12px;color:#51606d;font-weight:700;">${it.zh || ''}</div>
                          </div>
                        </div>
                        <div style="display:flex;gap:8px;margin-top:4px;">
                          <button class="btn btn-sm btn-teal" style="flex:1;" type="button" data-say="${sayText}">🔊 听读音</button>
                          <button class="btn btn-sm btn-green" style="flex:1;" type="button" data-master="${it.key}">✓ 我记住了</button>
                        </div>
                      </div>`;
                  })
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
    if (activeUnit === 1 || currentRoute === 'review') VQ.audio.prepare(1);
    if (activeUnit === 2 || currentRoute === 'review') VQ.audio.prepare(2);
  }

  // ---------- Router ----------
  function go(route) {
    VQ.audio.stopSpeak();
    if (typeof cleanupView === 'function') {
      cleanupView();
      cleanupView = null;
    }

    if (U1_ROUTES.includes(route)) activeUnit = 1;
    else if (U2_ROUTES.includes(route)) activeUnit = 2;
    else if (U3_ROUTES.includes(route)) activeUnit = 3;

    if (route === 'numbers' || route === 'hub' || route === 'timeExpress') {
      const hash = route === 'numbers' ? '#numbers' : route === 'timeExpress' ? '#time' : '';
      if (location.hash !== hash) history.replaceState(null, '', hash || location.href.split('#')[0]);
    }

    currentRoute = route;
    VQ.audio.prime(
      route === 'hub'
        ? ['Canada', 'Australian', 'South Korea']
        : route === 'numbers'
        ? ['two hundred and fifty', 'forty', 'three fifths']
        : []
    );
    prepareAudio();
    root.scrollTo({ top: 0, behavior: 'smooth' });
    const ctx = { go, activeUnit };

    if (route === 'hub') renderHub();
    else if (route === 'numbers') renderNumbersHub();
    else if (route === 'timeExpress') renderTimeHub();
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
    go(activeUnit === 3 ? 'timeExpress' : activeUnit === 2 ? 'numbers' : 'hub');
  });

  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      VQ.audio.unlock();
      VQ.audio.click();
      const target = btn.dataset.nav;
      if (target === 'hub') go(activeUnit === 3 ? 'timeExpress' : activeUnit === 2 ? 'numbers' : 'hub');
      else if (target === 'atlas') go(activeUnit === 3 ? 'timeAtlas' : activeUnit === 2 ? 'numAtlas' : 'atlas');
      else go(target);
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

  root.addEventListener('hashchange', () =>
    go(location.hash === '#numbers' ? 'numbers' : location.hash === '#time' ? 'timeExpress' : 'hub')
  );
  VQ.state.subscribe(syncHUD);
  go(location.hash === '#numbers' ? 'numbers' : location.hash === '#time' ? 'timeExpress' : 'hub');
})(window);
