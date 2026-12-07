// Verileri dışa aktarma (JSON yedek, CSV) ve yedekten geri yükleme. Saf mantık (DOM'a yalnızca son iki yardımcıda dokunur), birim testli.
//
// Geri yükleme HER ZAMAN BİRLEŞTİRİR, hiçbir şeyi silmez veya azaltmaz: gün başına dakika, etiket toplamları, sayaçlar → büyük olan;
// başarımlar, auralar, koleksiyon kayıtları → birleşim. Böylece eski bir yedek yanlışlıkla yüklense bile mevcut ilerleme geri gitmez.
// Yedek dosyası dışarıdan geldiği için her alan tek tek doğrulanır; bilinmeyen alanlar yok sayılır.
// Liderlik XP'si bu yedekte YOK: giriş yapılmış hesapta XP bulutta durur (misafir XP'si yedekte vardır).
import { isDayKey } from './habits.js';
import { cleanHours, cleanExam, cleanGoal, cleanFreezes, cleanMilestone, pruneFrozen, DAILY_GOAL_OPTIONS, WEEKLY_GOAL_OPTIONS } from './habits.js';
import { dayKey } from './utils.js';
import { cleanLifetime, mergeLifetime, cleanUnlocked, mergeUnlocked, cleanTitle } from './achievements.js';
import { cleanCustomTags, cleanTagSeq, isCustomTagId } from './tags.js';
import { cleanXp, cleanSpent } from './wallet.js';
import { AURAS_DATA } from '../data/auras.js';
import { STORAGE_KEY } from './constants.js';

export const BACKUP_APP = 'core';
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024; // 2 MB: gerçek bir yedek bunun çok altındadır
export const COLLECTION_KEY = 'core_collection_v1';
export const MAX_COLLECTION = 500;
export const MAX_DAY_MINS = 1440;
const NOTICE = 'core_imported_v1';

const BUILTIN_TAGS = ['study', 'lang', 'code', 'read', 'general'];
const AURA_IDS = new Set(AURAS_DATA.map((a) => a.id));
const isTagId = (id) => typeof id === 'string' && (BUILTIN_TAGS.includes(id) || isCustomTagId(id));
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v, max) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0;
};

// ------------------------------------------------------------------ alan temizleyicileri

export const cleanHistory = (raw) => {
  const out = {};
  Object.entries(obj(raw)).forEach(([k, v]) => {
    if (!isDayKey(k)) return;
    const m = int(v, MAX_DAY_MINS);
    if (m > 0) out[k] = m;
  });
  return out;
};

export const cleanDayCounts = (raw) => {
  const out = {};
  Object.entries(obj(raw)).forEach(([k, v]) => {
    if (!isDayKey(k)) return;
    const n = int(v, 999);
    if (n > 0) out[k] = n;
  });
  return out;
};

export const cleanTagHistory = (raw) => {
  const out = {};
  Object.entries(obj(raw)).forEach(([k, v]) => {
    if (!isTagId(k)) return;
    const m = int(v, 100000000);
    if (m > 0) out[k] = m;
  });
  return out;
};

// Korunmuş günler: yalnızca geçerli gün anahtarı ve true değeri; budama (400 gün) birleştirirken bugüne göre yapılır
export const cleanFrozenDays = (raw) => {
  const out = {};
  Object.entries(obj(raw)).forEach(([k, v]) => {
    if (isDayKey(k) && v) out[k] = true;
  });
  return out;
};

export const cleanAuras = (raw) => {
  const out = [];
  if (Array.isArray(raw)) {
    raw.forEach((id) => {
      if (typeof id === 'string' && AURA_IDS.has(id) && !out.includes(id)) out.push(id);
    });
  }
  return out;
};

export const cleanCollectionItems = (raw) => {
  const out = [];
  const seen = new Set();
  if (!Array.isArray(raw)) return out;
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const id = typeof r.id === 'string' && /^[a-z0-9]{1,24}$/i.test(r.id) ? r.id : '';
    const ts = Math.floor(Number(r.ts));
    if (!id || seen.has(id) || !Number.isFinite(ts) || ts <= 0 || ts > 4102444800000) continue;
    if (!isDayKey(r.dateKey)) continue;
    const mins = Math.min(MAX_DAY_MINS, Math.max(0, Math.floor(Number(r.mins)) || 0));
    const item = {
      id,
      ts,
      dateKey: r.dateKey,
      mins,
      wilted: !!r.wilted,
      progress: Math.max(0, Math.min(1, Number.isFinite(Number(r.progress)) ? Number(r.progress) : 1)),
      theme: r.theme === 'galaksi' ? 'galaksi' : 'orman'
    };
    if (typeof r.tag === 'string' && r.tag && r.tag.length <= 24) item.tag = r.tag;
    seen.add(id);
    out.push(item);
  }
  return out.sort((a, b) => b.ts - a.ts).slice(0, MAX_COLLECTION);
};

