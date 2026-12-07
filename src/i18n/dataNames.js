// Veri dosyalarındaki (aura, etiket, nadirlik, başarım, resmî oda) metinlerin Almanca, Kürtçe, Çince ve Rusça karşılıkları.
// Türkçe ve İngilizce metinler ilgili veri dosyalarında kalır; buradakiler kimliğe göre eklenir.
// Eksik kayıt olursa yedek zinciri çalışır: Almanca, Çince ve Rusça → İngilizce, Kürtçe → Türkçe.
import { baseLang } from './lang.js';
import { ROOM_EXTRA } from './roomTexts.js';

const AURA = {
  de: { deep_space: 'Tiefes All', dawn: 'Morgenröte', ocean: 'Ozean', aurora: 'Polarlicht', supernova: 'Supernova', quantum: 'Quanten', zenith: 'Zenit', ember: 'Glut', midnight: 'Mitternacht', eclipse: 'Finsternis', solstice: 'Sonnenwende' },
  ku: { deep_space: 'Fezaya Kûr', dawn: 'Berbang', ocean: 'Okyanûs', aurora: 'Ronahiya Bakur', supernova: 'Supernova', quantum: 'Quantum', zenith: 'Zenît', ember: 'Cemr', midnight: 'Nîvê Şevê', eclipse: 'Rojgirtin', solstice: 'Vegera Rojê' },
  zh: { deep_space: '深空', dawn: '黎明', ocean: '海洋', aurora: '极光', supernova: '超新星', quantum: '量子', zenith: '天顶', ember: '余烬', midnight: '午夜', eclipse: '日食', solstice: '至日' },
  ru: { deep_space: 'Глубокий космос', dawn: 'Рассвет', ocean: 'Океан', aurora: 'Полярное сияние', supernova: 'Сверхновая', quantum: 'Квант', zenith: 'Зенит', ember: 'Жар углей', midnight: 'Полночь', eclipse: 'Затмение', solstice: 'Солнцестояние' }
};

const TAG = {
  de: { study: 'Lernen', lang: 'Sprache', code: 'Programmieren', read: 'Lesen', general: 'Allgemein' },
  ku: { study: 'Ders', lang: 'Ziman', code: 'Kodkirin', read: 'Xwendin', general: 'Giştî' },
  zh: { study: '学习', lang: '语言', code: '编程', read: '阅读', general: '综合' },
  ru: { study: 'Учёба', lang: 'Язык', code: 'Программирование', read: 'Чтение', general: 'Общее' }
};

const RARITY_NAMES = {
  de: { common: 'Häufig', rare: 'Selten', epic: 'Episch', legendary: 'Legendär' },
  ku: { common: 'Gelemperî', rare: 'Kêm', epic: 'Epîk', legendary: 'Efsanewî' },
  zh: { common: '普通', rare: '稀有', epic: '史诗', legendary: '传说' },
  ru: { common: 'Обычный', rare: 'Редкий', epic: 'Эпический', legendary: 'Легендарный' }
};

