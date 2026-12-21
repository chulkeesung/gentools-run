// Reads the "Year Reigned" box as old records write it: 3, ３, 元年 / 원년, 45年 / 45년, 四十五, 二〇, 廿五, 參拾,
// 삼십오, and 第 / 제 in front. Port of org.gentools.calendar.ReignYear.

const YEAR_ONE = ['元', '원'];
const DIGITS = new Map(Object.entries({
  '〇': 0, '零': 0, '영': 0, '공': 0, '一': 1, '壹': 1, '壱': 1, '일': 1, '二': 2, '貳': 2, '弐': 2, '이': 2,
  '三': 3, '參': 3, '参': 3, '삼': 3, '四': 4, '肆': 4, '사': 4, '五': 5, '伍': 5, '오': 5,
  '六': 6, '陸': 6, '육': 6, '륙': 6, '七': 7, '柒': 7, '칠': 7, '八': 8, '捌': 8, '팔': 8, '九': 9, '玖': 9, '구': 9,
}));
const UNITS = new Map(Object.entries({ '十': 10, '拾': 10, '십': 10, '百': 100, '佰': 100, '백': 100, '千': 1000, '仟': 1000, '천': 1000 }));
const TENS = new Map(Object.entries({ '廿': 20, '卄': 20, '卅': 30, '卌': 40 }));

/** The reign year as a number from 1, or null if the text isn't one. */
export function parse(text) {
  if (text == null) return null;
  let s = text.normalize('NFKC').replace(/[ \t\n\u000B\f\r]/g, '');   // NFKC: full-width ４５ -> 45
  if (s.startsWith('第') || s.startsWith('제')) s = s.slice(1);
  if (s.endsWith('年') || s.endsWith('년')) s = s.slice(0, -1);
  if (YEAR_ONE.includes(s)) return 1;
  if (s === '') return null;
  if (/^[0-9]+$/.test(s)) {
    if (s.length > 6) return null;
    const n = parseInt(s, 10);
    return n > 0 ? n : null;
  }
  return numerals(s);
}

/** 四十五 = 45, 一千二百 = 1200, 二〇 = 20, 廿五 = 25. */
function numerals(s) {
  let total = 0, current = 0, digitPending = false;
  for (let i = 0; i < s.length; i++) {          // one UTF-16 unit at a time, as Java's toCharArray
    const c = s[i];
    if (DIGITS.has(c)) {
      current = current * 10 + DIGITS.get(c);
      digitPending = true;
    } else if (UNITS.has(c)) {
      total += (digitPending ? current : 1) * UNITS.get(c);
      current = 0;
      digitPending = false;
    } else if (TENS.has(c)) {
      total += TENS.get(c);
    } else {
      return null;
    }
  }
  const n = total + current;
  return n > 0 ? n : null;
}
