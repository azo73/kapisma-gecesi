// Herkese açık sayfaların ortak kalıbı (düz HTML + satır içi CSS; React yok, hızlı açılır, taranabilir).
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

import { PAGE_LANGS, LANG_META, UI } from './langs.mjs';
import { beaconTag } from '../../src/lib/analytics.js';

const CSS = `
@font-face{font-family:Inter;font-weight:400;font-display:swap;src:url(/fonts/inter-400.woff) format("woff")}
@font-face{font-family:Inter;font-weight:600;font-display:swap;src:url(/fonts/inter-600.woff) format("woff")}
@font-face{font-family:Inter;font-weight:700;font-display:swap;src:url(/fonts/inter-700.woff) format("woff")}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:#020617;color:#cbd5e1;font:400 16px/1.7 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:#e2e8f0;text-underline-offset:3px}a:hover{color:#fff}
.skip{position:absolute;left:-999px;top:0;background:#fff;color:#020617;padding:.5rem .75rem;z-index:10}.skip:focus{left:8px;top:8px}
.top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem 1.25rem;max-width:760px;margin:0 auto;padding:1rem 1.25rem}
.brand{font-weight:700;letter-spacing:.35em;color:#fff;text-decoration:none;font-size:15px}
.top nav{display:flex;flex-wrap:wrap;gap:.25rem 1rem;font-size:14px}
.top nav a{color:#94a3b8;text-decoration:none}.top nav a:hover,.top nav a[aria-current]{color:#fff}
.top nav.langs{flex-basis:100%;gap:.25rem .9rem;font-size:13px}.top nav.langs a{color:#94a3b8}.top nav.langs a:hover{color:#fff}
main{max-width:760px;margin:0 auto;padding:1rem 1.25rem 3rem}
h1{font-size:clamp(1.6rem,5vw,2.2rem);line-height:1.25;color:#fff;margin:.5rem 0 1rem;font-weight:700}
h2{font-size:1.25rem;line-height:1.35;color:#fff;margin:2.25rem 0 .75rem;font-weight:700}
h3{font-size:1.05rem;color:#e2e8f0;margin:1.5rem 0 .5rem}
p{margin:0 0 1rem}ul,ol{margin:0 0 1.25rem;padding-left:1.25rem}li{margin:.35rem 0}
.lead{font-size:1.1rem;color:#e2e8f0}
.meta{font-size:13px;color:#94a3b8;margin:0 0 1.5rem}
table{width:100%;border-collapse:collapse;margin:0 0 1.25rem;font-size:15px}
th,td{border:1px solid #1e293b;padding:.55rem .7rem;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#0f172a;color:#e2e8f0}
.cta{margin:2.5rem 0 1rem;padding:1.25rem;border:1px solid #334155;border-radius:16px;background:#0f172a}
.cta p{margin:0 0 .9rem}.btn{display:inline-block;background:#fff;color:#020617;text-decoration:none;font-weight:700;padding:.65rem 1.1rem;border-radius:12px;font-size:14px}.btn:hover{background:#e2e8f0;color:#020617}
.cards{display:grid;gap:1rem;margin:1.5rem 0}.card{display:block;padding:1.1rem 1.2rem;border:1px solid #1e293b;border-radius:16px;background:#0b1220;text-decoration:none}
.card:hover{border-color:#475569}.card strong{display:block;color:#fff;font-size:1.05rem;margin-bottom:.25rem}.card span{color:#94a3b8;font-size:14px}
.related{margin-top:2rem;font-size:15px}
.nc{margin:1.5rem 0 2rem;padding:1.1rem 1.1rem 1.25rem;border:1px solid #334155;border-radius:16px;background:#0b1220}
.nc h2{margin:0 0 .35rem;font-size:1.15rem}.nc .nc-hint{margin:0 0 1rem;font-size:14px;color:#94a3b8}
.nc fieldset{margin:0 0 .9rem;padding:.75rem .85rem .85rem;border:1px solid #1e293b;border-radius:12px;min-width:0}
.nc legend{padding:0 .4rem;color:#e2e8f0;font-weight:600;font-size:15px}.nc legend span{color:#94a3b8;font-weight:400;font-size:13px}
.nc .nc-row{display:grid;grid-template-columns:1fr 1fr;gap:.6rem}.nc .nc-row>*{min-width:0}
.nc label{display:block;font-size:13px;color:#94a3b8}
.nc input,.nc select{display:block;width:100%;margin-top:.25rem;padding:.6rem .7rem;border:1px solid #334155;border-radius:10px;background:#020617;color:#fff;font:inherit;font-size:16px;line-height:1.3}
.nc input:focus-visible,.nc select:focus-visible,.nc button:focus-visible{outline:2px solid #94a3b8;outline-offset:2px}
.nc input[aria-invalid="true"]{border-color:#f87171}
.nc .nc-res{margin:.6rem 0 0;font-size:14px;color:#94a3b8}.nc .nc-res b{color:#fff}
.nc .nc-err{margin:.5rem 0 0;font-size:13px;color:#fca5a5}
.nc .nc-total{margin:1rem 0 .25rem;padding:.9rem 1rem;border-radius:12px;background:#0f172a;border:1px solid #334155;color:#cbd5e1}
.nc .nc-total strong{display:block;font-size:2rem;line-height:1.2;color:#fff}.nc .nc-total small{display:block;margin-top:.2rem;font-size:13px;color:#94a3b8}
.nc button{margin-top:.75rem;background:transparent;color:#cbd5e1;border:1px solid #475569;border-radius:10px;padding:.5rem .9rem;font:inherit;font-size:14px;cursor:pointer}.nc button:hover{border-color:#94a3b8;color:#fff}
.faq h3{margin-top:1.25rem}
.crumbs{margin:0 0 .5rem;font-size:13px;color:#94a3b8}.crumbs a{color:#94a3b8;text-decoration:none}.crumbs a:hover{color:#fff}.crumbs span{margin:0 .3rem}
.ad{margin:2rem 0}.twa .ad{display:none}.ad-label{margin:0 0 .35rem;text-align:center;font-size:11px;letter-spacing:.15em;text-transform:uppercase;color:#94a3b8}
footer{max-width:760px;margin:0 auto;padding:1.5rem 1.25rem 2.5rem;border-top:1px solid #1e293b;font-size:13px;color:#94a3b8}
footer nav{display:flex;flex-wrap:wrap;gap:.25rem 1rem;margin-bottom:.5rem}footer a{color:#94a3b8}
`;


