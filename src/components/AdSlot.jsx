import React, { useEffect, useRef, useState } from 'react';
import { ADSENSE_CLIENT, ADSENSE_SLOT_APP } from '../lib/adsConfig.js';
import { adsenseScriptSrc } from '../lib/adsense.js';
import { tx } from '../i18n/lang.js';
import { isTwa } from '../lib/twa.js';

// Uygulama içi tek reklam alanı. VITE_ADSENSE_CLIENT ve VITE_ADSENSE_SLOT_APP tanımlı değilse hiçbir şey çizmez ve
// hiçbir betik yüklemez. Yalnızca düğme içermeyen, sakin ekranların altında kullanılır (yanlışlıkla tıklamayı önlemek
// AdSense politikası gereği); odak sayacı ve odalarda yer almaz.
let scriptPromise = null;
function loadAdsenseScript() {
  if (typeof document === 'undefined') return Promise.reject(new Error('no document'));
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-core-adsense]');
    if (existing) return resolve();
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = adsenseScriptSrc(ADSENSE_CLIENT);
    s.setAttribute('data-core-adsense', '1');
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null; // reklam engelleyici vb.: sonraki denemede yeniden dene
      s.remove();
      reject(new Error('adsense blocked'));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export default function AdSlot({ lang = 'tr' }) {
  const insRef = useRef(null);
  const [failed, setFailed] = useState(false);
  // Play Store (TWA) sürümünde reklam gösterilmez (AdSense uygulama içi kısıtı); tarayıcıdaki site etkilenmez
  const enabled = Boolean(ADSENSE_CLIENT && ADSENSE_SLOT_APP) && !isTwa();

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    loadAdsenseScript()
      .then(() => {
        if (!alive || !insRef.current || insRef.current.dataset.pushed) return;
        insRef.current.dataset.pushed = '1';
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [enabled]);

  if (!enabled || failed) return null;
  return (
    <div data-testid="ad-slot" className="w-full">
      <p className="mb-1 text-center text-[9px] uppercase tracking-widest text-slate-500">{tx(lang, 'Reklam', 'Advertisement', 'Werbung', 'Reklam', '广告', 'Реклама')}</p>
      <ins
        ref={insRef}
        className="adsbygoogle block overflow-hidden rounded-xl"
        style={{ display: 'block', minHeight: 90 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={ADSENSE_SLOT_APP}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
