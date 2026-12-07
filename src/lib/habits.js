// Alışkanlık döngüsü: seri, seri koruma hakkı, günlük/haftalık hedef, sınav geri sayımı.
// Hepsi saf fonksiyondur (React/Firebase bilmez); tarayıcıda ve Node'da aynı çalışır, birim testlidir.
import { dayKey } from './utils.js';

export const FREEZE_MAX = 2; // aynı anda en fazla kaç koruma hakkı tutulur
export const FREEZE_COST = 200; // XP ile satın alma bedeli
export const FREEZE_EVERY = 7; // her 7 günlük seride 1 hak kazanılır

export const DAILY_GOAL_OPTIONS = [30, 60, 90, 120, 180]; // dakika
export const WEEKLY_GOAL_OPTIONS = [180, 300, 600, 900, 1200]; // dakika (3, 5, 10, 15, 20 saat)
export const DEFAULT_DAILY_GOAL = 60;
export const DEFAULT_WEEKLY_GOAL = 300;

const DAY_MS = 86400000;

// 'YYYY-MM-DD' -> yerel öğlen 12:00 (yaz saati geçişlerinde gün kaymasın)
const parse = (key) => {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12);
};

export const isDayKey = (k) => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);

export const addDays = (key, n) => {
  const d = parse(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};

// b - a (gün). Aynı gün 0, ertesi gün 1.
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / DAY_MS);

// Haftanın başı: Pazartesi
export const weekStartKey = (key) => {
  const d = parse(key);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return dayKey(d);
};

export const weekDays = (key) => {
  const start = weekStartKey(key);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
};

export const weekMins = (history, key) => weekDays(key).reduce((a, d) => a + (history[d] || 0), 0);
export const weekActiveDays = (history, key) => weekDays(key).filter((d) => (history[d] || 0) > 0).length;
export const weekSessions = (sessions, key) => weekDays(key).reduce((a, d) => a + (sessions[d] || 0), 0);
export const weeklyGoalReward = (goalMins) => Math.max(30, Math.round(goalMins / 60) * 10);

// ---------------------------------------------------------------- seri

const isActive = (history, frozen, k) => (history[k] || 0) > 0 || Boolean(frozen[k]);

// Bugün odaklanmadıysan seri bozulmaz (gün henüz bitmedi); dünden geriye sayılır.
export function effectiveStreak(history = {}, frozen = {}, today) {
  let d = isActive(history, frozen, today) ? today : addDays(today, -1);
  let n = 0;
  while (isActive(history, frozen, d) && n < 3660) {
    n += 1;
    d = addDays(d, -1);
  }
  return n;
}

// Seriye sayılan son gün (odaklanılmış ya da koruma hakkıyla korunmuş). Yoksa ''.
export function lastActiveDay(history = {}, frozen = {}, today) {
  let best = '';
  for (const k of Object.keys(history)) if ((history[k] || 0) > 0 && k <= today && k > best) best = k;
  for (const k of Object.keys(frozen)) if (frozen[k] && k <= today && k > best) best = k;
  return best;
}

// Kaçırılan günler seriyi koparacaksa ve yeterli hakkın varsa: hepsini korur.
// Hakkın yetmiyorsa hiçbir şey harcanmaz (seri zaten bitmiştir).
export function settleStreak({ history = {}, frozen = {}, freezes = 0, today }) {
  const none = { frozen, freezes, used: 0 };
  const last = lastActiveDay(history, frozen, today);
  if (!last || freezes <= 0) return none;
  const yesterday = addDays(today, -1);
  if (last >= yesterday) return none;
  const gap = daysBetween(last, yesterday); // last+1 .. yesterday arası gün sayısı
  if (gap < 1 || gap > freezes) return none;
  const next = { ...frozen };
  for (let i = 1; i <= gap; i++) next[addDays(last, i)] = true;
  return { frozen: pruneFrozen(next, today), freezes: freezes - gap, used: gap };
}

// Belge şişmesin: 400 günden eski korunmuş gün kayıtları silinir
export function pruneFrozen(frozen = {}, today) {
  const min = addDays(today, -400);
  const out = {};
  for (const k of Object.keys(frozen)) if (frozen[k] && isDayKey(k) && k >= min) out[k] = true;
  return out;
}

// Seri 7'nin katına ulaşınca 1 hak. Seri kopup düşerse eşik de aşağı iner (yeni seride yeniden kazanılır).
export function awardFreeze(streak, milestone, freezes) {
  const m = Math.floor(streak / FREEZE_EVERY) * FREEZE_EVERY;
  if (m > milestone) {
    return { milestone: m, freezes: Math.min(FREEZE_MAX, freezes + 1), awarded: freezes < FREEZE_MAX };
  }
  return { milestone: m, freezes, awarded: false };
}

// Eski sürüm seriyi yalnızca users/{uid}.streak olarak tutuyordu, günlük geçmiş eksik olabilir.
// Kayıtlı seri hâlâ canlıysa ve geçmişten hesaplanan serinin üstündeyse, aradaki boşlukları "korunmuş gün"
// sayarak mevcut seriyi kaybettirmez (hak harcamaz).
export function backfillLegacyStreak(history = {}, frozen = {}, storedStreak = 0, lastFocusDate = '', today) {
  if (!storedStreak || !isDayKey(lastFocusDate)) return frozen;
  if (lastFocusDate !== today && lastFocusDate !== addDays(today, -1)) return frozen;
  if (effectiveStreak(history, frozen, today) >= storedStreak) return frozen;
  const next = { ...frozen };
  let k = lastFocusDate;
  for (let i = 0; i < Math.min(storedStreak, 3660); i++) {
    if (!isActive(history, next, k)) next[k] = true;
    k = addDays(k, -1);
  }
  return next;
}

// Liderlik tablosunda: kaydedilen seri yalnızca dün/bugün odaklanılmışsa canlıdır.
export const isStreakAlive = (lastFocusDate, today) =>
  isDayKey(lastFocusDate) && lastFocusDate >= addDays(today, -1);

// ---------------------------------------------------------------- yerelden gelen verinin temizliği

export const cleanGoal = (v, options, fallback) => (options.includes(Number(v)) ? Number(v) : fallback);

export const cleanFrozen = (obj, today = dayKey()) => {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
  return pruneFrozen(obj, today);
};

export const cleanFreezes = (v) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(FREEZE_MAX, Math.max(0, n)) : 0;
};

export const cleanMilestone = (v) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 3660) : 0;
};

// Sınav için isteğe bağlı toplam çalışma hedefi (saat): 0 = hedef yok
export const MAX_EXAM_HOURS = 999;
export const cleanHours = (v) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_EXAM_HOURS) : 0;
};

// Sınav: { name, date } ya da null. cila-19: isteğe bağlı { hours (toplam hedef, saat), from (hedefin başladığı gün) }
export const cleanExam = (e) => {
  if (!e || typeof e !== 'object') return null;
  const name = typeof e.name === 'string' ? e.name.trim().slice(0, 24) : '';
  if (!isDayKey(e.date) || Number.isNaN(parse(e.date).getTime())) return null;
  const out = { name, date: e.date };
  const hours = cleanHours(e.hours);
  if (hours) {
    out.hours = hours;
    if (isDayKey(e.from) && !Number.isNaN(parse(e.from).getTime())) out.from = e.from;
  }
  return out;
};

// Kalan gün (bugün sınavsa 0, geçtiyse negatif)
export const examDaysLeft = (exam, today) => (exam ? daysBetween(today, exam.date) : null);
