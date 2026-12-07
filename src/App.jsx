import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  Play,
  Square,
  Globe,
  Sparkles,
  Volume2,
  VolumeX,
  Music,
  User,
  LogOut,
  Users,
  CheckCircle2,
  Maximize2,
  Minimize2,
  BookOpen,
  Languages,
  Code2,
  BookMarked,
  Zap,
  Download,
  Coffee,
  Target,
  Crown,
  WifiOff,
  Flame,
  Snowflake,
  Tag,
  Plus,
  X,
  Lock
} from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase.js';
import { requestWipe, consumeDeletedNotice } from './lib/wipe.js';
import { deleteMyAccount, deleteModeOf, deleteErrorKind } from './services/accountDeletion.js';
import {
  loadOrCreateProfile,
  syncUserProgress,
  logFocusSession,
  subscribeLeaderboard,
  subscribeWeeklyLeague,
  fetchLastWeekLeague
} from './services/coreSync.js';
import { showRewardedAd, isRealAdConfigured, isTrialAvailable } from './services/rewardedAds.js';
import {
  playCompletionChime,
  primeAudio,
  getLeague,
  FOCUS_TAGS
} from './services/coreFeatures.js';
import { getDailyQuests, getWeeklyQuests } from './lib/quests.js';
import { GoalsCard, FreezeCard, ExamCard, QuestCard } from './components/HabitsPanel.jsx';
import { AchievementsCard, AchievementsModal, RarityBadge } from './components/AchievementsPanel.jsx';
import { walletBalance, cleanSpent, progressToCost } from './lib/wallet.js';
import {
  achName,
  achievementName,
  buildStats,
  newlyUnlocked,
  cleanUnlocked,
  mergeUnlocked,
  cleanLifetime,
  mergeLifetime,
  recordSession,
  cleanTitle,
  titleLabel,
  aurasFor
} from './lib/achievements.js';
import {
  createRoom,
  joinRoomByCode,
  leaveRoom,
  updateMemberPresence,
  subscribeRoomMeta,
  subscribeRoomMembers,
  subscribeOfficialMembers,
  roomErrorMessage,
  startRoomTimer,
  stopRoomTimer
} from './services/roomsService.js';
import { isOfficialCode, getOfficialRoom, mergeOfficialMembers, officialName } from './lib/officialRooms.js';
import { avatarStyle } from './lib/avatar.js';
import SiteLinks from './components/SiteLinks.jsx';
import { readLandingLang, peekOpenAuth, clearOpenAuth } from './lib/landing.js';
import { watchSwUpdate } from './lib/swUpdate.js';
import AdSlot from './components/AdSlot.jsx';
import AuthModal from './components/AuthModal.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import RoomsTab from './components/RoomsTab.jsx';
import { TRANSLATIONS } from './i18n/translations.js';
import { AURAS_DATA, isPurchasable } from './data/auras.js';
import { MIN_MINS, MAX_MINS, STORAGE_KEY, SESSION_KEY } from './lib/constants.js';
import { loadSession, loadSaved } from './lib/storage.js';
import { fmt, dayKey } from './lib/utils.js';
import { waitForAuthGate } from './lib/authGate.js';
import {
  FREEZE_MAX,
  FREEZE_COST,
  DAILY_GOAL_OPTIONS,
  WEEKLY_GOAL_OPTIONS,
  DEFAULT_DAILY_GOAL,
  DEFAULT_WEEKLY_GOAL,
  effectiveStreak,
  lastActiveDay,
  settleStreak,
  awardFreeze,
  backfillLegacyStreak,
  isStreakAlive,
  weekMins,
  weekActiveDays,
  weekStartKey,
  weeklyGoalReward,
  cleanGoal,
  cleanFrozen,
  cleanFreezes,
  cleanMilestone,
  cleanExam,
  cleanHours,
  examDaysLeft
} from './lib/habits.js';
import { useCollection } from './lib/collection.js';
import { cleanCustomTags, cleanTagSeq, addCustomTag, removeCustomTag, toTagObject, isCustomTagId, roomTagOf, MAX_CUSTOM_TAGS, MAX_TAG_NAME } from './lib/tags.js';
import { readInviteFromSearch, stripInviteFromUrl, stashInvite, peekInvite, clearInvite, copyText } from './lib/invite.js';
import { InsightsSection, NotifyCard, ReminderCard, PushCard, AwakeCard, StrictCard } from './components/InsightsPanel.jsx';
import { STRICT_GRACE_MS, loadStrictPref, saveStrictPref, strictApplies, strictDecision, createAwayTracker, voidedProgress } from './lib/strict.js';
import { loadRemind, saveRemind, anyReminder, cleanTime, loadSent, saveSent, dueReminder, markSent } from './lib/remind.js';
import { loadNotifyPref, saveNotifyPref, notifyPermission, enableNotifications, shouldNotify, sendNotification } from './lib/notify.js';
import { createWakeLock, wakeLockSupported, loadAwakePref, saveAwakePref } from './lib/keepAwake.js';
import { fractionFromPoint, resolveDial, fractionFromMins, snapMins, clampMins, dialTicks, haptic, DIAL_STEP } from './lib/dial.js';
import { routeToMediaElement, setMediaSession, clearMediaSession, setAudioSessionType } from './lib/mediaAudio.js';
import GrowthArt from './features/collection/GrowthArt.jsx';
import CollectionTab from './features/collection/CollectionTab.jsx';
import { tx, LANGS, normalizeLang, detectLang, formatDate, htmlLangOf, hoursText } from './i18n/lang.js';
import { auraLabelOf, tagLabelOf } from './i18n/dataNames.js';
import { examPlan } from './lib/examPlan.js';
import { RECAP_KEY, buildRecap, cardModel, recapDue, cleanSeen, lastWeekStart } from './lib/recap.js';
import { accentFor } from './lib/recapCard.js';
import RecapModal, { RecapCard, ShareCardsCard } from './components/RecapModal.jsx';
import { loadShare, saveShare, seedShare, currentSteps, unannounced, unseen, markAnnounced, markSeen, pickNews, whatText, milestoneModel } from './lib/milestones.js';
import DataCard from './components/DataCard.jsx';
import { consumeImportNotice } from './lib/backup.js';
import FriendsPanel from './components/FriendsPanel.jsx';
import LeaguePanel from './components/LeaguePanel.jsx';
import { weekScoresOf, withSelf, daysLeftInWeek, settleWeek, applySettlement, LEAGUE_TOP } from './lib/weeklyLeague.js';
import { useFriends } from './lib/useFriends.js';
import { usePresenceWrite, usePresenceCount } from './lib/usePresence.js';
import { PUSH_ON, loadPushPref, savePushPref, syncPush, disablePush, pushSupported } from './lib/push.js';
import { loadPresencePref, savePresencePref, showPresence, presenceText } from './lib/presence.js';
import { readFriendFromSearch, stripFriendFromUrl, stashFriend, peekFriend, clearFriend, buildFriendUrl, buildFriendBoard, friendResultText } from './lib/friends.js';

const PRESET_MINS = [15, 25, 50, 90];

const TAG_ICONS = {
  study: BookOpen,
  lang: Languages,
  code: Code2,
  read: BookMarked,
  general: Zap
};

