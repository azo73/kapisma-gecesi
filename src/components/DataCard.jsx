import { useRef, useState } from 'react';
import { Download, Upload, FileSpreadsheet } from 'lucide-react';
import { buildBackup, buildCsv, parseBackup, previewBackup, applyBackup, isEmptyReport, backupFileName, csvFileName, MAX_BACKUP_BYTES } from '../lib/backup.js';
import { durationText } from '../lib/recap.js';
import { fmt } from '../lib/utils.js';

// Tarayıcıdan dosya indirir (Blob + geçici bağlantı). Başarı: true
function saveFile(name, text, type) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch (err) {
    return false;
  }
}

const readText = (file) =>
  new Promise((resolve, reject) => {
    if (typeof file.text === 'function') {
      file.text().then(resolve, reject);
      return;
    }
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ''));
    r.onerror = () => reject(r.error);
    r.readAsText(file);
  });

// Veri kartı: JSON yedeği, günlük CSV ve yedekten (birleştirerek) geri yükleme.
// `getData()` anlık uygulama durumundan { state, collection } verir; `busy` odak sürerken geri yüklemeyi kapatır.
export default function DataCard({ t, lang, getData, history, busy }) {
  const fileRef = useRef(null);
  const [msg, setMsg] = useState('');
  const [pending, setPending] = useState(null); // { backup, report }

  const flash = (text) => setMsg(text);

  const exportJson = () => {
    const b = buildBackup(getData());
    flash(saveFile(backupFileName(), JSON.stringify(b, null, 2), 'application/json') ? t.backupSaved : t.backupFail);
  };

  const exportCsv = () => {
    flash(saveFile(csvFileName(), buildCsv(history, lang), 'text/csv;charset=utf-8') ? t.backupCsvSaved : t.backupFail);
  };

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    setPending(null);
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      flash(t.backupBig);
      return;
    }
    let text = '';
    try {
      text = await readText(file);
    } catch (err) {
      flash(t.backupBad);
      return;
    }
    const parsed = parseBackup(text);
    if (!parsed.ok) {
      flash(parsed.reason === 'big' ? t.backupBig : parsed.reason === 'newer' ? t.backupNewer : t.backupBad);
      return;
    }
    const pv = previewBackup(parsed.backup);
    if (!pv.ok) {
      flash(t.backupFail);
      return;
    }
    setMsg('');
    setPending({ backup: parsed.backup, report: pv.report });
  };

  const confirm = () => {
    if (!pending || busy) return;
    const r = applyBackup(pending.backup);
    if (!r.ok) {
      setPending(null);
      flash(t.backupFail);
      return;
    }
    // Uygulama durumu yerel depodan yeniden okunsun diye sayfa yenilenir; bilgi yenilemeden sonra gösterilir
    window.location.reload();
  };

  const rep = pending && pending.report;
  const empty = rep ? isEmptyReport(rep) : false;
  const btn = 'flex-1 min-w-[8rem] inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-white/10 border border-white/15 text-slate-100 text-[11px] font-bold hover:bg-white/15 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer';

  return (
    <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md space-y-3" data-testid="data-card">
      <div className="flex items-center gap-2">
        <Download className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.backupTitle}</span>
      </div>
      <p className="text-[11px] leading-relaxed text-slate-400">{t.backupHint}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={exportJson} data-testid="backup-export" className={btn}>
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          {t.backupExport}
        </button>
        <button type="button" onClick={exportCsv} data-testid="backup-csv" className={btn}>
          <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
          {t.backupCsv}
        </button>
        <button type="button" onClick={() => fileRef.current && fileRef.current.click()} disabled={busy} data-testid="backup-import" className={btn}>
          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
          {t.backupImport}
        </button>
        <input ref={fileRef} type="file" accept=".json,application/json" onChange={onFile} className="hidden" data-testid="backup-file" tabIndex={-1} aria-hidden="true" />
      </div>
      {busy && (
        <p className="text-[11px] text-amber-300/90" data-testid="backup-busy">
          {t.backupBusy}
        </p>
      )}
      {rep && (
        <div className="rounded-xl border border-white/15 bg-white/5 p-3 space-y-2.5" data-testid="backup-pending" role="alert">
          <p className="text-[11px] leading-relaxed text-slate-200" data-testid="backup-summary">
            {empty ? t.backupNothing : fmt(t.backupConfirm, { days: rep.days, mins: durationText(rep.mins, lang), sessions: rep.sessions, ach: rep.achievements, auras: rep.auras })}
          </p>
          <div className="flex gap-2">
            {!empty && (
              <button type="button" onClick={confirm} disabled={busy} data-testid="backup-confirm" className={btn}>
                {t.backupApply}
              </button>
            )}
            <button type="button" onClick={() => setPending(null)} data-testid="backup-cancel" className={btn}>
              {t.backupCancel}
            </button>
          </div>
        </div>
      )}
      {msg && (
        <p className="text-[11px] text-slate-300" role="status" data-testid="backup-msg">
          {msg}
        </p>
      )}
    </div>
  );
}
