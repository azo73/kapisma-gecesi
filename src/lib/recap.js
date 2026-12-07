// Haftalık özet: bir haftanın (Pazartesi–Pazar) odak verisini toplar ve paylaşılabilir kartın metinlerini üretir.
// Saf fonksiyonlardır (React/tarayıcı bilmez); birim testlidir. Kartın çizimi recapCard.js içindedir.
import { addDays, weekStartKey, weekDays, isDayKey, effectiveStreak } from './habits.js';
import { tx, formatDate, localeOf } from '../i18n/lang.js';

export const RECAP_KEY = 'core_recap_v1'; // { seen: 'YYYY-MM-DD' } son otomatik gösterilen haftanın Pazartesi'si
export const MIN_RECAP_MINS = 10; // geçen hafta bundan az odaklanıldıysa otomatik gösterilmez (boş kart utandırır)

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const mins0 = (v) => Math.max(0, Math.floor(num(v)));

// 'YYYY-MM-DD' → o günün yerel gece yarısı (ms)
const localMs = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
};

export const lastWeekStart = (today) => addDays(weekStartKey(today), -7);

// weekStart verilmezse içinde bulunulan hafta. Gelecekteki günler 0 sayılır.
export function buildRecap({ history: h0, sessions: s0, frozen: f0, today, weekStart, weeklyGoal = 300, dailyGoal = 60, items = [] }) {
  // null / bozuk kayıtlar boş sayılır
  const history = h0 && typeof h0 === 'object' ? h0 : {};
  const sessions = s0 && typeof s0 === 'object' ? s0 : {};
  const frozen = f0 && typeof f0 === 'object' ? f0 : {};
  const start = isDayKey(weekStart) ? weekStartKey(weekStart) : weekStartKey(today);
  const keys = weekDays(start);
  const end = keys[6];
  const days = keys.map((key) => ({ key, mins: key > today ? 0 : mins0(history[key]) }));
  const totalMins = days.reduce((a, d) => a + d.mins, 0);
  const activeDays = days.filter((d) => d.mins > 0).length;
  const sessionCount = keys.reduce((a, k) => a + (k > today ? 0 : mins0(sessions[k])), 0);

  let bestDay = null;
  for (const d of days) if (d.mins > 0 && (!bestDay || d.mins > bestDay.mins)) bestDay = d;

  const prevKeys = weekDays(addDays(start, -7));
  const prevMins = prevKeys.reduce((a, k) => a + mins0(history[k]), 0);
  const deltaPct = prevMins > 0 ? Math.round(((totalMins - prevMins) / prevMins) * 100) : null;

  const goal = num(weeklyGoal) > 0 ? num(weeklyGoal) : 300;
  const dGoal = num(dailyGoal) > 0 ? num(dailyGoal) : 60;
  const goalPct = Math.min(999, Math.round((totalMins / goal) * 100));
  const dailyGoalDays = days.filter((d) => d.mins >= dGoal).length;

  const streakDay = end < today ? end : today;
  const streak = effectiveStreak(history, frozen, streakDay);

  // En çok çalışılan ders: koleksiyon kayıtlarından (bitiş anı hafta içinde olanlar)
  const from = localMs(start);
  const to = localMs(addDays(start, 7));
  const byTag = {};
  for (const it of Array.isArray(items) ? items : []) {
    if (!it || it.wilted || !it.tag) continue;
    const ts = num(it.ts);
    const m = mins0(it.mins);
    if (!ts || ts < from || ts >= to || !m) continue;
    byTag[it.tag] = (byTag[it.tag] || 0) + m;
  }
  const tagEntries = Object.entries(byTag).sort((a, b) => b[1] - a[1]);
  const topTag = tagEntries.length ? { id: tagEntries[0][0], mins: tagEntries[0][1] } : null;

  return {
    weekStart: start,
    weekEnd: end,
    isCurrent: start === weekStartKey(today),
    days,
    totalMins,
    activeDays,
    sessions: sessionCount,
    bestDay,
    prevMins,
    deltaPct,
    goalMins: goal,
    goalPct,
    goalMet: totalMins >= goal,
    dailyGoalDays,
    streak,
    topTag
  };
}

// Geçen haftanın özeti otomatik gösterilmeli mi? Yeni haftanın ilk açılışında (Pazartesi'den itibaren) bir kez.
// seen: son gösterilen haftanın Pazartesi'si. Dönüş: gösterilecek haftanın Pazartesi'si ya da null.
export function recapDue({ history = {}, today, seen = '', minMins = MIN_RECAP_MINS }) {
  const start = lastWeekStart(today);
  if (seen && seen >= start) return null;
  const total = weekDays(start).reduce((a, k) => a + mins0(history[k]), 0);
  return total >= minMins ? start : null;
}

export function cleanSeen(v) {
  return typeof v === 'string' && isDayKey(v) ? v : '';
}

