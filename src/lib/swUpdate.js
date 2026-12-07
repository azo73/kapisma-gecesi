// "Yeni sürüm hazır" uyarısı (saf yardımcılar + tarayıcıya dokunan ince bir sarmalayıcı).
//
// Neden: Kurulu uygulama (PWA) günlerce açık kalabilir; yeni sürüm yayınlanınca servis çalışanı değişir ama sayfadaki kod eskidir.
// Dikkat: sayfa yeni yüklendiyse (ağ-önce açılış taze kod getirir) servis çalışanı değişimi UYARI GEREKTİRMEZ. Bu yüzden değişim
// olunca sw.js'in sürümü okunur ve sayfanın derleme kimliğiyle (index.html'deki <meta name="core-build">) karşılaştırılır;
// yalnızca farklıysa uyarı gösterilir. Yenileme otomatik yapılmaz, kullanıcı düğmeye basar (çalışan odak oturumu yenilemeden sonra geri yüklenir).
export const SW_VERSION_RE = /const VERSION = '([^']+)';/;

export const swVersionOf = (text) => {
  const m = SW_VERSION_RE.exec(String(text || ''));
  return m ? m[1] : '';
};

// postbuild sw.js sürümünün SONUNA derleme kimliğini ekler: "core-v3-<kimlik>"; sayfanın kimliği aynıysa sayfa günceldir.
export const isStaleBuild = (swText, buildId) => {
  const v = swVersionOf(swText);
  const id = String(buildId || '').trim();
  if (!v || !id) return false; // bilinmiyorsa uyarma (yanlış alarm vermektense sessiz kal)
  return !(v === id || v.endsWith('-' + id));
};

export const pageBuildId = () => {
  try {
    const el = document.querySelector('meta[name="core-build"]');
    return el ? el.getAttribute('content') || '' : '';
  } catch (err) {
    return '';
  }
};

// Servis çalışanı değiştiğinde (ilk kurulum hariç) bir kez, sayfa gerçekten eskiyse onUpdate çağrılır. Dönüş: temizleme işlevi.
export function watchSwUpdate(onUpdate) {
  try {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return () => {};
    const sw = navigator.serviceWorker;
    const had = Boolean(sw.controller);
    let done = false;
    const handler = async () => {
      if (!had || done) return; // ilk kurulumda (denetleyici yoktu) uyarı yok
      try {
        const res = await fetch('/sw.js', { cache: 'no-store' });
        if (!res.ok) return;
        if (isStaleBuild(await res.text(), pageBuildId())) {
          done = true;
          onUpdate();
        }
      } catch (err) {}
    };
    sw.addEventListener('controllerchange', handler);
    return () => sw.removeEventListener('controllerchange', handler);
  } catch (err) {
    return () => {};
  }
}
