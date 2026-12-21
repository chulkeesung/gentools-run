// The language of the app's own text: one choice for the whole app, made in the list at the end of the menu bar
// (it shows EN ▾ or 한 ▾; tapped, the device's own list opens with the full names). It is kept under the key Korean
// Chess (jangki.html) already used, so the game follows it too. English until a language is chosen.
// Another language (繁體中文, 简体中文): a row in UI_LANGS and its text in UI_TEXT; any text it lacks shows in English,
// and so do the calculator's messages (uiMessage). Korean Chess has its own table (I18N in jangki.html).
// Names, readings and results are data, not text, and stay as they are; the calculator's messages, which its
// logic writes in Korean, are translated as they are shown (uiMessage).
// The desktop page loads this file; mobile/scripts/build.js copies it for the phone app.
const UI_LANG_KEY = 'jangi_lang';
/** The languages offered: code, the short form shown in the menu bar, the name in the list. */
const UI_LANGS = [
  ['en', 'EN', 'English'],
  ['ko', '한', '한국어'],
];
const UI_TEXT = {
  en: {
    language: 'Language', loading: 'Loading…', loadError: "Could not load the app's data: ",
    tabConvert: 'Hanja→<wbr>Hangul', tabRomanize: 'Hangul→<wbr>Roman', tabSearch: 'Name-<wbr>Search',
    tabOriental: 'CJK-Year-<wbr>Calculator', tabJanggi: 'Korean-<wbr>Chess', tabAbout: 'About',
    convertText: 'Hanja (one name per line in name mode)', modeName: 'Names', modeText: 'Running text',
    padOpen: '✍ Write a Hanja by hand', padClose: '✍ Hide the writing pad', padUndo: '↩ Undo stroke', padClear: '✖ Clear',
    padNote: 'Write one Hanja in the box, then tap it below to add it to the text.',
    padMore: 'More ›',
    padBack: '‹ Back',
    alsoRoman: 'Also romanize', autoResolve: 'Auto-resolve ambiguous', convert: 'Convert', hangul: 'Hangul',
    ambiguous: 'Characters with more than one reading - please review:',
    romanizeText: 'Hangul (one name per line in name mode)', romanize: 'Romanize', roman: 'Roman',
    region: 'Region', regionKo: 'Korea (한글)', regionZhHant: 'China – Traditional (繁體)',
    regionZhHans: 'China – Simplified (简体)', regionJa: 'Japan (日本)',
    dynasty: 'Dynasty Name', king: 'Name of King / Era', reign: 'Year Reigned', cycle: 'Sixty Year Cycle',
    clear: 'Clear', result: 'Result', eg: 'e.g.', eraOf: k => `era of ${k}`,
    showDynasties: 'Show dynasties', showKings: 'Show kings', showYears: 'Show the years of the king',
    showCycle: 'Show the sixty years', showList: 'Show the list',
    // About (the phone app and the web version)
    aboutIntro: 'Tools for reading Korean genealogies (족보): CJK-Year-Calculator, Hanja→Hangul and Hangul→Roman - and Korean Chess (장기) for a break.',
    aboutBy: 'By Chulkee Sung.', version: 'Version', privacy: 'Privacy',
    privacyText: 'The app collects, stores and sends no personal data. Everything you type stays on this phone; the app works without a network, and has no ads, accounts or tracking.',
    sources: 'Sources', srcHanjaB: 'Hanja → Hangul readings', srcHanja1: ', and the pinyin of Chinese era names: the Unicode',
    srcUnihan: 'Unihan database', srcHanja2: '(kHangul, kMandarin). © Unicode, Inc., under the', srcHanja3: '.',
    srcRomanB: 'Hangul → Roman:', srcRoman1: '국어의 로마자 표기법 (Revised Romanization), 문화관광부 고시 제2000-8호',
    srcRoman2: '; surname spellings (Kim, Lee, Park) by customary use.',
    srcKingsB: 'Years of the 고려 and 조선 kings:', srcKings1: 'checked against 국사편찬위원회', srcKings2: ' and ', srcKings3: '.',
    srcSungjeongB: '崇禎紀元後 counting:', srcSungjeong1: ' and ',
    srcWiki1: '<b>Kings, emperors and era names</b> of Korea, China and Japan: adapted from Wikipedia -', srcWiki2: ' and ',
    srcWiki3: "- by Wikipedia's contributors, under",
    srcCalcB: 'The calculator:', srcCalc1: 'the original Windows genealogy_tool (2005-2007).',
    builtWith: 'Built with', mitLicense: '(MIT License).',
  },
  ko: {
    language: '언어', loading: '불러오는 중…', loadError: '앱의 데이터를 불러오지 못했습니다: ',
    tabConvert: '한자→<wbr>한글', tabRomanize: '한글→<wbr>로마자', tabSearch: '이름 검색',
    tabOriental: '동양연도<wbr>계산기', tabJanggi: '장기', tabAbout: '정보',
    convertText: '한자 (이름: 한 줄에 하나씩)', modeName: '이름', modeText: '문장',
    padOpen: '✍ 손으로 한자 쓰기', padClose: '✍ 쓰기 칸 닫기', padUndo: '↩ 한 획 지우기', padClear: '✖ 모두 지우기',
    padNote: '칸에 한자 한 자를 쓰고, 아래에서 맞는 한자를 누르면 글에 들어갑니다.',
    padMore: '다음 ›',
    padBack: '‹ 이전',
    alsoRoman: '로마자도 표기', autoResolve: '음이 여럿이면 자동 선택', convert: '변환', hangul: '한글',
    ambiguous: '음이 둘 이상인 글자입니다. 확인하세요:',
    romanizeText: '한글 (이름: 한 줄에 하나씩)', romanize: '로마자로 표기', roman: '로마자',
    region: '지역', regionKo: '한국 (한글)', regionZhHant: '중국 – 번체 (繁體)',
    regionZhHans: '중국 – 간체 (简体)', regionJa: '일본 (日本)',
    dynasty: '왕조', king: '왕 또는 연호', reign: '통치년도', cycle: '육십갑자',
    clear: '지우기', result: '결과', eg: '예:', eraOf: k => `${k} 연호`,
    showDynasties: '왕조 목록', showKings: '왕 목록', showYears: '재위 연도 목록',
    showCycle: '육십갑자 목록', showList: '목록 보기',
    aboutIntro: '족보를 읽는 데 쓰는 도구: 동양연도계산기, 한자→한글, 한글→로마자 - 그리고 쉬어 갈 때 두는 장기.',
    aboutBy: '만든 사람: Chulkee Sung.', version: '버전', privacy: '개인정보',
    privacyText: '이 앱은 개인정보를 모으지도, 저장하지도, 보내지도 않습니다. 입력한 내용은 모두 이 휴대폰에만 남습니다. 앱은 인터넷 없이 작동하며 광고, 계정, 추적이 없습니다.',
    sources: '출처', srcHanjaB: '한자 → 한글 음', srcHanja1: '과 중국 연호의 병음: 유니코드',
    srcUnihan: 'Unihan 데이터베이스', srcHanja2: '(kHangul, kMandarin). © Unicode, Inc.,', srcHanja3: '에 따름.',
    srcRomanB: '한글 → 로마자:', srcRoman1: '국어의 로마자 표기법, 문화관광부 고시 제2000-8호',
    srcRoman2: '; 성씨 표기(Kim, Lee, Park)는 관용에 따름.',
    srcKingsB: '고려와 조선 왕의 재위 연도:', srcKings1: '국사편찬위원회', srcKings2: '과 ', srcKings3: '로 확인.',
    srcSungjeongB: '崇禎紀元後 연도 셈:', srcSungjeong1: ', ',
    srcWiki1: '한국, 중국, 일본의 <b>왕, 황제와 연호</b>: 위키백과에서 가져와 고침 -', srcWiki2: ', ',
    srcWiki3: '- 위키백과 기여자들, 이용 허락:',
    srcCalcB: '계산기:', srcCalc1: '원래의 Windows용 genealogy_tool (2005-2007).',
    builtWith: '만든 도구:', mitLicense: '(MIT 라이선스).',
  },
};

