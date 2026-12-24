// Brown Nose – service worker: يخلي الأبلكيشن يفتح ويشتغل من غير نت
const V = 'bn-v64';
const SHELL = ['./', 'index.html', 'app.js', 'manifest.webmanifest', 'logo.png', 'sig.png', 'mark.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'ciao.mp3'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'bn-rec-img').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;                       // الكلام مع الشيت (POST) مايتخزنش
  const u = new URL(r.url);
  if (u.hostname.endsWith('script.google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  if (r.mode === 'navigate') {                          // أي لينك QR (?u=..) يفتح الصفحة المتخزنة
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { const c = res.clone(); caches.open(V).then(x => x.put('index.html', c)); return res; })
      .catch(() => caches.match('index.html')));
    return;
  }
  if (u.origin === location.origin) {                   // ملفات الأبلكيشن: النسخة الجديدة الأول، والمتخزنة لو مفيش نت
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});

// إشعارات الموبايل (Firebase): تظهر زي إشعار الواتساب، والضغط عليها يفتح البرنامج
self.addEventListener('push', e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (x) { j = { data: { title: "Omar's Kitchens BN", body: e.data ? e.data.text() : '' } }; }
  const d = j.data || j.notification || j;
  e.waitUntil(self.registration.showNotification(d.title || "Omar's Kitchens BN", { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: d.tag || 'bn', renotify: true, dir: 'rtl', lang: 'ar', vibrate: [200, 100, 200], data: { link: d.link || './' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { const c = cs.find(x => x.url.indexOf(self.registration.scope) === 0); return c ? c.focus() : self.clients.openWindow('./'); }));
});
