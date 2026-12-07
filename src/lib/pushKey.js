// Web Push (FCM) genel anahtarı (VAPID). Saf fonksiyon: derleme betiği ve uygulama aynı doğrulamayı kullanır.
//   VITE_FIREBASE_VAPID_KEY   Firebase konsolu > Proje ayarları > Cloud Messaging > Web Push sertifikaları > "Anahtar çifti"
// Boşsa (ya da biçimi geçersizse) anında bildirim özelliği tamamen kapalıdır: ekranda seçenek görünmez.
export function normalizeVapidKey(raw) {
  const v = String(raw ?? '').trim();
  return /^[A-Za-z0-9_-]{80,100}$/.test(v) ? v : '';
}
