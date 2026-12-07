// İstatistik sekmesindeki alışkanlık kartları: hedefler, seri koruma, sınav geri sayımı, görev listeleri.
// Yalnızca görünümdür; durum ve kurallar App.jsx ile lib/habits.js içindedir.
import { CheckCircle2, Snowflake, GraduationCap, Pencil, Trash2, Target } from 'lucide-react';
import { fmt } from '../lib/utils.js';
import {
  DAILY_GOAL_OPTIONS,
  WEEKLY_GOAL_OPTIONS,
  FREEZE_MAX,
  FREEZE_COST,
  weeklyGoalReward
} from '../lib/habits.js';
import { tx, formatDate } from '../i18n/lang.js';
import { durationText } from '../lib/recap.js';

const card = 'p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md';
const label = 'text-[10px] font-bold tracking-widest text-slate-400 uppercase';

function Bar({ value, max, name, done }) {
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
      <div
        style={{ width: `${pct}%` }}
        className={`h-full rounded-full transition-all duration-500 ${done ? 'bg-emerald-400' : 'bg-white/70'}`}
      />
    </div>
  );
}

const goalText = (m, lang) => {
  const h = Math.floor(m / 60);
  const min = m % 60;
  const hu = tx(lang, 'sa', 'h', 'h', 'st', '小时', 'ч');
  const mu = tx(lang, 'dk', 'min', 'Min.', 'xul', '分钟', 'мин');
  const sp = lang === 'zh' ? '' : ' ';
  if (h === 0) return `${min}${sp}${mu}`;
  return min === 0 ? `${h}${sp}${hu}` : `${h}${sp}${hu}${sp}${min}${sp}${mu}`;
};

const selectCls =
  'bg-slate-900 border border-white/15 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-200 cursor-pointer focus:outline-none';

