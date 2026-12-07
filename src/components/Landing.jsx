import React, { useEffect, useState } from 'react';
import { LANGS, detectLang, htmlLangOf } from '../i18n/lang.js';
import { TRANSLATIONS } from '../i18n/translations.js';
import { usePresenceCount } from '../lib/usePresence.js';
import { showPresence, presenceText } from '../lib/presence.js';
import { readLandingLang, saveLandingLang, guidesPathFor, toolsPathFor } from '../lib/landing.js';
import SiteLinks from './SiteLinks.jsx';

// Tanıtım ana sayfası: ilk kez gelen, kayıtlı verisi olmayan tarayıcı ziyaretçisine gösterilir (karar: src/lib/landing.js).
// Giriş gerektirmez. Canlı sayaç yalnızca 3 ve üstü kişi odaktaysa görünür; okunamazsa hiç görünmez.
const FEATURES = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];

function initialLang() {
  const saved = readLandingLang();
  if (saved) return saved;
  return detectLang(typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : [], 'tr');
}

export default function Landing({ onEnter }) {
  const [lang, setLang] = useState(initialLang);
  const t = TRANSLATIONS[lang];
  const count = usePresenceCount({ active: true, signedIn: true }); // sayaç herkese açık okunur (kural: presence okuma açık)
  const tools = toolsPathFor(lang);

  useEffect(() => {
    document.documentElement.lang = htmlLangOf(lang);
  }, [lang]);

  const pick = (id) => {
    setLang(id);
    saveLandingLang(id);
  };

  return (
    <div data-testid="landing" className="fixed inset-0 overflow-y-auto bg-[#020617] text-slate-200">
      <div className="mx-auto max-w-3xl px-5 pb-10 pt-5">
        <header className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-bold tracking-[0.35em] text-white" aria-label="CORE">CORE</span>
          <div role="group" aria-label="Language" className="flex flex-wrap justify-end gap-1">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                lang={htmlLangOf(l.id)}
                data-testid={`landing-lang-${l.id}`}
                aria-pressed={lang === l.id}
                onClick={() => pick(l.id)}
                className={`rounded-full px-3 py-2 text-[11px] font-semibold tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 ${lang === l.id ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'}`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </header>

        <main>
          <section className="pb-8 pt-12 text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">{t.landKicker}</p>
            <h1 className="mb-4 text-4xl font-bold leading-tight text-white sm:text-5xl">{t.landTitle}</h1>
            <p className="mx-auto mb-7 max-w-xl text-[15px] leading-relaxed text-slate-300">{t.landSub}</p>
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                data-testid="landing-start"
                onClick={() => onEnter(false, lang)}
                className="w-full rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:w-auto"
              >
                {t.landStart}
              </button>
              <button
                type="button"
                data-testid="landing-login"
                onClick={() => onEnter(true, lang)}
                className="w-full rounded-2xl border border-white/20 px-7 py-3.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 sm:w-auto"
              >
                {t.landLogin}
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-400">{t.landStartNote}</p>
            {showPresence(count) && (
              <p role="status" data-testid="landing-live" className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-semibold text-slate-200">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400"></span>
                </span>
                {presenceText(t.presenceNow, count, lang)}
              </p>
            )}
          </section>

          <section aria-labelledby="land-features" className="py-6">
            <h2 id="land-features" className="mb-4 text-lg font-bold text-white">{t.landFeaturesTitle}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {FEATURES.map((k) => (
                <li key={k} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <h3 className="mb-1 text-[15px] font-semibold text-white">{t[`land${k}T`]}</h3>
                  <p className="text-[13px] leading-relaxed text-slate-400">{t[`land${k}D`]}</p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="land-how" className="py-6">
            <h2 id="land-how" className="mb-4 text-lg font-bold text-white">{t.landHowTitle}</h2>
            <ol className="space-y-2.5">
              {['landS1', 'landS2', 'landS3'].map((k, i) => (
                <li key={k} className="flex items-start gap-3 text-[14px] text-slate-300">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white" aria-hidden="true">{i + 1}</span>
                  <span>{t[k]}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="land-res" className="py-6">
            <h2 id="land-res" className="mb-3 text-lg font-bold text-white">{t.landResTitle}</h2>
            <ul className="space-y-2 text-[14px]">
              <li>
                <a href={guidesPathFor(lang)} className="text-slate-200 underline underline-offset-4 hover:text-white">{t.landResGuides}</a>
              </li>
              {tools && (
                <li>
                  <a href={tools} className="text-slate-200 underline underline-offset-4 hover:text-white">{t.landResTools}</a>
                </li>
              )}
            </ul>
          </section>
        </main>

        <footer className="mt-4 border-t border-white/10 pt-5">
          <SiteLinks lang={lang} className="!text-[12px] !text-slate-400" />
        </footer>
      </div>
    </div>
  );
}
