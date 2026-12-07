import { useEffect } from "react";
import { X } from "lucide-react";
import { TRANSLATIONS } from "../i18n/translations.js";
import { privacySectionsFor } from "../lib/privacy.js";
import { ADSENSE_ON } from "../lib/adsConfig.js";
import { PUSH_ON } from "../lib/pushConfig.js";

// İletişim adresi koddan değil, derleme zamanı ortam değişkeninden gelir (.env: VITE_CONTACT_EMAIL).
// Tanımlı değilse "silme talebi" satırı hiç gösterilmez.
const RAW_CONTACT = (import.meta.env.VITE_CONTACT_EMAIL || "").trim();
const CONTACT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(RAW_CONTACT) ? RAW_CONTACT : "";

export default function PrivacyModal({ onClose, lang = "tr" }) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.tr;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const [before, after] = t.privacyContact.split("{email}");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="flex w-full max-w-md max-h-full flex-col rounded-3xl border border-white/15 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 px-6 pt-6 pb-3">
          <div>
            <h2 id="privacy-title" className="text-sm font-bold tracking-[0.15em] uppercase text-slate-200">
              {t.privacyTitle}
            </h2>
            <p className="mt-1 text-[10px] text-slate-500">{t.privacyUpdated}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label={t.close}
            className="p-1 -mr-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="custom-scrollbar overflow-y-auto px-6 pb-6 space-y-4 text-xs leading-relaxed text-slate-300">
          {privacySectionsFor(lang, { adsense: ADSENSE_ON, push: PUSH_ON }).map((sec) => (
            <section key={sec.h}>
              <h3 className="mb-1.5 text-[11px] font-bold tracking-widest uppercase text-slate-400">{sec.h}</h3>
              <div className="space-y-2">
                {sec.items.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
          {CONTACT && (
            <p className="text-slate-300">
              {before}
              <a href={`mailto:${CONTACT}`} className="font-semibold text-white underline underline-offset-2">
                {CONTACT}
              </a>
              {after}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
