// Her gün ve her hafta değişen görevler. Havuzdan tarihe göre sabit (rastgele olmayan) seçim yapılır:
// aynı gün herkes aynı görevleri görür, ertesi gün listeden bir sonrakine geçilir.
import { daysBetween, weekStartKey, weekMins, weekActiveDays, weekSessions } from './habits.js';
import { tx } from '../i18n/lang.js';

// Eski sürümdeki üç görevin kimlikleri korunur (bugün alınmış ödül tekrar alınabilir görünmesin)
const DAILY_POOL = {
  easy: [
    { id: 'q_session1', kind: 'sessions', target: 1, reward: 15 },
    { id: 'd_mins15', kind: 'mins', target: 15, reward: 15 }
  ],
  medium: [
    { id: 'q_mins30', kind: 'mins', target: 30, reward: 25 },
    { id: 'd_sessions2', kind: 'sessions', target: 2, reward: 30 },
    { id: 'd_mins45', kind: 'mins', target: 45, reward: 35 }
  ],
  hard: [
    { id: 'q_mins60', kind: 'mins', target: 60, reward: 40 },
    { id: 'd_sessions3', kind: 'sessions', target: 3, reward: 45 },
    { id: 'd_mins90', kind: 'mins', target: 90, reward: 60 },
    { id: 'd_mins120', kind: 'mins', target: 120, reward: 80 }
  ]
};
export const DAILY_ALL_BONUS = 30;

const WEEKLY_POOL = {
  days: [
    { id: 'w_days4', kind: 'days', target: 4, reward: 60 },
    { id: 'w_days6', kind: 'days', target: 6, reward: 100 }
  ],
  mins: [
    { id: 'w_mins300', kind: 'mins', target: 300, reward: 80 },
    { id: 'w_mins600', kind: 'mins', target: 600, reward: 150 }
  ],
  sessions: [
    { id: 'w_sessions10', kind: 'sessions', target: 10, reward: 70 },
    { id: 'w_sessions15', kind: 'sessions', target: 15, reward: 100 }
  ]
};

const MONDAY = '2020-01-06';
const pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];

function title(scope, kind, n, lang) {
  if (scope === 'daily') {
    if (kind === 'mins') return tx(lang, `Bugün ${n} dk odaklan`, `Focus ${n} min today`, `Fokussiere heute ${n} Min.`, `Îro ${n} xulek fokûs bike`, `今天专注 ${n} 分钟`, `Занимайтесь сегодня ${n} мин`);
    return tx(lang, `${n} odak seansı tamamla`, n === 1 ? 'Complete 1 focus session' : `Complete ${n} focus sessions`, n === 1 ? 'Schließe 1 Fokussitzung ab' : `Schließe ${n} Fokussitzungen ab`, `${n} seansên fokûsê temam bike`, `完成 ${n} 次专注`, `Завершите сессий фокуса: ${n}`);
  }
  if (kind === 'days') return tx(lang, `Bu hafta ${n} gün odaklan`, `Focus on ${n} days this week`, `Fokussiere dich diese Woche an ${n} Tagen`, `Vê hefteyê di ${n} rojan de fokûs bike`, `本周有 ${n} 天专注`, `Занимайтесь ${n} дн. на этой неделе`);
  if (kind === 'mins') return tx(lang, `Bu hafta ${n / 60} saat odaklan`, `Focus ${n / 60} hours this week`, `Fokussiere diese Woche ${n / 60} Stunden`, `Vê hefteyê ${n / 60} saetan fokûs bike`, `本周专注 ${n / 60} 小时`, `Занимайтесь ${n / 60} ч на этой неделе`);
  return tx(lang, `Bu hafta ${n} seans tamamla`, `Complete ${n} sessions this week`, `Schließe diese Woche ${n} Sitzungen ab`, `Vê hefteyê ${n} seansan temam bike`, `本周完成 ${n} 次专注`, `Завершите сессий на этой неделе: ${n}`);
}

const build = (def, scope, periodKey, value, lang) => ({
  id: def.id,
  key: `${periodKey}_${def.id}`,
  kind: def.kind,
  target: def.target,
  progress: Math.min(value, def.target),
  done: value >= def.target,
  reward: def.reward,
  title: title(scope, def.kind, def.target, lang)
});

// 3 görev + hepsini bitirince "bonus". mins/sessions: bugünkü değerler
export function getDailyQuests({ dateKey, mins = 0, sessions = 0, lang = 'tr' }) {
  const n = daysBetween(MONDAY, dateKey);
  const value = (kind) => (kind === 'mins' ? mins : sessions);
  const quests = [pick(DAILY_POOL.easy, n), pick(DAILY_POOL.medium, n), pick(DAILY_POOL.hard, n)].map((def) =>
    build(def, 'daily', dateKey, value(def.kind), lang)
  );
  const doneCount = quests.filter((q) => q.done).length;
  quests.push({
    id: 'd_all',
    key: `${dateKey}_d_all`,
    kind: 'all',
    target: quests.length,
    progress: doneCount,
    done: doneCount === quests.length,
    reward: DAILY_ALL_BONUS,
    title: tx(lang, 'Bugünkü tüm görevleri tamamla', "Complete all of today's quests", 'Schließe alle heutigen Aufgaben ab', 'Hemû peywirên îro temam bike', '完成今天的所有任务', 'Выполните все задания на сегодня')
  });
  return quests;
}

// Haftalık 3 görev (gün sayısı, süre, seans). Hafta Pazartesi başlar.
export function getWeeklyQuests({ dateKey, history = {}, sessions = {}, lang = 'tr' }) {
  const start = weekStartKey(dateKey);
  const w = Math.floor(daysBetween(MONDAY, start) / 7);
  const value = { days: weekActiveDays(history, start), mins: weekMins(history, start), sessions: weekSessions(sessions, start) };
  return ['days', 'mins', 'sessions'].map((group) => {
    const def = pick(WEEKLY_POOL[group], w);
    return build(def, 'weekly', start, value[def.kind], lang);
  });
}
