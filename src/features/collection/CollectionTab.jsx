import React from 'react';
import GrowthArt from './GrowthArt.jsx';
import { formatDate } from '../../i18n/lang.js';

export default function CollectionTab({ t, lang, items, theme, setTheme, accentClass }) {
  const done = items.filter((i) => !i.wilted).length;
  const wilted = items.length - done;
  const themes = [['orman', t.themeForest], ['galaksi', t.themeGalaxy]];

  return (
    <div className="w-full max-w-sm flex flex-col h-full py-4 animate-in fade-in zoom-in-95 duration-500">
      <h2 className={`text-xs font-bold tracking-[0.3em] uppercase mb-4 text-center ${accentClass}`}>{t.collection}</h2>

      <div className="flex items-center self-center p-1 bg-white/[0.03] border border-white/10 rounded-full backdrop-blur-md mb-4 shadow-sm">
        {themes.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTheme(id)}
            aria-pressed={theme === id}
            className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wider transition-all ${theme === id ? 'bg-white/15 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        {[[t.collectionDone, done], [t.collectionWilted, wilted]].map(([label, value]) => (
          <div key={label} className="p-3 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{label}</span>
            <div className="text-2xl font-bold text-white mt-0.5 tabular-nums">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
        {items.length === 0 ? (
          <p className="text-xs text-slate-400 text-center leading-relaxed mt-6 px-4">{t.collectionEmpty}</p>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {items.map((item) => (
              <div key={item.id} className="bg-white/[0.03] border border-white/10 rounded-2xl p-2 flex flex-col items-center">
                <GrowthArt theme={item.theme} progress={item.progress} wilted={item.wilted} className="w-full aspect-square" />
                <span className="text-[9px] font-semibold text-slate-400 tabular-nums mt-1 text-center">
                  {formatDate(new Date(item.ts), lang, { day: 'numeric', month: 'short' })} · {item.wilted ? t.cancelled + (item.mins >= 1 ? ' ' + item.mins + t.unitGap + t.unitMin : '') : item.mins + t.unitGap + t.unitMin}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
