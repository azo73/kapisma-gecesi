// Haftalık özet kartını canvas'a çizer (1080×1920, hikâye boyutu) ve paylaşır / kaydeder. Tarayıcıya özgüdür.
// Metinler recap.js içindeki cardModel'den gelir; burada yalnızca çizim yapılır.

export const CARD_W = 1080;
export const CARD_H = 1920;

// Aura → vurgu rengi (kartın rengi, kullanıcının seçili aurasına uyar)
export const RECAP_ACCENTS = {
  deep_space: '#94a3b8',
  dawn: '#fda4af',
  ocean: '#7dd3fc',
  aurora: '#5eead4',
  supernova: '#fb923c',
  quantum: '#c084fc',
  zenith: '#34d399',
  ember: '#fca5a5',
  midnight: '#a5b4fc',
  eclipse: '#f0abfc',
  solstice: '#fcd34d'
};
export const accentFor = (auraId) => RECAP_ACCENTS[auraId] || RECAP_ACCENTS.deep_space;

export const FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';

// Yazıyı en çok maxW genişliğe sığacak şekilde küçülterek çizer
export function fitText(ctx, text, x, y, { size, min = 28, weight = 700, maxW, align = 'left', color = '#fff' }) {
  let s = size;
  ctx.font = `${weight} ${s}px ${FONT}`;
  while (s > min && ctx.measureText(text).width > maxW) {
    s -= 2;
    ctx.font = `${weight} ${s}px ${FONT}`;
  }
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  return s;
}

// Harf aralıklı küçük başlık (canvas letterSpacing her tarayıcıda yok; elle çizilir)
export function spaced(ctx, text, x, y, gap, align = 'left') {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1);
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y);
    cx += widths[i] + gap;
  });
}

export const rrect = (ctx, x, y, w, h, r) => {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
};

export function drawRecap(canvas, model, accent = '#94a3b8') {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const W = CARD_W;
  const PAD = 90;

  // Arka plan
  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#0b1226');
  bg.addColorStop(0.55, '#050a18');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, CARD_H);
  const glow = ctx.createRadialGradient(W / 2, 330, 40, W / 2, 330, 900);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, `${accent}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, CARD_H);

  // Üst şerit: marka + tür
  ctx.textBaseline = 'alphabetic';
  ctx.font = `800 54px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  spaced(ctx, model.brand, PAD, 170, 16);
  ctx.font = `600 30px ${FONT}`;
  ctx.fillStyle = accent;
  spaced(ctx, String(model.kind).toLocaleUpperCase(model.locale), W - PAD, 168, 6, 'right');

  // Tarih aralığı
  fitText(ctx, model.range, W / 2, 310, { size: 62, weight: 600, maxW: W - 2 * PAD, align: 'center', color: '#cbd5e1' });

  // Büyük süre
  fitText(ctx, model.headline, W / 2, 590, { size: 200, min: 90, weight: 800, maxW: W - 2 * PAD, align: 'center', color: '#ffffff' });
  fitText(ctx, model.sub, W / 2, 678, { size: 54, weight: 600, maxW: W - 2 * PAD, align: 'center', color: accent });

  // Önceki haftaya göre
  if (model.delta) {
    fitText(ctx, model.delta.text, W / 2, 748, { size: 40, weight: 600, maxW: W - 2 * PAD, align: 'center', color: model.delta.up ? '#6ee7b7' : '#fca5a5' });
  }

  // Günlük çubuklar
  const barsTop = 830;
  const barsBase = 1150;
  const maxH = barsBase - barsTop;
  const gap = 26;
  const bw = (W - 2 * PAD - gap * 6) / 7;
  model.bars.forEach((b, i) => {
    const x = PAD + i * (bw + gap);
    const h = b.mins > 0 ? Math.max(14, Math.round(b.h * maxH)) : 8;
    ctx.fillStyle = b.best ? accent : b.mins > 0 ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.08)';
    rrect(ctx, x, barsBase - h, bw, h, 14);
    ctx.fill();
    ctx.font = `600 32px ${FONT}`;
    ctx.fillStyle = b.best ? '#ffffff' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(String(b.label), x + bw / 2, barsBase + 52);
  });

  // 2×2 istatistik kutuları
  const boxW = (W - 2 * PAD - 30) / 2;
  const boxH = 190;
  const top = 1375;
  model.stats.slice(0, 4).forEach((s, i) => {
    const x = PAD + (i % 2) * (boxW + 30);
    const y = top + Math.floor(i / 2) * (boxH + 28);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    rrect(ctx, x, y, boxW, boxH, 36);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    fitText(ctx, String(s.label).toLocaleUpperCase(model.locale), x + 36, y + 66, { size: 28, min: 20, weight: 700, maxW: boxW - 72, color: '#94a3b8' });
    fitText(ctx, String(s.value), x + 36, y + 140, { size: 66, min: 30, weight: 800, maxW: boxW - 72, color: '#ffffff' });
  });

  // Hedef tamamlandı rozeti
  if (model.goalLabel) {
    ctx.font = `700 34px ${FONT}`;
    const tw = ctx.measureText(model.goalLabel).width;
    const bwid = tw + 70;
    ctx.fillStyle = `${accent}33`;
    rrect(ctx, W / 2 - bwid / 2, 1243, bwid, 70, 35);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.fillText(model.goalLabel, W / 2, 1290);
  }

  // Alt bilgi
  fitText(ctx, model.foot, W / 2, 1866, { size: 40, weight: 700, maxW: W - 2 * PAD, align: 'center', color: '#e2e8f0' });
  return canvas;
}

// Yazı tipi yüklensin diye bekler (yüklenemezse sistem yazı tipiyle devam edilir)
export async function ensureFonts() {
  try {
    if (document.fonts && document.fonts.load) {
      await Promise.all([document.fonts.load('800 60px Inter'), document.fonts.load('600 30px Inter')]);
    }
  } catch (e) {}
}

export const canvasToBlob = (canvas) =>
  new Promise((resolve, reject) => {
    try {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png-failed'))), 'image/png');
    } catch (e) {
      reject(e);
    }
  });

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Paylaşma menüsü (dosya destekleyen cihazlarda: telefonlar), yoksa indirme. Dönüş: 'shared' | 'saved' | 'cancelled'
export async function shareRecap(blob, { name, text, title }) {
  const file = new File([blob], name, { type: 'image/png' });
  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text, title });
      return 'shared';
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, name);
  return 'saved';
}
