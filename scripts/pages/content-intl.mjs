// Almanca, Çince ve Rusça herkese açık sayfalar (rehberler, hakkında, gizlilik, iletişim). Adresler: /de/..., /zh/..., /ru/...
// Rehber metinleri guides-<dil>-1, -2 ve -3 .mjs dosyalarındadır; gizlilik metni uygulamadaki çevirilerden (privacy.js) gelir.
// Rehberler genel çalışma önerileridir; sınav tarihleri ve kuralları için resmî duyurulara bakılmalıdır.
import { TRANSLATIONS } from '../../src/i18n/translations.js';
import { privacySectionsFor } from '../../src/lib/privacy.js';
import { esc } from './template.mjs';
import { UI } from './langs.mjs';
import { guidesDe1 } from './guides-de-1.mjs';
import { guidesDe2 } from './guides-de-2.mjs';
import { guidesDe3 } from './guides-de-3.mjs';
import { guidesZh1 } from './guides-zh-1.mjs';
import { guidesZh2 } from './guides-zh-2.mjs';
import { guidesZh3 } from './guides-zh-3.mjs';
import { guidesRu1 } from './guides-ru-1.mjs';
import { guidesRu2 } from './guides-ru-2.mjs';
import { guidesRu3 } from './guides-ru-3.mjs';

const makeCta = (lang) => (text) => `<aside class="cta"><p>${text}</p><a class="btn" href="/">${esc(UI[lang].open)}</a></aside>`;

const GUIDE_SETS = {
  de: (cta) => [...guidesDe1(cta), ...guidesDe2(cta), ...guidesDe3(cta)],
  zh: (cta) => [...guidesZh1(cta), ...guidesZh2(cta), ...guidesZh3(cta)],
  ru: (cta) => [...guidesRu1(cta), ...guidesRu2(cta), ...guidesRu3(cta)]
};