// id: [ad, açıklama, unvan?] — unvanı olmayanlarda üçüncü eleman yoktur
const ACH = {
  de: {
    first_session: ['Erster Fokus', 'Schließe deine erste Fokussitzung ab.'],
    sessions_3: ['Aufwärmen', 'Schließe 3 Fokussitzungen ab.'],
    sessions_10: ['Regelmäßig', 'Schließe 10 Fokussitzungen ab.', 'Regelmäßig'],
    sessions_50: ['Fokus-Profi', 'Schließe 50 Fokussitzungen ab.', 'Profi'],
    sessions_100: ['Hundert Sitzungen', 'Schließe 100 Fokussitzungen ab.', 'Zenturio'],
    hour_1: ['Erste Stunde', 'Fokussiere dich insgesamt 1 Stunde lang.'],
    hours_10: ['Zehn Stunden', 'Fokussiere dich insgesamt 10 Stunden lang.', 'Entschlossen'],
    hours_50: ['Fünfzig Stunden', 'Fokussiere dich insgesamt 50 Stunden lang.', 'Weiser'],
    hours_100: ['Hundert Stunden', 'Fokussiere dich insgesamt 100 Stunden lang.', 'Legende'],
    long_45: ['Tiefer Tauchgang', 'Fokussiere dich 45 Minuten in einer Sitzung.'],
    long_90: ['Marathon', 'Fokussiere dich 90 Minuten in einer Sitzung.', 'Marathonläufer'],
    long_180: ['Ultramarathon', 'Fokussiere dich 180 Minuten in einer Sitzung.', 'Unzerbrechlich'],
    streak_3: ['Aufwärm-Serie', 'Fokussiere dich 3 Tage in Folge.'],
    streak_7: ['Wochen-Serie', 'Fokussiere dich 7 Tage in Folge.', 'Funke'],
    streak_14: ['Zwei Wochen', 'Fokussiere dich 14 Tage in Folge.', 'Feuerläufer'],
    streak_30: ['Ein ganzer Monat', 'Fokussiere dich 30 Tage in Folge.', 'Eiserner Wille'],
    early_bird: ['Frühaufsteher', 'Schließe eine Sitzung zwischen 4 und 8 Uhr morgens ab.', 'Frühaufsteher'],
    night_owl: ['Nachteule', 'Schließe eine Sitzung zwischen 23 und 4 Uhr nachts ab.', 'Nachteule'],
    level_5: ['Level 5', 'Erreiche Level 5.'],
    level_10: ['Level 10', 'Erreiche Level 10.'],
    level_25: ['Level 25', 'Erreiche Level 25.'],
    first_aura: ['Erste Aura', 'Kaufe eine Aura im Shop.'],
    collector: ['Sammler', 'Kaufe 3 Auren im Shop.', 'Sammler'],
    quest_10: ['Aufgabenjäger', 'Hole die Belohnung für 10 Aufgaben ab.'],
    weekly_goal: ['Wochenziel', 'Erreiche ein Wochenziel und hole dir die Belohnung ab.'],
    exam_set: ['Zieldatum', 'Füge einen Prüfungs-Countdown hinzu.'],
    all_tags: ['Allrounder', 'Fokussiere dich mit allen fünf Tags.', 'Allrounder'],
    league_podium: ['Podium', 'Beende eine Wochenliga unter den Top 3.'],
    league_win: ['Wochenmeister', 'Beende eine Wochenliga auf Platz 1.', 'Wochenmeister'],
    league_win_5: ['Ligalegende', 'Gewinne eine Wochenliga 5 Mal.', 'Ligalegende']
  },
  ku: {
    first_session: ['Fokûsa Yekem', 'Seansa xwe ya yekem a fokûsê temam bike.'],
    sessions_3: ['Germbûn', '3 seansên fokûsê temam bike.'],
    sessions_10: ['Rêkûpêk', '10 seansên fokûsê temam bike.', 'Rêkûpêk'],
    sessions_50: ['Ustayê Fokûsê', '50 seansên fokûsê temam bike.', 'Usta'],
    sessions_100: ['Sed Seans', '100 seansên fokûsê temam bike.', 'Sedbaşî'],
    hour_1: ['Saeta Yekem', 'Bi giştî saetekê fokûs bike.'],
    hours_10: ['Deh Saet', 'Bi giştî 10 saetan fokûs bike.', 'Biryardar'],
    hours_50: ['Pêncî Saet', 'Bi giştî 50 saetan fokûs bike.', 'Zana'],
    hours_100: ['Sed Saet', 'Bi giştî 100 saetan fokûs bike.', 'Efsane'],
    long_45: ['Noqbûna Kûr', 'Di seansekê de 45 xulekan fokûs bike.'],
    long_90: ['Maraton', 'Di seansekê de 90 xulekan fokûs bike.', 'Maratonvan'],
    long_180: ['Ultra Maraton', 'Di seansekê de 180 xulekan fokûs bike.', 'Tehemûldar'],
    streak_3: ['Rêza Germbûnê', '3 rojan li pey hev fokûs bike.'],
    streak_7: ['Rêza Hefteyê', '7 rojan li pey hev fokûs bike.', 'Pêtik'],
    streak_14: ['Du Hefte', '14 rojan li pey hev fokûs bike.', 'Agirrêwî'],
    streak_30: ['Mehek Temam', '30 rojan li pey hev fokûs bike.', 'Îrade ya Hesinî'],
    early_bird: ['Çûkê Zû', 'Di navbera 04:00 û 08:00 a sibehê de seansekê temam bike.', 'Çûkê Zû'],
    night_owl: ['Bayguşê Şevê', 'Di navbera 23:00 û 04:00 a şevê de seansekê temam bike.', 'Bayguş'],
    level_5: ['Asta 5', 'Bigihîje astê 5.'],
    level_10: ['Asta 10', 'Bigihîje astê 10.'],
    level_25: ['Asta 25', 'Bigihîje astê 25.'],
    first_aura: ['Aura ya Yekem', 'Ji dikanê aurayekê bikire.'],
    collector: ['Koleksiyoner', 'Ji dikanê 3 aurayan bikire.', 'Koleksiyoner'],
    quest_10: ['Nêçîrvanê Peywiran', 'Xelata 10 peywiran bistîne.'],
    weekly_goal: ['Armanca Hefteyî', 'Armancekî hefteyî temam bike û xelata wê bistîne.'],
    exam_set: ['Dîroka Armancê', 'Jimartinekê ji bo azmûnê zêde bike.'],
    all_tags: ['Gelek Alî', 'Bi hemû pênc etîketan fokûs bike.', 'Gelek Alî'],
    league_podium: ['Podyûm', 'Lîga hefteyî di nav 3 yekemînan de biqedîne.'],
    league_win: ['Şampiyonê Hefteyê', 'Lîga hefteyî di rêza 1emîn de biqedîne.', 'Şampiyonê Hefteyê'],
    league_win_5: ['Efsaneya Lîgê', 'Lîga hefteyî 5 caran bi ser bikeve.', 'Efsaneya Lîgê']
  },
  zh: {
    first_session: ['初次专注', '完成你的第一次专注。'],
    sessions_3: ['热身', '完成 3 次专注。'],
    sessions_10: ['持之以恒', '完成 10 次专注。', '持之以恒'],
    sessions_50: ['专注行家', '完成 50 次专注。', '行家'],
    sessions_100: ['百次专注', '完成 100 次专注。', '百夫长'],
    hour_1: ['第一小时', '累计专注 1 小时。'],
    hours_10: ['十小时', '累计专注 10 小时。', '意志坚定'],
    hours_50: ['五十小时', '累计专注 50 小时。', '智者'],
    hours_100: ['百小时', '累计专注 100 小时。', '传奇'],
    long_45: ['深潜', '单次专注 45 分钟。'],
    long_90: ['马拉松', '单次专注 90 分钟。', '马拉松选手'],
    long_180: ['超级马拉松', '单次专注 180 分钟。', '坚不可摧'],
    streak_3: ['热身连续', '连续 3 天专注。'],
    streak_7: ['一周连续', '连续 7 天专注。', '火花'],
    streak_14: ['两周', '连续 14 天专注。', '踏火者'],
    streak_30: ['整整一个月', '连续 30 天专注。', '钢铁意志'],
    early_bird: ['早起鸟', '在早上 4 点到 8 点之间完成一次专注。', '早起鸟'],
    night_owl: ['夜猫子', '在晚上 11 点到凌晨 4 点之间完成一次专注。', '夜猫子'],
    level_5: ['5 级', '达到 5 级。'],
    level_10: ['10 级', '达到 10 级。'],
    level_25: ['25 级', '达到 25 级。'],
    first_aura: ['第一个光环', '在商店购买一个光环。'],
    collector: ['收藏家', '在商店购买 3 个光环。', '收藏家'],
    quest_10: ['任务猎人', '领取 10 个任务奖励。'],
    weekly_goal: ['每周目标', '完成一个每周目标并领取奖励。'],
    exam_set: ['目标日期', '添加考试倒计时。'],
    all_tags: ['全能选手', '使用全部五种标签进行专注。', '全能选手'],
    league_podium: ['领奖台', '在每周联赛中进入前 3 名。'],
    league_win: ['周冠军', '以第 1 名结束一次每周联赛。', '周冠军'],
    league_win_5: ['联赛传奇', '赢得 5 次每周联赛冠军。', '联赛传奇']
  },
  ru: {
    first_session: ['Первый фокус', 'Завершите свою первую сессию фокуса.'],
    sessions_3: ['Разминка', 'Завершите 3 сессии фокуса.'],
    sessions_10: ['Постоянство', 'Завершите 10 сессий фокуса.', 'Постоянный'],
    sessions_50: ['Мастер фокуса', 'Завершите 50 сессий фокуса.', 'Мастер'],
    sessions_100: ['Сто сессий', 'Завершите 100 сессий фокуса.', 'Центурион'],
    hour_1: ['Первый час', 'Сфокусируйтесь в сумме 1 час.'],
    hours_10: ['Десять часов', 'Сфокусируйтесь в сумме 10 часов.', 'Целеустремлённый'],
    hours_50: ['Пятьдесят часов', 'Сфокусируйтесь в сумме 50 часов.', 'Мудрец'],
    hours_100: ['Сто часов', 'Сфокусируйтесь в сумме 100 часов.', 'Легенда'],
    long_45: ['Глубокое погружение', 'Сфокусируйтесь 45 минут за одну сессию.'],
    long_90: ['Марафон', 'Сфокусируйтесь 90 минут за одну сессию.', 'Марафонец'],
    long_180: ['Ультрамарафон', 'Сфокусируйтесь 180 минут за одну сессию.', 'Несокрушимый'],
    streak_3: ['Серия-разминка', 'Занимайтесь 3 дня подряд.'],
    streak_7: ['Неделя подряд', 'Занимайтесь 7 дней подряд.', 'Искра'],
    streak_14: ['Две недели', 'Занимайтесь 14 дней подряд.', 'Огнеходец'],
    streak_30: ['Целый месяц', 'Занимайтесь 30 дней подряд.', 'Железная воля'],
    early_bird: ['Жаворонок', 'Завершите сессию с 4 до 8 утра.', 'Жаворонок'],
    night_owl: ['Сова', 'Завершите сессию с 23:00 до 4:00 ночи.', 'Сова'],
    level_5: ['Уровень 5', 'Достигните 5-го уровня.'],
    level_10: ['Уровень 10', 'Достигните 10-го уровня.'],
    level_25: ['Уровень 25', 'Достигните 25-го уровня.'],
    first_aura: ['Первая аура', 'Купите ауру в магазине.'],
    collector: ['Коллекционер', 'Купите 3 ауры в магазине.', 'Коллекционер'],
    quest_10: ['Охотник за заданиями', 'Заберите награды за 10 заданий.'],
    weekly_goal: ['Цель недели', 'Выполните недельную цель и заберите награду.'],
    exam_set: ['Дата цели', 'Добавьте обратный отсчёт до экзамена.'],
    all_tags: ['Универсал', 'Занимайтесь со всеми пятью метками.', 'Универсал'],
    league_podium: ['Пьедестал', 'Попадите в топ-3 недельной лиги.'],
    league_win: ['Чемпион недели', 'Займите 1-е место в недельной лиге.', 'Чемпион недели'],
    league_win_5: ['Легенда лиги', 'Выиграйте недельную лигу 5 раз.', 'Легенда лиги']
  }
};

