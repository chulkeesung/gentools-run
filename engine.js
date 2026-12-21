// Everything the three apps need, loaded once when the app opens: the shared data files (copied into
// data/ by `npm run build`), and the JavaScript logic built from them.
// After this, nothing needs the network.
import { DATA_FILES } from './src/calendar/sources.js';
import { ReignTable } from './src/calendar/reign-table.js';
import { Calculator } from './src/calendar/calculator.js';
import { HanjaDictionary } from './src/hanja/dictionary.js';
import { HanjaToHangulConverter } from './src/hanja/converter.js';
import { HandwritingRecognizer } from './src/hanja/handwriting.js';
import { parseSurnames } from './src/romanizer/romanize.js';

async function text(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.text();
}

export async function loadEngine() {
  const [calendarTexts, hanja, overrides, surnameText, handwriting] = await Promise.all([
    Promise.all(DATA_FILES.map(f => text(`data/calendar/${f}`))),
    text('data/hanja/hanja_hangul.tsv'),
    text('data/hanja/surname_overrides.tsv'),
    text('data/romanizer/surname_romanization.tsv'),
    text('data/hanja/handwriting.tsv'),
  ]);
  const table = new ReignTable(Object.fromEntries(DATA_FILES.map((f, i) => [f, calendarTexts[i]])));
  return {
    table,
    calculator: new Calculator(table),
    converter: new HanjaToHangulConverter(new HanjaDictionary(hanja), overrides),
    surnames: parseSurnames(surnameText),
    recognizer: new HandwritingRecognizer(handwriting),
  };
}