// ------------------------------------------------------------------ dışa aktarma

// Yerel durumdan (loadSaved çıktısı) yalnızca kalıcı ilerleme alanlarını alır; ayarlar/oda/oturum anahtarları dışarıda kalır
export function buildBackup({ state = {}, collection = { items: [] }, now = Date.now() } = {}) {
  const s = obj(state);
  const customTags = cleanCustomTags(s.customTags);
  const exam = cleanExam(s.exam);
  return {
    app: BACKUP_APP,
    v: BACKUP_VERSION,
    exportedAt: new Date(now).toISOString(),
    state: {
      lang: typeof s.lang === 'string' ? s.lang.slice(0, 5) : '',
      focusHistory: cleanHistory(s.focusHistory),
      todaySessions: cleanDayCounts(s.todaySessions),
      tagHistory: cleanTagHistory(s.tagHistory),
      customTags,
      customTagSeq: cleanTagSeq(s.customTagSeq, customTags),
      unlockedAuras: cleanAuras(s.unlockedAuras),
      equippedAura: typeof s.equippedAura === 'string' && AURA_IDS.has(s.equippedAura) ? s.equippedAura : '',
      guestXp: cleanXp(s.guestXp),
      guestSpent: cleanSpent(s.guestSpent),
      streakFreezes: cleanFreezes(s.streakFreezes),
      frozenDays: cleanFrozenDays(s.frozenDays),
      freezeMilestone: cleanMilestone(s.freezeMilestone),
      dailyGoal: cleanGoal(s.dailyGoal, DAILY_GOAL_OPTIONS, 0),
      weeklyGoal: cleanGoal(s.weeklyGoal, WEEKLY_GOAL_OPTIONS, 0),
      ...(exam ? { exam } : {}),
      unlockedAchievements: cleanUnlocked(s.unlockedAchievements),
      activeTitle: typeof s.activeTitle === 'string' ? s.activeTitle.slice(0, 40) : '',
      lifetime: cleanLifetime(s.lifetime),
      bestStreak: int(s.bestStreak, 3660)
    },
    collection: cleanCollectionItems(obj(collection).items)
  };
}

export const backupFileName = (now = Date.now()) => `core-yedek-${new Date(now).toISOString().slice(0, 10)}.json`;
export const csvFileName = (now = Date.now()) => `core-odak-${new Date(now).toISOString().slice(0, 10)}.csv`;

// Ondalık virgül kullanan bölgelerde (Excel liste ayırıcısı ';') CSV ';' ile ayrılır, aksi halde ','
const SEMICOLON_LANGS = new Set(['tr', 'de', 'ru', 'ku']);
export const csvSeparator = (lang) => (SEMICOLON_LANGS.has(lang) ? ';' : ',');

// Günlük odak dakikaları: tarih,dakika (en eski → en yeni). Yalnızca tarih ve tam sayı içerir → formül enjeksiyonu riski yok.
export function buildCsv(history, lang = 'en') {
  const sep = csvSeparator(lang);
  const rows = Object.entries(cleanHistory(history)).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return ['date' + sep + 'minutes', ...rows.map(([d, m]) => d + sep + m)].join('\r\n') + '\r\n';
}

// ------------------------------------------------------------------ içe aktarma

