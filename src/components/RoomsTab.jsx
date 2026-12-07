import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  Plus,
  Search,
  Lock,
  Globe,
  Crown,
  Settings,
  Trash2,
  UserMinus,
  Play,
  Square,
  Coffee,
  Copy,
  Check,
  LogOut,
  Clock,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Target,
  BadgeCheck,
  Radio,
  Flag,
  Ban,
  X
} from 'lucide-react';
import { buildInviteUrl, copyText } from '../lib/invite.js';
import {
  subscribePublicRooms,
  evaluateMemberRule,
  updateRoomSettings,
  kickMembers,
  deleteRoomCompletely,
  subscribeOfficialMembers,
  roomErrorMessage
} from '../services/roomsService.js';
import MemberProfileCard from './MemberProfileCard.jsx';
import ReportDialog from './ReportDialog.jsx';
import { submitReport } from '../services/reportService.js';
import { blockUser, unblockUser } from '../lib/moderation.js';
import { useBlockedIds } from '../lib/useBlocked.js';
import { mt } from '../i18n/moderationText.js';
import { avatarStyle } from '../lib/avatar.js';
import {
  OFFICIAL_ROOMS,
  officialDescription,
  officialName,
  officialRoomsFor,
  officialStats,
  officialRhythm,
  formatClock
} from '../lib/officialRooms.js';
import { tx, decimal, hoursText } from '../i18n/lang.js';
import { roomText } from '../i18n/dataNames.js';