export default function App() {
  const [saved] = useState(loadSaved);
  // İlk ziyarette (kayıtlı dil yok) tarayıcı dili seçilir; kayıtlı dil ve kullanıcının seçimi her zaman önceliklidir
  const [autoLang] = useState(() => (saved.lang ? null : readLandingLang() || detectLang(typeof navigator !== 'undefined' ? (navigator.languages?.length ? navigator.languages : [navigator.language]) : [], 'tr')));
  const [lang, setLang] = useState(() => (saved.lang ? normalizeLang(saved.lang) : autoLang || 'tr'));
  const t = TRANSLATIONS[lang];
  const langRef = useRef(lang);
  langRef.current = lang;
  const { items: collectionItems, theme: collectionTheme, setTheme: setCollectionTheme, addItem: addCollectionItem } = useCollection();
  const [notifyOn, setNotifyOn] = useState(loadNotifyPref);
  const [notifyPerm, setNotifyPerm] = useState(notifyPermission);
  const [remindPrefs, setRemindPrefs] = useState(loadRemind);
  // Uygulama kapalıyken bildirim (sunucudan): tercih bu cihazda saklanır, abonelik buluttadır (pushSubs/{uid})
  const [pushPref, setPushPref] = useState(loadPushPref);
  const pushSigRef = useRef(loadPushPref().sig);
  const [awakeOn, setAwakeOn] = useState(loadAwakePref);
  const [strictOn, setStrictOn] = useState(loadStrictPref);
  // Katı mod: sekmenin gizli kaldığı süreyi izler (lib/strict.js). Bağlam ve eylemler her çizimde ref'e yazılır, dinleyici bir kez kurulur.
  const awayRef = useRef(null);
  if (!awayRef.current) awayRef.current = createAwayTracker();
  const strictCtxRef = useRef({});
  const strictActRef = useRef({ voidIt: () => {}, note: () => {} });
  const wakeRef = useRef(null);
  const mediaRouteRef = useRef(null);

  const [activeTab, setActiveTab] = useState('focus');
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(peekOpenAuth); // tanıtım sayfasında "Giriş yap" seçildiyse açılışta bir kez açılır
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [guestXp, setGuestXp] = useState(saved.guestXp ?? 0);
  const guestXpRef = useRef(guestXp);
  guestXpRef.current = guestXp;
  // Harcanan XP: xp "toplam kazanılan"dır ve düşmez; alışverişler spent'i artırır (bakiye = xp - spent)
  const [guestSpent, setGuestSpent] = useState(cleanSpent(saved.guestSpent));
  const guestSpentRef = useRef(guestSpent);
  guestSpentRef.current = guestSpent;

  useEffect(() => {
    clearOpenAuth();
  }, []);

  // Yeni sürüm yayınlanmışsa ve sayfadaki kod eskiyse küçük bir uyarı (yenileme kullanıcının tıklamasıyla; src/lib/swUpdate.js)
  const [updateReady, setUpdateReady] = useState(false);
  useEffect(() => watchSwUpdate(() => setUpdateReady(true)), []);

  // PWA Kurulum state'leri
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(standalone);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Odak etiketi, mini görev ve mola döngüsü
  // Kendi ders etiketlerin (yalnızca bu cihazda): kayıtlı seçili etiket silinmişse "Ders"e döner
  const [customTags, setCustomTags] = useState(() => cleanCustomTags(saved.customTags));
  const [customTagSeq, setCustomTagSeq] = useState(() => cleanTagSeq(saved.customTagSeq, cleanCustomTags(saved.customTags)));
  const [selectedTag, setSelectedTag] = useState(() => {
    const id = saved.selectedTag ?? 'study';
    return isCustomTagId(id) && !cleanCustomTags(saved.customTags).some((c) => c.id === id) ? 'study' : id;
  });
  const [tagDraft, setTagDraft] = useState(null);
  const [tagRemoveAsk, setTagRemoveAsk] = useState('');
  const allTags = useMemo(() => [...FOCUS_TAGS, ...customTags.map(toTagObject)], [customTags]);
  const tagIcons = useMemo(() => ({ ...TAG_ICONS, ...Object.fromEntries(customTags.map((c) => [c.id, Tag])) }), [customTags]);
  const [sessionTask, setSessionTask] = useState('');
  const [isBreak, setIsBreak] = useState(false);
  const [showBreakPrompt, setShowBreakPrompt] = useState(false);

  const [tagHistory, setTagHistory] = useState(saved.tagHistory ?? {});
  const [claimedQuests, setClaimedQuests] = useState(saved.claimedQuests ?? {});
  const [todaySessions, setTodaySessions] = useState(saved.todaySessions ?? {});

  // Alışkanlık döngüsü: seri koruma hakkı, hedefler, sınav geri sayımı (kayıtlı veri temizlenerek okunur)
  const [streakFreezes, setStreakFreezes] = useState(cleanFreezes(saved.streakFreezes));
  const [frozenDays, setFrozenDays] = useState(cleanFrozen(saved.frozenDays));
  const [freezeMilestone, setFreezeMilestone] = useState(cleanMilestone(saved.freezeMilestone));
  const [dailyGoal, setDailyGoal] = useState(cleanGoal(saved.dailyGoal, DAILY_GOAL_OPTIONS, DEFAULT_DAILY_GOAL));
  const [weeklyGoal, setWeeklyGoal] = useState(cleanGoal(saved.weeklyGoal, WEEKLY_GOAL_OPTIONS, DEFAULT_WEEKLY_GOAL));
  const [exam, setExam] = useState(cleanExam(saved.exam));
  const [examEditing, setExamEditing] = useState(false);
  const [examDraft, setExamDraft] = useState({ name: '', date: '', hours: '' });
  // Giriş durumu netleşmeden (bulut verisi gelmeden) seri koruma hakkı harcanmaz
  const [authResolved, setAuthResolved] = useState(false);
  const [pendingInvite, setPendingInvite] = useState(() => (typeof window === 'undefined' ? '' : readInviteFromSearch(window.location.search) || peekInvite()));
  // Arkadaşlar: liste giriş yapılınca buluttan yüklenir. Sıralama sekmesinde "Genel / Arkadaşlar" görünümü.
  const friends = useFriends(currentUser?.uid);
  const [rankView, setRankView] = useState('global');
  // Haftalık lig: 'this' (canlı) | 'last' (kesinleşmiş). leagueRaw: buluttan gelen satırlar; ekrandaki liste useMemo ile kendi satırınla birleşir.
  const [leagueWeek, setLeagueWeek] = useState('this');
  const [leagueRaw, setLeagueRaw] = useState([]);
  const [leagueStatus, setLeagueStatus] = useState('idle');
  const [pendingFriend, setPendingFriend] = useState(() => (typeof window === 'undefined' ? '' : readFriendFromSearch(window.location.search) || peekFriend()));
  const friendAskedRef = useRef(false);
  const frozenRef = useRef(frozenDays);
  frozenRef.current = frozenDays;
  const freezesRef = useRef(streakFreezes);
  freezesRef.current = streakFreezes;
  const milestoneRef = useRef(freezeMilestone);
  milestoneRef.current = freezeMilestone;

  // Ödül ve koleksiyon: başarımlar, unvan, seans sayaçları, en iyi seri
  const [unlocked, setUnlocked] = useState(() => cleanUnlocked(saved.unlockedAchievements));
  const [activeTitle, setActiveTitle] = useState(() => cleanTitle(saved.activeTitle, cleanUnlocked(saved.unlockedAchievements)));
  const [lifetime, setLifetime] = useState(() => cleanLifetime(saved.lifetime));
  const [bestStreak, setBestStreak] = useState(Math.max(0, Math.floor(Number(saved.bestStreak)) || 0));
  const [showAchievements, setShowAchievements] = useState(false);
  // Haftalık özet kartı: açık olan haftanın Pazartesi'si ('' = kapalı)
  const [recapWeek, setRecapWeek] = useState('');
  const [shareKind, setShareKind] = useState('');
  const [shareRec, setShareRec] = useState(loadShare);
  const unlockedRef = useRef(unlocked);
  unlockedRef.current = unlocked;

  // Oda state'leri (kalıcı üyelik + senkron sayaç)
  const [roomCode, setRoomCode] = useState(saved.roomCode ?? '');
  const [activeRoom, setActiveRoom] = useState(null);
  const [roomMembers, setRoomMembers] = useState([]);
  const [roomSyncEnabled, setRoomSyncEnabled] = useState(saved.roomSyncEnabled ?? true);
  const joinedAtRef = useRef(Date.now());
  const lastSyncedTimerKeyRef = useRef('');

  const [unlockedAuras, setUnlockedAuras] = useState(saved.unlockedAuras ?? ['deep_space']);
  const [equippedAura, setEquippedAura] = useState(saved.equippedAura ?? 'deep_space');
  const [trialAuras, setTrialAuras] = useState(saved.trialAuras ?? {});

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      let changed = false;
      const updatedTrials = { ...trialAuras };
      Object.keys(updatedTrials).forEach(id => {
        if (updatedTrials[id] < now) {
          delete updatedTrials[id];
          changed = true;
          if (equippedAura === id) setEquippedAura('deep_space');
        }
      });
      if (changed) setTrialAuras(updatedTrials);
    }, 1000);
    return () => clearInterval(interval);
  }, [trialAuras, equippedAura]);

  const [selectedTrialAura, setSelectedTrialAura] = useState(null);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [adProgress, setAdProgress] = useState(0);

  const [focusHistory, setFocusHistory] = useState(saved.focusHistory ?? {});
  const focusHistoryRef = useRef(focusHistory);
  focusHistoryRef.current = focusHistory;

  const [allUsers, setAllUsers] = useState([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setCurrentUser(null);
        setAuthResolved(true);
        return;
      }
      try {
        await waitForAuthGate(); // kayıt sırasında kullanıcı adı yazılana kadar bekler
        const pendingGuestXp = guestXpRef.current;
        const pendingGuestSpent = guestSpentRef.current;
        const profile = await loadOrCreateProfile(fbUser, {
          xp: pendingGuestXp,
          spent: pendingGuestSpent,
          focusHistory: focusHistoryRef.current,
          ownedAuras: unlockedAuras,
          activeAura: equippedAura
        });

        // Misafir XP'si ve harcaması hesaba eklenir (yeni profil zaten misafir değerleriyle açıldıysa eklenmez)
        let finalXp = profile.xp ?? 0;
        let finalSpent = cleanSpent(profile.spent);
        const xpMerge = pendingGuestXp > 0 && profile.xp !== pendingGuestXp;
        const spentMerge = pendingGuestSpent > 0 && profile.spent !== pendingGuestSpent;
        if (xpMerge) finalXp = (profile.xp ?? 0) + pendingGuestXp;
        if (spentMerge) finalSpent += pendingGuestSpent;
        if (xpMerge || spentMerge) await syncUserProgress(fbUser.uid, { xp: finalXp, spent: finalSpent });
        if (pendingGuestXp > 0) setGuestXp(0);
        if (pendingGuestSpent > 0) setGuestSpent(0);

        if (Array.isArray(profile.ownedAuras) && profile.ownedAuras.length > 0) {
          setUnlockedAuras(prev => Array.from(new Set([...prev, ...profile.ownedAuras])));
        }
        if (profile.activeAura && AURAS_DATA.some(a => a.id === profile.activeAura)) {
          setEquippedAura(profile.activeAura);
        }

        const cloudHistory = profile.focusHistory || {};
        const mergedHistory = { ...cloudHistory };
        Object.entries(focusHistoryRef.current).forEach(([k, v]) => {
          mergedHistory[k] = Math.max(mergedHistory[k] || 0, v);
        });
        setFocusHistory(mergedHistory);

        // Seri koruma, hedefler, sınav: bulutta varsa o, yoksa bu cihazdaki değer. Korunmuş günler birleştirilir.
        const today = dayKey();
        let mergedFrozen = { ...frozenRef.current, ...cleanFrozen(profile.frozenDays, today) };
        mergedFrozen = backfillLegacyStreak(mergedHistory, mergedFrozen, profile.streak || 0, profile.lastFocusDate || '', today);
        setFrozenDays(mergedFrozen);
        setStreakFreezes(profile.streakFreezes !== undefined ? cleanFreezes(profile.streakFreezes) : freezesRef.current);
        setFreezeMilestone(profile.freezeMilestone !== undefined ? cleanMilestone(profile.freezeMilestone) : milestoneRef.current);
        if (profile.dailyGoal !== undefined) setDailyGoal(cleanGoal(profile.dailyGoal, DAILY_GOAL_OPTIONS, DEFAULT_DAILY_GOAL));
        if (profile.weeklyGoal !== undefined) setWeeklyGoal(cleanGoal(profile.weeklyGoal, WEEKLY_GOAL_OPTIONS, DEFAULT_WEEKLY_GOAL));
        if (profile.exam !== undefined) setExam(cleanExam(profile.exam));
        const activeStreak = effectiveStreak(mergedHistory, mergedFrozen, today);

        // Başarımlar: bulut ∪ bu cihaz; sayaçlar büyüğü; unvan bulutta varsa o
        const mergedUnlocked = mergeUnlocked(profile.unlocked, unlockedRef.current);
        unlockedRef.current = mergedUnlocked;
        setUnlocked(mergedUnlocked);
        setLifetime((prev) => mergeLifetime(profile.lifetime, prev));
        setBestStreak((prev) => Math.max(prev, Math.max(0, Math.floor(Number(profile.bestStreak)) || 0)));
        if (profile.activeTitle !== undefined) setActiveTitle(cleanTitle(profile.activeTitle, mergedUnlocked));

        const uname = profile.displayName || fbUser.displayName || fbUser.email?.split('@')[0] || 'CORE User';
        setCurrentUser({
          uid: fbUser.uid,
          username: uname,
          avatarUrl: profile.avatarUrl || '',
          bio: profile.bio || '',
          streak: activeStreak,
          lastFocusDate: profile.lastFocusDate || '',
          xp: finalXp,
          spent: finalSpent
        });
      } catch (err) {
        console.error('Profil yüklenemedi:', err);
        showToast(TRANSLATIONS[langRef.current].profileLoadFailed);
      } finally {
        setAuthResolved(true);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = subscribeLeaderboard((list) => {
      setAllUsers(
        list.map((u) => ({
          uid: u.id,
          username: u.displayName || 'CORE User',
          avatarUrl: u.avatarUrl || '',
          bio: u.bio || '',
          streak: isStreakAlive(u.lastFocusDate, dayKey()) ? (u.streak ?? 0) : 0,
          xp: u.xp ?? 0,
          spent: u.spent ?? 0,
          title: cleanTitle(u.activeTitle)
        }))
      );
    }, 30);
    return () => unsub();
  }, []);

  // xp (toplam kazanılan) ve spent (harcanan) yalnızca artar; liderlik anlık görüntüsü gecikse de büyük olan günceldir.
  const selfRow = currentUser ? allUsers.find(u => u.uid === currentUser.uid) : null;
  const xp = currentUser ? Math.max(selfRow?.xp ?? 0, currentUser.xp ?? 0) : guestXp;
  const spent = currentUser ? Math.max(selfRow?.spent ?? 0, currentUser.spent ?? 0) : guestSpent;
  const wallet = walletBalance(xp, spent);

  const [savedSession] = useState(loadSession);
  const [timerMode, setTimerMode] = useState(savedSession ? savedSession.mode : 'down');
  const [timerState, setTimerState] = useState(savedSession ? 'running' : 'idle');
  const [targetMins, setTargetMins] = useState(savedSession ? savedSession.targetMins : 25);
  const [elapsedSeconds, setElapsedSeconds] = useState(
    savedSession ? Math.max(0, Math.floor((Date.now() - savedSession.startedAt) / 1000)) : 0
  );
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  const [activeSound, setActiveSound] = useState(null);
  const audioCtxRef = useRef(null);
  const soundNodeRef = useRef(null);
  const masterRef = useRef(null);
  const [volume, setVolume] = useState(1);
  const handleVolume = (v) => {
    setVolume(v);
    const ctx = audioCtxRef.current;
    if (masterRef.current && ctx) masterRef.current.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  };

  const [zenMode, setZenMode] = useState(false);
  const [toast, setToast] = useState(null);
  const [showLangMenu, setShowLangMenu] = useState(false);

  // Bağlantı durumu (çevrimdışıyken bilgi şeridi gösterilir)
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const orbContainerRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const arcRef = useRef(null);
  const glowRef = useRef(null);
  const handleRef = useRef(null);
  const timeRef = useRef(null);
  // Sürükleme durumu ref'te tutulur: olay işleyicileri state'in güncellenmesini beklemez, her harekette yeniden çizim gerekmez
  const dialRef = useRef({ on: false, pin: null, frac: 0, snapped: 0, cx: 0, cy: 0, r: 1, raf: 0, x: 0, y: 0, painted: false });

  const currentAura = AURAS_DATA.find(a => a.id === equippedAura) || AURAS_DATA[0];
  const auraName = (a) => auraLabelOf(a, lang);

  // Önceki zamanlayıcı iptal edilir: art arda gelen iki bildirimde ikincisi erken kapanmasın
  const toastTimerRef = useRef(null);
  const toastUntilRef = useRef(0);
  const laterToastsRef = useRef([]);
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimerRef.current);
    toastUntilRef.current = Date.now() + 3500;
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  };
  // Süren bildirim bitince gösterir (seans sonucu mesajı hemen ardından gelen başarım bildirimiyle silinmesin)
  const showToastAfter = (msg) => {
    const wait = toastUntilRef.current - Date.now();
    if (wait <= 0) return showToast(msg);
    laterToastsRef.current.push(setTimeout(() => showToast(msg), wait + 150));
  };
  useEffect(() => () => {
    clearTimeout(toastTimerRef.current);
    laterToastsRef.current.forEach(clearTimeout);
  }, []);

  // İlk ziyarette dil tarayıcıdan seçildiyse bir kez bilgi verilir (varsayılan Türkçe olduğu için Türkçede gösterilmez)
  useEffect(() => {
    if (autoLang && autoLang !== 'tr') showToast(TRANSLATIONS[autoLang].langAutoToast);
  }, []);

  // Hesap silindikten sonra yenilenen sayfada bir kez bilgi verilir
  useEffect(() => {
    if (consumeDeletedNotice()) showToast(t.accDeleteDone);
    // Yedekten geri yükleme sonrası yenilenen sayfada bir kez bilgi verilir
    const imported = consumeImportNotice();
    if (imported) showToast(fmt(t.backupDone, { days: imported.days, sessions: imported.sessions }));
  }, []);

  // Oturum/mola bitince tarayıcı bildirimi: yalnızca anahtar açık, izin verilmiş ve sekme arka plandaysa (ya da pencere odakta değilse)
  const notifyDone = (title, body, tag) => {
    if (!shouldNotify({
      enabled: notifyOn,
      permission: notifyPermission(),
      hidden: document.visibilityState === 'hidden',
      focused: typeof document.hasFocus === 'function' ? document.hasFocus() : true
    })) return;
    sendNotification({ title, body, tag });
  };

  // İzin yalnızca bu anahtara dokunulunca istenir
  const toggleNotify = async () => {
    if (notifyOn) {
      setNotifyOn(false);
      saveNotifyPref(false);
      return;
    }
    const p = await enableNotifications();
    setNotifyPerm(p);
    if (p === 'granted') {
      setNotifyOn(true);
      saveNotifyPref(true);
      showToast(t.notifyEnabledToast);
    } else {
      showToast(p === 'unsupported' ? t.notifyUnsupported : t.notifyDenied);
    }
  };

  // Arkadaş ekle / çıkar / davet bağlantısı paylaş
  const handleAddFriend = async (name) => {
    const res = await friends.addByName(name);
    showToast(friendResultText(t, res));
    return res.ok;
  };
  const handleRemoveFriend = async (uid) => {
    const ok = await friends.remove(uid);
    showToast(ok ? t.friendsRemoved : t.friendsLoadFailed);
  };
  const handleInviteFriend = async () => {
    if (!currentUser) return;
    const url = buildFriendUrl(window.location.origin, currentUser.uid);
    if (!url) return;
    const touch = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'CORE', text: t.friendsShareText, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (await copyText(url)) showToast(t.friendsInviteCopied);
    else showToast(url);
  };

  // Kendi ders etiketleri: ekle / sil. Adlar yerleşik etiket adlarıyla (her dilde) ve birbirleriyle çakışamaz.
  const submitTag = () => {
    const r = addCustomTag(customTags, customTagSeq, tagDraft, FOCUS_TAGS.flatMap((tg) => [tg.labelTr, tg.labelEn, tagLabelOf(tg, lang)]));
    if (!r.ok) {
      if (r.reason !== 'empty') showToast(r.reason === 'limit' ? fmt(t.tagLimit, { n: MAX_CUSTOM_TAGS }) : t.tagExists);
      return;
    }
    setCustomTags(r.tags);
    setCustomTagSeq(r.seq);
    setSelectedTag(r.id);
    setTagDraft(null);
  };
  const removeTag = (id) => {
    setCustomTags((prev) => removeCustomTag(prev, id));
    if (selectedTag === id) setSelectedTag('study');
    setTagRemoveAsk('');
    showToast(t.tagRemoved);
  };

  // Hatırlatıcılar: anahtar açılınca izin istenir (kullanıcı hareketi içinde). Bildirim yalnızca uygulamaya bakılmıyorken gider.
  const updateRemind = (next) => {
    setRemindPrefs(next);
    saveRemind(next);
  };
  const toggleRemind = async (key) => {
    const cur = remindPrefs[key];
    if (cur) {
      updateRemind({ ...remindPrefs, [key]: false });
      return;
    }
    const p = await enableNotifications();
    setNotifyPerm(p);
    if (p === 'granted') {
      updateRemind({ ...remindPrefs, [key]: true });
      showToast(t.notifyEnabledToast);
    } else {
      showToast(p === 'unsupported' ? t.notifyUnsupported : t.notifyDenied);
    }
  };
  const changeRemindTime = (v) => updateRemind({ ...remindPrefs, time: cleanTime(v, remindPrefs.time) });

  const togglePush = async () => {
    if (pushPref.on) {
      await disablePush(currentUser?.uid);
      pushSigRef.current = '';
      setPushPref({ on: false, sig: '' });
      savePushPref({ on: false, sig: '' });
      showToast(t.pushDisabled);
      return;
    }
    if (!currentUser) {
      showToast(t.pushNeedLogin);
      setShowAuthModal(true);
      return;
    }
    const perm = await enableNotifications();
    setNotifyPerm(perm);
    if (perm !== 'granted') {
      showToast(perm === 'unsupported' ? t.notifyUnsupported : t.notifyDenied);
      return;
    }
    try {
      if (!(await pushSupported())) throw new Error('unsupported');
      const r = await syncPush({ uid: currentUser.uid, prefs: remindPrefs, lang, prevSig: '', force: true });
      pushSigRef.current = r.sig;
      setPushPref({ on: true, sig: r.sig });
      savePushPref({ on: true, sig: r.sig });
      showToast(t.pushEnabled);
    } catch (err) {
      showToast(t.pushFailed);
    }
  };
  // Açıkken tercih, dil ya da saat dilimi değişince abonelik güncellenir (aynıysa yazılmaz)
  useEffect(() => {
    if (!PUSH_ON || !pushPref.on || notifyPerm !== 'granted' || !authResolved || !currentUser?.uid) return undefined;
    let alive = true;
    const id = setTimeout(() => {
      syncPush({ uid: currentUser.uid, prefs: remindPrefs, lang, prevSig: pushSigRef.current })
        .then((r) => {
          if (!alive || !r.ok || r.sig === pushSigRef.current) return;
          pushSigRef.current = r.sig;
          savePushPref({ on: true, sig: r.sig });
        })
        .catch(() => {});
    }, 1500);
    return () => {
      alive = false;
      clearTimeout(id);
    };
  }, [pushPref.on, notifyPerm, authResolved, currentUser?.uid, remindPrefs, lang]);

  // Oturum (ya da mola) çalışırken ekranı açık tut: telefon ekranı kapanırsa tarayıcı sayfayı ve sesi durdurur
  useEffect(() => {
    if (!wakeRef.current) wakeRef.current = createWakeLock();
    wakeRef.current.set(timerState === 'running' && awakeOn);
  }, [timerState, awakeOn]);
  useEffect(() => () => {
    if (wakeRef.current) wakeRef.current.dispose();
  }, []);
  const toggleAwake = () => {
    const next = !awakeOn;
    setAwakeOn(next);
    saveAwakePref(next);
  };

  // Haftalık & Günlük istatistik hesapları (Oda senkronu için üstte hesaplanır)
  // "Şu an odakta" sayacı: oturum sürerken anonim kayıt yazılır (tercih kapalıysa yazılmaz); sayı yalnızca giriş yapmışlara, Odak ekranında gösterilir
  const [presenceOn, setPresenceOn] = useState(loadPresencePref);
  usePresenceWrite({ running: timerState === 'running' && !isBreak, on: presenceOn, signedIn: Boolean(currentUser) });
  const presenceCount = usePresenceCount({ active: activeTab === 'focus' && !zenMode, signedIn: Boolean(currentUser) });
  const togglePresence = () => {
    const next = !presenceOn;
    setPresenceOn(next);
    savePresencePref(next);
  };

  // Sayfa gece boyunca açık kalırsa gün değişince yeniden çizilir (haftalık özet, günlük hedefler Pazartesi/yeni günde güncellensin)
  const [, setDayStamp] = useState(() => dayKey());
  useEffect(() => {
    const chk = () => setDayStamp((prev) => {
      const n = dayKey();
      return n === prev ? prev : n;
    });
    const id = setInterval(chk, 30000);
    document.addEventListener('visibilitychange', chk);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', chk);
    };
  }, []);
  const todayKey = dayKey(); // dayStamp yalnızca gün değişince yeniden çizim tetikler
  const todayMins = focusHistory[todayKey] || 0;
  const totalAllMins = Object.values(focusHistory).reduce((a, b) => a + b, 0);

  // Seri odak geçmişinden hesaplanır (misafirde de çalışır, hareketsizlikte kendiliğinden sıfırlanır)
  const streakNow = effectiveStreak(focusHistory, frozenDays, todayKey);
  const weekMinsNow = weekMins(focusHistory, todayKey);

  // Her 30 sn ve sekme durumu değişince denetler; güncel değerler ref'ten okunur (aralık yeniden kurulmaz)
  const remindRef = useRef({});
  remindRef.current = {
    prefs: remindPrefs,
    todayMins,
    streak: streakNow,
    todayKey,
    weekKey: weekStartKey(todayKey),
    weekMinsNow,
    weekDaysNow: weekActiveDays(focusHistory, todayKey),
    lang
  };
  useEffect(() => {
    if (!anyReminder(remindPrefs) || notifyPerm !== 'granted') return undefined;
    const check = () => {
      const r = remindRef.current;
      const now = new Date();
      const kind = dueReminder({ now, prefs: r.prefs, sent: loadSent(), todayMins: r.todayMins, streak: r.streak, todayKey: dayKey(now), weekKey: weekStartKey(dayKey(now)), weekMinsNow: r.weekMinsNow });
      if (!kind) return;
      // Kullanıcı uygulamaya bakıyorsa göndermeyiz ve kaydetmeyiz: sekme arka plana geçince tekrar denenir
      if (!shouldNotify({ enabled: true, permission: notifyPermission(), hidden: document.visibilityState === 'hidden', focused: typeof document.hasFocus === 'function' ? document.hasFocus() : true })) return;
      const tt = TRANSLATIONS[r.lang];
      const msg =
        kind === 'streak' ? { title: tt.remindStreakTitle, body: fmt(tt.remindStreakBody, { n: r.streak }) }
        : kind === 'daily' ? { title: tt.remindDailyTitle, body: tt.remindDailyBody }
        : { title: tt.remindWeeklyTitle, body: fmt(tt.remindWeeklyBody, { hours: hoursText(Math.round((r.weekMinsNow / 60) * 10) / 10, r.lang), days: r.weekDaysNow }) };
      saveSent(markSent(loadSent(), kind, { todayKey: dayKey(now), weekKey: weekStartKey(dayKey(now)) }));
      sendNotification({ ...msg, tag: `core-remind-${kind}` });
    };
    const id = setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('blur', check);
    check();
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('blur', check);
    };
  }, [remindPrefs, notifyPerm]);
  const weeklyGoalKey = `${weekStartKey(todayKey)}_goal`;

  // Kaçırılan gün(ler) seriyi koparacaksa ve hakkın varsa otomatik korur. Bulut verisi gelmeden çalışmaz.
  useEffect(() => {
    if (!authResolved) return;
    const res = settleStreak({ history: focusHistory, frozen: frozenDays, freezes: streakFreezes, today: todayKey });
    if (res.used > 0) {
      setFrozenDays(res.frozen);
      setStreakFreezes(res.freezes);
      showToast(t.freezeUsed);
    }
  }, [authResolved, focusHistory, todayKey]);

  // Haftalık özet: geçen haftanın kartı, yeni haftanın (Pazartesi'den itibaren) ilk açılışında bir kez kendiliğinden hazırlanır.
  // Bulut verisi gelmeden (authResolved) ve sen bir şey yaparken (sayaç, açık pencere) açılmaz; boş haftalar için gösterilmez.
  const recapBusy = timerState !== 'idle' || isBreak || showBreakPrompt || showQuitConfirm || showAuthModal || showProfileModal || showAchievements || Boolean(recapWeek) || Boolean(shareKind);
  useEffect(() => {
    if (!authResolved || recapBusy) return;
    let seen = '';
    try {
      seen = cleanSeen(JSON.parse(localStorage.getItem(RECAP_KEY) || '{}').seen);
    } catch (e) {}
    const due = recapDue({ history: focusHistory, today: todayKey, seen });
    if (!due) return;
    try {
      localStorage.setItem(RECAP_KEY, JSON.stringify({ seen: due }));
    } catch (e) {}
    setRecapWeek(due);
  }, [authResolved, recapBusy, todayKey, focusHistory]);
  const recapModel = useMemo(() => {
    if (!recapWeek) return null;
    const recap = buildRecap({ history: focusHistory, sessions: todaySessions, frozen: frozenDays, today: todayKey, weekStart: recapWeek, weeklyGoal, dailyGoal, items: collectionItems });
    const tagLabel = (id) => {
      const tg = allTags.find((x) => x.id === id);
      return tg ? tagLabelOf(tg, lang) : '';
    };
    return cardModel(recap, TRANSLATIONS[lang], lang, { tagLabel });
  }, [recapWeek, focusHistory, todaySessions, frozenDays, todayKey, weeklyGoal, dailyGoal, collectionItems, allTags, lang]);
  const examPlanNow = useMemo(() => examPlan({ exam, history: focusHistory, today: todayKey }), [exam, focusHistory, todayKey]);
  const recapMinsOf = (weekStart) => buildRecap({ history: focusHistory, today: todayKey, weekStart }).totalMins;

  // Giriş yapmış kullanıcının seri/hedef/sınav alanları buluta yazılır (users/{uid} belgesine ek alanlar)
  useEffect(() => {
    if (!authResolved || !currentUser?.uid) return;
    const last = lastActiveDay(focusHistory, frozenDays, todayKey);
    syncUserProgress(currentUser.uid, {
      streak: streakNow,
      ...(last ? { lastFocusDate: last } : {}),
      streakFreezes,
      frozenDays,
      freezeMilestone,
      dailyGoal,
      weeklyGoal,
      exam: exam || null,
      unlocked,
      activeTitle: activeTitle || '',
      bestStreak,
      lifetime
    }).catch(console.error);
  }, [authResolved, currentUser?.uid, streakNow, streakFreezes, frozenDays, freezeMilestone, dailyGoal, weeklyGoal, exam, unlocked, activeTitle, bestStreak, lifetime]);

  // --- Haftalık lig (lib/weeklyLeague.js) -------------------------------------------------------------------------
  // weekScore = haftaNo × 100000 + o haftaki dakika; her Pazartesi yeni bir aralığa geçer, böylece sıralama kendiliğinden sıfırlanır.
  const weekNow = useMemo(() => weekScoresOf({ history: focusHistory, today: todayKey }), [focusHistory, todayKey]);
  useEffect(() => {
    if (!authResolved || !currentUser?.uid) return;
    syncUserProgress(currentUser.uid, { weekScore: weekNow.weekScore, lastWeekScore: weekNow.lastWeekScore }).catch(console.error);
  }, [authResolved, currentUser?.uid, weekNow.weekScore, weekNow.lastWeekScore]);

  // Lig sekmesi açıkken: bu hafta canlı dinlenir, geçen hafta bir kez okunur
  useEffect(() => {
    if (activeTab !== 'rank' || rankView !== 'weekly') return undefined;
    let cancelled = false;
    setLeagueStatus('loading');
    if (leagueWeek === 'this') {
      const unsub = subscribeWeeklyLeague(weekNow.idx, (rows) => {
        if (cancelled) return;
        if (!rows) { setLeagueStatus('error'); return; }
        setLeagueRaw(rows);
        setLeagueStatus('ready');
      }, LEAGUE_TOP);
      return () => { cancelled = true; unsub(); };
    }
    fetchLastWeekLeague(weekNow.prevIdx, LEAGUE_TOP)
      .then((rows) => { if (!cancelled) { setLeagueRaw(rows); setLeagueStatus('ready'); } })
      .catch((err) => { console.warn('Geçen haftanın ligi okunamadı:', err); if (!cancelled) setLeagueStatus('error'); });
    return () => { cancelled = true; };
  }, [activeTab, rankView, leagueWeek, weekNow.idx]);

  // Geçen haftanın sonucu (her hafta bir kez): bulut verisi geldikten sonra, hâlâ hesaplanmamışsa. Ödül, sayaçlar → başarımlar üzerinden verilir.
  // Okuma başarısız olursa hiçbir şey yazılmaz; bir sonraki açılışta yeniden denenir.
  useEffect(() => {
    if (!authResolved || !currentUser?.uid || weekNow.prevIdx < 1 || lifetime.wk >= weekNow.prevIdx) return undefined;
    let cancelled = false;
    const uid = currentUser.uid;
    const prevIdx = weekNow.prevIdx;
    const myMins = weekNow.lastMins;
    fetchLastWeekLeague(prevIdx, LEAGUE_TOP)
      .then((rows) => {
        if (cancelled) return;
        const result = settleWeek({ rows, uid, myMins });
        setLifetime((prev) => applySettlement(prev, result, prevIdx));
      })
      .catch((err) => console.warn('Haftalık lig sonucu hesaplanamadı:', err));
    return () => { cancelled = true; };
  }, [authResolved, currentUser?.uid, weekNow.prevIdx, lifetime.wk]);

  const leagueRows = useMemo(() => {
    const self = currentUser ? { uid: currentUser.uid, username: currentUser.username, avatarUrl: currentUser.avatarUrl || '', mins: leagueWeek === 'this' ? weekNow.mins : weekNow.lastMins } : null;
    return withSelf(leagueRaw, self, LEAGUE_TOP).map((r) => (currentUser && r.uid === currentUser.uid ? { ...r, title: cleanTitle(activeTitle) } : r));
  }, [leagueRaw, currentUser?.uid, currentUser?.username, currentUser?.avatarUrl, leagueWeek, weekNow.mins, weekNow.lastMins, activeTitle]);

  // --- Başarımlar -----------------------------------------------------------------------------
  const sessionsTotal = Object.values(todaySessions).reduce((a, b) => a + (Number(b) || 0), 0);
  const achStats = buildStats({
    focusHistory,
    sessionsTotal,
    lifetime,
    bestStreak,
    streak: streakNow,
    xp,
    ownedAuras: unlockedAuras,
    claimedQuests,
    exam,
    tagHistory,
    tagIds: FOCUS_TAGS.map((x) => x.id)
  });
  const achKey = JSON.stringify(achStats);

  useEffect(() => {
    setBestStreak((b) => (streakNow > b ? streakNow : b));
  }, [streakNow]);

  // Koşulu sağlayan başarımlar açılır ve XP ödülü verilir. Bulut verisi gelmeden çalışmaz (çifte ödül olmasın).
  useEffect(() => {
    if (!authResolved) return;
    const fresh = newlyUnlocked(achStats, unlockedRef.current);
    if (!fresh.length) return;
    const next = { ...unlockedRef.current };
    fresh.forEach((a) => { next[a.id] = todayKey; });
    unlockedRef.current = next;
    setUnlocked(next);
    const reward = fresh.reduce((sum, a) => sum + a.reward, 0);
    updateGlobalXp(reward);
    const newAuras = fresh.filter((a) => a.aura).map((a) => AURAS_DATA.find((x) => x.id === a.aura)).filter(Boolean);
    let msg = fresh.length === 1
      ? fmt(t.achToast, { name: achName(fresh[0], lang), xp: reward })
      : fmt(t.achToastMany, { n: fresh.length, xp: reward });
    if (newAuras.length) msg += '  ·  ' + fmt(t.achToastAura, { aura: newAuras.map(auraName).join(', ') });
    showToastAfter(msg);
  }, [authResolved, achKey]);

  // Açılmış başarımların aura'ları bu cihazda da kullanılabilir olur (bulut verisi başka cihazdan gelmiş olabilir)
  useEffect(() => {
    const grants = aurasFor(unlocked).filter((id) => !unlockedAuras.includes(id));
    if (grants.length) setUnlockedAuras((prev) => Array.from(new Set([...prev, ...grants])));
  }, [unlocked]);

  const chooseTitle = (id) => setActiveTitle(cleanTitle(id, unlockedRef.current));

  const getLast7DaysStats = () => {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = dayKey(d);
      const dayName = formatDate(d, lang, { weekday: 'short' });
      result.push({
        day: dayName,
        mins: focusHistory[dateStr] || 0,
        frozen: Boolean(frozenDays[dateStr]),
        isToday: i === 0
      });
    }
    return result;
  };

  const weeklyStats = getLast7DaysStats();
  const totalWeeklyMins = weeklyStats.reduce((acc, curr) => acc + curr.mins, 0);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang,
          unlockedAuras,
          equippedAura,
          trialAuras,
          focusHistory,
          guestXp,
          guestSpent,
          selectedTag,
          customTags,
          customTagSeq,
          tagHistory,
          claimedQuests,
          todaySessions,
          streakFreezes,
          frozenDays,
          freezeMilestone,
          dailyGoal,
          weeklyGoal,
          exam,
          unlockedAchievements: unlocked,
          activeTitle,
          lifetime,
          bestStreak,
          roomCode,
          roomSyncEnabled
        })
      );
    } catch (err) {}
  }, [lang, unlockedAuras, equippedAura, trialAuras, focusHistory, guestXp, guestSpent, selectedTag, customTags, customTagSeq, tagHistory, claimedQuests, todaySessions, streakFreezes, frozenDays, freezeMilestone, dailyGoal, weeklyGoal, exam, unlocked, activeTitle, lifetime, bestStreak, roomCode, roomSyncEnabled]);

  // URL davet linki (?room=KOD): kod geçerliyse adresten silinir ve saklanır; giriş yapılmışsa odaya katılınır, yapılmamışsa giriş
  // penceresi açılır ve giriş bitince katılınır (kod giriş sırasında kaybolmaz). Süre aşımı: 30 dk.
  const inviteAskedRef = useRef(false);
  useEffect(() => {
    const fromUrl = readInviteFromSearch(window.location.search);
    if (fromUrl) {
      stashInvite(fromUrl);
      setPendingInvite(fromUrl);
    }
    if (new URLSearchParams(window.location.search).has('room')) {
      try {
        window.history.replaceState({}, '', window.location.pathname + stripInviteFromUrl(window.location.search, window.location.hash));
      } catch (err) {}
    }
  }, []);
  useEffect(() => {
    if (!pendingInvite || !authResolved) return;
    if (!currentUser) {
      if (!inviteAskedRef.current) {
        inviteAskedRef.current = true;
        setShowAuthModal(true);
        showToast(fmt(TRANSLATIONS[langRef.current].inviteNeedLogin, { code: pendingInvite }));
      }
      return;
    }
    const code = pendingInvite;
    clearInvite();
    setPendingInvite('');
    if (code === roomCode) {
      setActiveTab('rooms');
      return;
    }
    handleJoinRoom(code)
      .then(() => setActiveTab('rooms'))
      .catch((err) => showToast(roomErrorMessage(err, langRef.current)));
  }, [pendingInvite, authResolved, currentUser?.uid]);

  // Arkadaş davet linki (?friend=UID): oda davetiyle aynı akış. Liste buluttan yüklenmeden eklenmez (yoksa mevcut liste ezilirdi).
  useEffect(() => {
    const fromUrl = readFriendFromSearch(window.location.search);
    if (fromUrl) {
      stashFriend(fromUrl);
      setPendingFriend(fromUrl);
    }
    if (new URLSearchParams(window.location.search).has('friend')) {
      try {
        window.history.replaceState({}, '', window.location.pathname + stripFriendFromUrl(window.location.search, window.location.hash));
      } catch (err) {}
    }
  }, []);
  useEffect(() => {
    if (!pendingFriend || !authResolved) return;
    if (!currentUser) {
      if (!friendAskedRef.current) {
        friendAskedRef.current = true;
        setShowAuthModal(true);
        showToast(TRANSLATIONS[langRef.current].friendsInviteNeedLogin);
      }
      return;
    }
    if (friends.status === 'error') {
      clearFriend();
      setPendingFriend('');
      showToast(TRANSLATIONS[langRef.current].friendsLoadFailed);
      return;
    }
    if (friends.status !== 'ready') return;
    const uid = pendingFriend;
    clearFriend();
    setPendingFriend('');
    friends.addUid(uid).then((res) => {
      showToast(friendResultText(TRANSLATIONS[langRef.current], res));
      setActiveTab('rank');
      setRankView('friends');
    });
  }, [pendingFriend, authResolved, currentUser?.uid, friends.status]);

  // Arkadaşlar görünümü açılınca haftalık süreler tazelenir
  useEffect(() => {
    if (activeTab === 'rank' && rankView === 'friends' && currentUser?.uid) friends.refresh();
  }, [activeTab, rankView, currentUser?.uid]);

  // Oda meta + üye aboneliği
  useEffect(() => {
    if (!roomCode) {
      setActiveRoom(null);
      setRoomMembers([]);
      return;
    }

    // Resmî odalar (YKS Sayısal vb.): üst veri koddan gelir, botlar istemcide hesaplanır, gerçek üyeler Firestore'dan
    if (isOfficialCode(roomCode)) {
      setActiveRoom(getOfficialRoom(roomCode));
      let real = [];
      const emit = () => setRoomMembers(mergeOfficialMembers(roomCode, real, Date.now(), langRef.current));
      const unsubReal = subscribeOfficialMembers(roomCode, (members) => {
        real = members;
        emit();
      });
      emit();
      const id = setInterval(emit, 20000);
      return () => {
        unsubReal();
        clearInterval(id);
      };
    }

    const unsubMeta = subscribeRoomMeta(roomCode, (meta) => {
      if (!meta) {
        setRoomCode('');
        setActiveRoom(null);
        setRoomMembers([]);
        return;
      }
      setActiveRoom(meta);

      // Kurucu tarafından veya kural gereği çıkarılma kontrolü
      if (currentUser && meta.kicked?.[currentUser.uid]) {
        const kickInfo = meta.kicked[currentUser.uid];
        if (kickInfo.at > joinedAtRef.current) {
          setRoomCode('');
          setActiveRoom(null);
          setRoomMembers([]);
          showToast(
            kickInfo.reason === 'threshold'
              ? (tx(lang, 'Oda çalışma sınırının altında kaldığın için odadan çıkarıldın.', 'Removed for falling below the room study limit.', 'Du wurdest entfernt, weil du unter dem Lernlimit des Raums lagst.', 'Ji ber ku te di bin sînorê xebatê yê odeyê de ma, tu ji odeyê hatî derxistin.', '你的学习时长低于房间要求，已被移出房间。', 'Вы удалены из комнаты: ваше время занятий ниже лимита комнаты.'))
              : (tx(lang, 'Oda kurucusu tarafından çıkarıldın.', 'You were removed by the host.', 'Du wurdest vom Host entfernt.', 'Tu ji aliyê damezrênerê odeyê ve hatî derxistin.', '你已被房主移出房间。', 'Организатор удалил вас из комнаты.'))
          );
        }
      }
    });

    const unsubMembers = subscribeRoomMembers(roomCode, setRoomMembers);
    return () => {
      unsubMeta();
      unsubMembers();
    };
  }, [roomCode, currentUser?.uid]);

  // Üye durumunu ve güncel çalışma dakikalarını odaya yaz
  useEffect(() => {
    if (!roomCode || !currentUser) return;
    const status = timerState === 'running' ? (isBreak ? 'break' : 'running') : 'idle';
    updateMemberPresence(roomCode, currentUser.uid, {
      username: currentUser.username,
      avatarUrl: currentUser.avatarUrl || '',
      status,
      tag: roomTagOf(selectedTag),
      task: sessionTask.trim(),
      todayMins,
      weeklyMins: totalWeeklyMins
    });
  }, [roomCode, currentUser?.uid, currentUser?.username, currentUser?.avatarUrl, timerState, isBreak, selectedTag, sessionTask, todayMins, totalWeeklyMins]);

  // Periyodik canlılık sinyali (2 dk)
  useEffect(() => {
    if (!roomCode || !currentUser) return;
    const id = setInterval(() => {
      updateMemberPresence(roomCode, currentUser.uid, {
        todayMins,
        weeklyMins: totalWeeklyMins
      });
    }, 120000);
    return () => clearInterval(id);
  }, [roomCode, currentUser?.uid, todayMins, totalWeeklyMins]);

  const handleCreateRoom = async (config) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const status = timerState === 'running' ? (isBreak ? 'break' : 'running') : 'idle';
    const code = await createRoom(currentUser, config, {
      status,
      tag: roomTagOf(selectedTag),
      task: sessionTask.trim(),
      todayMins,
      weeklyMins: totalWeeklyMins
    });
    joinedAtRef.current = Date.now();
    setRoomCode(code);
    showToast(tx(lang, `Oda kuruldu (#${code})`, `Room created (#${code})`, `Raum erstellt (#${code})`, `Ode hate çêkirin (#${code})`, `房间已创建（#${code}）`, `Комната создана (#${code})`));
  };

  const handleJoinRoom = async (code) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    const status = timerState === 'running' ? (isBreak ? 'break' : 'running') : 'idle';
    const joinedCode = await joinRoomByCode(code, currentUser, {
      status,
      tag: roomTagOf(selectedTag),
      task: sessionTask.trim(),
      todayMins,
      weeklyMins: totalWeeklyMins
    });
    joinedAtRef.current = Date.now();
    setRoomCode(joinedCode);
    showToast(tx(lang, `Odaya katıldın (#${joinedCode})`, `Joined room (#${joinedCode})`, `Raum beigetreten (#${joinedCode})`, `Tu tevlî odeyê bûyî (#${joinedCode})`, `已加入房间（#${joinedCode}）`, `Вы вошли в комнату (#${joinedCode})`));
  };

  const handleLeaveRoom = async (skipFirestore = false) => {
    if (!skipFirestore && roomCode && currentUser) {
      await leaveRoom(roomCode, currentUser.uid, roomMembers.length);
    }
    setRoomCode('');
    setActiveRoom(null);
    setRoomMembers([]);
  };

  // Kazanılan XP (toplam): hiç düşmez. Harcama için spendXp kullanılır.
  const updateGlobalXp = (amount) => {
    if (!(amount > 0)) return;
    if (!currentUser) {
      setGuestXp(prev => prev + amount);
      return;
    }
    const nextXp = xp + amount;
    setCurrentUser(prev => (prev ? { ...prev, xp: nextXp } : prev));
    syncUserProgress(currentUser.uid, { xp: nextXp }).catch(console.error);
  };

  // Harcama (aura, seri koruma): xp düşmez, spent artar; seviye ve lig etkilenmez.
  const spendXp = (amount) => {
    if (!(amount > 0)) return;
    if (!currentUser) {
      setGuestSpent(prev => prev + amount);
      return;
    }
    const nextSpent = spent + amount;
    setCurrentUser(prev => (prev ? { ...prev, spent: nextSpent } : prev));
    syncUserProgress(currentUser.uid, { spent: nextSpent }).catch(console.error);
  };

  // Seans süresini kaydeder. Kutlama/bildirim mesajlarını döndürür; handleComplete hepsini tek toast'ta birleştirir.
  const recordFocusTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    if (mins <= 0) return [];
    const todayStr = dayKey();
    const msgs = [];

    setTagHistory(prev => ({
      ...prev,
      [selectedTag]: (prev[selectedTag] || 0) + mins
    }));

    setTodaySessions(prev => ({
      ...prev,
      [todayStr]: (prev[todayStr] || 0) + 1
    }));
    setLifetime(prev => recordSession(prev, mins, new Date().getHours()));

    // Yan etkiler (Firestore yazımı, setCurrentUser) state güncelleyicisinin DIŞINDA yapılır:
    // React StrictMode güncelleyiciyi iki kez çalıştırdığı için yazım ikilenebiliyordu.
    const prev = focusHistoryRef.current;
    const updated = {
      ...prev,
      [todayStr]: (prev[todayStr] || 0) + mins
    };
    focusHistoryRef.current = updated;
    setFocusHistory(updated);

    // Hedef eşiği bu seansla aşıldıysa haber ver
    if ((prev[todayStr] || 0) < dailyGoal && updated[todayStr] >= dailyGoal) msgs.push(t.dailyGoalDone);
    if (weekMins(prev, todayStr) < weeklyGoal && weekMins(updated, todayStr) >= weeklyGoal) msgs.push(t.weeklyGoalDone);

    // Seri: önce kaçırılan günler (varsa ve hak yetiyorsa) korunur, sonra bugünkü odakla seri hesaplanır,
    // 7'nin katına ulaşılınca yeni hak kazanılır.
    const settled = settleStreak({ history: prev, frozen: frozenRef.current, freezes: freezesRef.current, today: todayStr });
    if (settled.used > 0) {
      msgs.push(t.freezeUsed);
      frozenRef.current = settled.frozen;
      setFrozenDays(settled.frozen);
    }
    const nextStreak = effectiveStreak(updated, settled.frozen, todayStr);
    const award = awardFreeze(nextStreak, milestoneRef.current, settled.freezes);
    if (award.awarded) msgs.push(t.freezeEarned);
    if (award.freezes !== freezesRef.current) setStreakFreezes(award.freezes);
    if (award.milestone !== milestoneRef.current) setFreezeMilestone(award.milestone);
    freezesRef.current = award.freezes;
    milestoneRef.current = award.milestone;

    if (currentUser) {
      setCurrentUser(u => (u ? { ...u, streak: nextStreak, lastFocusDate: todayStr } : u));
      syncUserProgress(currentUser.uid, {
        focusHistory: updated,
        streak: nextStreak,
        lastFocusDate: todayStr
      }).catch(console.error);
    }
    return msgs;
  };

  const stopAudio = () => {
    const node = soundNodeRef.current;
    const ctx = audioCtxRef.current;
    const master = masterRef.current;
    soundNodeRef.current = null;
    audioCtxRef.current = null;
    masterRef.current = null;
    const route = mediaRouteRef.current;
    mediaRouteRef.current = null;
    if (route) {
      // Kısa kısılma bittikten sonra <audio> öğesini kaldır
      setTimeout(() => route.stop(), 300);
    }
    clearMediaSession();
    setAudioSessionType('auto');
    if (!ctx || ctx.state === 'closed') return;
    try {
      if (master) {
        const t0 = ctx.currentTime;
        master.gain.cancelScheduledValues(t0);
        master.gain.setValueAtTime(master.gain.value, t0);
        master.gain.linearRampToValueAtTime(0, t0 + 0.25);
      }
    } catch (e) {}
    setTimeout(() => {
      try {
        if (node) {
          node.stop();
          node.disconnect();
        }
      } catch (e) {}
      try { ctx.close(); } catch (e) {}
    }, 300);
  };

  const playSound = (type) => {
    if (activeSound === type) {
      stopAudio();
      setActiveSound(null);
      return;
    }
    stopAudio();
    setActiveSound(type);

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    if (ctx.resume) ctx.resume();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.4);
    masterRef.current = master;
    // Arka planda / kilit ekranında da çalsın: ses gizli bir <audio> öğesinden verilir (desteklenmezse doğrudan hoparlör)
    setAudioSessionType('playback');
    mediaRouteRef.current = routeToMediaElement(ctx, master);
    const soundTitles = { alpha: t.soundAlphaTitle, rain: t.soundRainTitle, cosmic: t.soundCosmicTitle };
    setMediaSession({
      title: soundTitles[type] || 'CORE',
      onStop: () => {
        stopAudio();
        setActiveSound(null);
      }
    });

    if (type === 'alpha') {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.03;
        b6 = white * 0.115926;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 350;
      whiteNoise.connect(filter);
      filter.connect(master);
      whiteNoise.start();
      soundNodeRef.current = whiteNoise;
    } else if (type === 'rain') {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.08;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1000;
      filter.Q.value = 1.0;
      noise.connect(filter);
      filter.connect(master);
      noise.start();
      soundNodeRef.current = noise;
    } else if (type === 'cosmic') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.value = 108;
      osc2.frequency.value = 112;
      gain.gain.value = 0.05;
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(master);
      osc1.start();
      osc2.start();
      soundNodeRef.current = {
        stop: () => { osc1.stop(); osc2.stop(); },
        disconnect: () => { osc1.disconnect(); osc2.disconnect(); gain.disconnect(); }
      };
    }
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  // Tarayıcılar sesi kullanıcı dokunuşu olmadan başlatmaz: ilk dokunuşta/tuşta bitiş zili için hazırlık yapılır
  useEffect(() => {
    const unlock = () => primeAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Escape: açık olan en üstteki pencereyi / menüyü kapatır
  useEffect(() => {
    const onEsc = (e) => {
      if (e.key !== 'Escape') return;
      if (showLangMenu) setShowLangMenu(false);
      else if (showQuitConfirm) setShowQuitConfirm(false);
      else if (selectedTrialAura && !isWatchingAd) setSelectedTrialAura(null);
      else if (showBreakPrompt) setShowBreakPrompt(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [showLangMenu, showQuitConfirm, selectedTrialAura, isWatchingAd, showBreakPrompt]);

  const xpPerSecond = 50 / 3600;
  const isEligibleForXp = !isBreak && elapsedSeconds >= 25 * 60;
  // Grup XP bonusu yalnızca iki ya da daha fazla GERÇEK kişi aynı odadayken geçerlidir (botlar sayılmaz)
  const hasGroupBonus = Boolean(roomCode && roomMembers.filter((m) => !m.isBot).length >= 2);
  const currentEarnedXp = isEligibleForXp
    ? Math.floor(elapsedSeconds * xpPerSecond * (hasGroupBonus ? 1.15 : 1))
    : 0;

  const startTimeRef = useRef(0);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedSeconds;

  useEffect(() => {
    if (timerState !== 'running') return;
    startTimeRef.current = Date.now() - elapsedRef.current * 1000;
    const tick = () => {
      const secs = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedSeconds(prev => (prev === secs ? prev : secs));
    };
    const interval = setInterval(tick, 250);

    // Sekme arka plandayken tarayıcı setInterval'ı yavaşlatır (dakikada bire kadar). Süre zaten zaman
    // damgasından hesaplandığı için sapma olmaz; ama bitişin fark edilmesi gecikirdi. İki önlem:
    // 1) sekme tekrar görünür olunca hemen güncelle, 2) geri sayımda bitiş anına tek seferlik zamanlayıcı kur.
    const onVisible = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', onVisible);
    let endTimer;
    if (timerMode === 'down' && targetMins > 0) {
      const remainingMs = targetMins * 60 * 1000 - (Date.now() - startTimeRef.current);
      if (remainingMs > 0) endTimer = setTimeout(tick, remainingMs + 30);
    }
    return () => {
      clearInterval(interval);
      clearTimeout(endTimer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [timerState]);

  // Host Kontrollü Ortak Sayaç Senkronizasyonu (Üyeler için)
  const isRoomHost = Boolean(currentUser && activeRoom && activeRoom.hostUid === currentUser.uid);

  useEffect(() => {
    if (!roomSyncEnabled || !activeRoom?.timer) return;
    const rt = activeRoom.timer;
    const sig = `${rt.status}_${rt.phase}_${rt.durationMins}_${rt.startedAt || 0}`;
    if (sig === lastSyncedTimerKeyRef.current) return;
    lastSyncedTimerKeyRef.current = sig;

    if (rt.status === 'running' && rt.startedAt) {
      const elapsed = Math.max(0, Math.floor((Date.now() - rt.startedAt) / 1000));
      const total = (rt.durationMins || 25) * 60;
      if (elapsed >= total) return;

      setShowBreakPrompt(false);
      setTimerMode('down');
      setTargetMins(rt.durationMins || 25);
      setIsBreak(rt.phase === 'break');
      elapsedRef.current = elapsed;
      setElapsedSeconds(elapsed);
      startTimeRef.current = rt.startedAt;
      setTimerState('running');

      if (!isRoomHost) {
        showToast(
          rt.phase === 'break'
            ? (tx(lang, `Ortak ${rt.durationMins} dk mola başladı!`, `Group ${rt.durationMins}m break started!`, `Gruppenpause von ${rt.durationMins} Min. gestartet!`, `Navbera hevpar a ${rt.durationMins} xulekan dest pê kir!`, `全员 ${rt.durationMins} 分钟休息开始了！`, `Общий перерыв ${rt.durationMins} мин начался!`))
            : (tx(lang, `Ortak ${rt.durationMins} dk odak başladı!`, `Group ${rt.durationMins}m focus started!`, `Gruppenfokus von ${rt.durationMins} Min. gestartet!`, `Fokûsa hevpar a ${rt.durationMins} xulekan dest pê kir!`, `全员 ${rt.durationMins} 分钟专注开始了！`, `Общий фокус ${rt.durationMins} мин начался!`))
        );
      }
    } else if (rt.status === 'idle' && !isRoomHost && timerState === 'running') {
      handleReset();
      setIsBreak(false);
    }
  }, [activeRoom?.timer, roomSyncEnabled, isRoomHost]);

  const formatTimeMinutes = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const displaySeconds = timerMode === 'down' ? Math.max(0, targetMins * 60 - elapsedSeconds) : elapsedSeconds;

  useEffect(() => {
    if (timerState === 'running') {
      document.title = `${formatTimeMinutes(displaySeconds)} • ${isBreak ? t.breakShort : 'CORE'}`;
    } else {
      document.title = t.docTitle;
    }
  }, [timerState, displaySeconds, isBreak, lang]);

  useEffect(() => {
    document.documentElement.lang = htmlLangOf(lang);
  }, [lang]);

  useEffect(() => {
    if (timerState !== 'running') {
      try { localStorage.removeItem(SESSION_KEY); } catch (err) {}
      return;
    }
    const save = () => {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          mode: timerMode,
          targetMins,
          startedAt: startTimeRef.current,
          lastSeen: Date.now()
        }));
      } catch (err) {}
    };
    save();
    const heartbeat = setInterval(save, 5000);
    return () => clearInterval(heartbeat);
  }, [timerState, timerMode, targetMins]);

  useEffect(() => {
    if (showQuitConfirm && isEligibleForXp) setShowQuitConfirm(false);
  }, [showQuitConfirm, isEligibleForXp]);

  useEffect(() => {
    if (timerState === 'running' && timerMode === 'down' && targetMins > 0 && elapsedSeconds >= targetMins * 60) {
      // Katı mod: seans sekme arka plandayken bittiyse ve ayrılma sınırı aşıldıysa tamamlanmış sayılmaz
      const tr = awayRef.current;
      const awayNow = tr ? tr.peek(Date.now()) : 0;
      if (strictDecision({ ...strictCtxRef.current, away: awayNow }) === 'void') {
        strictActRef.current.voidIt(awayNow, tr.leftAt());
        return;
      }
      handleComplete(Math.min(elapsedSeconds, targetMins * 60));
    }
  }, [elapsedSeconds, timerState, timerMode, targetMins]);

  const triggerHostGroupTimer = async (mins, phase) => {
    const startedAt = Date.now();
    lastSyncedTimerKeyRef.current = `running_${phase}_${mins}_${startedAt}`;
    setShowBreakPrompt(false);
    setTimerMode('down');
    setTargetMins(mins);
    setIsBreak(phase === 'break');
    elapsedRef.current = 0;
    setElapsedSeconds(0);
    startTimeRef.current = startedAt;
    setTimerState('running');

    if (roomCode && isRoomHost && roomSyncEnabled) {
      await startRoomTimer(roomCode, mins, phase, currentUser.uid, startedAt).catch(console.error);
    }
  };

  const triggerHostStopTimer = async () => {
    lastSyncedTimerKeyRef.current = `idle_focus_25_0`;
    setIsBreak(false);
    handleReset();
    if (roomCode && isRoomHost) {
      await stopRoomTimer(roomCode, currentUser.uid);
    }
  };

  const handleStart = () => {
    if (timerMode === 'down' && targetMins === 0) return;
    if (roomCode && isRoomHost && roomSyncEnabled && timerMode === 'down') {
      triggerHostGroupTimer(targetMins, isBreak ? 'break' : 'focus');
      return;
    }
    setTimerState('running');
  };

  const handleAttemptQuit = () => {
    if (timerState === 'running') {
      if (isBreak) {
        if (roomCode && isRoomHost && roomSyncEnabled) {
          triggerHostStopTimer();
        } else {
          setIsBreak(false);
          setTargetMins(25);
          handleReset();
        }
      } else if (isEligibleForXp) {
        handleComplete(elapsedSeconds);
      } else {
        setShowQuitConfirm(true);
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (showAuthModal || showProfileModal || showAchievements || showQuitConfirm || selectedTrialAura || showBreakPrompt) return;

      if (e.code === 'Space' && activeTab === 'focus') {
        e.preventDefault();
        if (timerState === 'idle') handleStart();
        else handleAttemptQuit();
      } else if (e.code === 'Escape' && zenMode) {
        setZenMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, timerState, zenMode, showAuthModal, showProfileModal, showAchievements, showQuitConfirm, selectedTrialAura, showBreakPrompt, isEligibleForXp, isBreak, elapsedSeconds, timerMode, targetMins, roomCode, isRoomHost, roomSyncEnabled]);

  const confirmQuit = () => {
    addCollectionItem({ mins: Math.floor(elapsedSeconds / 60), wilted: true, progress: growthProgress, tag: selectedTag });
    if (roomCode && isRoomHost && roomSyncEnabled) {
      stopRoomTimer(roomCode, currentUser.uid);
    }
    handleReset();
  };
  const cancelQuit = () => setShowQuitConfirm(false);

  const handleComplete = (finalSeconds) => {
    playCompletionChime();

    if (roomCode && isRoomHost && roomSyncEnabled) {
      stopRoomTimer(roomCode, currentUser.uid);
    }

    if (isBreak) {
      notifyDone(t.notifyBreakTitle, t.notifyBreakBody, 'core-break');
      setIsBreak(false);
      setTargetMins(25);
      handleReset();
      showToast(tx(lang, 'Mola bitti, odak zamanı!', 'Break over, time to focus!', 'Pause vorbei, Zeit für Fokus!', 'Navber qediya, dema fokûsê ye!', '休息结束，开始专注吧！', 'Перерыв окончен, пора сосредоточиться!'));
      return;
    }

    let earned = 0;
    let xpMsg = '';
    if (finalSeconds >= 25 * 60) {
      earned = Math.floor(finalSeconds * xpPerSecond * (hasGroupBonus ? 1.15 : 1));
      updateGlobalXp(earned);
      xpMsg = hasGroupBonus
        ? `${fmt(t.toastXp, { n: earned })} (+%15 Grup)`
        : fmt(t.toastXp, { n: earned });
    }
    notifyDone(t.notifyDoneTitle, fmt(t.notifyDoneBody, { mins: Math.floor(finalSeconds / 60) }), 'core-session');
    const extraMsgs = recordFocusTime(finalSeconds);
    const toastParts = [xpMsg, ...extraMsgs].filter(Boolean);
    if (toastParts.length) showToast(toastParts.join('  ·  '));
    if (currentUser && Math.floor(finalSeconds / 60) > 0) {
      logFocusSession(currentUser.uid, {
        durationMinutes: Math.floor(finalSeconds / 60),
        xpEarned: earned,
        mode: timerMode
      }).catch(console.error);
    }
    addCollectionItem({ mins: Math.floor(finalSeconds / 60), wilted: false, progress: 1, tag: selectedTag });
    setSessionTask('');
    handleReset();
    setShowBreakPrompt(true);
  };

  const startBreak = (mins) => {
    if (roomCode && isRoomHost && roomSyncEnabled) {
      triggerHostGroupTimer(mins, 'break');
      return;
    }
    setShowBreakPrompt(false);
    setIsBreak(true);
    setTimerMode('down');
    setTargetMins(mins);
    setElapsedSeconds(0);
    setTimerState('running');
  };

  const handleReset = () => {
    setTimerState('idle');
    setElapsedSeconds(0);
    setZenMode(false);
    setShowQuitConfirm(false);
  };

  // ---- Katı mod ----------------------------------------------------------------------------------------------------
  const strictShared = Boolean(roomCode && roomSyncEnabled && activeRoom && activeRoom.timer);
  const strictLimitSec = Math.round(STRICT_GRACE_MS / 1000);
  strictCtxRef.current = { on: strictOn, running: timerState === 'running', isBreak, shared: strictShared };
  strictActRef.current = {
    // Sınır aşıldı: seans iptal edilir (koleksiyonda "iptal edilen", XP yok); süre/oran ayrılma anına göre kaydedilir
    voidIt: (awayMs, leftAt) => {
      const { secs, progress } = voidedProgress({ startedAt: startTimeRef.current, leftAt, mode: timerMode, targetMins });
      addCollectionItem({ mins: Math.floor(secs / 60), wilted: true, progress, tag: selectedTag });
      setSessionTask('');
      handleReset();
      showToast(fmt(t.strictVoided, { n: Math.round(awayMs / 1000), limit: strictLimitSec }));
    },
    note: (awayMs) => showToast(fmt(t.strictNote, { n: Math.max(1, Math.round(awayMs / 1000)), limit: strictLimitSec }))
  };
  useEffect(() => {
    const onVis = () => {
      const tr = awayRef.current;
      const now = Date.now();
      if (document.hidden) {
        tr.hide(now);
        return;
      }
      const leftAt = tr.leftAt();
      const away = tr.show(now);
      if (!away) return;
      const d = strictDecision({ ...strictCtxRef.current, away });
      if (d === 'void') strictActRef.current.voidIt(away, leftAt);
      else if (d === 'note') strictActRef.current.note(away);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);
  const toggleStrict = () => {
    const next = !strictOn;
    setStrictOn(next);
    saveStrictPref(next);
  };

  // ---- Paylaşılabilir kilometre taşı kartları ----------------------------------------------------------------------
  // Basamaklar (seri, toplam saat, seviye) ilk kez aşılınca bir kez haber verilir. Bulut verisi gelmeden (authResolved) kayıt yapılmaz;
  // ilk kayıt sessizdir (eski başarılar için bildirim yağmaz).
  const shareSteps = useMemo(() => currentSteps({ streak: streakNow, totalMins: totalAllMins, xp }), [streakNow, totalAllMins, xp]);
  // Açılıştan hemen sonraki ilk saniyelerde değişen basamaklar (geçmiş verilerden gelen başarım XP'si, bulut birleşimi) haber sayılmaz
  const shareSettleRef = useRef({ t0: 0, seededNow: false });
  useEffect(() => {
    if (!authResolved) return;
    const st = shareSettleRef.current;
    if (!st.t0) st.t0 = Date.now();
    const settling = Date.now() - st.t0 < 3000;
    if (!shareRec.init || (settling && st.seededNow)) {
      // Sessiz (yeniden) kayıt; değerler zaten aynıysa dokunma (durum güncellemesi döngüye girmesin)
      if (shareRec.init && ['streak', 'hours', 'level'].every((k) => shareRec.seen[k] === shareSteps[k] && shareRec.ann[k] === shareSteps[k])) return;
      const seeded = seedShare(shareSteps);
      st.seededNow = true;
      saveShare(seeded);
      setShareRec(seeded);
      return;
    }
    const news = pickNews(unannounced(shareSteps, shareRec));
    if (!news) return;
    const next = markAnnounced(shareRec, shareSteps);
    saveShare(next);
    setShareRec(next);
    if (!settling) showToastAfter(fmt(t.shareMilestoneToast, { what: whatText(news.kind, news.value, t) }));
  }, [authResolved, shareSteps, shareRec]);
  const shareFresh = shareRec.init ? unseen(shareSteps, shareRec) : { streak: 0, hours: 0, level: 0 };
  const openShare = (kind) => {
    const value = shareSteps[kind];
    if (value > 0) {
      const next = markSeen(shareRec, kind, value);
      saveShare(next);
      setShareRec(next);
    }
    setShareKind(kind);
  };
  const shareModel = useMemo(() => {
    if (!shareKind) return null;
    return milestoneModel(
      shareKind,
      {
        streak: streakNow,
        best: Math.max(bestStreak, streakNow),
        weekMins: weekMinsNow,
        totalMins: totalAllMins,
        xp,
        league: getLeague(xp, lang).name,
        sessions: Math.max(lifetime.sessions, Object.values(todaySessions).reduce((a, b) => a + (Number(b) || 0), 0)),
        activeDays: Object.values(focusHistory).filter((v) => v > 0).length,
        longest: lifetime.longest,
        today: todayKey
      },
      TRANSLATIONS[lang],
      lang
    );
  }, [shareKind, streakNow, bestStreak, weekMinsNow, totalAllMins, xp, lang, lifetime, todaySessions, focusHistory, todayKey]);

  // ---- Dairesel süre çubuğu ----------------------------------------------------------------------------------------
  // Halka, kavrama noktası ve ortadaki sayı parmağı kare kare (rAF) doğrudan DOM'dan günceller; React sürükleme boyunca
  // hiç yeniden çizilmez (başlangıçta ve bırakınca bir kez). Eskiden her 5 dk'lık adımda tüm uygulama yeniden çiziliyordu.
  // Hesaplar lib/dial.js içinde (birim testli).
  const canDial = timerState === 'idle' && !isBreak && timerMode === 'down';
  const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const paintDial = (frac, animate) => {
    const f = Math.min(1, Math.max(0, frac));
    const off = String(276.46 * (1 - f));
    const ease = animate && !reduceMotion();
    for (const el of [arcRef.current, glowRef.current]) {
      if (!el) continue;
      el.style.transition = ease ? 'stroke-dashoffset 240ms cubic-bezier(0.22, 0.8, 0.3, 1)' : 'none';
      el.style.strokeDashoffset = off;
    }
    const h = handleRef.current;
    if (h) {
      h.style.transition = ease ? 'transform 240ms cubic-bezier(0.22, 0.8, 0.3, 1)' : 'none';
      h.style.transform = `rotate(${f * 360}deg)`;
    }
  };

  const paintDialText = (mins) => {
    // Metin düğümünün değeri doğrudan yazılır (React'in bağlı olduğu düğüm değişmez)
    const n = timeRef.current && timeRef.current.firstChild;
    if (n) n.nodeValue = formatTimeMinutes(mins * 60);
    const o = orbContainerRef.current;
    if (o && o.hasAttribute('aria-valuenow')) {
      o.setAttribute('aria-valuenow', String(mins));
      o.setAttribute('aria-valuetext', `${mins} ${t.unitMin}`);
    }
  };

  const frameDial = () => {
    const st = dialRef.current;
    st.raf = 0;
    if (!st.on) return;
    const dx = st.x - st.cx;
    const dy = st.y - st.cy;
    if (Math.hypot(dx, dy) < st.r * 0.18) return; // merkeze çok yakın: açı belirsiz, değer değişmez
    const res = resolveDial(fractionFromPoint(dx, dy), st.pin, st.frac);
    if (res.pin && !st.pin) haptic(14); // uca çarptı
    st.frac = res.frac;
    st.pin = res.pin;
    paintDial(st.frac, false);
    const next = snapMins(st.frac, st.snapped);
    if (next !== st.snapped) {
      st.snapped = next;
      paintDialText(next);
      haptic(5);
    }
  };

  const handlePointerDown = (e) => {
    if (!canDial) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const st = dialRef.current;
    st.cx = rect.left + rect.width / 2;
    st.cy = rect.top + rect.height / 2;
    st.r = rect.width / 2;
    st.x = e.clientX;
    st.y = e.clientY;
    const cur = fractionFromMins(targetMins);
    const f = fractionFromPoint(st.x - st.cx, st.y - st.cy);
    const nearTop = f < 0.02 || f > 0.98; // tepeye dokunuş: en yakın uca değil, mevcut değerin tarafındaki uca git
    st.frac = nearTop ? (cur < 0.5 ? 0 : 1) : f;
    st.pin = nearTop ? (cur < 0.5 ? 'min' : 'max') : null;
    st.snapped = targetMins;
    st.on = true;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    setDragging(true);
    frameDial(); // dokunduğu anda yanıt ver
  };

  const handlePointerMove = (e) => {
    const st = dialRef.current;
    if (!st.on) return;
    st.x = e.clientX;
    st.y = e.clientY;
    if (!st.raf) st.raf = requestAnimationFrame(frameDial);
  };

  const endDial = (e) => {
    const st = dialRef.current;
    if (!st.on) return;
    st.on = false;
    if (st.raf) cancelAnimationFrame(st.raf);
    st.raf = 0;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) {}
    setDragging(false);
    setTargetMins(st.snapped); // son değer geçiş beklemeden kesin yazılır
    paintDial(fractionFromMins(st.snapped), true); // halka en yakın adıma oturur
  };

  // Klavye (erişilebilirlik): oklar ±5 dk (Shift ile ±1), PgUp/PgDn ±25 dk, Home/End uçlar
  const handleDialKey = (e) => {
    if (!canDial) return;
    const unit = e.shiftKey ? 1 : DIAL_STEP;
    const steps = { ArrowRight: unit, ArrowUp: unit, ArrowLeft: -unit, ArrowDown: -unit, PageUp: 25, PageDown: -25 };
    if (e.key in steps) {
      e.preventDefault();
      setTargetMins((m) => clampMins(m + steps[e.key]));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setTargetMins(clampMins(0));
    } else if (e.key === 'End') {
      e.preventDefault();
      setTargetMins(clampMins(Infinity));
    }
  };

  // Masaüstü: fare tekerleği ile ±5 dk (sayfa kaymasın diye pasif olmayan dinleyici)
  useEffect(() => {
    const el = orbContainerRef.current;
    if (!el || !canDial) return;
    let acc = 0;
    const onWheel = (e) => {
      e.preventDefault();
      acc += e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const steps = Math.trunc(acc / -40); // yukarı kaydır = artır
      if (!steps) return;
      acc += steps * 40;
      setTargetMins((m) => clampMins(m + steps * DIAL_STEP));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [canDial]);

  useEffect(() => () => {
    const st = dialRef.current;
    st.on = false;
    if (st.raf) cancelAnimationFrame(st.raf);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setDeferredPrompt(null);
      return;
    }
    showToast(
      tx(lang, 'Safari: Paylaş → Ana Ekrana Ekle | Chrome: Adres çubuğundaki Kur ikonu', 'Safari: Share → Add to Home Screen | Chrome: Install icon in address bar', 'Safari: Teilen → Zum Home-Bildschirm | Chrome: Installieren-Symbol in der Adressleiste', 'Safari: Parve bike → Li Ekrana Malê zêde bike | Chrome: îkona Sazkirinê di barika navnîşanê de', 'Safari：分享 → 添加到主屏幕 | Chrome：地址栏中的安装图标', 'Safari: «Поделиться» → «На экран „Домой“» | Chrome: значок установки в адресной строке')
    );
  };

  const buyAura = (aura) => {
    if (isPurchasable(aura) && !unlockedAuras.includes(aura.id) && wallet >= aura.cost) {
      spendXp(aura.cost);
      const nextAuras = Array.from(new Set([...unlockedAuras, aura.id]));
      setUnlockedAuras(nextAuras);
      setEquippedAura(aura.id);
      if (currentUser) {
        syncUserProgress(currentUser.uid, {
          ownedAuras: nextAuras,
          activeAura: aura.id
        }).catch(console.error);
      }
      showToast(fmt(t.auraOpen, { aura: auraName(aura).toUpperCase() }));
    }
  };

  const equipAura = (auraId) => {
    setEquippedAura(auraId);
    if (currentUser) {
      syncUserProgress(currentUser.uid, { activeAura: auraId }).catch(console.error);
    }
  };

  const startTrialAd = (aura) => {
    setSelectedTrialAura(aura);
  };

  const watchAdAndUnlock = async () => {
    if (!selectedTrialAura || isWatchingAd) return;
    setIsWatchingAd(true);
    setAdProgress(0);

    const { granted } = await showRewardedAd((pct) => setAdProgress(pct));

    setIsWatchingAd(false);
    if (granted) {
      const expireTime = Date.now() + 12 * 60 * 60 * 1000;
      setTrialAuras(prev => ({ ...prev, [selectedTrialAura.id]: expireTime }));
      setEquippedAura(selectedTrialAura.id);
      showToast(fmt(t.trialOpen, { aura: auraName(selectedTrialAura).toUpperCase() }));
      setSelectedTrialAura(null);
    } else {
      showToast(tx(lang, 'Reklam tamamlanmadı, ödül açılamadı.', 'Ad was not completed.', 'Die Werbung wurde nicht bis zum Ende angesehen, die Belohnung wurde nicht freigeschaltet.', 'Reklam temam nebû, xelat venebû.', '广告未看完，无法解锁奖励。', 'Реклама не досмотрена, награда не открыта.'));
    }
  };

  const growthProgress = timerMode === 'down'
    ? Math.min(1, elapsedSeconds / Math.max(1, targetMins * 60))
    : Math.min(1, elapsedSeconds / (25 * 60));

  // Halka: boştayken seçilen süre, kronometrede ilerleme. Sürükleme dışındaki her değişimde yumuşakça yerine oturur.
  const ringFrac = timerMode === 'down' ? fractionFromMins(targetMins) : growthProgress;
  useLayoutEffect(() => {
    const st = dialRef.current;
    if (st.on) return;
    paintDial(ringFrac, st.painted);
    st.painted = true;
    // Sürükleme sırasında doğrudan yazılan sayı, React'in güncel değeriyle her zaman hizalanır
    if (timeRef.current && timeRef.current.firstChild) timeRef.current.firstChild.nodeValue = formatTimeMinutes(displaySeconds);
  });

  const sortedLeaderboard = [...allUsers].sort((a, b) => b.xp - a.xp);
  const friendRows = buildFriendBoard({
    friends: friends.ids.map((id) => friends.profiles[id]).filter(Boolean),
    self: currentUser ? { uid: currentUser.uid, name: currentUser.username, avatarUrl: currentUser.avatarUrl || '', history: focusHistory, streak: streakNow } : null,
    today: todayKey
  });
  const dailyQuests = getDailyQuests({ dateKey: todayKey, mins: todayMins, sessions: todaySessions[todayKey] || 0, lang });
  const weeklyQuests = getWeeklyQuests({ dateKey: todayKey, history: focusHistory, sessions: todaySessions, lang });

  const claimQuest = (q) => {
    if (!q.done || claimedQuests[q.key]) return;
    setClaimedQuests(prev => ({ ...prev, [q.key]: true }));
    updateGlobalXp(q.reward);
    showToast(`+${q.reward} XP!`);
  };

  const claimWeeklyGoal = () => {
    if (weekMinsNow < weeklyGoal || claimedQuests[weeklyGoalKey]) return;
    const reward = weeklyGoalReward(weeklyGoal);
    setClaimedQuests(prev => ({ ...prev, [weeklyGoalKey]: true }));
    updateGlobalXp(reward);
    showToast(`+${reward} XP!`);
  };

  const buyFreeze = () => {
    if (streakFreezes >= FREEZE_MAX) {
      showToast(t.freezeFull);
      return;
    }
    if (wallet < FREEZE_COST) {
      showToast(fmt(t.freezeNeedXp, { n: FREEZE_COST }));
      return;
    }
    spendXp(FREEZE_COST);
    setStreakFreezes(f => Math.min(FREEZE_MAX, f + 1));
    showToast(t.freezeBought);
  };

  const startExamEdit = () => {
    setExamDraft({ name: exam?.name || '', date: exam?.date || '', hours: exam?.hours ? String(exam.hours) : '' });
    setExamEditing(true);
  };
  const saveExam = (e) => {
    e.preventDefault();
    const hours = cleanHours(examDraft.hours);
    // Hedef saat değişmediyse başlangıç günü korunur (yapılan süre sayılmaya devam eder); yeni/değişen hedef bugünden sayılır
    const from = exam && exam.hours === hours && exam.from ? exam.from : todayKey;
    const clean = cleanExam({ name: examDraft.name, date: examDraft.date, hours, from });
    if (!clean) return;
    setExam(clean);
    setExamEditing(false);
  };
  const removeExam = () => {
    setExam(null);
    setExamEditing(false);
  };

  const handleLogout = async () => {
    try {
      // Çıkışta bu hesabın anında bildirim aboneliği silinir (çıkış yapıldıktan sonra kurallar yazmaya izin vermez)
      if (pushPref.on) {
        await disablePush(currentUser?.uid);
        pushSigRef.current = '';
        setPushPref({ on: false, sig: '' });
        savePushPref({ on: false, sig: '' });
      }
      await signOut(auth);
      showToast(t.loggedOut);
    } catch (err) {
      console.error(err);
    }
  };

  // Hesabı sil (Google Play zorunluluğu): yeniden doğrulama → odadan ayrıl → bulut verileri → giriş hesabı → yerel temizlik ve yenileme
  const handleDeleteAccount = async (password) => {
    try {
      await deleteMyAccount({
        password,
        displayName: currentUser?.username || '',
        beforeDelete: () => handleLeaveRoom()
      });
    } catch (err) {
      return { ok: false, kind: deleteErrorKind(err) };
    }
    // Yerel kopya, uygulama durumu okunmadan önce (yenilemeden sonra) temizlenir
    requestWipe();
    window.location.reload();
    return { ok: true };
  };

  return (
    <div className={`app-shell w-full h-dvh bg-gradient-to-b ${currentAura.from} ${currentAura.to} text-slate-100 flex flex-col justify-between select-none overflow-hidden font-sans relative`}>

      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '26px 26px'
        }}
      />

      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div
          className={`w-[34rem] h-[34rem] rounded-full blur-[130px] transition-all duration-1000 ${currentAura.orb} ${timerState === 'running' ? 'opacity-20 scale-110 animate-pulse' : 'opacity-10 scale-100'}`}
        />
      </div>

      {!online && (
        <div role="status" className="absolute top-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-[11px] font-semibold tracking-wide backdrop-blur-xl max-w-[calc(100%-2rem)]">
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.offlineBanner}</span>
        </div>
      )}

      {toast && (
        <div role="status" aria-live="polite" className="absolute top-20 left-1/2 -translate-x-1/2 z-50 bg-white/10 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-2xl text-xs font-semibold tracking-wider text-white shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 text-center max-w-xs w-max">
          {toast}
        </div>
      )}

      {/* Üst Bar */}
      <header className={`flex items-center justify-between gap-2 z-30 transition-all duration-500 ${zenMode ? 'opacity-0 pointer-events-none -translate-y-4' : 'opacity-100'}`}>
        <button
          onClick={() => setActiveTab('focus')}
          className="text-sm font-bold tracking-[0.25em] sm:tracking-[0.35em] uppercase text-white/90 hover:text-white transition cursor-pointer text-left bg-transparent border-none p-0 shrink-0"
        >
          CORE
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div title={`${t.walletAria}: ${wallet}`} className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 bg-white/[0.04] border border-white/10 rounded-full backdrop-blur-md shadow-inner whitespace-nowrap shrink-0">
            <Sparkles className={`w-3.5 h-3.5 ${currentAura.text}`} aria-hidden="true" />
            <span className="text-xs font-bold tracking-wide tabular-nums text-white">{wallet} XP</span>
          </div>

          {!isStandalone && (
            <button
              onClick={handleInstallClick}
              title={tx(lang, 'Ana Ekrana Ekle / Kur', 'Install App', 'Zum Startbildschirm hinzufügen / Installieren', 'Li Ekrana Malê zêde bike / Saz bike', '添加到主屏幕 / 安装', 'На главный экран / Установить')}
              aria-label={tx(lang, 'Ana Ekrana Ekle / Kur', 'Install App', 'Zum Startbildschirm hinzufügen / Installieren', 'Li Ekrana Malê zêde bike / Saz bike', '添加到主屏幕 / 安装', 'На главный экран / Установить')}
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border bg-white/[0.04] border-white/10 hover:bg-white/10 text-slate-200 transition-all backdrop-blur-md cursor-pointer active:scale-95"
            >
              <Download className="w-4 h-4" />
            </button>
          )}

          {/* Telefonda alt menüdeki ODALAR sekmesi kullanılır; burada yer kalmıyor */}
          <button
            onClick={() => setActiveTab('rooms')}
            title={tx(lang, 'Odak Odaları', 'Focus Rooms', 'Fokus-Räume', 'Odeyên Fokûsê', '专注房间', 'Комнаты фокуса')}
            aria-label={tx(lang, 'Odak Odaları', 'Focus Rooms', 'Fokus-Räume', 'Odeyên Fokûsê', '专注房间', 'Комнаты фокуса')}
            className={`hidden sm:flex h-10 px-3 items-center justify-center gap-1.5 rounded-full border transition-all backdrop-blur-md cursor-pointer active:scale-95 ${
              activeTab === 'rooms'
                ? 'bg-white/15 border-white/30 text-white'
                : roomCode
                  ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-300'
                  : 'bg-white/[0.04] border-white/10 hover:bg-white/10 text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            {roomCode && <span className="text-[11px] font-bold">{roomMembers.length}</span>}
          </button>

          <button
            onClick={() => (currentUser ? setShowProfileModal(true) : setShowAuthModal(true))}
            aria-label={currentUser ? currentUser.username : t.loginBtn}
            title={currentUser ? currentUser.username : t.loginBtn}
            className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border overflow-hidden transition-all backdrop-blur-md cursor-pointer active:scale-95 ${currentUser ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300 ring-2 ring-white/5' : 'bg-white/[0.04] border-white/10 hover:bg-white/10 text-slate-200'}`}
          >
            {currentUser?.avatarUrl ? (
              <img src={currentUser.avatarUrl} alt={currentUser.username} className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('collection')}
            aria-label={t.collection}
            title={t.collection}
            className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full border transition-all backdrop-blur-md cursor-pointer active:scale-95 ${activeTab === 'collection' ? 'bg-white/15 border-white/25' : 'bg-white/[0.04] border-white/10 hover:bg-white/10'}`}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-slate-200" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22V12" />
              <path d="M12 12C12 7.5 8.5 5 4 5c0 4.5 3.5 7 8 7z" />
              <path d="M12 14c0-4 3-6.5 8-6.5 0 4-3 6.5-8 6.5z" />
            </svg>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowLangMenu(!showLangMenu)}
              aria-label={tx(lang, 'Dil seç', 'Choose language', 'Sprache wählen', 'Ziman hilbijêre', '选择语言', 'Выберите язык')}
              aria-haspopup="menu"
              aria-expanded={showLangMenu}
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full bg-white/[0.04] border border-white/10 hover:bg-white/10 transition-all backdrop-blur-md cursor-pointer active:scale-95"
            >
              <Globe className="w-4 h-4 text-slate-200" />
            </button>

            {showLangMenu && (
  <>
    <div className="fixed inset-0 z-40" onClick={() => setShowLangMenu(false)} />
    <div className="absolute right-0 mt-2 w-36 bg-slate-900/95 border border-white/15 rounded-2xl backdrop-blur-2xl py-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={htmlLangOf(l.id)}
          aria-pressed={lang === l.id}
          data-testid={`lang-${l.id}`}
          onClick={() => { setLang(l.id); setShowLangMenu(false); }}
          className={`w-full text-left px-4 py-2.5 text-xs font-semibold tracking-wider hover:bg-white/10 transition cursor-pointer ${lang === l.id ? currentAura.text : 'text-slate-300'}`}
        >
          {l.label}
        </button>
      ))}
    </div>
  </>
)}
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 flex flex-col items-center justify-center relative overflow-hidden z-10">

        {activeTab === 'focus' && (
          <div className="flex flex-col items-center w-full max-w-md max-h-full overflow-y-auto no-scrollbar px-1 pt-1 pb-3 animate-in fade-in zoom-in-95 duration-500">

            {/* Aktif Oda Mini Avatar Şeridi */}
            {!zenMode && activeRoom && (
              <button
                onClick={() => setActiveTab('rooms')}
                className="mb-2.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] flex items-center gap-2 transition cursor-pointer"
              >
                <div className="flex -space-x-1.5">
                  {roomMembers.slice(0, 4).map((m) => (
                    <div
                      key={m.uid}
                      style={m.avatarUrl ? undefined : avatarStyle(m.uid)}
                      className={`w-5 h-5 rounded-full overflow-hidden bg-slate-800 border flex items-center justify-center text-[9px] font-bold ${m.status === 'running' ? 'border-emerald-400' : 'border-white/20'}`}
                    >
                      {m.avatarUrl ? (
                        <img src={m.avatarUrl} alt={m.username} className="w-full h-full object-cover" />
                      ) : (
                        (m.username || 'U')[0].toUpperCase()
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-slate-200 max-w-[140px] truncate">
                  {activeRoom.official ? officialName(activeRoom.code, lang) : activeRoom.name}
                </span>
                {isRoomHost && <Crown className="w-3 h-3 text-amber-400" />}
              </button>
            )}

            {/* Katı mod açıkken çalışan odak seansında hatırlatma */}
            {!zenMode && strictApplies({ on: strictOn, running: timerState === 'running', isBreak, shared: strictShared }) && (
              <div role="status" data-testid="strict-pill" className="mb-2.5 px-3 py-1.5 rounded-full bg-amber-400/10 border border-amber-300/25 flex items-center gap-2">
                <Lock className="w-3 h-3 text-amber-300" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-amber-200">{t.strictPill}</span>
              </div>
            )}

            {/* Topluluk: şu an odakta olanların sayısı (3 ve üstü; adlar/kimlikler gösterilmez) */}
            {!zenMode && showPresence(presenceCount) && (
              <div role="status" aria-label={t.communityTitle} data-testid="presence-pill" className="mb-2.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 flex items-center gap-2">
                <span className="relative flex w-2 h-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping"></span>
                  <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-400"></span>
                </span>
                <span className="text-[11px] font-semibold text-slate-200">{presenceText(t.presenceNow, presenceCount, lang)}</span>
              </div>
            )}

            {!zenMode && timerState === 'idle' && !isBreak && (
              <>
                <div className="flex items-center p-1 bg-white/[0.03] border border-white/10 rounded-full backdrop-blur-md mb-2.5 shadow-sm">
                  <button
                    onClick={() => setTimerMode('down')}
                    className={`px-5 py-2 rounded-full text-[11px] font-semibold tracking-widest transition-all cursor-pointer ${timerMode === 'down' ? 'bg-white/15 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {t.modeDown}
                  </button>
                  <button
                    onClick={() => setTimerMode('up')}
                    className={`px-5 py-2 rounded-full text-[11px] font-semibold tracking-widest transition-all cursor-pointer ${timerMode === 'up' ? 'bg-white/15 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {t.modeUp}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2" data-testid="tag-picker">
                  {allTags.map((tag) => {
                    const Icon = tagIcons[tag.id] || Zap;
                    const active = selectedTag === tag.id;
                    const asking = tagRemoveAsk === tag.id;
                    return (
                      <span key={tag.id} className="inline-flex items-center">
                        <button
                          onClick={() => { setSelectedTag(tag.id); setTagRemoveAsk(''); }}
                          data-testid={`tag-${tag.id}`}
                          className={`px-3 py-1.5 text-[11px] font-medium border transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 ${tag.custom && active ? 'rounded-l-full border-r-0' : 'rounded-full'} ${active ? 'bg-white/15 border-white/30 text-white shadow-sm' : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'}`}
                        >
                          <Icon className="w-3 h-3 opacity-80" />
                          <span>{tagLabelOf(tag, lang)}</span>
                        </button>
                        {tag.custom && active && (
                          <button
                            onClick={() => (asking ? removeTag(tag.id) : setTagRemoveAsk(tag.id))}
                            aria-label={fmt(asking ? t.tagRemoveConfirm : t.tagRemoveAria, { name: tagLabelOf(tag, lang) })}
                            data-testid={`tag-remove-${tag.id}`}
                            className={`pl-1.5 pr-2 py-1.5 rounded-r-full border border-l-0 bg-white/15 border-white/30 text-[11px] cursor-pointer ${asking ? 'text-rose-300' : 'text-slate-300 hover:text-white'}`}
                          >
                            {asking ? t.tagRemoveShort : <X className="w-3 h-3" />}
                          </button>
                        )}
                      </span>
                    );
                  })}
                  {tagDraft === null ? (
                    customTags.length < MAX_CUSTOM_TAGS && (
                      <button
                        onClick={() => setTagDraft('')}
                        aria-label={t.tagAdd}
                        title={t.tagAdd}
                        data-testid="tag-add"
                        className="px-2.5 py-1.5 rounded-full text-[11px] border border-dashed border-white/20 text-slate-400 hover:text-slate-200 hover:bg-white/[0.05] transition-all cursor-pointer active:scale-95 flex items-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    )
                  ) : (
                    <form
                      onSubmit={(e) => { e.preventDefault(); submitTag(); }}
                      className="inline-flex items-center gap-1"
                      data-testid="tag-form"
                    >
                      <input
                        autoFocus
                        value={tagDraft}
                        maxLength={MAX_TAG_NAME}
                        onChange={(e) => setTagDraft(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Escape') setTagDraft(null); }}
                        placeholder={t.tagNamePh}
                        aria-label={t.tagNamePh}
                        data-testid="tag-input"
                        className="w-28 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5 text-[11px] text-white placeholder-slate-500 outline-none focus:border-white/40"
                      />
                      <button type="submit" aria-label={t.tagSave} data-testid="tag-save" className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-white text-slate-900 cursor-pointer active:scale-95">
                        {t.tagSave}
                      </button>
                      <button type="button" onClick={() => setTagDraft(null)} aria-label={t.cancel} className="p-1.5 rounded-full text-slate-400 hover:text-white cursor-pointer">
                        <X className="w-3 h-3" />
                      </button>
                    </form>
                  )}
                </div>
              </>
            )}

            <div
              ref={orbContainerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDial}
              onPointerCancel={endDial}
              onLostPointerCapture={endDial}
              onKeyDown={handleDialKey}
              {...(canDial
                ? {
                    role: 'slider',
                    tabIndex: 0,
                    'aria-label': t.dialLabel,
                    'aria-valuemin': MIN_MINS,
                    'aria-valuemax': MAX_MINS,
                    'aria-valuenow': targetMins,
                    'aria-valuetext': `${targetMins} ${t.unitMin}`
                  }
                : {})}
              className={`orb-size relative shrink-0 flex items-center justify-center my-2 select-none touch-none ${canDial ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/[0.08]" />
                {canDial && dialTicks().map((tk) => (
                  <line
                    key={tk.i}
                    x1={50 + 46.6 * tk.cos}
                    y1={50 + 46.6 * tk.sin}
                    x2={50 + (tk.major ? 49.4 : 48.2) * tk.cos}
                    y2={50 + (tk.major ? 49.4 : 48.2) * tk.sin}
                    stroke="currentColor"
                    strokeWidth="0.6"
                    strokeLinecap="round"
                    className={tk.major ? 'text-white/40' : 'text-white/20'}
                  />
                ))}
                {/* Parıltı: filtre yerine geniş, soluk bir çizgi (sürüklerken her karede yeniden boyamak çok daha ucuz) */}
                <circle
                  ref={glowRef}
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeOpacity={dragging ? 0.16 : 0.1}
                  strokeDasharray={276.46}
                  strokeDashoffset={276.46 * (1 - ringFrac)}
                  strokeLinecap="round"
                  className={isBreak ? 'text-emerald-400' : currentAura.text}
                />
                <circle
                  ref={arcRef}
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeDasharray={276.46}
                  strokeDashoffset={276.46 * (1 - ringFrac)}
                  strokeLinecap="round"
                  className={isBreak ? 'text-emerald-400' : currentAura.text}
                />
                {canDial && (
                  <g ref={handleRef} style={{ transformOrigin: '50px 50px' }}>
                    <circle
                      cx="94"
                      cy="50"
                      r="3.4"
                      fill="#ffffff"
                      stroke="currentColor"
                      strokeWidth="1.1"
                      className={currentAura.text}
                      style={{ transform: dragging ? 'scale(1.4)' : 'scale(1)', transformBox: 'fill-box', transformOrigin: 'center', transition: 'transform 140ms ease-out' }}
                    />
                  </g>
                )}
              </svg>

              <div className={`w-[82%] h-[82%] md:w-[85%] md:h-[85%] rounded-full bg-gradient-to-br ${currentAura.from} ${currentAura.to} border border-white/15 ring-1 ring-white/5 shadow-2xl ${currentAura.glow} flex flex-col items-center justify-center p-6 relative overflow-hidden transition-all duration-700`}>
                <div className="absolute inset-0 bg-white/[0.02] pointer-events-none"></div>

                <div className="relative z-10 flex flex-col items-center">
                  {timerState === 'running' && !isBreak && (
                    <GrowthArt theme={collectionTheme} progress={growthProgress} className="w-16 h-16 [@media(max-height:700px)]:w-12 [@media(max-height:700px)]:h-12 mb-1" />
                  )}
                  <span ref={timeRef} className={`text-5xl md:text-6xl [@media(max-height:700px)]:text-4xl font-semibold tracking-tight text-white tabular-nums drop-shadow-md transition-transform duration-150 ${dragging ? 'scale-[1.06]' : ''}`}>
                    {formatTimeMinutes(displaySeconds)}
                  </span>
                  <span className={`text-[10px] font-bold tracking-[0.25em] mt-1.5 uppercase ${isBreak ? 'text-emerald-300' : 'text-slate-300/80'}`}>
                    {isBreak
                      ? (tx(lang, 'MOLA ZAMANI', 'BREAK TIME', 'PAUSENZEIT', 'DEMA NAVBERÊ', '休息时间', 'ВРЕМЯ ПЕРЕРЫВА'))
                      : timerState === 'running'
                        ? (timerMode === 'down' ? t.modeDown : t.modeUp)
                        : t.ready}
                  </span>
                </div>

                {timerState === 'running' && isEligibleForXp && (
                  <div className="absolute bottom-4 z-10 px-2.5 py-0.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full flex items-center gap-1 animate-pulse">
                    <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                    <span className="text-[9px] font-bold text-emerald-300 tracking-wider">+{currentEarnedXp} XP</span>
                  </div>
                )}
              </div>
            </div>

            {!zenMode && !isBreak && (
              timerState === 'idle' ? (
                <div className="flex items-center gap-2 w-full max-w-[240px] px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/10 mb-2.5 focus-within:border-white/25 transition">
                  <Target className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    maxLength={40}
                    value={sessionTask}
                    onChange={(e) => setSessionTask(e.target.value)}
                    placeholder={tx(lang, 'Bu seanstaki hedefin...', 'Goal for this session...', 'Ziel für diese Sitzung...', 'Armanca vê seansê...', '本次专注的目标……', 'Цель этой сессии...')}
                    className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
              ) : sessionTask.trim() ? (
                <div className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/[0.06] border border-white/15 mb-3 text-xs text-slate-200 max-w-[260px] truncate">
                  <Target className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">{sessionTask.trim()}</span>
                </div>
              ) : null
            )}

            {timerState === 'idle' && timerMode === 'down' && !isBreak && (
              <div className="flex items-center gap-1.5 mb-3.5">
                {PRESET_MINS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setTargetMins(m)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold tabular-nums border transition-all cursor-pointer active:scale-95 ${targetMins === m ? 'bg-white/15 border-white/30 text-white' : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'}`}
                  >
                    {m}{t.unitGap}{t.unitMin}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col items-center gap-3 w-full">
              {timerState === 'idle' ? (
                <button
                  onClick={handleStart}
                  className="px-9 py-3.5 bg-white text-slate-950 rounded-2xl font-bold text-xs tracking-[0.2em] shadow-[0_0_30px_rgba(255,255,255,0.18)] hover:bg-slate-100 hover:shadow-[0_0_35px_rgba(255,255,255,0.28)] active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {roomCode && isRoomHost && roomSyncEnabled && timerMode === 'down'
                    ? (tx(lang, 'GRUP ODAK BAŞLAT', 'START GROUP FOCUS', 'GRUPPENFOKUS STARTEN', 'FOKÛSA KOMÊ DEST PÊ BIKE', '开始集体专注', 'НАЧАТЬ ОБЩИЙ ФОКУС'))
                    : t.startFlow}
                </button>
              ) : (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={handleAttemptQuit}
                    className="px-6 py-3 bg-red-500/15 border border-red-500/30 text-red-300 rounded-2xl font-bold text-xs tracking-wider hover:bg-red-500/25 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" /> {isBreak ? (tx(lang, 'Molayı Bitir', 'Skip Break', 'Pause beenden', 'Navberê biqedîne', '跳过休息', 'Пропустить перерыв')) : t.endFlow}
                  </button>
                  <button
                    onClick={() => setZenMode((z) => !z)}
                    title={zenMode ? `${t.zenModeOff} (Esc)` : t.zenModeOn}
                    aria-label={zenMode ? t.zenModeOff : t.zenModeOn}
                    className="p-3 bg-white/[0.06] border border-white/15 text-slate-200 rounded-2xl hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
                  >
                    {zenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {activeTab === 'rooms' && (
          <RoomsTab
            lang={lang}
            currentUser={currentUser}
            activeRoom={activeRoom}
            roomCode={roomCode}
            roomMembers={roomMembers}
            roomSyncEnabled={roomSyncEnabled}
            onToggleSync={setRoomSyncEnabled}
            accentClass={currentAura.text}
            onJoinRoom={handleJoinRoom}
            onCreateRoom={handleCreateRoom}
            onLeaveRoom={handleLeaveRoom}
            onRequireAuth={() => setShowAuthModal(true)}
            onStartHostTimer={triggerHostGroupTimer}
            onStopHostTimer={triggerHostStopTimer}
            onGoToFocus={() => setActiveTab('focus')}
            showToast={showToast}
          />
        )}

        {activeTab === 'stats' && (
          <div className="w-full max-w-sm flex flex-col h-full py-4 overflow-y-auto custom-scrollbar pr-1 space-y-3.5 animate-in fade-in zoom-in-95 duration-500">
            <h2 className={`text-xs font-bold tracking-[0.3em] uppercase text-center ${currentAura.text}`}>{t.stats}</h2>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md">
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.todayFocus}</span>
                <div className="text-xl font-bold text-white mt-0.5 tabular-nums">{todayMins} <span className="text-xs font-normal text-slate-300">{t.unitMin}</span></div>
              </div>
              <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md">
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.totalWeekly}</span>
                <div className="text-xl font-bold text-white mt-0.5 tabular-nums">{totalWeeklyMins} <span className="text-xs font-normal text-slate-300">{t.unitMin}</span></div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md">
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.totalFocusTime}</span>
                <div className="text-xl font-bold text-white mt-0.5 tabular-nums">
                  {Math.floor(totalAllMins / 60)}<span className="text-xs font-normal text-slate-300"> {tx(lang, 'sa', 'h', 'h', 'st', '小时', 'ч')} </span>{totalAllMins % 60}<span className="text-xs font-normal text-slate-300"> {t.unitMin}</span>
                </div>
              </div>
              <div className="p-3.5 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md">
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{tx(lang, 'SERİ', 'STREAK', 'SERIE', 'RÊZ', '连续', 'СЕРИЯ')}</span>
                <div className="text-xl font-bold text-white mt-0.5 tabular-nums flex items-center gap-1.5">
                  <Flame className={`w-4 h-4 ${streakNow > 0 ? 'text-amber-400' : 'text-slate-500'}`} aria-hidden="true" />
                  {streakNow}
                  <span className="text-xs font-normal text-slate-300">{tx(lang, 'gün', streakNow === 1 ? 'day' : 'days', streakNow === 1 ? 'Tag' : 'Tage', 'roj', '天', 'дн.')}</span>
                  {streakFreezes > 0 && (
                    <span className="ml-auto flex items-center gap-0.5 text-[10px] font-bold text-sky-300" aria-label={fmt(t.freezeAria, { n: streakFreezes })}>
                      <Snowflake className="w-3 h-3" aria-hidden="true" />{streakFreezes}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <GoalsCard
              t={t}
              lang={lang}
              todayMins={todayMins}
              dailyGoal={dailyGoal}
              weeklyMins={weekMinsNow}
              weeklyGoal={weeklyGoal}
              onDailyGoal={setDailyGoal}
              onWeeklyGoal={setWeeklyGoal}
              weeklyClaimed={Boolean(claimedQuests[weeklyGoalKey])}
              onClaimWeekly={claimWeeklyGoal}
            />

            <ExamCard
              t={t}
              lang={lang}
              exam={exam}
              daysLeft={examDaysLeft(exam, todayKey)}
              plan={examPlanNow}
              editing={examEditing}
              draft={examDraft}
              minDate={todayKey}
              onDraft={setExamDraft}
              onStart={startExamEdit}
              onSave={saveExam}
              onRemove={removeExam}
              onCancel={() => setExamEditing(false)}
            />

            <FreezeCard t={t} freezes={streakFreezes} xp={wallet} onBuy={buyFreeze} />

            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md flex flex-col gap-3">
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.weeklyFocus}</span>
              <div className="flex items-end justify-between h-32 pt-3 px-1">
                {weeklyStats.map((item, idx) => {
                  const maxVal = Math.max(...weeklyStats.map(s => s.mins), 60);
                  const heightPercent = item.mins === 0 ? 0 : Math.max(8, Math.min(100, (item.mins / maxVal) * 100));
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1.5 flex-1">
                      <span className="text-[9px] font-semibold text-slate-400 tabular-nums">{item.mins}{t.unitGap}{t.unitMin}</span>
                      <div className="w-full max-w-[18px] bg-white/[0.06] rounded-t-lg h-20 flex items-end justify-center overflow-hidden">
                        {item.frozen && item.mins === 0 && <Snowflake className="w-3 h-3 mb-1 text-sky-300" aria-label={t.freezeTitle} />}
                        <div style={{ height: `${heightPercent}%` }} className={`w-full rounded-t-lg transition-all duration-500 ${item.isToday ? 'bg-white shadow-[0_0_15px_rgba(255,255,255,0.4)]' : 'bg-white/30'}`}></div>
                      </div>
                      <span className={`text-[10px] font-bold uppercase ${item.isToday ? currentAura.text : 'text-slate-400'}`}>{item.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <InsightsSection
              t={t}
              lang={lang}
              aura={currentAura}
              history={focusHistory}
              sessions={todaySessions}
              goal={dailyGoal}
              today={todayKey}
              tagHistory={tagHistory}
              items={collectionItems}
              tags={allTags}
              tagIcons={tagIcons}
            />
            <NotifyCard t={t} enabled={notifyOn} permission={notifyPerm} onToggle={toggleNotify} />
            <ReminderCard t={t} prefs={remindPrefs} permission={notifyPerm} onToggle={toggleRemind} onTime={changeRemindTime} />
            {PUSH_ON && <PushCard t={t} on={pushPref.on && notifyPerm === 'granted'} onToggle={togglePush} />}
            <StrictCard t={t} on={strictOn} limitSec={strictLimitSec} onToggle={toggleStrict} />
            <RecapCard
              t={t}
              lastMins={recapMinsOf(lastWeekStart(todayKey))}
              thisMins={recapMinsOf(weekStartKey(todayKey))}
              onOpenLast={() => setRecapWeek(lastWeekStart(todayKey))}
              onOpenThis={() => setRecapWeek(weekStartKey(todayKey))}
            />
            <ShareCardsCard
              t={t}
              ready={{ streak: streakNow > 0, level: true, hours: totalAllMins >= 60 }}
              fresh={shareFresh}
              onOpen={openShare}
            />

            <DataCard
              t={t}
              lang={lang}
              history={focusHistory}
              busy={timerState !== 'idle'}
              getData={() => ({
                state: { lang, focusHistory, todaySessions, tagHistory, customTags, customTagSeq, unlockedAuras, equippedAura, guestXp, guestSpent, streakFreezes, frozenDays, freezeMilestone, dailyGoal, weeklyGoal, exam, unlockedAchievements: unlocked, activeTitle, lifetime, bestStreak },
                collection: { items: collectionItems }
              })}
            />

            <QuestCard title={t.dailyQuests} quests={dailyQuests} claimed={claimedQuests} onClaim={claimQuest} t={t} lang={lang} />
            <QuestCard title={t.weeklyQuests} quests={weeklyQuests} claimed={claimedQuests} onClaim={claimQuest} t={t} lang={lang} />

            <AchievementsCard t={t} lang={lang} stats={achStats} unlocked={unlocked} onOpen={() => setShowAchievements(true)} />

            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md space-y-2.5">
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                {t.badgesTags}
              </span>
              <div className="flex flex-wrap gap-2.5">
                {allTags.map((tag) => {
                  const Icon = tagIcons[tag.id] || Zap;
                  return (
                    <span key={tag.id} className="inline-flex items-center gap-1 text-[10px] text-slate-300">
                      <Icon className="w-3 h-3 text-slate-400" />
                      {tagHistory[tag.id] || 0}{t.unitGap}{t.unitMin}
                    </span>
                  );
                })}
              </div>
            </div>

            <AdSlot lang={lang} />
            <SiteLinks lang={lang} className="pt-1 pb-2" />
          </div>
        )}

        {activeTab === 'rank' && (
          <div className="w-full max-w-sm flex flex-col h-full py-4 animate-in fade-in zoom-in-95 duration-500">
            <h2 className={`text-xs font-bold tracking-[0.3em] uppercase mb-3 text-center ${currentAura.text}`}>{t.leaderboard}</h2>
            <div role="group" aria-label={t.leaderboard} className="grid grid-cols-3 gap-1 p-1 mb-3 rounded-xl bg-white/[0.04] border border-white/10 shrink-0">
              {[['global', t.globalTab], ['friends', t.friendsTab], ['weekly', t.leagueTab]].map(([id, label]) => (
                <button key={id} type="button" aria-pressed={rankView === id} data-testid={`rank-view-${id}`} onClick={() => setRankView(id)} className={`py-1.5 rounded-lg text-[11px] font-bold tracking-wider transition cursor-pointer ${rankView === id ? 'bg-white text-slate-950' : 'text-slate-300 hover:bg-white/10'}`}>
                  {label}
                </button>
              ))}
            </div>

            {rankView === 'weekly' ? (
              <LeaguePanel t={t} lang={lang} aura={currentAura} week={leagueWeek} onWeek={setLeagueWeek} rows={leagueRows} status={leagueStatus === 'idle' ? 'loading' : leagueStatus} selfUid={currentUser?.uid || ''} daysLeft={daysLeftInWeek(todayKey)} loggedIn={Boolean(currentUser)} onLogin={() => setShowAuthModal(true)} />
            ) : rankView === 'friends' ? (
              <div className="flex-1 min-h-0 flex flex-col mb-4">
                <FriendsPanel t={t} lang={lang} aura={currentAura} rows={friendRows} status={friends.status} loggedIn={Boolean(currentUser)} onLogin={() => setShowAuthModal(true)} onAdd={handleAddFriend} onRemove={handleRemoveFriend} onInvite={handleInviteFriend} />
              </div>
            ) : (
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3 mb-4">
              {sortedLeaderboard.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-8">
                  {tx(lang, 'Henüz ligde kimse yok. İlk sen ol!', 'No one on the leaderboard yet. Be the first!', 'Noch niemand in der Bestenliste. Sei der Erste!', 'Hê kes di tabloyê de tune ye. Yekem tu be!', '排行榜上还没有人，来当第一个吧！', 'В рейтинге пока никого нет. Станьте первым!')}
                </p>
              ) : (
                sortedLeaderboard.map((user, idx) => {
                  const league = getLeague(user.xp, lang);
                  const isSelf = Boolean(currentUser && user.uid === currentUser.uid);
                  const rowTitle = titleLabel(isSelf ? activeTitle : user.title, lang);
                  return (
                    <div key={user.uid || idx} className={`flex items-center justify-between p-3.5 rounded-2xl border backdrop-blur-md transition-all ${currentUser && user.uid === currentUser.uid ? `bg-white/10 border-white/25 ${currentAura.glow}` : 'bg-white/[0.03] border-white/5'}`}>
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`text-xs font-bold w-5 text-center shrink-0 ${idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-200' : idx === 2 ? 'text-orange-400' : 'text-slate-400'}`}>
                          {idx + 1}
                        </span>
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.username} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-sm font-medium tracking-wide truncate ${currentUser && user.uid === currentUser.uid ? 'text-white font-bold' : 'text-slate-200'}`}>
                              {user.username}
                            </span>
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${league.cls}`}>
                              {league.icon} {league.name}
                            </span>
                            {(currentUser && user.uid === currentUser.uid ? streakNow : user.streak) > 0 && (
                              <span className="text-[10px] font-bold text-amber-400 shrink-0">
                                🔥{currentUser && user.uid === currentUser.uid ? streakNow : user.streak}
                              </span>
                            )}
                          </div>
                          {(rowTitle || user.bio) && (
                            <span className="text-[10px] text-slate-400 truncate">
                              {rowTitle && <span data-testid="row-title" className="font-semibold text-slate-300">{rowTitle}</span>}
                              {rowTitle && user.bio ? ' · ' : ''}
                              {user.bio}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={`text-xs font-bold tracking-wider tabular-nums shrink-0 ml-2 ${currentUser && user.uid === currentUser.uid ? currentAura.text : 'text-slate-400'}`}>
                        {user.xp} XP
                      </span>
                    </div>
                  );
                })
              )}
            </div>
            )}

            <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-xl shrink-0">
              {!currentUser ? (
                <div className="flex flex-col gap-2.5 text-center">
                  <p className="text-[11px] font-medium text-slate-300">{t.loginTitle}</p>
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="w-full py-2.5 bg-white text-slate-950 font-bold text-xs tracking-wider rounded-xl shadow-xl hover:bg-slate-200 transition cursor-pointer"
                  >
                    {t.loginBtn}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setShowProfileModal(true)}
                    className="flex items-center gap-2.5 hover:opacity-80 transition cursor-pointer bg-transparent border-none p-0 text-left"
                  >
                    <div className="w-7 h-7 rounded-full overflow-hidden bg-white/10 border border-white/15 flex items-center justify-center">
                      {currentUser.avatarUrl ? (
                        <img src={currentUser.avatarUrl} alt={currentUser.username} className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <span className="text-xs font-medium text-slate-300">
                      <strong className="text-white">{currentUser.username}</strong>
                    </span>
                  </button>
                  <button onClick={handleLogout} className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[11px] text-slate-300 transition cursor-pointer">
                    <LogOut className="w-3 h-3" /> {t.logoutBtn}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'store' && (
          <div className="w-full max-w-sm flex flex-col h-full py-4 animate-in fade-in zoom-in-95 duration-500">
            <h2 className={`text-xs font-bold tracking-[0.3em] uppercase mb-4 text-center ${currentAura.text}`}>{t.store}</h2>
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3.5">
              {AURAS_DATA.map((aura) => {
                const isUnlocked = unlockedAuras.includes(aura.id) || Boolean(aura.unlockBy && unlocked[aura.unlockBy]);
                const trialExpire = trialAuras[aura.id];
                const isTrialActive = trialExpire && trialExpire > Date.now();
                const isEquipped = equippedAura === aura.id;
                const buyable = isPurchasable(aura) && !isUnlocked && !isTrialActive;
                const canBuy = buyable && wallet >= aura.cost;
                const prog = progressToCost(wallet, aura.cost);
                const name = auraName(aura);

                return (
                  <div key={aura.id} data-aura={aura.id} className={`flex flex-col p-4 rounded-2xl border backdrop-blur-md transition-all ${isEquipped ? 'bg-white/10 border-white/30' : 'bg-white/[0.03] border-white/5'}`}>
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-3.5 h-3.5 shrink-0 rounded-full ${aura.orb} shadow-[0_0_12px_currentColor] ${aura.text}`}></div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold tracking-wide text-white">{name}</span>
                            <RarityBadge rarity={aura.rarity} lang={lang} />
                          </div>
                          {isTrialActive && <span className="text-[9px] text-amber-400 font-bold tracking-widest mt-0.5">{t.trialActive}</span>}
                        </div>
                      </div>
                      {buyable && (
                        <span className="text-xs font-bold text-slate-300 tracking-wider tabular-nums shrink-0">{aura.cost} XP</span>
                      )}
                    </div>

                    {buyable && !canBuy && (
                      <div className="mb-3 space-y-1">
                        <div
                          role="progressbar"
                          aria-label={name}
                          aria-valuemin={0}
                          aria-valuemax={aura.cost}
                          aria-valuenow={Math.min(wallet, aura.cost)}
                          className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden"
                        >
                          <div style={{ width: `${Math.round(prog.ratio * 100)}%` }} className={`h-full rounded-full transition-all duration-500 ${currentAura.orb}`} />
                        </div>
                        <span className="block text-[10px] text-slate-400 tabular-nums">{fmt(t.auraRemaining, { n: prog.remaining })}</span>
                      </div>
                    )}

                    {isEquipped ? (
                      <button className="w-full py-2 rounded-xl bg-white/[0.06] border border-white/10 text-xs font-semibold tracking-wider text-slate-300 cursor-default">
                        {t.equipped}
                      </button>
                    ) : (isUnlocked || isTrialActive) ? (
                      <button onClick={() => equipAura(aura.id)} className="w-full py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold tracking-wider transition-colors text-white">
                        {t.equip}
                      </button>
                    ) : aura.unlockBy ? (
                      <div className="w-full py-2 rounded-xl bg-white/[0.04] border border-white/10 text-center text-[11px] font-semibold text-slate-400">
                        {fmt(t.auraLockedBy, { name: achievementName(aura.unlockBy, lang) })}
                      </div>
                    ) : canBuy ? (
                      <button
                        onClick={() => buyAura(aura)}
                        className="w-full py-2 rounded-xl border text-xs font-bold tracking-wider transition-colors bg-white text-slate-950 border-white hover:bg-slate-100"
                      >
                        {t.buy}
                      </button>
                    ) : isTrialAvailable() ? (
                      <button
                        onClick={() => startTrialAd(aura)}
                        className="w-full py-2 rounded-xl border text-xs font-bold tracking-wider transition-colors bg-white/5 border-white/15 text-slate-200 hover:bg-white/10"
                      >
                        {t.trialBtn}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {selectedTrialAura && (
          <div role="dialog" aria-modal="true" aria-labelledby="trial-title" className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-sm w-full p-6 flex flex-col items-center text-center shadow-2xl">
              <h3 id="trial-title" className="text-base font-bold text-white mb-2">{fmt(t.adTitle, { aura: auraName(selectedTrialAura).toUpperCase() })}</h3>
              <p className="text-xs text-slate-300 mb-6 leading-relaxed">{t.adDesc}</p>

              {isWatchingAd ? (
                <div className="w-full flex flex-col items-center gap-3 my-2">
                  {!isRealAdConfigured() ? (
                    <>
                      <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                        <div style={{ width: `${adProgress}%` }} className="h-full bg-emerald-400 transition-all duration-100"></div>
                      </div>
                      <span className="text-xs font-mono text-emerald-400">{fmt(t.adPlaying, { p: adProgress })}</span>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-emerald-400 animate-pulse">
                      {tx(lang, 'Reklam yükleniyor...', 'Loading ad...', 'Werbung wird geladen...', 'Reklam tê barkirin...', '广告加载中……', 'Загрузка рекламы...')}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 w-full">
                  <button
                    onClick={() => setSelectedTrialAura(null)}
                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 rounded-2xl font-bold text-xs tracking-wider transition"
                  >
                    {t.cancel}
                  </button>
                  <button
                    onClick={watchAdAndUnlock}
                    className="flex-1 py-3 bg-white text-slate-950 hover:bg-slate-200 rounded-2xl font-bold text-xs tracking-wider transition shadow-lg"
                  >
                    {t.watchAd}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'collection' && (
          <CollectionTab t={t} lang={lang} items={collectionItems} theme={collectionTheme} setTheme={setCollectionTheme} accentClass={currentAura.text} />
        )}

        {activeTab === 'audio' && (
          <div className="w-full max-w-sm flex flex-col h-full py-4 animate-in fade-in zoom-in-95 duration-500">
            <h2 className={`text-xs font-bold tracking-[0.3em] uppercase mb-4 text-center ${currentAura.text}`}>{t.soundEngine}</h2>
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-3.5">

              <div className="p-4 bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-md flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">{t.volume}</span>
                  <span className="text-[10px] font-bold text-slate-300 tabular-nums">{Math.round(volume * 100)}%</span>
                </div>
                <input type="range" min="0" max="2" step="0.05" value={volume} onChange={(e) => handleVolume(Number(e.target.value))} aria-label={t.volume} className="w-full accent-white" />
              </div>

              {[
                { id: 'alpha', title: t.soundAlphaTitle, desc: t.soundAlphaDesc },
                { id: 'rain', title: t.soundRainTitle, desc: t.soundRainDesc },
                { id: 'cosmic', title: t.soundCosmicTitle, desc: t.soundCosmicDesc }
              ].map((sound) => {
                const isPlaying = activeSound === sound.id;
                return (
                  <div key={sound.id} className={`flex items-center justify-between p-4 rounded-2xl border backdrop-blur-md transition-all ${isPlaying ? 'bg-white/10 border-white/30' : 'bg-white/[0.03] border-white/5'}`}>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-white tracking-wide">{sound.title}</span>
                      <span className="text-[10px] text-slate-400 tracking-wider uppercase mt-0.5">{sound.desc}</span>
                    </div>
                    <button
                      onClick={() => playSound(sound.id)}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition border ${isPlaying ? 'bg-white text-slate-950 border-white shadow-lg' : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'}`}
                    >
                      {isPlaying ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                  </div>
                );
              })}

              <AwakeCard t={t} enabled={awakeOn} supported={wakeLockSupported()} onToggle={toggleAwake} />
              <p className="px-1 pb-2 text-[10px] leading-relaxed text-slate-500" data-testid="audio-bg-note">{t.audioBgNote}</p>

            </div>
          </div>
        )}

        {/* Herkese açık sayfa bağlantıları: yalnızca boşta duran odak ekranında, alt menünün hemen üstünde (kısa ekranlarda gizli) */}
        {activeTab === 'focus' && !zenMode && timerState === 'idle' && !isBreak && (
          <SiteLinks lang={lang} hideOnShort className="absolute inset-x-0 bottom-1 z-10" />
        )}
      </main>

      {/* Alt Navigasyon */}
      <nav aria-label={tx(lang, 'Ana menü', 'Main menu', 'Hauptmenü', 'Menûya sereke', '主菜单', 'Главное меню')} className={`py-2.5 flex justify-center z-10 shrink-0 transition-all duration-500 ${zenMode ? 'opacity-0 pointer-events-none translate-y-4' : 'opacity-100'}`}>
        <div className="flex items-center gap-0.5 sm:gap-1 p-1 sm:p-1.5 max-w-full overflow-x-auto no-scrollbar bg-white/[0.03] border border-white/10 rounded-2xl backdrop-blur-2xl shadow-2xl">
          {[
            { id: 'focus', label: t.navFocus },
            { id: 'rooms', label: tx(lang, 'ODALAR', 'ROOMS', 'RÄUME', 'ODE', '房间', 'КОМНАТЫ'), dot: Boolean(roomCode) },
            { id: 'rank', label: t.navRank },
            { id: 'stats', label: t.navStats },
            { id: 'audio', label: t.soundEngine, icon: Music },
            { id: 'store', label: 'AURAS' }
          ].map((item) => {
            const active = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={Icon ? item.label : undefined}
                title={Icon ? item.label : undefined}
                className={`relative shrink-0 rounded-xl transition-all cursor-pointer ${Icon ? 'w-9 h-9 flex items-center justify-center' : 'px-2.5 sm:px-3 py-2.5 text-[10px] sm:text-[11px] font-semibold tracking-wide sm:tracking-wider'} ${active ? 'bg-white/15 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {Icon ? <Icon className="w-4 h-4" aria-hidden="true" /> : item.label}
                {item.dot && <span className="absolute top-1.5 right-1 w-1.5 h-1.5 rounded-full bg-indigo-400" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mola Seçim Penceresi */}
      {showBreakPrompt && (
        <div role="dialog" aria-modal="true" aria-labelledby="break-title" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-sm w-full p-6 flex flex-col items-center text-center shadow-2xl">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 mb-3">
              <Coffee className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 id="break-title" className="text-base font-bold text-white mb-1">
              {tx(lang, 'Seans Tamamlandı!', 'Session Complete!', 'Sitzung abgeschlossen!', 'Seans temam bû!', '专注完成！', 'Сессия завершена!')}
            </h3>
            <p className="text-xs text-slate-300 mb-5 leading-relaxed">
              {tx(lang, 'Kısa bir mola verip zihnini dinlendirmek ister misin?', 'Want to take a short break to recharge?', 'Möchtest du eine kurze Pause machen, um neue Energie zu tanken?', 'Tu dixwazî navberekê kurt bidî û enerjiya xwe vegerînî?', '要不要短暂休息一下，恢复精力？', 'Хотите немного отдохнуть и восстановить силы?')}
            </p>
            <div className="flex items-center gap-2.5 w-full mb-2.5">
              <button
                autoFocus
                onClick={() => startBreak(5)}
                className="flex-1 py-3 bg-emerald-500 text-slate-950 hover:bg-emerald-400 rounded-2xl font-bold text-xs tracking-wider transition cursor-pointer"
              >
                5 {t.unitMin} {tx(lang, 'Mola', 'Break', 'Pause', 'Navber', '休息', 'Перерыв')}
              </button>
              <button
                onClick={() => startBreak(10)}
                className="flex-1 py-3 bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-2xl font-bold text-xs tracking-wider transition cursor-pointer"
              >
                10 {t.unitMin} {tx(lang, 'Mola', 'Break', 'Pause', 'Navber', '休息', 'Перерыв')}
              </button>
            </div>
            <button
              onClick={() => setShowBreakPrompt(false)}
              className="w-full py-2 text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition cursor-pointer"
            >
              {tx(lang, 'Mola Verme', 'No Break', 'Keine Pause', 'Bê Navber', '不休息', 'Без перерыва')}
            </button>
          </div>
        </div>
      )}

      {showQuitConfirm && (
        <div role="alertdialog" aria-modal="true" aria-labelledby="quit-title" className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-sm w-full p-6 flex flex-col items-center text-center shadow-2xl">
            <h3 id="quit-title" className="text-base font-bold text-white mb-2">{t.quitTitle}</h3>
            <p className="text-xs text-slate-300 mb-6 leading-relaxed">{t.quitWarning}</p>
            <div className="flex items-center gap-3 w-full">
              <button onClick={confirmQuit} className="flex-1 py-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 rounded-2xl font-bold text-xs tracking-wider transition cursor-pointer">{t.quit}</button>
              <button autoFocus onClick={cancelQuit} className="flex-1 py-3 bg-white text-slate-950 hover:bg-slate-200 rounded-2xl font-bold text-xs tracking-wider transition shadow-lg cursor-pointer">{t.stay}</button>
            </div>
          </div>
        </div>
      )}

      {recapWeek && recapModel && <RecapModal t={t} model={recapModel} accent={accentFor(equippedAura)} onClose={() => setRecapWeek('')} showToast={showToast} />}
      {shareKind && shareModel && <RecapModal t={t} model={shareModel} accent={accentFor(equippedAura)} onClose={() => setShareKind('')} showToast={showToast} />}

      {showAuthModal && <AuthModal lang={lang} onClose={() => setShowAuthModal(false)} />}

      {updateReady && (
        <div className="fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 pointer-events-none">
          <div role="status" data-testid="update-pill" className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/15 bg-slate-900/95 py-2 pl-4 pr-2 shadow-lg backdrop-blur">
            <span className="text-[12px] font-semibold text-slate-100">{t.updateReady}</span>
            <button type="button" data-testid="update-reload" onClick={() => window.location.reload()} className="rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300">
              {t.updateReload}
            </button>
          </div>
        </div>
      )}

      {showAchievements && (
        <AchievementsModal
          t={t}
          lang={lang}
          stats={achStats}
          unlocked={unlocked}
          activeTitle={activeTitle}
          onTitle={chooseTitle}
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showProfileModal && currentUser && (
        <ProfileModal
          lang={lang}
          user={currentUser}
          xp={xp}
          wallet={wallet}
          titleText={titleLabel(activeTitle, lang)}
          unlockedCount={unlockedAuras.length}
          onUpdateLocal={(updates) => setCurrentUser((prev) => ({ ...prev, ...updates }))}
          presenceOn={presenceOn}
          onPresence={togglePresence}
          onLogout={handleLogout}
          deleteMode={deleteModeOf(auth.currentUser)}
          onDeleteAccount={handleDeleteAccount}
          onClose={() => setShowProfileModal(false)}
        />
      )}

    </div>
  );
}