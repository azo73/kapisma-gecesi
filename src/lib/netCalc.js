// Net hesaplama: saf yardımcılar (DOM, React ve içe aktarma yok).
// Aynı dosya hem birim testlerde hem herkese açık /arac/ sayfalarında kullanılır: derlemede (scripts/pages/build-pages.mjs)
// `export` sözcükleri çıkarılıp sayfa betiğine gömülür; bu yüzden dosyaya yalnızca `export const|function` biçiminde tanım yazılır.
//
// Soru sayıları ve yanlış katsayıları ÖSYM/MEB kılavuzlarına göredir (Aralık 2026'da kontrol edildi). Her yıl kılavuzdan doğrulanmalıdır.
// NET ≠ PUAN: ÖSYM/MEB puanı tüm adayların sonuçlarına göre standartlaştırır; burada yalnızca net hesaplanır.

// denom: kaç yanlış bir doğruyu götürür (0 = yanlış ceza getirmez)
export const EXAMS = {
  tyt: {
    id: 'tyt', name: 'TYT', denom: 4, minutes: 165,
    sections: [
      { id: 'tr', label: 'Türkçe', count: 40 },
      { id: 'sos', label: 'Sosyal Bilimler', count: 20 },
      { id: 'mat', label: 'Temel Matematik', count: 40 },
      { id: 'fen', label: 'Fen Bilimleri', count: 20 }
    ]
  },
  ayt: {
    id: 'ayt', name: 'AYT', denom: 4, minutes: 180,
    sections: [
      { id: 'edebiyat', label: 'Türk Dili ve Edebiyatı – Sosyal Bilimler-1', count: 40 },
      { id: 'sos2', label: 'Sosyal Bilimler-2', count: 40 },
      { id: 'mat', label: 'Matematik', count: 40 },
      { id: 'fen', label: 'Fen Bilimleri', count: 40 }
    ]
  },
  ydt: {
    id: 'ydt', name: 'YDT', denom: 4, minutes: 120,
    sections: [{ id: 'dil', label: 'Yabancı Dil Testi', count: 80 }]
  },
  lgs: {
    id: 'lgs', name: 'LGS', denom: 3, minutes: 0,
    sections: [
      { id: 'tr', label: 'Türkçe', count: 20 },
      { id: 'mat', label: 'Matematik', count: 20 },
      { id: 'fen', label: 'Fen Bilimleri', count: 20 },
      { id: 'ink', label: 'T.C. İnkılap Tarihi ve Atatürkçülük', count: 10 },
      { id: 'din', label: 'Din Kültürü ve Ahlak Bilgisi', count: 10 },
      { id: 'ing', label: 'Yabancı Dil (İngilizce)', count: 10 }
    ]
  },
  kpss: {
    id: 'kpss', name: 'KPSS', denom: 4, minutes: 0,
    sections: [
      { id: 'gy', label: 'Genel Yetenek', count: 60 },
      { id: 'gk', label: 'Genel Kültür', count: 60 }
    ]
  },
  ales: {
    id: 'ales', name: 'ALES', denom: 4, minutes: 150,
    sections: [
      { id: 'say', label: 'Sayısal bölüm', count: 50 },
      { id: 'soz', label: 'Sözel bölüm', count: 50 }
    ]
  }
};

// Boş metin → 0 değil null (alan "doldurulmadı"); geçerli tam sayı → sayı; geçersiz (negatif, ondalık, harf…) → NaN
export function parseCount(v) {
  const s = String(v ?? '').trim();
  if (s === '') return null;
  if (!/^\d{1,4}$/.test(s)) return NaN;
  return Number(s);
}

// Net = doğru − yanlış / denom (denom 0: yanlış ceza getirmez). 2 ondalığa yuvarlanır (tam sayı aritmetiğiyle: kayan nokta hatası olmaz).
export function netOf(correct, wrong, denom) {
  const c = Math.max(0, Math.floor(Number(correct) || 0));
  const w = Math.max(0, Math.floor(Number(wrong) || 0));
  const d = Math.max(0, Math.floor(Number(denom) || 0));
  if (!d) return c;
  return Math.round(((c * d - w) * 100) / d) / 100;
}

// Bir bölüm: raw = { c: '32', w: '6' } (metin ya da sayı). Dönüş: { used, c, w, blank, net, error }
//   error: '' | 'invalid' (sayı değil) | 'over' (doğru+yanlış > soru sayısı)
export function calcSection(raw, count, denom) {
  const c0 = parseCount(raw && raw.c);
  const w0 = parseCount(raw && raw.w);
  const used = c0 !== null || w0 !== null;
  if (!used) return { used: false, c: 0, w: 0, blank: count, net: 0, error: '' };
  if (Number.isNaN(c0) || Number.isNaN(w0)) return { used: true, c: 0, w: 0, blank: count, net: 0, error: 'invalid' };
  const c = c0 || 0;
  const w = w0 || 0;
  if (c + w > count) return { used: true, c, w, blank: 0, net: 0, error: 'over' };
  return { used: true, c, w, blank: count - c - w, net: netOf(c, w, denom), error: '' };
}

// Bütün sınav: values = { [bölümKimliği]: { c, w } }. Hatalı bölüm toplama katılmaz; ok=false olur.
export function calcExam(exam, values) {
  const sections = exam.sections.map((s) => ({ id: s.id, label: s.label, count: s.count, ...calcSection(values && values[s.id], s.count, exam.denom) }));
  let c = 0, w = 0, blank = 0, asked = 0;
  for (const s of sections) {
    if (!s.used || s.error) continue;
    c += s.c;
    w += s.w;
    blank += s.blank;
    asked += s.count;
  }
  return {
    sections,
    net: netOf(c, w, exam.denom), // toplam, bölüm netlerinin yuvarlanmış toplamı değil kesin değerden yuvarlanır (0,01 sapma olmaz)
    correct: c,
    wrong: w,
    blank,
    asked,
    ok: sections.every((s) => !s.error),
    anyUsed: sections.some((s) => s.used)
  };
}

// Genel hesaplayıcı: toplam soru sayısı + yanlış katsayısı kullanıcıdan gelir.
export function calcGeneric({ total, c, w, denom }) {
  const t = parseCount(total);
  if (t === null || Number.isNaN(t) || t < 1) return { used: false, error: t === null ? '' : 'invalid', net: 0, blank: 0, percent: 0 };
  const exam = { denom: Math.max(0, Math.floor(Number(denom) || 0)) };
  const r = calcSection({ c, w }, t, exam.denom);
  return { ...r, total: t, percent: r.used && !r.error ? Math.round((r.net / t) * 1000) / 10 : 0 };
}

// Ondalık sayıyı Türkçe biçimde yazar: 30.5 → "30,5", 31 → "31", 28.33 → "28,33"
export function formatNet(n) {
  const v = Math.round((Number(n) || 0) * 100) / 100;
  return String(v).replace('.', ',');
}
