// The web version's offline copy (a service worker): on the first visit it keeps every file of the app, so later
// visits - and the app added to a phone's home screen - open without the network. `npm run build` fills in the
// file list and a version made from the files' contents; a new version replaces the old copy on the next visit.
// Only the web version uses it; the iPhone and Android apps carry their files already (see app.js).
const VERSION = '93326260c510';
const FILES = ["./","app.js","calculator.js","convert.js","data/calendar/chinese/eras.tsv","data/calendar/chinese/other-eras.tsv","data/calendar/japanese/emperors.tsv","data/calendar/japanese/eras.tsv","data/calendar/korean/early-kings.tsv","data/calendar/korean/eras.tsv","data/calendar/korean/kings.tsv","data/hanja/LICENSE-Arphic.txt","data/hanja/handwriting.tsv","data/hanja/hanja_hangul.tsv","data/hanja/surname_overrides.tsv","data/romanizer/surname_romanization.tsv","dom.js","engine.js","i18n.js","icon-192.png","icon-512.png","icon.png","index.html","jangki.html","listbox.js","manifest.webmanifest","romanize.js","src/calendar/calculator.js","src/calendar/reign-table.js","src/calendar/reign-year.js","src/calendar/reign.js","src/calendar/sixty-cycle.js","src/calendar/sources.js","src/hanja/converter.js","src/hanja/dictionary.js","src/hanja/dueum.js","src/hanja/handwriting.js","src/romanizer/romanize.js","src/text/java.js"];
const CACHE = `reading-jokbo-${VERSION}`;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('reading-jokbo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// the kept copy first; anything not in it (links to other sites) from the network as usual
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then(hit => hit || fetch(event.request)));
});
