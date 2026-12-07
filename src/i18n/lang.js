// Desteklenen diller ve çeviri yardımcıları (React/DOM bilmez; Node'da test edilebilir).
//
// Yedek zinciri: çevrilmemiş bir metin için Almanca, Çince ve Rusça → İngilizce, Kürtçe → Türkçe gösterilir
// (Kürtçe konuşanların çoğu Türkiye'dedir). Testler her metnin altı dilde de bulunduğunu doğrular, bu zincir yalnızca sigortadır.

export const LANGS = [
  { id: 'tr', label: 'TÜRKÇE', locale: 'tr-TR' },
  { id: 'en', label: 'ENGLISH', locale: 'en-US' },
  { id: 'de', label: 'DEUTSCH', locale: 'de-DE' },
  { id: 'ku', label: 'KURDÎ', locale: 'ku' },
  // `html`: <html lang> değeri. Çincede 'zh-CN' (Basitleştirilmiş) yazılır ki tarayıcı doğru yazı tipi/biçim varyantını seçsin.
  { id: 'zh', label: '中文', locale: 'zh-CN', html: 'zh-CN' },
  { id: 'ru', label: 'РУССКИЙ', locale: 'ru-RU' }
];

export const LANG_IDS = LANGS.map((l) => l.id);

export const normalizeLang = (lang, fallback = 'tr') => (LANG_IDS.includes(lang) ? lang : fallback);

// Tarayıcı dil listesinden (navigator.languages) desteklediğimiz ilk dili seçer. Yalnızca kayıtlı dil yokken (ilk ziyaret) kullanılır;
// kullanıcı seçimi her zaman önceliklidir. Liste doluyken hiçbiri desteklenmiyorsa ortak dil 'en'; liste boşsa `fallback`.
// Kürtçe yalnızca Kurmancî (Latin): 'ku' ve 'kmr' kabul edilir, Arap yazılı Soranî ('ckb', 'ku-Arab') atlanır.
// Çincede geleneksel yazı etiketleri (zh-TW, zh-HK, zh-Hant) atlanır; çünkü çevirimiz Basitleştirilmiş Çincedir.
export function detectLang(list, fallback = 'tr') {
  const arr = (Array.isArray(list) ? list : [list]).filter((x) => typeof x === 'string' && x.trim());
  for (const raw of arr) {
    const tag = raw.trim().toLowerCase().replace(/_/g, '-');
    const [primary, ...rest] = tag.split('-');
    if (primary === 'tr' || primary === 'en' || primary === 'de' || primary === 'ru') return primary;
    if (primary === 'kmr') return 'ku';
    if (primary === 'ku' && !rest.includes('arab')) return 'ku';
    if (primary === 'zh' && !rest.some((p) => p === 'hant' || p === 'tw' || p === 'hk' || p === 'mo')) return 'zh';
  }
  return arr.length ? 'en' : fallback;
}

export const localeOf = (lang) => (LANGS.find((l) => l.id === lang) || LANGS[0]).locale;

export const htmlLangOf = (lang) => { const l = LANGS.find((x) => x.id === lang) || LANGS[0]; return l.html || l.id; };

// İki dilli eski kodlar için "temel dil": Almanca, Çince ve Rusça İngilizceye, Kürtçe Türkçeye düşer
export const baseLang = (lang) => (lang === 'en' || lang === 'de' || lang === 'zh' || lang === 'ru' ? 'en' : 'tr');

// Satır içi metin seçici: tx(lang, tr, en, de, ku, zh, ru). Eksik de/zh/ru → en, eksik ku → tr.
export function tx(lang, tr, en, de, ku, zh, ru) {
  if (lang === 'en') return en;
  if (lang === 'de') return de ?? en;
  if (lang === 'ku') return ku ?? tr;
  if (lang === 'zh') return zh ?? en;
  if (lang === 'ru') return ru ?? en;
  return tr;
}

// Dile göre bir nesneden ({ tr, en, de, ku }) seç; yedek zinciri aynı
export function pickByLang(map, lang) {
  if (!map) return '';
  const order = lang === 'de' || lang === 'zh' || lang === 'ru' ? [lang, 'en', 'tr'] : lang === 'ku' ? ['ku', 'tr', 'en'] : lang === 'en' ? ['en', 'tr'] : ['tr', 'en'];
  for (const k of order) if (map[k] != null) return map[k];
  return '';
}

// ---- Tarih biçimleri -------------------------------------------------------------------------------------------------
// Kürtçe (Kurmancî) için tarayıcıya güvenmeyiz: bazı tarayıcılar 'ku' yerel ayarını desteklemez ve sessizce İngilizceye düşer.
const KU_DAYS_LONG = ['yekşem', 'duşem', 'sêşem', 'çarşem', 'pêncşem', 'în', 'şemî'];
const KU_DAYS_SHORT = ['yek', 'duş', 'sêş', 'çar', 'pên', 'în', 'şem'];
const KU_MONTHS_LONG = ['rêbendan', 'reşemî', 'adar', 'avrêl', 'gulan', 'pûşper', 'tîrmeh', 'gelawêj', 'rezber', 'kewçêr', 'sermawez', 'berfanbar'];
const KU_MONTHS_SHORT = ['rêb', 'reş', 'ada', 'avr', 'gul', 'pûş', 'tîr', 'gel', 'rez', 'kew', 'ser', 'ber'];

// Desteklenen seçenekler: weekday, month ('short'|'long'), day, year ('numeric'). Diğer diller Intl'e gider.
export function formatDate(date, lang, opts = {}) {
  const d = date instanceof Date ? date : new Date(date);
  if (lang !== 'ku') return d.toLocaleDateString(localeOf(lang), opts);
  const wd = opts.weekday ? (opts.weekday === 'long' ? KU_DAYS_LONG : KU_DAYS_SHORT)[d.getDay()] : '';
  const mo = opts.month && opts.month !== 'numeric' && opts.month !== '2-digit' ? (opts.month === 'long' ? KU_MONTHS_LONG : KU_MONTHS_SHORT)[d.getMonth()] : '';
  const parts = [];
  if (opts.day) parts.push(String(d.getDate()));
  if (mo) parts.push(mo);
  if (opts.year) parts.push(String(d.getFullYear()));
  const body = parts.join(' ');
  if (wd && body) return `${wd}, ${body}`;
  return wd || body;
}

// Ondalık ayracı: Almanca, Kürtçe ve Rusçada virgül (3,6), Türkçe/İngilizcede mevcut gösterim korunur (3.6)
export const decimal = (n, lang) => String(n).replace('.', lang === 'de' || lang === 'ku' || lang === 'ru' ? ',' : '.');
// Saat metni: "3,6 h" (de/ku/ru'da boşluk, Çince/Türkçe/İngilizcede bitişik) — birim dile göre (sa / h / st / 小时 / ч)
export const hoursText = (n, lang) => `${decimal(n, lang)}${lang === 'de' || lang === 'ku' || lang === 'ru' ? '\u00a0' : ''}${tx(lang, 's', 'h', 'h', 'st', '小时', 'ч')}`;

// Sayı biçimi (binlik ayracı). Kürtçe için nokta (Türkçe ile aynı) kullanılır.
export const formatNumber = (n, lang) => Number(n).toLocaleString(lang === 'ku' ? 'tr-TR' : localeOf(lang));
