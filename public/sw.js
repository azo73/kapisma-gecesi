// CORE service worker: uygulama kabuğunu önbelleğe alır, internet yokken de açılmasını sağlar.
// Firebase / Google istekleri (farklı origin) hiç önbelleğe alınmaz; her zaman ağdan gider.
// Eski önbellek, sürüm değişince otomatik silinir.
// (npm run build, dist/sw.js içindeki bu sürüme her derlemede otomatik ek koyar: scripts/postbuild.mjs)
const VERSION = 'core-v3';
const SHELL = ['/', '/manifest.json', '/icon.svg', '/icon-192.png', '/icon-512.png'];
const FONTS = ['/fonts/inter-400.woff', '/fonts/inter-500.woff', '/fonts/inter-600.woff', '/fonts/inter-700.woff'];
const MAX_ASSETS = 60;

// Bazı barındırıcılar (ör. Cloudflare Pages) "/index.html" adresini "/" adresine yönlendirir. Yönlendirilmiş
// (redirected) bir yanıtı sayfa açılışı için önbellekten vermek tarayıcıda hataya yol açar ve internet yokken
// uygulama açılmaz. Bu yüzden kabuk hep "/" adresinden alınır ve gerekirse temiz bir kopya olarak saklanır.
async function clean(res) {
  if (!res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

// Kurulumda kabuk + index.html'in başvurduğu /assets/ dosyaları indirilir; böylece ilk ziyaretten sonra
// uygulama internet yokken de açılır.
async function precache() {
  const cache = await caches.open(VERSION);
  await cache.addAll(SHELL).catch(() => {});
  await Promise.all(FONTS.map((u) => cache.add(u).catch(() => {})));
  try {
    const res = await fetch('/', { cache: 'no-store' });
    if (!res.ok) return;
    const html = await res.clone().text();
    const shell = await clean(res);
    await cache.put('/index.html', shell.clone());
    await cache.put('/', shell);
    const urls = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
    await Promise.all(urls.map((u) => cache.add(u).catch(() => {})));
  } catch (e) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cache) {
  const keys = await cache.keys();
  const assets = keys.filter((r) => new URL(r.url).pathname.startsWith('/assets/'));
  for (let i = 0; i < assets.length - MAX_ASSETS; i++) await cache.delete(assets[i]);
}

// Bildirime (oturum/mola bitti) dokununca açık uygulama penceresini öne getirir, yoksa yeni pencere açar.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow('/');
    })
  );
});

// Anında (push) bildirim: sunucudan (worker-push/) FCM ile gelen DATA mesajı. Uygulama açık ve odaktaysa bildirim gösterilmez
// (uygulama kendi hatırlatmasını yapar); değilse gösterilir. Gelen alanlar sınırlanır; adres her zaman '/' (dışarıya yönlendirme yok).
self.addEventListener('push', (event) => {
  let p = {};
  try {
    p = event.data ? event.data.json() : {};
  } catch (e) {}
  const d = (p && typeof p === 'object' && p.data && typeof p.data === 'object' ? p.data : p) || {};
  const title = typeof d.title === 'string' && d.title.trim() ? d.title.trim().slice(0, 120) : 'CORE';
  const body = typeof d.body === 'string' ? d.body.slice(0, 240) : '';
  const tag = typeof d.tag === 'string' && /^core-[a-z0-9-]{1,40}$/.test(d.tag) ? d.tag : 'core-push';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      if (list.some((c) => c.visibilityState === 'visible' && c.focused)) return undefined;
      return self.registration.showNotification(title, { body, tag, icon: '/icon-192.png', badge: '/icon-192.png', data: { url: '/' } });
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Sayfa açılışı: önce ağ (hep güncel sürüm), internet yoksa önbellekteki kabuk.
  // Yalnızca uygulamanın kendi adresi ("/" ve "/index.html") kabuk önbelleğini günceller; rehber, gizlilik gibi
  // herkese açık sayfalar kabuğun üstüne yazılmaz (yoksa internet yokken uygulama yerine o sayfa açılırdı).
  if (req.mode === 'navigate') {
    const isApp = url.pathname === '/' || url.pathname === '/index.html';
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && isApp && !res.redirected) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put('/index.html', copy));
          }
          return res;
        })
        .catch(() =>
          isApp
            ? caches.match('/index.html').then((hit) => hit || caches.match('/'))
            : caches.match(req).then((hit) => hit || caches.match('/index.html')).then((hit) => hit || caches.match('/'))
        )
    );
    return;
  }

  // Derleme çıktıları (/assets/, adlarında içerik özeti var) ve yazı tipleri: önce önbellek
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/fonts/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSION).then((c) => c.put(req, copy).then(() => trim(c)));
            }
            return res;
          })
      )
    );
    return;
  }

  // Diğer statik dosyalar (ikon, manifest): önce ağ, olmazsa önbellek
  event.respondWith(fetch(req).catch(() => caches.match(req)));
});
