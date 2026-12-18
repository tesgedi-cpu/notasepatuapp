const CACHE = 'nota-sepatu-modern-10';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting(); // versi baru langsung aktif, tidak menunggu semua tab ditutup
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  // Halaman utama: ambil dari jaringan dulu supaya pembaruan langsung terlihat; cache hanya saat offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // File lain: cache dulu, lalu jaringan.
  e.respondWith(
    caches.match(req).then(r => r || fetch(req).then(v => {
      const copy = v.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return v;
    }).catch(() => caches.match('./index.html')))
  );
});
