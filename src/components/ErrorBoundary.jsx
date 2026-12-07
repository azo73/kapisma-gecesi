import React from 'react';
import { STORAGE_KEY } from '../lib/constants.js';
import { detectLang } from '../i18n/lang.js';

// Bir bileşen beklenmedik şekilde çökerse beyaz ekran yerine kullanıcıya yol gösteren bir ekran gösterir.
const TEXT = {
  tr: {
    title: 'Bir şeyler ters gitti',
    body: 'Beklenmedik bir hata oluştu. Odak ilerlemen cihazında saklı; sayfayı yenilemek çoğu zaman sorunu çözer.',
    reload: 'SAYFAYI YENİLE'
  },
  en: {
    title: 'Something went wrong',
    body: 'An unexpected error occurred. Your focus progress is stored on this device; reloading usually fixes it.',
    reload: 'RELOAD PAGE'
  },
  zh: {
    title: '出了点问题',
    body: '发生了意外错误。你的专注进度保存在此设备上；刷新页面通常可以解决问题。',
    reload: '刷新页面'
  },
  ru: {
    title: 'Что-то пошло не так',
    body: 'Произошла непредвиденная ошибка. Ваш прогресс сохранён на этом устройстве; обычно помогает перезагрузка страницы.',
    reload: 'ПЕРЕЗАГРУЗИТЬ'
  }
};

function pickLang() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    // Hata ekranı Türkçe, İngilizce, Çince ve Rusça: Almanca İngilizceye, Kürtçe Türkçeye düşer
    if (saved.lang === 'zh' || saved.lang === 'ru') return saved.lang;
    if (saved.lang === 'en' || saved.lang === 'de') return 'en';
    if (saved.lang === 'tr' || saved.lang === 'ku') return 'tr';
  } catch (e) {}
  // Kayıtlı dil yoksa tarayıcı dili (uygulamayla aynı kural); Almanca İngilizceye, Kürtçe Türkçeye düşer
  const d = typeof navigator !== 'undefined' ? detectLang(navigator.languages?.length ? navigator.languages : [navigator.language], 'tr') : 'tr';
  if (d === 'zh' || d === 'ru') return d;
  return d === 'tr' || d === 'ku' ? 'tr' : 'en';
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('CORE hata yakalandı:', error, info && info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    const t = TEXT[pickLang()];
    return (
      <div
        role="alert"
        className="w-full h-dvh flex flex-col items-center justify-center gap-4 px-6 text-center bg-gradient-to-b from-slate-900 to-slate-950 text-slate-100"
      >
        <span className="text-sm font-bold tracking-[0.35em] text-white/90">CORE</span>
        <h1 className="text-lg font-bold text-white">{t.title}</h1>
        <p className="max-w-xs text-xs leading-relaxed text-slate-300">{t.body}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-8 py-3 bg-white text-slate-950 rounded-2xl font-bold text-xs tracking-[0.2em] hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          {t.reload}
        </button>
      </div>
    );
  }
}