// Resmî odalar: kod → { name?, desc, bios[10], tasks[8] } (Almanca/Kürtçe temel tablo burada; geri kalanı roomTexts.js'de)
const ROOM_BASE = {
  de: {
    'YKS-SAY': {
      desc: 'TYT + AYT Mathe, Physik, Chemie, Biologie. Ruhig und gleichmäßig: 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Ziel: Medizin', 'Ziel: Informatik', 'Ziel: Elektrotechnik', 'Ziel: Zahnmedizin', 'Ziel: Maschinenbau', '2026 · unter die Top 10.000', 'Mathe-Fan', '6 Stunden am Tag, ohne Ausreden', 'Jeden Samstag Probeklausur', 'Ich versöhne mich mit Physik'],
      tasks: ['TYT Mathe · Textaufgaben', 'AYT Mathe · Ableitungen', 'Physik · Vektoren', 'Chemie · das Mol', 'Biologie · die Zelle', 'Geometrie · Dreiecke', 'Probeklausur auswerten', 'Physik · Elektrizität']
    },
    'YKS-SOZ': {
      desc: 'Literatur, Geschichte, Geografie, Philosophie. Ruhiges Tempo: 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Ziel: Jura', 'Ziel: Psychologie', 'Ziel: Lehramt', 'Ziel: Journalismus', 'Ziel: Geschichte', '2026 · Textaufgaben-Jäger', 'Literaturliebhaber', '5 Stunden am Tag', 'Probeklausur sonntags', 'Ziel: Politikwissenschaft'],
      tasks: ['Literatur · Diwan-Dichtung', 'Geschichte · Aufstieg des Osmanischen Reichs', 'Geografie · Klima', 'Philosophie · Erkenntnistheorie', 'Türkisch · Lesetexte', 'Religion · Wiederholung', 'Probeklausur', 'Literatur · Grammatik']
    },
    'YKS-EA': {
      desc: 'Mathe + Literatur + Geschichte + Geografie. Ausgewogenes Lernen: 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Ziel: BWL', 'Ziel: Jura', 'Ziel: Wirtschaft', 'Ziel: Psychologie', 'Ziel: Internationale Beziehungen', '2026 · auf dem EA-Weg', 'Mathe und Literatur gleichermaßen', '6 Stunden am Tag', 'Ziel: Lehramt', 'Ziel: Verwaltungswissenschaft'],
      tasks: ['Mathe · Funktionen', 'Literatur · Tanzimat-Zeit', 'Geschichte · Unabhängigkeitskrieg', 'Geografie · Bevölkerung', 'Türkisch · Lesetexte', 'Geometrie · Kreise', 'Probeklausur', 'TYT Mathe · Textaufgaben']
    },
    YDT: {
      desc: 'Fremdsprache: Vokabeln, Grammatik, Lesen, Übersetzen. 50 Min. Fokus, 10 Min. Pause.',
      bios: ['Ziel: Englischlehramt', 'Ziel: Übersetzen und Dolmetschen', 'Ziel: Internationale Beziehungen', 'Ziel: Anglistik', 'Ziel: Tourismus', 'Jeden Tag 30 Vokabeln', 'Lesen liegt mir', '4 Stunden am Tag', '2026 · YDT 80+ Netto', 'Englisch mit Serien'],
      tasks: ['Vokabeltraining', 'Lesen · Texte', 'Grammatik · Zeitformen', 'Lückentext', 'Übersetzungsübung', 'Probeklausur', 'Phrasal Verbs', 'Dialoge ergänzen']
    }
  },
  ku: {
    'YKS-SAY': {
      desc: 'TYT + AYT Matematîk, Fîzîk, Kîmya, Bîyolojî. Aram û rêkûpêk: 50 xulek fokûs, 10 xulek navber.',
      bios: ['Armanc: Bijîşkî', 'Armanc: Endezyariya Komputerê', 'Armanc: Endezyariya Elektrîkê', 'Armanc: Pizîşkiya Diranan', 'Armanc: Endezyariya Makîneyê', '2026 · di 10 hezarên pêşîn de', 'Evîndarê matematîkê', 'Rojê 6 saet, bê behane', 'Her şemî azmûna ceribandinê', 'Bi fîzîkê re li hev tînim'],
      tasks: ['TYT Matematîk · pirsgirêk', 'AYT Matematîk · derîvasyon', 'Fîzîk · vektor', 'Kîmya · mol', 'Bîyolojî · şane', 'Geometrî · sêgoşe', 'Analîza azmûna ceribandinê', 'Fîzîk · elektrîk']
    },
    'YKS-SOZ': {
      desc: 'Wêje, Dîrok, Erdnîgarî, Felsefe. Tempoya aram: 50 xulek fokûs, 10 xulek navber.',
      bios: ['Armanc: Hiqûq', 'Armanc: Psîkolojî', 'Armanc: Mamostetî', 'Armanc: Rojnamevanî', 'Armanc: Dîrok', '2026 · nêçîrvanê paragrafan', 'Evîndarê wêjeyê', 'Rojê 5 saet', 'Yekşemê azmûna ceribandinê', 'Armanc: Zanistên Siyasî'],
      tasks: ['Wêje · helbesta Dîwanê', 'Dîrok · avabûna Osmaniyan', 'Erdnîgarî · avhewa', 'Felsefe · teoriya zanînê', 'Tirkî · paragraf', 'Ol · dubarekirin', 'Azmûna ceribandinê', 'Wêje · rêziman']
    },
    'YKS-EA': {
      desc: 'Matematîk + Wêje + Dîrok + Erdnîgarî. Xebata hevseng: 50 xulek fokûs, 10 xulek navber.',
      bios: ['Armanc: Karsazî', 'Armanc: Hiqûq', 'Armanc: Aborî', 'Armanc: Psîkolojî', 'Armanc: Têkiliyên Navneteweyî', '2026 · li ser rêya EA', 'Hem matematîk hem wêje', 'Rojê 6 saet', 'Armanc: Mamostetî', 'Armanc: Rêveberiya Giştî'],
      tasks: ['Matematîk · fonksiyon', 'Wêje · serdema Tenzîmatê', 'Dîrok · Şerê Rizgariyê', 'Erdnîgarî · nifûs', 'Tirkî · paragraf', 'Geometrî · çember', 'Azmûna ceribandinê', 'TYT Matematîk · pirsgirêk']
    },
    YDT: {
      desc: 'Zimanê biyanî: peyv, rêziman, xwendin, wergerandin. 50 xulek fokûs, 10 xulek navber.',
      bios: ['Armanc: Mamostetiya Îngilîzî', 'Armanc: Wergêrî', 'Armanc: Têkiliyên Navneteweyî', 'Armanc: Wêjeya Îngilîzî', 'Armanc: Tûrîzm', 'Her roj 30 peyv', 'Xwendin karê min e', 'Rojê 4 saet', '2026 · YDT 80+ net', 'Bi rêzefîlman Îngilîzî'],
      tasks: ['Xebata peyvan', 'Xwendin · paragraf', 'Rêziman · tenses', 'Cloze test', 'Xebata wergerê', 'Azmûna ceribandinê', 'Phrasal verbs', 'Temamkirina diyalogê']
    }
  }
};

