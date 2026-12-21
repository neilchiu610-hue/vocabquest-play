/* =========================================================
   VocabQuest Engine — DK Book Series Roadmap Registry
   English for Everyone: English Vocabulary Builder (DK, 2018)
   12 Themes · 78 Units · 3,000+ Words & Phrases
   ========================================================= */
(function (root) {
  const VQ = (root.VocabQuest = root.VocabQuest || {});

  VQ.series = {
    bookTitle: 'English for Everyone: English Vocabulary Builder',
    publisher: 'DK (2018)',
    totalUnits: 78,
    totalWords: '3,000+',
    themes: [
      {
        id: 'getting-started',
        title: 'Getting Started',
        zh: '启程篇',
        range: '01–08',
        color: '#F38B1C',
        icon: '🧭',
        units: [
          { num: '01', title: 'Countries and nationalities', zh: '国家与国籍', status: 'live', genre: '环球护照大冒险', icon: '🛂', pages: '10–13' },
          { num: '02', title: 'Numbers', zh: '数字与计量', status: 'soon', genre: '拍卖行速算挑战', icon: '🔢', pages: '14–17' },
          { num: '03', title: 'Time expressions', zh: '时间表达', status: 'soon', genre: '时钟特快列车', icon: '⏰', pages: '18–21' },
          { num: '04', title: 'Daily routines', zh: '日常作息', status: 'soon', genre: '24小时生活连击', icon: '☀️', pages: '22–25' },
          { num: '05', title: 'Describing things: facts', zh: '描述事物：事实', status: 'soon', genre: '侦探物品鉴宝', icon: '🔍', pages: '26–29' },
          { num: '06', title: 'Describing things: opinions', zh: '描述事物：观点', status: 'soon', genre: '毒舌评论家', icon: '💬', pages: '30–33' },
          { num: '07', title: 'Sharing information', zh: '分享信息', status: 'soon', genre: '电台速报局', icon: '📡', pages: '34–37' },
          { num: '08', title: 'Common English idioms', zh: '常见英语习语', status: 'soon', genre: '习语破译室', icon: '🎭', pages: '38–41' }
        ]
      },
      { id: 'home', title: 'Home', zh: '居家生活', range: '09–13', color: '#4E9F6A', icon: '🏠', count: 5, sample: 'Around the house · Kitchen · Chores · Tools · Renting' },
      { id: 'people', title: 'People', zh: '人物社交', range: '14–26', color: '#E05D5D', icon: '🧑‍🤝‍🧑', count: 13, sample: 'Body · Clothes · Personality · Family · Education · Law' },
      { id: 'food', title: 'Food and Drink', zh: '美食饮品', range: '27–32', color: '#D97706', icon: '🍽️', count: 6, sample: 'Meat & Fish · Fruit · Vegetables · Desserts · Eating out' },
      { id: 'work', title: 'Work', zh: '职场商战', range: '33–41', color: '#2E6F9E', icon: '💼', count: 9, sample: 'Jobs · Office · Meetings · Business idioms · Skills' },
      { id: 'travel', title: 'Travel', zh: '旅行出行', range: '42–48', color: '#0E9AA7', icon: '✈️', count: 7, sample: 'Transportation · Driving · Accommodation · Camping · Beach' },
      { id: 'environment', title: 'The Environment', zh: '自然环境', range: '49–51', color: '#3F8E4F', icon: '🌿', count: 3, sample: 'Weather · Geography · Environmental concerns' },
      { id: 'animals', title: 'Animals', zh: '动物世界', range: '52–55', color: '#9C6B30', icon: '🦊', count: 4, sample: 'Pets · Wild animals · Birds & bugs · Sea creatures' },
      { id: 'activities', title: 'Activities', zh: '运动休闲', range: '56–60', color: '#E65A28', icon: '⚽', count: 5, sample: 'Free time · Abilities · Sports · Soccer · Venues' },
      { id: 'arts', title: 'Arts and the Media', zh: '艺术传媒', range: '61–65', color: '#7C52A5', icon: '🎬', count: 5, sample: 'Books · Music · Movies · TV · Media & celebrity' },
      { id: 'health', title: 'Health', zh: '健康医疗', range: '66–71', color: '#C84B6E', icon: '❤️', count: 6, sample: 'Sickness · Medicine · Healthy eating · Fitness' },
      { id: 'town', title: 'Around Town', zh: '城市漫步', range: '72–75', color: '#3C7A89', icon: '🏙️', count: 4, sample: 'Town · Shopping · Supermarket · Urban life' },
      { id: 'scitech', title: 'Science & Tech', zh: '科技未来', range: '76–78', color: '#2563EB', icon: '🚀', count: 3, sample: 'Gadgets · Future tech · Science' }
    ]
  };
})(window);
