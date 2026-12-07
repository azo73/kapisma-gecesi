// Paylaşılabilir kilometre taşı kartları (seri, seviye, toplam odak saati). Saf mantık, birim testli.
//
// Kilometre taşları ilk kez aşıldığında bir kez haber verilir ("ann"); kart açılınca "görüldü" ("seen") olur ve "YENİ" işareti kalkar.
// Kayıt yoksa (ilk açılış, yeni cihaz) mevcut değerler SESSİZCE kaydedilir: eski başarılar için bildirim yağmaz.
import { durationText } from './recap.js';
import { levelFromXp } from './wallet.js';
import { formatNumber, localeOf } from '../i18n/lang.js';
import { fmt } from './utils.js';

export const SHARE_KEY = 'core_share_v1';
export const STREAK_STEPS = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365, 500, 730, 1000];
export const HOUR_STEPS = [1, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
export const KINDS = ['streak', 'hours', 'level'];

const int = (v, max = 1e7) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0;
};

// Değerin altında kalan en büyük basamak (yoksa 0)
export const highestStep = (steps, value) => {
  const v = Number(value);
  let best = 0;
  for (const s of steps) if (Number.isFinite(v) && v >= s) best = s;
  return best;
};

// Geçerli basamaklar: seri ve saat tabloya göre, seviye 2'den itibaren seviyenin kendisi
export function currentSteps({ streak = 0, totalMins = 0, xp = 0 } = {}) {
  const level = levelFromXp(xp);
  return { streak: highestStep(STREAK_STEPS, streak), hours: highestStep(HOUR_STEPS, Math.floor(int(totalMins, 1e9) / 60)), level: level >= 2 ? level : 0 };
}

const cleanSteps = (o) => ({ streak: int(o && o.streak, 100000), hours: int(o && o.hours, 1e6), level: int(o && o.level, 100000) });

// Depodaki kayıt: { init, seen:{streak,hours,level}, ann:{…} }
export const cleanShare = (raw) => {
  if (!raw || typeof raw !== 'object' || raw.init !== true) return { init: false, seen: cleanSteps(), ann: cleanSteps() };
  return { init: true, seen: cleanSteps(raw.seen), ann: cleanSteps(raw.ann) };
};

const store = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (err) {
    return null;
  }
};

export const loadShare = (local = store()) => {
  try {
    return cleanShare(JSON.parse(local.getItem(SHARE_KEY) || 'null'));
  } catch (err) {
    return cleanShare(null);
  }
};

export const saveShare = (share, local = store()) => {
  try {
    if (local) local.setItem(SHARE_KEY, JSON.stringify(cleanShare(share)));
  } catch (err) {}
};

// İlk kayıt: mevcut basamaklar hem "haber verildi" hem "görüldü" sayılır
export const seedShare = (steps) => ({ init: true, seen: cleanSteps(steps), ann: cleanSteps(steps) });

// Haber verilmemiş yeni basamaklar → { streak, hours, level } (0 = yok)
export const unannounced = (steps, share) => ({
  streak: steps.streak > share.ann.streak ? steps.streak : 0,
  hours: steps.hours > share.ann.hours ? steps.hours : 0,
  level: steps.level > share.ann.level ? steps.level : 0
});

// Kart açılınca görülmemiş (YENİ işaretli) basamaklar
export const unseen = (steps, share) => ({
  streak: steps.streak > share.seen.streak ? steps.streak : 0,
  hours: steps.hours > share.seen.hours ? steps.hours : 0,
  level: steps.level > share.seen.level ? steps.level : 0
});

export const markAnnounced = (share, steps) => ({
  ...share,
  ann: { streak: Math.max(share.ann.streak, steps.streak), hours: Math.max(share.ann.hours, steps.hours), level: Math.max(share.ann.level, steps.level) }
});

export const markSeen = (share, kind, value) => {
  const next = { ...share, seen: { ...share.seen }, ann: { ...share.ann } };
  if (KINDS.includes(kind)) {
    const v = int(value, 1e7);
    next.seen[kind] = Math.max(next.seen[kind], v);
    next.ann[kind] = Math.max(next.ann[kind], v);
  }
  return next;
};

