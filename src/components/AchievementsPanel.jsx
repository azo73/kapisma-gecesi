// Başarımlar: İstatistik sekmesindeki özet kartı ve tüm listenin açıldığı pencere (unvan seçimiyle).
// Yalnızca görünümdür; açılma kuralları lib/achievements.js, durum App.jsx içindedir.
import { useEffect } from 'react';
import { Trophy, X, Check } from 'lucide-react';
import { fmt } from '../lib/utils.js';
import { RARITY, RARITY_ORDER, rarityLabel } from '../data/rarity.js';
import { AURAS_DATA } from '../data/auras.js';
import {
  ACHIEVEMENTS,
  achName,
  achDesc,
  progressOf,
  nextUp,
  titleLabel,
  unlockedTitles
} from '../lib/achievements.js';
import { auraLabelOf } from '../i18n/dataNames.js';

const card = 'p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md';
const label = 'text-[10px] font-bold tracking-widest text-slate-400 uppercase';

function Bar({ value, max, name, cls = 'bg-white/70' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden"
    >
      <div style={{ width: `${pct}%` }} className={`h-full rounded-full transition-all duration-500 ${cls}`} />
    </div>
  );
}

export function RarityBadge({ rarity, lang }) {
  const r = RARITY[rarity] || RARITY.common;
  return (
    <span className={`shrink-0 px-1.5 py-0.5 rounded-md border text-[9px] font-bold tracking-wide ${r.cls}`}>
      {rarityLabel(rarity, lang)}
    </span>
  );
}

const auraLabel = (id, lang) => {
  const a = AURAS_DATA.find((x) => x.id === id);
  return a ? auraLabelOf(a, lang) : '';
};

// ------------------------------------------------------------------ özet kartı

export function AchievementsCard({ t, lang, stats, unlocked, onOpen }) {
  const total = ACHIEVEMENTS.length;
  const count = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
  const upcoming = nextUp(stats, unlocked, 3);
  return (
    <div className={`${card} space-y-3`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`${label} flex items-center gap-1.5`}>
          <Trophy className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" /> {t.achTitle}
        </span>
        <span className="text-[11px] font-bold tabular-nums text-slate-200" data-testid="ach-count">
          {count} / {total}
        </span>
      </div>
      <Bar value={count} max={total} name={t.achTitle} cls="bg-amber-300" />

      {upcoming.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <span className="text-[10px] font-semibold text-slate-500">{t.achNext}</span>
          {upcoming.map((a) => {
            const p = progressOf(a, stats);
            const name = achName(a, lang);
            return (
              <div key={a.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-200 truncate">
                    <span aria-hidden="true">{a.icon}</span> {name}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 tabular-nums shrink-0">
                    +{a.reward} XP
                  </span>
                </div>
                <Bar value={p.value} max={p.target} name={name} cls={RARITY[a.rarity].bar} />
                <span className="block text-[10px] text-slate-500 tabular-nums">
                  {p.value} / {p.target}
                </span>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onOpen}
        className="w-full py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-[11px] font-bold tracking-wider text-slate-200 transition cursor-pointer"
      >
        {t.achAll}
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ tam liste

export function AchievementsModal({ t, lang, stats, unlocked, activeTitle, onTitle, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const titles = unlockedTitles(unlocked);
  const count = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;
  // Açılmışlar önce; ardından nadirlik ve hedef sırasıyla
  const list = [...ACHIEVEMENTS].sort((a, b) => {
    const ua = unlocked[a.id] ? 0 : 1;
    const ub = unlocked[b.id] ? 0 : 1;
    if (ua !== ub) return ua - ub;
    const ra = RARITY_ORDER.indexOf(a.rarity);
    const rb = RARITY_ORDER.indexOf(b.rarity);
    return ra !== rb ? ra - rb : a.target - b.target;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ach-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="flex w-full max-w-md max-h-full flex-col rounded-3xl border border-white/15 bg-slate-900 text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
          <div>
            <h2 id="ach-title" className="text-sm font-bold tracking-[0.15em] uppercase text-slate-200">
              {t.achTitle}
            </h2>
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
              {count} / {ACHIEVEMENTS.length}
            </p>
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

        <div className="px-5 pb-3">
          <span className={label}>{t.achTitleHeading}</span>
          <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label={t.achTitleHeading}>
            <button
              type="button"
              aria-pressed={!activeTitle}
              onClick={() => onTitle('')}
              className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold transition cursor-pointer ${!activeTitle ? 'bg-white/15 border-white/30 text-white' : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200'}`}
            >
              {t.achNoTitle}
            </button>
            {titles.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeTitle === id}
                onClick={() => onTitle(id)}
                className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold transition cursor-pointer ${activeTitle === id ? 'bg-white/15 border-white/30 text-white' : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200'}`}
              >
                {titleLabel(id, lang)}
              </button>
            ))}
          </div>
        </div>

        <ul className="flex-1 overflow-y-auto custom-scrollbar px-5 pb-5 space-y-2.5" data-testid="ach-list">
          {list.map((a) => {
            const done = Boolean(unlocked[a.id]);
            const p = progressOf(a, stats);
            const name = achName(a, lang);
            return (
              <li
                key={a.id}
                data-ach={a.id}
                data-done={done ? '1' : '0'}
                className={`p-3 rounded-2xl border ${done ? 'bg-white/[0.06] border-white/15' : 'bg-white/[0.02] border-white/5'}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-lg border ${done ? 'bg-white/10 border-white/20' : 'bg-white/[0.03] border-white/10 grayscale opacity-60'}`}
                  >
                    {a.icon}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-semibold ${done ? 'text-white' : 'text-slate-300'}`}>{name}</span>
                      <RarityBadge rarity={a.rarity} lang={lang} />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-snug">{achDesc(a, lang)}</p>
                    {done ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                        <Check className="w-3 h-3" aria-hidden="true" /> {t.achDone} · {unlocked[a.id]}
                      </span>
                    ) : (
                      <div className="space-y-1 pt-0.5">
                        <Bar value={p.value} max={p.target} name={name} cls={RARITY[a.rarity].bar} />
                        <span className="block text-[10px] text-slate-500 tabular-nums">
                          {p.value} / {p.target}
                        </span>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <span className="text-[10px] font-semibold text-amber-300/90 tabular-nums">+{a.reward} XP</span>
                      {a.title && (
                        <span className="text-[10px] text-slate-400">
                          {fmt(t.achTitleTag, { title: titleLabel(a.id, lang) })}
                        </span>
                      )}
                      {a.aura && (
                        <span className="text-[10px] text-slate-400">
                          {fmt(t.achAuraTag, { aura: auraLabel(a.aura, lang) })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
