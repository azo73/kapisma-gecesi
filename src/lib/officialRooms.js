// Resmî odalar ve "çalışma arkadaşı" botları.
//
// Sunucu gerektirmez: botların durumu saatten ve sabit tohumlardan hesaplanır, bu yüzden aynı anda
// herkes aynı odayı görür ve sayfa yenilense de bot "ışınlanmaz". Odalar Firestore'da bir belge değildir;
// yalnızca gerçek üyelerin kendi üye belgeleri (rooms/{kod}/members/{uid}) yazılır.
//
// Şeffaflık: otomatik üyeler arayüzde her zaman sade bir "CORE" rozetiyle işaretlenir (isBot: true), profil kartında
// "otomatik hesap" yazar ve gerçek üye sayılmaz;
// grup XP bonusu yalnızca iki ya da daha fazla GERÇEK kişi aynı odadayken verilir.
//
// Bu dosya saf fonksiyonlardan oluşur (tarayıcıdan bağımsız, Node ile test edilebilir).

import { AURAS_DATA } from '../data/auras.js';
import { roomText } from '../i18n/dataNames.js';
import { baseLang } from '../i18n/lang.js';

const MIN = 60 * 1000;
const DAY_MS = 24 * 60 * MIN;

// Ortak oda ritmi: her saatin ilk 50 dakikası odak, son 10 dakikası mola.
export const RHYTHM_FOCUS_MINS = 50;
export const RHYTHM_BREAK_MINS = 10;

// Gerçek bir üyenin bu süre içinde canlılık sinyali yoksa listeden gizlenir (sekmeyi kapatıp gidenler).
export const REAL_MEMBER_FRESH_MS = 10 * MIN;

