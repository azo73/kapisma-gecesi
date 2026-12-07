// İstatistik sekmesindeki içgörü kartları: haftalık özet, çalışma haritası, en verimli saatler, ders dağılımı, bildirim anahtarı.
// Yalnızca görünümdür; hesaplar lib/insights.js içindedir.
import { useMemo, useState } from 'react';
import { Lightbulb, TrendingUp, TrendingDown, Bell, BellOff, BellRing, Clock, CalendarDays, Sun, Smartphone, Lock } from 'lucide-react';
import { fmt } from '../lib/utils.js';
import {
  buildHeatmap,
  monthMarks,
  hourDistribution,
  hasEnoughHourData,
  MIN_SESSIONS_FOR_HOURS,
  bestWindow,
  partShares,
  DAY_PARTS,
  tagBreakdown,
  recentTagMins,
  weekSummary,
  goalDaysThisWeek,
  bestWeekday,
  buildInsights
} from '../lib/insights.js';
import { formatDate } from '../i18n/lang.js';
import { tagLabelOf } from '../i18n/dataNames.js';

const card = 'p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md';
const label = 'text-[10px] font-bold tracking-widest text-slate-400 uppercase';
const LEVEL_CLS = ['bg-white/[0.06]', 'bg-white/20', 'bg-white/40', 'bg-white/65', 'bg-white'];

const hh = (h) => `${String(h).padStart(2, '0')}:00`;
// 0 = Pazartesi. 2024-01-01 bir Pazartesi'dir.
const weekdayName = (dow, lang, style = 'long') => formatDate(new Date(2024, 0, 1 + dow), lang, { weekday: style });
const monthName = (month, lang) => formatDate(new Date(2024, month - 1, 1), lang, { month: 'short' });
const dateText = (key, lang) => {
  const [y, m, d] = key.split('-').map(Number);
  return formatDate(new Date(y, m - 1, d), lang, { day: 'numeric', month: 'long', weekday: 'short' });
};

function insightText(it, t, lang, tags) {
  const v = { ...it.vars };
  if (it.id === 'bestWindow') {
    v.from = hh(it.vars.from);
    v.to = hh(it.vars.to);
  }
  if (it.id === 'bestWeekday') v.day = weekdayName(it.vars.dow, lang);
  if (it.id === 'topTag') {
    const tg = tags.find((x) => x.id === it.vars.tag);
    v.tag = tg ? tagLabelOf(tg, lang) : '';
  }
  return fmt(t['ins' + it.id[0].toUpperCase() + it.id.slice(1)], v);
}

