// Herkese açık sayfaları (rehber, hakkında, gizlilik, iletişim), sitemap.xml, ads.txt ve AdSense doğrulama etiketini
// dist/ içine yazar. scripts/postbuild.mjs tarafından çağrılır. AdSense yalnızca VITE_ADSENSE_CLIENT geçerliyse devreye girer.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { renderPage, renderNotFound, esc } from './template.mjs';
import { trPages } from './content-tr.mjs';
import { enPages } from './content-en.mjs';
import { intlPages } from './content-intl.mjs';
import { PAGE_LANGS, LANG_META, UI } from './langs.mjs';
import { normalizeClient, normalizeSlot, adsTxtLine, adsenseScriptSrc } from '../../src/lib/adsense.js';
import { normalizeBeaconToken, injectBeacon } from '../../src/lib/analytics.js';
import { normalizeVapidKey } from '../../src/lib/pushKey.js';


// Net hesaplayıcı betiği: src/lib/netCalc.js (export'suz) + scripts/pages/tool-client.js tek dosyada birleştirilir ve içerik özetiyle
// adlandırılır (dist/assets/tools-<özet>.js; /assets/* zaten "immutable" önbellek başlığı alır). Eski sürümler silinir (postbuild tekrar çalışabilir).
export function buildToolScript(dist, root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')) {
  const lib = fs.readFileSync(path.join(root, 'src/lib/netCalc.js'), 'utf8').replace(/^export (const|function) /gm, '$1 ');
  const client = fs.readFileSync(path.join(root, 'scripts/pages/tool-client.js'), 'utf8');
  const code = `(function(){'use strict';\n${lib}\n${client}\n})();\n`;
  const hash = crypto.createHash('sha1').update(code).digest('hex').slice(0, 10);
  const dir = path.join(dist, 'assets');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (/^tools-[0-9a-f]{10}\.js$/.test(f)) fs.rmSync(path.join(dir, f));
  const name = `tools-${hash}.js`;
  fs.writeFileSync(path.join(dir, name), code);
  return `/assets/${name}`;
}

export function readContext(env, site) {
  const client = normalizeClient(env.VITE_ADSENSE_CLIENT);
  const email = String(env.VITE_CONTACT_EMAIL || '').trim();
  return {
    site,
    year: new Date().getFullYear(),
    adsenseClient: client,
    adsenseSrc: adsenseScriptSrc(client),
    slotArticle: normalizeSlot(env.VITE_ADSENSE_SLOT_ARTICLE),
    beaconToken: normalizeBeaconToken(env.VITE_CF_BEACON_TOKEN),
    push: Boolean(normalizeVapidKey(env.VITE_FIREBASE_VAPID_KEY)),
    contact: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : ''
  };
}

