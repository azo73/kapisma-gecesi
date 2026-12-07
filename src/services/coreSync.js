import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  getDocs,
  documentId,
  where,
  getCountFromServer,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase";
import { codedError } from "../lib/authErrors.js";
import { cleanFriendIds, cleanUid, chunk, friendFromDoc } from "../lib/friends.js";
import { LEAGUE_TOP, rangeOf, rowFromDoc, rank as rankRows, mergeLastWeek } from "../lib/weeklyLeague.js";

export async function loadOrCreateProfile(user, localFallback = {}) {
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    return snap.data();
  }

  const initialProfile = {
    uid: user.uid,
    displayName: user.displayName || user.email?.split("@")[0] || "CORE User",
    avatarUrl: user.photoURL || "",
    bio: "",
    xp: localFallback.xp ?? 0,
    spent: localFallback.spent ?? 0,
    level: localFallback.level ?? 1,
    totalMinutes: localFallback.totalMinutes ?? 0,
    streak: localFallback.streak ?? 0,
    lastFocusDate: localFallback.lastFocusDate ?? "",
    focusHistory: localFallback.focusHistory ?? {},
    ownedAuras: localFallback.ownedAuras ?? ["deep_space"],
    activeAura: localFallback.activeAura ?? "deep_space",
    updatedAt: serverTimestamp(),
  };

  await setDoc(userRef, initialProfile);
  return initialProfile;
}

// Hesap silinirken uygulamanın arka plan yazmaları (ilerleme eşitleme vb.) silinmiş belgeleri yeniden oluşturmasın
let accountDeleting = false;
export const setAccountDeleting = (v) => {
  accountDeleting = Boolean(v);
};

