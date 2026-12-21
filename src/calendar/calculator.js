// 동양연도계산기 (CJK Year Calculator): a dynasty, king, reign year and/or 60-year cycle name -> Western years.
// Port of org.gentools.calendar.OrientalYearCalculator, rule for rule; the first that fits the fields wins:
//   dynasty + king + reign year -> that year of the reign (a cycle given too is ignored)
//   dynasty + king + cycle      -> the reign's years with that cycle name
//   dynasty + king              -> every year of the reign
//   dynasty + reign year        -> that year counted from the dynasty's start
//   dynasty + cycle             -> the dynasty's years with that cycle name
//   cycle alone                 -> the latest few years with that name, and a note asking for more clues
//   dynasty                     -> every year of the dynasty
// Notes for the user come back in `messages` (Korean, as in the original program); whose era a name is, in `notes`.

import * as SixtyCycle from './sixty-cycle.js';
import { parse as parseReignYear } from './reign-year.js';
import { strip } from '../text/java.js';

export const SAMPLE_COUNT = 5;

export const MESSAGES = {
  NO_INPUT: '왕조, 왕, 또는 육십갑자를 입력하시오.',
  NO_MATCH: '왕조, 왕, 그리고 육십갑자가 서로 일치하지 않습니다.',
  KING_NOT_FOUND: '왕조에 해당하는 왕이 없거나 지원하지 않는 왕조일 수 있음. 왕조에 해당하는 년도를 출력함.',
  KING_MISMATCH_USE_CYCLE: '왕조, 왕, 또는 육십갑자가 일치하지 않습니다. 육십갑자만을 사용하여 연도를 찾겠습니다.',
  CYCLE_NOT_FOUND_USE_KING: '육십갑자를 찾을 수가 없습니다. 왕조 및 왕을 사용하여 찾겠습니다.',
  CYCLE_NOT_FOUND: '육십갑자를 찾을 수 없습니다.',
  CYCLE_NOT_IN_REIGN: '입력된 60갑자는 해당 왕조 및 왕과 일치않으므로 무시합니다.',
  CYCLE_NOT_NEEDED: '이 경우 육십갑자는 필요하지 않으므로 무시합니다.',
  CYCLE_UNKNOWN: '육십갑자를 찾을 수 없으므로 무시합니다.',
  REIGN_TOO_LONG: '통치년도가 재위 기간보다 깁니다. 재위 기간의 모든 년도를 출력함.',
  BAD_REIGN_YEAR: '통치년도는 숫자로 입력하시오.',
  CYCLE_ALONE: '육십갑자는 60년마다 반복되므로 육십갑자만으로는 연도를 정할 수 없습니다. '
    + '아래는 가능한 연도 중 최근의 몇 가지 예입니다. 왕조, 왕, 또는 통치년도를 함께 입력하면 연도를 정확히 찾을 수 있습니다.',
  DYNASTY_CYCLE: '육십갑자는 60년마다 반복되므로 이 왕조에서 해당하는 연도가 여러 개입니다. '
    + '왕 또는 통치년도를 함께 입력하면 연도를 정확히 찾을 수 있습니다.',
};
const M = MESSAGES;

/** 再 / 재 = the 2nd, 三 / 삼 = the 3rd ... such year (崇禎紀元後再甲申 = 1704); 初 = the 1st. */
const ORDINALS = new Map(Object.entries({
  '初': 1, '再': 2, '재': 2, '三': 3, '삼': 3, '四': 4, '사': 4, '五': 5, '오': 5, '六': 6, '육': 6,
  '七': 7, '칠': 7, '八': 8, '팔': 8, '九': 9, '구': 9, '十': 10, '십': 10,
}));

/** The cycle name and which of its years is meant: 再甲申 -> 甲申, 2; 甲申 -> 甲申, 0 (every one). */
function ordinalCycle(cycle) {
  if (SixtyCycle.indexOf(cycle) === null && cycle.length > 1 && ORDINALS.has(cycle[0])
      && SixtyCycle.indexOf(strip(cycle.slice(1))) !== null) {
    return { cycle: strip(cycle.slice(1)), ordinal: ORDINALS.get(cycle[0]) };
  }
  return { cycle, ordinal: 0 };
}

/** The years among these with this cycle name: all of them, or only the one the ordinal names. */
function pick({ cycle, ordinal }, years) {
  const index = SixtyCycle.indexOf(cycle);
  const all = years.filter(y => SixtyCycle.indexOfYear(y) === index);
  return ordinal === 0 ? all : ordinal <= all.length ? [all[ordinal - 1]] : [];
}

