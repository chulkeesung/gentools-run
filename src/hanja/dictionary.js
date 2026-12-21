// Hanja -> Hangul readings, from the shared hanja/hanja_hangul.tsv (Unicode Unihan kHangul).
// Port of org.gentools.hanja.HanjaDictionary.
//
// Each reading carries the sources that sanction it: E (한문교육용기초한자), N (인명용한자), X (formerly listed).
// The data also writes 0 (KS X 1001) and 1 (KS X 1002), but the Java loader reads only letters, so those two
// are never recorded; this port does the same, so both versions choose the same readings.

const FORCE_PRIORITY = ['N', '0', '1', 'E', 'X'];   // as Java's NAME_USE > KS_X_1001 > KS_X_1002 > EDUCATIONAL > FORMER

export class HanjaDictionary {
  /** @param text the contents of hanja/hanja_hangul.tsv */
  constructor(text) {
    this.readingsByCodePoint = new Map();
    for (const line of text.split(/\r?\n/)) {
      if (line === '' || line[0] === '#') continue;
      const tab1 = line.indexOf('\t'), tab2 = line.indexOf('\t', tab1 + 1);
      const codePoint = parseInt(line.slice(0, tab1), 16);
      const tokens = line.slice(tab2 + 1).split(',');
      while (tokens.length > 1 && tokens[tokens.length - 1] === '') tokens.pop();
      const readings = tokens.map(token => {
        const colon = token.indexOf(':');
        const sources = new Set([...token.slice(colon + 1)].filter(c => /\p{L}/u.test(c)));
        return { hangul: token.slice(0, colon), sources };
      });
      this.readingsByCodePoint.set(codePoint, readings);
    }
  }

  get size() { return this.readingsByCodePoint.size; }
  isHanja(cp) { return this.readingsByCodePoint.has(cp); }
  /** Every reading of a character, in Unihan's order. */
  readings(cp) { return this.readingsByCodePoint.get(cp) ?? []; }

  /** The dictionary reading before 두음법칙: 교육용 (E) first, then 인명용 (N), else the first listed. */
  baseReading(cp) {
    const c = this.readings(cp);
    if (!c.length) return null;
    return c.find(r => r.sources.has('E')) ?? c.find(r => r.sources.has('N')) ?? c[0];
  }

  /** "Auto-resolve ambiguous": the first reading in source priority order, else the first listed. */
  forcedReading(cp) {
    const c = this.readings(cp);
    if (!c.length) return null;
    for (const source of FORCE_PRIORITY) {
      const r = c.find(x => x.sources.has(source));
      if (r) return r;
    }
    return c[0];
  }
}
