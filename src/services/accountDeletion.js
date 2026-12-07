// Hesabı silme akışı (Google Play ve KVKK/GDPR gereği uygulama içinden): yeniden doğrulama → bulut verileri → giriş hesabı.
// Yeniden doğrulama önce yapılır; böylece veriler silindikten sonra "yeniden giriş gerekli" hatası hesabı yarım bırakmaz.
import { EmailAuthProvider, reauthenticateWithCredential, reauthenticateWithPopup, deleteUser } from 'firebase/auth';
import { auth, googleProvider } from '../firebase.js';
import { deleteAccountData, setAccountDeleting } from './coreSync.js';
import { codedError } from '../lib/authErrors.js';

// Kullanıcının giriş yöntemi: 'password' | 'google' | 'other'
export function deleteModeOf(user) {
  const id = user && Array.isArray(user.providerData) && user.providerData[0] ? user.providerData[0].providerId : '';
  return id === 'password' ? 'password' : id === 'google.com' ? 'google' : 'other';
}

// Silme hatasını arayüzün gösterebileceği türlere ayırır (saf, testli)
export function deleteErrorKind(err) {
  const c = String((err && err.code) || '');
  if (c === 'core/password-required' || c === 'auth/missing-password') return 'password-required';
  if (/^auth\/(wrong-password|invalid-credential|invalid-login-credentials)$/.test(c)) return 'wrong-password';
  if (c === 'auth/too-many-requests') return 'busy';
  if (c === 'auth/network-request-failed' || c === 'unavailable') return 'network';
  if (/^auth\/(popup-closed-by-user|cancelled-popup-request|popup-blocked)$/.test(c)) return 'popup';
  if (c === 'auth/requires-recent-login') return 'recent';
  return 'unknown';
}

// beforeDelete: yeniden doğrulamadan sonra, silmeden önce çalışır (ör. odadan ayrılma); hatası silmeyi durdurmaz
export async function deleteMyAccount({ password = '', displayName = '', beforeDelete = null } = {}) {
  const user = auth.currentUser;
  if (!user) throw codedError('Kullanıcı yok.', 'core/no-user');
  const mode = deleteModeOf(user);
  if (mode === 'password') {
    if (!password) throw codedError('Parola gerekli.', 'core/password-required');
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  } else if (mode === 'google') {
    await reauthenticateWithPopup(user, googleProvider);
  }
  setAccountDeleting(true);
  try {
    if (beforeDelete) {
      try {
        await beforeDelete();
      } catch (err) {}
    }
    await deleteAccountData(user.uid, displayName);
    await deleteUser(user);
  } catch (err) {
    setAccountDeleting(false);
    throw err;
  }
}