export const OFFICIAL_ROOMS = [
  {
    code: 'YKS-SAY',
    name: 'YKS Sayısal',
    desc: {
      tr: 'TYT + AYT Matematik, Fizik, Kimya, Biyoloji. Sessiz ve düzenli: 50 dk odak, 10 dk mola.',
      en: 'YKS (Turkish university entrance exam) · TYT + AYT Math, Physics, Chemistry, Biology. 50 min focus, 10 min break.'
    },
    bots: ['elifnaz', 'mert.a', 'zeynepd', 'burakt06', 'aysenur_', 'emre.say', 'defne34', 'kaanb', 'selinozt', 'canemre', 'doga.m26', 'efe_l'],
    bios: {
      tr: ['Hedef: Tıp', 'Hedef: Bilgisayar Müh.', 'Hedef: Elektrik-Elektronik', 'Hedef: Diş Hekimliği', 'Hedef: Makine Müh.', '2026 · ilk 10 bine', 'Matematik sevdalısı', 'Günde 6 saat, aksatmadan', 'Her cumartesi deneme', 'Fizikle barışıyorum'],
      en: ['Goal: Medicine', 'Goal: Computer Eng.', 'Goal: Electrical Eng.', 'Goal: Dentistry', 'Goal: Mechanical Eng.', '2026 · top 10k', 'Math enthusiast', '6 hours a day, no excuses', 'Mock exam every Saturday', 'Making peace with physics']
    },
    // Sabahları da birkaç kişi çalışsın
    force: { 0: 'mid', 3: 'mid', 8: 'early' },
    tasks: {
      tr: ['TYT Matematik · problemler', 'AYT Matematik · türev', 'Fizik · vektörler', 'Kimya · mol kavramı', 'Biyoloji · hücre', 'Geometri · üçgenler', 'Deneme analizi', 'Fizik · elektrik'],
      en: ['TYT Math · word problems', 'AYT Math · derivatives', 'Physics · vectors', 'Chemistry · the mole', 'Biology · the cell', 'Geometry · triangles', 'Mock exam review', 'Physics · electricity']
    }
  },
  {
    code: 'YKS-SOZ',
    name: 'YKS Sözel',
    desc: {
      tr: 'Edebiyat, Tarih, Coğrafya, Felsefe. Sakin tempo: 50 dk odak, 10 dk mola.',
      en: 'YKS (Turkish university entrance exam) · Literature, History, Geography, Philosophy. 50 min focus, 10 min break.'
    },
    bots: ['gizem.a', 'oguzk', 'merve_c', 'yigit.d', 'busetas', 'ardayy', 'nazli.s', 'tuna_b', 'irem.g', 'duruv'],
    bios: {
      tr: ['Hedef: Hukuk', 'Hedef: Psikoloji', 'Hedef: Öğretmenlik', 'Hedef: Gazetecilik', 'Hedef: Tarih bölümü', '2026 · paragraf canavarı', 'Edebiyat aşığı', 'Günde 5 saat', 'Deneme günü pazar', 'Hedef: Siyaset Bilimi'],
      en: ['Goal: Law', 'Goal: Psychology', 'Goal: Teaching', 'Goal: Journalism', 'Goal: History', '2026 · paragraph hunter', 'Literature lover', '5 hours a day', 'Mock exam on Sundays', 'Goal: Political Science']
    },
    tasks: {
      tr: ['Edebiyat · Divan şiiri', 'Tarih · Osmanlı kuruluş', 'Coğrafya · iklim', 'Felsefe · bilgi felsefesi', 'Türkçe · paragraf', 'Din Kültürü · tekrar', 'Deneme çözümü', 'Edebiyat · dil bilgisi'],
      en: ['Literature · Divan poetry', 'History · Ottoman rise', 'Geography · climate', 'Philosophy · epistemology', 'Turkish · reading passages', 'Religion · review', 'Mock exam', 'Literature · grammar']
    }
  },
  {
    code: 'YKS-EA',
    name: 'YKS Eşit Ağırlık',
    desc: {
      tr: 'Matematik + Edebiyat + Tarih + Coğrafya. Dengeli çalışma: 50 dk odak, 10 dk mola.',
      en: 'YKS (Turkish university entrance exam) · Math + Literature + History + Geography. 50 min focus, 10 min break.'
    },
    bots: ['ece.m', 'ali_r', 'damla.u', 'berk.h', 'yagmur_s', 'onurp', 'ceren.l', 'kerem_v', 'pinarz', 'nehir.i'],
    bios: {
      tr: ['Hedef: İşletme', 'Hedef: Hukuk', 'Hedef: İktisat', 'Hedef: Psikoloji', 'Hedef: Uluslararası İlişkiler', '2026 · EA yolcusu', 'Matematik de edebiyat da', 'Günde 6 saat', 'Hedef: Öğretmenlik', 'Hedef: Kamu Yönetimi'],
      en: ['Goal: Business', 'Goal: Law', 'Goal: Economics', 'Goal: Psychology', 'Goal: International Relations', '2026 · on the EA track', 'Math and literature both', '6 hours a day', 'Goal: Teaching', 'Goal: Public Administration']
    },
    tasks: {
      tr: ['Matematik · fonksiyonlar', 'Edebiyat · Tanzimat', 'Tarih · Kurtuluş Savaşı', 'Coğrafya · nüfus', 'Türkçe · paragraf', 'Geometri · çember', 'Deneme çözümü', 'TYT Matematik · problemler'],
      en: ['Math · functions', 'Literature · Tanzimat era', 'History · War of Independence', 'Geography · population', 'Turkish · reading passages', 'Geometry · circles', 'Mock exam', 'TYT Math · word problems']
    }
  },
  {
    code: 'YDT',
    name: 'YDT',
    desc: {
      tr: 'Yabancı dil: kelime, gramer, okuma, çeviri. 50 dk odak, 10 dk mola.',
      en: 'YDT (Turkish university foreign-language exam) · vocabulary, grammar, reading, translation. 50 min focus, 10 min break.'
    },
    bots: ['ilgin.b', 'tahac', 'beyza_f', 'mina.k', 'doruka', 'su.oz', 'eren_n', 'aras.t', 'mirak', 'baris_o'],
    bios: {
      tr: ['Hedef: İngilizce Öğretmenliği', 'Hedef: Mütercim Tercümanlık', 'Hedef: Uluslararası İlişkiler', 'Hedef: İngiliz Dili Edebiyatı', 'Hedef: Turizm', 'Her gün 30 kelime', 'Okuma bende', 'Günde 4 saat', '2026 · YDT 80+ net', 'Dizilerle İngilizce'],
      en: ['Goal: English Teaching', 'Goal: Translation Studies', 'Goal: International Relations', 'Goal: English Literature', 'Goal: Tourism', '30 words every day', 'Reading is my thing', '4 hours a day', '2026 · YDT 80+ net', 'Learning through series']
    },
    // Bu odada bazı botlar akşam / gece çalışır (oda gece de tamamen boş kalmasın)
    force: { 2: 'afternoon', 4: 'evening', 5: 'owl', 6: 'mid', 8: 'mid' },
    tasks: {
      tr: ['Kelime çalışması', 'Reading · paragraf', 'Gramer · tenses', 'Cloze test', 'Çeviri çalışması', 'Deneme çözümü', 'Phrasal verbs', 'Diyalog tamamlama'],
      en: ['Vocabulary drills', 'Reading · passages', 'Grammar · tenses', 'Cloze test', 'Translation practice', 'Mock exam', 'Phrasal verbs', 'Dialogue completion']
    }
  },
  {
    code: 'GLOBAL',
    name: 'Küresel Odak',
    nameEn: 'Global Focus',
    global: true,
    desc: {
      tr: 'Dünyanın her yerinden herkese açık. Çalış, üret, öğren: 50 dk odak, 10 dk mola.',
      en: 'Open to everyone, everywhere. Study, work or create: 50 min focus, 10 min break.'
    },
    bots: ['maya.k', 'liam_r', 'yuki.s', 'sofia.m', 'arjun_p', 'lena.w', 'omar.h', 'chen.l', 'anna_v', 'diego.r', 'amara.o', 'noah_b', 'ella.j', 'ravi_m'],
    bios: {
      tr: ['Final haftası', 'Tezimi yazıyorum', 'Uzaktan çalışıyorum', 'Kod öğreniyorum', 'Okuma listesi: 12 kitap', 'Mülakata hazırlanıyorum', 'Gece vardiyası odağı', 'Yan projemi kuruyorum', 'Sınav haftası modu', 'Her seferinde bir seans'],
      en: ['Studying for finals', 'Writing my thesis', 'Remote work, quiet corner', 'Learning to code', 'Reading list: 12 books', 'Prepping for an interview', 'Night shift focus', 'Building a side project', 'Exam week mode', 'One session at a time']
    },
    // Dünyanın her saat diliminde (yerel saate göre) odada birileri olsun
    force: { 0: 'early', 1: 'mid', 2: 'afternoon', 3: 'evening', 4: 'owl', 5: 'mid', 6: 'afternoon', 7: 'evening', 8: 'owl', 9: 'early', 12: 'mid', 13: 'afternoon' },
    tasks: {
      tr: ['Tez · 3. bölüm', 'Problem seti', 'Okuma · makaleler', 'Proje planlama', 'Tekrar notları', 'Kodlama pratiği', 'Odaklı yazı çalışması', 'Bilgi kartları'],
      en: ['Thesis · chapter 3', 'Problem set', 'Reading · articles', 'Project planning', 'Revision notes', 'Coding practice', 'Focused writing', 'Flashcards']
    }
  },
  {
    code: 'DEEPWORK',
    name: 'Derin Çalışma',
    nameEn: 'Deep Work',
    global: true,
    desc: {
      tr: 'Yazarlar, üreticiler ve araştırmacılar için. Telefon uzakta, tek iş: 50 dk odak, 10 dk mola.',
      en: 'For writers, makers and researchers. Phone away, one task at a time: 50 min focus, 10 min break.'
    },
    bots: ['elena.v', 'kofi_a', 'hana.t', 'marco.b', 'priya.n', 'jonas_k', 'ines.c', 'tariq.m', 'sara.l', 'kenji_o', 'olga.d', 'leo_f', 'noor.a', 'finn_k'],
    bios: {
      tr: ['Roman yazıyorum', 'Doktora · literatür taraması', 'Serbest tasarımcı', 'Yazılım mühendisi', 'Araştırmacı', 'Çevirmen', 'Yarı zamanlı okuyorum', 'Telefon başka odada', 'Önce sabah sayfaları, sonra iş', 'Yan projemi yayına alıyorum'],
      en: ['Writing a novel', 'PhD · literature review', 'Freelance designer', 'Software engineer', 'Researcher', 'Translator', 'Studying part-time', 'Phone in another room', 'Morning pages, then work', 'Shipping a side project']
    },
    force: { 0: 'early', 1: 'early', 2: 'mid', 3: 'mid', 4: 'afternoon', 5: 'evening', 6: 'owl', 7: 'afternoon', 8: 'evening', 9: 'owl', 12: 'mid', 13: 'evening' },
    tasks: {
      tr: ['Taslak · bölüm', 'Literatür taraması', 'Tasarım · wireframe', 'Kod incelemesi', 'Derinlemesine okuma', 'Taslak çıkarma', 'Redaksiyon turu', 'Haftayı planlama'],
      en: ['Draft · chapter', 'Literature review', 'Design · wireframes', 'Code review', 'Deep reading', 'Outline', 'Editing pass', 'Planning the week']
    }
  },
  {
    code: 'LANGUAGE',
    name: 'Dil Öğrenenler',
    nameEn: 'Language Learners',
    global: true,
    desc: {
      tr: 'Her dilde kelime, gramer, dinleme ve konuşma pratiği. 50 dk odak, 10 dk mola.',
      en: 'Vocabulary, grammar, listening and speaking practice in any language. 50 min focus, 10 min break.'
    },
    bots: ['sakura.n', 'mateo_g', 'emma.l', 'ravi.s', 'fatima_z', 'lucas.d', 'mei.w', 'pablo_r', 'nina.k', 'ahmet_y', 'clara.b', 'jin_h', 'oksana.p', 'yuto_h'],
    bios: {
      tr: ['İspanyolca öğreniyorum', 'Japonca · N4 hedefi', 'Almanca B1', 'Seyahat için Fransızca', 'Sıfırdan Korece', 'IELTS hazırlığı', 'Günlük kelime serisi', 'Podcastlerle İtalyanca', 'Çince öğreniyorum', 'Poliglot adayı'],
      en: ['Learning Spanish', 'Japanese · N4 goal', 'German B1', 'French for travel', 'Korean from scratch', 'IELTS prep', 'Daily vocabulary streak', 'Italian with podcasts', 'Learning Mandarin', 'Polyglot in training']
    },
    force: { 0: 'early', 1: 'mid', 2: 'mid', 3: 'afternoon', 4: 'evening', 5: 'owl', 6: 'afternoon', 7: 'evening', 8: 'owl', 9: 'owl', 10: 'early', 12: 'mid', 13: 'afternoon' },
    tasks: {
      tr: ['Kelime tekrarı', 'Gramer alıştırmaları', 'Dinleme pratiği', 'Okuma · kısa hikâyeler', 'Konuşma pratiği', 'Günlük yazısı', 'Bilgi kartları', 'Podcast + not alma'],
      en: ['Vocabulary review', 'Grammar exercises', 'Listening practice', 'Reading · short stories', 'Speaking practice', 'Journal entry', 'Flashcards', 'Podcast + notes']
    }
  },
  {
    code: 'HEALTH',
    name: 'Sağlık Bilimleri',
    nameEn: 'Health Sciences',
    global: true,
    desc: {
      tr: 'Tıp, hemşirelik, eczacılık ve biyoloji öğrencileri için. Uzun çalışma günleri, düzenli ritim: 50 dk odak, 10 dk mola.',
      en: 'For medicine, nursing, pharmacy and biology students. Long study days, steady rhythm: 50 min focus, 10 min break.'
    },
    bots: ['amir.h', 'nora_h', 'tomas.p', 'aiko.m', 'sam_okoye', 'lucia.f', 'vik.r', 'hannah_t', 'yusuf.c', 'mia.j', 'andre_l', 'zainab.k', 'carla.s', 'dev_p'],
    bios: {
      tr: ['Tıp · 3. sınıf', 'Hemşirelik · sınav haftası', 'Eczacılık öğrencisi', 'Anatomi kartları', 'Yeterlilik sınavına hazırlanıyorum', 'Biyoloji okuyorum', 'Yakında klinik staj', 'Fizyoterapi öğrencisi', 'Diş hekimliği fakültesi', 'Kahve ve farmakoloji'],
      en: ['Med student · year 3', 'Nursing · exam week', 'Pharmacy student', 'Anatomy flashcards', 'Studying for boards', 'Biology major', 'Clinical rotation soon', 'Physiotherapy student', 'Dental school', 'Coffee and pharmacology']
    },
    force: { 0: 'early', 1: 'mid', 2: 'mid', 3: 'afternoon', 4: 'evening', 5: 'evening', 6: 'owl', 7: 'afternoon', 8: 'early', 9: 'owl', 12: 'mid', 13: 'afternoon' },
    tasks: {
      tr: ['Anatomi · üst ekstremite', 'Farmakoloji · ilaç sınıfları', 'Fizyoloji · kalp', 'Biyokimya · metabolizma', 'Soru çözümü', 'Patoloji · tekrar', 'Mikrobiyoloji · bakteriler', 'Bilgi kartları'],
      en: ['Anatomy · upper limb', 'Pharmacology · drug classes', 'Physiology · the heart', 'Biochemistry · metabolism', 'Practice questions', 'Pathology · review', 'Microbiology · bacteria', 'Flashcards']
    }
  }
];

