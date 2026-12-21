// Hangul -> Roman (Revised Romanization letters, syllable by syllable, no sound changes between syllables).
// Port of org.gentools.romanizer.HangulRomanizer: romanize for text (이순신 장군 -> Isunsin Janggun), and
// romanizeName for a name: surname from the customary spellings (romanizer/surname_romanization.tsv), the
// given name capitalized and dashed (김유신 -> Kim Yu-Sin). romanizeForm is the Hangul→Roman screen's request.

import { strip, splitDroppingTrailing } from '../text/java.js';

const BASE = 0xAC00, LAST = 0xD7A3, TAIL_COUNT = 28, PER_LEAD = 21 * 28;
const LEAD = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const VOWEL = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi',
  'yu', 'eu', 'ui', 'i'];
const TAIL = ['', 'k', 'kk', 'gs', 'n', 'nj', 'nh', 't', 'l', 'lg', 'lm', 'lb', 'ls', 'lt', 'lp', 'lh', 'm', 'p', 'bs',
  't', 't', 'ng', 't', 't', 'k', 't', 'p', 'h'];

export const isHangulSyllable = cp => cp >= BASE && cp <= LAST;
const isLetter = ch => /\p{L}/u.test(ch);
const capitalize = s => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** One Hangul syllable: 가 -> ga, 각 -> gak. */
export function romanizeSyllable(cp) {
  const i = cp - BASE;
  return LEAD[Math.floor(i / PER_LEAD)] + VOWEL[Math.floor((i % PER_LEAD) / TAIL_COUNT)] + TAIL[i % TAIL_COUNT];
}

/** A whole text; other characters pass through, and each word's first syllable is capitalized. */
export function romanize(text) {
  let out = '', atWordStart = true;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (isHangulSyllable(cp)) {
      const syllable = romanizeSyllable(cp);
      out += atWordStart ? capitalize(syllable) : syllable;
      atWordStart = false;
    } else {
      out += ch;
      atWordStart = !isLetter(ch);
    }
  }
  return out;
}

/** The customary surname spellings: the contents of romanizer/surname_romanization.tsv -> Map. */
export function parseSurnames(text) {
  const map = new Map();
  for (let line of text.split(/\r?\n/)) {
    line = strip(line);
    if (line === '' || line[0] === '#') continue;
    const cols = splitDroppingTrailing(line, '\t');
    if (cols.length < 2) continue;
    map.set(strip(cols[0]), strip(cols[1]));
  }
  return map;
}

/** A Korean name: surname (one syllable, or two when a known compound such as 남궁), then the given name. */
export function romanizeName(name, surnames = new Map()) {
  if (name === '' || !isHangulSyllable(name.codePointAt(0))) return romanize(name);
  const length = name.length >= 2 && surnames.has(name.slice(0, 2)) ? 2 : 1;
  const surname = name.slice(0, length), given = name.slice(length);
  const surnameRoman = surnames.has(surname) ? surnames.get(surname) : romanize(surname);
  return given === '' ? surnameRoman : `${surnameRoman} ${romanizeGivenName(given)}`;
}

/** Each syllable capitalized and dashed: 유신 -> Yu-Sin; a space or punctuation starts a new chain. */
function romanizeGivenName(given) {
  let out = '', atChainStart = true;
  for (const ch of given) {
    const cp = ch.codePointAt(0);
    if (isHangulSyllable(cp)) {
      if (!atChainStart) out += '-';
      out += capitalize(romanizeSyllable(cp));
      atChainStart = false;
    } else {
      out += ch;
      atChainStart = !isLetter(ch);
    }
  }
  return out;
}

/** The Hangul→Roman screen: name mode romanizes each line as a name, otherwise the whole text. */
export function romanizeForm({ text = '', mode = 'text' }, surnames) {
  return { roman: mode === 'name' ? text.split('\n').map(line => romanizeName(line, surnames)).join('\n') : romanize(text) };
}
