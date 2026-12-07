// Cloudflare Web Analytics (çerezsiz, tek tek ziyaretçiyi izlemeyen sayfa ölçümü). Yalnızca saf fonksiyonlar:
// derleme betiği (scripts/) ve testler aynı kodu kullanır. Jeton koda yazılmaz; derleme zamanı ortam değişkeninden gelir:
//   VITE_CF_BEACON_TOKEN   Cloudflare paneli > Web Analytics > siteyi ekle > "JS snippet" içindeki token (32 karakter)
// Tanımlı değilken sitede tek satır ölçüm kodu yüklenmez.

export const CF_BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

export function normalizeBeaconToken(raw) {
  const v = String(raw ?? '').trim().toLowerCase();
  return /^[0-9a-f]{32}$/.test(v) ? v : '';
}

export const beaconTag = (token) => (token ? `<script type="module" src="${CF_BEACON_SRC}" data-cf-beacon='{"token": "${token}"}'></script>` : '');

// HTML'e (zaten eklenmemişse) </body> öncesine ölçüm kodunu ekler. Jeton geçersizse HTML'e dokunmaz.
export function injectBeacon(html, token) {
  if (!token || html.includes('static.cloudflareinsights.com/beacon.min.js')) return html;
  return html.includes('</body>') ? html.replace('</body>', `${beaconTag(token)}\n</body>`) : html + `\n${beaconTag(token)}\n`;
}
