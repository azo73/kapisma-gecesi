// Bir zamanlayıcı çalışması: o anki 15 dakikalık dilimdeki abonelikleri bulur, kuralları değerlendirir, bildirimleri gönderir.
// Bütün ağ erişimi `fetchFn` ile yapılır (testte sahte verilir). Alt istek bütçesi (Cloudflare ücretsiz plan: çalışma başına 50) aşılmaz.
import { currentSlot } from '../../src/lib/pushSlots.js';
import { parseServiceAccount, fetchAccessToken, sendFcm } from './google.js';
import { queryBySlot, batchGetUsers, commitWrites } from './firestore.js';
import { evaluateSub } from './core.js';

const PAGE = 100; // sorgu sayfası ve batchGet grubu
const PARALLEL = 10; // aynı anda giden FCM isteği

export async function runOnce(env, nowMs, fetchFn = fetch) {
  const stats = { slot: currentSlot(nowMs), checked: 0, due: 0, sent: 0, failed: 0, removed: 0, deferred: 0, requests: 0, error: '' };
  const budget = Math.max(5, Number(env.MAX_SUBREQUESTS) || 45); // ücretsiz plan: 50; ücretli planda 900 gibi yükseltin
  let used = 0;
  const counted = async (url, init) => {
    used += 1;
    return fetchFn(url, init);
  };
  try {
    const sa = parseServiceAccount(env.GOOGLE_SERVICE_ACCOUNT_JSON);
    const projectId = String(env.FIREBASE_PROJECT_ID || sa.projectId || '');
    if (!projectId) throw new Error('FIREBASE_PROJECT_ID yok');
    const accessToken = await fetchAccessToken(counted, sa, Math.floor(nowMs / 1000));

    const api = {
      async json(method, url, body) {
        const res = await counted(url, { method, headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
        if (!res.ok) throw new Error(`${method} ${url.replace(/^https:\/\/[^/]+/, '').slice(0, 80)} → ${res.status}`);
        return res.json();
      }
    };

    // Son yazma isteği (commit) için 1 alt istek ayrılır
    const left = () => budget - used - 1;
    const sentUpdates = [];
    const deletes = [];
    let after = null;
    while (left() >= 2) {
      const subs = await queryBySlot(api, projectId, stats.slot, { limit: PAGE, after });
      if (!subs.length) break;
      after = subs[subs.length - 1].name;
      stats.checked += subs.length;
      // Kullanıcı verilerini oku (en fazla PAGE belge, 1 istek)
      if (left() < 1) {
        stats.deferred += subs.length;
        break;
      }
      const users = await batchGetUsers(api, projectId, subs.map((s) => s.id));
      const jobs = [];
      for (const s of subs) {
        const r = evaluateSub({ sub: s.data, user: users[s.id], nowMs });
        if (r) jobs.push({ uid: s.id, token: s.data.token, r });
      }
      stats.due += jobs.length;
      // Gönderimler (bütçeyle sınırlı, PARALLEL'lik gruplar)
      for (let i = 0; i < jobs.length; i += PARALLEL) {
        const room = left();
        if (room <= 0) {
          stats.deferred += jobs.length - i;
          break;
        }
        const group = jobs.slice(i, i + Math.min(PARALLEL, room));
        const results = await Promise.all(group.map((j) => sendFcm(counted, accessToken, projectId, j.token, j.r.message).catch(() => ({ ok: false, status: 0, gone: false }))));
        results.forEach((res, k) => {
          const j = group[k];
          if (res.ok) {
            stats.sent += 1;
            sentUpdates.push({ uid: j.uid, sent: j.r.sent });
          } else if (res.gone) {
            stats.removed += 1;
            deletes.push(j.uid);
          } else stats.failed += 1; // geçici hata: kayıt yazılmaz, sonraki çalışmada (15 dk sonra) yeniden denenir
        });
        if (group.length < Math.min(PARALLEL, jobs.length - i)) stats.deferred += Math.min(PARALLEL, jobs.length - i) - group.length;
      }
      if (subs.length < PAGE) break;
    }
    if (sentUpdates.length || deletes.length) await commitWrites(api, projectId, { sentUpdates, deletes });
  } catch (err) {
    stats.error = String((err && err.message) || err).slice(0, 200);
  }
  stats.requests = used;
  return stats;
}