export function GoalsCard({
  t, lang, todayMins, dailyGoal, weeklyMins, weeklyGoal,
  onDailyGoal, onWeeklyGoal, weeklyClaimed, onClaimWeekly
}) {
  const dailyDone = todayMins >= dailyGoal;
  const weeklyDone = weeklyMins >= weeklyGoal;
  const reward = weeklyGoalReward(weeklyGoal);
  const unit = tx(lang, 'dk', 'min', 'Min.', 'xul', '分钟', 'мин');
  return (
    <div className={`${card} space-y-3.5`}>
      <span className={`${label} flex items-center gap-1.5`}>
        <Target className="w-3 h-3" aria-hidden="true" /> {t.goalsTitle}
      </span>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-200">{t.dailyGoal}</span>
          <select
            aria-label={t.dailyGoalSelect}
            value={dailyGoal}
            onChange={(e) => onDailyGoal(Number(e.target.value))}
            className={selectCls}
          >
            {DAILY_GOAL_OPTIONS.map((m) => (
              <option key={m} value={m}>{goalText(m, lang)}</option>
            ))}
          </select>
        </div>
        <Bar value={todayMins} max={dailyGoal} name={t.dailyGoal} done={dailyDone} />
        <div className="flex justify-between text-[10px] text-slate-400 tabular-nums">
          <span>{todayMins} / {dailyGoal} {unit}</span>
          {dailyDone && (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> {t.goalDone}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-200">{t.weeklyGoal}</span>
          <select
            aria-label={t.weeklyGoalSelect}
            value={weeklyGoal}
            onChange={(e) => onWeeklyGoal(Number(e.target.value))}
            className={selectCls}
          >
            {WEEKLY_GOAL_OPTIONS.map((m) => (
              <option key={m} value={m}>{goalText(m, lang)}</option>
            ))}
          </select>
        </div>
        <Bar value={weeklyMins} max={weeklyGoal} name={t.weeklyGoal} done={weeklyDone} />
        <div className="flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
          <span>{weeklyMins} / {weeklyGoal} {unit}</span>
          {weeklyDone && weeklyClaimed && (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {t.claimed}
            </span>
          )}
          {weeklyDone && !weeklyClaimed && (
            <button
              type="button"
              onClick={onClaimWeekly}
              className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[10px] cursor-pointer hover:bg-emerald-400"
            >
              {fmt(t.claimXp, { n: reward })}
            </button>
          )}
          {!weeklyDone && <span className="text-slate-500 font-semibold">+{reward} XP</span>}
        </div>
      </div>
    </div>
  );
}

export function FreezeCard({ t, freezes, xp, onBuy }) {
  const full = freezes >= FREEZE_MAX;
  const cantAfford = xp < FREEZE_COST;
  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-3">
        <span className={`${label} flex items-center gap-1.5`}>
          <Snowflake className="w-3 h-3 text-sky-300" aria-hidden="true" /> {t.freezeTitle}
        </span>
        <span
          role="img"
          aria-label={fmt(t.freezeAria, { n: freezes })}
          className="flex items-center gap-1"
        >
          {Array.from({ length: FREEZE_MAX }, (_, i) => (
            <Snowflake
              key={i}
              aria-hidden="true"
              className={`w-4 h-4 ${i < freezes ? 'text-sky-300' : 'text-slate-700'}`}
            />
          ))}
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-400">{t.freezeDesc}</p>
      <button
        type="button"
        onClick={onBuy}
        disabled={full}
        className={`mt-3 w-full py-2 rounded-xl border text-[11px] font-bold tracking-wider transition ${
          full
            ? 'border-white/5 bg-white/[0.02] text-slate-500 cursor-default'
            : cantAfford
              ? 'border-white/10 bg-white/5 text-slate-400 cursor-pointer hover:bg-white/10'
              : 'border-sky-300/30 bg-sky-400/10 text-sky-200 cursor-pointer hover:bg-sky-400/20'
        }`}
      >
        {full ? t.freezeFull : fmt(t.freezeBuy, { n: FREEZE_COST })}
      </button>
    </div>
  );
}

export function ExamCard({ t, lang, exam, daysLeft, editing, draft, minDate, plan = null, onDraft, onStart, onSave, onRemove, onCancel }) {
  const inputCls =
    'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-white/30';
  let headline = null;
  if (exam && daysLeft !== null) {
    if (daysLeft < 0) headline = t.examPassed;
    else if (daysLeft === 0) headline = t.examToday;
    else if (daysLeft === 1) headline = t.examOneDay;
  }
  const dur = (m) => durationText(m, lang);
  let planText = '';
  if (plan && !editing) {
    if (plan.kind === 'target') planText = fmt(t.examPlanTarget, { hours: plan.hours, done: dur(plan.doneMins), rest: dur(plan.remaining), perDay: dur(plan.perDay) });
    else if (plan.kind === 'done') planText = fmt(t.examPlanDone, { hours: plan.hours });
    else if (plan.kind === 'last') planText = fmt(t.examPlanLast, { rest: dur(plan.remaining) });
    else if (plan.kind === 'pace') planText = fmt(t.examPlanPace, { avg: dur(plan.avg), total: dur(plan.projected) });
  }
  const dateText = exam
    ? formatDate(new Date(exam.date + 'T12:00:00'), lang, { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div className={card}>
      <div className="flex items-center justify-between gap-2">
        <span className={`${label} flex items-center gap-1.5`}>
          <GraduationCap className="w-3 h-3" aria-hidden="true" /> {t.examTitle}
        </span>
        {exam && !editing && (
          <span className="flex items-center gap-1">
            <button
              type="button"
              onClick={onStart}
              aria-label={t.examEdit}
              title={t.examEdit}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onRemove}
              aria-label={t.examRemove}
              title={t.examRemove}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-300 hover:bg-white/10 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </span>
        )}
      </div>

      {editing ? (
        <form onSubmit={onSave} className="mt-3 space-y-2">
          <input
            type="text"
            value={draft.name}
            onChange={(e) => onDraft({ ...draft, name: e.target.value })}
            placeholder={t.examNamePh}
            aria-label={t.examNamePh}
            maxLength={24}
            className={inputCls}
          />
          <input
            type="date"
            value={draft.date}
            min={minDate}
            onChange={(e) => onDraft({ ...draft, date: e.target.value })}
            aria-label={t.examDate}
            required
            className={inputCls + ' [color-scheme:dark]'}
          />
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={999}
            step={1}
            value={draft.hours ?? ''}
            onChange={(e) => onDraft({ ...draft, hours: e.target.value })}
            placeholder={t.examHoursPh}
            aria-label={t.examHoursPh}
            data-testid="exam-hours"
            className={inputCls}
          />
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={!draft.date}
              className="flex-1 py-2 rounded-xl bg-white text-slate-950 font-bold text-[11px] tracking-wider hover:bg-slate-200 transition disabled:opacity-40 cursor-pointer"
            >
              {t.examSave}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-slate-300 font-semibold text-[11px] hover:bg-white/10 transition cursor-pointer"
            >
              {t.cancel}
            </button>
          </div>
        </form>
      ) : exam ? (
        <div className="mt-2.5">
          <div className="text-xl font-bold text-white tabular-nums" aria-live="polite">
            {headline ?? fmt(t.examDaysLeft, { n: daysLeft })}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {exam.name || t.examDefaultName} · {dateText}
          </div>
          {planText && (
            <p className="mt-2 text-[11px] leading-relaxed text-slate-300" data-testid="exam-plan" data-kind={plan.kind}>
              {planText}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-2.5 space-y-2.5">
          <p className="text-[11px] leading-relaxed text-slate-400">{t.examHint}</p>
          <button
            type="button"
            onClick={onStart}
            className="w-full py-2 rounded-xl border border-white/10 bg-white/5 text-slate-200 font-bold text-[11px] tracking-wider hover:bg-white/10 transition cursor-pointer"
          >
            {t.examAdd}
          </button>
        </div>
      )}
    </div>
  );
}

export function QuestCard({ title, quests, claimed, onClaim, t, lang }) {
  const unit = (q) => (q.kind === 'mins' ? (tx(lang, ' dk', ' min', ' Min.', ' xul', '分钟', ' мин')) : '');
  return (
    <div className={`${card} space-y-3`}>
      <span className={label}>{title}</span>
      {quests.map((q) => {
        const isClaimed = Boolean(claimed[q.key]);
        return (
          <div key={q.key} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={q.done ? 'text-white font-medium' : 'text-slate-400'}>{q.title}</span>
              {isClaimed ? (
                <span className="shrink-0 text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> {t.claimed}
                </span>
              ) : q.done ? (
                <button
                  type="button"
                  onClick={() => onClaim(q)}
                  className="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-[10px] cursor-pointer hover:bg-emerald-400"
                >
                  {fmt(t.claimXp, { n: q.reward })}
                </button>
              ) : (
                <span className="shrink-0 text-[10px] text-slate-500 font-semibold">+{q.reward} XP</span>
              )}
            </div>
            <Bar value={q.progress} max={q.target} name={q.title} done={q.done} />
            {!q.done && (
              <div className="text-[10px] text-slate-500 tabular-nums">{q.progress} / {q.target}{unit(q)}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
