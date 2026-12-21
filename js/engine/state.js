/* =========================================================
   VocabQuest Engine — Persistent Player State & Progress
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  const STORAGE_KEY = 'vocabquest_dk_v1';

  function defaultState() {
    return {
      xp: 0,
      bestCombo: 0,
      accent: 'en-GB',
      sfxEnabled: true,
      voiceEnabled: true,
      numberStars: {},
      stamps: {}, // countryId -> true
      nationalities: {}, // countryId -> true
      atlasVisited: {}, // countryId -> true
      stages: {
        flagDash: { stars: 0, bestScore: 0, plays: 0, cleared: false },
        wordGrid: { stars: 0, bestScore: 0, plays: 0, cleared: false },
        radioDispatch: { stars: 0, bestScore: 0, plays: 0, cleared: false },
        passportSorter: { stars: 0, bestScore: 0, plays: 0, cleared: false },
        boardingGate: { stars: 0, bestScore: 0, plays: 0, cleared: false }
      },
      reviewDeck: {}, // key -> { key, kind, prompt, answer, zh, countryId, misses, streak }
      badges: {}, // badgeId -> timestamp
      totalAnswered: 0,
      totalCorrect: 0,
      lastPlayed: null
    };
  }

  let state = load();
  const listeners = new Set();

  function load() {
    try {
      const raw = root.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        stamps: { ...base.stamps, ...(parsed.stamps || {}) },
        nationalities: { ...base.nationalities, ...(parsed.nationalities || {}) },
        atlasVisited: { ...base.atlasVisited, ...(parsed.atlasVisited || {}) },
        stages: {
          flagDash: { ...base.stages.flagDash, ...(parsed.stages?.flagDash || {}) },
          wordGrid: { ...base.stages.wordGrid, ...(parsed.stages?.wordGrid || {}) },
          radioDispatch: { ...base.stages.radioDispatch, ...(parsed.stages?.radioDispatch || {}) },
          passportSorter: { ...base.stages.passportSorter, ...(parsed.stages?.passportSorter || {}) },
          boardingGate: { ...base.stages.boardingGate, ...(parsed.stages?.boardingGate || {}) }
        },
        reviewDeck: { ...(parsed.reviewDeck || {}) },
        badges: { ...(parsed.badges || {}) }
      };
    } catch (_) {
      return defaultState();
    }
  }

  function save() {
    state.lastPlayed = Date.now();
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    listeners.forEach((fn) => {
      try {
        fn(state);
      } catch (_) {}
    });
  }

  function levelFromXP(xp) {
    // 100 XP per rank for smooth rewarding progression
    const levels = [
      { level: 1, title: '见习旅人', min: 0 },
      { level: 2, title: '护照新手', min: 100 },
      { level: 3, title: '边检专员', min: 250 },
      { level: 4, title: '航空领航', min: 450 },
      { level: 5, title: '洲际探险家', min: 700 },
      { level: 6, title: '环球大使', min: 1050 },
      { level: 7, title: '图鉴大师', min: 1500 }
    ];
    let cur = levels[0];
    let next = levels[1];
    for (let i = 0; i < levels.length; i++) {
      if (xp >= levels[i].min) {
        cur = levels[i];
        next = levels[i + 1] || null;
      }
    }
    const progress = next ? (xp - cur.min) / (next.min - cur.min) : 1;
    return { ...cur, next, progress: Math.max(0, Math.min(1, progress)) };
  }

  VQ.state = {
    get() {
      return state;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    getLevel() {
      return levelFromXP(state.xp);
    },

    getCounts() {
      const stampCount = Object.keys(state.stamps).length;
      const natCount = Object.keys(state.nationalities).length;
      const atlasCount = Object.keys(state.atlasVisited).length;
      const totalStars = Object.values(state.stages).reduce((s, x) => s + (x.stars || 0), 0);
      const clearedStages = Object.values(state.stages).filter((x) => x.cleared).length;
      const reviewCount = Object.keys(state.reviewDeck).length;
      return { stampCount, natCount, atlasCount, totalStars, clearedStages, reviewCount };
    },

    setPref(key, val) {
      state[key] = val;
      save();
    },

    addXP(amount) {
      if (!amount || amount <= 0) return;
      state.xp += Math.round(amount);
      save();
      this.checkBadges();
    },

    recordAnswer(isCorrect, combo) {
      state.totalAnswered += 1;
      if (isCorrect) state.totalCorrect += 1;
      if (combo && combo > state.bestCombo) state.bestCombo = combo;
      save();
      this.checkBadges();
    },

    unlockStamp(countryId) {
      if (!countryId) return false;
      const isNew = !state.stamps[countryId];
      state.stamps[countryId] = true;
      if (isNew) {
        state.xp += 12;
        save();
        this.checkBadges();
        if (VQ.ui && VQ.ui.toast) {
          const c = VQ.data.unit01.countriesById[countryId];
          if (c) VQ.ui.toast(`护照集章 +1：${c.shortName} (${c.zh})`, 'stamp');
        }
      }
      return isNew;
    },

    markAtlasVisited(countryId) {
      if (!countryId) return;
      const isNew = !state.atlasVisited[countryId];
      state.atlasVisited[countryId] = true;
      if (isNew) {
        state.xp += 5;
        save();
        this.checkBadges();
      }
    },

    masterNationality(countryId) {
      if (!countryId) return;
      const isNew = !state.nationalities[countryId];
      state.nationalities[countryId] = true;
      if (isNew) {
        state.xp += 10;
        save();
        this.checkBadges();
      }
    },

    recordNumberStage(id, stars) {
      const best = state.numberStars[id] || 0;
      if (stars <= best) return;
      state.numberStars[id] = stars;
      state.xp += 10 * (stars - best);
      save();
      this.checkBadges();
    },

    recordStage(stageId, score, stars) {
      const st = state.stages[stageId];
      if (!st) return;
      st.plays += 1;
      if (score > st.bestScore) st.bestScore = score;
      if (stars > st.stars) st.stars = stars;
      if (stars >= 1) st.cleared = true;
      save();
      this.checkBadges();
    },

    recordMistake(item) {
      // item: { key, kind, prompt, answer, zh, countryId }
      if (!item || !item.key) return;
      const prev = state.reviewDeck[item.key];
      state.reviewDeck[item.key] = {
        ...item,
        misses: (prev ? prev.misses : 0) + 1,
        streak: 0,
        lastSeen: Date.now()
      };
      save();
    },

    resolveMistake(key) {
      const item = state.reviewDeck[key];
      if (!item) return false;
      item.streak = (item.streak || 0) + 1;
      item.lastSeen = Date.now();
      if (item.streak >= 2) {
        delete state.reviewDeck[key];
        state.xp += 15;
        save();
        return true; // fully mastered
      }
      save();
      return false;
    },

    checkBadges() {
      const defs = (VQ.data && VQ.data.unit01 && VQ.data.unit01.badges) || [];
      const counts = this.getCounts();
      const newlyUnlocked = [];
      defs.forEach((b) => {
        if (state.badges[b.id]) return;
        if (b.check(state, counts)) {
          state.badges[b.id] = Date.now();
          state.xp += 25;
          newlyUnlocked.push(b);
        }
      });
      if (newlyUnlocked.length) {
        save();
        newlyUnlocked.forEach((b) => {
          if (VQ.ui && VQ.ui.toast) {
            VQ.ui.toast(`解锁徽章：${b.icon} ${b.title} (+25 XP)`, 'badge');
          }
        });
      }
    },

    reset() {
      state = defaultState();
      save();
    }
  };
})(window);