// Yapılandırılmış veri (schema.org JSON-LD). Mutlak adres gerektirdiği için yalnızca site adresi biliniyorsa yazılır.
// "<" karakteri \u003c olarak kaçırılır (betik etiketini kapatma riski olmasın).
export const ldJson = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

export function breadcrumbs(page, ctx) {
  const t = UI[page.lang];
  const site = ctx.site;
  const items = [{ name: 'CORE', path: '/' }];
  const section = page.sectionPath && page.sectionPath !== page.path ? { name: page.sectionName, path: page.sectionPath } : null;
  if (section) items.push(section);
  items.push({ name: page.h1 || page.title, path: page.path });
  return { items: items.map((it) => ({ ...it, url: site + it.path })), label: t.crumbs || 'Breadcrumb' };
}

export function structuredData(page, ctx) {
  if (!ctx.site) return [];
  const site = ctx.site;
  const url = site + page.path;
  const inLanguage = LANG_META[page.lang].hreflang;
  const out = [];
  const bc = breadcrumbs(page, ctx);
  out.push({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: bc.items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url }))
  });
  const org = { '@type': 'Organization', name: 'CORE', url: site + '/', logo: { '@type': 'ImageObject', url: site + '/icon-512.png' } };
  if (page.kind === 'guide') {
    out.push({
      '@context': 'https://schema.org', '@type': 'Article', headline: page.h1 || page.title, description: page.description, inLanguage,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url }, image: site + '/og-image.png',
      dateModified: page.modified || '2026-12-02', author: org, publisher: org
    });
  } else if (page.kind === 'tool') {
    out.push({
      '@context': 'https://schema.org', '@type': 'WebApplication', name: page.h1 || page.title, description: page.description, url, inLanguage,
      applicationCategory: 'EducationalApplication', operatingSystem: 'Any', browserRequirements: 'JavaScript',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'TRY' }, publisher: org
    });
  }
  return out;
}

