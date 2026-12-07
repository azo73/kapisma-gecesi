import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { tx } from '../i18n/lang.js';

// 1. Web Audio Bitiş Zili (yumuşak gong)
// Tek bir AudioContext paylaşılır. Tarayıcılar (özellikle iOS Safari) sesi yalnızca kullanıcı dokunuşuyla
// açılmış bağlamda çalar; sayaç kendiliğinden bittiğinde yeni açılan bağlam sessiz kalıyordu ve her zil
// için bir bağlam açık unutuluyordu.
let sharedCtx = null;
function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === "closed") sharedCtx = new AudioCtx();
  return sharedCtx;
}

// İlk dokunuşta/tuşta çağrılır: bağlamı "uyandırır" ki bitiş zili sonradan çalabilsin.
export function primeAudio() {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") ctx.resume();
  } catch (e) {}
}

export function playCompletionChime() {
  try {
    if (navigator.vibrate) navigator.vibrate([180, 80, 180]);
  } catch (e) {}
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.001, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.12 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 1.5);
    });
  } catch (e) {}
}

// 2. XP'ye göre Lig Hesaplama
export function getLeague(xp = 0, lang = "tr") {
  if (xp >= 1500) return { name: tx(lang, "Obsidian", "Obsidian", 'Obsidian', 'Obsidian', '黑曜石', 'Обсидиан'), icon: "💎", cls: "text-fuchsia-300 bg-fuchsia-500/20 border-fuchsia-400/30" };
  if (xp >= 600) return { name: tx(lang, "Altın", "Gold", 'Gold', 'Zêr', '黄金', 'Золото'), icon: "🥇", cls: "text-amber-300 bg-amber-500/20 border-amber-400/30" };
  if (xp >= 200) return { name: tx(lang, "Gümüş", "Silver", 'Silber', 'Zîv', '白银', 'Серебро'), icon: "🥈", cls: "text-slate-200 bg-slate-400/20 border-slate-300/30" };
  return { name: tx(lang, "Bronz", "Bronze", 'Bronze', 'Bronz', '青铜', 'Бронза'), icon: "🥉", cls: "text-orange-300 bg-orange-500/20 border-orange-400/30" };
}

// 3. Odak Etiketleri
export const FOCUS_TAGS = [
  { id: "study", labelTr: "Ders", labelEn: "Study", emoji: "📚" },
  { id: "lang", labelTr: "Dil", labelEn: "Language", emoji: "🌍" },
  { id: "code", labelTr: "Kodlama", labelEn: "Coding", emoji: "💻" },
  { id: "read", labelTr: "Kitap", labelEn: "Reading", emoji: "📖" },
  { id: "general", labelTr: "Genel", labelEn: "General", emoji: "⚡" },
];

// 5. Başarım Rozetleri
export function getBadges({ xp = 0, streak = 0, totalMins = 0 }, lang = "tr") {
  return [
    { id: "b_first", icon: "🌱", name: tx(lang, "İlk Adım", "First Step", 'Erster Schritt', 'Gava Yekem', '第一步', 'Первый шаг'), unlocked: totalMins >= 25 },
    { id: "b_streak3", icon: "🔥", name: tx(lang, "3 Gün Seri", "3-Day Streak", '3-Tage-Serie', 'Rêza 3 Rojan', '连续 3 天', 'Серия 3 дня'), unlocked: streak >= 3 },
    { id: "b_streak7", icon: "⚡", name: tx(lang, "7 Gün Seri", "7-Day Streak", '7-Tage-Serie', 'Rêza 7 Rojan', '连续 7 天', 'Серия 7 дней'), unlocked: streak >= 7 },
    { id: "b_hours10", icon: "🏆", name: tx(lang, "10 Saat", "10 Hours", '10 Stunden', '10 Saet', '10 小时', '10 часов'), unlocked: totalMins >= 600 },
    { id: "b_xp500", icon: "👑", name: "500 XP", unlocked: xp >= 500 },
  ];
}

// 6. Canlı Odak Odaları (Firestore)
export function generateRoomCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function joinFocusRoom(roomCode, user, status = "idle", tag = "general") {
  if (!roomCode || !user?.uid) return;
  const memberRef = doc(db, "rooms", roomCode, "members", user.uid);
  await setDoc(memberRef, {
    uid: user.uid,
    username: user.username || "CORE User",
    avatarUrl: user.avatarUrl || "",
    status,
    tag,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function leaveFocusRoom(roomCode, uid) {
  if (!roomCode || !uid) return;
  try {
    await deleteDoc(doc(db, "rooms", roomCode, "members", uid));
  } catch (e) {}
}

export function subscribeFocusRoom(roomCode, callback) {
  const colRef = collection(db, "rooms", roomCode, "members");
  return onSnapshot(colRef, (snap) => {
    const members = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(members);
  });
}