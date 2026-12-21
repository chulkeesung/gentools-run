// Hanja -> Hangul, one character at a time: the dictionary reading, 두음법칙 at the start of a word, and in name
// mode the curated surname readings (金 -> 김) for a name's first character. Other text passes through.
// Port of org.gentools.hanja.HanjaToHangulConverter; convertForm is the Hanja→Hangul screen's request
// (org.gentools.web.ConvertEndpoint).

import { applyAtWordStart } from './dueum.js';
import { romanize, romanizeName } from '../romanizer/romanize.js';
import { strip, splitDroppingTrailing } from '../text/java.js';

const isHangulSyllable = cp => cp >= 0xAC00 && cp <= 0xD7A3;
const isLetter = ch => /\p{L}/u.test(ch);

export class HanjaToHangulConverter {
  /**
   * @param dictionary     a HanjaDictionary
   * @param overridesText  the contents of hanja/surname_overrides.tsv
   */
  constructor(dictionary, overridesText = '') {
    this.dictionary = dictionary;
    this.surnameOverrides = new Map();
    for (let line of overridesText.split(/\r?\n/)) {
      line = strip(line);
      if (line === '' || line[0] === '#') continue;
      const cols = splitDroppingTrailing(line, '\t');
      if (cols.length < 2) continue;
      this.surnameOverrides.set(cols[0].codePointAt(0), strip(cols[1]));
    }
  }

  /**
   * @param mode 'name' (a name's first character read as a surname) or 'text'
   * @param force pick one reading for ambiguous characters instead of listing them for review
   * @returns {{hangul: string, ambiguities: {position: number, hanja: string, chosen: string, candidates: string[]}[]}}
   */
  convert(text, mode = 'text', force = false) {
    let out = '', atWordStart = true;
    const ambiguities = [];
    for (let i = 0; i < text.length;) {
      const cp = text.codePointAt(i), ch = String.fromCodePoint(cp);
      if (this.dictionary.isHanja(cp)) {
        out += this.resolve(cp, mode, atWordStart, force, ambiguities, i);
        atWordStart = false;
      } else {
        out += ch;
        atWordStart = !(isHangulSyllable(cp) || isLetter(ch));
      }
      i += ch.length;
    }
    return { hangul: out, ambiguities };
  }

  /** For proofreading: 李(이)舜(순)臣(신); a character with several readings shows them all (李(리/이)). */
  annotate(text, mode = 'text') {
    let out = '', atWordStart = true;
    for (let i = 0; i < text.length;) {
      const cp = text.codePointAt(i), ch = String.fromCodePoint(cp);
      if (this.dictionary.isHanja(cp)) {
        const candidates = this.dictionary.readings(cp);
        out += ch + '(' + (candidates.length > 1 ? candidates.map(r => r.hangul).join('/')
          : this.resolve(cp, mode, atWordStart, false, [], i)) + ')';
        atWordStart = false;
      } else {
        out += ch;
        atWordStart = !(isHangulSyllable(cp) || isLetter(ch));
      }
      i += ch.length;
    }
    return out;
  }

  resolve(cp, mode, atWordStart, force, ambiguities, position) {
    if (mode === 'name' && atWordStart) {
      const override = this.surnameOverrides.get(cp);
      if (override !== undefined) return override;
    }
    const candidates = this.dictionary.readings(cp);
    let reading = (force ? this.dictionary.forcedReading(cp) : this.dictionary.baseReading(cp)).hangul;
    if (atWordStart) reading = applyAtWordStart(reading);
    if (candidates.length > 1 && !force) {
      ambiguities.push({ position, hanja: String.fromCodePoint(cp), chosen: reading, candidates: candidates.map(r => r.hangul) });
    }
    return reading;
  }

  /**
   * The Hanja→Hangul screen: name mode converts each line as a name; `roman` also romanizes (names with
   * their customary surname spelling); each ambiguous character is listed once, with its readings.
   */
  convertForm({ text = '', mode = 'text', roman = false, forceChoose = false }, surnames) {
    const nameMode = mode === 'name';
    const hangulLines = [], romanLines = [], ambiguities = new Map();
    for (const piece of nameMode ? text.split('\n') : [text]) {
      const r = this.convert(piece, nameMode ? 'name' : 'text', forceChoose);
      for (const n of r.ambiguities) if (!ambiguities.has(n.hanja)) ambiguities.set(n.hanja, n.candidates);
      hangulLines.push(r.hangul);
      if (roman) romanLines.push(nameMode ? romanizeName(r.hangul, surnames) : romanize(r.hangul));
    }
    return {
      hangul: hangulLines.join('\n'),
      roman: roman ? romanLines.join('\n') : '',
      ambiguities: [...ambiguities].map(([hanja, candidates]) => ({ hanja, candidates })),
    };
  }
}
