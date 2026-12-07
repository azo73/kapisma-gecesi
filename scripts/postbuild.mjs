// Derlemeden sonra çalışır:  node scripts/postbuild.mjs [dist klasörü]
//  1) dist/sw.js içindeki VERSION'a her derlemede değişen bir ek koyar (eski önbellek kendiliğinden silinir,
//     "VERSION'ı elle artır" unutkanlığı biter).
//  2) Site adresi biliniyorsa (SITE_URL; Vercel'de ayrıca VERCEL_PROJECT_PRODUCTION_URL) dist/index.html'e
//     canonical + og:image + twitter:image etiketlerini ekler. Bilinmiyorsa hiçbir şey eklemez.
//     Cloudflare'de SITE_URL mutlaka girilmeli (Cloudflare'in verdiği geçici adresler kalıcı adres değildir).
//  3) Herkese açık sayfaları (rehber, hakkında, gizlilik, iletişim) ve 404.html'i dist/ içine yazar; site adresi biliniyorsa
//     sitemap.xml üretir. VITE_ADSENSE_CLIENT geçerliyse ads.txt ve AdSense doğrulama etiketi de eklenir (scripts/pages/).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from './pages/build-pages.mjs';
import { ldJson } from './pages/template.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] || path.join(root, 'dist'));

// Vite yalnızca kendi derlemesi için .env dosyalarını okur; bu betik de aynı değerleri (SITE_URL, VITE_*) görebilsin diye
// aynı dosyalardan okur. Ortamda zaten tanımlı olan değişken (ör. Vercel paneli) her zaman önceliklidir.
function readDotEnv(dir) {
  const out = {};
  for (const name of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    const f = path.join(dir, name);
    if (!fs.existsSync(f)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
      if (!m || m[1].startsWith('#')) continue;
      let v = m[2];
      if (/^(["']).*\1$/.test(v)) v = v.slice(1, -1);
      else v = v.replace(/\s+#.*$/, '');
      if (m[1] === 'SITE_URL' || m[1].startsWith('VITE_')) out[m[1]] = v;
    }
  }
  return out;
}
const env = { ...readDotEnv(root), ...process.env };

const indexPath = path.join(dist, 'index.html');
if (!fs.existsSync(indexPath)) {
  console.error(`[postbuild] ${indexPath} bulunamadı. Önce "vite build" çalışmalı.`);
  process.exit(1);
}

// ---- 1) Service worker sürümü
const swPath = path.join(dist, 'sw.js');
if (fs.existsSync(swPath)) {
  const id = (env.WORKERS_CI_COMMIT_SHA || env.CF_PAGES_COMMIT_SHA || env.VERCEL_GIT_COMMIT_SHA || env.GITHUB_SHA || '').slice(0, 8) || Date.now().toString(36);
  const sw = fs.readFileSync(swPath, 'utf8');
  const re = /const VERSION = '([^']+)';/;
  if (re.test(sw)) {
    fs.writeFileSync(swPath, sw.replace(re, (_, v) => `const VERSION = '${v}-${id}';`));
    console.log(`[postbuild] sw.js sürümü damgalandı (${id})`);
    // Aynı kimlik index.html'e de yazılır: uygulama, servis çalışanı değişince "yeni sürüm var" uyarısının gerekip gerekmediğini bununla anlar (src/lib/swUpdate.js)
    let idx = fs.readFileSync(indexPath, 'utf8');
    idx = /<meta name="core-build"[^>]*>/.test(idx) ? idx.replace(/<meta name="core-build"[^>]*>/, `<meta name="core-build" content="${id}" />`) : idx.replace('</head>', `    <meta name="core-build" content="${id}" />\n  </head>`);
    fs.writeFileSync(indexPath, idx);
  } else {
    console.warn('[postbuild] sw.js içinde "const VERSION = \'...\';" satırı bulunamadı; atlandı.');
  }
}

// ---- 2) Paylaşım etiketleri
let site = (env.SITE_URL || env.VITE_SITE_URL || '').trim();
if (!site && env.VERCEL_PROJECT_PRODUCTION_URL) site = 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL.trim();
site = site.replace(/\/+$/, '');

let html = fs.readFileSync(indexPath, 'utf8');
if (/^https?:\/\/[^\s"'<>]+$/i.test(site) && !html.includes('property="og:image"')) {
  const tags = [
    `<link rel="canonical" href="${site}/" />`,
    `<meta property="og:url" content="${site}/" />`,
    `<meta property="og:image" content="${site}/og-image.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:image" content="${site}/og-image.png" />`
  ].map((l) => '    ' + l).join('\n');
  html = html.replace('name="twitter:card" content="summary"', 'name="twitter:card" content="summary_large_image"');
  // Yapılandırılmış veri (schema.org): arama motorları siteyi ve uygulamayı tanısın. Yalnızca mutlak adres bilindiğinde yazılır.
  const org = { '@type': 'Organization', name: 'CORE', url: `${site}/`, logo: { '@type': 'ImageObject', url: `${site}/icon-512.png` } };
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: 'CORE', url: `${site}/`, inLanguage: ['tr', 'en', 'de', 'ku', 'zh-CN', 'ru'], publisher: org },
    {
      '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CORE', url: `${site}/`, applicationCategory: 'EducationalApplication', operatingSystem: 'Any',
      browserRequirements: 'JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, publisher: org,
      description: 'Öğrenciler için ücretsiz odaklanma uygulaması: zamanlayıcı, XP, odak odaları, haftalık lig ve sınav geri sayımı.',
      featureList: ['Zamanlayıcı ve kronometre', 'XP, seviye ve seri', 'Odak odaları', 'Haftalık lig', 'Sınav geri sayımı ve günlük plan', 'Veri yedekleme']
    }
  ].map(ldJson).join('\n    ');
  html = html.replace('</head>', tags + '\n    ' + ld + '\n  </head>');
  fs.writeFileSync(indexPath, html);
  console.log(`[postbuild] paylaşım etiketleri eklendi (${site})`);
} else {
  console.log('[postbuild] site adresi tanımsız: paylaşım etiketleri eklenmedi (SITE_URL ayarlarsan eklenir).');
}

// ---- 3) Herkese açık sayfalar, sitemap, ads.txt
buildSite({ dist, site: /^https?:\/\/[^\s"'<>]+$/i.test(site) ? site : '', env });
