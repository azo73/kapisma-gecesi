import React, { useState } from 'react';
import { UserPlus, Link2, X, User } from 'lucide-react';
import { durationText } from '../lib/recap.js';

// Sıralama sekmesindeki "Arkadaşlar" görünümü: kullanıcı adıyla ekle, davet bağlantısı paylaş, bu haftanın sıralaması.
export default function FriendsPanel({ t, lang, aura, rows, status, loggedIn, onLogin, onAdd, onRemove, onInvite }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState('');

  if (!loggedIn) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center px-4" data-testid="friends-login">
        <p className="text-xs text-slate-300 leading-relaxed">{t.friendsNeedLogin}</p>
        <button type="button" onClick={onLogin} className="px-5 py-2.5 bg-white text-slate-950 font-bold text-xs tracking-wider rounded-xl shadow-xl hover:bg-slate-200 transition cursor-pointer">
          {t.loginBtn}
        </button>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const v = name.trim();
    if (!v || busy) return;
    setBusy(true);
    try {
      const ok = await onAdd(v);
      if (ok) setName('');
    } finally {
      setBusy(false);
    }
  };

  const others = rows.filter((r) => !r.isSelf).length;

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3" data-testid="friends-panel">
      <form onSubmit={submit} className="flex items-center gap-2 shrink-0">
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 40))}
          placeholder={t.friendsAddPlaceholder}
          aria-label={t.friendsAddPlaceholder}
          data-testid="friends-input"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-white/30"
        />
        <button type="submit" disabled={busy || !name.trim()} data-testid="friends-add" className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white text-slate-950 text-xs font-bold hover:bg-slate-200 disabled:opacity-50 transition cursor-pointer">
          <UserPlus className="w-3.5 h-3.5" /> {t.friendsAdd}
        </button>
      </form>
      <button type="button" onClick={onInvite} data-testid="friends-invite" className="shrink-0 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-[11px] font-semibold text-slate-200 hover:bg-white/10 transition cursor-pointer">
        <Link2 className="w-3.5 h-3.5" /> {t.friendsInvite}
      </button>
      <p className="text-[10px] text-slate-500 text-center shrink-0">{t.friendsBoardHint}</p>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-2.5">
        {status === 'loading' && rows.length <= 1 ? (
          <p className="text-center text-xs text-slate-400 py-6" role="status">…</p>
        ) : status === 'error' ? (
          <p className="text-center text-xs text-amber-300 py-6" data-testid="friends-error">{t.friendsLoadFailed}</p>
        ) : others === 0 ? (
          <p className="text-center text-xs text-slate-400 py-6 leading-relaxed" data-testid="friends-empty">{t.friendsEmpty}</p>
        ) : null}
        {rows.map((r) => (
          <div key={r.uid} data-testid={`friend-row-${r.uid}`} className={`flex items-center justify-between p-3 rounded-2xl border backdrop-blur-md ${r.isSelf ? `bg-white/10 border-white/25 ${aura.glow}` : 'bg-white/[0.03] border-white/5'}`}>
            <div className="flex items-center gap-3 min-w-0">
              <span className={`text-xs font-bold w-5 text-center shrink-0 ${r.rank === 1 ? 'text-yellow-400' : r.rank === 2 ? 'text-slate-200' : r.rank === 3 ? 'text-orange-400' : 'text-slate-400'}`}>{r.rank}</span>
              <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                {r.avatarUrl ? <img src={r.avatarUrl} alt="" className="w-full h-full object-cover" /> : <User className="w-4 h-4 text-slate-400" />}
              </div>
              <div className="flex flex-col min-w-0">
                <span className={`text-sm truncate ${r.isSelf ? 'text-white font-bold' : 'text-slate-200 font-medium'}`}>
                  {r.name}
                  {r.isSelf && <span className="ml-1.5 text-[10px] font-semibold text-slate-400">({t.friendsYou})</span>}
                </span>
                {r.streak > 0 && <span className="text-[10px] font-bold text-amber-400">🔥{r.streak}</span>}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              <span className={`text-xs font-bold tabular-nums ${r.isSelf ? aura.text : 'text-slate-300'}`} data-testid={`friend-mins-${r.uid}`}>{durationText(r.mins, lang)}</span>
              {!r.isSelf &&
                (asking === r.uid ? (
                  <button
                    type="button"
                    onClick={async () => {
                      setAsking('');
                      await onRemove(r.uid);
                    }}
                    data-testid={`friend-remove-${r.uid}`}
                    className="px-2 py-1 rounded-lg bg-red-500/20 border border-red-500/30 text-[10px] font-bold text-red-300 cursor-pointer"
                  >
                    {t.friendsRemoveConfirm}
                  </button>
                ) : (
                  <button type="button" onClick={() => setAsking(r.uid)} aria-label={`${t.friendsRemove}: ${r.name}`} data-testid={`friend-remove-${r.uid}`} className="p-1 rounded-full text-slate-500 hover:text-slate-200 hover:bg-white/10 transition cursor-pointer">
                    <X className="w-3.5 h-3.5" />
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
