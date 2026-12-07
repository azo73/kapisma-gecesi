import { db } from '../firebase.js';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  limit,
  where,
  orderBy
} from 'firebase/firestore';
import { isOfficialCode } from '../lib/officialRooms.js';
import { tx } from '../i18n/lang.js';

export function generateRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function evaluateMemberRule(member, room) {
  const todayHours = Number(((member.todayMins || 0) / 60).toFixed(1));
  const weeklyHours = Number(((member.weeklyMins || 0) / 60).toFixed(1));
  const dailyAvgHours = Number((((member.weeklyMins || 0) / 7) / 60).toFixed(1));
  const effectiveDaily = Math.max(todayHours, dailyAvgHours);

  if (!room || room.ruleType === 'none' || !room.minHours) {
    return {
      state: member.uid === room?.hostUid ? 'host' : 'ok',
      currentHours: weeklyHours,
      todayHours,
      dailyAvgHours,
      weeklyHours,
      targetHours: 0
    };
  }

  const target = Number(room.minHours) || 0;
  const current = room.ruleType === 'daily' ? effectiveDaily : weeklyHours;

  if (member.uid === room.hostUid) {
    return {
      state: 'host',
      currentHours: current,
      todayHours,
      dailyAvgHours,
      weeklyHours,
      targetHours: target
    };
  }

  const graceMs = 24 * 60 * 60 * 1000;
  const inGrace =
    room.graceEnabled !== false &&
    member.joinedAt &&
    Date.now() - member.joinedAt < graceMs;

  if (current >= target) {
    return {
      state: 'ok',
      currentHours: current,
      todayHours,
      dailyAvgHours,
      weeklyHours,
      targetHours: target
    };
  }

  return {
    state: inGrace ? 'grace' : 'below',
    currentHours: current,
    todayHours,
    dailyAvgHours,
    weeklyHours,
    targetHours: target
  };
}

export async function createRoom(hostUser, config, initialStats) {
  const code = generateRoomCode();
  const now = Date.now();
  const roomRef = doc(db, 'rooms', code);

  const roomPayload = {
    code,
    name: (config.name || '').trim() || `${hostUser.username} Odası`,
    description: (config.description || '').trim(),
    isPublic: config.isPublic !== false,
    hostUid: hostUser.uid,
    hostName: hostUser.username || 'CORE User',
    maxMembers: Math.min(50, Math.max(2, Number(config.maxMembers) || 10)),
    ruleType: config.ruleType || 'none', // 'none' | 'daily' | 'weekly'
    minHours: Number(config.minHours) || 0,
    graceEnabled: config.graceEnabled !== false,
    autoKick: Boolean(config.autoKick),
    memberCount: 1,
    kicked: {},
    timer: {
      status: 'idle',
      phase: 'focus',
      durationMins: 25,
      startedAt: null,
      updatedBy: hostUser.uid
    },
    createdAt: now,
    updatedAt: now
  };

  await setDoc(roomRef, roomPayload);

  const memberRef = doc(db, 'rooms', code, 'members', hostUser.uid);
  await setDoc(memberRef, {
    uid: hostUser.uid,
    username: hostUser.username || 'CORE User',
    avatarUrl: hostUser.avatarUrl || '',
    status: initialStats.status || 'idle',
    tag: initialStats.tag || 'study',
    task: initialStats.task || '',
    todayMins: initialStats.todayMins || 0,
    weeklyMins: initialStats.weeklyMins || 0,
    joinedAt: now,
    lastSeen: now
  });

  return code;
}

// Kullanıcıya gösterilecek oda hataları dil bağımsız bir `code` taşır; metin roomErrorMessage'da seçilen dile çevrilir.
// `message` yalnızca konsol/eski kod için Türkçe yedektir.
const roomError = (message, code, extra = {}) => Object.assign(new Error(message), { code, ...extra });