// Dosya metnini doğrular. Dönüş: { ok:true, backup } | { ok:false, reason:'big'|'bad'|'newer' }
export function parseBackup(text) {
  if (typeof text !== 'string' || !text.trim()) return { ok: false, reason: 'bad' };
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, reason: 'big' };
  let raw;
  try {
    raw = JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (err) {
    return { ok: false, reason: 'bad' };
  }
  if (!raw || typeof raw !== 'object' || raw.app !== BACKUP_APP || !Number.isInteger(raw.v) || raw.v < 1) return { ok: false, reason: 'bad' };
  if (raw.v > BACKUP_VERSION) return { ok: false, reason: 'newer' };
  const st = obj(raw.state);
  const customTags = cleanCustomTags(st.customTags);
  const exam = cleanExam(st.exam);
  return {
    ok: true,
    backup: {
      app: BACKUP_APP,
      v: BACKUP_VERSION,
      exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt.slice(0, 30) : '',
      state: {
        focusHistory: cleanHistory(st.focusHistory),
        todaySessions: cleanDayCounts(st.todaySessions),
        tagHistory: cleanTagHistory(st.tagHistory),
        customTags,
        customTagSeq: cleanTagSeq(st.customTagSeq, customTags),
        unlockedAuras: cleanAuras(st.unlockedAuras),
        equippedAura: typeof st.equippedAura === 'string' && AURA_IDS.has(st.equippedAura) ? st.equippedAura : '',
        guestXp: cleanXp(st.guestXp),
        guestSpent: cleanSpent(st.guestSpent),
        streakFreezes: cleanFreezes(st.streakFreezes),
        frozenDays: cleanFrozenDays(st.frozenDays),
        freezeMilestone: cleanMilestone(st.freezeMilestone),
        dailyGoal: cleanGoal(st.dailyGoal, DAILY_GOAL_OPTIONS, 0),
        weeklyGoal: cleanGoal(st.weeklyGoal, WEEKLY_GOAL_OPTIONS, 0),
        exam,
        unlockedAchievements: cleanUnlocked(st.unlockedAchievements),
        activeTitle: typeof st.activeTitle === 'string' ? st.activeTitle.slice(0, 40) : '',
        lifetime: cleanLifetime(st.lifetime),
        bestStreak: int(st.bestStreak, 3660)
      },
      collection: cleanCollectionItems(raw.collection)
    }
  };
}

const maxMap = (a, b) => {
  const out = { ...a };
  Object.entries(b).forEach(([k, v]) => {
    if (!(out[k] >= v)) out[k] = v;
  });
  return out;
};

// Yerel durum ile yedeği birleştirir (saf). `local`: { state: loadSaved(), collection: { items, theme } }.
// Dönüş: { state, collection, report:{ days, mins, sessions, achievements, auras } } — rapor "ne eklendi" sayılarıdır.
export function mergeBackup(local, backup, { today = dayKey() } = {}) {
  const ls = obj(local && local.state);
  const bs = obj(backup && backup.state);
  const lcol = obj(local && local.collection);

  const history = cleanHistory(ls.focusHistory);
  const mergedHistory = maxMap(history, cleanHistory(bs.focusHistory));
  let days = 0;
  let mins = 0;
  Object.keys(mergedHistory).forEach((k) => {
    const gain = mergedHistory[k] - (history[k] || 0);
    if (gain > 0) {
      days += 1;
      mins += gain;
    }
  });

  // Özel etiketler: yerelde hiç yoksa yedektekiler alınır; varsa yalnızca kimlik+ad birebir aynı olanların toplamı birleştirilir
  const localCustom = cleanCustomTags(ls.customTags);
  const backupCustom = cleanCustomTags(bs.customTags);
  const useBackupCustom = localCustom.length === 0 && backupCustom.length > 0;
  const customTags = useBackupCustom ? backupCustom : localCustom;
  const customOk = (id) => customTags.some((c) => c.id === id) && (useBackupCustom || backupCustom.some((c) => c.id === id && customTags.find((x) => x.id === id).name === c.name));
  const btag = {};
  Object.entries(cleanTagHistory(bs.tagHistory)).forEach(([k, v]) => {
    if (!isCustomTagId(k) || customOk(k)) btag[k] = v;
  });
  const tagHistory = maxMap(cleanTagHistory(ls.tagHistory), btag);
  const customTagSeq = cleanTagSeq(Math.max(Number(ls.customTagSeq) || 0, useBackupCustom ? Number(bs.customTagSeq) || 0 : 0), customTags);

  const owned = cleanAuras(ls.unlockedAuras);
  const ownedSet = new Set(owned.length ? owned : ['deep_space']);
  let auras = 0;
  cleanAuras(bs.unlockedAuras).forEach((id) => {
    if (!ownedSet.has(id)) {
      ownedSet.add(id);
      auras += 1;
    }
  });
  const unlockedAuras = [...ownedSet].slice(0, 30);

  const localAch = cleanUnlocked(ls.unlockedAchievements);
  const unlockedAchievements = mergeUnlocked(localAch, bs.unlockedAchievements);
  const achievements = Object.keys(unlockedAchievements).filter((k) => !localAch[k]).length;

  const litems = cleanCollectionItems(lcol.items);
  const have = new Set(litems.map((i) => i.id));
  const fresh = cleanCollectionItems(backup && backup.collection).filter((i) => !have.has(i.id));
  const items = cleanCollectionItems([...litems, ...fresh]);
  const sessions = fresh.filter((i) => items.some((x) => x.id === i.id)).length;

  const state = {
    ...ls,
    focusHistory: mergedHistory,
    todaySessions: maxMap(cleanDayCounts(ls.todaySessions), cleanDayCounts(bs.todaySessions)),
    tagHistory,
    customTags,
    customTagSeq,
    unlockedAuras,
    equippedAura: ownedSet.has(ls.equippedAura) ? ls.equippedAura : ownedSet.has(bs.equippedAura) ? bs.equippedAura : 'deep_space',
    guestXp: Math.max(cleanXp(ls.guestXp), cleanXp(bs.guestXp)),
    guestSpent: Math.max(cleanSpent(ls.guestSpent), cleanSpent(bs.guestSpent)),
    streakFreezes: Math.max(cleanFreezes(ls.streakFreezes), cleanFreezes(bs.streakFreezes)),
    frozenDays: pruneFrozen({ ...cleanFrozenDays(bs.frozenDays), ...cleanFrozenDays(ls.frozenDays) }, today),
    freezeMilestone: Math.max(cleanMilestone(ls.freezeMilestone), cleanMilestone(bs.freezeMilestone)),
    unlockedAchievements,
    lifetime: mergeLifetime(ls.lifetime, bs.lifetime),
    bestStreak: Math.max(int(ls.bestStreak, 3660), int(bs.bestStreak, 3660))
  };
  // Ayarlar: yerelde hiç kayıtlı değer yoksa yedekten doldurulur; varsa yerel korunur
  if (!cleanGoal(ls.dailyGoal, DAILY_GOAL_OPTIONS, 0) && bs.dailyGoal) state.dailyGoal = bs.dailyGoal;
  if (!cleanGoal(ls.weeklyGoal, WEEKLY_GOAL_OPTIONS, 0) && bs.weeklyGoal) state.weeklyGoal = bs.weeklyGoal;
  if (!cleanExam(ls.exam) && bs.exam) state.exam = { ...bs.exam, ...(bs.exam.hours ? { hours: cleanHours(bs.exam.hours) } : {}) };
  if (!cleanTitle(ls.activeTitle, localAch) && bs.activeTitle && cleanTitle(bs.activeTitle, unlockedAchievements)) state.activeTitle = bs.activeTitle;

  return { state, collection: { theme: lcol.theme === 'galaksi' ? 'galaksi' : 'orman', items }, report: { days, mins, sessions, achievements, auras } };
}

