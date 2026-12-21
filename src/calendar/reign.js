// One row of the reign table: a dynasty (king blank) or a king or era of that dynasty, ruling from..to (both
// included). Years before AD 1 are astronomical: 0 = 1 BC, -56 = 57 BC. Port of org.gentools.calendar.Reign.

export class Reign {
  /** eraOf: for an era, the king whose era it is (조선's 광무 -> 고종); blank otherwise */
  constructor(country, dynasty, king, from, to, names, eraOf = '') {
    Object.assign(this, { country, dynasty, king, from, to, names, eraOf });
  }

  get isDynasty() { return this.king === ''; }

  /** Every year of the reign, in order. */
  years() {
    const out = [];
    for (let y = this.from; y <= this.to; y++) out.push(y);
    return out;
  }

  /** The year of reign year n (1 = from), or null when the reign is shorter. */
  year(n) {
    return n >= 1 && this.from + n - 1 <= this.to ? this.from + n - 1 : null;
  }
}

/** A year as people write it: 1868 -> "1868", -56 -> "57 BC". */
export const label = year => (year >= 1 ? String(year) : `${1 - year} BC`);