export default function RoomsTab({
  lang,
  currentUser,
  activeRoom,
  roomCode,
  roomMembers,
  roomSyncEnabled,
  onToggleSync,
  accentClass,
  onJoinRoom,
  onCreateRoom,
  onLeaveRoom,
  onRequireAuth,
  onStartHostTimer,
  onStopHostTimer,
  onGoToFocus,
  showToast
}) {

  const [publicRooms, setPublicRooms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'create'
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Oda oluşturma formu
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPublic, setFormPublic] = useState(true);
  const [formMaxMembers, setFormMaxMembers] = useState(10);
  const [formRuleType, setFormRuleType] = useState('none'); // 'none' | 'daily' | 'weekly'
  const [formMinHours, setFormMinHours] = useState(5);
  const [formGrace, setFormGrace] = useState(true);
  const [formAutoKick, setFormAutoKick] = useState(false);

  // Host düzenleme modalı
  const [showEditPanel, setShowEditPanel] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPublic, setEditPublic] = useState(true);
  const [editMax, setEditMax] = useState(10);
  const [editRuleType, setEditRuleType] = useState('none');
  const [editMinHours, setEditMinHours] = useState(5);
  const [editGrace, setEditGrace] = useState(true);
  const [editAutoKick, setEditAutoKick] = useState(false);

  // Host ortak sayaç süresi
  const [hostMins, setHostMins] = useState(25);
  const [nowTick, setNowTick] = useState(Date.now());

  // Resmî odalar: listedeki sayılar için gerçek üyeler (yalnızca giriş yapmış ve odada olmayan kullanıcı) + 30 sn'de bir yenileme
  const [officialReal, setOfficialReal] = useState({});
  const [listTick, setListTick] = useState(Date.now());

  // Üye profil kartı (satıra dokununca)
  const [profileUid, setProfileUid] = useState(null);
  useEffect(() => {
    setProfileUid(null);
  }, [roomCode]);

  // Bildir / Engelle (Google Play kullanıcı içeriği politikası). Engel listesi bu cihazda tutulur.
  const blockedIds = useBlockedIds();
  const [reportTarget, setReportTarget] = useState(null); // { type: 'room' | 'user', id, name }
  const [reportBusy, setReportBusy] = useState(false);
  useEffect(() => {
    setReportTarget(null);
  }, [roomCode]);

  const openReport = (type, id, name) => {
    if (!currentUser?.uid) {
      onRequireAuth?.();
      return;
    }
    setReportTarget({ type, id, name: name || '' });
  };
  const sendReport = async (reason) => {
    if (!reportTarget || reportBusy) return;
    setReportBusy(true);
    try {
      const res = await submitReport(
        { type: reportTarget.type, targetId: reportTarget.id, roomCode: roomCode || '', reason },
        currentUser?.uid
      );
      showToast(mt(lang, res.ok ? 'sent' : res.reason === 'already' ? 'already' : 'failed'));
      if (res.ok || res.reason === 'already') setReportTarget(null);
    } finally {
      setReportBusy(false);
    }
  };
  const handleBlock = (m) => {
    blockUser(m.uid);
    setProfileUid(null);
    showToast(mt(lang, 'blockedToast'));
  };
  const handleUnblock = (m) => {
    unblockUser(m.uid);
    showToast(mt(lang, 'unblockedToast'));
  };

  useEffect(() => {
    const unsub = subscribePublicRooms(setPublicRooms);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser || roomCode) return;
    const unsubs = OFFICIAL_ROOMS.map((r) =>
      subscribeOfficialMembers(r.code, (members) => setOfficialReal((prev) => ({ ...prev, [r.code]: members })))
    );
    return () => unsubs.forEach((u) => u());
  }, [currentUser?.uid, roomCode]);

  useEffect(() => {
    const id = setInterval(() => setListTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (activeRoom?.timer?.status !== 'running' && !activeRoom?.official) return;
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [activeRoom?.timer?.status, activeRoom?.official]);

  const isHost = Boolean(currentUser && activeRoom && activeRoom.hostUid === currentUser.uid);

  const openEdit = () => {
    if (!activeRoom) return;
    setEditName(activeRoom.name || '');
    setEditDesc(activeRoom.description || '');
    setEditPublic(activeRoom.isPublic !== false);
    setEditMax(activeRoom.maxMembers || 10);
    setEditRuleType(activeRoom.ruleType || 'none');
    setEditMinHours(activeRoom.minHours || 5);
    setEditGrace(activeRoom.graceEnabled !== false);
    setEditAutoKick(Boolean(activeRoom.autoKick));
    setShowEditPanel(true);
  };

  const handleSaveEdit = async () => {
    if (!activeRoom) return;
    setBusy(true);
    try {
      await updateRoomSettings(activeRoom.code, {
        name: editName.trim() || activeRoom.name,
        description: editDesc.trim(),
        isPublic: editPublic,
        maxMembers: Math.min(50, Math.max(2, Number(editMax) || 10)),
        ruleType: editRuleType,
        minHours: editRuleType === 'none' ? 0 : Math.max(0.5, Number(editMinHours) || 1),
        graceEnabled: editGrace,
        autoKick: editAutoKick
      });
      setShowEditPanel(false);
      showToast(tx(lang, 'Oda ayarları güncellendi.', 'Room settings updated.', 'Raumeinstellungen aktualisiert.', 'Mîhengên odeyê hatin nûkirin.', '房间设置已更新。', 'Настройки комнаты обновлены.'));
    } catch (err) {
      showToast(roomErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  // Kural ihlali yapan üyeler
  const evaluatedMembers = activeRoom
    ? roomMembers.map((m) => ({
        ...m,
        rule: evaluateMemberRule(m, activeRoom),
        isOnline: Date.now() - (m.lastSeen || 0) < 10 * 60 * 1000
      }))
    : [];

  const violators = evaluatedMembers.filter((m) => m.rule.state === 'below');

  // Bildirme penceresi hem oda içinde hem oda listesinde kullanılır
  const reportDialog = reportTarget ? (
    <ReportDialog
      lang={lang}
      kind={reportTarget.type}
      name={reportTarget.name}
      busy={reportBusy}
      onSubmit={sendReport}
      onClose={() => setReportTarget(null)}
    />
  ) : null;

  // Auto-Kick aktifse host odadayken otomatik temizle
  const autoKickedSigRef = useRef('');
  useEffect(() => {
    if (!isHost || !activeRoom?.autoKick || violators.length === 0) return;
    const sig = violators.map((v) => v.uid).sort().join(',');
    if (sig === autoKickedSigRef.current) return;
    autoKickedSigRef.current = sig;

    const remaining = Math.max(1, roomMembers.length - violators.length);
    kickMembers(
      activeRoom.code,
      violators.map((v) => v.uid),
      'threshold',
      remaining
    )
      .then(() => {
        showToast(
          tx(lang, `Otomatik kural: ${violators.length} kişi sınır altında kaldığı için çıkarıldı.`, `Auto-rule removed ${violators.length} member(s) below threshold.`, `Auto-Regel: ${violators.length} Mitglied(er) unter dem Limit entfernt.`, `Qaîdeya otomatîk: ${violators.length} endam ji ber ku di bin sînor de man hatin derxistin.`, `自动规则：已移出 ${violators.length} 名未达标的成员。`, `Автоправило: удалено участников ниже порога: ${violators.length}.`)
        );
      })
      .catch(console.error);
  }, [isHost, activeRoom?.autoKick, activeRoom?.code, violators.length]);

  const handleKickSingle = async (member) => {
    if (!activeRoom || !isHost) return;
    const remaining = Math.max(1, roomMembers.length - 1);
    await kickMembers(activeRoom.code, [member.uid], 'manual', remaining);
    showToast(tx(lang, `${member.username} odadan çıkarıldı.`, `${member.username} removed.`, `${member.username} wurde entfernt.`, `${member.username} ji odeyê hat derxistin.`, `${member.username} 已被移出房间。`, `Участник ${member.username} удалён из комнаты.`));
  };

  const handleKickAllBelow = async () => {
    if (!activeRoom || !isHost || violators.length === 0) return;
    const remaining = Math.max(1, roomMembers.length - violators.length);
    await kickMembers(
      activeRoom.code,
      violators.map((v) => v.uid),
      'threshold',
      remaining
    );
    showToast(
      tx(lang, `${violators.length} kişi çalışma sınırı altında olduğu için çıkarıldı.`, `Removed ${violators.length} member(s) below limit.`, `${violators.length} Mitglied(er) unter dem Limit entfernt.`, `${violators.length} endam ji ber ku di bin sînor de man hatin derxistin.`, `已移出 ${violators.length} 名低于学习要求的成员。`, `Удалено участников ниже лимита: ${violators.length}.`)
    );
  };

  const handleDeleteRoom = async () => {
    if (!activeRoom || !isHost) return;
    setBusy(true);
    try {
      await deleteRoomCompletely(
        activeRoom.code,
        roomMembers.map((m) => m.uid)
      );
      await onLeaveRoom(true);
      setShowEditPanel(false);
      showToast(tx(lang, 'Oda kapatıldı.', 'Room closed.', 'Raum geschlossen.', 'Ode hate girtin.', '房间已关闭。', 'Комната закрыта.'));
    } finally {
      setBusy(false);
    }
  };

  // Dokunmatik cihazlarda sistem paylaşım sayfası (WhatsApp, Telegram...), diğerlerinde panoya kopyalama.
  // Kopyalama başarısız olursa bağlantı bildirimde gösterilir (kullanıcı elle kopyalayabilsin).
  const handleCopyInvite = async () => {
    if (!roomCode) return;
    const url = buildInviteUrl(window.location.origin, roomCode);
    if (!url) return;
    const touch = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (touch && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'CORE',
          text: tx(lang, `CORE'da benimle birlikte çalış! Oda: #${roomCode}`, `Study with me on CORE! Room: #${roomCode}`, `Lerne mit mir auf CORE! Raum: #${roomCode}`, `Li CORE'ê bi min re bixebite! Ode: #${roomCode}`, `一起在 CORE 上专注学习吧！房间：#${roomCode}`, `Занимайтесь со мной в CORE! Комната: #${roomCode}`),
          url
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    if (ok) {
      setCopied(true);
      showToast(tx(lang, `Davet linki kopyalandı (#${roomCode})`, `Invite link copied (#${roomCode})`, `Einladungslink kopiert (#${roomCode})`, `Girêdana vexwendinê hate kopîkirin (#${roomCode})`, `邀请链接已复制（#${roomCode}）`, `Ссылка-приглашение скопирована (#${roomCode})`));
      setTimeout(() => setCopied(false), 2000);
    } else {
      showToast(url);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBusy(true);
    try {
      await onCreateRoom({
        name: formName,
        description: formDesc,
        isPublic: formPublic,
        maxMembers: formMaxMembers,
        ruleType: formRuleType,
        minHours: formRuleType === 'none' ? 0 : formMinHours,
        graceEnabled: formGrace,
        autoKick: formAutoKick
      });
      setViewMode('list');
      setFormName('');
      setFormDesc('');
    } catch (err) {
      showToast(roomErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleJoinSubmit = async (codeToJoin) => {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    setBusy(true);
    try {
      await onJoinRoom(codeToJoin);
      setJoinCodeInput('');
    } catch (err) {
      showToast(roomErrorMessage(err, lang));
    } finally {
      setBusy(false);
    }
  };

  const formatRuleLabel = (room) => {
    if (!room || room.ruleType === 'none' || !room.minHours) {
      return tx(lang, 'Sınır yok', 'No limit', 'Kein Limit', 'Bê sînor', '无限制', 'Без ограничений');
    }
    return room.ruleType === 'daily'
      ? (tx(lang, `Günde min ${room.minHours}s`, `Min ${room.minHours}h/day`, `Mind. ${decimal(room.minHours, lang)} h/Tag`, `Herî kêm ${decimal(room.minHours, lang)} st/roj`, `每天至少 ${decimal(room.minHours, lang)} 小时`, `Мин. ${decimal(room.minHours, lang)} ч/день`))
      : (tx(lang, `Haftada min ${room.minHours}s`, `Min ${room.minHours}h/wk`, `Mind. ${decimal(room.minHours, lang)} h/Woche`, `Herî kêm ${decimal(room.minHours, lang)} st/hefte`, `每周至少 ${decimal(room.minHours, lang)} 小时`, `Мин. ${decimal(room.minHours, lang)} ч/нед.`));
  };

  const getRoomRemaining = (timer) => {
    if (!timer || timer.status !== 'running' || !timer.startedAt) return null;
    const elapsed = Math.floor((nowTick - timer.startedAt) / 1000);
    const left = Math.max(0, timer.durationMins * 60 - elapsed);
    const m = Math.floor(left / 60);
    const s = left % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // =========================================================
  // 1) AKTİF ODA DASHBOARD (Kullanıcı bir odadaysa)
  // =========================================================
  if (roomCode && activeRoom) {
    const rt = activeRoom.timer;
    const isRoomRunning = rt?.status === 'running';
    const remainingText = getRoomRemaining(rt);
    const isOfficial = Boolean(activeRoom.official);
    const roomDesc = isOfficial ? officialDescription(activeRoom.code, lang) : activeRoom.description;
    const realCount = roomMembers.filter((m) => !m.isBot).length;
    const rhythm = isOfficial ? officialRhythm(nowTick) : null;

    return (
      <div className="w-full max-w-lg flex flex-col h-full py-2 overflow-y-auto pr-1 space-y-3 animate-in fade-in zoom-in-95 duration-300">
        {/* Oda Başlığı ve Aksiyonlar */}
        <div className="p-4 bg-white/[0.04] border border-white/10 rounded-2xl backdrop-blur-xl space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white truncate">{isOfficial ? officialName(activeRoom.code, lang) : activeRoom.name}</h2>
                <span className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-mono text-slate-200">
                  #{activeRoom.code}
                </span>
                {isOfficial ? (
                  <span
                    data-testid="official-chip"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/30 text-[10px] font-bold text-sky-300"
                  >
                    <BadgeCheck className="w-3 h-3" /> {tx(lang, 'RESMÎ', 'OFFICIAL', 'OFFIZIELL', 'FERMÎ', '官方', 'ОФИЦИАЛЬНО')}
                  </span>
                ) : activeRoom.isPublic === false ? (
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                )}
              </div>
              {roomDesc && (
                <p className="text-[11px] text-slate-400 mt-0.5">{roomDesc}</p>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleCopyInvite}
                title={tx(lang, 'Davet Linkini Kopyala', 'Copy Invite Link', 'Einladungslink kopieren', 'Girêdana vexwendinê kopî bike', '复制邀请链接', 'Скопировать ссылку-приглашение')}
                className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/10 text-slate-200 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              {!isOfficial && !isHost && (
                <button
                  data-testid="room-report"
                  onClick={() => openReport('room', activeRoom.code, activeRoom.name)}
                  title={mt(lang, 'reportRoom')}
                  aria-label={mt(lang, 'reportRoom')}
                  className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/10 text-amber-300 transition cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
              {isHost && (
                <button
                  onClick={openEdit}
                  title={tx(lang, 'Odayı Düzenle', 'Edit Room', 'Raum bearbeiten', 'Odeyê serast bike', '编辑房间', 'Изменить комнату')}
                  className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/10 text-slate-200 transition cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => onLeaveRoom(false)}
                title={tx(lang, 'Odadan Ayrıl', 'Leave Room', 'Raum verlassen', 'Ji odeyê derkeve', '离开房间', 'Покинуть комнату')}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
            <span className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-slate-300 flex items-center gap-1">
              <Users className="w-3 h-3" /> {roomMembers.length} / {activeRoom.maxMembers || 10}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-slate-300 flex items-center gap-1">
              <Clock className="w-3 h-3" /> {formatRuleLabel(activeRoom)}
            </span>
            {realCount >= 2 && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> +%15 Grup XP
              </span>
            )}
          </div>
        </div>

        {/* Resmî oda ritmi: her saat 50 dk odak + 10 dk mola (görüntüleme amaçlı; sayaç kendiliğinden başlamaz) */}
        {isOfficial && rhythm && (
          <div className="p-4 bg-white/[0.04] border border-white/10 rounded-2xl backdrop-blur-xl space-y-3" data-testid="rhythm-panel">
            <div className="flex items-center gap-2">
              <Radio className={`w-4 h-4 ${accentClass}`} />
              <span className="text-[11px] font-bold tracking-widest uppercase text-white">
                {tx(lang, 'Oda Ritmi', 'Room Rhythm', 'Raumrhythmus', 'Rîtma Odeyê', '房间节奏', 'Ритм комнаты')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.06] border border-white/15">
              <div>
                <div className={`text-[10px] font-bold uppercase tracking-widest ${rhythm.phase === 'focus' ? 'text-emerald-300' : 'text-sky-300'}`} data-testid="rhythm-phase">
                  {rhythm.phase === 'focus' ? (tx(lang, 'Odak evresi', 'Focus phase', 'Fokusphase', 'Qonaxa fokûsê', '专注阶段', 'Фаза фокуса')) : (tx(lang, 'Mola evresi', 'Break phase', 'Pausenphase', 'Qonaxa navberê', '休息阶段', 'Фаза перерыва'))}
                </div>
                <div className="text-2xl font-bold text-white tabular-nums mt-0.5" data-testid="rhythm-clock">
                  {formatClock(rhythm.remainingSec)}
                </div>
                <div className="text-[10px] text-slate-400">
                  {rhythm.phase === 'focus'
                    ? (tx(lang, 'molaya kalan süre', 'until the break', 'bis zur Pause', 'heya navberê', '距离休息', 'до перерыва'))
                    : (tx(lang, 'yeni odağa kalan süre', 'until the next focus', 'bis zum nächsten Fokus', 'heya fokûsa din', '距离下一轮专注', 'до следующего фокуса'))}
                </div>
              </div>
              <button
                onClick={onGoToFocus}
                className="px-3 py-2 rounded-xl bg-white text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer hover:bg-slate-200 transition shrink-0"
              >
                {tx(lang, 'Sayacı Başlat', 'Start Timer', 'Timer starten', 'Tîmerê dest pê bike', '开始计时', 'Запустить таймер')} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {tx(lang, 'Oda her saat 50 dk odak + 10 dk mola ritmiyle ilerler. Kendi sayacını başlattığında durumun odadaki herkese görünür.', 'The room runs on a 50 min focus + 10 min break rhythm every hour. When you start your own timer, everyone in the room sees your status.', 'Der Raum läuft jede Stunde im Rhythmus 50 Min. Fokus + 10 Min. Pause. Wenn du deinen eigenen Timer startest, sehen alle im Raum deinen Status.', 'Ode her saet bi rîtma 50 xulek fokûs + 10 xulek navber dimeşe. Gava tu tîmerê xwe dest pê bikî, rewşa te ji hemû kesên di odeyê de re xuya dibe.', '房间每小时按「50 分钟专注 + 10 分钟休息」的节奏运行。当你开始自己的计时器时，房间里的所有人都能看到你的状态。', 'Комната каждый час работает в ритме «50 мин фокуса + 10 мин перерыва». Когда вы запускаете свой таймер, ваш статус видят все в комнате.')}
            </p>
          </div>
        )}

        {/* Host Kontrollü Senkron Pomodoro Paneli */}
        {!isOfficial && (
        <div className="p-4 bg-white/[0.04] border border-white/10 rounded-2xl backdrop-blur-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className={`w-4 h-4 ${accentClass}`} />
              <span className="text-[11px] font-bold tracking-widest uppercase text-white">
                {tx(lang, 'Ortak Pomodoro Sayacı', 'Synced Group Timer', 'Synchronisierter Gruppen-Timer', 'Tîmerê Komê yê Hevgirtî', '同步集体计时器', 'Общий синхронный таймер')}
              </span>
            </div>
            <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={roomSyncEnabled}
                onChange={(e) => onToggleSync(e.target.checked)}
                className="accent-white"
              />
              {tx(lang, 'Senkronize Ol', 'Sync', 'Synchronisieren', 'Senkronîze bike', '同步', 'Синхронизировать')}
            </label>
          </div>

          {isRoomRunning && remainingText ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.06] border border-white/15">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                  {rt.phase === 'break'
                    ? (tx(lang, 'ORTAK MOLA DEVAM EDİYOR', 'GROUP BREAK ACTIVE', 'GRUPPENPAUSE LÄUFT', 'NAVBERA KOMÊ BERDEWAM E', '集体休息进行中', 'ИДЁТ ОБЩИЙ ПЕРЕРЫВ'))
                    : (tx(lang, 'ORTAK ODAK DEVAM EDİYOR', 'GROUP FOCUS ACTIVE', 'GRUPPENFOKUS LÄUFT', 'FOKÛSA KOMÊ BERDEWAM E', '集体专注进行中', 'ИДЁТ ОБЩИЙ ФОКУС'))}
                </div>
                <div className="text-2xl font-bold text-white tabular-nums mt-0.5">{remainingText}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={onGoToFocus}
                  className="px-3 py-2 rounded-xl bg-white text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer hover:bg-slate-200 transition"
                >
                  {tx(lang, 'Küreye Geç', 'Open Orb', 'Zur Kugel', 'Biçe Kûreyê', '切换到光球', 'Открыть сферу')} <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {isHost && (
                  <button
                    onClick={onStopHostTimer}
                    className="p-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 cursor-pointer"
                    title={tx(lang, 'Ortak Sayacı Durdur', 'Stop Group Timer', 'Gruppen-Timer stoppen', 'Tîmerê komê bisekinîne', '停止集体计时', 'Остановить общий таймер')}
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                )}
              </div>
            </div>
          ) : isHost ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                {[25, 45, 50, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => setHostMins(m)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${hostMins === m ? 'bg-white/15 border-white/30 text-white' : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'}`}
                  >
                    {m} dk
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onStartHostTimer(hostMins, 'focus')}
                  className="flex-1 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs tracking-wider flex items-center justify-center gap-1.5 hover:bg-slate-200 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {tx(lang, `Herkes İçin ${hostMins} dk Başlat`, `Start ${hostMins}m for All`, `${hostMins} Min. für alle starten`, `Ji bo hemûyan ${hostMins} xulekan dest pê bike`, `为所有人开始 ${hostMins} 分钟`, `Запустить ${hostMins} мин для всех`)}
                </button>
                <button
                  onClick={() => onStartHostTimer(5, 'break')}
                  className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center gap-1.5 hover:bg-emerald-500/25 transition cursor-pointer"
                >
                  <Coffee className="w-3.5 h-3.5" /> 5 dk
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              {tx(lang, `Oda kurucusu (${activeRoom.hostName}) ortak sayacı başlattığında sayacın otomatik olarak senkronlanacak.`, `Your timer will auto-sync once the host (${activeRoom.hostName}) starts a group session.`, `Dein Timer wird automatisch synchronisiert, sobald der Host (${activeRoom.hostName}) eine Gruppensitzung startet.`, `Gava damezrênerê odeyê (${activeRoom.hostName}) seansa komê dest pê bike, tîmerê te bixweber tê senkronîzekirin.`, `房主（${activeRoom.hostName}）开始集体计时后，你的计时器会自动同步。`, `Ваш таймер синхронизируется автоматически, когда организатор (${activeRoom.hostName}) запустит общую сессию.`)}
            </p>
          )}
        </div>
        )}

        {/* Sınır Altında Kalanlar Uyarısı (Sadece Kurucu) */}
        {isHost && activeRoom.ruleType !== 'none' && violators.length > 0 && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-red-200">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                {tx(lang, `${violators.length} üye ${formatRuleLabel(activeRoom)} sınırının altında.`, `${violators.length} member(s) below ${formatRuleLabel(activeRoom)}.`, `${violators.length} Mitglied(er) unter ${formatRuleLabel(activeRoom)}.`, `${violators.length} endam di bin ${formatRuleLabel(activeRoom)} de ne.`, `${violators.length} 名成员未达到要求（${formatRuleLabel(activeRoom)}）。`, `Участников ниже порога (${formatRuleLabel(activeRoom)}): ${violators.length}.`)}
              </span>
            </div>
            <button
              onClick={handleKickAllBelow}
              className="px-3 py-1.5 rounded-xl bg-red-500 text-white font-bold text-[11px] hover:bg-red-400 transition shrink-0 cursor-pointer"
            >
              {tx(lang, 'Hepsini Çıkar', 'Remove All', 'Alle entfernen', 'Hemûyan derxe', '全部移出', 'Удалить всех')}
            </button>
          </div>
        )}

        {/* Üye Listesi */}
        <div className="space-y-2 pb-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">
              {tx(lang, 'Oda Üyeleri', 'Room Members', 'Raummitglieder', 'Endamên Odeyê', '房间成员', 'Участники комнаты')} ({evaluatedMembers.length})
            </span>
          </div>

          {evaluatedMembers.map((m) => (
            !m.isBot && m.uid !== currentUser?.uid && blockedIds.includes(m.uid) ? (
              <div
                key={m.uid}
                data-testid="member-row-blocked"
                className="p-3 rounded-2xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 text-xs text-slate-400">
                  <Ban className="w-3.5 h-3.5 shrink-0" /> {mt(lang, 'blockedUser')}
                </span>
                <button
                  type="button"
                  data-testid="member-unblock"
                  onClick={() => handleUnblock(m)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-bold text-slate-200 transition cursor-pointer"
                >
                  {mt(lang, 'unblock')}
                </button>
              </div>
            ) : (
            <div
              key={m.uid}
              data-testid="member-row"
              data-bot={m.isBot ? '1' : '0'}
              className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2"
            >
              <button
                type="button"
                data-testid="member-open"
                aria-label={tx(lang, `${m.username} profilini aç`, `Open ${m.username}'s profile`, `Profil von ${m.username} öffnen`, `Profîla ${m.username} veke`, `打开 ${m.username} 的资料`, `Открыть профиль ${m.username}`)}
                onClick={() => setProfileUid(m.uid)}
                className="flex flex-1 items-center gap-2.5 min-w-0 text-left cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                <div
                  style={m.avatarUrl ? undefined : avatarStyle(m.uid)}
                  className={`w-9 h-9 rounded-full overflow-hidden bg-white/10 border flex items-center justify-center shrink-0 ${m.status === 'running' ? 'border-emerald-400 ring-2 ring-emerald-400/30' : 'border-white/15'}`}
                >
                  {m.avatarUrl ? (
                    <img src={m.avatarUrl} alt={m.username} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-bold text-white/90">
                      {(m.username || 'U')[0].toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-white truncate">{m.username}</span>
                    {m.isBot && (
                      <span
                        data-testid="house-chip"
                        title={tx(lang, 'CORE çalışma arkadaşı (otomatik hesap)', 'CORE study buddy (automated account)', 'CORE-Lernpartner (automatisches Konto)', 'Hevalê xwendinê yê CORE (hesabê otomatîk)', 'CORE 学习伙伴（自动账号）', 'Партнёр по учёбе CORE (автоматический аккаунт)')}
                        className="inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 shrink-0"
                      >
                        <Sparkles className="w-2.5 h-2.5" /> CORE
                      </span>
                    )}
                    {m.uid === activeRoom.hostUid && (
                      <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                    )}
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                        m.status === 'running'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : m.status === 'break'
                            ? 'bg-sky-500/20 text-sky-300'
                            : m.isOnline
                              ? 'bg-white/10 text-slate-300'
                              : 'bg-white/5 text-slate-500'
                      }`}
                    >
                      {m.status === 'running'
                        ? (tx(lang, 'Odaklanıyor', 'Focusing', 'Fokussiert', 'Fokûs dike', '专注中', 'В фокусе'))
                        : m.status === 'break'
                          ? (tx(lang, 'Molada', 'Break', 'In der Pause', 'Di navberê de', '休息中', 'На перерыве'))
                          : m.isOnline
                            ? (tx(lang, 'Hazır', 'Online', 'Online', 'Amade', '在线', 'В сети'))
                            : (tx(lang, 'Çevrimdışı', 'Offline', 'Offline', 'Negirêdayî', '离线', 'Не в сети'))}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5 flex-wrap">
                    <span>
                      {tx(lang, 'Bugün', 'Today', 'Heute', 'Îro', '今天', 'Сегодня')}: <strong className="text-slate-200">{hoursText(m.rule.todayHours, lang)}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      {tx(lang, 'Haftalık', 'Weekly', 'Wöchentlich', 'Hefteyî', '本周', 'За неделю')}: <strong className="text-slate-200">{hoursText(m.rule.weeklyHours, lang)}</strong>
                    </span>
                    {m.task && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5 text-slate-300 truncate max-w-[130px]">
                          <Target className="w-2.5 h-2.5 text-emerald-400 shrink-0" /> {m.task}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                {activeRoom.ruleType !== 'none' && m.rule.state === 'below' && (
                  <span className="px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/30 text-[9px] font-bold text-red-300">
                    {tx(lang, 'Sınır Altı', 'Below', 'Unter Limit', 'Di bin sînor de', '未达标', 'Ниже нормы')}
                  </span>
                )}
                {activeRoom.ruleType !== 'none' && m.rule.state === 'grace' && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/25 text-[9px] font-bold text-amber-300">
                    {tx(lang, 'Yeni', 'Grace', 'Neu', 'Nû', '新成员', 'Новичок')}
                  </span>
                )}
                {activeRoom.ruleType !== 'none' && m.rule.state === 'ok' && (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                )}

                {isHost && m.uid !== activeRoom.hostUid && (
                  <button
                    onClick={() => handleKickSingle(m)}
                    title={tx(lang, 'Odadan Çıkar', 'Kick Member', 'Mitglied entfernen', 'Endam derxe', '移出成员', 'Удалить участника')}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition cursor-pointer"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            )
          ))}
          {isOfficial && (
            <p className="px-1 pt-1 text-[10px] text-slate-500 leading-relaxed" data-testid="room-note">
              {tx(lang, 'CORE rozetli üyeler CORE\'un otomatik çalışma arkadaşlarıdır; gerçek kişilerle birlikte görünür. Grup XP bonusu yalnızca gerçek üyeler için geçerlidir.', 'Members with the CORE badge are CORE\'s automated study buddies, shown alongside real people. The group XP bonus counts real members only.', 'Mitglieder mit dem CORE-Abzeichen sind die automatischen Lernpartner von CORE und werden neben echten Personen angezeigt. Der Gruppen-XP-Bonus gilt nur für echte Mitglieder.', 'Endamên bi nîşana CORE hevalên xwendinê yên otomatîk ên CORE ne û li kêleka kesên rast têne nîşandan. Bonusa XP ya komê tenê ji bo endamên rast derbasdar e.', '带有 CORE 标识的成员是 CORE 的自动学习伙伴，与真实用户一同显示。集体 XP 加成只计算真实成员。', 'Участники со значком CORE — автоматические партнёры по учёбе от CORE; они отображаются рядом с реальными людьми. Групповой бонус XP учитывает только реальных участников.')}
            </p>
          )}
        </div>

        {/* Üye profil kartı */}
        {profileUid && evaluatedMembers.find((x) => x.uid === profileUid) && (
          <MemberProfileCard
            member={evaluatedMembers.find((x) => x.uid === profileUid)}
            lang={lang}
            viewerUid={currentUser?.uid || ''}
            onReport={(m) => openReport('user', m.uid, m.username)}
            onBlock={handleBlock}
            onClose={() => setProfileUid(null)}
          />
        )}

        {reportDialog}

        {/* Kurucu Düzenleme Modalı */}
        {showEditPanel && isHost && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xl flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/15 rounded-3xl max-w-md w-full p-5 space-y-3.5 max-h-[90dvh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {tx(lang, 'Oda Ayarlarını Düzenle', 'Edit Room Settings', 'Raumeinstellungen bearbeiten', 'Mîhengên Odeyê Serast Bike', '编辑房间设置', 'Настройки комнаты')}
                </h3>
                <button onClick={() => setShowEditPanel(false)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold">{tx(lang, 'Oda Adı', 'Room Name', 'Raumname', 'Navê Odeyê', '房间名称', 'Название комнаты')}</label>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={40}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-white/30"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold">{tx(lang, 'Açıklama', 'Description', 'Beschreibung', 'Danasîn', '简介', 'Описание')}</label>
                  <input
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    maxLength={80}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none focus:border-white/30"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold">{tx(lang, 'Kişi Sınırı', 'Max Members', 'Max. Mitglieder', 'Herî zêde endam', '人数上限', 'Максимум участников')}</label>
                    <input
                      type="number"
                      min={2}
                      max={50}
                      value={editMax}
                      onChange={(e) => setEditMax(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold">{tx(lang, 'Görünürlük', 'Visibility', 'Sichtbarkeit', 'Xuyabûn', '可见性', 'Видимость')}</label>
                    <button
                      type="button"
                      onClick={() => setEditPublic(!editPublic)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-semibold cursor-pointer"
                    >
                      {editPublic ? (tx(lang, 'Herkese Açık', 'Public', 'Öffentlich', 'Giştî', '公开', 'Публичная')) : (tx(lang, 'Gizli (Kodla)', 'Private', 'Privat (mit Code)', 'Taybet (bi kodê)', '私密（需房间码）', 'Закрытая (по коду)'))}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] text-slate-400 uppercase font-bold">{tx(lang, 'Çalışma Sınırı', 'Study Rule', 'Lernregel', 'Qaîdeya Xebatê', '学习要求', 'Правило по занятиям')}</label>
                    <select
                      value={editRuleType}
                      onChange={(e) => setEditRuleType(e.target.value)}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-800 border border-white/10 text-white outline-none"
                    >
                      <option value="none">{tx(lang, 'Sınır Yok', 'No Limit', 'Kein Limit', 'Bê Sînor', '无限制', 'Без ограничений')}</option>
                      <option value="daily">{tx(lang, 'Günlük Ortalama', 'Daily Average', 'Tagesdurchschnitt', 'Navînîya Rojane', '日均', 'Среднее в день')}</option>
                      <option value="weekly">{tx(lang, 'Haftalık Toplam', 'Weekly Total', 'Wochensumme', 'Giştîya Hefteyî', '每周总计', 'Итого за неделю')}</option>
                    </select>
                  </div>
                  {editRuleType !== 'none' && (
                    <div>
                      <label className="text-[10px] text-slate-400 uppercase font-bold">
                        {tx(lang, 'Minimum Saat', 'Min Hours', 'Mindeststunden', 'Herî Kêm Saet', '最少小时数', 'Минимум часов')}
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min={0.5}
                        max={100}
                        value={editMinHours}
                        onChange={(e) => setEditMinHours(e.target.value)}
                        className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
                      />
                    </div>
                  )}
                </div>

                {editRuleType !== 'none' && (
                  <div className="space-y-2 pt-1">
                    <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                      <span className="text-slate-300">{tx(lang, 'Yeni üyelere 24s süre tanı', '24h grace period for new members', '24 Std. Schonfrist für neue Mitglieder', '24 saet mohlet ji endamên nû re', '给新成员 24 小时宽限期', 'Дать новичкам 24 часа на адаптацию')}</span>
                      <input type="checkbox" checked={editGrace} onChange={(e) => setEditGrace(e.target.checked)} className="accent-white" />
                    </label>
                    <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                      <span className="text-slate-300">{tx(lang, 'Sınır altındakileri otomatik çıkar', 'Auto-kick below threshold', 'Unter dem Limit automatisch entfernen', 'Yên di bin sînor de bixweber derxe', '自动移出未达标的成员', 'Автоматически удалять не выполнивших норму')}</span>
                      <input type="checkbox" checked={editAutoKick} onChange={(e) => setEditAutoKick(e.target.checked)} className="accent-red-400" />
                    </label>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={busy}
                  className="flex-1 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs cursor-pointer hover:bg-slate-200 transition"
                >
                  {tx(lang, 'Değişiklikleri Kaydet', 'Save Changes', 'Änderungen speichern', 'Guhertinan hilîne', '保存更改', 'Сохранить изменения')}
                </button>
                <button
                  onClick={handleDeleteRoom}
                  disabled={busy}
                  title={tx(lang, 'Odayı Tamamen Kapat', 'Delete Room', 'Raum löschen', 'Odeyê Bi Temamî Bigire', '彻底关闭房间', 'Закрыть комнату навсегда')}
                  className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 hover:bg-red-500/25 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================
  // 2) ODALAR KEŞFET & OLUŞTURMA SAYFASI (Odada değilken)
  // =========================================================
  const matchesSearch = (r) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      (r.name || '').toLowerCase().includes(q) ||
      (r.description || '').toLowerCase().includes(q) ||
      (r.code || '').toLowerCase().includes(q)
    );
  };
  const filteredOfficial = officialRoomsFor(lang).filter((r) =>
    matchesSearch({ name: officialName(r.code, lang), description: roomText(r.code, 'desc', r.desc, lang), code: r.code })
  );
  const listRhythm = officialRhythm(listTick);

  const filteredRooms = publicRooms.filter((r) => matchesSearch(r) && !blockedIds.includes(r.hostUid));

  return (
    <div className="w-full max-w-lg flex flex-col h-full py-2 overflow-y-auto pr-1 space-y-3.5 animate-in fade-in zoom-in-95 duration-300">
      <div className="flex items-center justify-between">
        <h2 className={`text-xs font-bold tracking-[0.3em] uppercase ${accentClass}`}>
          {tx(lang, 'ODAK ODALARI', 'FOCUS ROOMS', 'FOKUS-RÄUME', 'ODEYÊN FOKÛSÊ', '专注房间', 'КОМНАТЫ ФОКУСА')}
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setViewMode(viewMode === 'create' ? 'list' : 'create')}
            className="px-3 py-1.5 rounded-xl bg-white text-slate-950 font-bold text-[11px] flex items-center gap-1 hover:bg-slate-200 transition cursor-pointer"
          >
            {viewMode === 'create' ? (
              <>{tx(lang, 'Listeye Dön', 'Back to List', 'Zurück zur Liste', 'Vegere lîsteyê', '返回列表', 'К списку')}</>
            ) : (
              <><Plus className="w-3.5 h-3.5" /> {tx(lang, 'Oda Kur', 'Create', 'Erstellen', 'Çêbike', '创建房间', 'Создать')}</>
            )}
          </button>
        </div>
      </div>

      {viewMode === 'create' ? (
        <form
          onSubmit={handleCreateSubmit}
          className="p-4 bg-white/[0.04] border border-white/10 rounded-2xl backdrop-blur-xl space-y-3 text-xs"
        >
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-bold">
              {tx(lang, 'Oda Adı', 'Room Name', 'Raumname', 'Navê Odeyê', '房间名称', 'Название комнаты')}
            </label>
            <input
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              maxLength={40}
              placeholder={tx(lang, 'Örn: Gece Kuşları • B1-B2 Almanca', 'e.g. Deep Work Club', 'z. B. Nachteulen-Club', 'Mînak: Çûkên Şevê • Almanî B1-B2', '例如：夜猫子 • 德语 B1-B2', 'Напр.: Совы • Немецкий B1–B2')}
              className="w-full mt-1 px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 outline-none focus:border-white/30"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 uppercase font-bold">
              {tx(lang, 'Kısa Açıklama (Opsiyonel)', 'Description (Optional)', 'Kurzbeschreibung (optional)', 'Danasîna Kurt (Bijarte)', '简介（可选）', 'Описание (необязательно)')}
            </label>
            <input
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              maxLength={80}
              placeholder={tx(lang, 'Örn: Günde 5 saat altı elenir, ortak 50/10 pomodoro', 'e.g. Min 5h/day, synced 50/10', 'z. B. Mind. 5 h/Tag, synchron 50/10', 'Mînak: Rojê herî kêm 5 saet, 50/10 hevpar', '例如：每天至少 5 小时，同步 50/10 番茄钟', 'Напр.: от 5 ч в день, общий помодоро 50/10')}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 outline-none focus:border-white/30"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] text-slate-400 uppercase font-bold">
                {tx(lang, 'Kişi Sınırı', 'Capacity', 'Kapazität', 'Sînorê Kesan', '人数上限', 'Вместимость')}
              </label>
              <input
                type="number"
                min={2}
                max={50}
                value={formMaxMembers}
                onChange={(e) => setFormMaxMembers(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 uppercase font-bold">
                {tx(lang, 'Listede Görünsün mü?', 'Visibility', 'In der Liste sichtbar?', 'Di lîsteyê de xuya bibe?', '是否在列表中显示？', 'Показывать в списке?')}
              </label>
              <button
                type="button"
                onClick={() => setFormPublic(!formPublic)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {formPublic ? (
                  <><Globe className="w-3.5 h-3.5 text-emerald-400" /> {tx(lang, 'Herkese Açık', 'Public', 'Öffentlich', 'Giştî', '公开', 'Публичная')}</>
                ) : (
                  <><Lock className="w-3.5 h-3.5 text-slate-400" /> {tx(lang, 'Sadece Kodla', 'Private', 'Nur mit Code', 'Tenê bi kodê', '仅凭房间码加入', 'Только по коду')}</>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[10px] text-slate-400 uppercase font-bold">
                {tx(lang, 'Çalışma Sınırı', 'Minimum Study Rule', 'Mindest-Lernregel', 'Qaîdeya Xebata Herî Kêm', '最低学习要求', 'Минимальная норма занятий')}
              </label>
              <select
                value={formRuleType}
                onChange={(e) => setFormRuleType(e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-white outline-none"
              >
                <option value="none">{tx(lang, 'Sınır Yok', 'No Limit', 'Kein Limit', 'Bê Sînor', '无限制', 'Без ограничений')}</option>
                <option value="daily">{tx(lang, 'Günlük Ortalama', 'Daily Average', 'Tagesdurchschnitt', 'Navînîya Rojane', '日均', 'Среднее в день')}</option>
                <option value="weekly">{tx(lang, 'Haftalık Toplam', 'Weekly Total', 'Wochensumme', 'Giştîya Hefteyî', '每周总计', 'Итого за неделю')}</option>
              </select>
            </div>

            {formRuleType !== 'none' && (
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold">
                  {formRuleType === 'daily'
                    ? (tx(lang, 'Min Saat / Gün', 'Min Hours / Day', 'Mind. Stunden / Tag', 'Herî kêm saet / roj', '每天最少小时数', 'Мин. часов в день'))
                    : (tx(lang, 'Min Saat / Hafta', 'Min Hours / Week', 'Mind. Stunden / Woche', 'Herî kêm saet / hefte', '每周最少小时数', 'Мин. часов в неделю'))}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  max={100}
                  value={formMinHours}
                  onChange={(e) => setFormMinHours(e.target.value)}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white outline-none"
                />
              </div>
            )}
          </div>

          {formRuleType !== 'none' && (
            <div className="space-y-2">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                <span className="text-slate-300">{tx(lang, 'Yeni üyelere 24 saat süre tanı', '24h grace period for new joiners', '24 Std. Schonfrist für Neueinsteiger', '24 saet mohlet ji tevlîbûyînên nû re', '给新加入的成员 24 小时宽限期', 'Дать новым участникам 24 часа на адаптацию')}</span>
                <input type="checkbox" checked={formGrace} onChange={(e) => setFormGrace(e.target.checked)} className="accent-white" />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                <span className="text-slate-300">{tx(lang, 'Sınır altındakileri otomatik çıkar', 'Auto-kick below limit', 'Unter dem Limit automatisch entfernen', 'Yên di bin sînor de bixweber derxe', '自动移出未达标的成员', 'Автоматически удалять не выполнивших норму')}</span>
                <input type="checkbox" checked={formAutoKick} onChange={(e) => setFormAutoKick(e.target.checked)} className="accent-red-400" />
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-white text-slate-950 font-bold text-xs tracking-wider hover:bg-slate-200 transition cursor-pointer"
          >
            {busy ? (tx(lang, 'Kuruluyor...', 'Creating...', 'Wird erstellt...', 'Tê çêkirin...', '创建中……', 'Создание...')) : (tx(lang, 'Odayı Oluştur ve Gir', 'Create & Enter Room', 'Raum erstellen und betreten', 'Odeyê çêbike û têkeve', '创建并进入房间', 'Создать и войти'))}
          </button>
        </form>
      ) : (
        <>
          {/* Kod ile Katıl + Arama */}
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10">
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tx(lang, 'Oda ara...', 'Search rooms...', 'Räume suchen...', 'Odeyan bigere...', '搜索房间……', 'Поиск комнат...')}
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>

            <div className="flex items-center gap-1">
              <input
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value)}
                maxLength={8}
                placeholder={tx(lang, 'Kod', 'Code', 'Code', 'Kod', '房间码', 'Код')}
                className="w-20 px-2.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white text-center font-mono placeholder-slate-500 outline-none"
              />
              <button
                onClick={() => joinCodeInput.trim() && handleJoinSubmit(joinCodeInput)}
                disabled={busy || !joinCodeInput.trim()}
                className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
              >
                {tx(lang, 'Gir', 'Join', 'Beitreten', 'Tevlî bibe', '进入', 'Войти')}
              </button>
            </div>
          </div>

          {/* Resmî odalar */}
          {filteredOfficial.length > 0 && (
            <div className="space-y-2.5">
              <div className="px-1 text-[10px] font-bold tracking-widest uppercase text-slate-400">
                {tx(lang, 'Resmî Odalar', 'Official Rooms', 'Offizielle Räume', 'Odeyên Fermî', '官方房间', 'Официальные комнаты')}
              </div>
              {filteredOfficial.map((room) => {
                const st = officialStats(room.code, listTick, officialReal[room.code] || []);
                return (
                  <div
                    key={room.code}
                    data-testid="official-room"
                    data-code={room.code}
                    className="p-4 rounded-2xl bg-white/[0.05] border border-sky-400/20 hover:border-sky-400/40 transition flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white truncate">{officialName(room.code, lang)}</span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-400/30 text-[9px] font-bold text-sky-300">
                            <BadgeCheck className="w-3 h-3" /> {tx(lang, 'RESMÎ', 'OFFICIAL', 'OFFIZIELL', 'FERMÎ', '官方', 'ОФИЦИАЛЬНО')}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md border text-[9px] font-bold ${listRhythm.phase === 'focus' ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-300' : 'bg-sky-500/15 border-sky-500/30 text-sky-300'}`}
                          >
                            {listRhythm.phase === 'focus' ? (tx(lang, 'ODAK', 'FOCUS', 'FOKUS', 'FOKÛS', '专注', 'ФОКУС')) : (tx(lang, 'MOLA', 'BREAK', 'PAUSE', 'NAVBER', '休息', 'ПЕРЕРЫВ'))}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{roomText(room.code, 'desc', room.desc, lang)}</p>
                      </div>

                      <button
                        disabled={busy}
                        onClick={() => handleJoinSubmit(room.code)}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer bg-white text-slate-950 hover:bg-slate-200"
                      >
                        {tx(lang, 'Katıl', 'Join', 'Beitreten', 'Tevlî bibe', '加入', 'Вступить')}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                      <span className="inline-flex items-center gap-1 text-slate-300 font-semibold" data-testid="official-count">
                        <Users className="w-3 h-3" /> {st.total}
                      </span>
                      <span>•</span>
                      <span className="text-emerald-300" data-testid="official-running">
                        {tx(lang, `${st.running} odakta`, `${st.running} focusing`, `${st.running} im Fokus`, `${st.running} fokûs dikin`, `${st.running} 人专注中`, `В фокусе: ${st.running}`)}
                      </span>
                      {st.onBreak > 0 && (
                        <>
                          <span>•</span>
                          <span className="text-sky-300">{tx(lang, `${st.onBreak} molada`, `${st.onBreak} on break`, `${st.onBreak} in der Pause`, `${st.onBreak} di navberê de ne`, `${st.onBreak} 人休息中`, `На перерыве: ${st.onBreak}`)}</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Topluluk (kullanıcı) odaları */}
          {(filteredOfficial.length > 0 || filteredRooms.length > 0) && (
            <div className="px-1 text-[10px] font-bold tracking-widest uppercase text-slate-400">
              {tx(lang, 'Topluluk Odaları', 'Community Rooms', 'Community-Räume', 'Odeyên Civakê', '社区房间', 'Комнаты сообщества')}
            </div>
          )}
          <div className="space-y-2.5 pb-2">
            {filteredRooms.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white/[0.02] border border-white/10 text-xs text-slate-400 space-y-2">
                <p>{tx(lang, 'Henüz kullanıcı tarafından açılmış bir oda yok.', 'No community rooms yet.', 'Noch keine Community-Räume.', 'Hê odeyên civakê tune ne.', '还没有用户创建的房间。', 'Пользователи пока не создали ни одной комнаты.')}</p>
                <button
                  onClick={() => setViewMode('create')}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold cursor-pointer"
                >
                  {tx(lang, 'İlk Odayı Sen Kur', 'Create the First Room', 'Erstelle den ersten Raum', 'Odeya yekem tu çêbike', '创建第一个房间', 'Создайте первую комнату')}
                </button>
              </div>
            ) : (
              filteredRooms.map((room) => {
                const count = room.memberCount || 0;
                const maxCap = room.maxMembers || 10;
                const isFull = count >= maxCap;
                const running = room.timer?.status === 'running';

                return (
                  <div
                    key={room.code}
                    className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition flex flex-col gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white truncate">{room.name}</span>
                          {running && (
                            <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/30 text-[9px] font-bold text-emerald-300 animate-pulse">
                              {room.timer?.phase === 'break' ? 'MOLA' : 'CANLI'}
                            </span>
                          )}
                        </div>
                        {room.description && (
                          <p className="text-[11px] text-slate-400 mt-0.5 truncate">{room.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {room.hostUid !== currentUser?.uid && (
                          <button
                            type="button"
                            data-testid="list-room-report"
                            onClick={() => openReport('room', room.code, room.name)}
                            title={mt(lang, 'reportRoom')}
                            aria-label={mt(lang, 'reportRoom')}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 transition cursor-pointer"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          disabled={busy || isFull}
                          onClick={() => handleJoinSubmit(room.code)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer ${
                            isFull
                              ? 'bg-white/5 text-slate-500 cursor-not-allowed'
                              : 'bg-white text-slate-950 hover:bg-slate-200'
                          }`}
                        >
                          {isFull ? (tx(lang, 'Dolu', 'Full', 'Voll', 'Tije', '已满', 'Заполнена')) : (tx(lang, 'Katıl', 'Join', 'Beitreten', 'Tevlî bibe', '加入', 'Вступить'))}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                      <span className="inline-flex items-center gap-1 text-slate-300 font-semibold">
                        <Users className="w-3 h-3" /> {count}/{maxCap}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatRuleLabel(room)}
                      </span>
                      <span>•</span>
                      <span className="truncate">
                        <Crown className="w-3 h-3 inline mr-0.5 text-amber-400" />
                        {room.hostName}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
      {reportDialog}
    </div>
  );
}