const BY_CODE = new Map(OFFICIAL_ROOMS.map((r) => [r.code, r]));

const normCode = (code) => String(code || '').trim().toUpperCase();

export const isOfficialCode = (code) => BY_CODE.has(normCode(code));

// Odanın görünen adı: uluslararası odalarda dile göre çevrilir; YKS/YDT adları her dilde aynıdır.
export const officialName = (code, lang = 'tr') => {
  const r = BY_CODE.get(normCode(code));
  return r ? roomText(r.code, 'name', { tr: r.name, en: r.nameEn || r.name }, lang) : '';
};

// Liste sırası: Türkçe ve Kürtçe kullanıcılarda önce YKS/YDT odaları, diğer dillerde önce uluslararası odalar.
export const officialRoomsFor = (lang = 'tr') => {
  const intl = baseLang(lang) === 'en'; // en, de, zh, ru
  const first = OFFICIAL_ROOMS.filter((r) => Boolean(r.global) === intl);
  const rest = OFFICIAL_ROOMS.filter((r) => Boolean(r.global) !== intl);
  return [...first, ...rest];
};

export const officialDescription = (code, lang = 'tr') => {
  const r = BY_CODE.get(normCode(code));
  return r ? roomText(r.code, 'desc', r.desc, lang) : '';
};

