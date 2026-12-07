// Odak oturumu sürerken sayaca katkı verir (kapalıysa hiçbir şey yazmaz) ve sayacı okur.
import { useEffect, useRef, useState } from 'react';
import { touchPresence, countFocusing } from '../services/coreSync.js';
import { makePresenceId, presenceWriteDue, PRESENCE_RENEW_MS, PRESENCE_POLL_MS, PRESENCE_WINDOW_MS } from './presence.js';

// running: odak oturumu çalışıyor (mola sayılmaz); on: kullanıcı tercihi; signedIn: giriş yapılmış
export function usePresenceWrite({ running, on, signedIn }) {
  const idRef = useRef('');
  const lastRef = useRef(0);
  useEffect(() => {
    if (!(running && on && signedIn)) return undefined;
    if (!idRef.current) idRef.current = makePresenceId();
    const tick = () => {
      const now = Date.now();
      if (!presenceWriteDue({ running, on, signedIn, lastWrite: lastRef.current, now })) return;
      lastRef.current = now; // başarısızlıkta da sonraki aralığa kadar tekrar denenmez (kota/ağ hatasında döngü olmasın)
      touchPresence(idRef.current).catch(() => {});
    };
    tick();
    const id = setInterval(tick, PRESENCE_RENEW_MS);
    return () => clearInterval(id);
  }, [running, on, signedIn]);
}

// active: sayaç görünür bir ekranda mı (ör. Odak sekmesi). Giriş yoksa okunmaz (Firestore kuralı oturum ister).
export function usePresenceCount({ active, signedIn }) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    if (!(active && signedIn)) {
      setCount(null);
      return undefined;
    }
    let alive = true;
    const read = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      countFocusing(PRESENCE_WINDOW_MS)
        .then((n) => alive && setCount(n))
        .catch(() => alive && setCount(null));
    };
    read();
    const id = setInterval(read, PRESENCE_POLL_MS);
    document.addEventListener('visibilitychange', read);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener('visibilitychange', read);
    };
  }, [active, signedIn]);
  return count;
}
