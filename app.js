// The phone app and the web version: the menu bar and loading. As the Java app's app.js, except
// that the answers come from the JavaScript logic (see engine.js) instead of a server.
import { $, esc } from './dom.js';
import { loadEngine } from './engine.js';
import { initConvert } from './convert.js';
import { initRomanize } from './romanize.js';
import { initCalculator } from './calculator.js';

// --- menu ---
function showTab(id) {
  document.querySelectorAll('main > section').forEach(s => s.hidden = s.id !== id);
  document.querySelectorAll('nav button[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === id));
  if (id === 'tab-janggi' && !$('janggi-frame').getAttribute('src')) $('janggi-frame').src = 'jangki.html';
}
document.querySelectorAll('nav button[data-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
// keep the page's bottom gap the menu bar's height, whatever it is on this phone
function measureNav() { document.documentElement.style.setProperty('--nav-h', document.querySelector('nav').offsetHeight + 'px'); }
measureNav();
addEventListener('resize', measureNav);

// --- the web version: keep an offline copy (sw.js), so it opens without the network and can be added to a
// home screen; the iPhone and Android apps (Capacitor) carry their files already ---
if ('serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.()) {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('No offline copy:', err.message));
}

// --- loading: everything once, then the screens work without the network ---
try {
  const engine = await loadEngine();
  initConvert(engine);
  initRomanize(engine);
  initCalculator(engine);
  $('loading').remove();
  // a link like #convert opens that screen directly; the calculator otherwise
  const fromHash = location.hash && $('tab-' + location.hash.slice(1));
  showTab(fromHash ? fromHash.id : 'tab-oriental');
} catch (err) {
  $('loading').removeAttribute('data-i18n');   // the error stays, whatever the language
  $('loading').innerHTML = `<span class="error">${esc(ui('loadError') + err.message)}</span>`;
}
