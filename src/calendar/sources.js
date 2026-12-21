// One entry per country, as the Java classes KoreanCalendar, ChineseCalendar and JapaneseCalendar: the data
// files (shared with the Java app, in src/main/resources/calendar/), the titles a name may be written with,
// and the Hanja variant pairs ("variant + the form compared"). Keep in step with those classes.

export const SOURCES = [
  {
    country: 'KR',
    files: ['korean/kings.tsv', 'korean/early-kings.tsv', 'korean/eras.tsv'],
    titlePrefixes: ['KING'],
    // 신라's early titles too: 유리 = 유리 이사금, 내물 = 내물 마립간; 선덕 = 선덕여왕
    titleSuffixes: ['DAEWANG', 'WANG', 'KING', '대왕', '왕', '大王', '王', '여왕', '女王',
      '거서간', '居西干', '차차웅', '次次雄', '이사금', '尼師今', '泥師今', '마립간', '麻立干'],
    variantPairs: '淸清 緖緒',
  },
  {
    country: 'CN',
    files: ['chinese/eras.tsv', 'chinese/other-eras.tsv'],
    titlePrefixes: ['EMPEROR'],
    titleSuffixes: ['HWANGJE', 'HUANGDI', 'EMPEROR', '황제', '제', '皇帝', '帝'],
    variantPairs: '万萬 历曆 乐樂 启啓 啟啓 祯禎 顺順 庆慶 丰豐 绪緒 统統 聪聰 国國 华華 鲜鮮 丽麗 '
      + '献獻 显顯 肃肅 让讓 济濟 罗羅 应應 长長 贞貞 灵靈 龟龜 观觀 齐齊 宽寬 纪紀 韩韓',
  },
  {
    country: 'JP',
    files: ['japanese/eras.tsv', 'japanese/emperors.tsv'],
    titlePrefixes: ['EMPEROR'],
    titleSuffixes: ['CHEONHWANG', 'TENNOU', 'TENNO', 'EMPEROR', '천황', '天皇'],
    variantPairs: '応應 万萬 寛寬 宝寶 暦曆 禄祿 徳德 霊靈 亀龜 観觀 斉齊 寿壽 恵惠 顕顯 粛肅 譲讓 済濟 '
      + '継繼 体體 称稱 条條 桜櫻 円圓 沢澤 広廣 実實 豊豐 礼禮',
  },
];

/** Every data file, as a path under src/main/resources/calendar/ (or the copy the page loads). */
export const DATA_FILES = SOURCES.flatMap(s => s.files);
