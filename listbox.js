// The iPhone's list boxes. Android shows a text box's <datalist> as its own picker, but the iPhone only offers a few
// of its names above the keyboard, with no list to browse. On the iPhone (the app, or Safari for the web version)
// each such box therefore gets the desktop's list box (the Java app's oriental-year.js, oyCombo): an arrow opens
// every name without the keyboard; typing narrows the list to the names containing what is typed. The names
// come from the box's <datalist>, which the screen keeps filling as before. A name not in the list can still be typed.
import { esc } from './dom.js';

export const isIPhone = () => window.Capacitor?.getPlatform?.() === 'ios'
  || /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);   // an iPad asking for the desktop page

/** Turns the text box `input` (with list="…") into a list box. */
export function listBox(input) {
  const source = document.getElementById(input.getAttribute('list'));
  input.removeAttribute('list');   // no keyboard suggestions as well
  const box = document.createElement('div');
  box.className = 'combo';
  input.replaceWith(box);
  const arrow = document.createElement('button');
  arrow.type = 'button';
  arrow.className = 'combo-arrow';
  arrow.tabIndex = -1;
  arrow.dataset.i18nLabel = 'showList';   // its aria-label, in the screens' language (i18n.js)
  arrow.setAttribute('aria-label', ui('showList'));
  arrow.textContent = '▾';
  const list = document.createElement('ul');
  list.className = 'combo-list';
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  box.append(input, arrow, list);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'false');

  let shown = [];
  const isOpen = () => !list.hidden;
  // an option's name and its detail (other scripts, years); a sixty-year name's text (을유/乙酉/Eulyu …) holds its name
  const options = () => [...source.options].map(o => ({ value: o.value, text: o.textContent }));
  function open(narrow) {
    const typed = input.value.trim().toUpperCase(), all = options();
    shown = narrow && typed ? all.filter(o => (o.value + ' ' + o.text).toUpperCase().includes(typed)) : all;
    const active = shown.findIndex(o => o.value.toUpperCase() === typed);
    list.innerHTML = shown.map((o, i) => `<li role="option" data-i="${i}"${i === active ? ' class="active"' : ''}>`
      + (('/' + o.text).includes('/' + o.value + '/') ? `<span>${esc(o.text)}</span>` : `<span>${esc(o.value)}</span><small>${esc(o.text)}</small>`)
      + '</li>').join('');
    list.hidden = !shown.length;
    input.setAttribute('aria-expanded', String(isOpen()));
    if (isOpen()) {
      list.scrollTop = 0;
      if (list.children[active]) list.children[active].scrollIntoView({ block: 'nearest' });
      list.scrollIntoView({ block: 'nearest' });   // above the keyboard
    }
  }
  function close() {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
  }
  input.addEventListener('click', () => (isOpen() ? close() : open()));
  input.addEventListener('input', () => open(true));
  // the arrow: the whole list, without bringing up the keyboard
  arrow.addEventListener('click', () => (isOpen() ? close() : open()));
  // a tap picks; a swipe scrolls the list and picks nothing
  list.addEventListener('mousedown', e => e.preventDefault());   // keep the keyboard, if it is up
  list.addEventListener('click', e => {
    const li = e.target.closest('li');
    if (!li) return;
    input.value = shown[Number(li.dataset.i)].value;
    input.dispatchEvent(new Event('input', { bubbles: true }));   // the screen reacts as to typing; this reopens it
    close();
  });
  // a tap or the focus anywhere else closes it
  const outside = e => { if (isOpen() && !box.contains(e.target)) close(); };
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  input.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Enter') close(); });
}
