// Hesap silindikten sonra bu cihazdaki yerel kopyanın temizlenmesi. Silme sırasında uygulama durumu sürekli yerel depoya yazıldığından
// (STORAGE_KEY) doğrudan silmek işe yaramaz; bunun yerine bir işaret konur, sayfa yenilenir ve temizlik uygulama durumu OKUNMADAN ÖNCE,
// modül yüklenirken yapılır. Dil tercihi korunur.
import { STORAGE_KEY } from './constants.js';

const FLAG = 'core_wipe_v1';
const NOTICE = 'core_deleted_v1';

const store = (name) => {
  try {
    return typeof window !== 'undefined' ? window[name] : null;
  } catch (err) {
    return null;
  }
};

export function requestWipe(session = store('sessionStorage')) {
  try {
    session.setItem(FLAG, '1');
    return true;
  } catch (err) {
    return false;
  }
}

// Bekleyen temizlik varsa yapar. Dönüş: yapıldı mı
export function applyPendingWipe(local = store('localStorage'), session = store('sessionStorage')) {
  try {
    if (!session || !local || session.getItem(FLAG) !== '1') return false;
    session.removeItem(FLAG);
    let lang = '';
    try {
      const v = JSON.parse(local.getItem(STORAGE_KEY) || 'null');
      if (v && typeof v.lang === 'string') lang = v.lang;
    } catch (err) {}
    // Ana durum anahtarı ve uygulamanın tüm "core_" ile başlayan yerel kayıtları (koleksiyon, oturum, hatırlatıcılar, tercihler…)
    const keys = [STORAGE_KEY];
    for (let i = 0; i < local.length; i++) {
      const k = local.key(i);
      if (k && k.startsWith('core_')) keys.push(k);
    }
    for (const k of keys) local.removeItem(k);
    session.removeItem('core_friend_v1');
    if (lang) local.setItem(STORAGE_KEY, JSON.stringify({ lang }));
    session.setItem(NOTICE, '1');
    return true;
  } catch (err) {
    return false;
  }
}

// "Hesabın silindi" bilgisi yenilemeden sonra bir kez gösterilir
export function consumeDeletedNotice(session = store('sessionStorage')) {
  try {
    if (!session || session.getItem(NOTICE) !== '1') return false;
    session.removeItem(NOTICE);
    return true;
  } catch (err) {
    return false;
  }
}

// Modül yüklenirken (uygulama durumu okunmadan önce) çalışır
applyPendingWipe();