export async function joinRoomByCode(rawCode, user, stats) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) throw roomError('Geçerli bir oda kodu gir.', 'core/room-code-empty');

  // Resmî odalar Firestore'da bir belge değildir (botlar istemcide hesaplanır). Yalnızca kendi üye belgemizi yazarız.
  // Yazma reddedilirse (ör. kurallar eksik) kullanıcı yine de odayı izleyebilir; sadece diğer gerçek üyelere görünmez.
  if (isOfficialCode(code)) {
    const now = Date.now();
    try {
      await setDoc(doc(db, 'rooms', code, 'members', user.uid), {
        uid: user.uid,
        username: user.username || 'CORE User',
        avatarUrl: user.avatarUrl || '',
        status: stats.status || 'idle',
        tag: stats.tag || 'study',
        task: stats.task || '',
        todayMins: stats.todayMins || 0,
        weeklyMins: stats.weeklyMins || 0,
        joinedAt: now,
        lastSeen: now
      });
    } catch (err) {
      console.warn('Resmî odaya üyelik yazılamadı (Firestore kurallarını kontrol et):', err);
    }
    return code;
  }

  const roomRef = doc(db, 'rooms', code);
  const roomSnap = await getDoc(roomRef);
  if (!roomSnap.exists()) {
    throw roomError('Bu kodla kayıtlı bir oda bulunamadı.', 'core/room-not-found');
  }

  const roomData = roomSnap.data();
  const memberRef = doc(db, 'rooms', code, 'members', user.uid);
  const memberSnap = await getDoc(memberRef);
  const alreadyMember = memberSnap.exists();

  if (!alreadyMember && roomData.hostUid !== user.uid) {
    const currentCount = roomData.memberCount || 0;
    const maxCap = roomData.maxMembers || 10;
    if (currentCount >= maxCap) {
      throw roomError(`Oda dolu (${currentCount}/${maxCap}).`, 'core/room-full', { count: currentCount, cap: maxCap });
    }
  }

  const now = Date.now();
  const joinedAt = alreadyMember ? (memberSnap.data().joinedAt || now) : now;

  await setDoc(memberRef, {
    uid: user.uid,
    username: user.username || 'CORE User',
    avatarUrl: user.avatarUrl || '',
    status: stats.status || 'idle',
    tag: stats.tag || 'study',
    task: stats.task || '',
    todayMins: stats.todayMins || 0,
    weeklyMins: stats.weeklyMins || 0,
    joinedAt,
    lastSeen: now
  });

  if (!alreadyMember) {
    await updateDoc(roomRef, {
      memberCount: (roomData.memberCount || 0) + 1,
      updatedAt: now
    }).catch(() => {});
  }

  return code;
}

export async function updateMemberPresence(code, uid, payload) {
  if (!code || !uid) return;
  const memberRef = doc(db, 'rooms', code, 'members', uid);
  try {
    await updateDoc(memberRef, {
      ...payload,
      lastSeen: Date.now()
    });
  } catch (err) {
    // Üye odadan çıkarıldıysa sessizce yoksay (kicked üye yeniden yazılmaz)
  }
}

export async function leaveRoom(code, uid, currentMemberCount = 1) {
  if (!code || !uid) return;
  try {
    await deleteDoc(doc(db, 'rooms', code, 'members', uid));
    if (isOfficialCode(code)) return;
    await updateDoc(doc(db, 'rooms', code), {
      memberCount: Math.max(0, currentMemberCount - 1),
      updatedAt: Date.now()
    }).catch(() => {});
  } catch (err) {
    console.error('Odadan çıkış hatası:', err);
  }
}

export async function kickMembers(code, targetUids, reason = 'manual', remainingCount = 1) {
  if (!code || !targetUids.length) return;
  const now = Date.now();
  const roomRef = doc(db, 'rooms', code);

  await Promise.all(
    targetUids.map((uid) => deleteDoc(doc(db, 'rooms', code, 'members', uid)).catch(() => {}))
  );

  const kickedPatch = {};
  targetUids.forEach((uid) => {
    kickedPatch[`kicked.${uid}`] = { reason, at: now };
  });

  await updateDoc(roomRef, {
    ...kickedPatch,
    memberCount: Math.max(1, remainingCount),
    updatedAt: now
  }).catch(() => {});
}

export async function updateRoomSettings(code, updates) {
  if (!code) return;
  await updateDoc(doc(db, 'rooms', code), {
    ...updates,
    updatedAt: Date.now()
  });
}

export async function deleteRoomCompletely(code, memberUids = []) {
  if (!code) return;
  await Promise.all(
    memberUids.map((uid) => deleteDoc(doc(db, 'rooms', code, 'members', uid)).catch(() => {}))
  );
  await deleteDoc(doc(db, 'rooms', code));
}

export async function startRoomTimer(code, durationMins, phase, hostUid, startedAt = Date.now()) {
  if (!code) return startedAt;
  await updateDoc(doc(db, 'rooms', code), {
    timer: {
      status: 'running',
      phase, // 'focus' | 'break'
      durationMins,
      startedAt,
      updatedBy: hostUid
    },
    updatedAt: startedAt
  });
  return startedAt;
}

export async function stopRoomTimer(code, hostUid) {
  if (!code) return;
  await updateDoc(doc(db, 'rooms', code), {
    timer: {
      status: 'idle',
      phase: 'focus',
      durationMins: 25,
      startedAt: null,
      updatedBy: hostUid || ''
    },
    updatedAt: Date.now()
  }).catch(() => {});
}

