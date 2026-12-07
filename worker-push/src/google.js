// Google kimlik doğrulama (hizmet hesabı → OAuth erişim anahtarı) ve FCM gönderimi. Yalnızca fetch ve WebCrypto kullanır.
const SCOPES = 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging';

const b64url = (input) => {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input);
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const pemToDer = (pem) => {
  const b64 = String(pem).replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
};

// Hizmet hesabı anahtar dosyasının (JSON metni) gerekli alanlarını doğrular
export function parseServiceAccount(text) {
  let sa;
  try {
    sa = typeof text === 'string' ? JSON.parse(text) : text;
  } catch (err) {
    throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON geçerli bir JSON değil');
  }
  if (!sa || typeof sa.client_email !== 'string' || typeof sa.private_key !== 'string') throw new Error('Hizmet hesabı anahtarında client_email / private_key yok');
  return { clientEmail: sa.client_email, privateKey: sa.private_key, tokenUri: typeof sa.token_uri === 'string' && sa.token_uri.startsWith('https://') ? sa.token_uri : 'https://oauth2.googleapis.com/token', projectId: typeof sa.project_id === 'string' ? sa.project_id : '' };
}

// İmzalı JWT (RS256) üretir
export async function signJwt(sa, nowSec) {
  const key = await crypto.subtle.importKey('pkcs8', pemToDer(sa.privateKey), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(JSON.stringify({ iss: sa.clientEmail, scope: SCOPES, aud: sa.tokenUri, iat: nowSec, exp: nowSec + 3600 }));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${head}.${claims}`));
  return `${head}.${claims}.${b64url(sig)}`;
}

// Erişim anahtarı al (1 istek)
export async function fetchAccessToken(fetchFn, sa, nowSec) {
  const assertion = await signJwt(sa, nowSec);
  const res = await fetchFn(sa.tokenUri, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`
  });
  if (!res.ok) throw new Error(`OAuth anahtarı alınamadı (${res.status})`);
  const j = await res.json();
  if (!j || typeof j.access_token !== 'string') throw new Error('OAuth yanıtında access_token yok');
  return j.access_token;
}

// FCM v1: tek cihaza DATA mesajı. Dönüş: { ok, status, gone } — gone: anahtar artık geçersiz (aboneliği silmek gerekir)
export async function sendFcm(fetchFn, accessToken, projectId, token, { title, body, tag }) {
  const res = await fetchFn(`https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`, {
    method: 'POST',
    headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      message: {
        token,
        data: { title, body, tag },
        // Yalnızca veri mesajı: bildirimi hizmet işçisi (public/sw.js) uygulama açık değilse gösterir. 1 saat sonra geçersiz (eski hatırlatma yararsız).
        webpush: { headers: { TTL: '3600', Urgency: 'normal' } }
      }
    })
  });
  if (res.ok) return { ok: true, status: res.status, gone: false };
  let detail = null;
  try {
    detail = await res.json();
  } catch (err) {}
  const err = detail && detail.error ? detail.error : {};
  const codes = Array.isArray(err.details) ? err.details.map((d) => d && d.errorCode).filter(Boolean) : [];
  const gone = codes.includes('UNREGISTERED') || err.status === 'NOT_FOUND';
  return { ok: false, status: res.status, gone };
}
