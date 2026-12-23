/* =========================================================
   VocabQuest Engine — Audio (MP3 playback with Web Audio and speech fallbacks)
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});

  let ctx = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ['suspended', 'interrupted'].includes(ctx.state)) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type, volume, delay, slideTo) {
    if (!VQ.state || !VQ.state.get().sfxEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume || 0.12, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noiseBurst(duration, volume, filterFreq) {
    if (!VQ.state || !VQ.state.get().sfxEnabled) return;
    const ac = ensureCtx();
    if (!ac) return;
    const bufferSize = Math.floor(ac.sampleRate * duration);
    const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 900;
    const gain = ac.createGain();
    gain.gain.value = volume || 0.18;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  // Keep the original synth for browsers that cannot play the effect files.
  const synth = {
    click() {
      tone(520, 0.06, 'sine', 0.07, 0, 620);
    },

    flip() {
      tone(340, 0.08, 'triangle', 0.06, 0, 520);
    },

    pop() {
      tone(420, 0.09, 'sine', 0.09, 0, 760);
    },

    tick() {
      tone(880, 0.04, 'square', 0.03, 0, 640);
    },

    stamp() {
      noiseBurst(0.11, 0.22, 650);
      tone(145, 0.13, 'triangle', 0.18, 0, 55);
      tone(520, 0.09, 'sine', 0.06, 0.03, 660);
    },

    correct(combo) {
      const boost = Math.min((combo || 1) - 1, 6) * 45;
      tone(523.25 + boost, 0.13, 'triangle', 0.12, 0);
      tone(659.25 + boost, 0.15, 'triangle', 0.12, 0.07);
      tone(783.99 + boost, 0.22, 'sine', 0.11, 0.14);
    },

    wrong() {
      tone(220, 0.18, 'sawtooth', 0.08, 0, 175);
      tone(180, 0.22, 'sawtooth', 0.08, 0.1, 130);
    },

    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        tone(n, i === notes.length - 1 ? 0.55 : 0.16, 'triangle', 0.13, i * 0.095);
      });
      tone(1046.5, 0.5, 'sine', 0.08, 0.34);
    },

    whoosh() {
      noiseBurst(0.16, 0.1, 1400);
      tone(280, 0.14, 'sine', 0.04, 0, 560);
    }
  };

  // Fetch once per unit/accent, not once per tap. The original MP3 paths
  // still work during startup, offline via file://, and on a failed download.
  const packs = new Set();
  const clips = new Map();
  async function preload(name) {
    if (packs.has(name) || location.protocol === 'file:' || !URL.createObjectURL) return;
    packs.add(name);
    try {
      const response = await fetch('audio/packs/' + name + '.bin?v=sync1');
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const bytes = new Uint8Array(await response.arrayBuffer());
      const header = bytes.indexOf(10);
      if (header < 1) throw new Error('Missing clip index');
      const index = JSON.parse(new TextDecoder().decode(bytes.subarray(0, header)));
      let offset = header + 1;
      const entries = [];
      for (const [path, size] of index) {
        if (!Number.isSafeInteger(size) || size <= 0 || offset + size > bytes.length) {
          throw new Error('Invalid clip size');
        }
        entries.push([path, bytes.subarray(offset, offset + size)]);
        offset += size;
      }
      if (offset !== bytes.length) throw new Error('Invalid pack length');
      for (const [path, data] of entries) clips.set(path, data);
      primePlayers();
    } catch (err) {
      packs.delete(name);
      console.warn('Audio preload unavailable:', name, err.message);
    }
  }

  function sourceFor(path) {
    const data = clips.get(path);
    if (!data) return path;
    if (typeof data === 'string') return data;
    // Only materialize requested clips. Object URLs live with the page.
    const url = URL.createObjectURL(new Blob([data], {type: 'audio/mpeg'}));
    clips.set(path, url);
    return url;
  }

  function recording(text, lang) {
    const clean = String(text).replace(/\s*\/\s*(?:US|UK|ROI)\b|\s*\((?:UAE|US|UK|ROI)\)/gi, '').trim();
    const name = clean.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
    const accent = lang === 'en-US' ? 'us' : 'uk';
    return { path: 'audio/' + accent + '/' + name + '.mp3', clean };
  }

  // Keep only the current question and likely feedback loaded into media
  // elements. Loading a new blob at tap time can still stall WebKit.
  const primed = new Map();
  let nextWords = [];
  let nextCombo = 1;
  function primePlayers() {
    if (typeof root.Audio !== 'function') return;
    const lang = VQ.state.get().accent;
    const paths = new Set(['click','stamp','wrong','pop','correct' + nextCombo]
      .map(id => 'audio/sfx/' + id + '.mp3'));
    const words = nextWords.map(word => recording(word, lang).path);
    for (const path of words) paths.add(path);
    for (const path of primed.keys()) {
      if (!paths.has(path)) primed.delete(path);
    }
    for (const path of paths) {
      // On a cold connection, give the current word a head start while
      // its larger pack is still in flight. Never fetch the full deck twice.
      const first = path === words[0] && location.protocol !== 'file:';
      if (primed.has(path) || (!clips.has(path) && !first)) continue;
      const player = new Audio();
      player.preload = 'auto';
      player.src = sourceFor(path);
      primed.set(path, player);
    }
  }
  preload('sfx');

  // Reuse each media element across taps. Start play() in the gesture itself,
  // without waiting for fetch, timers or a speech voice list.
  function channel() {
    const regular = typeof root.Audio === 'function' ? new Audio() : null;
    let player = regular;
    let generation = 0;
    let timer;

    function stop() {
      generation++;
      clearTimeout(timer);
      if (!player) return;
      player.onplaying = player.onended = player.onerror = null;
      player.pause();
    }

    function play(path, rate, fallback, opts = {}, direct = false) {
      stop();
      if (!regular) return fallback();
      player = direct ? regular : primed.get(path) || regular;
      const current = generation;
      function failed(error) {
        if (generation !== current) return;
        stop();
        if (!direct && player.src.startsWith('blob:') && error?.name !== 'NotAllowedError') {
          primed.delete(path);
          clips.delete(path);
          return play(path, rate, fallback, opts, true);
        }
        fallback();
      }
      try {
        const ready = player !== regular && player.readyState >= 2 && !player.error;
        const src = ready ? player.src : direct ? path : sourceFor(path);
        player.dataset.clip = path;
        if (player.error || player.src !== new URL(src, document.baseURI).href) player.src = src;
        else if (player.currentTime > 0) player.currentTime = 0;
        player.defaultPlaybackRate = player.playbackRate = rate;
        player.onplaying = () => {
          clearTimeout(timer);
          opts.onStart?.();
        };
        player.onended = opts.onEnd || null;
        player.onerror = failed;
        timer = setTimeout(failed, 5000);
        player.play()?.catch(failed);
      } catch (_) {
        failed();
      }
    }
    return { play, stop };
  }

  const speech = channel();
  const effect = channel();
  const stamp = channel();
  let utterance = null;
  let finishSpeech = null;
  let lastWarning = 0;

  function warn() {
    if (Date.now() - lastWarning < 3000) return;
    lastWarning = Date.now();
    VQ.ui?.toast('播放受阻，请用 Safari 或 Chrome 打开，调高媒体音量后再点播放。');
  }

  function endSpeech() {
    const done = finishSpeech;
    finishSpeech = null;
    done?.();
  }

  function stopSpeak() {
    speech.stop();
    if (utterance) {
      utterance.onstart = utterance.onend = utterance.onerror = null;
      utterance = null;
      root.speechSynthesis.cancel();
    }
    endSpeech();
  }

  function readAloud(text, lang, opts) {
    function fail() {
      utterance = null;
      opts.onEnd?.();
      warn();
    }
    try {
      const voice = new root.SpeechSynthesisUtterance(text);
      utterance = voice;
      voice.lang = lang;
      voice.rate = opts.rate || 0.94;
      voice.onstart = opts.onStart || null;
      voice.onend = () => {
        utterance = null;
        opts.onEnd?.();
      };
      voice.onerror = fail;
      root.speechSynthesis.speak(voice);
    } catch (_) {
      fail();
    }
  }

  VQ.audio = {
    prime(words = [], combo = 1) {
      nextWords = words.filter(Boolean).slice(0, 9);
      nextCombo = Math.min(7, Math.max(1, combo));
      primePlayers();
    },

    prepare(unit) {
      primePlayers();
      preload('sfx');
      if (unit === 1 || unit === 2) {
        preload('u' + unit + (VQ.state.get().accent === 'en-US' ? '-us' : '-uk'));
      }
    },

    unlock() {
      // Request the media playback route on browsers with Audio Session support.
      try {
        if (navigator.audioSession && navigator.audioSession.type !== 'playback') {
          navigator.audioSession.type = 'playback';
        }
      } catch (_) { /* HTML audio works independently of this optional API. */ }
    },

    speak(text, opts = {}) {
      const st = VQ.state.get();
      if (!text || (!st.voiceEnabled && !opts.force)) return;
      stopSpeak();
      this.unlock();
      const lang = opts.lang || st.accent || 'en-GB';
      const { path, clean } = recording(text, lang);
      const rate = (opts.rate || 0.94) / 0.94;
      finishSpeech = opts.onEnd;
      const events = {onStart: opts.onStart, onEnd: endSpeech};
      if (opts.ttsOnly) {
        readAloud(clean, lang, events);
        return;
      }
      speech.play(path, rate, () => readAloud(clean, lang, events), events);
    },

    stopSpeak,

    stopEffects() {
      effect.stop();
      stamp.stop();
    }
  };

  for (const id of Object.keys(synth)) {
    VQ.audio[id] = (combo) => {
      if (!VQ.state.get().sfxEnabled) return;
      VQ.audio.unlock();
      const clip = id === 'correct' ? id + Math.min(7, Math.max(1, combo || 1)) : id;
      const output = id === 'stamp' ? stamp : effect;
      output.play('audio/sfx/' + clip + '.mp3', 1, () => {
        try {
          synth[id](combo);
          if (!ctx || ctx.state !== 'running') warn();
        } catch (_) { warn(); }
      });
    };
  }
})(window);
