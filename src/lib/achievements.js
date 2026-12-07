// Başarımlar ve unvanlar: saf fonksiyonlar (React'ten bağımsız, Node'da test edilebilir).
// Bir başarım `metric` (istatistik anahtarı) ve `target` ile tanımlanır; istatistik hedefi geçince açılır.
// Açılınca `reward` kadar XP verilir; `title` varsa unvan, `aura` varsa o aura açılır.
import { AURAS_DATA, isPurchasable } from '../data/auras.js';
import { levelFromXp } from './wallet.js';
import { achText } from '../i18n/dataNames.js';

const A = (id, icon, rarity, reward, metric, target, name, desc, extra = {}) => ({ id, icon, rarity, reward, metric, target, name, desc, ...extra });

export const ACHIEVEMENTS = [
  // --- Seans sayısı
  A('first_session', '🌱', 'common', 10, 'sessions', 1, ['İlk Odak', 'First Focus'], ['İlk odak seansını tamamla.', 'Complete your first focus session.']),
  A('sessions_3', '✨', 'common', 15, 'sessions', 3, ['Isınma', 'Warm-up'], ['3 odak seansı tamamla.', 'Complete 3 focus sessions.']),
  A('sessions_10', '🎯', 'common', 30, 'sessions', 10, ['Düzenli', 'Regular'], ['10 odak seansı tamamla.', 'Complete 10 focus sessions.'], { title: ['Düzenli', 'Regular'] }),
  A('sessions_50', '🏅', 'rare', 80, 'sessions', 50, ['Odak Ustası', 'Focus Adept'], ['50 odak seansı tamamla.', 'Complete 50 focus sessions.'], { title: ['Usta', 'Adept'] }),
  A('sessions_100', '💯', 'epic', 150, 'sessions', 100, ['Yüz Seans', 'Hundred Sessions'], ['100 odak seansı tamamla.', 'Complete 100 focus sessions.'], { title: ['Yüzbaşı', 'Centurion'], aura: 'eclipse' }),
  // --- Toplam süre
  A('hour_1', '⏱️', 'common', 15, 'totalMins', 60, ['İlk Saat', 'First Hour'], ['Toplam 1 saat odaklan.', 'Focus for 1 hour in total.']),
  A('hours_10', '🏆', 'rare', 60, 'totalMins', 600, ['On Saat', 'Ten Hours'], ['Toplam 10 saat odaklan.', 'Focus for 10 hours in total.'], { title: ['Azimli', 'Determined'] }),
  A('hours_50', '📚', 'epic', 150, 'totalMins', 3000, ['Elli Saat', 'Fifty Hours'], ['Toplam 50 saat odaklan.', 'Focus for 50 hours in total.'], { title: ['Bilge', 'Sage'] }),
  A('hours_100', '👑', 'legendary', 300, 'totalMins', 6000, ['Yüz Saat', 'Hundred Hours'], ['Toplam 100 saat odaklan.', 'Focus for 100 hours in total.'], { title: ['Efsane', 'Legend'] }),
  // --- En uzun seans
  A('long_45', '🌊', 'common', 20, 'longest', 45, ['Derin Dalış', 'Deep Dive'], ['Tek seansta 45 dakika odaklan.', 'Focus for 45 minutes in one session.']),
  A('long_90', '🏃', 'rare', 50, 'longest', 90, ['Maraton', 'Marathon'], ['Tek seansta 90 dakika odaklan.', 'Focus for 90 minutes in one session.'], { title: ['Maratoncu', 'Marathoner'] }),
  A('long_180', '🚀', 'epic', 120, 'longest', 180, ['Ultra Maraton', 'Ultra Marathon'], ['Tek seansta 180 dakika odaklan.', 'Focus for 180 minutes in one session.'], { title: ['Dayanıklı', 'Unbreakable'] }),
  // --- Seri (en iyi seri)
  A('streak_3', '🔥', 'common', 20, 'bestStreak', 3, ['Isınma Serisi', 'Warm Streak'], ['3 gün üst üste odaklan.', 'Focus 3 days in a row.']),
  A('streak_7', '⚡', 'rare', 50, 'bestStreak', 7, ['Haftalık Seri', 'Week Streak'], ['7 gün üst üste odaklan.', 'Focus 7 days in a row.'], { title: ['Kıvılcım', 'Spark'], aura: 'ember' }),
  A('streak_14', '🌋', 'epic', 100, 'bestStreak', 14, ['İki Hafta', 'Two Weeks'], ['14 gün üst üste odaklan.', 'Focus 14 days in a row.'], { title: ['Ateş Yürüyücüsü', 'Firewalker'] }),
  A('streak_30', '☀️', 'legendary', 250, 'bestStreak', 30, ['Bir Ay', 'Full Month'], ['30 gün üst üste odaklan.', 'Focus 30 days in a row.'], { title: ['Demir İrade', 'Iron Will'], aura: 'solstice' }),
  // --- Günün saati
  A('early_bird', '🌅', 'common', 20, 'early', 1, ['Erken Kuş', 'Early Bird'], ['Sabah 04:00–08:00 arasında bir seansı tamamla.', 'Finish a session between 4 and 8 AM.'], { title: ['Erken Kuş', 'Early Bird'] }),
  A('night_owl', '🦉', 'rare', 25, 'late', 1, ['Gece Kuşu', 'Night Owl'], ['Gece 23:00–04:00 arasında bir seansı tamamla.', 'Finish a session between 11 PM and 4 AM.'], { title: ['Gece Kuşu', 'Night Owl'], aura: 'midnight' }),
  // --- Seviye
  A('level_5', '⭐', 'common', 25, 'level', 5, ['Seviye 5', 'Level 5'], ['Seviye 5\'e ulaş.', 'Reach level 5.']),
  A('level_10', '🌟', 'rare', 60, 'level', 10, ['Seviye 10', 'Level 10'], ['Seviye 10\'a ulaş.', 'Reach level 10.']),
  A('level_25', '💫', 'epic', 150, 'level', 25, ['Seviye 25', 'Level 25'], ['Seviye 25\'e ulaş.', 'Reach level 25.']),
  // --- Ödül ve alışkanlık
  A('first_aura', '🎨', 'common', 20, 'auraBought', 1, ['İlk Aura', 'First Aura'], ['Mağazadan bir aura satın al.', 'Buy an aura from the store.']),
  A('collector', '🖼️', 'rare', 80, 'auraBought', 3, ['Koleksiyoncu', 'Collector'], ['Mağazadan 3 aura satın al.', 'Buy 3 auras from the store.'], { title: ['Koleksiyoncu', 'Collector'] }),
  A('quest_10', '📋', 'common', 30, 'quests', 10, ['Görev Avcısı', 'Quest Hunter'], ['10 görev ödülü al.', 'Claim 10 quest rewards.']),
  A('weekly_goal', '🎖️', 'common', 25, 'weeklyGoals', 1, ['Haftalık Hedef', 'Weekly Goal'], ['Bir haftalık hedefi tamamlayıp ödülünü al.', 'Reach a weekly goal and claim its reward.']),
  A('exam_set', '📅', 'common', 10, 'examSet', 1, ['Hedef Tarih', 'Target Date'], ['Sınav geri sayımı ekle.', 'Add an exam countdown.']),
  A('all_tags', '🧩', 'rare', 40, 'tagsUsed', 5, ['Çok Yönlü', 'All-Rounder'], ['Beş odak etiketinin hepsinde çalış.', 'Focus with all five tags.'], { title: ['Çok Yönlü', 'All-Rounder'] }),
  // --- Haftalık lig (geçen haftanın sonucu açılışta hesaplanır; en az 3 katılımcı ve 60 dk gerekir)
  A('league_podium', '🥈', 'rare', 100, 'podiums', 1, ['Podyum', 'Podium'], ['Haftalık ligi ilk 3 içinde bitir.', 'Finish a weekly league in the top 3.']),
  A('league_win', '🥇', 'epic', 250, 'wins', 1, ['Hafta Birincisi', 'Weekly Champion'], ['Haftalık ligi 1. sırada bitir.', 'Finish a weekly league in first place.'], { title: ['Hafta Birincisi', 'Weekly Champion'] }),
  A('league_win_5', '💎', 'legendary', 1000, 'wins', 5, ['Lig Efsanesi', 'League Legend'], ['Haftalık ligi 5 kez kazan.', 'Win a weekly league 5 times.'], { title: ['Lig Efsanesi', 'League Legend'] })
];

