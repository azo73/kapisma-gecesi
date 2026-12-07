// Kilometre taşı kartını canvas'a çizer (1080×1920, hikâye boyutu): büyük simge + büyük sayı + dört küçük istatistik.
// Metinler milestones.js içindeki milestoneModel'den gelir; paylaş/kaydet haftalık özetle aynı pencereyi kullanır (RecapModal).
import { CARD_W, CARD_H, FONT, fitText, spaced, rrect } from './recapCard.js';

const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

export function drawMilestone(canvas, model, accent = '#94a3b8') {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const W = CARD_W;
  const PAD = 90;

  const bg = ctx.createLinearGradient(0, 0, 0, CARD_H);
  bg.addColorStop(0, '#0b1226');
  bg.addColorStop(0.55, '#050a18');
  bg.addColorStop(1, '#020617');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, CARD_H);
  const glow = ctx.createRadialGradient(W / 2, 700, 40, W / 2, 700, 950);
  glow.addColorStop(0, `${accent}55`);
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

  // Simge
  ctx.font = `200px ${EMOJI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(model.icon, W / 2, 560);

  // Büyük sayı + birim + alt metin
  fitText(ctx, String(model.big), W / 2, 960, { size: 420, min: 160, weight: 800, maxW: W - 2 * PAD, align: 'center', color: '#ffffff' });
  fitText(ctx, String(model.unit), W / 2, 1075, { size: 78, min: 40, weight: 700, maxW: W - 2 * PAD, align: 'center', color: accent });
  fitText(ctx, String(model.sub), W / 2, 1170, { size: 46, min: 28, weight: 600, maxW: W - 2 * PAD, align: 'center', color: '#cbd5e1' });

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

  fitText(ctx, model.foot, W / 2, 1866, { size: 40, weight: 700, maxW: W - 2 * PAD, align: 'center', color: '#e2e8f0' });
  return canvas;
}
