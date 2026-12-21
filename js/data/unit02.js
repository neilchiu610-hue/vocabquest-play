/* Unit 02 · Numbers. Entries share their written form with the audio engine. */
(function (VQ) {
  const groups = [
    ['基数词', 'Cardinal numbers', '13 到 19 多以 -teen 结尾。整十数多以 -ty 结尾，注意听最后的 n。'],
    ['序数词', 'Ordinal numbers', '11、12、13 都用 th。复合序数词只改变最后一个词，如 twenty-first。'],
    ['大数', 'Large numbers', '从右向左每三位一组，依次是千、百万。具体数目后的 hundred、thousand 和 million 不加 s。'],
    ['分数', 'Fractions', '分子读基数词，分母通常读序数词。分子大于 1 时分母用复数，如 two thirds。'],
    ['小数', 'Decimals', '小数点读 point，后面的数字逐位读。英国也常把 0 读作 nought。'],
    ['百分数', 'Percentages', '先读数字，再加 percent。不论前面的数字是多少，percent 都不加 s。']
  ];
  const cards = {};
  function add(group, value, words, alt) {
    cards[value] = { value: String(value), words, group, alt };
  }
  const ones = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  ones.forEach((w, i) => add(0, i, w));
  'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').forEach((w, i) => add(0, (i + 2) * 10, w));
  for (const n of [21, 22, 25, 36, 42, 58, 64, 73, 86, 91, 99]) {
    add(0, n, cards[n - n % 10].words + '-' + ones[n % 10]);
  }
  add(0, 100, 'one hundred', 'a hundred');
  'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth twenty-first twenty-second twenty-third thirtieth'.split(' ').forEach((w, i) => {
    const n = i === 23 ? 30 : i + 1;
    add(1, n + ({1:'st', 2:'nd', 3:'rd', 21:'st', 22:'nd', 23:'rd'}[n] || 'th'), w);
  });
  [
    ['110','one hundred and ten'], ['120','one hundred and twenty'], ['127','one hundred and twenty-seven'],
    ['172','one hundred and seventy-two'], ['173','one hundred and seventy-three'],
    ['200','two hundred'], ['250','two hundred and fifty'], ['300','three hundred'],
    ['342','three hundred and forty-two'], ['403','four hundred and three'], ['413','four hundred and thirteen'],
    ['430','four hundred and thirty'], ['542','five hundred and forty-two'], ['750','seven hundred and fifty'],
    ['1,000','one thousand','a thousand'], ['1,100','one thousand one hundred'], ['1,200','one thousand two hundred'],
    ['3,846','three thousand eight hundred and forty-six'], ['82,043','eighty-two thousand and forty-three'],
    ['234,407','two hundred and thirty-four thousand four hundred and seven'],
    ['1,000,000','one million','a million'], ['3,089,342','three million eighty-nine thousand three hundred and forty-two']
  ].forEach(row => add(2, ...row));
  [
    ['1/2','a half','one half'], ['1/3','a third','one third'], ['2/3','two thirds'],
    ['1/4','a quarter','one quarter'], ['3/4','three quarters'], ['1/5','a fifth','one fifth'],
    ['2/5','two fifths'], ['3/5','three fifths'], ['4/5','four fifths'],
    ['1/8','an eighth','one eighth'], ['3/8','three eighths'], ['5/8','five eighths'], ['7/8','seven eighths']
  ].forEach(row => add(3, ...row));
  [
    ['0.5','nought point five','zero point five'], ['1.7','one point seven'], ['2.5','two point five'],
    ['3.95','three point nine five'], ['3.97','three point nine seven'], ['6.3','six point three'],
    ['6.03','six point zero three'], ['9.05','nine point zero five']
  ].forEach(row => add(4, ...row));
  [1,10,15,20,25,45,50,75,90,99].forEach(n => {
    const tens = n - n % 10;
    add(5, n + '%', (cards[n]?.words || cards[tens].words + '-' + ones[n % 10]) + ' percent');
  });
  const stages = [
    ['举牌配对', '按数字找英文，配成六对拍卖牌。', '⇄', '#137b80'],
    ['标签纠错', '找出拼写正确的标签，留意不规则变化。', 'Aa', '#a14331'],
    ['听声竞拍', '听英文报价，选中正确的数字。', '♫', '#74449d'],
    ['报价拼装', '用词块拼出大数、小数和百分数。', '123', '#2255a0'],
    ['分数切片', '看分好的圆盘，写出上色的部分。', '⅗', '#ac5208']
  ].map(([name, hint, icon, color], id) => ({id, name, hint, icon, color}));
  const spelling = {
    '8th':['eightth','eigth'], '9th':['nineth','ninthh'], '12th':['twelveth','twelth'],
    '20th':['twentyth','twentith'], '21st':['twenty-oneth','twenty-frist'],
    '13':['thirten','therteen'], '14':['forteen','fourtean'], '15':['fiveteen','fiften'],
    '19':['nintean','ninteen'], '40':['fourty','fortey'], '50':['fivety','fiftyy'],
    '90':['ninty','ninetee'], '100':['one hunderd','one hundrad'], '1,000':['one thousend','one thausand']
  };
  const listening = [
    ['13','30','3'], ['14','40','4'], ['15','50','5'], ['16','60','6'], ['17','70','7'],
    ['18','80','8'], ['19','90','91'], ['12','20','22'], ['127','172','173'],
    ['1,200','120','1,100'], ['403','430','413'], ['3.95','3.97','9.05'],
    ['6.03','6.3','1.7'], ['1st','11th','21st'], ['2nd','12th','22nd'], ['15%','50%','45%']
  ];
  VQ.data.unit02 = { groups, cards, stages, spelling, listening };
})(window.VocabQuest);
