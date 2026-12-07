// Anında (push) bildirim istemcisi: izin → FCM anahtarı → pushSubs/{uid} aboneliği. Tarayıcıya özgüdür; kurallar ve zamanlar
// src/lib/pushSlots.js'te (saf, testli). Sunucu tarafı: worker-push/. Özellik, VITE_FIREBASE_VAPID_KEY yoksa tamamen kapalıdır.
import { app } from '../firebase.js';
import { savePushSub, deletePushSub } from '../services/coreSync.js';
import { PUSH_VAPID_KEY, PUSH_ON } from './pushConfig.js';
import { buildSubDoc } from './pushSlots.js';

export { PUSH_ON };
const PREF_KEY = 'core_push_v1'; // { on: true, sig: 'son yazılan belgenin özeti' }

export const loadPushPref = () => {
  try {
    const v = JSON.parse(localStorage.getItem(PREF_KEY) || 'null');
    return v && v.on === true ? { on: true, sig: typeof v.sig === 'string' ? v.sig : '' } : { on: false, sig: '' };
  } catch (err) {
    return { on: false, sig: '' };
  }
};
export const savePushPref = (p) => {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({ on: Boolean(p.on), sig: p.sig || '' }));
  } catch (err) {}
};

export const browserTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch (err) {
    return '';
  }
};

// Bu tarayıcıda Web Push mümkün mü? (iPhone'da yalnızca ana ekrana eklenmiş uygulamada)
export async function pushSupported() {
  try {
    if (!PUSH_ON || typeof window === 'undefined' || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return false;
    const { isSupported } = await import('firebase/messaging');
    return await isSupported();
  } catch (err) {
    return false;
  }
}

async function fcmToken() {
  const { getMessaging, getToken } = await import('firebase/messaging');
  // Hizmet işçisi kaydı yoksa (ör. kayıt engellenmişse) ready hiç çözülmez: süre sınırı koyulur
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('sw-timeout')), 8000))]);
  const token = await getToken(getMessaging(app), { vapidKey: PUSH_VAPID_KEY, serviceWorkerRegistration: reg });
  if (!token) throw new Error('no-token');
  return token;
}

// Abonelik belgesini (yeniden) yazar. Tercih/dil/saat dilimi değişmediyse yazmaz (sig karşılaştırması). Dönüş: { ok, sig }
export async function syncPush({ uid, prefs, lang, prevSig = '', force = false }) {
  const tz = browserTz();
  if (!uid || !tz) return { ok: false, sig: prevSig };
  const token = await fcmToken();
  const doc = buildSubDoc({ token, prefs, lang, tz, nowMs: Date.now() });
  const sig = JSON.stringify([doc.token, doc.tz, doc.lang, doc.prefs, doc.slots]);
  if (!force && sig === prevSig) return { ok: true, sig };
  await savePushSub(uid, doc);
  return { ok: true, sig };
}

// Kapatma: sunucu kaydı ve cihaz anahtarı silinir (best effort; hata fırlatmaz)
export async function disablePush(uid) {
  try {
    if (uid) await deletePushSub(uid);
  } catch (err) {}
  try {
    if (PUSH_ON && 'serviceWorker' in navigator) {
      const { getMessaging, deleteToken } = await import('firebase/messaging');
      await deleteToken(getMessaging(app));
    }
  } catch (err) {}
}
