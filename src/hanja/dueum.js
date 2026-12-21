// 두음법칙, the initial sound rule, applied to a syllable at the start of a word:
// 녀/뇨/뉴/니 -> 여/요/유/이; 랴/려/례/료/류/리 -> 야/여/예/요/유/이; 라/래/로/뢰/루/르 -> 나/내/노/뇌/누/느.
// Port of org.gentools.hanja.DueumBeopchik.

const BASE = 0xAC00, LAST = 0xD7A3, PER_LEAD = 21 * 28, TAIL_COUNT = 28;
const NIEUN = 2, RIEUL = 5, IEUNG = 11;
const Y_VOWELS = new Set([2, 3, 6, 7, 12, 17, 20]);   // ㅑㅒㅕㅖㅛㅠ and ㅣ

export function applyAtWordStart(syllable) {
  if (syllable.length !== 1) return syllable;
  const cp = syllable.charCodeAt(0);
  if (cp < BASE || cp > LAST) return syllable;
  const i = cp - BASE;
  const lead = Math.floor(i / PER_LEAD), vowel = Math.floor((i % PER_LEAD) / TAIL_COUNT), tail = i % TAIL_COUNT;
  let newLead = lead;
  if (lead === RIEUL) newLead = Y_VOWELS.has(vowel) ? IEUNG : NIEUN;
  else if (lead === NIEUN && Y_VOWELS.has(vowel)) newLead = IEUNG;
  return newLead === lead ? syllable : String.fromCharCode(BASE + newLead * PER_LEAD + vowel * TAIL_COUNT + tail);
}
