// Uygulama Google Play'den (Trusted Web Activity) mı açıldı? TWA siteyi Chrome üzerinden açar ve ilk yüklemede
// document.referrer "android-app://<paket adı>" olur. AdSense kuralları, AdSense reklamlarının uygulama içinde (listelenen
// resmî yollar dışında) gösterilmesini kısıtladığı için Play sürümünde site reklamı gösterilmez; tarayıcıdaki site etkilenmez.
// Sonuç yalnızca oturum depolamasında (sessionStorage) tutulur: TWA ile Chrome aynı yerel depolamayı paylaştığından kalıcı bir işaret tarayıcıyı da etkilerdi.
const KEY = 'core_twa_v1';

export const isTwaReferrer = (ref) => typeof ref === 'string' && /^android-app:\/\/[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+/i.test(ref);

export function detectTwa(referrer, storage) {
  try {
    if (storage && storage.getItem(KEY) === '1') return true;
  } catch (err) {}
  if (!isTwaReferrer(referrer)) return false;
  try {
    if (storage) storage.setItem(KEY, '1');
  } catch (err) {}
  return true;
}

let cached = null;
export function isTwa() {
  if (cached !== null) return cached;
  if (typeof document === 'undefined') return false;
  let storage = null;
  try {
    storage = window.sessionStorage;
  } catch (err) {}
  cached = detectTwa(document.referrer, storage);
  return cached;
}

// Açılışta bir kez değerlendirilir: referrer yalnızca ilk yüklemede güvenilirdir, işaret oturum depolamasına bu sırada yazılır
isTwa();
