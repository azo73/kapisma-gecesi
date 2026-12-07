// Oda davet linkleri: https://corefocus.com.tr/?room=KOD
// Saf yardımcılar (DOM bilmez; sessionStorage kullanan kısımlar try/catch içindedir) ve birim testlidir.
//
// Akış: link açılır → kod geçerliyse sayfa adresinden silinir ve oturum boyunca (30 dk) saklanır → kullanıcı giriş yapmışsa odaya
// katılınır, yapmamışsa giriş penceresi açılır ve giriş bitince katılınır. Böylece "giriş yaparken kod kayboldu" sorunu olmaz.
const KEY = 'core_invite_v1';
export const INVITE_TTL_MS = 30 * 60 * 1000;

// Oda kodu: 3–8 karakter, harf/rakam ve aralarda tire (4 haneli özel odalar; YKS-SAY, GLOBAL gibi resmî kodlar)
export const cleanInviteCode = (raw) => {
  const s = String(raw ?? '').trim();
  return /^(?=.{3,8}$)[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/.test(s) ? s.toUpperCase() : '';
};

export const readInviteFromSearch = (search) => {
  try {
    return cleanInviteCode(new URLSearchParams(search || '').get('room'));
  } catch (err) {
    return '';
  }
};

export const buildInviteUrl = (origin, code) => {
  const c = cleanInviteCode(code);
  return c ? `${String(origin || '').replace(/\/+$/, '')}/?room=${c}` : '';
};

// Adres çubuğundan yalnızca `room` parametresini çıkarır; diğer parametreler ve #hash korunur.
export const stripInviteFromUrl = (search, hash = '') => {
  try {
    const p = new URLSearchParams(search || '');
    p.delete('room');
    const q = p.toString();
    return (q ? `?${q}` : '') + (hash || '');
  } catch (err) {
    return hash || '';
  }
};

export const stashInvite = (code, now = Date.now()) => {
  const c = cleanInviteCode(code);
  if (!c) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ code: c, ts: now }));
  } catch (err) {}
};

export const peekInvite = (now = Date.now()) => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!v || typeof v.ts !== 'number' || now - v.ts > INVITE_TTL_MS || v.ts > now + 60000) return '';
    return cleanInviteCode(v.code);
  } catch (err) {
    return '';
  }
};

export const clearInvite = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch (err) {}
};

// Panoya kopyalar; başarıyı döndürür (eski tarayıcı/izin yoksa gizli textarea + execCommand yedeği).
export async function copyText(text) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand && document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch (err) {
    return false;
  }
}