// Temel tabloyu roomTexts.js'deki ek kayıtlarla birleştirir (ek kayıt alan düzeyinde öncelikli).
const ROOM = (() => {
  const out = {};
  for (const lang of new Set([...Object.keys(ROOM_BASE), ...Object.keys(ROOM_EXTRA)])) {
    out[lang] = {};
    const codes = new Set([...Object.keys(ROOM_BASE[lang] || {}), ...Object.keys(ROOM_EXTRA[lang] || {})]);
    for (const code of codes) out[lang][code] = { ...(ROOM_BASE[lang]?.[code] || {}), ...(ROOM_EXTRA[lang]?.[code] || {}) };
  }
  return out;
})();

const useTr = (lang) => baseLang(lang) === 'tr';

export const auraLabelOf = (aura, lang) => (aura ? AURA[lang]?.[aura.id] ?? (useTr(lang) ? aura.name : aura.nameEn) : '');
export const tagLabelOf = (tag, lang) => (tag ? TAG[lang]?.[tag.id] ?? (useTr(lang) ? tag.labelTr : tag.labelEn) : '');
export const rarityText = (id, trText, enText, lang) => RARITY_NAMES[lang]?.[id] ?? (useTr(lang) ? trText : enText);

// field: 'name' | 'desc' | 'title'; pair: [tr, en]
export function achText(id, field, pair, lang) {
  const row = ACH[lang]?.[id];
  const idx = field === 'name' ? 0 : field === 'desc' ? 1 : 2;
  if (row && row[idx]) return row[idx];
  return useTr(lang) ? pair[0] : pair[1];
}

// field: 'name' | 'desc' (string) | 'bios' | 'tasks' (dizi); fallback: { tr, en } nesnesi
export function roomText(code, field, fallback, lang) {
  const row = ROOM[lang]?.[code];
  if (row && row[field]) return row[field];
  return useTr(lang) ? fallback.tr : fallback.en;
}

// Test için: tüm çeviri tablolarını dışa aç
export const __TABLES = { AURA, TAG, RARITY_NAMES, ACH, ROOM };
