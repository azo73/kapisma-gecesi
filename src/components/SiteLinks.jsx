import React from 'react';
import { tx, htmlLangOf } from '../i18n/lang.js';
import { isTwa } from '../lib/twa.js';

// Herkese açık sayfalara (rehber, hakkında, gizlilik, iletişim) sade bağlantılar. Yeni sekmede açılır:
// devam eden bir odak oturumu varsa uygulamadan ayrılmaya gerek kalmasın. (<nav> yerine role="navigation": ana menüyle
// aynı etiket adını paylaşmasın, `nav` seçicisi yalnızca alt menüyü bulsun.)
// Sayfalar Türkçe, İngilizce, Almanca, Çince ve Rusça yazılmıştır; Kürtçe (Kurmancî) kullananlar Türkçe sayfalara gider.
// Reklam gösterilen sayfalar (rehberler, araçlar): Play sürümünde (TWA) bağlantı verilmez
const AD_PAGES = /^\/(rehber|arac|en\/guides|de\/guides|zh\/guides|ru\/guides)\//;
const LINKS = {
  tr: [
    ['Rehber', '/rehber/'],
    ['Araçlar', '/arac/'],
    ['Hakkında', '/hakkinda/'],
    ['Gizlilik', '/gizlilik/'],
    ['İletişim', '/iletisim/']
  ],
  en: [
    ['Guides', '/en/guides/'],
    ['About', '/en/about/'],
    ['Privacy', '/en/privacy/'],
    ['Contact', '/en/contact/']
  ],
  de: [
    ['Ratgeber', '/de/guides/'],
    ['Über CORE', '/de/about/'],
    ['Datenschutz', '/de/privacy/'],
    ['Kontakt', '/de/contact/']
  ],
  zh: [
    ['学习指南', '/zh/guides/'],
    ['关于', '/zh/about/'],
    ['隐私', '/zh/privacy/'],
    ['联系', '/zh/contact/']
  ],
  ru: [
    ['Руководства', '/ru/guides/'],
    ['О проекте', '/ru/about/'],
    ['Конфиденциальность', '/ru/privacy/'],
    ['Контакты', '/ru/contact/']
  ]
};

export default function SiteLinks({ lang = 'tr', className = '', hideOnShort = false }) {
  const pageLang = LINKS[lang] ? lang : 'tr'; // Kürtçe → Türkçe sayfalar
  // Google Play (TWA) sürümünde reklamlı rehber sayfalarına bağlantı verilmez (listenin ilk öğesi rehberdir): AdSense uygulama içi reklam kuralı
  const items = isTwa() ? LINKS[pageLang].filter(([, href]) => !AD_PAGES.test(href)) : LINKS[pageLang];
  return (
    <div role="navigation" aria-label={tx(lang, 'Site bağlantıları', 'Site links', 'Website-Links', 'Girêdanên malperê', '网站链接', 'Ссылки сайта')} data-testid="site-links" className={`${hideOnShort ? 'hidden [@media(min-height:740px)]:flex' : 'flex'} items-center justify-center gap-3 text-[10px] text-slate-500 ${className}`}>
      {items.map(([label, href]) => (
        <a key={href} href={href} lang={htmlLangOf(pageLang)} hrefLang={htmlLangOf(pageLang)} target="_blank" rel="noopener" className="hover:text-slate-300 underline-offset-2 hover:underline transition">
          {label}
        </a>
      ))}
    </div>
  );
}