export const ACHIEVEMENT_MAP = Object.fromEntries(ACHIEVEMENTS.map((a) => [a.id, a]));
export const achName = (a, lang) => achText(a.id, 'name', a.name, lang);
export const achDesc = (a, lang) => achText(a.id, 'desc', a.desc, lang);
export const achievementName = (id, lang) => (ACHIEVEMENT_MAP[id] ? achName(ACHIEVEMENT_MAP[id], lang) : '');

// ---------------------------------------------------------------- istatistikler

const num = (v) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// wins/podiums: haftalık ligde 1. / ilk 3 bitirme sayısı; wk: sonucu en son hesaplanan hafta numarası (aynı hafta iki kez sayılmasın)
export const EMPTY_LIFETIME = { sessions: 0, longest: 0, early: 0, late: 0, wins: 0, podiums: 0, wk: 0 };

export const cleanLifetime = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { ...EMPTY_LIFETIME };
  return { sessions: num(v.sessions), longest: Math.min(num(v.longest), 1440), early: num(v.early), late: num(v.late), wins: Math.min(num(v.wins), 10000), podiums: Math.min(num(v.podiums), 10000), wk: Math.min(num(v.wk), 100000) };
};

// Bulut ve yerel sayaçlar birleşirken her sayacın büyüğü alınır
export const mergeLifetime = (a, b) => {
  const x = cleanLifetime(a);
  const y = cleanLifetime(b);
  return {
    sessions: Math.max(x.sessions, y.sessions),
    longest: Math.max(x.longest, y.longest),
    early: Math.max(x.early, y.early),
    late: Math.max(x.late, y.late),
    wins: Math.max(x.wins, y.wins),
    podiums: Math.max(x.podiums, y.podiums),
    wk: Math.max(x.wk, y.wk)
  };
};

