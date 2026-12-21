/* =========================================================
   VocabQuest Data Pack — Unit 01: Countries and nationalities
   Source: English for Everyone - English Vocabulary Builder (DK, 2018), pp. 10–13
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.data = VQ.data || {};

  // 33 official countries from Module 1.1 (pp. 10–11)
  const countries = [
    // Americas (5)
    { id: 'ca', name: 'Canada', shortName: 'Canada', zh: '加拿大', region: 'americas', lat: 56, lng: -106, nationality: 'Canadian', natZh: '加拿大人 / 加拿大的', suffix: '-ian', stem: 'Canad', ending: 'ian', tip: '去掉结尾 -a，加上 -ian → Canadian' },
    { id: 'us', name: 'United States of America / US', shortName: 'United States (US)', zh: '美国', region: 'americas', lat: 39, lng: -98, nationality: 'American', natZh: '美国人 / 美国的', suffix: '-an', stem: 'Americ', ending: 'an', tip: '取 America 词干 + -an → American', aliases: ['us', 'usa', 'united states', 'united states of america', 'america', 'the us', 'the united states'] },
    { id: 'mx', name: 'Mexico', shortName: 'Mexico', zh: '墨西哥', region: 'americas', lat: 23.5, lng: -102, nationality: 'Mexican', natZh: '墨西哥人 / 墨西哥的', suffix: '-an', stem: 'Mexic', ending: 'an', tip: '把结尾 -o 换成 -an → Mexican' },
    { id: 'br', name: 'Brazil', shortName: 'Brazil', zh: '巴西', region: 'americas', lat: -12, lng: -51, nationality: 'Brazilian', natZh: '巴西人 / 巴西的', suffix: '-ian', stem: 'Brazil', ending: 'ian', tip: '直接加 -ian → Brazilian' },
    { id: 'ar', name: 'Argentina', shortName: 'Argentina', zh: '阿根廷', region: 'americas', lat: -36, lng: -64, nationality: 'Argentinian', natZh: '阿根廷人 / 阿根廷的', suffix: '-ian', stem: 'Argentin', ending: 'ian', tip: '去掉结尾 -a，加上 -ian → Argentinian' },

    // Europe (12)
    { id: 'gb', name: 'United Kingdom / UK', shortName: 'United Kingdom (UK)', zh: '英国', region: 'europe', lat: 54, lng: -2.5, nationality: 'British', natZh: '英国人 / 英国的', suffix: '-ish', stem: 'Brit', ending: 'ish', tip: '源自 Britain，变化为 British', aliases: ['uk', 'united kingdom', 'britain', 'great britain', 'the uk', 'the united kingdom'] },
    { id: 'ie', name: 'Republic of Ireland / ROI', shortName: 'Republic of Ireland (ROI)', zh: '爱尔兰共和国', region: 'europe', lat: 53.3, lng: -8, tip: '红绿白竖条是意大利，橙绿白竖条才是爱尔兰！', aliases: ['ireland', 'roi', 'republic of ireland', 'republic of ireland roi'] },
    { id: 'nl', name: 'Netherlands', shortName: 'Netherlands', zh: '荷兰', region: 'europe', lat: 52.3, lng: 5.3, tip: '国旗红白蓝横条（俄罗斯是白蓝红）', aliases: ['netherlands', 'the netherlands', 'holland'] },
    { id: 'de', name: 'Germany', shortName: 'Germany', zh: '德国', region: 'europe', lat: 51, lng: 10.5, nationality: 'German', natZh: '德国人 / 德国的', suffix: '-an', stem: 'Germ', ending: 'an', tip: '去掉 -y → German（不是 Germanyan）' },
    { id: 'fr', name: 'France', shortName: 'France', zh: '法国', region: 'europe', lat: 46.5, lng: 2.5, nationality: 'French', natZh: '法国人 / 法国的', suffix: 'special', stem: 'Fr', ending: 'ench', tip: '不规则变形：France → French' },
    { id: 'pt', name: 'Portugal', shortName: 'Portugal', zh: '葡萄牙', region: 'europe', lat: 39.5, lng: -8, nationality: 'Portuguese', natZh: '葡萄牙人 / 葡萄牙语(的)', suffix: '-ese', stem: 'Portug', ending: 'uese', tip: '去 -al 加 -uese → Portuguese' },
    { id: 'es', name: 'Spain', shortName: 'Spain', zh: '西班牙', region: 'europe', lat: 40.3, lng: -3.7, nationality: 'Spanish', natZh: '西班牙人 / 西班牙语(的)', suffix: '-ish', stem: 'Span', ending: 'ish', tip: '注意中间少了个 i：Spain → Spanish' },
    { id: 'cz', name: 'Czech Republic', shortName: 'Czech Republic', zh: '捷克共和国', region: 'europe', lat: 49.8, lng: 15.5, tip: '左侧蓝色三角形是捷克国旗的标志', aliases: ['czech republic', 'czechia'] },
    { id: 'pl', name: 'Poland', shortName: 'Poland', zh: '波兰', region: 'europe', lat: 52, lng: 19.5, nationality: 'Polish', natZh: '波兰人 / 波兰语(的)', suffix: '-ish', stem: 'Pol', ending: 'ish', tip: '去掉 -and 加 -ish → Polish（首字母大写！）' },
    { id: 'sk', name: 'Slovakia', shortName: 'Slovakia', zh: '斯洛伐克', region: 'europe', lat: 48.7, lng: 19.7, tip: '白蓝红底 + 红盾双十字徽章' },
    { id: 'gr', name: 'Greece', shortName: 'Greece', zh: '希腊', region: 'europe', lat: 39, lng: 22, nationality: 'Greek', natZh: '希腊人 / 希腊语(的)', suffix: 'special', stem: 'Gre', ending: 'ek', tip: '不规则变形：Greece → Greek' },
    { id: 'tr', name: 'Turkey', shortName: 'Turkey', zh: '土耳其', region: 'europe', lat: 39, lng: 35, nationality: 'Turkish', natZh: '土耳其人 / 土耳其语(的)', suffix: '-ish', stem: 'Turk', ending: 'ish', tip: '去掉 -ey 加 -ish → Turkish', aliases: ['turkey', 'turkiye', 'türkiye'] },

    // Africa & Middle East (3)
    { id: 'eg', name: 'Egypt', shortName: 'Egypt', zh: '埃及', region: 'africa_me', lat: 26.8, lng: 30.8, nationality: 'Egyptian', natZh: '埃及人 / 埃及的', suffix: '-ian', stem: 'Egypt', ending: 'ian', tip: '直接加 -ian → Egyptian' },
    { id: 'za', name: 'South Africa', shortName: 'South Africa', zh: '南非', region: 'africa_me', lat: -29, lng: 24, tip: '经典的绿色 Y 字形彩旗设计' },
    { id: 'ae', name: 'United Arab Emirates (UAE)', shortName: 'UAE', zh: '阿联酋', region: 'africa_me', lat: 24, lng: 54.5, tip: '左红竖条 + 绿白黑三横条', aliases: ['uae', 'united arab emirates', 'united arab emirates uae', 'the uae'] },

    // Asia & Oceania (13)
    { id: 'ru', name: 'Russia', shortName: 'Russia', zh: '俄罗斯', region: 'asia_oceania', lat: 60, lng: 90, nationality: 'Russian', natZh: '俄罗斯人 / 俄语(的)', suffix: '-an', stem: 'Russi', ending: 'an', tip: '保留 i 直接加 -an → Russian' },
    { id: 'mn', name: 'Mongolia', shortName: 'Mongolia', zh: '蒙古', region: 'asia_oceania', lat: 46.8, lng: 103.8, nationality: 'Mongolian', natZh: '蒙古人 / 蒙古语(的)', suffix: '-an', stem: 'Mongoli', ending: 'an', tip: '结尾加 -n → Mongolian' },
    { id: 'cn', name: 'China', shortName: 'China', zh: '中国', region: 'asia_oceania', lat: 35, lng: 104, nationality: 'Chinese', natZh: '中国人 / 中文(的)', suffix: '-ese', stem: 'Chin', ending: 'ese', tip: '去 -a 加 -ese → Chinese' },
    { id: 'kr', name: 'South Korea', shortName: 'South Korea', zh: '韩国', region: 'asia_oceania', lat: 36.5, lng: 127.8, tip: '太极图 + 四卦，白底清爽辨识度极高', aliases: ['south korea', 'korea'] },
    { id: 'jp', name: 'Japan', shortName: 'Japan', zh: '日本', region: 'asia_oceania', lat: 36.5, lng: 138.5, nationality: 'Japanese', natZh: '日本人 / 日语(的)', suffix: '-ese', stem: 'Japan', ending: 'ese', tip: '直接加 -ese → Japanese' },
    { id: 'th', name: 'Thailand', shortName: 'Thailand', zh: '泰国', region: 'asia_oceania', lat: 15, lng: 101, tip: '红-白-深蓝-白-红 对称五横条' },
    { id: 'ph', name: 'Philippines', shortName: 'Philippines', zh: '菲律宾', region: 'asia_oceania', lat: 13, lng: 122, tip: '蓝红两横条 + 白三角金色太阳三星', aliases: ['philippines', 'the philippines'] },
    { id: 'in', name: 'India', shortName: 'India', zh: '印度', region: 'asia_oceania', lat: 21, lng: 79, nationality: 'Indian', natZh: '印度人 / 印度的', suffix: '-an', stem: 'Indi', ending: 'an', tip: '结尾加 -n → Indian' },
    { id: 'pk', name: 'Pakistan', shortName: 'Pakistan', zh: '巴基斯坦', region: 'asia_oceania', lat: 30, lng: 69.5, nationality: 'Pakistani', natZh: '巴基斯坦人 / 巴基斯坦的', suffix: '-i', stem: 'Pakistan', ending: 'i', tip: '中东/南亚常见后缀 -i → Pakistani' },
    { id: 'sg', name: 'Singapore', shortName: 'Singapore', zh: '新加坡', region: 'asia_oceania', lat: 1.35, lng: 103.8, tip: '上红下白 + 左上新月五星' },
    { id: 'id', name: 'Indonesia', shortName: 'Indonesia', zh: '印度尼西亚', region: 'asia_oceania', lat: -2.5, lng: 118, tip: '上红下白两横条（波兰是上白下红，别搞反！）' },
    { id: 'au', name: 'Australia', shortName: 'Australia', zh: '澳大利亚', region: 'asia_oceania', lat: -25.5, lng: 134, nationality: 'Australian', natZh: '澳大利亚人 / 澳大利亚的', suffix: '-an', stem: 'Australi', ending: 'an', tip: '结尾加 -n → Australian（蓝底白星六颗）' },
    { id: 'nz', name: 'New Zealand', shortName: 'New Zealand', zh: '新西兰', region: 'asia_oceania', lat: -41.5, lng: 173, tip: '蓝底红心白边四颗星（与澳大利亚区分！）' }
  ];

  const countriesById = {};
  countries.forEach((c) => {
    countriesById[c.id] = c;
  });

  // 21 Nationality pairs from Module 1.2 (in exact DK order)
  const nationalityOrder = [
    'us', 'ca', 'mx', 'br', 'ar', 'gb', 'fr', 'ru', 'es', 'pt',
    'pl', 'gr', 'tr', 'eg', 'cn', 'jp', 'in', 'pk', 'mn', 'au', 'de'
  ];

  const suffixMeta = {
    '-an': { label: '-an / -n', color: '#2B7A78', bg: '#E3F5F4', desc: '最常见家族：American, Mexican, German, Russian, Indian…' },
    '-ian': { label: '-ian', color: '#2563EB', bg: '#E6F0FF', desc: '词尾常去 -a 或直接加：Canadian, Brazilian, Argentinian, Egyptian' },
    '-ish': { label: '-ish', color: '#D97706', bg: '#FFF3DC', desc: '欧洲主力家族：British, Spanish, Polish, Turkish' },
    '-ese': { label: '-ese', color: '#C84B6E', bg: '#FDE8EF', desc: '亚洲与葡语代表：Chinese, Japanese, Portuguese' },
    '-i': { label: '-i', color: '#7C52A5', bg: '#F1E9FB', desc: '南亚与中东常见：Pakistani' },
    'special': { label: '不规则', color: '#E05D5D', bg: '#FDE8E8', desc: '重点记忆特例：French (France), Greek (Greece)' }
  };

  // Exercise 1.3 (p. 12): Mark the correct country for each flag (1 example + 9 questions)
  const ex13 = [
    { example: true, answerId: 'kr', options: ['kr', 'cn', 'fr'] },
    { answerId: 'in', options: ['fr', 'in', 'gr'] },
    { answerId: 'de', options: ['br', 'ca', 'de'] },
    { answerId: 'mn', options: ['mn', 'ar', 'nz'] },
    { answerId: 'eg', options: ['pk', 'id', 'eg'] },
    { answerId: 'ca', options: ['ca', 'ph', 'mx'] },
    { answerId: 'th', options: ['th', 'tr', 'pt'] },
    { answerId: 'sk', options: ['id', 'in', 'sk'] },
    { answerId: 'ru', options: ['cn', 'au', 'ru'] },
    { answerId: 'jp', options: ['pl', 'jp', 'tr'] }
  ];

  // Exercise 1.4 (p. 12): Exact 10x11 letter grid
  const ex14 = {
    grid: [
      'SGAHAIFMCSS',
      'TARPQHREVOI',
      'MEGEMPAXDUN',
      'PRENTANIITG',
      'MENICKCCBHA',
      'EETIAIEODKP',
      'CHINASYTAOO',
      'XJNAMTQLARR',
      'BIABRAZILEE',
      'CINDONESIAC'
    ],
    words: [
      { id: 'mx', word: 'MEXICO', label: 'Mexico', example: true, start: [0, 7], end: [5, 7], color: '#3B82F6' },
      { id: 'id', word: 'INDONESIA', label: 'Indonesia', start: [9, 1], end: [9, 9], color: '#F38B1C' },
      { id: 'fr', word: 'FRANCE', label: 'France', start: [0, 6], end: [5, 6], color: '#E05D5D' },
      { id: 'cn', word: 'CHINA', label: 'China', start: [6, 0], end: [6, 4], color: '#DC2626' },
      { id: 'pk', word: 'PAKISTAN', label: 'Pakistan', start: [2, 5], end: [9, 5], color: '#2B9348' },
      { id: 'kr', word: 'SOUTHKOREA', label: 'South Korea', start: [0, 9], end: [9, 9], color: '#7C52A5' },
      { id: 'br', word: 'BRAZIL', label: 'Brazil', start: [8, 3], end: [8, 8], color: '#16A34A' },
      { id: 'sg', word: 'SINGAPORE', label: 'Singapore', start: [0, 10], end: [8, 10], color: '#0E9AA7' },
      { id: 'ar', word: 'ARGENTINA', label: 'Argentina', start: [0, 2], end: [8, 2], color: '#0284C7' }
    ]
  };

  // Exercise 1.5 (p. 13): Listening — circle the word you hear (exact answers from p. 322)
  const ex15 = [
    { example: true, target: 'Australian', options: ['Argentina', 'Australian', 'Australia'], countryId: 'au', isNat: true, note: '注意后缀 -ian：Australian（澳大利亚人/的）' },
    { target: 'Indian', options: ['India', 'Indian', 'Indonesian'], countryId: 'in', isNat: true, note: '听到结尾清晰的 /n/ → Indian（印度人），不是 India' },
    { target: 'Turkish', options: ['Spanish', 'Polish', 'Turkish'], countryId: 'tr', isNat: true, note: '都是 -ish 家族，听首音 /tɜːr/ → Turkish' },
    { target: 'Greece', options: ['Greece', 'Egypt', 'Greek'], countryId: 'gr', isNat: false, note: '结尾是 /s/ 音 → Greece（希腊国家），结尾 /k/ 才是 Greek' },
    { target: 'Netherlands', options: ['Thailand', 'Poland', 'Netherlands'], countryId: 'nl', isNat: false, note: '三音节且复数 s 结尾 → Netherlands（荷兰）' },
    { target: 'Portuguese', options: ['Chinese', 'Japanese', 'Portuguese'], countryId: 'pt', isNat: true, note: '都是 -ese 家族，听首音 /pɔːrtʃ/ → Portuguese' },
    { target: 'German', options: ['Germany', 'German', 'Japan'], countryId: 'de', isNat: true, note: '少一个音节 -y：German（德国人/德语），不是 Germany' },
    { target: 'Mongolian', options: ['Mongolian', 'Australia', 'Mongolia'], countryId: 'mn', isNat: true, note: '结尾多一个 /n/ → Mongolian（蒙古人/的）' },
    { target: 'China', options: ['China', 'Chinese', 'Canada'], countryId: 'cn', isNat: false, note: '结尾是 /ə/ 音 → China（中国），不是 Chinese' }
  ];

  // Exercise 1.6 (p. 13): Sort into COUNTRIES vs NATIONALITIES
  const ex16 = [
    { text: 'Russia', group: 'country', pairId: 'ru', example: true },
    { text: 'Russian', group: 'nationality', pairId: 'ru', example: true },
    { text: 'United Kingdom / UK', group: 'country', pairId: 'gb' },
    { text: 'British', group: 'nationality', pairId: 'gb' },
    { text: 'Poland', group: 'country', pairId: 'pl' },
    { text: 'Polish', group: 'nationality', pairId: 'pl' },
    { text: 'Pakistan', group: 'country', pairId: 'pk' },
    { text: 'Pakistani', group: 'nationality', pairId: 'pk' },
    { text: 'Japan', group: 'country', pairId: 'jp' },
    { text: 'Japanese', group: 'nationality', pairId: 'jp' }
  ];

  // Exercise 1.7 (p. 13): Write the correct country under each flag (exact answers from p. 322)
  const ex17 = [
    { countryId: 'za', example: true },
    { countryId: 'pt' },
    { countryId: 'gr' },
    { countryId: 'ph' },
    { countryId: 'tr' },
    { countryId: 'es' },
    { countryId: 'us' },
    { countryId: 'nz' },
    { countryId: 'ie' },
    { countryId: 'pl' }
  ];

  // Stage metadata for Chapter 01 hub
  const stages = [
    { id: 'flagDash', num: '01', ref: '1.3', title: '边境快检', en: 'Flag Dash', icon: '🛂', color: '#F38B1C', desc: '看国旗极速盖章，连击冲高分！', xp: '60+ XP' },
    { id: 'wordGrid', num: '02', ref: '1.4', title: '词海寻宝', en: 'Word Grid Radar', icon: '🔎', color: '#0E9AA7', desc: '还原原书 10×11 字母矩阵，荧光笔划线找国名。', xp: '80+ XP' },
    { id: 'radioDispatch', num: '03', ref: '1.5', title: '听力电台', en: 'Radio Dispatch', icon: '📻', color: '#7C52A5', desc: '听英音/美音报站，分辨近音国家与国籍。', xp: '70+ XP' },
    { id: 'passportSorter', num: '04', ref: '1.6', title: '护照分拣台', en: 'Passport Sorter', icon: '🗂️', color: '#2B9348', desc: '分拣国家与国籍，再触发后缀配对连击！', xp: '80+ XP' },
    { id: 'boardingGate', num: '05', ref: '1.7', title: '环球登机口', en: 'Boarding Gate', icon: '🛫', color: '#E05D5D', desc: '终极拼写 Boss 关，通关领取第一章签证章！', xp: '100+ XP' }
  ];

  // Badges for Unit 01
  const badges = [
    { id: 'first_stamp', icon: '🎫', title: '初出茅庐', desc: '收集第 1 枚国家印章', check: (s, c) => c.stampCount >= 1 },
    { id: 'combo_5', icon: '🔥', title: '五连击海关官', desc: '达成 5 连击答题', check: (s) => s.bestCombo >= 5 },
    { id: 'grid_master', icon: '🧭', title: '火眼金睛', desc: '通关「词海寻宝」', check: (s) => s.stages.wordGrid.cleared },
    { id: 'radio_ear', icon: '🎧', title: '顺风耳调度员', desc: '「听力电台」拿到 3 星', check: (s) => s.stages.radioDispatch.stars >= 3 },
    { id: 'suffix_pro', icon: '🧩', title: '后缀大师', desc: '掌握全部 21 组国籍词', check: (s, c) => c.natCount >= 21 },
    { id: 'globe_trotter', icon: '🌍', title: '环球旅行家', desc: '集齐全部 33 枚护照印章', check: (s, c) => c.stampCount >= 33 },
    { id: 'chapter_clear', icon: '👑', title: '第一章通关王者', desc: '完成全部 5 大闯关', check: (s, c) => c.clearedStages >= 5 }
  ];

  VQ.data.unit01 = {
    id: 'unit01',
    num: '01',
    title: 'Countries and nationalities',
    zh: '国家与国籍',
    subtitle: '环球护照大冒险 · Passport Express',
    pages: 'pp. 10–13',
    countries,
    countriesById,
    nationalityOrder,
    suffixMeta,
    regions: [
      { id: 'all', label: '全球 (33)', bounds: { minLon: -142, maxLon: 182, minLat: -52, maxLat: 76 } },
      { id: 'americas', label: '美洲 (5)', bounds: { minLon: -138, maxLon: -32, minLat: -52, maxLat: 72 } },
      { id: 'europe', label: '欧洲 (12)', bounds: { minLon: -18, maxLon: 48, minLat: 31, maxLat: 68 } },
      { id: 'africa_me', label: '非洲与中东 (3)', bounds: { minLon: -12, maxLon: 65, minLat: -38, maxLat: 38 } },
      { id: 'asia_oceania', label: '亚洲与大洋洲 (13)', bounds: { minLon: 42, maxLon: 182, minLat: -49, maxLat: 72 } }
    ],
    ex13,
    ex14,
    ex15,
    ex16,
    ex17,
    stages,
    badges
  };
})(window);
