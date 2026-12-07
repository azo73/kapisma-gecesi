// Engelleme ve bildirme (Google Play kullanıcı içeriği politikası): başkalarının yazdığı metin (oda adı/açıklaması, kullanıcı adı,
// hedef metni) için "Bildir" ve "Engelle". Engel listesi yalnızca bu cihazdaki yerel depoda tutulur (buluta yazılmaz, hesapla
// birlikte silinir: anahtar "core_" ile başlar). Bildirimler Firestore'daki `reports` koleksiyonuna yazılır (yalnızca yazma; kurallar:
// docs/firestore.rules.taslak) ve en fazla REPORT_TTL_DAYS gün saklanır (TTL ilkesi `exp` alanında).
import { cleanUid } from './friends.js';

export const BLOCK_KEY = 'core_blocked_v1';
export const REPORTED_KEY = 'core_reported_v1';
export const MAX_BLOCKED = 200;
export const MAX_REPORTED = 200;
export const REPORT_TTL_DAYS = 90;
export const REPORT_TYPES = ['room', 'user'];
export const REPORT_REASONS = ['spam', 'offensive', 'harassment', 'other'];

const cleanRoomCode = (raw) => {
  const s = typeof raw === 'string' ? raw.trim() : '';
  return /^[0-9]{4}$/.test(s) ? s : '';
};

// Hedef kimliği türe göre doğrulanır: oda için 4 haneli kod, kullanıcı için uid. Geçersizse ''.
export const cleanTarget = (type, raw) => (type === 'room' ? cleanRoomCode(raw) : type === 'user' ? cleanUid(raw) : '');

// ---------- Liste yardımcıları (saf) ----------
export const cleanReportKey = (k) => (typeof k === 'string' && /^(room|user):[A-Za-z0-9_.@-]{3,128}$/.test(k) ? k : '');

export function parseIdList(raw, max, clean = cleanUid) {
  let arr = [];
  try {
    const v = JSON.parse(raw || '[]');
    if (Array.isArray(v)) arr = v;
  } catch (err) {}
  const seen = new Set();
  const out = [];
  for (const v of arr) {
    const id = clean(v);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= max) break;
  }
  return out;
}

// Yeni kimlik başa eklenir; sınır aşılırsa en eski olan düşer.
export function addId(list, id, max) {
  const clean = cleanUid(id);
  if (!clean) return list;
  return [clean, ...list.filter((x) => x !== clean)].slice(0, max);
}

export const removeId = (list, id) => list.filter((x) => x !== id);

// ---------- Bildirim belgesi (saf) ----------
// Belge kimliği bildiren+tür+hedef: aynı kişi aynı hedefi ikinci kez bildiremez (kural güncellemeyi yasaklar).
export function buildReport({ type, targetId, roomCode, reason }, uid, now = Date.now()) {
  if (!REPORT_TYPES.includes(type) || !REPORT_REASONS.includes(reason)) return null;
  const by = cleanUid(uid);
  const target = cleanTarget(type, targetId);
  if (!by || !target) return null;
  const room = type === 'room' ? target : cleanRoomCode(roomCode);
  return {
    id: `${by}_${type}_${target}`,
    data: { type, targetId: target, roomCode: room, reason, by, at: now, exp: now + REPORT_TTL_DAYS * 86400000 }
  };
}

// ---------- Yerel depo (tarayıcı) ----------
const store = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (err) {
    return null;
  }
};

const cache = { [BLOCK_KEY]: null, [REPORTED_KEY]: null };
const listeners = new Set();

function read(key, max) {
  const clean = key === REPORTED_KEY ? cleanReportKey : cleanUid;
  if (cache[key] === null) {
    const s = store();
    let raw = null;
    try {
      raw = s ? s.getItem(key) : null;
    } catch (err) {}
    cache[key] = parseIdList(raw, max, clean);
  }
  return cache[key];
}

function commit(key, next) {
  cache[key] = next;
  try {
    const s = store();
    if (s) s.setItem(key, JSON.stringify(next));
  } catch (err) {}
  listeners.forEach((fn) => fn());
}

export const getBlockedIds = () => read(BLOCK_KEY, MAX_BLOCKED);
export const isBlocked = (uid) => getBlockedIds().includes(uid);
export const blockUser = (uid) => commit(BLOCK_KEY, addId(getBlockedIds(), uid, MAX_BLOCKED));
export const unblockUser = (uid) => commit(BLOCK_KEY, removeId(getBlockedIds(), uid));

// Bildirilen hedefler (yerel): "zaten bildirdin" bilgisi ve gereksiz ikinci istek olmaması için. Anahtar: tür:hedef
export const reportKey = (type, target) => `${type}:${target}`;
export function hasReported(type, target) {
  const t = cleanTarget(type, target);
  return Boolean(t) && read(REPORTED_KEY, MAX_REPORTED).includes(reportKey(type, t));
}
export function markReported(type, target) {
  const t = cleanTarget(type, target);
  if (!t) return;
  const list = read(REPORTED_KEY, MAX_REPORTED);
  const k = reportKey(type, t);
  commit(REPORTED_KEY, [k, ...list.filter((x) => x !== k)].slice(0, MAX_REPORTED));
}

export function subscribeModeration(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