// AdSense betiğini yükleyen satır içi betik. Google Play (TWA) sürümünde bu sayfalar uygulamanın içinde de açılabilir
// (doğrudan açılan bağlantı, uygulama bağlantısı): oturum işareti ya da android-app:// referrer'ı varsa betik hiç yüklenmez ve
// <html class="twa"> reklam kutusunu gizler. Tarayıcıdaki site etkilenmez. Algılama src/lib/twa.js ile aynıdır (unit/twa.test.mjs ikisini karşılaştırır).
export function adLoader(src) {
  return `<script>(function(){var d=document,s,t=false;try{s=sessionStorage;t=s.getItem('core_twa_v1')==='1'}catch(e){}if(!t&&/^android-app:\\/\\/[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+/i.test(d.referrer)){t=true;try{s.setItem('core_twa_v1','1')}catch(e){}}if(t){d.documentElement.className+=' twa';return}var a=d.createElement('script');a.async=true;a.crossOrigin='anonymous';a.src=${JSON.stringify(src)};d.head.appendChild(a)})()</script>`;
}

export function adBlock(ctx, lang) {
  if (!(ctx.adsenseClient && ctx.slotArticle)) return '';
  return `<div class="ad"><p class="ad-label">${UI[lang].ad}</p><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ctx.adsenseClient)}" data-ad-slot="${esc(ctx.slotArticle)}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle = window.adsbygoogle || []).push({});</script></div>`;
}