// Firestore'daki bir oda belgesi gibi görünen üst veri. Bilerek `timer` alanı YOK:
// ortak sayaç eşitleme mantığı (App.jsx) bu odalarda kendiliğinden bir şey başlatmasın / sıfırlamasın.
export function getOfficialRoom(code) {
  const r = BY_CODE.get(normCode(code));
  if (!r) return null;
  return {
    id: r.code,
    code: r.code,
    official: true,
    name: r.name,
    description: r.desc.tr,
    isPublic: true,
    hostUid: '',
    hostName: 'CORE',
    maxMembers: 50,
    ruleType: 'none',
    minHours: 0,
    graceEnabled: true,
    autoKick: false,
    memberCount: r.bots.length,
    kicked: {},
    createdAt: 0,
    updatedAt: 0
  };
}

// --- Deterministik sözde rastgelelik ------------------------------------------------------------
function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519);
  h ^= h >>> 13;
  return h >>> 0;
}
const rand01 = (seed) => hash32(seed) / 4294967296;

// Yerel takvim günü numarası (gece yarısı değişir) ve gece yarısından beri geçen dakika
const dayIndexOf = (ms) => {
  const d = new Date(ms);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY_MS);
};
const minuteOfDay = (ms) => {
  const d = new Date(ms);
  return d.getHours() * 60 + d.getMinutes();
};

