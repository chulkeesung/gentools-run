// Handwriting recognition for the Hanja→Hangul screen's writing pad. Port of org.gentools.hanja.HandwritingRecognizer;
// both must give the same candidates in the same order, so the arithmetic is the same, step for step.
//
// The shapes come from hanja/handwriting.tsv: each stroke as POINTS points along its centre line. A drawing is cut
// the same way, and both are scaled into a unit box. Each drawn stroke is paired with one of the character's strokes
// (the cheapest pairing overall, so the order of writing matters only a little), a stroke costing the mean distance
// between its points, either way round. Strokes left over cost SKIP each.

const POINTS = 6;
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const SKIP = 0.18;            // a stroke drawn that the character lacks, or one it has that wasn't drawn
const REVERSED = 0.1;         // a stroke drawn the other way round
const ORDER = 0.15;           // a stroke paired with one far from its place in the writing order
const MAX_EXTRA = 2;          // characters with more or fewer strokes than this (and one more for every
const EXTRA_PER = 5;          // EXTRA_PER strokes drawn) are not considered

export class HandwritingRecognizer {
  /** @param text the contents of hanja/handwriting.tsv */
  constructor(text) {
    this.shapes = [];
    for (const line of text.split(/\r?\n/)) {
      if (line === '' || line[0] === '#') continue;
      const tab = line.indexOf('\t');
      const strokes = line.slice(tab + 1).split(' ').map(s => {
        const points = [];
        for (let i = 0; i < s.length; i += 2) points.push([BASE64.indexOf(s[i]), BASE64.indexOf(s[i + 1])]);
        return points;
      });
      this.shapes.push({ hanja: line.slice(0, tab), codePoint: line.codePointAt(0), strokes: normalize(strokes) });
    }
  }

  get size() { return this.shapes.length; }

  /**
   * The characters most like a drawing, best first.
   * @param drawing strokes, each a list of [x, y] points in the order drawn (y downward)
   */
  recognize(drawing, limit) {
    const strokes = drawing.filter(s => s.length > 0);
    if (!strokes.length) return [];
    const drawn = normalize(strokes.map(s => resample(s, POINTS)));
    const scored = [];
    for (const shape of this.shapes) {
      if (Math.abs(shape.strokes.length - drawn.length) > MAX_EXTRA + Math.floor(drawn.length / EXTRA_PER)) continue;
      scored.push({ hanja: shape.hanja, codePoint: shape.codePoint, score: cost(drawn, shape.strokes) });
    }
    scored.sort((a, b) => a.score - b.score || a.codePoint - b.codePoint);
    return scored.slice(0, limit).map(s => s.hanja);
  }
}

/** n points evenly spaced along a polyline, its ends included. */
export function resample(points, n) {
  const lengths = [];
  let total = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const d = Math.sqrt(sq(points[i + 1][0] - points[i][0]) + sq(points[i + 1][1] - points[i][1]));
    lengths.push(d);
    total += d;
  }
  if (total === 0) return Array.from({ length: n }, () => [points[0][0], points[0][1]]);
  const out = [];
  let i = 0, walked = 0;
  for (let k = 0; k < n; k++) {
    const target = total * k / (n - 1);
    while (i < lengths.length - 1 && walked + lengths[i] < target) {
      walked += lengths[i];
      i++;
    }
    const t = lengths[i] === 0 ? 0 : Math.min(1, (target - walked) / lengths[i]);
    const [x0, y0] = points[i], [x1, y1] = points[i + 1];
    out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
  }
  return out;
}

/** Centres the strokes on 0 and scales them so the longer side of their box is 1, keeping their proportions. */
function normalize(strokes) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of strokes) for (const [x, y] of s) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const size = Math.max(maxX - minX, maxY - minY) || 1;
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  return strokes.map(s => s.map(([x, y]) => [(x - cx) / size, (y - cy) / size]));
}

function sq(v) { return v * v; }

/** Mean distance between two strokes' points, either way round (the other way costing REVERSED more). */
function strokeCost(a, b) {
  let along = 0, back = 0;
  for (let k = 0; k < POINTS; k++) {
    along += Math.sqrt(sq(a[k][0] - b[k][0]) + sq(a[k][1] - b[k][1]));
    back += Math.sqrt(sq(a[k][0] - b[POINTS - 1 - k][0]) + sq(a[k][1] - b[POINTS - 1 - k][1]));
  }
  return Math.min(along / POINTS, back / POINTS + REVERSED);
}

/** How unlike a character the drawing is: the cheapest pairing of strokes, per stroke. */
function cost(drawn, shape) {
  const n = drawn.length, m = shape.length;
  const rows = Math.min(n, m), cols = Math.max(n, m);
  const c = [];
  for (let i = 0; i < rows; i++) {
    const row = [];
    for (let j = 0; j < cols; j++) {
      const d = n <= m ? i : j, s = n <= m ? j : i;
      row.push(strokeCost(drawn[d], shape[s]) + ORDER * Math.abs(d / n - s / m));
    }
    c.push(row);
  }
  return (assignment(c, rows, cols) + SKIP * (cols - rows)) / cols;
}

/** The least total cost of giving each row its own column (rows <= cols): the Hungarian method. */
function assignment(c, rows, cols) {
  const u = new Array(rows + 1).fill(0), v = new Array(cols + 1).fill(0);
  const p = new Array(cols + 1).fill(0), way = new Array(cols + 1).fill(0);
  for (let i = 1; i <= rows; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(cols + 1).fill(Infinity), used = new Array(cols + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity, j1 = 0;
      for (let j = 1; j <= cols; j++) {
        if (used[j]) continue;
        const cur = c[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (let j = 0; j <= cols; j++) {
        if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  let total = 0;
  for (let j = 1; j <= cols; j++) if (p[j]) total += c[p[j] - 1][j - 1];
  return total;
}
