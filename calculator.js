// CJK-Year-Calculator screen (동양연도계산기), as the Java app's oriental-year.js: the original Windows dialog's
// fields and buttons, minus Close. The answers and the
// suggestions come from the JavaScript Calculator and ReignTable.
import { $, esc } from './dom.js';
import { label } from './src/calendar/reign.js';
import * as cycle from './src/calendar/sixty-cycle.js';
import { parse as parseReignYear } from './src/calendar/reign-year.js';
import { MESSAGES } from './src/calendar/calculator.js';
import { isIPhone, listBox } from './listbox.js';

// --- Region: Korea, China (Traditional or Simplified) or Japan. It picks the names offered in Dynasty Name and Name of King / Era - Korea's, China's (in either script) or Japan's;
// the calculator itself finds a name of any country in any script, whatever the region.
// Example hints: Hangul keeps the original's Korean ones; the others show no Hangul. Each starts with "e.g." or
// "예:", in the screens' language (hint).
const LANG = {
  ko: { country: 'KR', dynasty: '조선',
        hint: '세조 / 世祖 / SEJO', reign: '3', cycle: '을유 / 乙酉 / eulyu' },
  'zh-hant': { country: 'CN', dynasty: '淸',
               hint: '萬曆 / Wanli', reign: '1', cycle: '乙酉' },
  'zh-hans': { country: 'CN', dynasty: '清',
               hint: '万历 / Wanli', reign: '1', cycle: '乙酉', simplified: true },
  ja: { country: 'JP', dynasty: '日本',
        hint: '明治 / Meiji', reign: '1', cycle: '戊辰' },
};
const HANGUL = /[가-힣]/;
const HANZI = /^[㐀-鿿豈-﫿]+$/;