const CYCLES = [[50, 10], [25, 5], [40, 10]];

// Botun değişmeyen özellikleri
function botTraits(code, i) {
  const key = `${code}:${i}`;
  const rc = rand01(`${key}:cycle`);
  const cycle = rc < 0.55 ? CYCLES[0] : rc < 0.8 ? CYCLES[1] : CYCLES[2];
  const cycleLen = cycle[0] + cycle[1];
  const forced = BY_CODE.get(code)?.force?.[i];
  const FORCED_TYPE = { early: 0.05, mid: 0.3, afternoon: 0.5, evening: 0.75, owl: 0.95 };
  const rs = forced in FORCED_TYPE ? FORCED_TYPE[forced] : rand01(`${key}:type`);
  // Başlangıç saati türü: erkenci / sabah / öğleden sonra / akşam / gece kuşu (dakika cinsinden)
  let base;
  if (rs < 0.15) base = 7 * 60 + rand01(`${key}:b`) * 120;
  else if (rs < 0.4) base = 9.5 * 60 + rand01(`${key}:b`) * 150;
  else if (rs < 0.65) base = 13 * 60 + rand01(`${key}:b`) * 210;
  else if (rs < 0.9) base = 17 * 60 + rand01(`${key}:b`) * 210;
  else base = 20.5 * 60 + rand01(`${key}:b`) * 180;
  return {
    key,
    index: i,
    focus: cycle[0],
    brk: cycle[1],
    offset: Math.floor(rand01(`${key}:off`) * cycleLen),
    base,
    target: 210 + Math.floor(rand01(`${key}:target`) * 270) // günlük hedef: 3,5 - 8 saat
  };
}