export function buildSite({ dist, site, env, log = console.log }) {
  const ctx = readContext(env, site);
  ctx.toolScript = buildToolScript(dist);
  const pages = [...trPages(ctx), ...enPages(ctx), ...intlPages(ctx, 'de'), ...intlPages(ctx, 'zh'), ...intlPages(ctx, 'ru')];

  // Üst bölüm (ekmek kırıntısı ve yapılandırılmış veri): rehberler kendi dilinin rehber dizinine bağlanır
  for (const p of pages) {
    if (p.kind === 'guide' && !p.sectionPath) {
      p.sectionPath = LANG_META[p.lang].index;
      p.sectionName = UI[p.lang].nav[0][0];
    }
  }

  // dil eşleri (hreflang)
  ctx.alternates = new Map();
  for (const p of pages) {
    if (!ctx.alternates.has(p.pair)) ctx.alternates.set(p.pair, {});
    ctx.alternates.get(p.pair)[p.lang] = p;
  }
  // "Diğer rehberler" bağlantıları
  for (const p of pages) {
    if (p.kind !== 'guide') continue;
    const sibs = pages.filter((q) => q.kind === 'guide' && q.lang === p.lang && q.path !== p.path);
    if (sibs.length) {
      const head = UI[p.lang].more;
      p.body += `\n<section class="related"><h2>${head}</h2><ul>${sibs.map((q) => `<li><a href="${q.path}">${esc(q.h1 || q.title)}</a></li>`).join('')}</ul></section>`;
    }
  }

  const written = [];
  for (const p of pages) {
    const out = path.join(dist, p.path.replace(/^\/+|\/+$/g, ''), 'index.html');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, renderPage(p, ctx));
    written.push(p.path);
  }
  log(`[postbuild] ${written.length} herkese açık sayfa yazıldı`);
  fs.writeFileSync(path.join(dist, '404.html'), renderNotFound());
  log('[postbuild] 404.html yazıldı (olmayan adresler gerçek 404 döner)');

  // sitemap.xml (yalnızca site adresi biliniyorsa; mutlak adres şart)
  if (site) {
    const urls = [{ path: '/' }, ...pages];
    const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
    for (const u of urls) {
      xml.push('  <url>', `    <loc>${esc(site + u.path)}</loc>`);
      if (u.path !== '/') xml.push(`    <lastmod>${u.modified || '2026-12-02'}</lastmod>`);
      const alt = u.pair ? ctx.alternates.get(u.pair) : null;
      const have = alt ? PAGE_LANGS.filter((l) => alt[l]) : [];
      if (have.length > 1) for (const l of have) xml.push(`    <xhtml:link rel="alternate" hreflang="${LANG_META[l].hreflang}" href="${esc(site + alt[l].path)}"/>`);
      xml.push('  </url>');
    }
    xml.push('</urlset>', '');
    fs.writeFileSync(path.join(dist, 'sitemap.xml'), xml.join('\n'));
    const robotsPath = path.join(dist, 'robots.txt');
    let robots = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : 'User-agent: *\nAllow: /\n';
    if (!/^sitemap:/im.test(robots)) robots = robots.replace(/\s*$/, '\n') + `Sitemap: ${site}/sitemap.xml\n`;
    fs.writeFileSync(robotsPath, robots);
    log('[postbuild] sitemap.xml yazıldı, robots.txt\'ye Sitemap satırı eklendi');
  } else {
    log('[postbuild] site adresi tanımsız: sitemap.xml yazılmadı (SITE_URL ayarlarsan yazılır).');
  }

  // AdSense: yalnızca geçerli yayıncı kimliği varsa
  const indexPath = path.join(dist, 'index.html');
  if (ctx.adsenseClient) {
    fs.writeFileSync(path.join(dist, 'ads.txt'), adsTxtLine(ctx.adsenseClient) + '\n');
    let html = fs.readFileSync(indexPath, 'utf8');
    if (!html.includes('name="google-adsense-account"')) {
      html = html.replace('</head>', `    <meta name="google-adsense-account" content="${ctx.adsenseClient}" />\n  </head>`);
      fs.writeFileSync(indexPath, html);
    }
    log(`[postbuild] AdSense açık: ads.txt yazıldı, doğrulama etiketi eklendi (${ctx.adsenseClient})`);
    if (!ctx.contact) log('[postbuild] UYARI: AdSense için İletişim sayfasında e-posta olmalı; VITE_CONTACT_EMAIL tanımla.');
    if (!site) log('[postbuild] UYARI: SITE_URL tanımsız; AdSense için canonical adres ve sitemap önerilir.');
    if (!ctx.slotArticle) log('[postbuild] Not: VITE_ADSENSE_SLOT_ARTICLE yok; rehber sayfalarında yalnızca AdSense betiği (otomatik reklamlar açıksa onlar) yüklenir.');
  } else {
    log('[postbuild] AdSense kapalı (VITE_ADSENSE_CLIENT tanımsız ya da geçersiz): reklam kodu, ads.txt ve doğrulama etiketi eklenmedi.');
  }

  // Cloudflare Web Analytics: yalnızca geçerli jeton varsa (uygulama kabuğu + herkese açık sayfalar; sayfalar template.mjs'te)
  if (ctx.beaconToken) {
    const html = fs.readFileSync(indexPath, 'utf8');
    const next = injectBeacon(html, ctx.beaconToken);
    if (next !== html) fs.writeFileSync(indexPath, next);
    log('[postbuild] Cloudflare Web Analytics açık: ölçüm kodu uygulamaya ve herkese açık sayfalara eklendi.');
  } else if (env.VITE_CF_BEACON_TOKEN) {
    log('[postbuild] UYARI: VITE_CF_BEACON_TOKEN geçersiz (32 karakterlik onaltılık jeton bekleniyor); ölçüm kodu eklenmedi.');
  } else {
    log('[postbuild] Cloudflare Web Analytics kapalı (VITE_CF_BEACON_TOKEN tanımsız): ölçüm kodu eklenmedi.');
  }
  return { pages, ctx };
}
