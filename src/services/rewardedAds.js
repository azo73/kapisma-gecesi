import { isTwa } from "../lib/twa.js";

const REWARDED_SLOT_ID = import.meta.env.VITE_GPT_REWARDED_SLOT || "";

export function isRealAdConfigured() {
  return Boolean(REWARDED_SLOT_ID.trim());
}

// "12 saatliğine dene (reklam izle)" düğmesi yalnızca gerçek reklam slotu tanımlıyken görünür.
// Slot yokken demo akışı herkese bedava deneme verdiği için varsayılan olarak kapalıdır;
// geliştirme/demo için .env içine VITE_ADS_DEMO=1 yazılabilir.
const ADS_DEMO = String(import.meta.env.VITE_ADS_DEMO || "").trim() === "1";
// Google Play (TWA) sürümünde reklam gösterilmez (Play "Reklam içeriyor mu: Hayır" beyanı): slot tanımlı olsa bile deneme düğmesi çıkmaz.
export function isTrialAvailable() {
  if (isTwa()) return false;
  return isRealAdConfigured() || ADS_DEMO;
}

// GPT betiği yalnızca reklam gerçekten istendiğinde yüklenir. Önceden index.html'de her ziyarette yükleniyordu:
// sayfayı yavaşlatıyor ve reklam slotu tanımlı olmasa bile üçüncü taraf çerezi/isteği oluşturuyordu.
const GPT_SRC = 'https://securepubads.g.doubleclick.net/tag/js/gpt.js';
let gptPromise = null;
function loadGpt() {
  if (gptPromise) return gptPromise;
  gptPromise = new Promise((resolve, reject) => {
    if (typeof document === 'undefined') return reject(new Error('no-document'));
    if (document.querySelector('script[src="' + GPT_SRC + '"]')) return resolve();
    const el = document.createElement('script');
    el.async = true;
    el.src = GPT_SRC;
    el.onload = () => resolve();
    el.onerror = () => {
      gptPromise = null; // reklam engelleyici vb.: sonraki denemede yeniden dene
      reject(new Error('gpt-load-failed'));
    };
    document.head.appendChild(el);
  });
  return gptPromise;
}

/**
 * Google Web Rewarded Ad (GPT) gösterir.
 * VITE_GPT_REWARDED_SLOT tanımlı değilse 3 saniyelik demo akışına düşer.
 * @param {(progress: number) => void} onDemoProgress
 * @returns {Promise<{ granted: boolean, reason?: string }>}
 */
export function showRewardedAd(onDemoProgress) {
  // Gerçek GPT slotu henüz tanımlı değilse mevcut 3 saniyelik önizleme çalışır
  if (!isRealAdConfigured()) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const duration = 3000;
      const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
        onDemoProgress?.(pct);

        if (elapsed >= duration) {
          clearInterval(interval);
          resolve({ granted: true });
        }
      }, 100);
    });
  }

  // Gerçek Google Web Rewarded Ad (GPT) akışı
  return new Promise((resolve) => {
    window.googletag = window.googletag || { cmd: [] };
    let settled = false;
    let granted = false;
    let rewardedSlot = null;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      if (rewardedSlot && window.googletag?.destroySlots) {
        try {
          window.googletag.destroySlots([rewardedSlot]);
        } catch (e) {}
      }
      resolve(result);
    };

    // Reklam 10 saniye içinde yüklenmezse kilidi aç
    const timeout = setTimeout(() => {
      finish({ granted: false, reason: "timeout" });
    }, 10000);

    // Betiği yükle; engellenmişse 10 sn beklemeden hemen bildir
    loadGpt().catch(() => {
      clearTimeout(timeout);
      finish({ granted: false, reason: "load_failed" });
    });

    window.googletag.cmd.push(() => {
      const gpt = window.googletag;
      rewardedSlot = gpt.defineOutOfPageSlot(
        REWARDED_SLOT_ID,
        gpt.enums.OutOfPageFormat.REWARDED
      );

      if (!rewardedSlot) {
        clearTimeout(timeout);
        finish({ granted: false, reason: "unsupported" });
        return;
      }

      rewardedSlot.addService(gpt.pubads());

      const onReady = (evt) => {
        if (evt.slot !== rewardedSlot) return;
        clearTimeout(timeout);
        evt.makeRewardedVisible();
      };

      const onGranted = (evt) => {
        if (evt.slot !== rewardedSlot) return;
        granted = true;
      };

      const onClosed = (evt) => {
        if (evt.slot !== rewardedSlot) return;
        clearTimeout(timeout);
        gpt.pubads().removeEventListener("rewardedSlotReady", onReady);
        gpt.pubads().removeEventListener("rewardedSlotGranted", onGranted);
        gpt.pubads().removeEventListener("rewardedSlotClosed", onClosed);
        finish({ granted, reason: granted ? "ok" : "closed_early" });
      };

      gpt.pubads().addEventListener("rewardedSlotReady", onReady);
      gpt.pubads().addEventListener("rewardedSlotGranted", onGranted);
      gpt.pubads().addEventListener("rewardedSlotClosed", onClosed);

      gpt.enableServices();
      gpt.display(rewardedSlot);
    });
  });
}