// The calculator's messages. Its logic (OrientalYearCalculator.java, and its port mobile/src/calendar/calculator.js)
// writes them in Korean, as the original tool did, and the two are checked against each other word for word; so the
// logic stays as it is, and in English the screens show each message translated here (uiMessage). A message added
// there needs its English here.
const UI_MESSAGES_EN = {
  '왕조, 왕, 또는 육십갑자를 입력하시오.': 'Enter a dynasty, a king or a Sixty Year Cycle name.',
  '왕조, 왕, 그리고 육십갑자가 서로 일치하지 않습니다.': 'The dynasty, the king and the Sixty Year Cycle name do not match.',
  '왕조에 해당하는 왕이 없거나 지원하지 않는 왕조일 수 있음. 왕조에 해당하는 년도를 출력함.':
    'No such king in this dynasty, or the dynasty is not supported. Showing the years of the dynasty.',
  '왕조, 왕, 또는 육십갑자가 일치하지 않습니다. 육십갑자만을 사용하여 연도를 찾겠습니다.':
    'The dynasty, the king or the Sixty Year Cycle name do not match. Finding the year by the Sixty Year Cycle name alone.',
  '육십갑자를 찾을 수가 없습니다. 왕조 및 왕을 사용하여 찾겠습니다.':
    'Sixty Year Cycle name not found. Finding the year by the dynasty and the king.',
  '육십갑자를 찾을 수 없습니다.': 'Sixty Year Cycle name not found.',
  '입력된 60갑자는 해당 왕조 및 왕과 일치않으므로 무시합니다.':
    "The Sixty Year Cycle name does not fall in this king's reign, so it is ignored.",
  '이 경우 육십갑자는 필요하지 않으므로 무시합니다.': 'The Sixty Year Cycle name is not needed here, so it is ignored.',
  '육십갑자를 찾을 수 없으므로 무시합니다.': 'Sixty Year Cycle name not found, so it is ignored.',
  '통치년도가 재위 기간보다 깁니다. 재위 기간의 모든 년도를 출력함.':
    'Year Reigned is longer than the reign. Showing every year of the reign.',
  '통치년도는 숫자로 입력하시오.': 'Enter Year Reigned as a number.',
  '육십갑자는 60년마다 반복되므로 육십갑자만으로는 연도를 정할 수 없습니다. 아래는 가능한 연도 중 최근의 몇 가지 예입니다. 왕조, 왕, 또는 통치년도를 함께 입력하면 연도를 정확히 찾을 수 있습니다.':
    'A Sixty Year Cycle name comes back every 60 years, so it cannot tell the year by itself. Below are the latest few '
    + 'of the possible years. Enter a dynasty, a king or Year Reigned as well to find the exact year.',
  '육십갑자는 60년마다 반복되므로 이 왕조에서 해당하는 연도가 여러 개입니다. 왕 또는 통치년도를 함께 입력하면 연도를 정확히 찾을 수 있습니다.':
    'A Sixty Year Cycle name comes back every 60 years, so this dynasty has several such years. Enter a king or '
    + 'Year Reigned as well to find the exact year.',
};
/** A year as the messages write it, in English: "1899년" -> "1899", "기원전 57년" -> "57 BC". */
const uiYear = y => (y.startsWith('기원전 ') ? `${y.slice(4, -1)} BC` : y.slice(0, -1));
const UI_YEARS = /기원전 \d+년|\d+년/g;
// The messages with names and years in them: whose era a name is, and Year Reigned against the cycle name.
const UI_MESSAGE_PATTERNS = [
  [/^(.+?)[은는] (.+)의 연호입니다 \((.+?)–(.+?)\)\.$/,
    (_, era, king, from, to) => `${era} is an era name of ${king} (${uiYear(from)}–${uiYear(to)}).`],
  [/^(.+) (\d+)년\((.+?)\)은 (.+) (즉위년|\d+년)입니다\.$/,
    (_, era, n, y, king, kingYear) => `${era} ${n} (${uiYear(y)}) is ${kingYear === '즉위년'
      ? `the year ${king} came to the throne` : `year ${kingYear.slice(0, -1)} of ${king}`}.`],
  [/^통치년도와 육십갑자가 일치하지 않아 통치년도를 우선하여 계산했습니다 \(입력한 육십갑자: (.*), 통치년도의 육십갑자: (.*)\)\.$/,
    (_, typed, found) => `Year Reigned and the Sixty Year Cycle name do not match, so Year Reigned was used `
      + `(the name entered: ${typed}; the name of Year Reigned: ${found.replace(UI_YEARS, uiYear)}).`],
];
/** A message of the calculator in the screens' language: as written in Korean; in English otherwise. */
function uiMessage(m) {
  if (uiLang === 'ko') return m;
  if (m in UI_MESSAGES_EN) return UI_MESSAGES_EN[m];
  for (const [re, en] of UI_MESSAGE_PATTERNS) if (re.test(m)) return m.replace(re, en);
  return m;
}