// Sayfa çerçevesi metinleri
const S = {
  de: {
    index: {
      title: 'Lernratgeber: Fokus, Planung und Wiederholung | CORE', h1: 'Lernratgeber',
      description: 'Einfache Ratgeber für Prüfungsvorbereitung und Studium: Pomodoro, Konzentration, Spaced Repetition, Notizen, Aufschieben und Schlaf.',
      lead: 'Leicht umsetzbare Ratgeber zum Lernen. Jeder erklärt ein Thema in einfacher Sprache.',
      note: 'Die Tipps in diesen Ratgebern sind allgemeine Informationen und passen nicht für jeden. Prüfungstermine und Regeln entnimmst du den offiziellen Bekanntmachungen.'
    },
    about: {
      title: 'Über uns | CORE', h1: 'Über CORE',
      description: 'CORE ist eine kostenlose Fokus-App für Lernende: Timer, XP, Sammlung, Fokus-Räume, Bestenliste und eine Oberfläche in sechs Sprachen.',
      lead: 'CORE ist eine kostenlose Fokus-App für Lernende. Arbeite mit Timer oder Stoppuhr, sammle XP für abgeschlossene Sitzungen und lass einen Wald oder eine Galaxie wachsen.',
      whatH: 'Was steckt drin?',
      items: [
        'Timer und Stoppuhr, Pausenrhythmus, Tagesziel und Prüfungs-Countdown',
        'XP, Level, Ligen, Serien und Erfolge',
        'Wald- oder Galaxie-Sammlung und ein Aura-Shop',
        'Gemeinsamer Fokus in Räumen mit Freunden oder in öffentlichen Räumen sowie offizielle Räume für globalen Fokus, Deep Work, Sprachenlernen und Gesundheitswissenschaften und für türkische Hochschulaufnahmeprüfungen',
        'Eine Bestenliste',
        'Fokus-Klänge wie rosa Rauschen, Regen und Drone',
        'Eigene Fächer als Tags, Erinnerungen und Einladungslinks für Räume',
        'Oberfläche auf Türkisch, Englisch, Deutsch, Kurdisch (Kurmandschi), Chinesisch und Russisch; auf dem Startbildschirm installierbar und offline nutzbar'
      ],
      whoH: 'Für wen?',
      who: 'Für Lernende, die sich auf Prüfungen vorbereiten, und für alle, die eine regelmäßige Lerngewohnheit aufbauen möchten. Du kannst CORE ohne Konto nutzen; dein Fortschritt wird dann nur auf diesem Gerät gespeichert.',
      botsH: 'Automatische Mitglieder in Räumen',
      bots: 'Damit offizielle Räume nicht leer wirken, gibt es dort automatische Lernpartner mit einem „CORE“-Abzeichen. Sie sind keine echten Nutzer, und auf ihren Profilkarten steht „automatisches Konto“. Der Gruppen-XP-Bonus zählt nur echte Mitglieder.',
      adsH: 'Werbung',
      ads: (priv) => `CORE ist kostenlos, und die Entwicklung wird durch Werbung unterstützt. Werbung erscheint auf Ratgeberseiten und auf einigen ruhigen Bildschirmen der App; im Fokus-Timer und in Räumen gibt es keine. Details stehen in der <a href="${priv}">Datenschutzerklärung</a>.`,
      dataH: 'Deine Daten',
      data: (priv) => `Die <a href="${priv}">Datenschutzerklärung</a> erklärt, was wir speichern und wer es sehen kann.`,
      contactH: 'Kontakt',
      contact: (c) => `Für Vorschläge, Fehlermeldungen oder Fragen schau auf die Seite <a href="${c}">Kontakt</a>.`
    },
    privacy: {
      title: 'Datenschutzerklärung | CORE', h1: 'Datenschutzerklärung',
      description: 'Welche Daten CORE speichert, wer sie sehen kann, welche Drittanbieter beteiligt sind und wie du die Löschung deiner Daten beantragst.'
    },
    contact: {
      title: 'Kontakt | CORE', h1: 'Kontakt',
      description: 'So erreichst du CORE bei Vorschlägen, Fehlermeldungen, Support-Fragen und Anfragen zur Löschung deiner Daten.',
      lead: 'Schreib uns bei Vorschlägen, Fehlermeldungen, Support-Fragen und Anfragen zur Datenlöschung.',
      emailLabel: 'E-Mail:', none: 'Derzeit ist keine Kontaktadresse festgelegt.',
      whenH: 'Wenn du schreibst',
      items: [
        '<strong>Fehlermeldungen:</strong> Schreib, was du versucht hast, was passiert ist und welches Gerät und welchen Browser du nutzt; füge nach Möglichkeit einen Screenshot an.',
        '<strong>Berichtigung und Löschung von Daten:</strong> Nenne den Benutzernamen deines Kontos. Schick deine Löschanfrage an diese Adresse.',
        '<strong>Beschwerden zu Werbung:</strong> Schreib, wo du die Anzeige gesehen hast und worum es ging.'
      ],
      outro: 'Wir antworten so schnell wie möglich.'
    }
  },
  zh: {
    index: {
      title: '学习指南：专注、计划与复习 | CORE', h1: '学习指南',
      description: '为备考和大学学习准备的简明指南，涵盖番茄工作法、专注技巧、间隔重复与主动回忆、笔记方法、克服拖延和睡眠安排，每篇讲清一个主题。',
      lead: '这些指南简单易用，每篇用通俗的语言讲清一个学习话题。',
      note: '指南中的建议属于一般性信息，未必适合每个人。考试时间和规则请以官方公告为准。'
    },
    about: {
      title: '关于 | CORE', h1: '关于 CORE',
      description: 'CORE 是一款为学生打造的免费专注应用，包含计时器、XP 与等级、森林或星系收藏、专注房间、排行榜和多语言界面。',
      lead: 'CORE 是一款为学生打造的免费专注应用。你可以用倒计时或正计时来学习，完成专注就能获得 XP，并培育一片森林或一个星系。',
      whatH: '里面有什么？',
      items: [
        '计时器和秒表、休息节奏、每日目标和考试倒计时',
        'XP、等级、联赛、连续天数和成就',
        '森林或星系收藏，以及光环商店',
        '和朋友或公开房间里的人一起专注，另有面向全球专注、深度工作、语言学习、健康科学以及土耳其高考方向的官方房间',
        '排行榜',
        '粉红噪音、雨声和 Drone 等专注音效',
        '自己添加的科目标签、专注提醒，以及房间邀请链接',
        '界面支持土耳其语、英语、德语、库尔德语（库尔曼吉）、中文和俄语；可添加到主屏幕，离线也能打开'
      ],
      whoH: '适合谁？',
      who: '适合备考的学生，也适合任何想养成稳定学习习惯的人。你可以不注册账号直接使用，此时你的进度只保存在这台设备上。',
      botsH: '房间里的自动成员',
      bots: '为了让官方房间不显得冷清，房间里有带“CORE”徽章的自动学习伙伴。他们不是真实用户，个人资料卡上会标明“自动账号”。小组 XP 加成只统计真实成员。',
      adsH: '广告',
      ads: (priv) => `CORE 免费使用，开发费用由广告支持。广告出现在指南页面和应用中一些较为安静的界面；专注计时器和房间里没有广告。详情请见<a href="${priv}">隐私声明</a>。`,
      dataH: '你的数据',
      data: (priv) => `<a href="${priv}">隐私声明</a>说明了我们保存哪些数据、谁能看到。`,
      contactH: '联系我们',
      contact: (c) => `如有建议、问题反馈或疑问，请查看<a href="${c}">联系</a>页面。`
    },
    privacy: {
      title: '隐私声明 | CORE', h1: '隐私声明',
      description: 'CORE 会保存哪些数据、谁可以看到这些数据、涉及哪些第三方服务，以及如何通过邮件申请更正或删除你的个人数据。'
    },
    contact: {
      title: '联系 | CORE', h1: '联系我们',
      description: '如有功能建议、问题反馈、使用支持或数据删除请求，请通过邮件联系 CORE，我们会尽快回复；反馈问题时请附上设备和浏览器信息。',
      lead: '如有建议、问题反馈、使用支持和数据删除请求，欢迎来信。',
      emailLabel: '电子邮件：', none: '目前尚未设置联系地址。',
      whenH: '来信时请注明',
      items: [
        '<strong>问题反馈：</strong>说明你想做什么、发生了什么，以及你使用的设备和浏览器；如果可以，请附上截图。',
        '<strong>更正和删除数据：</strong>请写明你账号使用的用户名，并把删除请求发送到这个邮箱。',
        '<strong>广告投诉：</strong>请说明你在哪里看到了这则广告，以及广告的内容。'
      ],
      outro: '我们会尽快回复。'
    }
  },
  ru: {
    index: {
      title: 'Руководства по учёбе: фокус, план и повторение | CORE', h1: 'Руководства по учёбе',
      description: 'Простые руководства для подготовки к экзаменам и учёбы в вузе: Помодоро, концентрация, интервальное повторение, конспекты, прокрастинация и сон.',
      lead: 'Простые в применении руководства по учёбе. В каждом — одна тема, изложенная понятным языком.',
      note: 'Советы в этих руководствах носят общий характер и подходят не всем. Даты экзаменов и правила смотрите в официальных объявлениях.'
    },
    about: {
      title: 'О проекте | CORE', h1: 'О CORE',
      description: 'CORE — бесплатное приложение для фокуса и учёбы: таймер, XP, коллекция, комнаты для совместной работы, таблица лидеров и интерфейс на шести языках.',
      lead: 'CORE — бесплатное приложение для сосредоточенной учёбы. Занимайтесь с таймером или секундомером, получайте XP за завершённые сессии и выращивайте лес или галактику.',
      whatH: 'Что внутри?',
      items: [
        'Таймер и секундомер, режим перерывов, ежедневная цель и обратный отсчёт до экзамена',
        'XP, уровни, лиги, серии и достижения',
        'Коллекция «Лес» или «Галактика» и магазин аур',
        'Совместный фокус в комнатах с друзьями или в открытых комнатах, а также официальные комнаты: глобальный фокус, глубокая работа, изучение языков, науки о здоровье и подготовка к турецким вступительным экзаменам',
        'Таблица лидеров',
        'Звуки для фокуса: розовый шум, дождь, дрон',
        'Собственные предметы-метки, напоминания и ссылки-приглашения в комнаты',
        'Интерфейс на турецком, английском, немецком, курдском (курманджи), китайском и русском; можно добавить на главный экран, работает офлайн'
      ],
      whoH: 'Для кого?',
      who: 'Для тех, кто готовится к экзаменам, и для всех, кто хочет выработать привычку заниматься регулярно. Пользоваться CORE можно без аккаунта; тогда ваш прогресс хранится только на этом устройстве.',
      botsH: 'Автоматические участники в комнатах',
      bots: 'Чтобы официальные комнаты не выглядели пустыми, в них есть автоматические напарники по учёбе со значком «CORE». Это не настоящие пользователи, а на их карточках профиля написано «автоматический аккаунт». Групповой бонус XP учитывает только настоящих участников.',
      adsH: 'Реклама',
      ads: (priv) => `CORE бесплатен, а его развитие поддерживается рекламой. Реклама показывается на страницах руководств и на некоторых спокойных экранах приложения; в таймере фокуса и в комнатах её нет. Подробности — в <a href="${priv}">Политике конфиденциальности</a>.`,
      dataH: 'Ваши данные',
      data: (priv) => `<a href="${priv}">Политика конфиденциальности</a> объясняет, какие данные мы храним и кто их видит.`,
      contactH: 'Связаться с нами',
      contact: (c) => `Если у вас есть предложения, сообщения об ошибках или вопросы, загляните на страницу <a href="${c}">Контакты</a>.`
    },
    privacy: {
      title: 'Политика конфиденциальности | CORE', h1: 'Политика конфиденциальности',
      description: 'Какие данные хранит CORE, кто может их видеть, какие сторонние сервисы задействованы и как попросить об исправлении или удалении данных.'
    },
    contact: {
      title: 'Контакты | CORE', h1: 'Контакты',
      description: 'Как связаться с CORE по вопросам предложений, сообщений об ошибках, поддержки и запросов на удаление данных.',
      lead: 'Пишите нам с предложениями, сообщениями об ошибках, вопросами поддержки и запросами на удаление данных.',
      emailLabel: 'Электронная почта:', none: 'Адрес для связи сейчас не указан.',
      whenH: 'Что указать в письме',
      items: [
        '<strong>Сообщения об ошибках:</strong> напишите, что вы пытались сделать, что произошло, а также какое устройство и какой браузер вы используете; по возможности приложите скриншот.',
        '<strong>Исправление и удаление данных:</strong> укажите имя пользователя в вашем аккаунте. Запрос на удаление отправьте на этот адрес.',
        '<strong>Жалобы на рекламу:</strong> напишите, где вы увидели рекламу и о чём она была.'
      ],
      outro: 'Мы отвечаем так быстро, как можем.'
    }
  }
};

