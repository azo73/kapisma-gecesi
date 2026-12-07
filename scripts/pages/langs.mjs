// Herkese açık sayfaların dilleri ve ortak arayüz metinleri (menü, alt bilgi, dil bağlantıları).
// Rehber/hakkında/gizlilik/iletişim sayfaları: Türkçe (/rehber/...), İngilizce (/en/...), Almanca (/de/...), Çince (/zh/...), Rusça (/ru/...).
// Kürtçe için sayfa yoktur (uygulamada Kürtçe kullananlar Türkçe sayfalara yönlenir).
export const PAGE_LANGS = ['tr', 'en', 'de', 'zh', 'ru'];

export const LANG_META = {
  tr: { html: 'tr', hreflang: 'tr', og: 'tr_TR', label: 'Türkçe', index: '/rehber/' },
  en: { html: 'en', hreflang: 'en', og: 'en_US', label: 'English', index: '/en/guides/' },
  de: { html: 'de', hreflang: 'de', og: 'de_DE', label: 'Deutsch', index: '/de/guides/' },
  zh: { html: 'zh-CN', hreflang: 'zh-CN', og: 'zh_CN', label: '中文', index: '/zh/guides/' },
  ru: { html: 'ru', hreflang: 'ru', og: 'ru_RU', label: 'Русский', index: '/ru/guides/' }
};

export const UI = {
  tr: {
    nav: [['Rehber', '/rehber/'], ['Araçlar', '/arac/'], ['Hakkında', '/hakkinda/'], ['Gizlilik', '/gizlilik/'], ['İletişim', '/iletisim/']],
    crumbs: 'Sayfa yolu', open: "CORE'u aç", skip: 'Ana içeriğe geç', tagline: 'Öğrenciler için odaklanma uygulaması', siteMenu: 'Site menüsü', footerMenu: 'Alt menü',
    langMenu: 'Dil', ad: 'Reklam', more: 'Diğer rehberler', updated: 'Güncelleme: 2 Aralık 2026'
  },
  en: {
    nav: [['Guides', '/en/guides/'], ['About', '/en/about/'], ['Privacy', '/en/privacy/'], ['Contact', '/en/contact/']],
    crumbs: 'Breadcrumb', open: 'Open CORE', skip: 'Skip to content', tagline: 'A focus app for students', siteMenu: 'Site menu', footerMenu: 'Footer menu',
    langMenu: 'Language', ad: 'Advertisement', more: 'More guides', updated: 'Updated: December 2, 2026'
  },
  de: {
    nav: [['Ratgeber', '/de/guides/'], ['Über CORE', '/de/about/'], ['Datenschutz', '/de/privacy/'], ['Kontakt', '/de/contact/']],
    crumbs: 'Seitenpfad', open: 'CORE öffnen', skip: 'Zum Inhalt springen', tagline: 'Eine Fokus-App für Lernende', siteMenu: 'Website-Menü', footerMenu: 'Fußzeilenmenü',
    langMenu: 'Sprache', ad: 'Werbung', more: 'Weitere Ratgeber', updated: 'Aktualisiert: 2. Dezember 2026'
  },
  zh: {
    nav: [['学习指南', '/zh/guides/'], ['关于', '/zh/about/'], ['隐私', '/zh/privacy/'], ['联系', '/zh/contact/']],
    crumbs: '页面路径', open: '打开 CORE', skip: '跳到正文', tagline: '为学生打造的专注应用', siteMenu: '网站菜单', footerMenu: '页脚菜单',
    langMenu: '语言', ad: '广告', more: '更多指南', updated: '更新日期：2026 年 12 月 2 日'
  },
  ru: {
    nav: [['Руководства', '/ru/guides/'], ['О проекте', '/ru/about/'], ['Конфиденциальность', '/ru/privacy/'], ['Контакты', '/ru/contact/']],
    crumbs: 'Навигационная цепочка', open: 'Открыть CORE', skip: 'Перейти к содержимому', tagline: 'Приложение для фокуса и учёбы', siteMenu: 'Меню сайта', footerMenu: 'Меню внизу страницы',
    langMenu: 'Язык', ad: 'Реклама', more: 'Другие руководства', updated: 'Обновлено: 2 декабря 2026 г.'
  }
};