/** The saved choice; English until there is one. */
function uiSavedLang() {
  try {
    const saved = localStorage.getItem(UI_LANG_KEY);
    if (saved in UI_TEXT) return saved;
  } catch (e) { /* no storage */ }
  return 'en';
}
let uiLang = uiSavedLang();

/** The text `key` in the current language; a function's text is given `args`. */
function ui(key, ...args) {
  const v = UI_TEXT[uiLang][key] ?? UI_TEXT.en[key];
  return typeof v === 'function' ? v(...args) : v;
}

/** Puts the current language's text into the page: data-i18n (may hold <wbr>), data-i18n-ph (a placeholder)
 *  and data-i18n-label (aria-label); then tells the screens that build text of their own (event 'uilang'). */
function uiApply() {
  document.documentElement.lang = uiLang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = ui(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = ui(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', ui(el.dataset.i18nLabel)));
  document.querySelectorAll('.ui-lang-pick').forEach(pick => {
    pick.querySelector('.ui-lang-now').textContent = UI_LANGS.find(l => l[0] === uiLang)[1];
    const list = pick.querySelector('select');
    list.value = uiLang;
    list.setAttribute('aria-label', ui('language'));
    pick.title = ui('language');
  });
  document.dispatchEvent(new Event('uilang'));
}

/** A choice made here: saved for every screen and the game. */
function uiSetLang(lang) {
  if (!(lang in UI_TEXT) || lang === uiLang) return;
  uiLang = lang;
  try { localStorage.setItem(UI_LANG_KEY, lang); } catch (e) { /* not remembered */ }
  uiApply();
}

// the menu bar's list: every language, each in its own name
document.querySelectorAll('.ui-lang-pick select').forEach(list => {
  list.innerHTML = UI_LANGS.map(([code, , name]) => `<option value="${code}">${name}</option>`).join('');
  list.addEventListener('change', () => uiSetLang(list.value));
});
// a choice made in the game (its own frame) reaches the screens at once
addEventListener('storage', e => {
  if (e.key === UI_LANG_KEY && e.newValue in UI_TEXT && e.newValue !== uiLang) { uiLang = e.newValue; uiApply(); }
});
uiApply();