export function InsightsSection({ t, lang, aura, history, sessions, goal, today, tagHistory, items, tags, tagIcons, now }) {
  const nowMs = now ?? Date.now();
  const [picked, setPicked] = useState('');
  const unit = t.unitMin;

  const week = useMemo(() => weekSummary(history, sessions, today), [history, sessions, today]);
  const heat = useMemo(() => buildHeatmap(history, today, goal), [history, today, goal]);
  const marks = useMemo(() => monthMarks(heat.cols), [heat]);
  const hours = useMemo(() => hourDistribution(items, { now: nowMs }), [items, nowMs]);
  const enough = hasEnoughHourData(hours);
  const win = useMemo(() => (enough ? bestWindow(hours.dist, 2) : null), [hours, enough]);
  const parts = useMemo(() => partShares(hours.dist), [hours]);
  const tagIds = useMemo(() => tags.map((x) => x.id), [tags]);
  const breakdown = useMemo(() => tagBreakdown(tagHistory, tagIds), [tagHistory, tagIds]);
  const recent = useMemo(() => recentTagMins(items, tagIds, { days: 7, now: nowMs }), [items, tagIds, nowMs]);
  const weekday = useMemo(() => bestWeekday(history, today, 8), [history, today]);
  const goalDays = goalDaysThisWeek(history, today, goal);
  const hasAny = heat.activeDays > 0;
  const insights = useMemo(
    () => buildInsights({ week, hours, weekday, tags: recent, goalDays, activeEver: hasAny }),
    [week, hours, weekday, recent, goalDays, hasAny]
  );

  const maxHour = Math.max(...hours.dist, 1);
  const detailKey = picked || today;
  const detailMins = (() => {
    for (const col of heat.cols) for (const c of col) if (c.key === detailKey) return c.mins;
    return 0;
  })();

  return (
    <>
      <section className={`${card} space-y-3`} aria-label={t.insWeekTitle} data-testid="insights-week">
        <span className={`${label} flex items-center gap-1.5`}>
          <CalendarDays className="w-3 h-3" aria-hidden="true" /> {t.insWeekTitle}
        </span>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white/[0.04] py-2.5">
            <div className="text-lg font-bold text-white tabular-nums">{week.thisMins}<span className="text-[10px] font-normal text-slate-300"> {unit}</span></div>
            <div className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">{t.insTotal}</div>
          </div>
          <div className="rounded-xl bg-white/[0.04] py-2.5">
            <div className="text-lg font-bold text-white tabular-nums">{week.activeDays}<span className="text-[10px] font-normal text-slate-300">/{week.elapsed}</span></div>
            <div className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">{t.insActiveDays}</div>
          </div>
          <div className="rounded-xl bg-white/[0.04] py-2.5">
            <div className="text-lg font-bold text-white tabular-nums">{week.sessions}</div>
            <div className="text-[9px] font-bold tracking-widest text-slate-400 uppercase">{t.insSessions}</div>
          </div>
        </div>
        {week.deltaPct !== null && (
          <p className={`flex items-center gap-1.5 text-[11px] font-semibold ${week.deltaPct >= 0 ? 'text-emerald-300' : 'text-amber-300'}`} data-testid="insights-delta">
            {week.deltaPct >= 0 ? <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" /> : <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />}
            {fmt(week.deltaPct >= 0 ? t.insDeltaUp : t.insDeltaDown, { pct: Math.abs(week.deltaPct) })}
          </p>
        )}
        {week.best && (
          <p className="text-[11px] text-slate-300" data-testid="insights-bestday">
            {fmt(t.insBestDay, { day: weekdayName(week.best.dow, lang), mins: week.best.mins, unit })}
          </p>
        )}
        {insights.length > 0 ? (
          <ul className="space-y-1.5 pt-1" data-testid="insights-list">
            {insights.map((it) => (
              <li key={it.id} className="flex items-start gap-2 text-[12px] leading-snug text-slate-200">
                <Lightbulb className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${aura && aura.text ? aura.text : 'text-amber-300'}`} aria-hidden="true" />
                <span>{insightText(it, t, lang, tags)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[11px] text-slate-400" data-testid="insights-empty">{t.insEmpty}</p>
        )}
      </section>

      <section className={`${card} space-y-2.5`} aria-label={t.insHeatTitle} data-testid="insights-heatmap">
        <span className={label}>{t.insHeatTitle}</span>
        <p className="text-[11px] text-slate-400">{fmt(t.insHeatSub, { weeks: heat.cols.length, days: heat.activeDays, goalDays: heat.goalDays })}</p>
        <div>
          <div className="relative h-3.5 text-[8px] font-semibold text-slate-500 uppercase" style={{ marginLeft: 23 }} aria-hidden="true">
            {marks.map((m) => (
              <span key={m.col} className="absolute top-0" style={{ left: `${(m.col / heat.cols.length) * 100}%` }}>{monthName(m.month, lang)}</span>
            ))}
          </div>
          {/* İlk sütun gün adları (Pzt, Çar, Cum satırlarında), sonrası hafta sütunları: satırlar kendiliğinden hizalanır */}
          <div
            className="grid gap-[3px]"
            style={{ gridTemplateColumns: `20px repeat(${heat.cols.length}, minmax(0, 1fr))`, gridTemplateRows: 'repeat(7, auto)', gridAutoFlow: 'column' }}
            role="img"
            aria-label={fmt(t.insHeatAria, { weeks: heat.cols.length, days: heat.activeDays, mins: heat.totalMins })}
          >
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <div key={'dn' + d} className="flex items-center text-[8px] leading-none font-semibold text-slate-500 uppercase" aria-hidden="true">
                {d % 2 === 0 ? weekdayName(d, lang, 'short').slice(0, 3) : ''}
              </div>
            ))}
            {heat.cols.flatMap((col) =>
              col.map((c) => (
                <div
                  key={c.key}
                  data-testid="heat-cell"
                  data-date={c.key}
                  data-level={c.future ? 'future' : c.level}
                  onClick={() => !c.future && setPicked(c.key)}
                  title={c.future ? undefined : `${dateText(c.key, lang)}: ${c.mins} ${unit}`}
                  className={`aspect-square rounded-[3px] ${c.future ? 'bg-transparent' : `${LEVEL_CLS[c.level]} cursor-pointer`} ${c.isToday ? 'ring-1 ring-white/80' : ''} ${picked === c.key ? 'outline outline-1 outline-white' : ''}`}
                />
              ))
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] text-slate-300 tabular-nums" aria-live="polite" data-testid="heat-detail">
            {dateText(detailKey, lang)} · <span className="font-bold text-white">{detailMins}</span> {unit}
          </p>
          <div className="flex items-center gap-1 text-[9px] text-slate-500" aria-hidden="true">
            {t.insLess}
            {LEVEL_CLS.map((c, i) => <span key={i} className={`w-2.5 h-2.5 rounded-[2px] ${c}`} />)}
            {t.insMore}
          </div>
        </div>
      </section>

      <section className={`${card} space-y-2.5`} aria-label={t.insHoursTitle} data-testid="insights-hours">
        <span className={`${label} flex items-center gap-1.5`}>
          <Clock className="w-3 h-3" aria-hidden="true" /> {t.insHoursTitle}
        </span>
        {enough ? (
          <>
            <p className="text-[12px] text-slate-200" data-testid="hours-best">
              {win && fmt(t.insHoursBest, { from: hh(win.start), to: hh(win.end), pct: Math.round(win.share * 100) })}
            </p>
            <div className="flex items-end gap-[2px] h-14" role="img" aria-label={t.insHoursAria}>
              {hours.dist.map((m, h) => {
                const inWin = win && (h === win.start || h === (win.start + 1) % 24);
                return (
                  <div key={h} className="flex-1 h-full flex items-end" title={`${hh(h)}: ${Math.round(m)} ${unit}`}>
                    <div
                      data-testid="hour-bar"
                      data-hour={h}
                      style={{ height: m > 0 ? `${Math.max(6, (m / maxHour) * 100)}%` : '2px' }}
                      className={`w-full rounded-t-[2px] ${inWin ? 'bg-white' : 'bg-white/25'}`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[8px] font-semibold text-slate-500" aria-hidden="true">
              <span>00</span><span>06</span><span>12</span><span>18</span><span>23</span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-300">
              {DAY_PARTS.map((p) => (
                <span key={p} data-testid={`part-${p}`}>{t['insPart_' + p]} <span className="font-bold tabular-nums">%{Math.round(parts[p] * 100)}</span></span>
              ))}
            </div>
            <p className="text-[10px] text-slate-500">{t.insHoursNote}</p>
          </>
        ) : (
          <p className="text-[11px] text-slate-400" data-testid="hours-empty">
            {fmt(t.insHoursEmpty, { n: Math.min(hours.sessions, MIN_SESSIONS_FOR_HOURS), need: MIN_SESSIONS_FOR_HOURS })}
          </p>
        )}
      </section>

      <section className={`${card} space-y-2.5`} aria-label={t.insTagsTitle} data-testid="insights-tags">
        <span className={label}>{t.insTagsTitle}</span>
        {breakdown.total > 0 ? (
          <div className="space-y-2">
            {breakdown.rows.map((r) => {
              const tg = tags.find((x) => x.id === r.id);
              const Icon = tagIcons[r.id];
              return (
                <div key={r.id} data-testid="tag-row" data-tag={r.id}>
                  <div className="flex items-center justify-between text-[11px] text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      {Icon && <Icon className="w-3 h-3 text-slate-400" aria-hidden="true" />}
                      {tg ? tagLabelOf(tg, lang) : r.id}
                    </span>
                    <span className="tabular-nums text-slate-400">{r.mins} {unit} · %{r.pct}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden" aria-hidden="true">
                    <div style={{ width: `${r.pct}%` }} className="h-full rounded-full bg-white/70" />
                  </div>
                </div>
              );
            })}
            {recent.top && (
              <p className="text-[11px] text-slate-300 pt-0.5" data-testid="tags-recent">
                {fmt(t.insTagsRecent, {
                  tag: (() => { const tg = tags.find((x) => x.id === recent.top.id); return tg ? tagLabelOf(tg, lang) : ''; })(),
                  mins: recent.top.mins,
                  unit
                })}
              </p>
            )}
          </div>
        ) : (
          <p className="text-[11px] text-slate-400" data-testid="tags-empty">{t.insTagsEmpty}</p>
        )}
      </section>
    </>
  );
}

// Ortak anahtar kartı: başlık + açıklama + kaydırmalı anahtar (role="switch")
function SwitchCard({ testid, title, hint, icon, on, disabled, onToggle }) {
  return (
    <section className={`${card} flex items-center gap-3`} aria-label={title} data-testid={`${testid}-card`}>
      <div className="min-w-0 flex-1">
        <span className={`${label} flex items-center gap-1.5`}>
          {icon} {title}
        </span>
        <p className="mt-1 text-[11px] leading-snug text-slate-400" data-testid={`${testid}-hint`}>{hint}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={title}
        disabled={disabled}
        onClick={onToggle}
        data-testid={`${testid}-toggle`}
        className={`relative shrink-0 w-11 h-6 rounded-full border transition-colors ${on ? 'bg-emerald-400/80 border-emerald-300/60' : 'bg-white/10 border-white/15'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <span className={`absolute top-0.5 left-0.5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} style={{ width: 18, height: 18 }} />
      </button>
    </section>
  );
}

export function NotifyCard({ t, enabled, permission, onToggle }) {
  const unsupported = permission === 'unsupported';
  const denied = permission === 'denied';
  const on = enabled && permission === 'granted';
  const hint = unsupported ? t.notifyUnsupported : denied ? t.notifyDenied : on ? t.notifyOnHint : t.notifyOffHint;
  return (
    <SwitchCard
      testid="notify"
      title={t.notifyTitle}
      hint={hint}
      icon={on ? <Bell className="w-3 h-3" aria-hidden="true" /> : <BellOff className="w-3 h-3" aria-hidden="true" />}
      on={on}
      disabled={unsupported}
      onToggle={onToggle}
    />
  );
}

// Uygulama kapalıyken de bildirim (sunucudan anında bildirim). Yalnızca VITE_FIREBASE_VAPID_KEY tanımlıyken App tarafından gösterilir.
export function PushCard({ t, on, onToggle }) {
  return <SwitchCard testid="push" title={t.pushToggle} hint={t.pushHint} icon={<Smartphone className="w-3 h-3" aria-hidden="true" />} on={on} onToggle={onToggle} />;
}

// Hatırlatıcılar: günlük odak hatırlatması (saat seçilir), seri uyarısı, haftalık özet. İzin yoksa anahtarlar kapalıdır; açılınca izin istenir.
function MiniSwitch({ on, disabled, onToggle, label: aria, testid }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={aria}
      disabled={disabled}
      onClick={onToggle}
      data-testid={testid}
      className={`relative shrink-0 w-11 h-6 rounded-full border transition-colors ${on ? 'bg-emerald-400/80 border-emerald-300/60' : 'bg-white/10 border-white/15'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <span className={`absolute top-0.5 left-0.5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} style={{ width: 18, height: 18 }} />
    </button>
  );
}

export function ReminderCard({ t, prefs, permission, onToggle, onTime }) {
  const unsupported = permission === 'unsupported';
  const denied = permission === 'denied';
  const disabled = unsupported;
  const hint = unsupported ? t.notifyUnsupported : denied ? t.notifyDenied : t.remindHint;
  const rows = [
    { key: 'daily', title: t.remindDaily },
    { key: 'streak', title: t.remindStreak },
    { key: 'weekly', title: t.remindWeekly }
  ];
  return (
    <section className={`${card} space-y-3`} aria-label={t.remindTitle} data-testid="remind-card">
      <div>
        <span className={`${label} flex items-center gap-1.5`}>
          <BellRing className="w-3 h-3" aria-hidden="true" /> {t.remindTitle}
        </span>
        <p className="mt-1 text-[11px] leading-snug text-slate-400" data-testid="remind-hint">{hint}</p>
      </div>
      {rows.map((r) => (
        <div key={r.key} className="flex items-center gap-3">
          <span className="min-w-0 flex-1 text-[12px] text-slate-200">{r.title}</span>
          {r.key === 'daily' && prefs.daily && (
            <input
              type="time"
              value={prefs.time}
              onChange={(e) => onTime(e.target.value)}
              aria-label={t.remindTime}
              data-testid="remind-time"
              className="rounded-lg border border-white/15 bg-white/[0.06] px-2 py-1 text-[12px] text-white outline-none focus:border-white/40"
            />
          )}
          <MiniSwitch on={Boolean(prefs[r.key]) && permission === 'granted'} disabled={disabled} onToggle={() => onToggle(r.key)} label={r.title} testid={`remind-${r.key}`} />
        </div>
      ))}
    </section>
  );
}

// Oturum sırasında ekranı açık tutma (Screen Wake Lock). Desteklenmeyen tarayıcıda anahtar devre dışıdır.
// Katı mod anahtarı (varsayılan kapalı): odak sırasında uygulamadan uzun ayrılmak seansı iptal eder
export function StrictCard({ t, on, limitSec, onToggle }) {
  return <SwitchCard testid="strict" title={t.strictTitle} hint={t.strictHint.replace('{limit}', String(limitSec))} icon={<Lock className="w-3 h-3" aria-hidden="true" />} on={on} onToggle={onToggle} />;
}

export function AwakeCard({ t, enabled, supported, onToggle }) {
  const on = enabled && supported;
  return (
    <SwitchCard
      testid="awake"
      title={t.awakeTitle}
      hint={!supported ? t.awakeUnsupported : on ? t.awakeOnHint : t.awakeOffHint}
      icon={<Sun className="w-3 h-3" aria-hidden="true" />}
      on={on}
      disabled={!supported}
      onToggle={onToggle}
    />
  );
}