// "14 sa 20 dk": dile göre birimler
export function durationText(mins, lang) {
  const m = mins0(mins);
  const h = Math.floor(m / 60);
  const r = m % 60;
  const hu = tx(lang, 'sa', 'h', 'Std.', 'st', '小时', 'ч');
  const mu = tx(lang, 'dk', 'min', 'Min.', 'xul', '分钟', 'мин');
  const sp = lang === 'zh' ? '' : ' ';
  if (h === 0) return `${r}${sp}${mu}`;
  if (r === 0) return `${h}${sp}${hu}`;
  return `${h}${sp}${hu}${sp ? ' ' : ''}${r}${sp}${mu}`;
}

const dateOf = (key) => new Date(`${key}T12:00:00`);
// Tarih biçimi uygulamanın ortak formatDate'i ile (Kürtçe ay/gün adları dahil)
const fmt = (key, lang, opts) => {
  try {
    return formatDate(dateOf(key), lang, opts);
  } catch (e) {
    return key;
  }
};

// Ay adı gün sayısından ÖNCE yazılan diller ("November 23–29"); diğerlerinde gün önce gelir
const EN_ORDER_LANGS = new Set(['en']);

// "23–29 Kasım" / "30 Kas – 6 Ara"; İngilizce "November 23–29"; Çince "11月23日–29日"
export function rangeText(start, end, lang) {
  const a = dateOf(start);
  const b = dateOf(end);
  const same = a.getMonth() === b.getMonth();
  if (lang === 'zh') {
    return same ? `${a.getMonth() + 1}月${a.getDate()}日–${b.getDate()}日` : `${a.getMonth() + 1}月${a.getDate()}日–${b.getMonth() + 1}月${b.getDate()}日`;
  }
  if (EN_ORDER_LANGS.has(lang)) {
    const m = (k, style) => fmt(k, 'en', { month: style });
    return same ? `${m(start, 'long')} ${a.getDate()}–${b.getDate()}` : `${m(start, 'short')} ${a.getDate()} – ${m(end, 'short')} ${b.getDate()}`;
  }
  if (same) return `${a.getDate()}${lang === 'de' ? '.' : ''}–${fmt(end, lang, { day: 'numeric', month: 'long' })}`;
  return `${fmt(start, lang, { day: 'numeric', month: 'short' })} – ${fmt(end, lang, { day: 'numeric', month: 'short' })}`;
}

export const weekdayShort = (key, lang) => fmt(key, lang, { weekday: 'short' });
export const weekdayNarrow = (key, lang) => (lang === 'ku' ? ([...fmt(key, lang, { weekday: 'short' })][0] || '').toLocaleUpperCase('tr') : fmt(key, lang, { weekday: lang === 'zh' ? 'short' : 'narrow' }));

// Kartın tüm metinleri (çizimden bağımsız, test edilebilir). t: o dilin çeviri sözlüğü.
export function cardModel(recap, t, lang, { tagLabel } = {}) {
  const last = !recap.isCurrent;
  const max = Math.max(1, ...recap.days.map((d) => d.mins));
  // Silinmiş özel etiketin adı bilinmez: etiket kutusu yerine hedef kutusu gösterilir
  const topTagName = recap.topTag && tagLabel ? String(tagLabel(recap.topTag.id) || '') : '';
  const stats = [
    { id: 'active', label: t.recapActiveDays, value: `${recap.activeDays}/7` },
    {
      id: 'best',
      label: t.recapBestDay,
      value: recap.bestDay ? `${durationText(recap.bestDay.mins, lang)} · ${weekdayShort(recap.bestDay.key, lang)}` : '–'
    },
    { id: 'streak', label: t.recapStreak, value: String(recap.streak) },
    topTagName
      ? { id: 'tag', label: t.recapTopTag, value: topTagName }
      : { id: 'goal', label: t.recapGoal, value: `${recap.goalPct}%` }
  ];
  let delta = null;
  if (recap.deltaPct !== null && recap.prevMins > 0) {
    const sign = recap.deltaPct > 0 ? '+' : recap.deltaPct < 0 ? '−' : '';
    delta = { up: recap.deltaPct >= 0, text: t.recapDelta.replace('{pct}', `${sign}${Math.abs(recap.deltaPct)}%`) };
  }
  return {
    brand: 'CORE',
    kind: last ? t.recapKindLast : t.recapKindThis,
    range: rangeText(recap.weekStart, recap.weekEnd, lang),
    headline: durationText(recap.totalMins, lang),
    sub: last ? t.recapSubLast : t.recapSubThis,
    bars: recap.days.map((d) => ({ label: weekdayNarrow(d.key, lang), mins: d.mins, h: d.mins / max, best: Boolean(recap.bestDay) && d.key === recap.bestDay.key })),
    stats,
    delta,
    goalMet: recap.goalMet,
    goalLabel: recap.goalMet ? t.recapGoalMet : '',
    foot: 'corefocus.com.tr',
    locale: localeOf(lang),
    shareText: t.recapShareText.replace('{time}', durationText(recap.totalMins, lang)),
    fileName: `core-week-${recap.weekStart}.png`
  };
}
