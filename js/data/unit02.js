/* =========================================================
   VocabQuest Data Pack — Unit 02: Numbers
   Source: English for Everyone - English Vocabulary Builder (DK, 2018), pp. 14–17
   All target phrases are verified against bundled audio/packs/u2-{uk,us}.bin
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.data = VQ.data || {};

  const groups = [
    {
      id: 'cardinal',
      short: '基数词',
      title: 'Cardinal numbers',
      zh: '基数词 0–100',
      ref: '2.1',
      color: '#0E9AA7',
      bg: '#DCF4F6',
      icon: '🔢',
      rule: '13–19 多以 -teen 结尾（重音在后），整十数以 -ty 结尾（重音在前）；复合数字用连字符，如 twenty-one。'
    },
    {
      id: 'ordinal',
      short: '序数词',
      title: 'Ordinal numbers',
      zh: '序数词 1st–30th',
      ref: '2.2',
      color: '#229954',
      bg: '#E3F7EB',
      icon: '🏆',
      rule: '特例：first、second、third、fifth、eighth、ninth、twelfth；11/12/13 都加 th；复合序数词只变末位，如 twenty-first。'
    },
    {
      id: 'large',
      short: '大数',
      title: 'Large numbers',
      zh: '大数 100–3M+',
      ref: '2.3',
      color: '#2563EB',
      bg: '#E6F0FF',
      icon: '🏦',
      rule: '从右向左每三位逗号分隔（thousand / million）。具体数目后的 hundred / thousand / million 永不加 s；英式常在百位后加 and。'
    },
    {
      id: 'fraction',
      short: '分数',
      title: 'Fractions',
      zh: '分数 Fractions',
      ref: '2.4',
      color: '#F38B1C',
      bg: '#FFF1DC',
      icon: '🍰',
      rule: '分子用基数词，分母用序数词。分子大于 1 时分母加 s（two thirds）；常见特例：a half (1/2)、a quarter (1/4)。'
    },
    {
      id: 'decimal',
      short: '小数',
      title: 'Decimals',
      zh: '小数 Decimals',
      ref: '2.4',
      color: '#E05252',
      bg: '#FDE8E8',
      icon: '📏',
      rule: '小数点读作 point，小数点后逐位念数字（3.95 读 three point nine five）。英式常把 0 读作 nought，美式读 zero。'
    },
    {
      id: 'percent',
      short: '百分数',
      title: 'Percentages',
      zh: '百分数 %',
      ref: '2.4',
      color: '#7C52A5',
      bg: '#F2EBFB',
      icon: '📊',
      rule: '先读数字再加 percent，无论数字大小 percent 都不加 s；表示“100%”时读 one hundred percent。'
    }
  ];

  const cards = {};
  const cardsList = [];
  function add(group, value, words, alt, tip) {
    const k = String(value);
    const obj = { value: k, words, group, alt: alt || null, tip: tip || '' };
    cards[k] = obj;
    cardsList.push(obj);
  }

  // 2.1 Cardinal numbers (0–100)
  const ones = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const cardinalTips = {
    12: '注意拼写 twelve（不是 twelv）',
    13: '重音在 -TEEN：thir-TEEN（与 30 THIR-ty 区分）',
    14: '保留 u：fourteen（但 40 forty 去掉 u！）',
    15: '拼写变化：fifteen（不是 fiveteen）',
    18: '只有一个 t：eighteen（不是 eightteen）',
    19: '保留 e：nineteen（不是 ninteen）',
    20: '重音在前：TWEN-ty',
    30: '重音在前：THIR-ty',
    40: '高频易错！去掉 u：forty（不是 fourty）',
    50: '拼写变化：fifty（不是 fivty）',
    80: '只有一个 t：eighty',
    90: '保留 e：ninety（不是 ninty）'
  };
  ones.forEach((w, i) => add('cardinal', i, w, null, cardinalTips[i] || ''));
  'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').forEach((w, i) => {
    const val = (i + 2) * 10;
    add('cardinal', val, w, null, cardinalTips[val] || '');
  });
  for (const n of [21, 22, 25, 36, 42, 58, 64, 73, 86, 91, 99]) {
    const w = cards[String(n - (n % 10))].words + '-' + ones[n % 10];
    add('cardinal', n, w, null, '十位和个位之间加连字符 (-)');
  }
  add('cardinal', 100, 'one hundred', 'a hundred', 'a hundred 与 one hundred 都可以表达 100');

  // 2.2 Ordinal numbers (1st–23rd, 30th)
  const ordTips = {
    '1st': '完全不规则：one → first (1st)',
    '2nd': '完全不规则：two → second (2nd)',
    '3rd': '完全不规则：three → third (3rd)',
    '5th': 've 变 f 加 th：five → fifth',
    '8th': '不双写 t：eight → eighth（不是 eightth）',
    '9th': '去掉 e 加 th：nine → ninth（不是 nineth）',
    '12th': 've 变 f 加 th：twelve → twelfth（不是 twelvth）',
    '20th': 'y 变 ie 加 th：twenty → twentieth',
    '21st': '复合序数词只变末位：twenty-first',
    '22nd': '复合序数词只变末位：twenty-second',
    '23rd': '复合序数词只变末位：twenty-third',
    '30th': 'y 变 ie 加 th：thirty → thirtieth'
  };
  'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth twenty-first twenty-second twenty-third thirtieth'
    .split(' ')
    .forEach((w, i) => {
      const n = i === 23 ? 30 : i + 1;
      const suffix = { 1: 'st', 2: 'nd', 3: 'rd', 21: 'st', 22: 'nd', 23: 'rd' }[n] || 'th';
      const val = n + suffix;
      add('ordinal', val, w, null, ordTips[val] || '规则变化：基数词 + th');
    });

  // 2.3 Large numbers (bundled audio verified)
  [
    ['110', 'one hundred and ten', null, '百位后加 and：one hundred and ten'],
    ['120', 'one hundred and twenty', null, '注意听 twenty，与 1,200 区分'],
    ['127', 'one hundred and twenty-seven', null, '末位 27 与 72 / 73 最易听混'],
    ['172', 'one hundred and seventy-two', null, 'seventy-two（对比 173 / 127）'],
    ['173', 'one hundred and seventy-three', null, 'seventy-three（对比 172 / 127）'],
    ['200', 'two hundred', null, '具体数字后的 hundred 不加 s'],
    ['250', 'two hundred and fifty', null, '两百五十：two hundred and fifty'],
    ['300', 'three hundred', null, '注意重音与 hundred，勿与 13/30 混淆'],
    ['342', 'three hundred and forty-two', null, '牢记 forty 没有 u！'],
    ['403', 'four hundred and three', null, '中间有 0，直接读 and three'],
    ['413', 'four hundred and thirteen', null, '对比 403 / 430，抓紧 -teen'],
    ['430', 'four hundred and thirty', null, '对比 413，抓紧 -ty'],
    ['542', 'five hundred and forty-two', null, 'five hundred + and forty-two'],
    ['750', 'seven hundred and fifty', null, 'fifty 不是 fivty'],
    ['1,000', 'one thousand', 'a thousand', 'a thousand 与 one thousand 通用'],
    ['1,100', 'one thousand one hundred', null, '也可读 eleven hundred（非正式）'],
    ['1,200', 'one thousand two hundred', null, '注意对比 120 (one hundred and twenty)'],
    ['3,846', 'three thousand eight hundred and forty-six', null, '千位 + 百位 + and + 十位个位'],
    ['82,043', 'eighty-two thousand and forty-three', null, '百位为 0 时直接 thousand and forty-three'],
    ['234,407', 'two hundred and thirty-four thousand four hundred and seven', null, '每三位一组先读 234 thousand 再读 407'],
    ['1,000,000', 'one million', 'a million', '一百万：a / one million'],
    ['3,089,342', 'three million eighty-nine thousand three hundred and forty-two', null, '三级读法：million → thousand → hundred']
  ].forEach((row) => add('large', row[0], row[1], row[2], row[3]));

  // 2.4 Fractions
  [
    ['1/2', 'a half', 'one half', '特例：1/2 读 a half / one half'],
    ['1/3', 'a third', 'one third', '单数分母不加 s：a third'],
    ['2/3', 'two thirds', null, '分子大于 1，分母加 s：two thirds'],
    ['1/4', 'a quarter', 'one quarter', '英式常说 a quarter（美式也说 one fourth）'],
    ['3/4', 'three quarters', null, '四分之三：three quarters'],
    ['1/5', 'a fifth', 'one fifth', '五分之一：a fifth'],
    ['2/5', 'two fifths', null, '五分之二：two fifths（复数 s）'],
    ['3/5', 'three fifths', null, '五分之三：three fifths（原书例题！）'],
    ['4/5', 'four fifths', null, '五分之四：four fifths'],
    ['1/8', 'an eighth', 'one eighth', 'eighth 元音开头，前面用 an！'],
    ['3/8', 'three eighths', null, '八分之三：three eighths'],
    ['5/8', 'five eighths', null, '八分之五：five eighths'],
    ['7/8', 'seven eighths', null, '八分之七：seven eighths']
  ].forEach((row) => add('fraction', row[0], row[1], row[2], row[3]));

  // 2.4 Decimals
  [
    ['0.5', 'nought point five', 'zero point five', '英式常用 nought，美式常用 zero'],
    ['1.7', 'one point seven', null, '小数点读 point'],
    ['2.5', 'two point five', null, '原书 2.8 例题：two point five'],
    ['3.95', 'three point nine five', null, '逐位读出 nine five（不是 ninety-five！）'],
    ['3.97', 'three point nine seven', null, '对比 3.95，听清末位 seven'],
    ['6.3', 'six point three', null, '对比 6.03，没有 zero'],
    ['6.03', 'six point zero three', null, '小数点后的 0 必须读出来：zero three'],
    ['9.05', 'nine point zero five', null, '小数点后的 0 读作 zero']
  ].forEach((row) => add('decimal', row[0], row[1], row[2], row[3]));

  // 2.4 Percentages
  [
    [1, '最小整数百分比'],
    [10, '一成 / 十分之一'],
    [15, '注意听 fifteen，勿混 50%'],
    [20, '五分之一折扣'],
    [25, '四分之一 (a quarter)'],
    [45, '牢记 forty 没有 u！'],
    [50, '一半折扣 (half)'],
    [75, '四分之三 (three quarters)'],
    [90, '接近满分！'],
    [99, '原书 2.4 例词：ninety-nine percent']
  ].forEach(([n, tip]) => {
    const tens = n - (n % 10);
    const words = (cards[String(n)]?.words || cards[String(tens)].words + '-' + ones[n % 10]) + ' percent';
    add('percent', n + '%', words, null, tip);
  });

  // 2.5 Exact DK match items (example + 8)
  const ex25 = [
    { value: '10', example: true },
    { value: '12' },
    { value: '20' },
    { value: '30' },
    { value: '110' },
    { value: '13' },
    { value: '1,100' },
    { value: '17' },
    { value: '8' }
  ];

  // 2.6 Exact DK spelling correction items (example + 10)
  const ex26 = [
    { value: '14', typo: 'foreteen', answer: 'fourteen', alt: [], tip: '14 由 four + teen 组成，保留字母 u！', example: true },
    { value: '100', typo: 'a hundrid', answer: 'a hundred', alt: ['one hundred'], tip: '结尾是 -red 不是 -rid。' },
    { value: '8th', typo: 'eightth', answer: 'eighth', alt: [], tip: 'eight 本身以 t 结尾，只需加 h！' },
    { value: '1,000', typo: 'a thousend', answer: 'a thousand', alt: ['one thousand'], tip: '结尾是 -sand 不是 -send。' },
    { value: '40', typo: 'fourty', answer: 'forty', alt: [], tip: '经典陷阱！four 有 u，但 forty 去掉了 u！' },
    { value: '13', typo: 'threeteen', answer: 'thirteen', alt: [], tip: '13 变词干为 thir-（与 third 同源）。' },
    { value: '20th', typo: 'twentyeth', answer: 'twentieth', alt: [], tip: '以 y 结尾变序数词：y 改 ie 再加 th！' },
    { value: '19', typo: 'ninteen', answer: 'nineteen', alt: [], tip: 'nine 的 e 在 nineteen 里要保留！' },
    { value: '90', typo: 'ninty', answer: 'ninety', alt: [], tip: 'nine 的 e 在 ninety 里也要保留！' },
    { value: '12th', typo: 'twelvth', answer: 'twelfth', alt: [], tip: 'twelve 变序数词：ve 改 f 再加 th！' },
    { value: '50', typo: 'fivty', answer: 'fifty', alt: [], tip: '50 词干变为 fif-（与 fifteen 同源）。' }
  ];

  // Extended spelling traps for bonus mode
  const extraSpelling = [
    { value: '9th', typo: 'nineth', answer: 'ninth', alt: [], tip: '特例！nine 变 ninth 要去掉 e（与 19/90 不同）！' },
    { value: '5th', typo: 'fiveth', answer: 'fifth', alt: [], tip: 'five 变 fifth：ve 改 f 再加 th！' },
    { value: '15', typo: 'fiveteen', answer: 'fifteen', alt: [], tip: 'five 变 fif- 加 teen。' },
    { value: '21st', typo: 'twenty-oneth', answer: 'twenty-first', alt: [], tip: '复合序数词只把最后一个词改成 first。' },
    { value: '30th', typo: 'thirtyth', answer: 'thirtieth', alt: [], tip: 'thirty 结尾的 y 改 ie 再加 th。' },
    { value: '18', typo: 'eightteen', answer: 'eighteen', alt: [], tip: '只有一个 t：eighteen。' },
    { value: '1,000,000', typo: 'a milion', answer: 'a million', alt: ['one million'], tip: '双写 ll：million。' },
    { value: '1/8', typo: 'a eighth', answer: 'an eighth', alt: ['one eighth'], tip: 'eighth 以元音音素开头，要用 an！' }
  ];

  // 2.7 Exact DK listening items (p. 322 answer key verified; 102 kept only as visual distractor)
  const ex27 = [
    { example: true, target: '40', options: ['40', '14', '4'], note: '重音在前 FOR-ty；若听到 -TEEN 才是 14。' },
    { target: '19', options: ['91', '19', '90'], note: '抓紧结尾长元音 + /n/：nine-TEEN (19)！' },
    { target: '21', options: ['12', '20', '21'], note: '末尾有清晰的 one → 21。' },
    { target: '120', options: ['1,200', '120', '102'], note: 'one hundred and twenty = 120（不是 1,200）。' },
    { target: '413', options: ['413', '430', '403'], note: '后半段是 thir-TEEN → 413。' },
    { target: '30', options: ['300', '13', '30'], note: '短促两音节、重音在前：THIR-ty (30)。' },
    { target: '127', options: ['127', '173', '172'], note: '后半段是 twenty-seven → 127。' }
  ];

  // Devil-pair listening pools (100% backed by bundled MP3 clips!)
  const teenTyPairs = [
    ['13', '30', '3'], ['14', '40', '4'], ['15', '50', '5'],
    ['16', '60', '6'], ['17', '70', '7'], ['18', '80', '8'],
    ['19', '90', '91'], ['12', '20', '22'], ['127', '172', '173'],
    ['403', '413', '430'], ['1,200', '120', '1,100'], ['3.95', '3.97', '9.05'],
    ['6.03', '6.3', '1.7'], ['1st', '11th', '21st'], ['2nd', '12th', '22nd'],
    ['15%', '50%', '45%']
  ];

  // 2.8 Exact DK write-the-words items (example + 7, with real-world auction/life context!)
  const ex28 = [
    { value: '2.5', context: '☕ 咖啡评分', example: true, distractors: ['two', 'point', 'five', 'zero', 'percent'] },
    { value: '1,200', context: '✈️ 航程里程 (km)', distractors: ['hundred', 'and', 'million'] },
    { value: '342', context: '🎟️ 拍品编号', distractors: ['forty', 'fourty', 'thousand'] },
    { value: '750', context: '🏷️ 起拍价 ($)', distractors: ['fifteen', 'percent', 'thousand'] },
    { value: '6.3', context: '📦 包裹重量 (kg)', distractors: ['zero', 'thirty', 'thirteen'] },
    { value: '542', context: '🏨 酒店房号', distractors: ['fivety', 'fourty', 'hundred'] },
    { value: '45%', context: '🔥 限时折扣', distractors: ['fourty', 'percents', 'half'] },
    { value: '3.95', context: '🛒 超市单价 (£)', distractors: ['ninety', 'ninty', 'zero'] }
  ];

  // Extended big-number builder items (all bundled audio!)
  const extraBuild = [
    { value: '250', context: '🎫 演出票价 (£)' },
    { value: '403', context: '🚪 登机门编号' },
    { value: '1,100', context: '🏃 热身跑距 (m)' },
    { value: '6.03', context: '⏱️ 秒表成绩 (s)' },
    { value: '9.05', context: '⭐ 观众评分' },
    { value: '75%', context: '🔋 手机电量' },
    { value: '99%', context: '📥 下载进度' },
    { value: '3,846', context: '🏔️ 海拔高度 (m)' },
    { value: '82,043', context: '🏟️ 球场上座人数' },
    { value: '234,407', context: '🏙️ 城市人口估算' },
    { value: '3,089,342', context: '🌍 视频播放量' }
  ];

  // 2.9 Exact DK fractions (example + 4) + extended studio pool
  const ex29 = [
    { value: '3/5', example: true },
    { value: '1/3' },
    { value: '1/2' },
    { value: '1/4' },
    { value: '2/3' }
  ];

  const extraFractions = ['3/4', '1/5', '2/5', '4/5', '1/8', '3/8', '5/8', '7/8'];

  // Place-value showcase numbers for the interactive lab
  const placeValueSamples = ['110', '250', '342', '403', '1,200', '3,846', '82,043', '234,407', '3,089,342'];

  // Unit 02 stage metadata matching Unit 01's 5-column tactile card grid
  const stages = [
    { id: 'bidMatch', num: '01', ref: '2.5', title: '举牌连线', en: 'Bid Match', icon: '⇄', color: '#0E9AA7', desc: '看数字拍牌配对英文读法，原书 2.5 + 进阶随机模式！', xp: '60+ XP' },
    { id: 'spellDoctor', num: '02', ref: '2.6', title: '标签纠错', en: 'Spell Doctor', icon: '🩺', color: '#E05252', desc: '揪出 fourty / eightth 等拼写陷阱，支持二选一或盲拼修正！', xp: '80+ XP' },
    { id: 'auctionEar', num: '03', ref: '2.7', title: '听声竞拍', en: 'Auction Ear', icon: '📻', color: '#7C52A5', desc: '拍卖厅播报分辨 13/30、120/1,200，英美口音实时切换！', xp: '70+ XP' },
    { id: 'priceBuilder', num: '04', ref: '2.8', title: '报价拼装', en: 'Price Builder', icon: '🏷️', color: '#2563EB', desc: '带数位板与生活场景词块拼装大数、小数与百分数！', xp: '90+ XP' },
    { id: 'fractionStudio', num: '05', ref: '2.9', title: '分数工坊', en: 'Fraction Studio', icon: '🍰', color: '#F38B1C', desc: '看图读分数 + 亲手切披萨涂色 Boss 关，拿第二章金槌章！', xp: '100+ XP' }
  ];

  // Unit 02 badges (7 badges, matching Unit 01!)
  const badges = [
    { id: 'u2_first_lot', icon: '🔨', title: '金槌开张', desc: '掌握第 1 个数字词条', check: (s, c) => c.numMasteredCount >= 1 },
    { id: 'u2_matcher', icon: '🤝', title: '速配拍客', desc: '通关「举牌连线」', check: (s) => !!s.unit02Stages.bidMatch.cleared },
    { id: 'u2_doctor', icon: '🩺', title: '纠错神医', desc: '「标签纠错」拿到 3 星', check: (s) => s.unit02Stages.spellDoctor.stars >= 3 },
    { id: 'u2_ear', icon: '🎧', title: '辨音猎手', desc: '「听声竞拍」拿到 3 星', check: (s) => s.unit02Stages.auctionEar.stars >= 3 },
    { id: 'u2_builder', icon: '💎', title: '百万报价师', desc: '通关「报价拼装」', check: (s) => !!s.unit02Stages.priceBuilder.cleared },
    { id: 'u2_baker', icon: '🥧', title: '切饼大师', desc: '「分数工坊」拿到 3 星', check: (s) => s.unit02Stages.fractionStudio.stars >= 3 },
    { id: 'u2_clear', icon: '👑', title: '第二章通关王者', desc: '完成数字拍卖行全部 5 关', check: (s, c) => c.u2ClearedStages >= 5 }
  ];

  VQ.data.unit02 = {
    id: 'unit02',
    num: '02',
    title: 'Numbers',
    zh: '数字与计量',
    subtitle: '数字拍卖行 · Number Auction',
    pages: 'pp. 14–17',
    groups,
    cards,
    cardsList,
    totalCards: cardsList.length,
    ex25,
    ex26,
    extraSpelling,
    ex27,
    teenTyPairs,
    ex28,
    extraBuild,
    ex29,
    extraFractions,
    placeValueSamples,
    stages,
    badges
  };
})(window);