export function intlPages(ctx, lang) {
  const s = S[lang];
  const u = UI[lang];
  const base = `/${lang}`;
  const cta = makeCta(lang);
  const GUIDES = GUIDE_SETS[lang](cta);
  const pages = [];

  pages.push({
    id: 'guides-index', pair: 'guides-index', lang, kind: 'index', path: `${base}/guides/`, navKey: `${base}/guides/`, ads: false,
    title: s.index.title, h1: s.index.h1, description: s.index.description,
    body: `<p class="lead">${s.index.lead}</p>
<div class="cards">${GUIDES.map((g) => `<a class="card" href="${base}/guides/${g.id}/"><strong>${esc(g.title)}</strong><span>${esc(g.summary)}</span></a>`).join('')}</div>
<p>${s.index.note}</p>`
  });

  for (const g of GUIDES) {
    pages.push({
      id: g.id, pair: g.pair, lang, kind: 'guide', path: `${base}/guides/${g.id}/`, navKey: `${base}/guides/`, ads: true,
      title: `${g.title} | CORE`, h1: g.title, description: g.description, summary: g.summary,
      body: `<p class="meta">${esc(u.updated)}</p>${g.body}`
    });
  }

  const a = s.about;
  pages.push({
    id: 'about', pair: 'about', lang, kind: 'info', path: `${base}/about/`, navKey: `${base}/about/`, ads: false,
    title: a.title, h1: a.h1, description: a.description,
    body: `<p class="lead">${a.lead}</p>
<h2>${a.whatH}</h2>
<ul>
${a.items.map((x) => `<li>${x}</li>`).join('\n')}
</ul>
<h2>${a.whoH}</h2>
<p>${a.who}</p>
<h2>${a.botsH}</h2>
<p>${a.bots}</p>
${ctx.adsenseClient ? `<h2>${a.adsH}</h2>\n<p>${a.ads(`${base}/privacy/`)}</p>` : ''}
<h2>${a.dataH}</h2>
<p>${a.data(`${base}/privacy/`)}</p>
<h2>${a.contactH}</h2>
<p>${a.contact(`${base}/contact/`)}</p>`
  });

  const sections = privacySectionsFor(lang, { adsense: Boolean(ctx.adsenseClient), push: Boolean(ctx.push) });
  const contactLine = ctx.contact
    ? `<p>${esc(TRANSLATIONS[lang].privacyContact.split('{email}')[0])}<a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a></p>`
    : '';
  pages.push({
    id: 'privacy', pair: 'privacy', lang, kind: 'legal', path: `${base}/privacy/`, navKey: `${base}/privacy/`, ads: false,
    title: s.privacy.title, h1: s.privacy.h1, description: s.privacy.description,
    body: `<p class="meta">${esc(TRANSLATIONS[lang].privacyUpdated)}</p>
${sections.map((x) => `<h2>${esc(x.h)}</h2>\n${x.items.map((p) => `<p>${esc(p)}</p>`).join('\n')}`).join('\n')}
${contactLine}`
  });

  const c = s.contact;
  pages.push({
    id: 'contact', pair: 'contact', lang, kind: 'info', path: `${base}/contact/`, navKey: `${base}/contact/`, ads: false,
    title: c.title, h1: c.h1, description: c.description,
    body: `<p class="lead">${c.lead}</p>
${ctx.contact ? `<p><strong>${c.emailLabel}</strong> <a href="mailto:${esc(ctx.contact)}">${esc(ctx.contact)}</a></p>` : `<p>${c.none}</p>`}
<h2>${c.whenH}</h2>
<ul>
${c.items.map((x) => `<li>${x}</li>`).join('\n')}
</ul>
<p>${c.outro}</p>`
  });

  return pages;
}
