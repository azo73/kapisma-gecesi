// Sınava göre günlük çalışma önerisi (saf fonksiyonlar, tarayıcıdan bağımsız).
//  - Hedef saat girildiyse: kalan süre ÷ sınava kalan gün = günlük öneri (bugün dahil, sınav günü hariç)
//  - Girilmediyse: son 7 günün ortalamasıyla bu hızla sınava kadar ne kadar çalışılacağı
import { addDays, daysBetween, isDayKey, examDaysLeft, cleanHours } from './habits.js';

export const PACE_DAYS = 7;
const MAX_SPAN = 800; // döngü güvenliği (gün)

const mins = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

// from..to (iki ucu dahil) günlerin toplam dakikası
export function sumRange(history = {}, from, to) {
  if (!isDayKey(from) || !isDayKey(to)) return 0;
  const span = daysBetween(from, to);
  if (span < 0 || span > MAX_SPAN) return 0;
  let total = 0;
  for (let i = 0; i <= span; i++) total += mins(history[addDays(from, i)]);
  return total;
}

// Dönüş: null | { kind: 'target', hours, doneMins, remaining, left, perDay } | { kind: 'done', hours, doneMins }
//        | { kind: 'last', hours, remaining } | { kind: 'pace', avg, left, projected }
export function examPlan({ exam, history = {}, today }) {
  if (!exam) return null;
  const left = examDaysLeft(exam, today);
  if (left === null || left < 0) return null;
  const hours = cleanHours(exam.hours);
  if (hours > 0) {
    const from = isDayKey(exam.from) && daysBetween(exam.from, today) >= 0 ? exam.from : today;
    const doneMins = sumRange(history, from, today);
    const remaining = Math.max(0, hours * 60 - doneMins);
    if (remaining === 0) return { kind: 'done', hours, doneMins };
    if (left === 0) return { kind: 'last', hours, remaining };
    // Günlük öneri 5 dakikaya yukarı yuvarlanır (ör. 93 → 95), böylece hedef tutturulur
    const perDay = Math.ceil(remaining / left / 5) * 5;
    return { kind: 'target', hours, doneMins, remaining, left, perDay };
  }
  if (left === 0) return null;
  const avg = Math.round(sumRange(history, addDays(today, -(PACE_DAYS - 1)), today) / PACE_DAYS);
  if (avg <= 0) return null;
  return { kind: 'pace', avg, left, projected: avg * left };
}