export function initCalculator({ calculator, table }) {
  const reigns = table.all();
  const lang = () => LANG[$('oy-lang').value];
  /** The region's example for `field` (hint, reign or cycle), as "e.g. 3" or "예: 3". */
  const hint = field => `${ui('eg')} ${lang()[field]}`;
  let cycleAuto = true, autoText = '';   // Sixty Year Cycle: following the other fields, and what they give

  let shown = null;   // the last answer's messages, kept to show them again in another language
  function showMessages() {
    // the original showed these in message boxes; here they sit above the result
    if (shown) $('oy-messages').innerHTML = shown.messages.map(m => `<p class="note warn">${esc(uiMessage(m))}</p>`).join('')
      + shown.notes.map(m => `<p class="note">${esc(uiMessage(m))}</p>`).join('');   // whose era it is: information, not a warning
  }
  $('oy-convert').addEventListener('click', () => {
    const d = calculator.calculate($('oy-dynasty').value, $('oy-king').value, $('oy-reign').value,
      cycleAuto ? '' : $('oy-cycle').value);   // the gray names are only shown
    shown = d;
    showMessages();
    $('oy-result').value = d.years.map(label).join(', ');   // years before AD 1 as "57 BC"
  });

  // Enter in any field converts, like the original's default button
  ['oy-dynasty', 'oy-king', 'oy-reign', 'oy-cycle'].forEach(id =>
    $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('oy-convert').click(); }));

  // Clear empties King, Year Reigned and Sixty Year Cycle; Dynasty Name stays (as in the original)
  function clear() {
    ['oy-king', 'oy-reign', 'oy-cycle', 'oy-result'].forEach(id => $(id).value = '');
    $('oy-messages').innerHTML = '';
    shown = null;
    cycleFollows();   // no king: no years to offer, no cycle names
  }
  $('oy-clear').addEventListener('click', () => { clear(); $('oy-king').focus(); });


  /** The name shown for a row: its first, or in Simplified its Simplified form (listed second: 萬曆|万历). */
  const shownName = r => (lang().simplified && r.names.length > 1 && HANZI.test(r.names[1]) ? r.names[1] : r.names[0]);
  /** A list row: the name, then its other spellings, whose era it is (고종 연호) and its years. */
  function option(r) {
    const name = shownName(r), years = (r.eraOf ? `${ui('eraOf', r.eraOf)} · ` : '') + `${label(r.from)}–${label(r.to)}`;
    const other = r.names.filter(n => n !== name && (r.country === 'KR' || !HANGUL.test(n))).slice(0, 2).join(' / ');
    return `<option value="${esc(name)}">${esc(other ? other + ' · ' + years : years)}</option>`;
  }
  /** Suggestions: the region's dynasties, the kings or eras of the dynasty typed in, and for the king typed in
   *  his years and their cycle names, in reign order; without a known king, all sixty names, 갑자 first. */
  function fillLists() {
    const c = lang().country, typed = $('oy-dynasty').value.trim();
    const dynasties = reigns.filter(r => r.country === c && r.isDynasty);
    $('oy-dynasty-list').innerHTML = dynasties.map(option).join('');
    const d = dynasties.find(r => r.names.includes(typed)) || dynasties.find(r => r.names.includes(lang().dynasty));
    $('oy-king-list').innerHTML = reigns.filter(r => r.country === c && !r.isDynasty && d && r.dynasty === d.dynasty)
      .map(option).join('');
    const king = $('oy-king').value.trim(), kingReigns = king ? table.king($('oy-dynasty').value, king) : [];
    $('oy-reign-list').innerHTML = reignYears(kingReigns)
      .map(y => `<option value="${y.n}">${esc(y.years)}</option>`).join('');
    // a cycle name as 을유/乙酉/Eulyu; picked, the Hangul, or the Hanja outside Korea
    const cycleOption = (i, after = '') => {
      const r = cycle.roman(i), shown = `${cycle.hangul(i)}/${cycle.hanja(i)}/${r[0]}${r.slice(1).toLowerCase()}`;
      return `<option value="${esc(c === 'KR' ? cycle.hangul(i) : cycle.hanja(i))}">${esc(shown + after)}</option>`;
    };
    // with a Year Reigned (11, 十一, 第11년) inside the reign, its name comes first: the phone's list can't mark a row
    const n = parseReignYear($('oy-reign').value), first = [], rest = [];
    for (const r of kingReigns) {
      for (let i = 0; i <= r.to - r.from; i++) {
        (i + 1 === n ? first : rest).push(cycleOption(cycle.indexOfYear(r.from + i), ` · ${i + 1} (${label(r.from + i)})`));
      }
    }
    $('oy-cycle-list').innerHTML = (kingReigns.length ? [...first, ...rest]
      : Array.from({ length: cycle.LENGTH }, (_, i) => cycleOption(i))).join('');
  }
  /** Each year of these reigns, 1 to the longest, with its Western year; a name two kings share (고려's 정종)
   *  gives both: 3 -> "947 / 1036". */
  function reignYears(rows) {
    const longest = Math.max(0, ...rows.map(r => r.to - r.from + 1));
    return Array.from({ length: longest }, (_, i) => ({
      n: i + 1, years: rows.filter(r => r.from + i <= r.to).map(r => label(r.from + i)).join(' / ') }));
  }
  /** A typed dynasty or king, rewritten in the new script (淸 <-> 清, 萬曆 <-> 万历) when it is a known name. */
  function rewrite(id, rows) {
    const typed = $(id).value.trim(), r = rows.find(x => x.names.includes(typed));
    if (r) $(id).value = shownName(r);
  }
  /** The examples in the empty boxes, for the region and in the screens' language. */
  function hints() {
    $('oy-king').placeholder = hint('hint');
    $('oy-reign').placeholder = hint('reign');
    showCycle();
  }
  let countryShown = 'KR';
  function applyLang() {
    const l = lang();
    hints();
    if (l.country !== countryShown) {   // another country's names: start over, as the original did
      $('oy-dynasty').value = l.dynasty;
      clear();
    } else {                            // the same names in another script: keep what was typed
      rewrite('oy-dynasty', reigns.filter(r => r.country === l.country && r.isDynasty));
      rewrite('oy-king', reigns.filter(r => r.country === l.country && !r.isDynasty));
    }
    countryShown = l.country;
    cycleFollows();   // also rewrites the names in the region's script
  }
  $('oy-lang').addEventListener('change', () => {
    try { localStorage.setItem('oy-lang', $('oy-lang').value); } catch (e) { /* not remembered */ }
    applyLang();
  });
  try {
    const saved = localStorage.getItem('oy-lang');
    if (saved in LANG && saved !== 'ko') { $('oy-lang').value = saved; applyLang(); }
  } catch (e) { /* no storage: Hangul */ }
  // --- Sixty Year Cycle follows Dynasty Name, Name of King / Era and Year Reigned: until the user picks or types a name
  // of their own, it shows the cycle names of the years the calculator finds without one (gray, ignored by
  // Convert). A change to any of the three, or to Region, brings it back to that. A name of the user's own that
  // the other fields contradict gets the calculator's warning under the box at once. As the Java app's.
  function updateCycle() {
    const d = $('oy-dynasty').value, k = $('oy-king').value, r = $('oy-reign').value;
    const own = cycleAuto ? '' : $('oy-cycle').value.trim();
    let found = [], note = [];
    if (k.trim() || r.trim()) {   // a dynasty alone gives no names: any of the 60
      const base = calculator.calculate(d, k, r, '');
      if (!base.messages.includes(MESSAGES.KING_NOT_FOUND)) found = base.years;
      if (own) note = calculator.calculate(d, k, r, own).messages.filter(m => !base.messages.includes(m));   // what the name adds
    }
    const korea = lang().country === 'KR';
    autoText = [...new Set(found.map(y => (korea ? cycle.hangul(cycle.indexOfYear(y)) : cycle.hanja(cycle.indexOfYear(y)))))].join(', ');
    $('oy-cycle-note').innerHTML = note.map(m => `<p class="note warn">${esc(uiMessage(m))}</p>`).join('');
    $('oy-cycle-note').hidden = !note.length;
    showCycle();
    fillLists();
  }
  /** The box: the automatic names in gray, unless the user is in it (then they wait in the hint, so the phone's
   *  list shows every name) or has their own. */
  function showCycle() {
    const box = $('oy-cycle'), inBox = document.activeElement === box;
    box.classList.toggle('auto', cycleAuto && !inBox && !!autoText);
    if (!cycleAuto) return;
    box.value = inBox ? '' : autoText;
    box.placeholder = inBox && autoText ? autoText : hint('cycle');
  }
  /** Dynasty Name, Name of King / Era, Year Reigned or Region changed: the cycle follows them again. */
  function cycleFollows() {
    cycleAuto = true;
    updateCycle();
  }
  ['oy-dynasty', 'oy-king', 'oy-reign'].forEach(id => $(id).addEventListener('input', cycleFollows));
  // the user's own cycle name: typed or picked; emptied, the box follows the other fields again when left
  $('oy-cycle').addEventListener('input', () => {
    cycleAuto = !$('oy-cycle').value.trim();
    $('oy-cycle').classList.remove('auto');
    updateCycle();
  });
  $('oy-cycle').addEventListener('focus', showCycle);
  $('oy-cycle').addEventListener('blur', showCycle);
  hints();
  // another language: the examples, the lists' notes (era of 고종) and the messages in it
  document.addEventListener('uilang', () => { hints(); fillLists(); showMessages(); updateCycle(); });
  fillLists();
  // the iPhone shows no list for a <datalist>: give these boxes the desktop's list box
  if (isIPhone()) ['oy-dynasty', 'oy-king', 'oy-reign', 'oy-cycle'].forEach(id => listBox($(id)));
}
