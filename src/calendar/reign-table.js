// Korean, Chinese and Japanese dynasties and their kings or eras, merged from the three countries' data files.
// A name matches in any spelling its row lists (Hangul, Hanja, romanized; any letter case), also as its Hangul
// romanized syllable by syllable (건륭 -> GEONRYUNG), with Hanja variants folded (慶応 = 慶應) and its title
// optional (세종 = 세종대왕). Port of org.gentools.calendar.ReignTable.

import { Reign } from './reign.js';
import { SOURCES } from './sources.js';
import { romanize } from '../romanizer/romanize.js';
import { splitDroppingTrailing } from '../text/java.js';

const HANGUL = /[가-힣]/;

export class ReignTable {
  /**
   * @param texts    data file path (as in SOURCES, e.g. "korean/kings.tsv") -> its text
   * @param thisYear the year a still-running row ("to" left blank) ends in
   */
  constructor(texts, thisYear = new Date().getFullYear()) {
    const prefixes = [], suffixes = [], rows = [];
    this.variants = new Map();
    for (const source of SOURCES) {
      for (const pair of source.variantPairs.split(' ')) {
        if (pair.length === 2) this.variants.set(pair[0], pair[1]);
      }
      for (const t of source.titlePrefixes) if (!prefixes.includes(t)) prefixes.push(t);
      for (const t of source.titleSuffixes) if (!suffixes.includes(t)) suffixes.push(t);
      for (const file of source.files) {
        if (!(file in texts)) throw new Error(`Missing data file calendar/${file}`);
        rows.push(...load(texts[file], thisYear));
      }
    }
    this.reigns = rows;
    this.titlePrefixes = prefixes;
    this.titleSuffixes = [...suffixes].sort((a, b) => b.length - a.length);   // longest first: 대왕 before 왕
    this.keys = new Map();
    this.dynastyRows = new Map();
    for (const r of rows) {
      const k = new Set();
      for (const name of r.names) {
        k.add(this.normalize(name));
        if (HANGUL.test(name)) k.add(this.normalize(romanize(name)));
      }
      if (!r.isDynasty) for (const key of [...k]) k.add(this.withoutTitle(key));   // 충렬 finds 충렬왕
      this.keys.set(r, k);
      if (r.isDynasty) this.dynastyRows.set(r.dynasty, r);
    }
  }

  all() { return this.reigns; }

  /** The dynasty's own row(s): more than one when a name is shared (宋 = 北宋 and 南宋). */
  dynasty(dynasty) {
    const d = this.normalize(dynasty);
    return this.reigns.filter(r => r.isDynasty && this.keys.get(r).has(d));
  }

  /** Every reign of that king or era in that dynasty; a name as written wins over the same name without its title. */
  king(dynasty, king) {
    const d = this.normalize(dynasty), k = this.normalize(king), bare = this.withoutTitle(k);
    const inDynasty = this.reigns.filter(r => !r.isDynasty && this.keys.get(this.dynastyRows.get(r.dynasty)).has(d));
    const exact = inDynasty.filter(r => r.names.some(n => this.normalize(n) === k));
    return exact.length ? exact : inDynasty.filter(r => this.keys.get(r).has(k) || this.keys.get(r).has(bare));
  }

  /** The second reigns of these kings, counted 後 (충숙왕 後4년): the rows named "<king> 후". */
  laterReigns(kings) {
    return this.reigns.filter(r => !r.isDynasty
      && kings.some(k => r.dynasty === k.dynasty && r.king === `${k.king} 후`));
  }

  /** A normalized name without a leading or trailing title (KINGSEJONG, 세종대왕, 乾隆帝 -> the name). */
  withoutTitle(name) {
    let n = name;
    for (const t of this.titlePrefixes) {
      if (n.startsWith(t) && n.length > t.length) { n = n.slice(t.length); break; }
    }
    for (const t of this.titleSuffixes) {
      const minRest = t === '제' || t === '帝' ? 2 : 1;   // 제/帝 only after two or more letters (건륭제)
      if (n.endsWith(t) && n.length - t.length >= minRest) return n.slice(0, n.length - t.length);
    }
    return n;
  }

  /** Accents, spaces, hyphens and apostrophes dropped, upper case, Hanja variants folded. */
  normalize(s) {
    if (s == null) return '';
    let n = s.normalize('NFD').replace(/\p{Mn}/gu, '');
    n = n.normalize('NFC').replace(/[ \t\n\u000B\f\r\-'’·]/g, '').toUpperCase();
    let out = '';
    for (let i = 0; i < n.length; i++) out += this.variants.get(n[i]) ?? n[i];   // per UTF-16 unit, as Java
    return out;
  }
}

/** Rows of one data file: country, dynasty, names (|-separated), from, to (blank = still running), and an era's king. */
function load(text, thisYear) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.trim() === '' || line.startsWith('#')) continue;
    const f = line.split('\t');
    const dynastyNames = splitDroppingTrailing(f[1], '|');
    const kingNames = f[2] === '' ? [] : splitDroppingTrailing(f[2], '|');
    const from = parseInt(f[3], 10);
    const to = f[4] === '' ? thisYear : parseInt(f[4], 10);
    const eraOf = f[5] ?? '';   // an era's king, if given
    out.push(kingNames.length === 0
      ? new Reign(f[0], dynastyNames[0], '', from, to, dynastyNames)
      : new Reign(f[0], dynastyNames[0], kingNames[0], from, to, kingNames, eraOf));
  }
  return out;
}
