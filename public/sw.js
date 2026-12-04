// Sonar · service worker: tarayıcı bildirimleri (worker/index.js gönderir) + çevrimdışı açılış (PWA, 4 Ara 2026).
// Önbellek kuralı: sayfalar ve /veri/ önce ağdan (güncel veri), ağ yoksa son kopyadan; /app/ (adı içerik özetli), /marka/, /logo/ önce önbellekten.
// Yönetim sayfaları ve dış adresler önbelleğe girmez. Düzen değişirse SURUM artırılır (eski önbellek silinir).
const SURUM = 'sonar-v1', SAYFA_SINIR = 60, VERI_SINIR = 120;
const CEVRIMDISI = '<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sonar · çevrimdışı</title><body style="font:16px/1.5 system-ui,sans-serif;background:#0f1b33;color:#e7ecf3;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:16px"><div><h1 style="font-size:22px">İnternet bağlantısı yok</h1><p>Bu sayfa daha önce açılmadığı için çevrimdışı gösterilemiyor. Bağlantı gelince sayfayı yenile.</p><p><a href="/" style="color:#19C3B1">Ana sayfa</a></p></div></body></html>';

self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.add('/').catch(() => {})).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sonar-') && k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim())));

const tur = r => (/^\/(veri|app|marka|logo)\//.exec(new URL(r.url).pathname) || [, 'sayfa'])[1];
async function kirp(c, t, sinir) {   // önbellek şişmesin: aynı türün en eski kayıtlarını sil
  const ks = (await c.keys()).filter(r => tur(r) === t);
  for (const r of ks.slice(0, Math.max(0, ks.length - sinir))) await c.delete(r);
}
async function agOnce(req, anahtar, t, sinir) {
  const c = await caches.open(SURUM);
  try {
    const r = await fetch(req);
    if (r.ok && r.type === 'basic') { c.put(anahtar, r.clone()).then(() => kirp(c, t, sinir)).catch(() => {}); }
    return r;
  } catch (err) {
    const k = await c.match(anahtar) || (req.mode === 'navigate' && await c.match('/'));
    if (k) return k;
    if (req.mode === 'navigate') return new Response(CEVRIMDISI, { headers: { 'Content-Type': 'text/html;charset=utf-8' } });
    throw err;
  }
}
async function onbellekOnce(req) {
  const c = await caches.open(SURUM), k = await c.match(req);
  if (k) return k;
  const r = await fetch(req);
  if (r.ok && r.type === 'basic') c.put(req, r.clone()).catch(() => {});
  return r;
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin) return;
  const p = u.pathname;
  if (/^\/(yonetim|butce)/.test(p) || p === '/sw.js') return;
  if (req.mode === 'navigate') return e.respondWith(agOnce(req, u.origin + p, 'sayfa', SAYFA_SINIR));   // #access_token gibi ekler anahtara girmez
  if (p.startsWith('/app/') || p.startsWith('/marka/') || p.startsWith('/logo/')) return e.respondWith(onbellekOnce(req));
  if (p.startsWith('/veri/')) return e.respondWith(agOnce(req, req, 'veri', VERI_SINIR));
});

self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (_) { m = { title: 'Sonar', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Sonar', {
    body: m.body || '', tag: m.tag, data: { url: m.url || '/' },
    icon: '/marka/sonar-192.png', badge: '/marka/sonar-badge.png', lang: 'tr'
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url === url && 'focus' in w) return w.focus();
    return self.clients.openWindow(url);
  }));
});
