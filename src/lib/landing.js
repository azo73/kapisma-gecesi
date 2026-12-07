// Tanıtım ana sayfası kararı (saf yardımcılar; tarayıcıya yalnızca try/catch içinde dokunur).
//
// Kural: tanıtım sayfası YALNIZCA ilk kez gelen, tarayıcıdan açan, hiçbir kayıtlı verisi olmayan ziyaretçiye gösterilir.
//   - Kayıtlı uygulama verisi olan (geri dönen) kullanıcı doğrudan uygulamayı görür.
//   - Ana ekrana eklenmiş uygulama (standalone) ve Google Play (TWA) hiçbir zaman tanıtım sayfası görmez.
//   - Oda/arkadaş davet bağlantısıyla gelen doğrudan uygulamaya gider.
//   - "Başla" ya da "Giriş yap" denince işaret yazılır; bir daha gösterilmez.
// Kapatma anahtarı: derleme değişkeni VITE_LANDING=0 (tanıtım sayfası hiç gösterilmez).
import { STORAGE_KEY } from './constants.js';
import { normalizeLang } from '../i18n/lang.js';

export const LANDING_SEEN_KEY = 'core_landing_seen_v1';
export const LANDING_LANG_KEY = 'core_landing_lang_v1';
export const OPEN_AUTH_KEY = 'core_open_auth_v1';

export const landingEnabled = (envVal) => String(envVal ?? '') !== '0';

// Adres, uygulamaya özel bir amaç taşıyor mu? (oda ya da arkadaş daveti, ya da açıkça ?app)
export function hasAppIntent(search) {
  try {
    const p = new URLSearchParams(search || '');
    return p.has('room') || p.has('friend') || p.has('app');
  } catch (err) {
    return false;
  }
}

export function shouldShowLanding({ enabled, hasState, seen, standalone, twa, search }) {
  if (!enabled || hasState || seen || standalone || twa) return false;
  return !hasAppIntent(search);
}

const safe = (fn, fallback) => {
  try {
    return fn();
  } catch (err) {
    return fallback;
  }
};

// Tarayıcıdan kararı toplar (testlerde parçalar ayrı ayrı sınanır)
export function decideLanding({ envVal, twa } = {}) {
  if (typeof window === 'undefined') return false;
  return shouldShowLanding({
    enabled: landingEnabled(envVal),
    hasState: safe(() => localStorage.getItem(STORAGE_KEY) !== null, false),
    seen: safe(() => localStorage.getItem(LANDING_SEEN_KEY) === '1', false),
    standalone: safe(() => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true, false),
    twa: Boolean(twa),
    search: safe(() => window.location.search, '')
  });
}

export const markLandingSeen = () => safe(() => localStorage.setItem(LANDING_SEEN_KEY, '1'), undefined);

// Tanıtım sayfasında seçilen dil (uygulama ilk açılışta bunu tarayıcı dilinin önüne koyar)
export const saveLandingLang = (lang) => safe(() => localStorage.setItem(LANDING_LANG_KEY, normalizeLang(lang)), undefined);
export const readLandingLang = () => safe(() => {
  const v = localStorage.getItem(LANDING_LANG_KEY);
  return v ? normalizeLang(v, '') : '';
}, '');

// "Giriş yap" seçilirse uygulama açılınca giriş penceresi bir kez açılır. Okuma yan etkisizdir (React geliştirme kipinde
// başlangıç işlevini iki kez çağırabilir); işaret açılıştan sonra clearOpenAuth ile silinir.
export const requestOpenAuth = () => safe(() => sessionStorage.setItem(OPEN_AUTH_KEY, '1'), undefined);
export const peekOpenAuth = () => safe(() => sessionStorage.getItem(OPEN_AUTH_KEY) === '1', false);
export const clearOpenAuth = () => safe(() => sessionStorage.removeItem(OPEN_AUTH_KEY), undefined);

// Rehber ve araç sayfalarının adresleri (Kürtçe kullananlar Türkçe sayfalara gider; araçlar yalnızca Türkçe)
const GUIDE_PATH = { tr: '/rehber/', ku: '/rehber/', en: '/en/guides/', de: '/de/guides/', zh: '/zh/guides/', ru: '/ru/guides/' };
export const guidesPathFor = (lang) => GUIDE_PATH[lang] || GUIDE_PATH.tr;
const TOOLS_PATH = { tr: '/arac/', ku: '/arac/' };
export const toolsPathFor = (lang) => TOOLS_PATH[lang] || '';