export async function syncUserProgress(uid, data) {
  if (!uid || accountDeleting) return;
  const userRef = doc(db, "users", uid);
  await setDoc(
    userRef,
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function logFocusSession(uid, { durationMinutes, xpEarned, mode = "pomodoro" }) {
  if (!uid || accountDeleting) return;
  const sessionsRef = collection(db, "users", uid, "sessions");
  await addDoc(sessionsRef, {
    durationMinutes,
    xpEarned,
    mode,
    completedAt: serverTimestamp(),
  });
}

// Günlük seri (streak) hesaplayıcı
export function calculateNextStreak(currentStreak = 0, lastFocusDate = "", todayKey, yesterdayKey) {
  if (lastFocusDate === todayKey) {
    return Math.max(1, currentStreak);
  }
  if (lastFocusDate === yesterdayKey) {
    return currentStreak + 1;
  }
  return 1;
}

export function subscribeLeaderboard(callback, topN = 30) {
  const q = query(collection(db, "users"), orderBy("xp", "desc"), limit(topN));
  return onSnapshot(q, (snapshot) => {
    const list = snapshot.docs.map((d, index) => ({
      rank: index + 1,
      id: d.id,
      ...d.data(),
    }));
    callback(list);
  }, (err) => {
    console.warn("Liderlik tablosu dinlenemedi:", err);
  });
}

// Haftalık lig (lib/weeklyLeague.js): weekScore = haftaNo × 100000 + dakika. Tek alanda aralık + sıralama → ek indeks gerekmez.
// callback(satırlar) ya da hata olursa callback(null, hata)
export function subscribeWeeklyLeague(idx, callback, topN = LEAGUE_TOP) {
  const { lo, hi } = rangeOf(idx);
  const q = query(collection(db, "users"), where("weekScore", ">=", lo), where("weekScore", "<", hi), orderBy("weekScore", "desc"), limit(topN));
  return onSnapshot(q, (snapshot) => {
    const rows = snapshot.docs.map((d) => rowFromDoc({ id: d.id, ...d.data() }, idx)).filter(Boolean);
    callback(rankRows(rows, topN));
  }, (err) => {
    console.warn("Haftalık lig dinlenemedi:", err);
    callback(null, err);
  });
}

// Geçen haftanın tablosu (tek seferlik): hafta numarası idx olan haftanın skoru iki yerde olabilir — bu hafta henüz yazmamışlarda `weekScore`,
// yazmış olanlarda `lastWeekScore`. İki sorgunun birleşimi alınır (en çok 2 × topN okuma).
export async function fetchLastWeekLeague(prevIdx, topN = LEAGUE_TOP) {
  const { lo, hi } = rangeOf(prevIdx);
  const users = collection(db, "users");
  const [a, b] = await Promise.all([
    getDocs(query(users, where("weekScore", ">=", lo), where("weekScore", "<", hi), orderBy("weekScore", "desc"), limit(topN))),
    getDocs(query(users, where("lastWeekScore", ">=", lo), where("lastWeekScore", "<", hi), orderBy("lastWeekScore", "desc"), limit(topN))),
  ]);
  const docs = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return mergeLastWeek(docs(a), docs(b), prevIdx);
}

export function normalizeUsername(name) {
  return name.trim().toLowerCase().replace(/\s+/g, "");
}

export async function isUsernameAvailable(rawName, uid) {
  const key = normalizeUsername(rawName);
  if (key.length < 3) return false;
  const snap = await getDoc(doc(db, "usernames", key));
  if (!snap.exists()) return true;
  return Boolean(uid) && snap.data().uid === uid;
}

export async function claimUsername(uid, rawName) {
  const key = normalizeUsername(rawName);
  await setDoc(doc(db, "usernames", key), {
    uid,
    displayName: rawName.trim(),
    createdAt: serverTimestamp(),
  });
}

export async function changeUsername(uid, oldRawName, newRawName) {
  const cleanNew = newRawName.trim();
  const newKey = normalizeUsername(cleanNew);
  const oldKey = normalizeUsername(oldRawName || "");

  if (cleanNew.length < 3) {
    throw codedError("Kullanıcı adı en az 3 karakter olmalı.", "core/username-short");
  }

  if (newKey !== oldKey) {
    const available = await isUsernameAvailable(cleanNew, uid);
    if (!available) {
      throw codedError("Bu kullanıcı adı zaten alınmış.", "core/username-taken");
    }
    await claimUsername(uid, cleanNew);
    if (oldKey) {
      try {
        await deleteDoc(doc(db, "usernames", oldKey));
      } catch (e) {}
    }
  }

  await syncUserProgress(uid, { displayName: cleanNew });
  return cleanNew;
}

// Başka bir kullanıcının herkese açık profil alanları (oda üyesi profil kartı için). Yalnızca gizlilik bildiriminde
// herkese açık denilen alanlar okunur: kullanıcı adı, fotoğraf, hedef metni, XP, seri ve unvan.
export async function fetchPublicProfile(uid) {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return null;
    const d = snap.data() || {};
    const int = (v) => (Number(v) > 0 ? Math.floor(Number(v)) : 0);
    return {
      displayName: typeof d.displayName === "string" ? d.displayName : "",
      bio: typeof d.bio === "string" ? d.bio.slice(0, 80) : "",
      avatarUrl: typeof d.avatarUrl === "string" ? d.avatarUrl : "",
      xp: int(d.xp),
      streak: int(d.streak),
      activeTitle: typeof d.activeTitle === "string" ? d.activeTitle : "",
    };
  } catch (err) {
    console.warn("Profil okunamadı:", err);
    return null;
  }
}


// ---------------------------------------------------------------- arkadaşlar
// friendLists/{uid} = { ids: [...] }: yalnızca sahibi okur/yazar (docs/firestore.rules.taslak). Arkadaşın haftalık süresi,
// onun zaten herkese açık users/{uid} belgesinden okunur.
export async function loadFriendIds(uid) {
  if (!uid) return [];
  const snap = await getDoc(doc(db, "friendLists", uid));
  return snap.exists() ? cleanFriendIds((snap.data() || {}).ids, uid) : [];
}

export async function saveFriendIds(uid, ids) {
  if (accountDeleting) return;
  await setDoc(doc(db, "friendLists", uid), { ids: cleanFriendIds(ids, uid), updatedAt: serverTimestamp() });
}

// Kullanıcı adından (büyük/küçük harf ve boşluk fark etmez, baştaki @ atılır) uid bulur; yoksa ''
export async function findUidByUsername(raw) {
  const key = normalizeUsername(String(raw || "").replace(/^@+/, ""));
  if (key.length < 3 || key.includes("/")) return "";
  const snap = await getDoc(doc(db, "usernames", key));
  return snap.exists() ? cleanUid((snap.data() || {}).uid) : "";
}

// Verilen uid'lerin herkese açık belgeleri (Firestore "in" sorgusu en çok 10 kimlik alır → parçalı). Bulunmayanlar listede olmaz.
export async function fetchFriendDocs(ids) {
  const list = cleanFriendIds(ids);
  if (!list.length) return [];
  const parts = await Promise.all(
    chunk(list, 10).map((part) => getDocs(query(collection(db, "users"), where(documentId(), "in", part))))
  );
  return parts.flatMap((snap) => snap.docs.map((d) => friendFromDoc(d.id, d.data())));
}

// ---------------------------------------------------------------- "şu an odakta" sayacı
// presence/{rastgeleKimlik} = { u: sunucu zamanı }; belgede kullanıcı kimliği yok (src/lib/presence.js).
export async function touchPresence(id) {
  // u: son yenileme (sunucu zamanı), exp: Firestore TTL ilkesinin kullandığı alan (1 gün sonrası) — etkin kayıtlar TTL ile silinmez
  await setDoc(doc(db, "presence", id), { u: serverTimestamp(), exp: Timestamp.fromMillis(Date.now() + 24 * 3600 * 1000) });
}

// Son windowMs içinde yenilenmiş kayıt sayısı (toplama sorgusu: kayıtları indirmez)
export async function countFocusing(windowMs) {
  const q = query(collection(db, "presence"), where("u", ">", Timestamp.fromMillis(Date.now() - windowMs)));
  const snap = await getCountFromServer(q);
  return Number(snap.data().count) || 0;
}

// ---------------------------------------------------------------- anında bildirim aboneliği
// pushSubs/{uid}: yalnızca sahibi okur/yazar; sunucu (worker-push) servis hesabıyla okur. Alanlar: src/lib/pushSlots.js buildSubDoc.
export async function savePushSub(uid, data) {
  if (accountDeleting) return;
  await setDoc(doc(db, "pushSubs", uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}

export async function deletePushSub(uid) {
  await deleteDoc(doc(db, "pushSubs", uid));
}

// ---------------------------------------------------------------- hesabı silme
// Kullanıcının bulut verilerini siler (kurallar: docs/firestore.rules.taslak). Sıra önemlidir: profil belgesi (users/{uid}) EN SON silinir;
// bir adım başarısız olursa hesap korunur ve kullanıcı yeniden deneyebilir. Dönüş: { leftovers } — silinemeyen yardımcı belge sayısı.
export async function deleteAccountData(uid, displayName = "") {
  if (!uid) throw codedError("Kullanıcı yok.", "core/no-user");
  let leftovers = 0;
  const attempt = async (fn) => {
    try {
      await fn();
    } catch (err) {
      leftovers += 1;
    }
  };
  // Odak oturumu kayıtları (alt koleksiyon): parçalı silinir
  try {
    const snap = await getDocs(collection(db, "users", uid, "sessions"));
    for (const part of chunk(snap.docs, 25)) {
      await Promise.all(part.map((d) => attempt(() => deleteDoc(doc(db, "users", uid, "sessions", d.id)))));
    }
  } catch (err) {
    leftovers += 1;
  }
  await attempt(() => deleteDoc(doc(db, "pushSubs", uid)));
  await attempt(() => deleteDoc(doc(db, "friendLists", uid)));
  // Kullanıcı adı rezervasyonu: yalnızca bu kullanıcıya aitse
  const key = normalizeUsername(String(displayName || ""));
  if (key.length >= 3 && !key.includes("/")) {
    await attempt(async () => {
      const snap = await getDoc(doc(db, "usernames", key));
      if (snap.exists() && (snap.data() || {}).uid === uid) await deleteDoc(doc(db, "usernames", key));
    });
  }
  await deleteDoc(doc(db, "users", uid));
  return { leftovers };
}
