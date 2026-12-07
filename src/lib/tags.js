// Kullanıcının kendi ders etiketleri ("Matematik", "Fizik"...). Saf mantık (DOM bilmez), birim testli.
//
// • Yalnızca bu cihazda saklanır; buluta ve odalara GİTMEZ (odalarda başkaları yerine genel "Ders" etiketi görünür).
// • Kimlikler "c1", "c2"... şeklindedir ve hiçbir zaman yeniden kullanılmaz (sayaç `seq` yalnızca artar). Böylece silinen bir dersin
//   dakikaları, sonradan eklenen başka bir derse yanlışlıkla bağlanmaz.
export const MAX_CUSTOM_TAGS = 8;
export const MAX_TAG_NAME = 16;

export const isCustomTagId = (id) => /^c\d{1,4}$/.test(String(id ?? ''));

// Odaya/buluta giden etiket: özel etiketler genel "study" olarak gönderilir
export const roomTagOf = (id) => (isCustomTagId(id) ? 'study' : id);

// Kontrol karakterleri atılır, boşluklar tekleştirilir, 16 karakterle (emoji gibi çift kodlu karakterler bölünmeden) kısaltılır
const STRIP = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u2028-\\u202e\\u2066-\\u2069]', 'g');
export const cleanTagName = (raw) => {
  const s = String(raw ?? '')
    .replace(STRIP, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(s).slice(0, MAX_TAG_NAME).join('').trim();
};

const same = (a, b) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

// Kayıtlı veriyi temizler: geçerli kimlik, geçerli ad, tekrar yok, en çok 8
export const cleanCustomTags = (raw) => {
  const out = [];
  if (!Array.isArray(raw)) return out;
  for (const r of raw) {
    if (!r || typeof r !== 'object' || !isCustomTagId(r.id)) continue;
    const name = cleanTagName(r.name);
    if (!name || out.some((o) => o.id === r.id || same(o.name, name))) continue;
    out.push({ id: r.id, name });
    if (out.length >= MAX_CUSTOM_TAGS) break;
  }
  return out;
};

// Sayaç: kayıtlı sayaç ile mevcut en büyük kimlik numarasının büyüğü
export const cleanTagSeq = (rawSeq, tags = []) => {
  const n = Math.max(0, Math.floor(Number(rawSeq)) || 0);
  const maxId = tags.reduce((m, t) => Math.max(m, Number(String(t.id).slice(1)) || 0), 0);
  return Math.min(9999, Math.max(n, maxId));
};

// Ekleme sonucu: { ok: true, tags, seq, id } | { ok: false, reason: 'empty' | 'limit' | 'exists' }
// `reserved`: ek olarak çakışması yasak adlar (ör. yerleşik etiketlerin o dildeki adları)
export function addCustomTag(tags, seq, rawName, reserved = []) {
  const name = cleanTagName(rawName);
  if (!name) return { ok: false, reason: 'empty' };
  if (tags.length >= MAX_CUSTOM_TAGS) return { ok: false, reason: 'limit' };
  if (tags.some((t) => same(t.name, name)) || reserved.some((r) => typeof r === 'string' && same(r, name))) return { ok: false, reason: 'exists' };
  const next = Math.min(9999, Math.max(Number(seq) || 0, cleanTagSeq(0, tags)) + 1);
  const id = `c${next}`;
  return { ok: true, tags: [...tags, { id, name }], seq: next, id };
}

export const removeCustomTag = (tags, id) => tags.filter((t) => t.id !== id);

// Arayüzdeki etiket nesnesi (tagLabelOf, FOCUS_TAGS ile aynı şekli bekler)
export const toTagObject = (c) => ({ id: c.id, labelTr: c.name, labelEn: c.name, emoji: '🏷️', custom: true });