const sorted = years => [...new Set([...years].sort((a, b) => a - b))];
const yearsOf = (reigns, n) => reigns.map(r => r.year(n)).filter(y => y !== null);

/** The years a reign year gave, checked against a cycle name given with it: Year Reigned wins. The years whose
 *  cycle name it is are kept (one of 고려's two 정종); when none is, all stay, with cycleConflict. When the reign
 *  year couldn't be used (notes), the cycle is ignored as before. As OrientalYearCalculator.checkCycle. */
function checkCycle(years, cycle, notes, messages) {
  if (cycle) {
    const index = SixtyCycle.indexOf(cycle);
    if (notes.length) {
      messages.push(M.CYCLE_NOT_NEEDED);
    } else if (index === null) {
      messages.push(M.CYCLE_UNKNOWN);
    } else {
      const agree = years.filter(y => SixtyCycle.indexOfYear(y) === index);
      if (agree.length) years = agree;
      else messages.push(cycleConflict(cycle, years));
    }
  }
  messages.push(...notes);
  return years;
}

/** The warning when Year Reigned and the cycle name disagree: both names, and that Year Reigned was used. */
export function cycleConflict(cycle, years) {
  const found = years.map(y => {
    const i = SixtyCycle.indexOfYear(y);
    return `${y >= 1 ? `${y}년` : `기원전 ${1 - y}년`} ${SixtyCycle.hangul(i)}(${SixtyCycle.hanja(i)})`;
  });
  return `통치년도와 육십갑자가 일치하지 않아 통치년도를 우선하여 계산했습니다 (입력한 육십갑자: ${cycle}, 통치년도의 육십갑자: ${found.join(', ')}).`;
}

export class Calculator {
  /** @param table a ReignTable; @param thisYear the latest year a cycle-only sample may be */
  constructor(table, thisYear = new Date().getFullYear()) {
    this.table = table;
    this.thisYear = thisYear;
  }

  /** @returns {{years: number[], messages: string[], notes: string[]}} years ascending; BC years are below 1 (see label) */
  calculate(dynasty, king, reignYear, cycle) {
    const d = strip(dynasty), k = strip(king), r = strip(reignYear), c = strip(cycle);
    const messages = [];
    let years;
    if (d && k && r) {
      const notes = [];
      years = checkCycle(this.fromKingAndReignYear(d, k, r, notes), c, notes, messages);
    } else if (d && k && c) {
      years = this.fromKingAndCycle(d, k, c, messages);
    } else if (d && k) {
      years = this.fromKing(d, k, messages);
    } else if (d && r) {
      const notes = [];
      years = checkCycle(this.fromDynastyAndReignYear(d, r, notes), c, notes, messages);
    } else if (d && c) {
      years = this.fromDynastyAndCycle(d, c, messages);
    } else if (c) {
      years = this.fromCycle(c, messages);
    } else if (d) {
      years = this.fromDynasty(d);
    } else {
      return { years: [], messages: [M.NO_INPUT], notes: [] };
    }
    if (years.length === 0 && messages.length === 0) messages.push(M.NO_MATCH);
    return { years, messages, notes: d && k ? this.eraNotes(d, k, years) : [] };
  }

  /** For each era row the king's name finds that has its king in the table (조선's 광무 -> 고종) and holds some of
   *  the years: with one year, that year in the king's count (광무 3년(1899년)은 고종 36년입니다.; the year before
   *  his 1년 is his 즉위년); with more, whose era it is. The king: the row of that name in the same country whose
   *  reign meets the era's, so 대한제국's eras find 조선's kings. */
  eraNotes(dynasty, king, years) {
    const notes = [];
    for (const era of this.table.king(dynasty, king)) {
      const inEra = years.filter(y => y >= era.from && y <= era.to);
      if (!era.eraOf || inEra.length === 0) continue;
      const kings = this.table.all().filter(r => !r.isDynasty && r.country === era.country && r.king === era.eraOf
        && r.from - 1 <= era.to && r.to >= era.from);
      let note = `${topic(era.king)} ${era.eraOf}의 연호입니다 (${yearName(era.from)}–${yearName(era.to)}).`;
      if (inEra.length === 1) {
        const y = inEra[0], k = kings.find(r => y >= r.from - 1 && y <= r.to);
        if (k) {
          note = `${era.king} ${y - era.from + 1}년(${yearName(y)})은 ${k.king} `
            + `${y < k.from ? '즉위년' : `${y - k.from + 1}년`}입니다.`;
        }
      }
      notes.push(note);
    }
    return notes;
  }

  fromDynasty(dynasty) {
    return sorted(this.table.dynasty(dynasty).flatMap(r => r.years()));
  }

