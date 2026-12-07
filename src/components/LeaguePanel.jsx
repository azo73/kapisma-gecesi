import { User } from 'lucide-react';
import { durationText } from '../lib/recap.js';
import { titleLabel } from '../lib/achievements.js';
import { fmt } from '../lib/utils.js';

// Haftalık lig sekmesi: bu hafta (canlı) / geçen hafta (kesinleşmiş). Satırlar lib/weeklyLeague.js'den gelir (rank, uid, username, mins…).
export default function LeaguePanel({ t, lang, aura, week, onWeek, rows, status, selfUid, daysLeft, loggedIn, onLogin }) {
  const list = rows || [];
  const hasSelf = Boolean(selfUid) && list.some((r) => r.uid === selfUid);
  return (
    <div className="flex-1 min-h-0 flex flex-col mb-4" data-testid="league-panel" data-week={week}>
      <div role="group" aria-label={t.leagueTab} className="grid grid-cols-2 gap-1 p-1 mb-2.5 rounded-xl bg-white/[0.03] border border-white/10 shrink-0">
        {[['this', t.leagueThis], ['last', t.leagueLast]].map(([id, label]) => (
          <button key={id} type="button" aria-pressed={week === id} data-testid={`league-week-${id}`} onClick={() => onWeek(id)} className={`py-1 rounded-lg text-[10px] font-bold tracking-wider transition cursor-pointer ${week === id ? 'bg-white/15 text-white' : 'text-slate-400 hover:bg-white/10'}`}>
            {label}
          </button>
        ))}
      </div>
      <p className="text-[10px] leading-relaxed text-slate-400 mb-1" data-testid="league-info">
        {week === 'this' ? fmt(t.leagueInfoThis, { n: daysLeft }) : t.leagueInfoLast}
      </p>
      <p className="text-[10px] leading-relaxed text-slate-500 mb-2.5" data-testid="league-reward-hint">{t.leagueRewardHint}</p>
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2.5" data-testid="league-list">
        {status === 'error' ? (
          <p className="text-center text-xs text-amber-300/90 py-8" role="alert" data-testid="league-error">{t.leagueError}</p>
        ) : status === 'loading' ? (
          <p className="text-center text-xs text-slate-400 py-8" data-testid="league-loading">…</p>
        ) : list.length === 0 ? (
          <p className="text-center text-xs text-slate-400 py-8" data-testid="league-empty">{week === 'this' ? t.leagueEmptyThis : t.leagueEmptyLast}</p>
        ) : (
          list.map((r) => {
            const isSelf = Boolean(selfUid) && r.uid === selfUid;
            const title = titleLabel(r.title, lang);
            return (
              <div key={r.uid} data-testid="league-row" data-uid={r.uid} data-rank={r.rank} className={`flex items-center justify-between p-3 rounded-2xl border backdrop-blur-md ${isSelf ? `bg-white/10 border-white/25 ${aura.glow}` : 'bg-white/[0.03] border-white/5'}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`text-xs font-bold w-5 text-center shrink-0 ${r.rank === 1 ? 'text-yellow-400' : r.rank === 2 ? 'text-slate-200' : r.rank === 3 ? 'text-orange-400' : 'text-slate-400'}`}>{r.rank}</span>
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    {r.avatarUrl ? <img src={r.avatarUrl} alt={r.username} className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-slate-400" aria-hidden="true" />}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className={`text-sm tracking-wide truncate ${isSelf ? 'text-white font-bold' : 'text-slate-200 font-medium'}`}>
                      {r.username}
                      {isSelf && <span className="ml-1.5 text-[9px] font-bold text-emerald-300">· {t.leagueYou}</span>}
                    </span>
                    {title && <span className="text-[10px] text-slate-400 truncate">{title}</span>}
                  </div>
                </div>
                <span className={`text-xs font-bold tracking-wider tabular-nums shrink-0 ml-2 ${isSelf ? aura.text : 'text-slate-400'}`}>{durationText(r.mins, lang)}</span>
              </div>
            );
          })
        )}
        {status === 'ready' && week === 'this' && (
          <p className="text-center text-[10px] text-slate-500 pt-1" data-testid="league-self-note">
            {!loggedIn ? (
              <button type="button" onClick={onLogin} className="underline underline-offset-2 hover:text-slate-300 cursor-pointer">{t.leagueGuest}</button>
            ) : !hasSelf ? (
              t.leagueSelfNone
            ) : null}
          </p>
        )}
      </div>
    </div>
  );
}