// Botun belirli bir gündeki çalışma penceresi (dakika, gece yarısından itibaren; 1440'ı aşabilir)
function dayWindow(bot, dayIdx) {
  const k = `${bot.key}:${dayIdx}`;
  const attend = rand01(`${k}:attend`) > 0.12;
  const dayTarget = Math.round(bot.target * (0.65 + 0.5 * rand01(`${k}:factor`)));
  const startMin = Math.round(bot.base + (rand01(`${k}:jitter`) - 0.5) * 90);
  const gapLen = 40;
  const windowLen = Math.round(dayTarget / 0.83) + gapLen;
  const gapOffset = Math.round(windowLen * (0.4 + 0.2 * rand01(`${k}:gap`)));
  return { attend, dayTarget, startMin, windowLen, gapLen, gapOffset };
}

// Bot o anda odada mı, ne yapıyor? Odada değilse null döner.
function botStateAt(bot, nowMs, tasks) {
  const dayIdx = dayIndexOf(nowMs);
  const m = minuteOfDay(nowMs);
  const today = dayWindow(bot, dayIdx);
  const yesterday = dayWindow(bot, dayIdx - 1);

  let win = null;
  let elapsed = 0;
  let usedDay = dayIdx;
  if (today.attend && m >= today.startMin && m < today.startMin + today.windowLen) {
    win = today;
    elapsed = m - today.startMin;
  } else if (
    yesterday.attend &&
    yesterday.startMin + yesterday.windowLen > 1440 &&
    m + 1440 >= yesterday.startMin &&
    m + 1440 < yesterday.startMin + yesterday.windowLen
  ) {
    win = yesterday;
    elapsed = m + 1440 - yesterday.startMin;
    usedDay = dayIdx - 1;
  }
  if (!win) return null;

  // Öğün arası: oda dışında
  if (elapsed >= win.gapOffset && elapsed < win.gapOffset + win.gapLen) return null;
  // Saat başına kısa süreli ayrılmalar (doğal görünsün)
  if (rand01(`${bot.key}:${usedDay}:h${Math.floor(elapsed / 60)}`) < 0.08) return null;

  const gapPassed = Math.min(win.gapLen, Math.max(0, elapsed - win.gapOffset));
  const progress = Math.min(1, Math.max(0, (elapsed - gapPassed) / (win.windowLen - win.gapLen)));
  const todayMins = Math.min(win.dayTarget, Math.max(0, Math.floor(progress * win.dayTarget)));

  let weekly = todayMins;
  for (let k = 1; k <= 6; k++) {
    const w = dayWindow(bot, usedDay - k);
    if (w.attend) weekly += w.dayTarget;
  }

  const absMin = Math.floor(nowMs / MIN);
  const cycleLen = bot.focus + bot.brk;
  const pos = (absMin + bot.offset) % cycleLen;
  const status = pos < bot.focus ? 'running' : 'break';
  const sessionIdx = Math.floor((absMin + bot.offset) / cycleLen);

  let task = '';
  if (status === 'running' && rand01(`${bot.key}:${usedDay}:${sessionIdx}:hasTask`) > 0.3) {
    const pick = rand01(`${bot.key}:${usedDay}:${Math.floor(sessionIdx / 2)}:task`);
    task = tasks[Math.floor(pick * tasks.length)];
  }

  return { status, todayMins, weeklyMins: weekly, task };
}