  /** Every reign year of the king, a second (後) reign too; an unknown king falls back to the whole dynasty. */
  fromKing(dynasty, king, messages) {
    const reigns = [...this.table.king(dynasty, king)];
    reigns.push(...this.table.laterReigns(reigns));
    if (reigns.length === 0) {
      messages.push(M.KING_NOT_FOUND);
      return this.fromDynasty(dynasty);
    }
    return sorted(reigns.flatMap(r => r.years()));
  }

  fromKingAndReignYear(dynasty, king, reignYear, messages) {
    // 後4年 / 后4年 / 후4년: year 4 of the king's second reign (고려 충숙왕, 충혜왕), when he has one
    const later = reignYear.length > 1 && '後后후'.includes(reignYear[0]);
    if (later) reignYear = strip(reignYear.slice(1));
    const n = parseReignYear(reignYear);
    if (n === null) {
      messages.push(M.BAD_REIGN_YEAR);
      return this.fromKing(dynasty, king, messages);
    }
    let reigns = this.table.king(dynasty, king);
    if (reigns.length === 0) return this.fromKing(dynasty, king, messages);
    if (later && this.table.laterReigns(reigns).length) reigns = this.table.laterReigns(reigns);
    const found = yearsOf(reigns, n);
    if (found.length === 0) {
      messages.push(M.REIGN_TOO_LONG);
      return this.fromKing(dynasty, king, messages);
    }
    return sorted(found);
  }

  /** Year n of the dynasty itself, counted from its first year, when no king is given. */
  fromDynastyAndReignYear(dynasty, reignYear, messages) {
    const n = parseReignYear(reignYear);
    if (n === null) {
      messages.push(M.BAD_REIGN_YEAR);
      return this.fromDynasty(dynasty);
    }
    const rows = this.table.dynasty(dynasty);
    const found = yearsOf(rows, n);
    if (found.length === 0 && rows.length) {
      messages.push(M.REIGN_TOO_LONG);
      return this.fromDynasty(dynasty);
    }
    return found;
  }

  fromKingAndCycle(dynasty, king, cycle, messages) {
    const ordinal = ordinalCycle(cycle);
    cycle = ordinal.cycle;
    const index = SixtyCycle.indexOf(cycle);
    const reigns = this.table.king(dynasty, king);
    if (index === null) {
      messages.push(reigns.length === 0 ? M.NO_MATCH : M.CYCLE_NOT_FOUND_USE_KING);
      return reigns.length === 0 ? [] : this.fromKing(dynasty, king, messages);
    }
    if (reigns.length === 0) {
      messages.push(M.KING_MISMATCH_USE_CYCLE);
      return this.fromCycle(cycle, messages);
    }
    const reignYears = this.fromKing(dynasty, king, messages);
    const both = pick(ordinal, reignYears);
    if (both.length === 0) {
      messages.push(M.CYCLE_NOT_IN_REIGN);
      return reignYears;
    }
    return both;
  }

  fromDynastyAndCycle(dynasty, cycle, messages) {
    const dynastyYears = this.fromDynasty(dynasty);
    const ordinal = ordinalCycle(cycle);
    cycle = ordinal.cycle;
    if (SixtyCycle.indexOf(cycle) === null) {
      messages.push(M.CYCLE_NOT_FOUND);
      return dynastyYears;
    }
    if (dynastyYears.length === 0) return this.fromCycle(cycle, messages);
    const both = pick(ordinal, dynastyYears);
    if (both.length === 0) {
      messages.push(M.CYCLE_NOT_IN_REIGN);
      return dynastyYears;
    }
    if (both.length > 1) messages.push(M.DYNASTY_CYCLE);   // all of them, but say how to narrow it
    return both;
  }

  fromCycle(cycle, messages) {
    const index = SixtyCycle.indexOf(cycle);
    if (index === null) {
      messages.push(M.CYCLE_NOT_FOUND);
      return [];
    }
    messages.push(M.CYCLE_ALONE);   // a cycle name alone fits a year every 60 years: the latest few
    const all = SixtyCycle.years(index, this.thisYear);
    return all.slice(Math.max(0, all.length - SAMPLE_COUNT));
  }
}

/** A name with its topic particle: 광무는, 건양은. */
function topic(name) {
  const last = name.charCodeAt(name.length - 1);
  return name + (last >= 0xAC00 && last <= 0xD7A3 && (last - 0xAC00) % 28 !== 0 ? '은' : '는');
}

/** 1899 -> "1899년", -56 -> "기원전 57년". */
const yearName = y => (y >= 1 ? `${y}년` : `기원전 ${1 - y}년`);
