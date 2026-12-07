// Derleme zamanı ortam değişkeninden okunan anında bildirim ayarı (boşsa özellik kapalı).
import { normalizeVapidKey } from './pushKey.js';

export const PUSH_VAPID_KEY = normalizeVapidKey(import.meta.env.VITE_FIREBASE_VAPID_KEY);
export const PUSH_ON = Boolean(PUSH_VAPID_KEY);
