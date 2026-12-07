import React, { useEffect, useRef, useState } from 'react';
import { Flag } from 'lucide-react';
import { REPORT_REASONS } from '../lib/moderation.js';
import { mt } from '../i18n/moderationText.js';

const REASON_KEY = { spam: 'reasonSpam', offensive: 'reasonOffensive', harassment: 'reasonHarassment', other: 'reasonOther' };

// Oda veya kullanıcı bildirme penceresi: neden seçilir, "Bildir" ile gönderilir. onSubmit(reason) → Promise
export default function ReportDialog({ lang = 'tr', kind = 'user', name = '', busy = false, onSubmit, onClose }) {
  const [reason, setReason] = useState('');
  const firstRef = useRef(null);

  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, busy]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-title"
      data-testid="report-dialog"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose?.();
      }}
    >
      <div className="w-full max-w-sm max-h-full overflow-y-auto rounded-3xl border border-white/15 bg-slate-900 p-5 text-white shadow-2xl">
        <h2 id="report-title" className="flex items-center gap-2 text-sm font-bold">
          <Flag className="w-4 h-4 text-amber-300" /> {mt(lang, kind === 'room' ? 'reportRoom' : 'reportUser')}
        </h2>
        {name && <p className="mt-1 text-xs text-slate-300 break-words">{name}</p>}
        <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">{mt(lang, 'reportWhy')}</p>

        <div role="radiogroup" aria-labelledby="report-title" className="mt-3 space-y-1.5">
          {REPORT_REASONS.map((r, i) => (
            <label
              key={r}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs cursor-pointer transition ${reason === r ? 'border-white/40 bg-white/10' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'}`}
            >
              <input
                ref={i === 0 ? firstRef : undefined}
                type="radio"
                name="report-reason"
                value={r}
                data-testid={`report-reason-${r}`}
                checked={reason === r}
                disabled={busy}
                onChange={() => setReason(r)}
                className="accent-white"
              />
              <span>{mt(lang, REASON_KEY[r])}</span>
            </label>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            data-testid="report-cancel"
            disabled={busy}
            onClick={onClose}
            className="flex-1 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-slate-200 transition cursor-pointer disabled:opacity-50"
          >
            {mt(lang, 'cancel')}
          </button>
          <button
            type="button"
            data-testid="report-send"
            disabled={!reason || busy}
            onClick={() => onSubmit?.(reason)}
            className="flex-1 py-2 rounded-xl bg-white text-slate-950 text-xs font-bold transition cursor-pointer hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? mt(lang, 'sending') : mt(lang, 'send')}
          </button>
        </div>
      </div>
    </div>
  );
}
