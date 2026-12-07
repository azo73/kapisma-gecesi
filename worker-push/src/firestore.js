// Firestore REST yardımcıları (Worker'da Firebase SDK yok; yalnızca fetch). Tüm çağrılar `api` nesnesi üzerinden geçer ki testte sahte fetch verilebilsin.
// Değer biçimi: https://firebase.google.com/docs/firestore/reference/rest/v1/Value

const BASE = 'https://firestore.googleapis.com/v1';

// REST değeri → JS değeri (yalnızca bu uygulamanın kullandığı türler)
export function fromValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return ((v.arrayValue && v.arrayValue.values) || []).map(fromValue);
  if ('mapValue' in v) return fromFields((v.mapValue && v.mapValue.fields) || {});
  return null;
}
export function fromFields(fields) {
  const out = {};
  for (const k of Object.keys(fields || {})) out[k] = fromValue(fields[k]);
  return out;
}
export const fromDoc = (d) => (d && d.fields ? fromFields(d.fields) : {});

// JS değeri → REST değeri (dize, sayı, mantıksal, dizi, nesne)
export function toValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toValue(x)])) } };
}

const dbPath = (projectId) => `projects/${projectId}/databases/(default)/documents`;
export const docName = (projectId, col, id) => `${dbPath(projectId)}/${col}/${id}`;
const opUrl = (projectId, op) => `${BASE}/${dbPath(projectId)}:${op}`;
export const idOfName = (name) => String(name || '').split('/').pop();

// Belirtilen UTC dilimini içeren abonelikler (sayfalı). `after`: bir önceki sayfanın son belge adı.
export async function queryBySlot(api, projectId, slot, { limit = 200, after = null } = {}) {
  const structuredQuery = {
    from: [{ collectionId: 'pushSubs' }],
    where: { fieldFilter: { field: { fieldPath: 'slots' }, op: 'ARRAY_CONTAINS', value: { stringValue: slot } } },
    orderBy: [{ field: { fieldPath: '__name__' }, direction: 'ASCENDING' }],
    limit
  };
  if (after) structuredQuery.startAt = { values: [{ referenceValue: after }], before: false };
  const rows = await api.json('POST', opUrl(projectId, 'runQuery'), { structuredQuery });
  const docs = [];
  for (const r of Array.isArray(rows) ? rows : []) if (r && r.document) docs.push({ id: idOfName(r.document.name), name: r.document.name, data: fromDoc(r.document) });
  return docs;
}

// Kullanıcı belgelerini topluca okur (yalnızca gereken alanlar). Dönüş: { uid: veri } (olmayanlar yok)
export async function batchGetUsers(api, projectId, uids) {
  if (!uids.length) return {};
  const body = { documents: uids.map((u) => docName(projectId, 'users', u)), mask: { fieldPaths: ['focusHistory', 'frozenDays'] } };
  const rows = await api.json('POST', opUrl(projectId, 'batchGet'), body);
  const out = {};
  for (const r of Array.isArray(rows) ? rows : []) if (r && r.found) out[idOfName(r.found.name)] = fromDoc(r.found);
  return out;
}

// Toplu yazma: gönderim kayıtlarını güncelle + geçersiz abonelikleri sil (tek istek; en çok 400 işlem)
export async function commitWrites(api, projectId, { sentUpdates = [], deletes = [] }) {
  const writes = [];
  for (const u of sentUpdates) {
    writes.push({ update: { name: docName(projectId, 'pushSubs', u.uid), fields: { sent: toValue(u.sent) } }, updateMask: { fieldPaths: ['sent'] } });
  }
  for (const uid of deletes) writes.push({ delete: docName(projectId, 'pushSubs', uid) });
  if (!writes.length) return 0;
  await api.json('POST', opUrl(projectId, 'commit'), { writes: writes.slice(0, 400) });
  return writes.length;
}
