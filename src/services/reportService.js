// Bildirim gönderme (Google Play kullanıcı içeriği politikası). Belge: reports/{bildiren}_{tür}_{hedef}; kurallar yalnızca oluşturmaya izin verir.
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase.js';
import { buildReport, hasReported, markReported } from '../lib/moderation.js';

// Dönüş: { ok: true } | { ok: false, reason: 'invalid' | 'already' | 'failed' }
export async function submitReport(input, uid) {
  const rep = buildReport(input, uid);
  if (!rep) return { ok: false, reason: 'invalid' };
  if (hasReported(rep.data.type, rep.data.targetId)) return { ok: false, reason: 'already' };
  try {
    await setDoc(doc(db, 'reports', rep.id), rep.data);
  } catch (err) {
    console.warn('Bildirim gönderilemedi:', err?.code || err);
    return { ok: false, reason: 'failed' };
  }
  markReported(rep.data.type, rep.data.targetId);
  return { ok: true };
}