// Hiçbir şey eklenmeyecekse (aynı yedek ya da daha eski) arayüz bunu söyler
export const isEmptyReport = (r) => !r || (r.days === 0 && r.mins === 0 && r.sessions === 0 && r.achievements === 0 && r.auras === 0);

// ------------------------------------------------------------------ depolama (yan etkili, test için enjekte edilebilir)

const storeOf = (name) => {
  try {
    return typeof window !== 'undefined' ? window[name] : null;
  } catch (err) {
    return null;
  }
};

const readJson = (local, key) => {
  try {
    return JSON.parse(local.getItem(key) || 'null');
  } catch (err) {
    return null;
  }
};

const snapshot = (local) => ({ state: obj(readJson(local, STORAGE_KEY)), collection: obj(readJson(local, COLLECTION_KEY)) });

// Yazmadan önce "ne eklenecek" önizlemesi (rapor): { ok:true, report } | { ok:false }
export function previewBackup(backup, { local = storeOf('localStorage'), today } = {}) {
  try {
    if (!local || !backup) return { ok: false };
    return { ok: true, report: mergeBackup(snapshot(local), backup, { today }).report };
  } catch (err) {
    return { ok: false };
  }
}

// Mevcut yerel verileri okuyup yedeği birleştirir ve YAZAR. Dönüş: { ok:true, report } | { ok:false }
export function applyBackup(backup, { local = storeOf('localStorage'), session = storeOf('sessionStorage'), today } = {}) {
  try {
    if (!local || !backup) return { ok: false };
    const merged = mergeBackup(snapshot(local), backup, { today });
    local.setItem(STORAGE_KEY, JSON.stringify(merged.state));
    local.setItem(COLLECTION_KEY, JSON.stringify(merged.collection));
    try {
      if (session) session.setItem(NOTICE, JSON.stringify(merged.report));
    } catch (err) {}
    return { ok: true, report: merged.report };
  } catch (err) {
    return { ok: false };
  }
}

// Yenilemeden sonra bir kez gösterilen "geri yüklendi" bilgisi: rapor ya da null
export function consumeImportNotice(session = storeOf('sessionStorage')) {
  try {
    if (!session) return null;
    const raw = session.getItem(NOTICE);
    if (!raw) return null;
    session.removeItem(NOTICE);
    const r = obj(JSON.parse(raw));
    return { days: int(r.days, 1e6), mins: int(r.mins, 1e9), sessions: int(r.sessions, 1e6), achievements: int(r.achievements, 1e3), auras: int(r.auras, 100) };
  } catch (err) {
    return null;
  }
}
