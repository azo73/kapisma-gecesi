// Kural motoru: bir abonelik için "şimdi bildirim gitmeli mi, ne gitmeli?" kararı. SAF fonksiyonlar (ağ yok); uygulamadaki
// src/lib/remind.js ile AYNI kuralları kullanır, yalnızca "şimdi" kullanıcının saat diliminde hesaplanır.
import { cleanRemind, cleanSent, dueReminder, markSent } from '../../src/lib/remind.js';
import { zonedParts } from '../../src/lib/pushSlots.js';
import { effectiveStreak, weekMins, weekActiveDays, weekStartKey } from '../../src/lib/habits.js';
import { TRANSLATIONS } from '../../src/i18n/translations.js';
import { hoursText, normalizeLang } from '../../src/i18n/lang.js';
import { fmt } from '../../src/lib/utils.js';

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
// Firestore'dan gelen { 'YYYY-MM-DD': dakika } haritasını güvenli hale getirir
const cleanHistory = (h) => {
  const out = {};
  if (h && typeof h === 'object') for (const k of Object.keys(h)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) out[k] = Math.max(0, Math.min(1440, Math.floor(num(h[k]))));
  return out;
};
const cleanFrozenMap = (f) => {
  const out = {};
  if (f && typeof f === 'object') for (const k of Object.keys(f)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && f[k]) out[k] = true;
  return out;
};

// remind.js yalnızca getHours/getMinutes/getDay çağırır; Worker'ın yerel saati UTC olduğundan kullanıcının yerel saatini
// taşıyan küçük bir "saat" nesnesi verilir (Date oluşturmak yaz saati boşluklarında kayabilir).
const zonedClock = (zp) => ({ getHours: () => Math.floor(zp.mins / 60), getMinutes: () => zp.mins % 60, getDay: () => zp.dow });

// Bildirim metni (kullanıcının dilinde); uygulama içi hatırlatmayla aynı metinler
export function buildMessage(kind, lang, { streak = 0, weekMinsNow = 0, weekDaysNow = 0 } = {}) {
  const tt = TRANSLATIONS[normalizeLang(lang, 'tr')] || TRANSLATIONS.tr;
  const l = normalizeLang(lang, 'tr');
  if (kind === 'streak') return { title: tt.remindStreakTitle, body: fmt(tt.remindStreakBody, { n: streak }), tag: 'core-remind-streak' };
  if (kind === 'daily') return { title: tt.remindDailyTitle, body: tt.remindDailyBody, tag: 'core-remind-daily' };
  return { title: tt.remindWeeklyTitle, body: fmt(tt.remindWeeklyBody, { hours: hoursText(Math.round((weekMinsNow / 60) * 10) / 10, l), days: weekDaysNow }), tag: 'core-remind-weekly' };
}

// sub: pushSubs belgesi verisi, user: users belgesi verisi (focusHistory, frozenDays), nowMs: UTC ms
// Dönüş: null (gönderme) ya da { kind, message, sent } — sent: gönderim başarılı olursa yazılacak yeni kayıt
export function evaluateSub({ sub, user, nowMs }) {
  if (!sub || typeof sub.token !== 'string' || !sub.token || typeof sub.tz !== 'string') return null;
  const zp = zonedParts(sub.tz, nowMs);
  if (!zp) return null;
  const prefs = cleanRemind(sub.prefs);
  const sent = cleanSent(sub.sent);
  const history = cleanHistory(user && user.focusHistory);
  const frozen = cleanFrozenMap(user && user.frozenDays);
  const todayKey = zp.key;
  const weekKey = weekStartKey(todayKey);
  const todayMins = history[todayKey] || 0;
  const streak = effectiveStreak(history, frozen, todayKey);
  const weekMinsNow = weekMins(history, todayKey);
  const kind = dueReminder({ now: zonedClock(zp), prefs, sent, todayMins, streak, todayKey, weekKey, weekMinsNow });
  if (!kind) return null;
  const message = buildMessage(kind, sub.lang, { streak, weekMinsNow, weekDaysNow: weekActiveDays(history, todayKey) });
  return { kind, message, sent: markSent(sent, kind, { todayKey, weekKey }) };
}
