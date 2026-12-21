// The 60-year cycle (육십갑자). AD 4 is a 갑자 year, so a year's place is (year - 4) mod 60.
// Port of org.gentools.calendar.SixtyCycle.

const GAPJA_YEAR = 4;
export const LENGTH = 60;
const STEM_HANGUL = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
const STEM_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const STEM_ROMAN = ['GAP', 'EUL', 'BYEONG', 'JEONG', 'MU', 'GI', 'GYEONG', 'SIN', 'IM', 'GYE'];
const BRANCH_HANGUL = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
const BRANCH_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const BRANCH_ROMAN = ['JA', 'CHUK', 'IN', 'MYO', 'JIN', 'SA', 'O', 'MI', 'SIN', 'YU', 'SUL', 'HAE'];

const floorMod = (a, n) => ((a % n) + n) % n;

/** Index 0-59 of a cycle name (을유, 乙酉, EULYU, eulyu), or null. */
export function indexOf(name) {
  const n = (name ?? '').replace(/[ \t\n\u000B\f\r-]/g, '').toUpperCase();
  for (let i = 0; i < LENGTH; i++) {
    const s = i % 10, b = i % 12;
    if (n === STEM_HANGUL[s] + BRANCH_HANGUL[b] || n === STEM_HANJA[s] + BRANCH_HANJA[b]
        || n === STEM_ROMAN[s] + BRANCH_ROMAN[b]) return i;
  }
  return null;
}

export const indexOfYear = year => floorMod(year - GAPJA_YEAR, LENGTH);
export const hangul = i => STEM_HANGUL[i % 10] + BRANCH_HANGUL[i % 12];
export const hanja = i => STEM_HANJA[i % 10] + BRANCH_HANJA[i % 12];
/** Romanized name of a cycle index, as indexOf accepts it, e.g. 1 -> EULCHUK. */
export const roman = i => STEM_ROMAN[i % 10] + BRANCH_ROMAN[i % 12];

/** Every year from AD 1 through lastYear with this cycle index. */
export function years(index, lastYear) {
  const out = [];
  for (let y = 1 + floorMod(index - indexOfYear(1), LENGTH); y <= lastYear; y += LENGTH) out.push(y);
  return out;
}
