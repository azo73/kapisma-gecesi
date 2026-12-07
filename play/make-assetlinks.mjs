// Digital Asset Links dosyasını üretir ve (isteğe bağlı) yayındaki halini denetler.
// Play'deki uygulama, siteye ancak https://corefocus.com.tr/.well-known/assetlinks.json doğrulanırsa "tam ekran" (adres çubuğu yok) açılır.
//
// Üretim:   node play/make-assetlinks.mjs --package tr.com.corefocus.app --sha256 "AA:BB:...:FF"
//           (birden fazla anahtar için --sha256 değerini virgülle ayır: Play uygulama imzalama anahtarı + yükleme anahtarı)
//           Çıktı: public/.well-known/assetlinks.json  → commit'le, site yeniden yayınlansın.
// Denetim:  node play/make-assetlinks.mjs --check https://corefocus.com.tr --package tr.com.corefocus.app --sha256 "AA:BB:..."
//
// Parmak izi, Play Console > Uygulama bütünlüğü > Uygulama imzalama bölümündeki "SHA-256 sertifika parmak izi"dir
// (yerelde denemek için ayrıca keytool -list -v -keystore ... çıktısındaki SHA256 değeri eklenebilir).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PACKAGE_RE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i;
export const FINGERPRINT_RE = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

// "aa:bb…" ya da "AABB…" (ayraçsız) biçimlerini kabul edip AA:BB:… biçimine çevirir; geçersizse '' döner
export function normalizeFingerprint(raw) {
  let s = String(raw ?? '').trim().toUpperCase();
  if (/^[0-9A-F]{64}$/.test(s)) s = s.match(/../g).join(':');
  return FINGERPRINT_RE.test(s) ? s : '';
}

export function buildAssetLinks(pkg, fingerprints) {
  const name = String(pkg ?? '').trim();
  if (!PACKAGE_RE.test(name)) throw new Error(`Paket adı geçersiz: "${name}" (örnek: tr.com.corefocus.app)`);
  const list = (Array.isArray(fingerprints) ? fingerprints : String(fingerprints ?? '').split(','))
    .map((x) => String(x).trim()).filter(Boolean);
  if (!list.length) throw new Error('En az bir SHA-256 parmak izi gerekli.');
  const fps = [];
  for (const raw of list) {
    const fp = normalizeFingerprint(raw);
    if (!fp) throw new Error(`SHA-256 parmak izi geçersiz: "${raw}" (32 bayt, "AA:BB:…:FF" biçiminde 95 karakter olmalı)`);
    if (!fps.includes(fp)) fps.push(fp);
  }
  return [{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: name, sha256_cert_fingerprints: fps }
  }];
}

// Yayındaki dosyanın içeriğini denetler: JSON mu, paket ve parmak izleri orada mı?
export function verifyAssetLinks(bodyText, pkg, fingerprints) {
  const problems = [];
  let data;
  try { data = JSON.parse(bodyText); } catch (e) { return ['Yanıt JSON değil (site 404/ana sayfa döndürüyor olabilir)']; }
  if (!Array.isArray(data)) return ['JSON bir dizi değil'];
  const want = buildAssetLinks(pkg, fingerprints)[0].target;
  const hit = data.find((e) => e && e.target && e.target.namespace === 'android_app' && e.target.package_name === want.package_name);
  if (!hit) return [`"${want.package_name}" paketi dosyada yok`];
  if (!Array.isArray(hit.relation) || !hit.relation.includes('delegate_permission/common.handle_all_urls')) problems.push('handle_all_urls ilişkisi eksik');
  const have = (hit.target.sha256_cert_fingerprints || []).map(normalizeFingerprint);
  for (const fp of want.sha256_cert_fingerprints) if (!have.includes(fp)) problems.push(`Parmak izi dosyada yok: ${fp}`);
  return problems;
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true'; out[k] = v; }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  if (!args.package || !args.sha256) {
    console.error('Kullanım: node play/make-assetlinks.mjs --package <paket adı> --sha256 "AA:BB:…" [--check https://site]');
    process.exit(2);
  }
  try {
    if (args.check) {
      const url = args.check.replace(/\/+$/, '') + '/.well-known/assetlinks.json';
      const res = await fetch(url, { redirect: 'follow' });
      const type = res.headers.get('content-type') || '';
      const body = await res.text();
      const problems = [];
      if (!res.ok) problems.push(`HTTP ${res.status}`);
      if (!/json/i.test(type)) problems.push(`İçerik türü JSON değil: "${type}"`);
      problems.push(...(res.ok ? verifyAssetLinks(body, args.package, args.sha256) : []));
      if (problems.length) { console.error(`✗ ${url}\n  - ` + problems.join('\n  - ')); process.exit(1); }
      console.log(`✓ ${url} doğru görünüyor.`);
      return;
    }
    const json = buildAssetLinks(args.package, args.sha256);
    const dir = path.join(root, 'public', '.well-known');
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, 'assetlinks.json');
    fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
    console.log('Yazıldı:', path.relative(root, file));
  } catch (e) {
    console.error('✗', e.message);
    process.exit(1);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
