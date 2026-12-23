/* =========================================================
   VocabQuest Data Pack — Unit 03: Time expressions
   Source: English for Everyone - English Vocabulary Builder (DK, 2018), pp. 18–21
   Answer key verified against p. 322
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});
  VQ.data = VQ.data || {};

  const groups = [
    { id: 'span', short: '时间跨度', title: 'Time spans', zh: '时间跨度', ref: '3.1', color: '#0E9AA7', bg: '#DCF4F6', icon: '📅', rule: '从 day → week → fortnight (两周, 英) → month → year → decade (10年) → century (100年) → millennium (1000年)。' },
    { id: 'weekday', short: '星期', title: 'Days of the week', zh: '星期一至周日', ref: '3.1', color: '#2563EB', bg: '#E6F0FF', icon: '🗓️', rule: '英语中星期单词首字母必须大写！常与介词 on 搭配：on Monday、on Friday。' },
    { id: 'month', short: '月份', title: 'Months', zh: '十二个月份', ref: '3.1', color: '#7C52A5', bg: '#F2EBFB', icon: '🌙', rule: '月份首字母也必须大写！常与介词 in 搭配：in August、in September。注意缩写 Sept / Nov / Dec。' },
    { id: 'daypart', short: '时段与单位', title: 'Parts of day & units', zh: '一天时段与时长', ref: '3.2', color: '#F38B1C', bg: '#FFF1DC', icon: '🌅', rule: 'in the morning / afternoon / evening，但夜间是 at night！minute 的 u 读 /ɪ/。' },
    { id: 'season', short: '四季', title: 'Seasons', zh: '春夏秋冬', ref: '3.2', color: '#229954', bg: '#E3F7EB', icon: '🍂', rule: '季节单词通常小写。美式英语说 fall，英式英语说 autumn！' },
    { id: 'frequency', short: '频率表达', title: 'Frequency', zh: '频率与副词', ref: '3.2', color: '#E05252', bg: '#FDE8E8', icon: '🔁', rule: '频率副词由高到低：always (100%) → usually (75%) → often (50%) → sometimes (25%) → never (0%)。' }
  ];

  const items = [
    // Spans (3.1)
    { id: 'day', word: 'day', zh: '一天 / 白天', group: 'span', visual: 'cal_day', short: '1d', tip: '24 小时为一天，也可表示白天（相对 night）。' },
    { id: 'week', word: 'week', zh: '一周', group: 'span', visual: 'cal_week', short: '7d', tip: '7 天为一周：a week / every week。' },
    { id: 'fortnight', word: 'two weeks', alt: 'fortnight (UK)', speak: 'two weeks. In British English, a fortnight', zh: '两周（英式 fortnight）', group: 'span', visual: 'cal_2weeks', short: '14d', tip: '英式英语把两周称作 fortnight（fourteen nights）。' },
    { id: 'month', word: 'month', zh: '一个月', group: 'span', visual: 'cal_month', short: '30d', tip: '复数 months；“每月”是 monthly。' },
    { id: 'weekend', word: 'weekend', zh: '周末', group: 'span', visual: 'cal_weekend', short: 'SAT–SUN', tip: '英式说 at the weekend，美式说 on the weekend。' },
    { id: 'year', word: 'year', zh: '一年', group: 'span', visual: 'cal_year', short: '12m', tip: '12 个月 / 365 天。' },
    { id: 'decade', word: 'decade', zh: '十年', group: 'span', visual: 'cal_range', short: '1990|1999', tip: '10 年为一个 decade（如 1990–1999）。' },
    { id: 'century', word: 'century', zh: '一世纪（100年）', group: 'span', visual: 'cal_range', short: '2000|2099', tip: '100 年为一个 century（cent- 表示“百”）。' },
    { id: 'millennium', word: 'millennium', zh: '一千年（千禧年）', group: 'span', visual: 'cal_range', short: '1000|1999', tip: '注意双写 l 和双写 n：mi-ll-e-nn-ium！' },

    // Weekdays (3.1)
    { id: 'Monday', word: 'Monday', zh: '星期一', group: 'weekday', visual: 'cal_badge', short: 'MON', color: '#0E9AA7', tip: '每周第一个工作日，缩写 Mon。' },
    { id: 'Tuesday', word: 'Tuesday', zh: '星期二', group: 'weekday', visual: 'cal_badge', short: 'TUE', color: '#2563EB', tip: '注意中间的 ue：Tues-day，别和 Thursday 混淆！' },
    { id: 'Wednesday', word: 'Wednesday', zh: '星期三', group: 'weekday', visual: 'cal_badge', short: 'WED', color: '#0284C7', tip: '发音不读 d：/ˈwenzdeɪ/，但拼写一定要写 d！' },
    { id: 'Thursday', word: 'Thursday', zh: '星期四', group: 'weekday', visual: 'cal_badge', short: 'THU', color: '#7C52A5', tip: '以 Th- 开头，与 Tuesday (T-) 区分！' },
    { id: 'Friday', word: 'Friday', zh: '星期五', group: 'weekday', visual: 'cal_badge', short: 'FRI', color: '#229954', tip: 'TGIF! Thank God It’s Friday!' },
    { id: 'Saturday', word: 'Saturday', zh: '星期六', group: 'weekday', visual: 'cal_badge', short: 'SAT', color: '#F38B1C', tip: 'Sat-ur-day，周末第一天。' },
    { id: 'Sunday', word: 'Sunday', zh: '星期日', group: 'weekday', visual: 'cal_badge', short: 'SUN', color: '#E05252', tip: 'Sun-day，名字源于太阳！' },

    // Months (3.1)
    { id: 'January', word: 'January', zh: '一月', group: 'month', visual: 'cal_month_badge', short: 'Jan', tip: '注意拼写 Jan-u-ary。' },
    { id: 'February', word: 'February', zh: '二月', group: 'month', visual: 'cal_month_badge', short: 'Feb', tip: '高频易漏字母 r：Feb-r-uary！' },
    { id: 'March', word: 'March', zh: '三月', group: 'month', visual: 'cal_month_badge', short: 'Mar', tip: '首字母大写：March。' },
    { id: 'April', word: 'April', zh: '四月', group: 'month', visual: 'cal_month_badge', short: 'Apr', tip: '读 /ˈeɪprəl/，A-p-r-i-l。' },
    { id: 'May', word: 'May', zh: '五月', group: 'month', visual: 'cal_month_badge', short: 'May', tip: '最短的月份名，无需缩写。' },
    { id: 'June', word: 'June', zh: '六月', group: 'month', visual: 'cal_month_badge', short: 'Jun', tip: '与 July 区分：Jun (6月) / Jul (7月)。' },
    { id: 'July', word: 'July', zh: '七月', group: 'month', visual: 'cal_month_badge', short: 'Jul', tip: '重音在后：Ju-LY。' },
    { id: 'August', word: 'August', zh: '八月', group: 'month', visual: 'cal_month_badge', short: 'Aug', tip: '读 /ˈɔːɡəst/，拼写 Au-gust。' },
    { id: 'September', word: 'September', zh: '九月', group: 'month', visual: 'cal_month_badge', short: 'Sept', tip: '缩写常见 Sept 或 Sep。' },
    { id: 'October', word: 'October', zh: '十月', group: 'month', visual: 'cal_month_badge', short: 'Oct', tip: 'Oc-to-ber，万圣节在这个月。' },
    { id: 'November', word: 'November', zh: '十一月', group: 'month', visual: 'cal_month_badge', short: 'Nov', tip: '注意中间的 em：No-vem-ber。' },
    { id: 'December', word: 'December', zh: '十二月', group: 'month', visual: 'cal_month_badge', short: 'Dec', tip: '全年最后一个月：De-cem-ber。' },

    // Dayparts & clock units (3.2)
    { id: 'daytime', word: 'day', zh: '白天', group: 'daypart', visual: 'sky_day', short: 'DAY', tip: '晴空太阳高挂表示白天。', hideInVault: true },
    { id: 'night', word: 'night', zh: '夜晚', group: 'daypart', visual: 'sky_night', short: 'NIGHT', tip: '固定搭配：at night（不是 in the night）。' },
    { id: 'morning', word: 'morning', zh: '早上 / 上午', group: 'daypart', visual: 'sky_morning', short: 'AM', tip: '太阳刚升起：in the morning。' },
    { id: 'afternoon', word: 'afternoon', zh: '下午', group: 'daypart', visual: 'sky_afternoon', short: 'PM', tip: '午后太阳偏高：in the afternoon。' },
    { id: 'evening', word: 'evening', zh: '傍晚 / 晚上', group: 'daypart', visual: 'sky_evening', short: 'EVE', tip: '夕阳西下：in the evening。' },
    { id: 'minute', word: 'minute', zh: '分钟', group: 'daypart', visual: 'clock_min', short: '1m', tip: '60 秒 = 1 minute，读 /ˈmɪnɪt/。' },
    { id: 'hour', word: 'hour', zh: '小时', group: 'daypart', visual: 'clock_hour', short: '1h', tip: '首字母 h 不发音！要说 an hour。' },

    // Seasons (3.2)
    { id: 'spring', word: 'spring', zh: '春天', group: 'season', visual: 'tree_spring', short: 'SPR', tip: '嫩芽初绽的春季：in spring。' },
    { id: 'summer', word: 'summer', zh: '夏天', group: 'season', visual: 'tree_summer', short: 'SUM', tip: '郁郁葱葱的夏季：in summer。' },
    { id: 'fall', word: 'fall', alt: 'autumn (UK)', speak: 'fall. In British English, autumn', zh: '秋天（英 autumn / 美 fall）', group: 'season', visual: 'tree_autumn', short: 'AUT', tip: 'autumn 结尾的 n 不发音！美式常说 fall。' },
    { id: 'winter', word: 'winter', zh: '冬天', group: 'season', visual: 'tree_winter', short: 'WIN', tip: '落叶归根的冬季：in winter。' },

    // Frequency calendars & adverbs (3.2)
    { id: 'once a week', word: 'once a week', zh: '每周一次', group: 'frequency', visual: 'freq_cal', short: '1', tip: '一次用 once（不是 one time）。' },
    { id: 'twice a week', word: 'twice a week', zh: '每周两次', group: 'frequency', visual: 'freq_cal', short: '2', tip: '两次用 twice（比 two times 更地道）。' },
    { id: 'three times a week', word: 'three times a week', zh: '每周三次', group: 'frequency', visual: 'freq_cal', short: '3', tip: '三次及以上用 数字 + times。' },
    { id: 'every day', word: 'every day', zh: '每天', group: 'frequency', visual: 'freq_cal', short: 'all', tip: '作时间状语分开写：every day。' },
    { id: 'every other day', word: 'every other day', zh: '每隔一天', group: 'frequency', visual: 'freq_cal', short: 'alt', tip: '高频地道表达：every other + 单数名词。' },
    { id: 'hourly', word: 'hourly', zh: '每小时的/地', group: 'frequency', visual: 'freq_list', short: '9am|10am|11am|12pm', tip: 'hour + ly = 每小时一次。' },
    { id: 'daily', word: 'daily', zh: '每天的/地', group: 'frequency', visual: 'freq_list', short: 'MON|TUE|WED|THU', tip: 'day 改 y 为 i 再加 ly。' },
    { id: 'weekly', word: 'weekly', zh: '每周的/地', group: 'frequency', visual: 'freq_list', short: 'JAN 1|JAN 8|JAN 15|JAN 22', tip: 'week + ly = 每周一次。' },
    { id: 'monthly', word: 'monthly', zh: '每月的/地', group: 'frequency', visual: 'freq_list', short: 'JAN|FEB|MAR|APR', tip: 'month + ly = 每月一次。' },
    { id: 'always', word: 'always', zh: '总是 (100%)', group: 'frequency', visual: 'freq_pie', short: '100', tip: '100% 满格频率：I always drink water.' },
    { id: 'usually', word: 'usually', zh: '通常 (75%)', group: 'frequency', visual: 'freq_pie', short: '75', tip: '大约 75%–85% 频率。' },
    { id: 'often', word: 'often', zh: '经常 (50%)', group: 'frequency', visual: 'freq_pie', short: '50', tip: '大约 50%–65% 频率；字母 t 常不发音。' },
    { id: 'sometimes', word: 'sometimes', zh: '有时 (25%)', group: 'frequency', visual: 'freq_pie', short: '25', tip: '大约 25% 频率，末尾有 s！' },
    { id: 'never', word: 'never', zh: '从不 (0%)', group: 'frequency', visual: 'freq_pie', short: '0', tip: '0% 空白圆环：She is never late.' }
  ];

  const itemsById = {};
  items.forEach((it) => { itemsById[it.id] = it; });
  const uniqueCards = items.filter((x) => !x.hideInVault);

  // 3.3 Exact DK missing-letters fill (p. 20)
  const ex33 = [
    { itemId: 'January', mask: 'J_nu_r_', answer: 'January', example: true, tip: '一月：Jan-u-ary' },
    { itemId: 'Tuesday', mask: 'T_e_d_y', answer: 'Tuesday', tip: '星期二：T-u-e-s-d-a-y（别漏 u 和 s！）' },
    { itemId: 'decade', mask: 'd_c_d_', answer: 'decade', tip: '十年：d-e-c-a-d-e' },
    { itemId: 'November', mask: 'N_v_m__r', answer: 'November', tip: '十一月：No-vem-ber' },
    { itemId: 'week', mask: 'w__k', answer: 'week', tip: '一周：双写 ee（week）' },
    { itemId: 'August', mask: 'A__u_t', answer: 'August', tip: '八月：Au-gust' },
    { itemId: 'year', mask: 'y__r', answer: 'year', tip: '一年：y-e-a-r' }
  ];

  // Extended fill pool
  const extraFill = [
    { itemId: 'February', mask: 'F_br_ar_', answer: 'February', tip: '二月最容易漏掉第一个 r！' },
    { itemId: 'Wednesday', mask: 'W_dn_sd_y', answer: 'Wednesday', tip: '星期三中间的 d 不发音但要写出来！' },
    { itemId: 'Thursday', mask: 'Th_rsd_y', answer: 'Thursday', tip: '星期四：Th-urs-day' },
    { itemId: 'millennium', mask: 'm_ll_nn__m', answer: 'millennium', tip: '千禧年：双写 ll 和双写 nn！' },
    { itemId: 'fall', mask: 'a_t_mn', answer: 'autumn', tip: '英式秋天：结尾 n 不发音。', useId: 'fall' },
    { itemId: 'September', mask: 'S_pt_mb_r', answer: 'September', tip: '九月：Sep-tem-ber' },
    { itemId: 'sometimes', mask: 's_m_t_m_s', answer: 'sometimes', tip: '有时：末尾有 s！' }
  ];

  // 3.4 Exact DK odd-one-out (p. 20, answer key p. 322)
  const ex34 = [
    { example: true, words: ['Monday', 'August', 'Wednesday'], odd: 'August', why: 'August 是月份，另外两个是星期。' },
    { words: ['October', 'day', 'week'], odd: 'October', why: 'October 是月份，day 和 week 是时间跨度。' },
    { words: ['evening', 'hour', 'afternoon'], odd: 'hour', why: 'hour 是时长单位，另外两个是一天中的时段。' },
    { words: ['December', 'Friday', 'March'], odd: 'Friday', why: 'Friday 是星期，December 和 March 是月份。' },
    { words: ['millennium', 'fall', 'spring'], odd: 'millennium', why: 'millennium 是时间跨度，fall 和 spring 是季节。' },
    { words: ['winter', 'night', 'morning'], odd: 'winter', why: 'winter 是季节，night 和 morning 是时段。' },
    { words: ['sometimes', 'century', 'always'], odd: 'century', why: 'century 是时间跨度，另外两个是频率副词。' },
    { words: ['summer', 'spring', 'minute'], odd: 'minute', why: 'minute 是时长单位，summer 和 spring 是季节。' },
    { words: ['month', 'hourly', 'weekend'], odd: 'hourly', why: 'hourly 是频率词，month 和 weekend 是时间段。' },
    { words: ['day', 'week', 'often'], odd: 'often', why: 'often 是频率副词，day 和 week 是时间跨度。' }
  ];

  // 3.5 Exact DK crossword (8x8 grid, verified intersections!)
  const ex35 = {
    rows: 8,
    cols: 8,
    words: [
      { num: 1, dir: 'across', row: 1, col: 0, answer: 'SPRING', itemId: 'spring', clue: '1 横 · 春天（原书例题）', example: true },
      { num: 2, dir: 'across', row: 3, col: 2, answer: 'DECADE', itemId: 'decade', clue: '2 横 · 十年 (1990–1999)' },
      { num: 3, dir: 'across', row: 5, col: 0, answer: 'DAY', itemId: 'daytime', clue: '3 横 · 白天 / 一天' },
      { num: 4, dir: 'down', row: 0, col: 2, answer: 'FRIDAY', itemId: 'Friday', clue: '4 竖 · 星期五 (FRI)' },
      { num: 5, dir: 'down', row: 3, col: 5, answer: 'APRIL', itemId: 'April', clue: '5 竖 · 四月 (Apr)' },
      { num: 6, dir: 'down', row: 2, col: 7, answer: 'NEVER', itemId: 'never', clue: '6 竖 · 从不 (0%)' }
    ]
  };

  // 3.6 Exact DK listening image-choice (p. 21, p. 322 verified)
  const ex36 = [
    { example: true, targetId: 'June', options: ['July', 'June', 'April'], note: '听到 /dʒuːn/ 是 June（6月），July 重音在后。' },
    { targetId: 'morning', options: ['morning', 'afternoon', 'evening'], note: '太阳初升是 morning（早上）。' },
    { targetId: 'Thursday', options: ['Thursday', 'Tuesday', 'Sunday'], note: '咬舌音 /θ/ 开头 → Thursday（星期四）。' },
    { targetId: 'millennium', options: ['century', 'millennium', 'year'], note: '1000–1999 一千年 = millennium！' },
    { targetId: 'October', options: ['September', 'December', 'October'], note: 'Oc-to-ber（10月）。' },
    { targetId: 'winter', options: ['winter', 'summer', 'fall'], note: '落叶光秃的寒树 = winter（冬天）。' },
    { targetId: 'three times a week', options: ['twice a week', 'once a week', 'three times a week'], note: '三个勾勾 = three times a week（每周三次）。' },
    { targetId: 'Monday', options: ['Wednesday', 'Monday', 'Friday'], note: 'MON = Monday（星期一）。' }
  ];

  // 3.7 Exact DK word chain (p. 21 snake string, verified 100%!)
  const ex37 = {
    words: [
      { word: 'millennium', display: 'millennium', example: true },
      { word: 'weekly', display: 'weekly' },
      { word: 'september', display: 'September' },
      { word: 'afternoon', display: 'afternoon' },
      { word: 'hourly', display: 'hourly' },
      { word: 'sometimes', display: 'sometimes' },
      { word: 'everyday', display: 'every day' },
      { word: 'usually', display: 'usually' },
      { word: 'twiceaweek', display: 'twice a week' }
    ]
  };

  // Extra random chain pool
  const extraChainWords = [
    { word: 'century', display: 'century' },
    { word: 'decade', display: 'decade' },
    { word: 'weekend', display: 'weekend' },
    { word: 'wednesday', display: 'Wednesday' },
    { word: 'february', display: 'February' },
    { word: 'november', display: 'November' },
    { word: 'morning', display: 'morning' },
    { word: 'evening', display: 'evening' },
    { word: 'summer', display: 'summer' },
    { word: 'winter', display: 'winter' },
    { word: 'monthly', display: 'monthly' },
    { word: 'always', display: 'always' },
    { word: 'never', display: 'never' },
    { word: 'onceaweek', display: 'once a week' }
  ];

  // Time scale ordered ladder for the Atlas lab
  const scaleLadder = ['minute', 'hour', 'day', 'weekend', 'week', 'fortnight', 'month', 'year', 'decade', 'century', 'millennium'];

  // Frequency gauge ordered ladder
  const freqLadder = ['never', 'sometimes', 'often', 'usually', 'always'];

  // UK vs US comparisons for Atlas lab
  const ukUsPairs = [
    { title: '两周', uk: 'fortnight', us: 'two weeks', tip: '英式常用 fortnight，源自 fourteen nights（14个夜晚）。' },
    { title: '秋天', uk: 'autumn', us: 'fall', tip: 'autumn 词尾的 n 不发音！美式形象地说落叶季 fall。' },
    { title: '在周末', uk: 'at the weekend', us: 'on the weekend', tip: '两种介词都正确，看你偏好英式还是美式。' },
    { title: '一月/九月缩写', uk: 'Jan / Sept', us: 'Jan. / Sep.', tip: '美式缩写常带句点，英式通常不带。' }
  ];

  // Unit 03 stages (5-column tactile card grid)
  const stages = [
    { id: 'stationFill', num: '01', ref: '3.3', title: '车站填词', en: 'Station Fill', icon: '🧩', color: '#0E9AA7', desc: '看日历图标补全缺失字母，支持积木点填与键盘拼写！', xp: '60+ XP' },
    { id: 'oddTicket', num: '02', ref: '3.4', title: '异类快检', en: 'Odd Ticket', icon: '🎫', color: '#E05252', desc: '列车验票员极速 3 选 1，揪出不同类别的时间词！', xp: '70+ XP' },
    { id: 'timeCrossword', num: '03', ref: '3.5', title: '纵横时刻表', en: 'Crossword', icon: '▦', color: '#2563EB', desc: '1:1 还原原书 8×8 纵横填字棋盘，看图填入交叉单词！', xp: '90+ XP' },
    { id: 'stationRadio', num: '04', ref: '3.6', title: '站台广播', en: 'Station Radio', icon: '📻', color: '#7C52A5', desc: '听播报看图三选一，分辨晨午暮、四季与周几！', xp: '70+ XP' },
    { id: 'wordChain', num: '05', ref: '3.7', title: '词链切割', en: 'Word Chain', icon: '✂️', color: '#F38B1C', desc: '终极 Boss 关！在字母蛇形长链上咔嚓切出全部 9 个时间词！', xp: '100+ XP' }
  ];

  // Unit 03 badges (7 badges -> 21 total series badges!)
  const badges = [
    { id: 'u3_first_ticket', icon: '🎟️', title: '首班启程', desc: '掌握第 1 个时间词汇', check: (s, c) => c.timeMasteredCount >= 1 },
    { id: 'u3_filler', icon: '🧩', title: '拼词站长', desc: '通关「车站填词」', check: (s) => !!s.unit03Stages.stationFill.cleared },
    { id: 'u3_inspector', icon: '🕵️', title: '火眼验票员', desc: '「异类快检」拿到 3 星', check: (s) => s.unit03Stages.oddTicket.stars >= 3 },
    { id: 'u3_cross', icon: '▦', title: '纵横大师', desc: '通关「纵横时刻表」', check: (s) => !!s.unit03Stages.timeCrossword.cleared },
    { id: 'u3_radio', icon: '📢', title: '站台听音王', desc: '「站台广播」拿到 3 星', check: (s) => s.unit03Stages.stationRadio.stars >= 3 },
    { id: 'u3_chain', icon: '✂️', title: '切链快刀手', desc: '通关「词链切割」', check: (s) => !!s.unit03Stages.wordChain.cleared },
    { id: 'u3_clear', icon: '👑', title: '第三章通关王者', desc: '完成时钟特快列车全部 5 关', check: (s, c) => c.u3ClearedStages >= 5 }
  ];

  VQ.data.unit03 = {
    id: 'unit03',
    num: '03',
    title: 'Time expressions',
    zh: '时间表达',
    subtitle: '时钟特快列车 · Time Express',
    pages: 'pp. 18–21',
    groups,
    items,
    itemsById,
    uniqueCards,
    totalCards: uniqueCards.length,
    ex33,
    extraFill,
    ex34,
    ex35,
    ex36,
    ex37,
    extraChainWords,
    scaleLadder,
    freqLadder,
    ukUsPairs,
    stages,
    badges
  };
})(window);
