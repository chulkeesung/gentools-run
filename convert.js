// Hanja→Hangul screen, as the Java app's convert.js; the answer comes from HanjaToHangulConverter.convertForm.
import { $, esc, radio } from './dom.js';

export function initConvert({ converter, surnames, recognizer }) {
  engine = { converter, recognizer };
  $('convert-go').addEventListener('click', () => {
    $('convert-result').hidden = false;
    const d = converter.convertForm({
      text: $('convert-text').value, mode: radio('convert-mode'),
      roman: $('convert-roman').checked, forceChoose: $('convert-force').checked,
    }, surnames);
    $('convert-hangul').textContent = d.hangul;
    $('convert-roman-out').textContent = d.roman;
    $('convert-amb').innerHTML = d.ambiguities.length
      ? `<p class="note warn">${esc(ui('ambiguous'))}</p><p>`
        + d.ambiguities.map(a => `${esc(a.hanja)} → ${a.candidates.map(esc).join('/')}`).join('<br>') + '</p>'
      : '';
  });
}

// The writing pad, as the Java app's convert.js; the Hanja come from HandwritingRecognizer.recognize.
// Draw one Hanja with a finger or the mouse; after each stroke the likeliest Hanja show below, each with its
// readings. A tap adds one to the text where its cursor was and clears the pad for the next.
const pad = { strokes: [] };
let engine;
$('pad-toggle').addEventListener('click', () => {
  const open = $('pad').hidden;
  $('pad').hidden = !open;
  $('pad-toggle').dataset.i18n = open ? 'padClose' : 'padOpen';
  $('pad-toggle').innerHTML = ui($('pad-toggle').dataset.i18n);
  if (open) padSize();
});
// the canvas draws at the screen's own sharpness; the points are kept in CSS pixels
function padSize() {
  const c = $('pad-canvas'), ratio = window.devicePixelRatio || 1;
  c.width = Math.round(c.clientWidth * ratio);
  c.height = Math.round(c.clientHeight * ratio);
  padDraw();
}
addEventListener('resize', () => { if (!$('pad').hidden) padSize(); });
function padDraw() {
  const c = $('pad-canvas'), g = c.getContext('2d'), ratio = c.width / (c.clientWidth || 1), w = c.clientWidth;
  const style = getComputedStyle(c);
  g.setTransform(ratio, 0, 0, ratio, 0, 0);
  g.clearRect(0, 0, w, w);
  g.strokeStyle = style.borderTopColor;   // a faint cross to centre the character on
  g.lineWidth = 1;
  g.setLineDash([4, 4]);
  g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, w); g.moveTo(0, w / 2); g.lineTo(w, w / 2); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = style.color;
  g.lineWidth = Math.max(3, w / 50);
  g.lineCap = g.lineJoin = 'round';
  for (const s of pad.strokes) {
    g.beginPath();
    g.moveTo(s[0][0], s[0][1]);
    if (s.length === 1) g.lineTo(s[0][0] + 0.1, s[0][1]);   // a dot
    for (const [x, y] of s.slice(1)) g.lineTo(x, y);
    g.stroke();
  }
}
function padPoint(e) {
  const r = $('pad-canvas').getBoundingClientRect();
  return [Math.round(e.clientX - r.left), Math.round(e.clientY - r.top)];
}
$('pad-canvas').addEventListener('pointerdown', e => {
  e.preventDefault();
  $('pad-canvas').setPointerCapture(e.pointerId);
  pad.drawing = true;
  pad.strokes.push([padPoint(e)]);
  padDraw();
});
$('pad-canvas').addEventListener('pointermove', e => {
  if (!pad.drawing) return;
  const p = padPoint(e), s = pad.strokes[pad.strokes.length - 1], last = s[s.length - 1];
  if (p[0] !== last[0] || p[1] !== last[1]) { s.push(p); padDraw(); }
});
const padEnd = () => { if (pad.drawing) { pad.drawing = false; padRecognize(); } };
$('pad-canvas').addEventListener('pointerup', padEnd);
$('pad-canvas').addEventListener('pointercancel', padEnd);
$('pad-undo').addEventListener('click', () => { pad.strokes.pop(); padDraw(); padRecognize(); });
$('pad-clear').addEventListener('click', padClear);
function padClear() { pad.strokes = []; padDraw(); padRecognize(); }
// As HandwritingEndpoint: a page is at most two rows of the list, however many places a row holds on this screen;
// when more would not fit, the last place is More, which shows the page after. From the second page on, Back,
// which shows the page before, comes just before More (or last, on the last page). A new stroke starts again at the first.
function padPlaces() {
  return 2 * (getComputedStyle($('pad-picks')).gridTemplateColumns.split(' ').filter(Boolean).length || 6);
}
let padOffset = 0, padShown = 0, padEarlier = [];
function padRecognize(offset = 0, earlier = []) {
  const places = offset ? padPlaces() - 1 : padPlaces(), likeliest = engine.recognizer.recognize(pad.strokes, offset + places + 1);
  const more = likeliest.length > offset + places;
  const candidates = likeliest.slice(offset, offset + (more ? places - 1 : places)).map(hanja => ({
    hanja, readings: [...new Set(engine.converter.dictionary.readings(hanja.codePointAt(0)).map(r => r.hangul))],
  }));
  padOffset = offset;
  padEarlier = earlier;
  padShown = candidates.length;
  $('pad-picks').innerHTML = candidates.map(c =>
    `<button type="button" data-hanja="${esc(c.hanja)}"><span class="hanja">${esc(c.hanja)}</span>`
    + `<span class="reading">${esc(c.readings.join('/'))}</span></button>`).join('')
    + (offset ? `<button type="button" class="back" data-i18n="padBack">${ui('padBack')}</button>` : '')
    + (more ? `<button type="button" class="more" data-i18n="padMore">${ui('padMore')}</button>` : '');
}
$('pad-picks').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.classList.contains('more')) { padRecognize(padOffset + padShown, [...padEarlier, padOffset]); return; }
  if (b.classList.contains('back')) { padRecognize(padEarlier.at(-1), padEarlier.slice(0, -1)); return; }
  const text = $('convert-text'), at = text.selectionStart;
  text.value = text.value.slice(0, at) + b.dataset.hanja + text.value.slice(text.selectionEnd);
  text.selectionStart = text.selectionEnd = at + b.dataset.hanja.length;
  padClear();
});
