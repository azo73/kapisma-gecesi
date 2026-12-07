// Engellenen kullanıcı kimlikleri (bu cihaz). Değişince bileşenler yeniden çizilir.
import { useSyncExternalStore } from 'react';
import { getBlockedIds, subscribeModeration } from './moderation.js';

export const useBlockedIds = () => useSyncExternalStore(subscribeModeration, getBlockedIds, getBlockedIds);
