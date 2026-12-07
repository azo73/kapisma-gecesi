// "Şu an odakta" sayacı. Saf yardımcılar (tarayıcıya yalnızca tercih ve rastgele kimlik için dokunur; try/catch içinde).
//
// Veri modeli: presence/{rastgeleKimlik} = { u: sunucu zamanı }. Belgede KULLANICI KİMLİĞİ YOKTUR: kimin odakta olduğu
// değil, kaç kişinin odakta olduğu sayılır. Odak oturumu sürerken kayıt her RENEW_MS'de yenilenir; sayaç son WINDOW_MS içinde
// yenilenmiş kayıtları sayar. Bitince silinmez (silme kuralı yok): pencere dolunca kendiliğinden sayılmaz olur;
// eski kayıtlar Firestore TTL ile temizlenir (docs/firestore.rules.taslak).
import { formatNumber } from '../i18n/lang.js';

export const PRESENCE_PREF_KEY = 'core_presence_v1';
export const PRESENCE_WINDOW_MS = 90 * 1000; // bu süre içinde yenilenen kayıt "şu an odakta" sayılır
export const PRESENCE_RENEW_MS = 45 * 1000;  // oturum sürerken yazma sıklığı (pencerenin yarısı: bir yazım kaçsa da sayılır)
export const PRESENCE_POLL_MS = 90 * 1000;   // sayaç okuma sıklığı (sekme görünürken)
export const PRESENCE_MIN_SHOW = 3;          // 1–2 kişiyken gösterilmez (yalnız sen olabilirsin; boş sayaç anlamsız)

// Rastgele, tahmin edilemez kayıt kimliği (belgeyi yalnızca bu kimliği bilen yenileyebilir)
export function makePresenceId() {
  const A = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  try {
    const buf = new Uint8Array(24);
    crypto.getRandomValues(buf);
    for (const b of buf) out += A[b % A.length];
    return out;
  } catch (err) {
    out = '';
    for (let i = 0; i < 24; i++) out += A[Math.floor(Math.random() * A.length)];
    return out;
  }
}

// Varsayılan: açık (anonim sayıya katkı). Kullanıcı kapatabilir; kapalıyken hiçbir şey yazılmaz.
export function loadPresencePref() {
  try {
    const v = JSON.parse(localStorage.getItem(PRESENCE_PREF_KEY) || 'null');
    return v && v.on === false ? false : true;
  } catch (err) {
    return true;
  }
}
export function savePresencePref(on) {
  try {
    localStorage.setItem(PRESENCE_PREF_KEY, JSON.stringify({ on: Boolean(on) }));
  } catch (err) {}
}

// Bir sayaç değeri ekranda gösterilmeli mi?
export const showPresence = (n) => Number.isFinite(n) && n >= PRESENCE_MIN_SHOW;

// Sayaç metni: "{n} kişi şu an odakta". Sayı biçimi dile göre (binlik ayracı). tmpl: çeviri metni.
export function presenceText(tmpl, n, lang) {
  const v = Math.max(0, Math.floor(Number(n) || 0));
  let s;
  try {
    s = formatNumber(v, lang);
  } catch (err) {
    s = String(v);
  }
  return String(tmpl).replace('{n}', s);
}

// Yazma zamanı mı? running: oturum sürüyor; lastWrite: son başarılı yazma (ms; 0 = hiç)
export const presenceWriteDue = ({ running, on, signedIn, lastWrite, now }) => Boolean(running && on && signedIn && (!lastWrite || now - lastWrite >= PRESENCE_RENEW_MS));
