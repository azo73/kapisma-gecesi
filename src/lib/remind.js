// Hatırlatıcılar: günlük odak hatırlatması, seri uyarısı, haftalık özet.
// Saf karar mantığı (DOM bilmez, birim testli). Bildirimler uygulama bir sekmede ya da yüklü uygulama olarak AÇIKKEN
// (arka plan dahil) gönderilir; kapalı uygulamaya bildirim göndermek için sunucu (push) gerekir ve burada yoktur.
//
// Kurallar
//  • Günlük: ayarlanan saatten sonraki 3 saat içinde, bugün hiç odaklanılmadıysa.
//  • Seri uyarısı: seri ≥ 2 ve saat ≥ 20:00 iken bugün hiç odaklanılmadıysa.
//  • Günlük ve seri uyarısı birbirinin yerine geçer: biri gittiyse o gün öteki gönderilmez (arka arkaya iki dürtme olmaz).
//  • Haftalık özet: pazar ≥ 18:00, haftada bir kez, hafta boyunca en az 1 dk odak varsa.
//  • Hiçbiri, kullanıcı uygulamaya bakarken (sekme görünür ve odakta) gönderilmez; bu karar App'te shouldNotify ile verilir.
const KEY = 'core_remind_v1';
const SENT_KEY = 'core_remind_sent_v1';

export const DEFAULT_TIME = '19:00';
export const STREAK_FROM_MINS = 20 * 60;
export const WEEKLY_FROM_MINS = 18 * 60;
export const DAILY_WINDOW_MINS = 180;
export const MIN_STREAK = 2;

export const cleanTime = (v, fallback = DEFAULT_TIME) => (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : fallback);

export const timeToMins = (v) => {
  const [h, m] = cleanTime(v).split(':').map(Number);
  return h * 60 + m;
};

export const cleanRemind = (raw) => {
  const r = raw && typeof raw === 'object' ? raw : {};
  return { daily: r.daily === true, time: cleanTime(r.time), streak: r.streak === true, weekly: r.weekly === true };
};

export const anyReminder = (prefs) => Boolean(prefs && (prefs.daily || prefs.streak || prefs.weekly));

export const loadRemind = () => {
  try {
    return cleanRemind(JSON.parse(localStorage.getItem(KEY) || 'null'));
  } catch (err) {
    return cleanRemind(null);
  }
};

export const saveRemind = (prefs) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(cleanRemind(prefs)));
  } catch (err) {}
};

// Gönderim kaydı: { daily: 'YYYY-MM-DD', streak: 'YYYY-MM-DD', weekly: 'haftanın pazartesi anahtarı' }
const cleanKey = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '');
export const cleanSent = (raw) => {
  const r = raw && typeof raw === 'object' ? raw : {};
  return { daily: cleanKey(r.daily), streak: cleanKey(r.streak), weekly: cleanKey(r.weekly) };
};

export const loadSent = () => {
  try {
    return cleanSent(JSON.parse(localStorage.getItem(SENT_KEY) || 'null'));
  } catch (err) {
    return cleanSent(null);
  }
};

export const saveSent = (sent) => {
  try {
    localStorage.setItem(SENT_KEY, JSON.stringify(cleanSent(sent)));
  } catch (err) {}
};

// Şu an gönderilmesi gereken hatırlatma: 'streak' | 'daily' | 'weekly' | null (en çok biri; öncelik seri > günlük > haftalık)
// girdi: { now: Date, prefs, sent, todayMins, streak, todayKey, weekKey, weekMinsNow }
export function dueReminder({ now, prefs, sent, todayMins = 0, streak = 0, todayKey, weekKey, weekMinsNow = 0 }) {
  const p = cleanRemind(prefs);
  const s = cleanSent(sent);
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const idleToday = !(todayMins > 0);

  if (p.streak && idleToday && streak >= MIN_STREAK && nowMins >= STREAK_FROM_MINS && s.streak !== todayKey && s.daily !== todayKey) return 'streak';
  if (p.daily && idleToday) {
    const start = timeToMins(p.time);
    if (nowMins >= start && nowMins - start <= DAILY_WINDOW_MINS && s.daily !== todayKey && s.streak !== todayKey) return 'daily';
  }
  if (p.weekly && now.getDay() === 0 && nowMins >= WEEKLY_FROM_MINS && weekMinsNow > 0 && s.weekly !== weekKey) return 'weekly';
  return null;
}

// Gönderim sonrası kayıt: seri ve günlük birlikte işaretlenir
export function markSent(sent, kind, { todayKey, weekKey }) {
  const s = cleanSent(sent);
  if (kind === 'weekly') return { ...s, weekly: weekKey };
  return { ...s, daily: todayKey, streak: todayKey };
}
