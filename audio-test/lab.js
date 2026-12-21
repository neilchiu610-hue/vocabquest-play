'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const fields = {accent:'uk', word:'thirteen', part:'both'};
  const meanings = {thirteen:'十三', thirty:'三十', canada:'加拿大', 'two-hundred-and-fifty':'二百五十'};
  const status = $('#status');
  const stopButton = $('#stop');
  const players = new Map();
  const memory = new Map();
  const pending = new Map();
  const storeName = 'vq-lab-clips-v1';
  const synth = window.speechSynthesis;
  let context, active;
  let voices = [];
  function loadVoices() {
    try { voices = synth?.getVoices() || []; } catch (_) { voices = []; }
  }
  loadVoices();
  synth?.addEventListener('voiceschanged', loadVoices);

  // A test run owns all of its callbacks. In-flight downloads may fill the
  // cache, but cannot start a clip after another button has been tapped.
  function stop(message) {
    const run = active;
    active = null;
    if (run) {
      clearTimeout(run.timeout);
      run.button.classList.remove('active');
      run.cleanup.forEach(fn => fn());
    }
    stopButton.disabled = true;
    if (message) status.textContent = message;
  }
  function done(run, kind, text) {
    if (active !== run || run.result.has(kind)) return;
    run.result.set(kind, text);
    const summary = run.mode + ' · ' + [...run.result.values()].join('，');
    if (run.result.size === run.parts.length) stop(summary);
    else status.textContent = summary;
  }
  function getContext(run) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) throw new Error('此浏览器不支持 Web Audio');
    if (!context || context.state === 'closed') context = new AC();
    if (context.state !== 'running') {
      context.resume().catch(() => {
        if (active === run) stop('音频被暂停，请在 Safari 或 Chrome 中重新点按。');
      });
    }
    return context;
  }

  // A. Reproduce the game's three-note correct-answer effect in real time.
  function chime(run) {
    const ac = getContext(run);
    const start = ac.currentTime;
    [523.25,659.25,783.99].forEach((frequency, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const t = start + i * .07;
      const end = t + [.13,.15,.22][i];
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.linearRampToValueAtTime([.12,.12,.11][i] * 1.58, t + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, end);
      osc.connect(gain).connect(ac.destination);
      if (i === 2) osc.onended = () => done(run, 'sfx', '合成音效结束');
      run.cleanup.push(() => { osc.onended = null; osc.disconnect(); gain.disconnect(); });
      osc.start(t);
      osc.stop(end + .02);
    });
  }
  function localVoice(run) {
    loadVoices();
    const lang = fields.accent === 'us' ? 'en-US' : 'en-GB';
    const voice = voices.find(v => v.localService === true &&
      v.lang.toLowerCase().replace('_','-') === lang.toLowerCase());
    if (!voice || !window.SpeechSynthesisUtterance) {
      done(run, 'voice', '未检测到本机' + (fields.accent==='uk'?'英音':'美音') + '，可切换口音重试');
      return;
    }
    const utterance = new SpeechSynthesisUtterance($('#word').textContent);
    utterance.lang = lang;
    utterance.voice = voice;
    utterance.rate = .94;
    utterance.onstart = () => {
      if (active === run) status.textContent = 'A · 本机朗读中 · ' + voice.name;
    };
    utterance.onend = () => done(run, 'voice', voice.name + ' 朗读结束');
    utterance.onerror = () => done(run, 'voice', '本机朗读失败，请切换口音重试');
    run.cleanup.push(() => {
      utterance.onstart = utterance.onend = utterance.onerror = null;
      synth.cancel();
    });
    synth.speak(utterance);
  }

  // B. The same MP3 samples and HTML media playback as the game, with a
  // tiny per-clip player pool instead of downloading both full chapters.
  function media(run, part, url) {
    let player = players.get(url);
    if (!player) {
      player = new Audio(url);
      player.preload = 'auto';
      players.set(url, player);
    } else if (player.error) player.load();
    else if (player.currentTime) player.currentTime = 0;
    const label = part === 'voice' ? '朗读' : '音效';
    const fail = () => done(run, part, label+'播放失败，请联网重试');
    player.onended = () => done(run, part, label+'结束');
    player.onerror = fail;
    run.cleanup.push(() => {
      player.onended = player.onerror = null;
      player.pause();
    });
    player.play()?.catch(fail);
  }

  // C. Only persist the selected test clips. The decoded buffers can be
  // started on a common audio clock even when the network is unavailable.
  async function loadBuffer(ac, url) {
    if (memory.has(url)) return {...memory.get(url), source:'内存'};
    if (pending.has(url)) return pending.get(url);
    const work = (async () => {
      let cache, hit;
      try {
        cache = await caches.open(storeName);
        hit = await cache.match(url);
      } catch (_) { /* Private browsing may limit storage. */ }
      const response = hit || await fetch(url);
      if (!response.ok) throw new Error('录音加载失败');
      const copy = cache && !hit ? response.clone() : null;
      const buffer = await ac.decodeAudioData(await response.arrayBuffer());
      const item = {buffer, saved:!!hit};
      memory.set(url, item);
      if (copy) {
        try { await cache.put(url, copy); item.saved = true; } catch (_) {}
      }
      return {...item, source:hit?'本机缓存':'首次解码'};
    })();
    pending.set(url, work);
    try { return await work; } finally { pending.delete(url); }
  }
  async function buffered(run, urls) {
    const ac = getContext(run);
    const samples = await Promise.all(urls.map(url => loadBuffer(ac, url)));
    if (active !== run) return;
    const from = [...new Set(samples.map(s => s.source))].join('＋');
    const saved = samples.every(s => s.saved);
    const label = from === '本机缓存' ? from : from + (saved ? ' · 已缓存' : ' · 仅本次可用');
    status.textContent = 'C · ' + label + ' · 播放中';
    const when = ac.currentTime + .005;
    let remaining = samples.length;
    for (const sample of samples) {
      const node = ac.createBufferSource();
      node.buffer = sample.buffer;
      node.connect(ac.destination);
      node.onended = () => {
        if (active === run && --remaining === 0) stop('C · ' + label + ' · 播放结束');
      };
      run.cleanup.push(() => { node.onended = null; node.stop(); node.disconnect(); });
      node.start(when);
    }
  }

  function play(button) {
    stop();
    const mode = button.dataset.mode;
    const parts = fields.part === 'both' ? ['sfx','voice'] : [fields.part];
    const urls = parts.map(k => './clips/' + (k === 'sfx' ? 'sfx-correct1' : fields.accent + '-' + fields.word) + '.mp3');
    const run = {button, mode, parts, cleanup:[], result:new Map()};
    active = run;
    button.classList.add('active');
    stopButton.disabled = false;
    status.textContent = mode + (mode === 'C' ? ' · 准备音频…' : ' · 试听中…');
    run.timeout = setTimeout(() => {
      if (active === run) stop(mode + ' · 播放超时，请检查网络或换浏览器重试。');
    }, 10000);
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (_) {}
    if (mode === 'C') {
      buffered(run, urls).catch(() => {
        if (active === run) stop('C · 无法准备录音，请联网后重试或换浏览器。');
      });
      return;
    }
    for (const [i,part] of parts.entries()) {
      try {
        if (mode === 'B') media(run, part, urls[i]);
        else if (part === 'voice') localVoice(run);
        else chime(run);
      } catch (_) {
        done(run, part, (part === 'voice' ? '朗读' : '音效') + '不可用');
      }
    }
  }
  for (const key of Object.keys(fields)) {
    const buttons = document.querySelectorAll('[data-' + key + ']');
    for (const b of buttons) b.addEventListener('click', () => {
      stop('已切换，点 A、B 或 C 试听。');
      fields[key] = b.dataset[key];
      for (const item of buttons) item.setAttribute('aria-pressed', item === b);
      $('#word').textContent = fields.word === 'canada' ? 'Canada' : fields.word.replaceAll('-', ' ');
      $('#meaning').textContent = meanings[fields.word];
    });
  }
  document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => play(b)));
  stopButton.addEventListener('click', () => stop('已停止。'));
  window.addEventListener('pagehide', () => stop('点卡片重新试听。'));
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {scope:'./'}).catch(() => {});
})();