// 404 sayfası (dist/404.html): barındırıcı, olmayan adreslerde bunu 404 koduyla gösterir. Tarama dışı (noindex), reklamsız.
// Adresler mutlaktır ("/...") çünkü bu sayfa herhangi bir yoldan açılabilir. Dil bilinmediği için iki dilli.
export function renderNotFound() {
  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Sayfa bulunamadı | CORE</title>
  <meta name="robots" content="noindex" />
  <meta name="theme-color" content="#020617" />
  <meta name="color-scheme" content="dark" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <style>${CSS}</style>
</head>
<body>
<header class="top"><a class="brand" href="/" aria-label="CORE">CORE</a></header>
<main>
<h1>Sayfa bulunamadı</h1>
<p class="lead">Aradığın adres yok ya da taşınmış olabilir.</p>
<p><a class="btn" href="/">CORE'u aç</a></p>
<p>Çalışma rehberlerine göz atabilirsin: <a href="/rehber/">Rehber</a> · <a href="/arac/">Net hesaplayıcılar</a></p>
<h2>Page not found</h2>
<p>This address does not exist or may have moved. <a href="/">Open CORE</a> or read the <a href="/en/guides/">study guides</a>.</p>
</main>
</body>
</html>
`;
}


// Görünür ekmek kırıntısı (yalnızca bir üst bölümü olan sayfalarda: rehber ve araç sayfaları)
function crumbHtml(page, ctx) {
  if (!(page.sectionPath && page.sectionPath !== page.path)) return '';
  const t = UI[page.lang];
  return `<nav class="crumbs" aria-label="${esc(t.crumbs || 'Breadcrumb')}"><a href="/">CORE</a><span aria-hidden="true">›</span><a href="${esc(page.sectionPath)}">${esc(page.sectionName)}</a></nav>\n`;
}

export function renderPage(page, ctx) {
  const lang = page.lang;
  const t = UI[lang];
  const site = ctx.site;
  const abs = (p) => (site ? site + p : p);
  const alt = ctx.alternates.get(page.pair) || {};
  const showAds = Boolean(page.ads && ctx.adsenseClient);

  const head = [
    '<meta charset="UTF-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    '<meta name="theme-color" content="#020617" />',
    '<meta name="color-scheme" content="dark" />',
    '<link rel="icon" href="/icon.svg" type="image/svg+xml" />',
    '<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
    '<link rel="preload" href="/fonts/inter-400.woff" as="font" type="font/woff" crossorigin />'
  ];
  if (site) {
    head.push(`<link rel="canonical" href="${esc(abs(page.path))}" />`);
    for (const l of PAGE_LANGS) if (alt[l]) head.push(`<link rel="alternate" hreflang="${LANG_META[l].hreflang}" href="${esc(abs(alt[l].path))}" />`);
    if (alt.tr) head.push(`<link rel="alternate" hreflang="x-default" href="${esc(abs(alt.tr.path))}" />`);
  }
  head.push(
    `<meta property="og:type" content="${page.kind === 'guide' ? 'article' : 'website'}" />`,
    '<meta property="og:site_name" content="CORE" />',
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:locale" content="${LANG_META[lang].og}" />`
  );
  if (site) head.push(`<meta property="og:url" content="${esc(abs(page.path))}" />`, `<meta property="og:image" content="${esc(site)}/og-image.png" />`);
  if (ctx.adsenseClient) head.push(`<meta name="google-adsense-account" content="${esc(ctx.adsenseClient)}" />`);
  if (showAds) head.push(adLoader(ctx.adsenseSrc));
  head.push(`<style>${CSS}</style>`);
  for (const o of structuredData(page, ctx)) head.push(ldJson(o));
  if (ctx.beaconToken) head.push(beaconTag(ctx.beaconToken));

  const nav = t.nav.map(([label, href]) => `<a href="${href}"${href === page.navKey ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('');
  const footerNav = t.nav.map(([label, href]) => `<a href="${href}">${esc(label)}</a>`).join('');

  const langLinks = PAGE_LANGS.filter((l) => l !== lang)
    .map((l) => `<a href="${esc(alt[l]?.path || LANG_META[l].index)}" hreflang="${LANG_META[l].hreflang}" lang="${LANG_META[l].html}">${esc(LANG_META[l].label)}</a>`)
    .join('');

  let body = page.body;
  // Reklam işaretleri: birim kimliği varsa reklam, yoksa hiçbir şey
  const ad = showAds ? adBlock(ctx, lang) : '';
  body = body.replace(/<!--CORE-AD-->/g, ad);

  return `<!doctype html>
<html lang="${LANG_META[lang].html}">
<head>
${head.map((l) => '  ' + l).join('\n')}
</head>
<body>
<a class="skip" href="#icerik">${esc(t.skip)}</a>
<header class="top">
  <a class="brand" href="/" aria-label="CORE">CORE</a>
  <nav aria-label="${esc(t.siteMenu)}">${nav}</nav>
  <nav class="langs" aria-label="${esc(t.langMenu)}">${langLinks}</nav>
</header>
<main id="icerik">
<article>
${crumbHtml(page, ctx)}<h1>${esc(page.h1 || page.title)}</h1>
${body}
</article>
</main>
<footer>
  <nav aria-label="${esc(t.footerMenu)}">${footerNav}<a href="/">${esc(t.open)}</a></nav>
  <div>© ${ctx.year} CORE · ${esc(t.tagline)}</div>
</footer>
${page.script ? `<script defer src="${esc(page.script)}"></script>\n` : ''}</body>
</html>
`;
}