// Haber metni için en önemli yeni basamak: seri → saat → seviye. Dönüş: { kind, value } | null
export function pickNews(news) {
  for (const kind of KINDS) if (news[kind] > 0) return { kind, value: news[kind] };
  return null;
}

// "7 günlük seri" / "Seviye 5" / "100 saat odak"
export function whatText(kind, value, t) {
  const key = kind === 'streak' ? 'shareWhatStreak' : kind === 'hours' ? 'shareWhatHours' : 'shareWhatLevel';
  return fmt(t[key], { n: value });
}

// Kart modeli (canvas çizimi drawMilestone'da). d: { streak, best, weekMins, totalMins, xp, league, sessions, activeDays, longest, today }
export function milestoneModel(kind, d, t, lang) {
  const total = durationText(int(d.totalMins, 1e9), lang);
  const level = levelFromXp(d.xp);
  const hours = Math.floor(int(d.totalMins, 1e9) / 60);
  const base = { layout: 'milestone', brand: 'CORE', foot: 'corefocus.com.tr', locale: localeOf(lang) };
  const sessions = int(d.sessions, 1e7);
  const daysStat = { id: 'days', label: t.shareStatDays, value: String(int(d.activeDays, 1e6)) };
  if (kind === 'streak') {
    const best = Math.max(int(d.best, 100000), int(d.streak, 100000));
    return {
      ...base,
      icon: '🔥',
      kind: t.shareKindStreak,
      big: String(int(d.streak, 100000)),
      unit: t.shareUnitStreak,
      headline: `${int(d.streak, 100000)} ${t.shareUnitStreak}`,
      sub: fmt(t.shareSubStreak, { best }),
      stats: [
        { id: 'best', label: t.shareStatBest, value: String(best) },
        { id: 'week', label: t.shareStatWeek, value: durationText(int(d.weekMins, 1e9), lang) },
        { id: 'total', label: t.shareStatTotal, value: total },
        { id: 'days', label: t.shareStatDays, value: String(int(d.activeDays, 1e6)) }
      ],
      shareText: fmt(t.shareTextStreak, { n: int(d.streak, 100000) }),
      fileName: `core-streak-${d.today}.png`
    };
  }
  if (kind === 'level') {
    return {
      ...base,
      icon: '⭐',
      kind: t.shareKindLevel,
      big: String(level),
      unit: t.shareUnitLevel,
      headline: `${level} ${t.shareUnitLevel}`,
      sub: fmt(t.shareSubLevel, { league: d.league || '', xp: formatNumber(int(d.xp, 1e9), lang) }),
      stats: [
        { id: 'xp', label: t.shareStatXp, value: formatNumber(int(d.xp, 1e9), lang) },
        { id: 'total', label: t.shareStatTotal, value: total },
        sessions > 0 ? { id: 'sessions', label: t.shareStatSessions, value: formatNumber(sessions, lang) } : daysStat,
        { id: 'streak', label: t.shareStatStreak, value: String(int(d.streak, 100000)) }
      ],
      shareText: fmt(t.shareTextLevel, { n: level }),
      fileName: `core-level-${d.today}.png`
    };
  }
  return {
    ...base,
    icon: '⏱️',
    kind: t.shareKindHours,
    big: formatNumber(hours, lang),
    unit: t.shareUnitHours,
    headline: `${formatNumber(hours, lang)} ${t.shareUnitHours}`,
    sub: fmt(t.shareSubHours, { total }),
    stats: [
      sessions > 0 ? { id: 'sessions', label: t.shareStatSessions, value: formatNumber(sessions, lang) } : { id: 'week', label: t.shareStatWeek, value: durationText(int(d.weekMins, 1e9), lang) },
      daysStat,
      int(d.longest, 1440) > 0
        ? { id: 'longest', label: t.shareStatLongest, value: durationText(int(d.longest, 1440), lang) }
        : { id: 'best', label: t.shareStatBest, value: String(Math.max(int(d.best, 100000), int(d.streak, 100000))) },
      { id: 'streak', label: t.shareStatStreak, value: String(int(d.streak, 100000)) }
    ],
    shareText: fmt(t.shareTextHours, { n: formatNumber(hours, lang) }),
    fileName: `core-hours-${d.today}.png`
  };
}
