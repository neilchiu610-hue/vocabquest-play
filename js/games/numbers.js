/* Unit 02 · The Number Auction */
(function (VQ) {
  const { cards, groups, stages, spelling, listening } = VQ.data.unit02;
  const all = Object.values(cards);
  const byGroup = id => all.filter(c => c.group === id);
  const shuffle = list => {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const take = (id, n) => shuffle(byGroup(id)).slice(0, n);
  const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
  const state = VQ.state;
  const audio = VQ.audio;
  const say = (card, slow) => audio.speak(card.words, {force: true, rate: slow ? 0.65 : 0.94});
  const key = c => 'numbers-' + c.value;
  const lot = (id, text, css = '') => `<button type="button" class="btn ${css}" data-act="${id}">${text}</button>`;
  const paddle = `<svg class="paddle" viewBox="0 0 210 175" aria-hidden="true">
    <g stroke="#162b38" stroke-width="4" stroke-linejoin="round" transform="rotate(18 140 85)">
      <rect x="132" y="69" width="20" height="99" rx="10" fill="#f29848"/>
      <circle cx="142" cy="59" r="50" fill="#f9bb45"/><circle cx="142" cy="59" r="41" fill="#fff6d9"/>
      <text x="142" y="72" font-size="39" font-weight="900" text-anchor="middle" stroke="none" fill="#20303c">02</text>
    </g>
    <g stroke="#162b38" stroke-width="4" stroke-linejoin="round" transform="rotate(-28 67 104)">
      <rect x="5" y="104" width="109" height="15" rx="7" fill="#f9b569"/>
      <rect x="75" y="77" width="48" height="68" rx="7" fill="#ef7457"/>
      <path fill="#ffc452" d="M75 89h48v11H75zM75 123h48v10H75z"/>
    </g>
    <path fill="#ffce4b" d="m43 15 6 17 17 6-17 6-6 17-6-17-17-6 17-6zM179 105l4 11 12 4-12 4-4 12-4-12-11-4 11-4z"/>
  </svg>`;

  function pie(value) {
    const [a, b] = value.split('/').map(Number);
    const lines = Array.from({length:b}, (_, i) =>
      `<path d="M60 60V5" stroke="#1f2a33" stroke-width="2" transform="rotate(${360*i/b} 60 60)"/>`).join('');
    return `<svg class="fraction" viewBox="0 0 120 120" aria-label="${a} of ${b}" role="img">
      <circle cx="60" cy="60" r="55" fill="#fffaf0"/>
      <circle cx="60" cy="60" r="27.5" fill="none" stroke="#ffab37" stroke-width="55"
        transform="rotate(-90 60 60)" stroke-dasharray="${55*Math.PI*a/b} 180"/>
      ${lines}<circle cx="60" cy="60" r="55" fill="none" stroke="#1f2a33" stroke-width="3"/>
    </svg>`;
  }

  VQ.games.numbers = function (root, ctx) {
    let stage, deck, pos, score, combo, locked, current, options, pool, picked, chosen;
    const goTop = () => window.scrollTo(0, 0);
    const show = content => { root.innerHTML = '<section class="auction">' + content + '</section>'; };
    const best = id => state.get().numberStars[id] || 0;
    const back = lot('home', '← 拍卖行', 'btn-sm');
    const listen = () => lot('play', '▶ 播放', 'btn-sm btn-teal') + lot('slow', '慢速', 'btn-sm');
    function home() {
      audio.prime();
      audio.stopSpeak();
      const total = stages.reduce((n,s) => n + best(s.id), 0);
      const next = stages.find(s => !best(s.id));
      show(`${ctx.chapters(true)}
        <div class="auction-hero card">
          ${paddle}
          <small>UNIT 02　/　NUMBERS</small>
          <h1>数字拍卖行</h1>
          <p>听清报价，举牌竞拍。<br>从 1 到百万，赢下五场拍卖！</p>
          <div class="lot-actions">
            ${lot('start:' + (next?.id ?? 0), !next ? '再挑战一轮' : total ? '继续闯关 →' : '开始竞拍 →', 'btn-primary')}
            ${lot('book:0', '数字图鉴 · ' + all.length)}
          </div>
        </div>
        <div class="lot-line"><h2>今日拍场</h2><b>★ ${total} / 15</b></div>
        ${!next ? '<div class="win-strip">🏆 五场全部通关 · 数字拍卖师</div>' : ''}
        <div class="lot-list">${stages.map(s => `
          <button class="card lot-entry" data-act="start:${s.id}" style="--accent:${s.color}">
            <span class="lot-icon">${s.icon}</span>
            <span><strong>0${s.id+1}　${s.name}</strong><small>${s.hint}</small></span>
            <span class="lot-stars">${stars(best(s.id))}</span>
          </button>`).join('')}</div>`);
      goTop();
    }

    function book(id) {
      audio.stopSpeak();
      const list = byGroup(id);
      if (id === 2) list.unshift(cards[100]);
      audio.prime(list.map(c => c.words));
      goTop();
      show(`<div class="lot-line">${back}<h2>数字图鉴</h2></div>
        <div class="lot-categories">${groups.map(([name],i) =>
          lot('book:'+i, name, 'btn-sm ' + (i === id ? 'btn-dark' : ''))).join('')}</div>
        <div class="lot-note"><strong>${groups[id][1]}</strong><p>${groups[id][2]}</p>点英文听发音，点「慢速」跟读。</div>
        <div class="lot-book">${list.map(c => `
          <article class="card">
            <button class="lot-word" data-act="read:${c.value}">
              ${id === 3 ? pie(c.value) : ''}<strong>${c.value}</strong><span>🔊 ${c.words}</span>
            </button>
            <div class="lot-actions">${c.alt ? lot('alt:'+c.value, '🔊 '+c.alt, 'btn-sm') : ''}
              ${lot('slower:'+c.value, '慢速', 'btn-sm')}</div>
          </article>`).join('')}</div>`);
    }

    function start(id) {
      stage = stages[id];
      pos = score = combo = 0;
      if (id === 0) {
        const big = shuffle(byGroup(2).filter(c => c.words.length <= 28))[0];
        deck = shuffle([...take(0,3), ...take(1,2), big]).map(c => ({...c, matched:false, missed:false}));
      }
      if (id === 1) deck = shuffle(Object.keys(spelling)).slice(0,8).map(k => cards[k]);
      if (id === 2) deck = shuffle(listening).slice(0,8).map(row => {
        const values = shuffle(row);
        return { card: cards[values[0]], values: shuffle(values) };
      });
      if (id === 3) deck = shuffle([...take(2,3), ...take(4,2), ...take(5,2)]);
      if (id === 4) deck = shuffle(byGroup(3)).slice(0,6);
      if (id === 0) {
        options = shuffle(deck);
        chosen = null;
      }
      question();
    }

    function head() {
      return `<div class="lot-line">${back}<b>${stage.name}</b><span>${pos} / ${deck.length}</span></div>
        <div class="lot-track"><i style="width:${100*pos/deck.length}%;background:${stage.color}"></i></div>`;
    }
    function record(c, correct) {
      combo = correct ? combo + 1 : 0;
      state.recordAnswer(correct, combo);
      if (correct) {
        audio.correct(combo);
        state.addXP(10);
        state.resolveMistake(key(c));
        score++;
      } else {
        audio.wrong();
        state.recordMistake({key:key(c), kind:'数字 · '+stage.name, prompt:c.value, answer:c.words, zh:groups[c.group][0]});
      }
    }

    function match() {
      audio.prime(deck.map(c => c.words), combo + 1);
      const cell = (c, right) => {
        const item = deck.find(x => x.value === c.value);
        return `<button data-act="${right?'word':'bid'}:${c.value}" class="btn ${item.matched?'paired':chosen===item && !right?'btn-dark':''}"
          ${item.matched ? 'disabled' : ''}>${item.matched?'✓ ':''}${right?c.words:c.value}</button>`;
      };
      show(`${head()}<div class="lot-match">
        <div>${deck.map(c=>cell(c,false)).join('')}</div>
        <div>${options.map(c=>cell(c,true)).join('')}</div></div>
        <div class="lot-tip" role="status">${pos===deck.length ? lot('finish','查看成交单 →','btn-primary') : chosen ? '已举牌 '+chosen.value+'，请选择对应英文' : '先点左侧数字，再点右侧英文。首次配对正确得分。'}</div>`);
    }
    function pair(value) {
      if (!chosen) return VQ.ui.toast('先选左边的数字牌');
      const right = chosen.value === value;
      if (!chosen.missed) record(chosen, right);
      else if (right) audio.stamp();
      else audio.wrong();
      say(chosen);
      if (right) {
        chosen.matched = true;
        chosen = null;
        pos++;
      } else {
        chosen.missed = true;
        VQ.ui.toast(chosen.value + ' 读作 ' + chosen.words + '，再配一次');
      }
      match();
    }

    function question() {
      locked = false;
      goTop();
      audio.stopSpeak();
      if (stage.id === 0) return match();
      current = deck[pos].card || deck[pos];
      const c = current;
      const upcoming = deck.slice(pos, pos + 2).map(q => (q.card || q).words);
      audio.prime(upcoming, combo + 1);
      const listeningRound = stage.id === 2;
      let body;
      if (stage.id <= 2) {
        options = listeningRound ? deck[pos].values : shuffle([c.words, ...spelling[c.value]]);
        body = `<div class="lot-options">${options.map((w,i) => lot('answer:'+i, w)).join('')}</div>`;
      } else {
        picked = [];
        const tokens = c.words.split(' ');
        const extras = stage.id === 4 ? ['one','two','third','thirds','quarter','quarters','fifth','fifths','eighth','eighths']
          : ['ten','hundred','million','percent','point','thousand','zero','six','four'];
        pool = shuffle([...tokens, ...shuffle(extras.filter(w=>!tokens.includes(w))).slice(0,2)]);
        body = `<div id="tileArea"></div>`;
      }
      show(`${head()}<div class="card lot-question" style="--accent:${stage.color}">
        <small>LOT　0${pos+1}　/　${stage.hint}</small>
        <div class="lot-target">${listeningRound ? '<span aria-label="听音选数">♪ ♫ ♪</span>' : (stage.id===4 ? pie(c.value) : '')+c.value}</div>
        ${listeningRound ? '<div class="lot-actions">'+listen()+'</div>' : ''}
        ${body}
        <div class="lot-feedback" role="status"></div>
      </div>`);
      if (stage.id >= 3) tiles();
      if (listeningRound) say(c);
    }

    function tiles() {
      const area = root.querySelector('#tileArea');
      area.innerHTML = `<div class="lot-build">${picked.length ? picked.map((n,i)=>lot('remove:'+i,pool[n],'btn-sm btn-dark')).join('') : '按顺序点词块，再点一次可撤回'}</div>
        <div class="lot-bank">${pool.map((w,i)=>`<button class="btn btn-sm" data-act="pick:${i}" ${picked.includes(i)?'disabled':''}>${w}</button>`).join('')}</div>
        <div class="lot-actions">${lot('clear','重排','btn-sm')}<button class="btn btn-primary" data-act="submit" ${picked.length?'':'disabled'}>确认报价</button></div>`;
    }

    function answer(value) {
      locked = true;
      const c = current;
      const accepted = [c.words, c.alt];
      if (c.group === 2) accepted.push(c.words.replaceAll(' and ', ' '));
      const correct = stage.id === 2 ? value === c.value : accepted.includes(value);
      record(c, correct);
      say(c);
      const choices = root.querySelectorAll('.lot-options button');
      choices.forEach((b,i) => {
        b.disabled = true;
        if (options[i] === (stage.id === 2 ? c.value : c.words)) b.classList.add('btn-green');
        else if (options[i] === value) b.classList.add('btn-coral');
      });
      const area = root.querySelector('#tileArea');
      if (area) area.innerHTML = `<div class="lot-build">你的报价　${value}</div>`;
      root.querySelector('.lot-feedback').innerHTML = `
        <strong style="color:${correct?'#166f44':'#b43434'}">${correct?'✓ 成交！+10 XP':'再记一次'}　${c.value} · ${c.words}</strong>
        ${!correct ? '<small>'+groups[c.group][2]+'</small>' : ''}
        <div class="lot-actions">${lot('slow','慢速跟读','btn-sm')}${lot('next',pos+1===deck.length?'查看成交单 →':'下一题 →','btn-primary')}</div>`;
      root.querySelector('.lot-feedback').scrollIntoView({block:'nearest'});
    }

    function finish() {
      audio.stopSpeak();
      const count = score === deck.length ? 3 : score/deck.length >= .8 ? 2 : score/deck.length >= .6 ? 1 : 0;
      state.recordNumberStage(stage.id, count);
      if (count) { audio.fanfare(); VQ.ui.confetti(); }
      show(`<div class="card lot-result">
        <small>UNIT 02　·　成交单</small><h2>${stage.name} · ${count?'通关':'再挑战一次'}</h2>
        <div class="lot-stars">${stars(count)}</div>
        <p>首次答对 ${score} / ${deck.length}　·　最高 ${best(stage.id)} 星</p>
        <p>答对六成通关，八成获两星，全对获三星。</p>
        <div class="lot-actions">${back}${lot('start:'+stage.id,'再玩一轮')}
          ${stage.id < 4 ? lot('start:'+(stage.id+1),'下一关 →','btn-primary') : ''}</div>
      </div>`);
      goTop();
    }

    function click(e) {
      const btn = e.target.closest('button');
      if (!btn || btn.disabled) return;
      if (btn.dataset.go) return ctx.go(btn.dataset.go);
      if (!btn.dataset.act) return;
      const [act, arg] = btn.dataset.act.split(':');
      const n = Number(arg);
      switch (act) {
        case 'home': return home();
        case 'book': return book(n);
        case 'read': case 'slower': return say(cards[arg], act === 'slower');
        case 'alt': return audio.speak(cards[arg].alt, {force:true});
        case 'start': return start(n);
        case 'bid': chosen = deck.find(c => c.value === arg); audio.click(); return match();
        case 'word': return pair(arg);
        case 'finish': return finish();
        case 'play': case 'slow': return say(current, act === 'slow');
        case 'next': if (++pos === deck.length) return finish(); return question();
      }
      if (locked) return;
      if (act === 'answer') return answer(options[n]);
      if (act === 'submit') return answer(picked.map(i => pool[i]).join(' '));
      if (act === 'pick') picked.push(n);
      else if (act === 'remove') picked.splice(n,1);
      else if (act === 'clear') picked = [];
      else return;
      audio.pop();
      tiles();
    }
    root.addEventListener('click', click);
    home();
    return () => { root.removeEventListener('click', click); audio.stopSpeak(); };
  };
})(window.VocabQuest);