export function subscribePublicRooms(callback) {
  const q = query(collection(db, 'rooms'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((r) => r.isPublic !== false && (r.memberCount ?? 1) > 0)
        .sort((a, b) => {
          const aRunning = a.timer?.status === 'running' ? 1 : 0;
          const bRunning = b.timer?.status === 'running' ? 1 : 0;
          if (bRunning !== aRunning) return bRunning - aRunning;
          return (b.updatedAt || 0) - (a.updatedAt || 0);
        });
      callback(list);
    },
    (err) => {
      console.error('Odalar listelenemedi:', err);
      callback([]);
    }
  );
}

export function subscribeRoomMeta(code, callback) {
  if (!code) return () => {};
  return onSnapshot(
    doc(db, 'rooms', code),
    (snap) => {
      callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    },
    (err) => console.warn('Oda dinlenemedi:', err)
  );
}

// Resmî odanın GERÇEK üyeleri: yalnızca son 30 dakikada canlılık sinyali verenler (terk edilmiş belgeler okunmaz)
export function subscribeOfficialMembers(code, callback) {
  if (!code) return () => {};
  const cutoff = Date.now() - 30 * 60 * 1000;
  const q = query(
    collection(db, 'rooms', code, 'members'),
    where('lastSeen', '>', cutoff),
    orderBy('lastSeen', 'desc'),
    limit(30)
  );
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => {
      console.warn('Resmî oda üyeleri okunamadı:', err);
      callback([]);
    }
  );
}

export function subscribeRoomMembers(code, callback) {
  if (!code) return () => {};
  return onSnapshot(
    collection(db, 'rooms', code, 'members'),
    (snap) => {
      const members = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.weeklyMins || 0) - (a.weeklyMins || 0));
      callback(members);
    },
    (err) => console.warn('Oda üyeleri dinlenemedi:', err)
  );
}

// Oda işlemlerinde (kur / katıl / ayarla) kullanıcıya gösterilecek anlaşılır hata metni.
// İzin hatası geliştiriciye aittir: ayrıntı konsola yazılır, kullanıcıya sade bir mesaj gösterilir.
export function roomErrorMessage(err, lang = 'tr') {
  const code = String(err?.code || '');
  const msg = String(err?.message || '');
  if (code === 'core/room-code-empty') return tx(lang, 'Geçerli bir oda kodu gir.', 'Enter a valid room code.', 'Gib einen gültigen Raumcode ein.', 'Koda odeyê ya derbasdar binivîse.', '请输入有效的房间码。', 'Введите корректный код комнаты.');
  if (code === 'core/room-not-found') return tx(lang, 'Bu kodla kayıtlı bir oda bulunamadı.', 'No room found with this code.', 'Mit diesem Code wurde kein Raum gefunden.', 'Bi vê kodê ode nehat dîtin.', '未找到该房间码对应的房间。', 'Комната с таким кодом не найдена.');
  if (code === 'core/room-full') return tx(lang, `Oda dolu (${err.count}/${err.cap}).`, `The room is full (${err.count}/${err.cap}).`, `Der Raum ist voll (${err.count}/${err.cap}).`, `Ode tije ye (${err.count}/${err.cap}).`, `房间已满（${err.count}/${err.cap}）。`, `Комната заполнена (${err.count}/${err.cap}).`);
  if (code === 'permission-denied' || /missing or insufficient permissions/i.test(msg)) {
    console.error('Firestore izin hatası. Güvenlik kurallarını kontrol et (docs/firestore.rules.taslak):', err);
    return tx(lang, 'Şu an bu işlem yapılamadı. Lütfen biraz sonra tekrar dene.', 'This action could not be completed right now. Please try again shortly.', 'Diese Aktion konnte gerade nicht abgeschlossen werden. Bitte versuch es gleich noch einmal.', 'Ev çalakî niha nehat temamkirin. Ji kerema xwe piştî demekê dîsa biceribîne.', '暂时无法完成此操作，请稍后再试。', 'Сейчас выполнить действие не удалось. Повторите попытку чуть позже.');
  }
  if (code === 'unavailable' || /network|offline/i.test(msg)) {
    return tx(lang, 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.', 'Could not connect. Check your internet and try again.', 'Verbindung nicht möglich. Prüfe dein Internet und versuch es erneut.', 'Girêdan çênebû. Înternetê kontrol bike û dîsa biceribîne.', '无法连接。请检查网络后重试。', 'Не удалось подключиться. Проверьте интернет и повторите попытку.');
  }
  return msg || (tx(lang, 'Bir şeyler ters gitti.', 'Something went wrong.', 'Etwas ist schiefgelaufen.', 'Tiştek şaş çû.', '出了点问题。', 'Что-то пошло не так.'));
}
