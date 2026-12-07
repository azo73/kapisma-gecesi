import React, { useEffect, useRef, useState } from 'react';
import { Share2, Download, X, CalendarDays } from 'lucide-react';
import { drawRecap, ensureFonts, canvasToBlob, shareRecap, downloadBlob } from '../lib/recapCard.js';
import { drawMilestone } from '../lib/milestoneCard.js';

// Haftalık özet penceresi: kartın önizlemesi + paylaş / kaydet. Kart canvas'a çizilir (1080×1920), önizleme küçültülür.
export default function RecapModal({ t, model, accent, onClose, showToast }) {
  const canvasRef = useRef(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      await ensureFonts();
      if (alive && canvasRef.current) (model.layout === 'milestone' ? drawMilestone : drawRecap)(canvasRef.current, model, accent);
    })();
    return () => {
      alive = false;
    };
  }, [model, accent]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const act = async (mode) => {
    if (busy || !canvasRef.current) return;
    setBusy(true);
    try {
      const blob = await canvasToBlob(canvasRef.current);
      if (mode === 'share') {
        const r = await shareRecap(blob, { name: model.fileName, text: model.shareText, title: 'CORE' });
        if (r === 'saved') showToast(t.recapSaved);
      } else {
        downloadBlob(blob, model.fileName);
        showToast(t.recapSaved);
      }
    } catch (e) {
      showToast(t.recapFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label={model.kind} data-testid="recap-modal" data-layout={model.layout || 'recap'}>
      <div className="w-full max-w-xs flex flex-col items-center gap-3 max-h-full">
        <div className="w-full flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-[0.25em] text-slate-300 uppercase">{model.layout === 'milestone' ? t.shareCardsTitle : t.recapCardTitle}</span>
          <button type="button" onClick={onClose} aria-label={t.recapClose} data-testid="recap-close" className="p-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <canvas
          ref={canvasRef}
          data-testid="recap-canvas"
          className="w-full rounded-2xl border border-white/10 shadow-2xl"
          style={{ aspectRatio: '1080 / 1920', maxHeight: '62vh', width: 'auto', maxWidth: '100%' }}
          aria-label={`${model.kind}: ${model.headline}`}
          role="img"
        />
        <div className="w-full grid grid-cols-2 gap-2">
          <button type="button" onClick={() => act('share')} disabled={busy} data-testid="recap-share" className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-slate-200 disabled:opacity-60 transition cursor-pointer">
            <Share2 className="w-3.5 h-3.5" /> {t.recapShare}
          </button>
          <button type="button" onClick={() => act('save')} disabled={busy} data-testid="recap-save" className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-slate-100 text-xs font-bold hover:bg-white/15 disabled:opacity-60 transition cursor-pointer">
            <Download className="w-3.5 h-3.5" /> {t.recapSave}
          </button>
        </div>
      </div>
    </div>
  );
}

// İstatistik sekmesindeki küçük kart: geçen haftanın özeti ve bu haftayı paylaş
export function RecapCard({ t, lastMins, thisMins, onOpenLast, onOpenThis }) {
  return (
    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md space-y-3" data-testid="recap-card">
      <div className="flex items-center gap-2">
        <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.recapCardTitle}</span>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-400">{t.recapCardHint}</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onOpenLast} disabled={lastMins <= 0} data-testid="recap-open-last" className="py-2.5 rounded-xl bg-white/10 border border-white/15 text-slate-100 text-[11px] font-bold hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
          {t.recapOpenLast}
        </button>
        <button type="button" onClick={onOpenThis} disabled={thisMins <= 0} data-testid="recap-open-this" className="py-2.5 rounded-xl bg-white/10 border border-white/15 text-slate-100 text-[11px] font-bold hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer">
          {t.recapOpenThis}
        </button>
      </div>
    </div>
  );
}

// Kilometre taşı kartları: seri, seviye, toplam saat. Kart yoksa (seri 0, 1 saatten az odak) düğme kapalıdır; yeni basamakta "YENİ" işareti çıkar.
export function ShareCardsCard({ t, ready, fresh, onOpen }) {
  const items = [
    { kind: 'streak', label: t.shareBtnStreak },
    { kind: 'level', label: t.shareBtnLevel },
    { kind: 'hours', label: t.shareBtnHours }
  ];
  return (
    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md space-y-3" data-testid="share-cards">
      <div className="flex items-center gap-2">
        <Share2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.shareCardsTitle}</span>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-400">{t.shareCardsHint}</p>
      <div className="grid grid-cols-3 gap-2">
        {items.map((it) => (
          <button
            key={it.kind}
            type="button"
            onClick={() => onOpen(it.kind)}
            disabled={!ready[it.kind]}
            data-testid={`share-open-${it.kind}`}
            data-new={fresh[it.kind] ? '1' : '0'}
            className="relative py-2.5 px-1 rounded-xl bg-white/10 border border-white/15 text-slate-100 text-[11px] font-bold hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
          >
            {it.label}
            {fresh[it.kind] > 0 && ready[it.kind] && (
              <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-full bg-emerald-400 text-slate-950 text-[8px] font-extrabold tracking-wider" data-testid={`share-new-${it.kind}`}>
                {t.shareNew}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
