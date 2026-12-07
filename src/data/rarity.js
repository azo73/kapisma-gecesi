import { rarityText } from '../i18n/dataNames.js';
// Nadirlik seviyeleri: başarımlar ve aura'lar aynı etiketi kullanır.
export const RARITY_ORDER = ['common', 'rare', 'epic', 'legendary'];

export const RARITY = {
  common: { tr: 'Yaygın', en: 'Common', cls: 'text-slate-300 bg-slate-400/10 border-slate-300/25', bar: 'bg-slate-300' },
  rare: { tr: 'Nadir', en: 'Rare', cls: 'text-sky-300 bg-sky-500/10 border-sky-400/30', bar: 'bg-sky-400' },
  epic: { tr: 'Epik', en: 'Epic', cls: 'text-purple-300 bg-purple-500/10 border-purple-400/30', bar: 'bg-purple-400' },
  legendary: { tr: 'Efsanevi', en: 'Legendary', cls: 'text-amber-300 bg-amber-500/10 border-amber-400/30', bar: 'bg-amber-400' }
};

export const rarityLabel = (id, lang) => {
  const key = RARITY[id] ? id : 'common';
  const r = RARITY[key];
  return rarityText(key, r.tr, r.en, lang);
};