// Seans saati: 04:00–07:59 sabah, 23:00–03:59 gece
export const hourBucket = (hour) => {
  if (hour >= 4 && hour < 8) return 'early';
  if (hour >= 23 || hour < 4) return 'late';
  return '';
};

// Bir seans bitince sayaçları günceller (saf)
export const recordSession = (lifetime, mins, hour) => {
  const l = cleanLifetime(lifetime);
  const bucket = hourBucket(hour);
  return {
    ...l,
    sessions: l.sessions + 1,
    longest: Math.max(l.longest, Math.min(num(mins), 1440)),
    early: l.early + (bucket === 'early' ? 1 : 0),
    late: l.late + (bucket === 'late' ? 1 : 0)
  };
};

// Alınan görev kayıtlarından: haftalık hedef anahtarları "_goal" ile biter
export const countClaims = (claimed) => {
  let quests = 0;
  let weeklyGoals = 0;
  Object.entries(claimed && typeof claimed === 'object' ? claimed : {}).forEach(([k, v]) => {
    if (!v) return;
    if (k.endsWith('_goal')) weeklyGoals += 1;
    else quests += 1;
  });
  return { quests, weeklyGoals };
};

export const buildStats = ({ focusHistory = {}, sessionsTotal = 0, lifetime, bestStreak = 0, streak = 0, xp = 0, ownedAuras = [], claimedQuests = {}, exam = null, tagHistory = {}, tagIds = [] }) => {
  const l = cleanLifetime(lifetime);
  const claims = countClaims(claimedQuests);
  const purchasable = new Set(AURAS_DATA.filter(isPurchasable).map((a) => a.id));
  return {
    sessions: Math.max(l.sessions, num(sessionsTotal)),
    totalMins: Object.values(focusHistory || {}).reduce((s, v) => s + num(v), 0),
    longest: l.longest,
    bestStreak: Math.max(num(bestStreak), num(streak)),
    early: l.early,
    late: l.late,
    wins: l.wins,
    podiums: l.podiums,
    level: levelFromXp(xp),
    auraBought: (Array.isArray(ownedAuras) ? ownedAuras : []).filter((id) => purchasable.has(id)).length,
    quests: claims.quests,
    weeklyGoals: claims.weeklyGoals,
    examSet: exam ? 1 : 0,
    tagsUsed: tagIds.filter((id) => num((tagHistory || {})[id]) > 0).length
  };
};

// ---------------------------------------------------------------- değerlendirme

export const isDone = (a, stats) => num(stats[a.metric]) >= a.target;
export const progressOf = (a, stats) => ({ value: Math.min(a.target, num(stats[a.metric])), target: a.target });

export const cleanUnlocked = (v) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out = {};
  Object.entries(v).forEach(([k, d]) => {
    if (ACHIEVEMENT_MAP[k] && typeof d === 'string' && d.length <= 10) out[k] = d;
  });
  return out;
};

// Bulut + yerel birleşimi (aynı başarımda daha eski tarih korunur)
export const mergeUnlocked = (a, b) => {
  const x = cleanUnlocked(a);
  const y = cleanUnlocked(b);
  const out = { ...x };
  Object.entries(y).forEach(([k, d]) => {
    out[k] = out[k] && out[k] < d ? out[k] : d;
  });
  return out;
};

// Yeni açılan başarımlar (henüz `unlocked` içinde olmayıp koşulu sağlayanlar)
export const newlyUnlocked = (stats, unlocked) => ACHIEVEMENTS.filter((a) => !unlocked[a.id] && isDone(a, stats));

// En yakın bitirilecek kilitli başarımlar (oran büyükten küçüğe)
export const nextUp = (stats, unlocked, n = 3) =>
  ACHIEVEMENTS.filter((a) => !unlocked[a.id])
    .map((a) => ({ a, ratio: Math.min(1, num(stats[a.metric]) / a.target) }))
    .sort((p, q) => q.ratio - p.ratio || p.a.target - q.a.target)
    .slice(0, n)
    .map((x) => x.a);

// ---------------------------------------------------------------- unvanlar

export const titleLabel = (id, lang) => {
  const a = ACHIEVEMENT_MAP[id];
  return a && a.title ? achText(a.id, 'title', a.title, lang) : '';
};

export const unlockedTitles = (unlocked) => ACHIEVEMENTS.filter((a) => a.title && unlocked[a.id]).map((a) => a.id);

// Geçersiz ya da henüz açılmamış unvan boş sayılır (liderlikte yalnızca bilinen kimlikler gösterilir)
export const cleanTitle = (id, unlocked) => (typeof id === 'string' && ACHIEVEMENT_MAP[id]?.title && (!unlocked || unlocked[id]) ? id : '');

// Başarımla açılan aura kimlikleri
export const aurasFor = (unlocked) => ACHIEVEMENTS.filter((a) => a.aura && unlocked[a.id]).map((a) => a.aura);
