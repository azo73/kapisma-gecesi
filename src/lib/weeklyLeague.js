// Haftalık lig: her Pazartesi sıfırlanan, o haftaki odak dakikasına göre sıralama. Saf mantık (Firebase'e dokunmaz), birim testli.
//
// Neden tek alanlı skor? Firestore'da "bu haftanın kullanıcıları + dakikaya göre sırala" sorgusu iki farklı alanı filtreleyip sıralasa
// bileşik indeks ister (elle oluşturma gerekir). Bunun yerine tek sayı yazılır:
//     weekScore = haftaNo × 100000 + o haftaki dakika        (dakika en çok 10080 = 7×24×60)
// Sorgu: weekScore ∈ [haftaNo×100000, (haftaNo+1)×100000) ve weekScore'a göre azalan sıra → aynı alan olduğundan EK İNDEKS GEREKMEZ.
// haftaNo = sabit bir Pazartesiden (1970-01-05) bu yana geçen tam hafta sayısı. Hafta sınırı HER KULLANICININ KENDİ yerel saatine göredir.
// `lastWeekScore` geçen haftanın skorudur (bu hafta oynayanlar da geçen haftanın tablosunda görünsün, ödül hesaplanabilsin).
//
// Güvenlik notu: skor istemci tarafından yazılır (XP ile aynı güven düzeyi); kurallar yalnızca biçimi doğrular (dakika ≤ 10080).
import { addDays, daysBetween, weekStartKey, weekMins } from './habits.js';
import { cleanTitle } from './achievements.js';

export const EPOCH_MONDAY = '1970-01-05';
export const SCORE_BASE = 100000;
export const MAX_WEEK_MINS = 7 * 24 * 60;
export const LEAGUE_TOP = 30;
// Ödül için en az bu kadar katılımcı ve birinci/ilk 3 için en az bu kadar dakika gerekir (boş ligde "kazanma" olmasın)
export const MIN_PARTICIPANTS = 3;
export const MIN_WIN_MINS = 60;

const clampMins = (m) => {
  const n = Math.floor(Number(m));
  return Number.isFinite(n) && n > 0 ? Math.min(n, MAX_WEEK_MINS) : 0;
};

// Verilen günün haftasının numarası (Pazartesi başlangıçlı)
export const weekIndexOf = (key) => Math.max(0, Math.round(daysBetween(EPOCH_MONDAY, weekStartKey(key)) / 7));

export const encodeScore = (idx, mins) => Math.max(0, Math.floor(Number(idx)) || 0) * SCORE_BASE + clampMins(mins);

// Skoru { idx, mins } olarak çözer; geçersizse null
export const decodeScore = (score) => {
  const n = score;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n !== Math.floor(n)) return null;
  const mins = n % SCORE_BASE;
  if (mins > MAX_WEEK_MINS) return null;
  return { idx: Math.floor(n / SCORE_BASE), mins };
};

export const rangeOf = (idx) => ({ lo: idx * SCORE_BASE, hi: (idx + 1) * SCORE_BASE });

// Yerel odak geçmişinden bu haftanın ve geçen haftanın skorları
export function weekScoresOf({ history = {}, today }) {
  const idx = weekIndexOf(today);
  const start = weekStartKey(today);
  const mins = clampMins(weekMins(history, start));
  const lastMins = idx > 0 ? clampMins(weekMins(history, addDays(start, -7))) : 0;
  return { idx, prevIdx: idx - 1, mins, lastMins, weekScore: encodeScore(idx, mins), lastWeekScore: idx > 0 ? encodeScore(idx - 1, lastMins) : 0 };
}

// Hafta sonuna (bir sonraki Pazartesi 00:00) kalan gün: Pazartesi 7, Pazar 1
export const daysLeftInWeek = (today) => 7 - daysBetween(weekStartKey(today), today);

// Belge → satır. `idx` haftasında değilse ya da dakika 0 ise null. Skor alanı: 'weekScore' | 'lastWeekScore'
export function rowFromDoc(doc, idx, field = 'weekScore') {
  if (!doc || typeof doc !== 'object') return null;
  const d = decodeScore(doc[field]);
  if (!d || d.idx !== idx || d.mins <= 0) return null;
  const uid = typeof doc.uid === 'string' && doc.uid ? doc.uid : typeof doc.id === 'string' ? doc.id : '';
  if (!uid) return null;
  return {
    uid,
    username: (typeof doc.displayName === 'string' && doc.displayName.trim().slice(0, 30)) || 'CORE User',
    avatarUrl: typeof doc.avatarUrl === 'string' ? doc.avatarUrl : '',
    bio: typeof doc.bio === 'string' ? doc.bio.slice(0, 80) : '',
    title: cleanTitle(doc.activeTitle),
    xp: Math.max(0, Math.floor(Number(doc.xp)) || 0),
    mins: d.mins
  };
}

