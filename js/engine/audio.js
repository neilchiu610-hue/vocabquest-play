/* =========================================================
   VocabQuest Engine — Audio (Web Audio SFX + Speech TTS)
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});

  let ctx = null;
  let voices = [];

  function ensureCtx() {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function loadVoices() {
    if (!('speechSynthesis' in root)) return;
    voices = root.speechSynthesis.getVoices() || [];
  }

  if ('speechSynthesis' in root) {
    loadVoices();
    root.speechSynthesis.onvoiceschanged = loadVoices;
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

  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    const target = (lang || 'en-GB').toLowerCase();
    const exact = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === target);
    const preferred = exact.find((v) =>
      /samantha|daniel|serena|martha|karen|moira|oliver|google|natural|enhanced/i.test(v.name)
    );
    if (preferred) return preferred;
    if (exact.length) return exact[0];
    const anyEn = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return anyEn || null;
  }

  VQ.audio = {
    unlock() {
      ensureCtx();
    },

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
    },

    speak(text, opts) {
      if (!text) return;
      const st = VQ.state ? VQ.state.get() : { voiceEnabled: true, accent: 'en-GB' };
      if (!st.voiceEnabled && !(opts && opts.force)) return;
      if (!('speechSynthesis' in root)) return;

      try {
        root.speechSynthesis.cancel();
      } catch (_) {}

      const clean = String(text)
        .replace(/\s*\/\s*US/gi, '')
        .replace(/\s*\/\s*UK/gi, '')
        .replace(/\s*\/\s*ROI/gi, '')
        .replace(/\(UAE\)/gi, '')
        .replace(/\(US\)/gi, '')
        .replace(/\(ROI\)/gi, '')
        .trim();

      const lang = (opts && opts.lang) || st.accent || 'en-GB';
      const utt = new SpeechSynthesisUtterance(clean);
      utt.lang = lang;
      utt.rate = (opts && opts.rate) || 0.94;
      utt.pitch = 1.02;
      const v = pickVoice(lang);
      if (v) utt.voice = v;
      if (opts && typeof opts.onStart === 'function') utt.onstart = opts.onStart;
      if (opts && typeof opts.onEnd === 'function') utt.onend = opts.onEnd;
      if (opts && typeof opts.onEnd === 'function') utt.onerror = opts.onEnd;
      root.speechSynthesis.speak(utt);
    },

    stopSpeak() {
      if ('speechSynthesis' in root) {
        try {
          root.speechSynthesis.cancel();
        } catch (_) {}
      }
    }
  };
})(window);