// Odadaki botların o anki listesi (gerçek üye şemasıyla aynı alanlar + isBot: true)
export function simulateBots(code, nowMs = Date.now(), lang = 'tr') {
  const room = BY_CODE.get(normCode(code));
  if (!room) return [];
  const tasks = roomText(room.code, 'tasks', room.tasks, lang);
  const out = [];
  room.bots.forEach((name, i) => {
    const bot = botTraits(room.code, i);
    const st = botStateAt(bot, nowMs, tasks);
    if (!st) return;
    out.push({
      id: `bot:${room.code}:${i}`,
      uid: `bot:${room.code}:${i}`,
      isBot: true,
      username: name,
      avatarUrl: '',
      status: st.status,
      tag: 'study',
      task: st.task,
      todayMins: st.todayMins,
      weeklyMins: st.weeklyMins,
      joinedAt: nowMs - st.todayMins * MIN,
      lastSeen: nowMs
    });
  });
  return out;
}

// Otomatik üyenin profil bilgileri (kimliğinden belirlenir; her bakışta aynı): hedef metni, XP, seviye, seri, unvan, aura.
// Gerçek kullanıcıların profili Firestore'dan gelir; bunlar yalnızca otomatik hesaplar içindir.
export function memberProfile(uid, lang = 'tr') {
  const m = /^bot:([^:]+):(\d+)$/.exec(String(uid || ''));
  if (!m) return null;
  const room = BY_CODE.get(m[1]);
  const i = Number(m[2]);
  if (!room || !(i >= 0 && i < room.bots.length)) return null;
  const traits = botTraits(room.code, i);
  const key = traits.key;

  const weeks = 1 + Math.floor(Math.pow(rand01(`${key}:weeks`), 1.5) * 7); // 1-7 hafta
  const weeklyHours = (traits.target * 5.6) / 60;
  // Ham değer çok çalışanlarda şişer (7 hafta × 44 saat); 2500 XP'nin üstü yumuşakça sıkıştırılır
  const rawXp = weeklyHours * weeks * 50 * 0.85;
  const xp = Math.round((rawXp < 2500 ? rawXp : 2500 + (rawXp - 2500) * 0.35) / 10) * 10;
  const hours = xp / 50;
  const streak = Math.min(weeks * 7, 2 + Math.floor(rand01(`${key}:streak`) * weeks * 7));

  const titles = [];
  if (hours >= 100) titles.push('hours_100');
  else if (hours >= 50) titles.push('hours_50');
  else if (hours >= 10) titles.push('hours_10');
  if (streak >= 30) titles.push('streak_30');
  else if (streak >= 14) titles.push('streak_14');
  else if (streak >= 7) titles.push('streak_7');
  if (hours >= 25) titles.push('sessions_50');
  if (traits.base < 9 * 60) titles.push('early_bird');
  if (traits.base >= 20.5 * 60) titles.push('night_owl');
  const titleId = titles.length && rand01(`${key}:title`) < 0.7 ? titles[Math.floor(rand01(`${key}:titlePick`) * titles.length)] : '';

  const pool = AURAS_DATA.filter((a) => (a.cost > 0 && a.cost <= xp * 0.8) || a.id === 'deep_space').map((a) => a.id);
  if (streak >= 7) pool.push('ember');
  if (traits.base >= 20.5 * 60) pool.push('midnight');
  const auraId = pool[Math.floor(rand01(`${key}:aura`) * pool.length)];

  const bios = roomText(room.code, 'bios', room.bios, lang);
  return { bio: bios[i % bios.length], xp, level: Math.floor(xp / 100) + 1, streak, titleId, auraId };
}

