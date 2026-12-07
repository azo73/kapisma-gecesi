// Arkadaşlar: liste yönetimi, davet bağlantısı ve "bu hafta" sıralaması. Saf fonksiyonlar (DOM bilmez; sessionStorage'a dokunanlar
// try/catch içindedir), birim testlidir.
//
// Veri modeli: friendLists/{uid} = { ids: [arkadaşın uid'leri] } — yalnızca sahibi okuyabilir/yazabilir (başkası kimin arkadaşı
// olduğunu göremez). Arkadaşın haftalık süresi, onun zaten herkese açık olan users/{uid}.focusHistory alanından hesaplanır.
// Ekleme tek yönlüdür (karşı tarafa bildirim gitmez, onay istenmez); eklenen kişi bundan etkilenmez.
import { weekDays, weekStartKey, isDayKey, isStreakAlive } from './habits.js';

export const MAX_FRIENDS = 50;
const KEY = 'core_friend_v1';
export const FRIEND_TTL_MS = 30 * 60 * 1000;

// Firebase uid'leri 28 karakterlik harf/rakamdır; test ve eski hesaplar için . _ @ - da kabul edilir. Slash ve boşluk asla.
export const cleanUid = (raw) => {
  if (typeof raw !== 'string') return '';
  const s = raw.trim();
  return /^[A-Za-z0-9_.@-]{3,128}$/.test(s) ? s : '';
};

// Kayıtlı/buluttan gelen liste: geçersizleri, kendini ve yinelenenleri atar, en fazla MAX_FRIENDS tutar
export function cleanFriendIds(arr, selfUid = '') {
  if (!Array.isArray(arr)) return [];
  const out = [];
  const seen = new Set();
  for (const v of arr) {
    const id = cleanUid(v);
    if (!id || id === selfUid || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= MAX_FRIENDS) break;
  }
  return out;
}

// → { ok, ids, reason? }  reason: 'invalid' | 'self' | 'dup' | 'full'
export function addFriendId(ids, uid, selfUid = '') {
  const list = cleanFriendIds(ids, selfUid);
  const id = cleanUid(uid);
  if (!id) return { ok: false, ids: list, reason: 'invalid' };
  if (id === selfUid) return { ok: false, ids: list, reason: 'self' };
  if (list.includes(id)) return { ok: false, ids: list, reason: 'dup' };
  if (list.length >= MAX_FRIENDS) return { ok: false, ids: list, reason: 'full' };
  return { ok: true, ids: [...list, id] };
}

export const removeFriendId = (ids, uid) => cleanFriendIds(ids).filter((x) => x !== uid);

// Davet bağlantısı: https://corefocus.com.tr/?friend=UID
export const readFriendFromSearch = (search) => {
  try {
    return cleanUid(new URLSearchParams(search || '').get('friend'));
  } catch (err) {
    return '';
  }
};
export const buildFriendUrl = (origin, uid) => {
  const id = cleanUid(uid);
  return id ? `${String(origin || '').replace(/\/+$/, '')}/?friend=${encodeURIComponent(id)}` : '';
};
export const stripFriendFromUrl = (search, hash = '') => {
  try {
    const p = new URLSearchParams(search || '');
    p.delete('friend');
    const q = p.toString();
    return (q ? `?${q}` : '') + (hash || '');
  } catch (err) {
    return hash || '';
  }
};
export const stashFriend = (uid, now = Date.now()) => {
  const id = cleanUid(uid);
  if (!id) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ uid: id, ts: now }));
  } catch (err) {}
};
export const peekFriend = (now = Date.now()) => {
  try {
    const v = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!v || typeof v.ts !== 'number' || now - v.ts > FRIEND_TTL_MS || v.ts > now + 60000) return '';
    return cleanUid(v.uid);
  } catch (err) {
    return '';
  }
};
export const clearFriend = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch (err) {}
};

export const chunk = (arr, n) => {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
};

// Başkasının herkese açık belgesinden güvenli bir özet (alanlar kullanıcı denetimindedir: tür ve aralık zorlanır)
export function friendFromDoc(id, d) {
  const o = d && typeof d === 'object' ? d : {};
  const hist = {};
  if (o.focusHistory && typeof o.focusHistory === 'object') {
    for (const [k, v] of Object.entries(o.focusHistory)) {
      const n = Number(v);
      if (isDayKey(k) && Number.isFinite(n) && n > 0) hist[k] = Math.min(1440, Math.floor(n));
    }
  }
  return {
    uid: id,
    name: typeof o.displayName === 'string' && o.displayName.trim() ? o.displayName.trim().slice(0, 40) : 'CORE User',
    avatarUrl: typeof o.avatarUrl === 'string' && /^(https:|data:image\/)/.test(o.avatarUrl) ? o.avatarUrl : '',
    history: hist,
    streak: Number(o.streak) > 0 ? Math.min(99999, Math.floor(Number(o.streak))) : 0,
    lastFocusDate: typeof o.lastFocusDate === 'string' ? o.lastFocusDate : ''
  };
}

// Bu hafta (Pazartesi–bugün) sıralaması. friends: friendFromDoc çıktıları; self: { uid, name, avatarUrl, history, streak }.
// Eşitlikte: daha uzun seri, sonra ad. Gelecek günler (saat dilimi farkı/bozuk veri) sayılmaz.
export function buildFriendBoard({ friends = [], self = null, today }) {
  const start = weekStartKey(today);
  const keys = weekDays(start).filter((k) => k <= today);
  const row = (f, isSelf) => {
    const h = f.history || {};
    const mins = keys.reduce((a, k) => a + (Number(h[k]) > 0 ? Math.min(1440, Math.floor(Number(h[k]))) : 0), 0);
    return {
      uid: f.uid,
      name: f.name,
      avatarUrl: f.avatarUrl || '',
      mins,
      todayMins: Number(h[today]) > 0 ? Math.min(1440, Math.floor(Number(h[today]))) : 0,
      streak: isSelf ? Number(f.streak) || 0 : isStreakAlive(f.lastFocusDate, today) ? Number(f.streak) || 0 : 0,
      isSelf
    };
  };
  const rows = friends.map((f) => row(f, false));
  if (self) rows.push(row(self, true));
  rows.sort((a, b) => b.mins - a.mins || b.streak - a.streak || a.name.localeCompare(b.name));
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

// Ekleme sonucunu kullanıcıya gösterilecek metne çevirir. t: o dilin çeviri sözlüğü; res: { ok, reason?, name? }
export function friendResultText(t, res) {
  if (res.ok) return t.friendsAdded.replace('{name}', res.name || '');
  const key = { self: 'friendsSelf', dup: 'friendsAlready', full: 'friendsFull', notfound: 'friendsNotFound', invalid: 'friendsNotFound', failed: 'friendsLoadFailed' }[res.reason] || 'friendsLoadFailed';
  return String(t[key]).replace('{max}', String(MAX_FRIENDS));
}
