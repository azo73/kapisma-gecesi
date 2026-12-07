// Anında bildirim: hatırlatma zamanlarını UTC "dilim" listesine çevirir. SAF modül; hem tarayıcı hem Cloudflare Worker
// aynı kodu kullanır (worker-push/). Mantık: sunucu her 15 dakikada bir çalışır ve yalnızca o anki dilimi içeren abonelikleri
// sorgular; böylece her çalışmada tüm kullanıcılar taranmaz. Dilim listesi yalnızca "bu kullanıcı şimdi kontrol edilsin mi"
// kararını verir; bildirimin gerçekten gidip gitmeyeceğini sunucu kullanıcının yerel saatinde (remind.js kuralları) yeniden hesaplar.
import { cleanRemind, timeToMins, DAILY_WINDOW_MINS, STREAK_FROM_MINS, WEEKLY_FROM_MINS } from './remind.js';

export const TICK_MINS = 15;

const pad = (n) => String(n).padStart(2, '0');
export const slotOf = (utcMins) => {
  const m = ((Math.floor(utcMins / TICK_MINS) * TICK_MINS) % 1440 + 1440) % 1440;
  return pad(Math.floor(m / 60)) + pad(m % 60);
};

// Şu anın (UTC ms) dilimi: 'HHMM' (15 dakikaya yuvarlanmış)
export const currentSlot = (nowMs) => {
  const d = new Date(nowMs);
  return slotOf(d.getUTCHours() * 60 + d.getUTCMinutes());
};

// IANA saat diliminin verilen ana göre UTC'den farkı (dakika; doğuya pozitif). Geçersiz dilim → null.
export function tzOffsetMins(tz, nowMs) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(nowMs));
    const g = (t) => Number(parts.find((p) => p.type === t).value);
    const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'), g('second'));
    return Math.round((asUtc - Math.floor(nowMs / 1000) * 1000) / 60000);
  } catch (err) {
    return null;
  }
}

// Verilen anın yerel parçaları: { key: 'YYYY-MM-DD', mins: gün içi dakika, dow: 0=Pazar }; geçersiz dilim → null
export function zonedParts(tz, nowMs) {
  try {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' });
    const parts = f.formatToParts(new Date(nowMs));
    const g = (t) => parts.find((p) => p.type === t).value;
    const dow = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[g('weekday')];
    return { key: `${g('year')}-${g('month')}-${g('day')}`, mins: Number(g('hour')) * 60 + Number(g('minute')), dow };
  } catch (err) {
    return null;
  }
}

// Yerel dakika aralığı [from, to] içindeki her 15 dk için UTC dilimleri
const rangeSlots = (fromLocal, toLocal, offset) => {
  const out = [];
  for (let m = Math.ceil(fromLocal / TICK_MINS) * TICK_MINS; m <= toLocal; m += TICK_MINS) out.push(slotOf(m - offset));
  return out;
};

// Abonelik belgesindeki "slots": tercihlere göre kontrol edilmesi gereken UTC dilimleri (yinelenmeden, sıralı)
export function buildSlots({ prefs, tz, nowMs }) {
  const p = cleanRemind(prefs);
  const off = tzOffsetMins(tz, nowMs);
  if (off === null) return [];
  const set = new Set();
  if (p.daily) rangeSlots(timeToMins(p.time), timeToMins(p.time) + DAILY_WINDOW_MINS, off).forEach((s) => set.add(s));
  if (p.streak) rangeSlots(STREAK_FROM_MINS, 24 * 60 - 1, off).forEach((s) => set.add(s));
  if (p.weekly) rangeSlots(WEEKLY_FROM_MINS, 24 * 60 - 1, off).forEach((s) => set.add(s));
  return [...set].sort();
}

// Abonelik belgesinin (Firestore pushSubs/{uid}) istemci tarafından yazılan alanları
export function buildSubDoc({ token, prefs, lang, tz, nowMs }) {
  const p = cleanRemind(prefs);
  return { token: String(token), tz, lang, prefs: { daily: p.daily, time: p.time, streak: p.streak, weekly: p.weekly }, slots: buildSlots({ prefs: p, tz, nowMs }) };
}