const STATUS_ORDER = { running: 0, break: 1 };

// Gerçek üyeler (Firestore) + botlar: tek liste. Eski/terk edilmiş gerçek üye belgeleri gizlenir.
export function mergeOfficialMembers(code, realMembers, nowMs = Date.now(), lang = 'tr') {
  const real = (Array.isArray(realMembers) ? realMembers : [])
    .filter((m) => m && m.uid && !m.isBot && nowMs - (Number(m.lastSeen) || 0) < REAL_MEMBER_FRESH_MS)
    .map((m) => ({ ...m, isBot: false }));
  const bots = simulateBots(code, nowMs, lang);
  return [...real, ...bots].sort((a, b) => {
    const sa = STATUS_ORDER[a.status] ?? 2;
    const sb = STATUS_ORDER[b.status] ?? 2;
    if (sa !== sb) return sa - sb;
    return (b.weeklyMins || 0) - (a.weeklyMins || 0);
  });
}

// Liste kartı için özet: kaç kişi çalışıyor, kaçı molada
export function officialStats(code, nowMs = Date.now(), realMembers = []) {
  const all = mergeOfficialMembers(code, realMembers, nowMs, 'tr');
  return {
    total: all.length,
    running: all.filter((m) => m.status === 'running').length,
    onBreak: all.filter((m) => m.status === 'break').length
  };
}

// Odanın ortak ritmi (saat başına göre): hangi evrede, kaç saniye kaldı
export function officialRhythm(nowMs = Date.now()) {
  const d = new Date(nowMs);
  const secInHour = d.getMinutes() * 60 + d.getSeconds();
  const focusSecs = RHYTHM_FOCUS_MINS * 60;
  if (secInHour < focusSecs) {
    return { phase: 'focus', remainingSec: focusSecs - secInHour };
  }
  return { phase: 'break', remainingSec: 3600 - secInHour };
}

export const formatClock = (totalSec) => {
  const s = Number.isFinite(totalSec) ? Math.max(0, Math.floor(totalSec)) : 0;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
};
