// Hangul→Roman screen, as the Java app's romanize.js; the answer comes from romanizeForm.
import { $, radio } from './dom.js';
import { romanizeForm } from './src/romanizer/romanize.js';

export function initRomanize({ surnames }) {
  $('romanize-go').addEventListener('click', () => {
    $('romanize-result').hidden = false;
    $('romanize-out').textContent = romanizeForm({ text: $('romanize-text').value, mode: radio('romanize-mode') }, surnames).roman;
  });
}
