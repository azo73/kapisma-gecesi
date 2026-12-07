// Katı mod (isteğe bağlı, varsayılan KAPALI): odak seansı sürerken uygulamadan/sekmeden bir kerede STRICT_GRACE_MS'den uzun süre ayrılırsan
// seans bozulur (sönük ağaç, XP yok). Kısa bakışlar (bildirime göz atmak) serbesttir. Saf mantık, birim testli.
//
// Kapsam: yalnızca KENDİ başına yürüttüğün odak seansı. Mola ve odaya bağlı ortak sayaç etkilenmez (bir üyenin ayrılması grubu bozmasın).
// Ayrılma, tarayıcının `visibilitychange` olayıyla ölçülür (sekme/uygulama arka plana gitti, ekran kilitlendi). Pencereye odak kaybı sayılmaz.
export const STRICT_KEY = 'core_strict_v1';
export const STRICT_GRACE_MS = 15000;

const store = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (err) {
    return null;
  }
};

export const loadStrictPref = (local = store()) => {
  try {
    return Boolean(local) && local.getItem(STRICT_KEY) === '1';
  } catch (err) {
    return false;
  }
};

export const saveStrictPref = (on, local = store()) => {
  try {
    if (local) local.setItem(STRICT_KEY, on ? '1' : '0');
  } catch (err) {}
};

// Kural şimdi geçerli mi? Yalnızca açık + çalışan odak seansı (mola değil) + ortak oda sayacına bağlı değil
export const strictApplies = ({ on, running, isBreak, shared }) => Boolean(on) && Boolean(running) && !isBreak && !shared;

// Ayrılma süresi (ms) → 'none' (kural geçerli değil / süre yok) | 'note' (kısa, serbest) | 'void' (sınır aşıldı)
export function strictDecision({ on, running, isBreak, shared, away, grace = STRICT_GRACE_MS }) {
  if (!strictApplies({ on, running, isBreak, shared })) return 'none';
  const a = Number(away);
  if (!Number.isFinite(a) || a <= 0) return 'none';
  return a > grace ? 'void' : 'note';
}

// Sekmenin ne zamandır gizli olduğunu izler. hide(): gizlendi; show(): geri geldi → ayrılma süresi (ms, yoksa 0);
// peek(): hâlâ gizliyse şimdiye kadarki süre (arka planda biten seansı yakalamak için).
export function createAwayTracker() {
  let left = 0;
  return {
    hide(now) {
      if (!left) left = now;
    },
    show(now) {
      if (!left) return 0;
      const a = Math.max(0, now - left);
      left = 0;
      return a;
    },
    peek(now) {
      return left ? Math.max(0, now - left) : 0;
    },
    leftAt() {
      return left;
    },
    reset() {
      left = 0;
    }
  };
}

// Bozulan seansın bozulduğu andaki süresi (sn) ve büyüme oranı: gizlenme anına göre, hedefi aşmaz
export function voidedProgress({ startedAt, leftAt, mode, targetMins }) {
  const secs = Math.max(0, Math.floor(((leftAt || startedAt) - startedAt) / 1000));
  const cap = mode === 'down' && targetMins > 0 ? targetMins * 60 : Infinity;
  const s = Math.min(secs, cap);
  const total = mode === 'down' ? Math.max(1, targetMins * 60) : 25 * 60;
  return { secs: s, progress: Math.max(0, Math.min(1, s / total)) };
}
