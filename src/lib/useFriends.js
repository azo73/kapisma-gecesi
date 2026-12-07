// Arkadaş listesi ve profilleri: giriş yapılınca buluttan yüklenir, çıkışta temizlenir. Sonuçlar kod olarak döner
// ({ ok, reason, name }); metne çevirmeyi çağıran yapar (friendResultText).
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadFriendIds, saveFriendIds, findUidByUsername, fetchFriendDocs } from '../services/coreSync.js';
import { addFriendId, removeFriendId, cleanUid } from './friends.js';

export function useFriends(uid) {
  const [ids, setIds] = useState([]);
  const [profiles, setProfiles] = useState({}); // uid → friendFromDoc çıktısı
  const [status, setStatus] = useState('idle'); // idle | loading | ready | error
  const uidRef = useRef('');
  const idsRef = useRef([]);
  idsRef.current = ids;
  const statusRef = useRef('idle');
  statusRef.current = status;

  const loadProfiles = useCallback(async (list, forUid) => {
    const docs = await fetchFriendDocs(list);
    if (uidRef.current !== forUid) return;
    setProfiles((prev) => {
      const next = { ...prev };
      for (const d of docs) next[d.uid] = d;
      return next;
    });
  }, []);

  const refresh = useCallback(async () => {
    const forUid = uidRef.current;
    if (!forUid) return;
    setStatus((s) => (s === 'ready' ? s : 'loading'));
    try {
      const list = await loadFriendIds(forUid);
      if (uidRef.current !== forUid) return;
      setIds(list);
      await loadProfiles(list, forUid);
      if (uidRef.current === forUid) setStatus('ready');
    } catch (err) {
      if (uidRef.current === forUid) setStatus('error');
    }
  }, [loadProfiles]);

  useEffect(() => {
    uidRef.current = uid || '';
    setIds([]);
    setProfiles({});
    setStatus(uid ? 'loading' : 'idle');
    if (uid) refresh();
  }, [uid, refresh]);

  // Kullanıcı kimliğiyle ekle (davet bağlantısı ve kullanıcı adı aramasının ortak yolu)
  const addUid = useCallback(async (rawUid) => {
    const me = uidRef.current;
    if (!me) return { ok: false, reason: 'invalid' };
    // Liste buluttan gelmeden eklenirse mevcut liste ezilir: yüklenene kadar eklenmez
    if (statusRef.current !== 'ready') return { ok: false, reason: 'failed' };
    const r = addFriendId(idsRef.current, rawUid, me);
    if (!r.ok) return { ok: false, reason: r.reason };
    const id = cleanUid(rawUid);
    try {
      const [doc0] = await fetchFriendDocs([id]);
      if (uidRef.current !== me) return { ok: false, reason: 'failed' };
      if (!doc0) return { ok: false, reason: 'notfound' };
      await saveFriendIds(me, r.ids);
      if (uidRef.current !== me) return { ok: false, reason: 'failed' };
      setIds(r.ids);
      setProfiles((prev) => ({ ...prev, [doc0.uid]: doc0 }));
      return { ok: true, name: doc0.name, uid: id };
    } catch (err) {
      return { ok: false, reason: 'failed' };
    }
  }, []);

  const addByName = useCallback(
    async (rawName) => {
      try {
        const found = await findUidByUsername(rawName);
        if (!found) return { ok: false, reason: 'notfound' };
        return await addUid(found);
      } catch (err) {
        return { ok: false, reason: 'failed' };
      }
    },
    [addUid]
  );

  const remove = useCallback(async (rawUid) => {
    const me = uidRef.current;
    if (!me || statusRef.current !== 'ready') return false;
    const next = removeFriendId(idsRef.current, rawUid);
    try {
      await saveFriendIds(me, next);
      if (uidRef.current !== me) return false;
      setIds(next);
      return true;
    } catch (err) {
      return false;
    }
  }, []);

  return { ids, profiles, status, refresh, addUid, addByName, remove };
}