// Geçen haftanın tablosu: bu hafta henüz yazmamışların weekScore'u + yazmış olanların lastWeekScore'u (kullanıcı başına tek satır)
export function mergeLastWeek(docsA, docsB, prevIdx) {
  const byUid = new Map();
  for (const doc of docsA || []) {
    const r = rowFromDoc(doc, prevIdx, 'weekScore');
    if (r) byUid.set(r.uid, r);
  }
  for (const doc of docsB || []) {
    const r = rowFromDoc(doc, prevIdx, 'lastWeekScore');
    if (r && (!byUid.has(r.uid) || byUid.get(r.uid).mins < r.mins)) byUid.set(r.uid, r);
  }
  return rank([...byUid.values()]);
}

// Dakikaya göre azalan sırala (eşitlikte ad); sıra = kendinden KESİN büyük sayısı + 1 (eşit olanlar aynı sırayı paylaşır)
export function rank(rows, top = LEAGUE_TOP) {
  const sorted = [...rows].sort((a, b) => b.mins - a.mins || String(a.username).localeCompare(String(b.username)) || (a.uid < b.uid ? -1 : 1));
  return sorted.slice(0, top).map((r) => ({ ...r, rank: 1 + sorted.filter((x) => x.mins > r.mins).length }));
}

// Kendi satırını yerel (daha güncel) dakikayla günceller (bulut ile yerelin büyüğü); listede yoksa ve dakika varsa ekler.
export function withSelf(rows, self, top = LEAGUE_TOP) {
  if (!self || !self.uid) return rank(rows, top);
  const mine = rows.find((r) => r.uid === self.uid);
  const rest = rows.filter((r) => r.uid !== self.uid);
  const mins = Math.max(clampMins(self.mins), mine ? mine.mins : 0);
  if (mins <= 0) return rank(rest, top);
  const row = {
    bio: '',
    title: '',
    xp: 0,
    ...(mine || {}),
    uid: self.uid,
    username: self.username || (mine && mine.username) || 'CORE User',
    avatarUrl: self.avatarUrl !== undefined ? self.avatarUrl : (mine && mine.avatarUrl) || '',
    mins
  };
  return rank([...rest, row], top);
}

// Ödül kararı: 'win' (1.) | 'podium' (ilk 3) | ''. Katılımcı ve dakika eşikleri sağlanmazsa ödül yok.
export function rewardFor({ rank: r, participants, mins }) {
  if (!r || participants < MIN_PARTICIPANTS || mins < MIN_WIN_MINS) return '';
  if (r === 1) return 'win';
  return r <= 3 ? 'podium' : '';
}

// Geçen haftanın sonucu (tablodaki satırlar tüm katılımcılar sayılır: en çok LEAGUE_TOP). Dönüş: { rank, participants, mins, reward }
export function settleWeek({ rows, uid, myMins }) {
  const all = withSelf(rows, uid ? { uid, mins: myMins } : null, 1000);
  const me = all.find((r) => r.uid === uid);
  if (!me) return { rank: 0, participants: all.length, mins: 0, reward: '' };
  return { rank: me.rank, participants: all.length, mins: me.mins, reward: rewardFor({ rank: me.rank, participants: all.length, mins: me.mins }) };
}

// Ömür boyu sayaçlara sonucu işler (saf). `wk` = en son hesaplanan hafta; aynı haftayı ikinci kez saymaz.
export function applySettlement(lifetime, result, prevIdx) {
  const l = lifetime && typeof lifetime === 'object' ? lifetime : {};
  const wk = Math.max(0, Math.floor(Number(l.wk)) || 0);
  if (prevIdx <= wk) return l;
  return {
    ...l,
    wk: prevIdx,
    wins: (Math.max(0, Math.floor(Number(l.wins)) || 0)) + (result.reward === 'win' ? 1 : 0),
    podiums: (Math.max(0, Math.floor(Number(l.podiums)) || 0)) + (result.reward === 'win' || result.reward === 'podium' ? 1 : 0)
  };
}
