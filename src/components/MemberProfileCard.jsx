import React, { useEffect, useRef, useState } from 'react';
import { X, Sparkles, Target, Trophy, Clock, Palette, Flag, Ban } from 'lucide-react';
import { memberProfile } from '../lib/officialRooms.js';
import { fetchPublicProfile } from '../services/coreSync.js';
import { avatarStyle } from '../lib/avatar.js';
import { levelFromXp } from '../lib/wallet.js';
import { cleanTitle, titleLabel } from '../lib/achievements.js';
import { getLeague } from '../services/coreFeatures.js';
import { AURAS_DATA } from '../data/auras.js';
import { tx, formatNumber, hoursText } from '../i18n/lang.js';
import { auraLabelOf } from '../i18n/dataNames.js';
import { mt } from '../i18n/moderationText.js';

// Oda üyesi profil kartı. Gerçek üyelerde yalnızca gizlilik bildiriminde "herkese açık" denen alanlar gösterilir
// (kullanıcı adı, fotoğraf, hedef metni, XP, seri, unvan). CORE'un otomatik çalışma arkadaşlarında aynı alanlar
// kimlikten türetilir ve kart açıkça "otomatik hesap" der.
const cache = new Map(); // uid -> herkese açık profil (oturum boyunca; sayfa yenilenince sıfırlanır)

export default function MemberProfileCard({ member, lang = 'tr', viewerUid = '', onReport, onBlock, onClose }) {
  const closeRef = useRef(null);
  const isAuto = Boolean(member?.isBot);

  // Otomatik üyeler için profil yerelde türetilir; gerçek üyeler için bir kez Firestore'dan okunur.
  const [remote, setRemote] = useState(() => (!isAuto && member?.uid ? cache.get(member.uid) ?? undefined : null));
  useEffect(() => {
    if (isAuto || !member?.uid) return undefined;
    if (cache.has(member.uid)) {
      setRemote(cache.get(member.uid));
      return undefined;
    }
    let alive = true;
    setRemote(undefined); // yükleniyor
    fetchPublicProfile(member.uid).then((p) => {
      if (p) cache.set(member.uid, p);
      if (alive) setRemote(p);
    });
    return () => {
      alive = false;
    };
  }, [isAuto, member?.uid]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!member) return null;

  const auto = isAuto ? memberProfile(member.uid, lang) : null;
  const loading = !isAuto && remote === undefined;
  const info = isAuto ? auto : remote; // { bio, xp, streak, activeTitle|titleId, auraId (yalnızca otomatik), avatarUrl? }

  const name = member.username || (isAuto ? '' : remote?.displayName) || (tx(lang, 'Üye', 'Member', 'Mitglied', 'Endam', '成员', 'Участник'));
  const avatarUrl = member.avatarUrl || info?.avatarUrl || '';
  const xp = info ? Math.max(0, Math.floor(Number(info.xp) || 0)) : 0;
  const streak = info ? Math.max(0, Math.floor(Number(info.streak) || 0)) : 0;
  const titleId = info ? cleanTitle(isAuto ? info.titleId : info.activeTitle) : '';
  const title = titleId ? titleLabel(titleId, lang) : '';
  const aura = isAuto && info ? AURAS_DATA.find((a) => a.id === info.auraId) : null; // aura gizlilik bildiriminde herkese açık sayılmıyor: gerçek üyelerde gösterilmez
  const league = getLeague(xp, lang);
  const bio = info?.bio || '';

  const status = member.status;
  const statusLabel =
    status === 'running'
      ? tx(lang, 'Odaklanıyor', 'Focusing', 'Fokussiert', 'Fokûs dike', '专注中', 'В фокусе')
      : status === 'break'
        ? tx(lang, 'Molada', 'Break', 'In der Pause', 'Di navberê de', '休息中', 'На перерыве')
        : member.isOnline
          ? tx(lang, 'Hazır', 'Online', 'Online', 'Amade', '在线', 'В сети')
          : tx(lang, 'Çevrimdışı', 'Offline', 'Offline', 'Negirêdayî', '离线', 'Не в сети');
  const statusCls =
    status === 'running'
      ? 'bg-emerald-500/20 text-emerald-300'
      : status === 'break'
        ? 'bg-sky-500/20 text-sky-300'
        : 'bg-white/10 text-slate-300';

  const todayH = member.rule?.todayHours;
  const weekH = member.rule?.weeklyHours;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-card-title"
      data-testid="member-card"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-sm max-h-full overflow-y-auto custom-scrollbar rounded-3xl border border-white/15 bg-slate-900 p-5 text-white shadow-2xl">
        <div className="flex justify-end">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={tx(lang, 'Kapat', 'Close', 'Schließen', 'Bigire', '关闭', 'Закрыть')}
            className="p-1 -mr-1 -mt-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Kimlik */}
        <div className="flex flex-col items-center text-center -mt-2">
          <div
            style={avatarUrl ? undefined : avatarStyle(member.uid)}
            className={`w-20 h-20 rounded-full overflow-hidden border-2 flex items-center justify-center bg-white/10 ${status === 'running' ? 'border-emerald-400' : 'border-white/20'}`}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl font-bold text-white/90">{(name || 'U')[0].toUpperCase()}</span>
            )}
          </div>

          <h2 id="member-card-title" data-testid="member-card-name" className="mt-3 text-base font-bold text-white break-words max-w-full">
            {name}
          </h2>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${statusCls}`}>{statusLabel}</span>
            {title && (
              <span data-testid="member-card-title" className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-400/25 text-amber-300">
                {title}
              </span>
            )}
            {isAuto && (
              <span
                data-testid="member-card-house"
                className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/25 text-indigo-300"
              >
                <Sparkles className="w-2.5 h-2.5" /> CORE
              </span>
            )}
          </div>

          {bio && (
            <p data-testid="member-card-bio" className="mt-3 text-xs text-slate-300 leading-relaxed max-w-[18rem]">
              “{bio}”
            </p>
          )}
        </div>

        {/* İstatistikler */}
        {loading ? (
          <div data-testid="member-card-loading" className="mt-5 h-[68px] rounded-2xl bg-white/[0.04] animate-pulse" />
        ) : info ? (
          <div data-testid="member-card-stats" className="mt-5 grid grid-cols-4 gap-2 text-center">
            <Stat label={tx(lang, 'Seviye', 'Level', 'Level', 'Asta', '等级', 'Уровень')} value={levelFromXp(xp)} />
            <Stat label="XP" value={formatNumber(xp, lang)} />
            <Stat label={tx(lang, 'Lig', 'League', 'Liga', 'Lîg', '联赛', 'Лига')} value={league.icon} sub={league.name} />
            <Stat label={tx(lang, 'Seri', 'Streak', 'Serie', 'Rêz', '连续', 'Серия')} value={streak ? `🔥 ${streak}` : '–'} />
          </div>
        ) : (
          <p data-testid="member-card-empty" className="mt-5 text-center text-[11px] text-slate-500">
            {tx(lang, 'Bu üyenin herkese açık profil bilgisi yok.', 'No public profile details for this member.', 'Dieses Mitglied hat keine öffentlichen Profilangaben.', 'Ji bo vê endamê agahiyên profîlê yên giştî tune ne.', '该成员没有公开的个人资料。', 'У этого участника нет публичных данных профиля.')}
          </p>
        )}

        {/* Bu odada */}
        <div className="mt-3 rounded-2xl bg-white/[0.04] border border-white/10 p-3 space-y-2 text-[11px]">
          <Row icon={<Clock className="w-3.5 h-3.5 text-slate-400" />} label={tx(lang, 'Bugün', 'Today', 'Heute', 'Îro', '今天', 'Сегодня')} value={todayH != null ? hoursText(todayH, lang) : '–'} />
          <Row icon={<Trophy className="w-3.5 h-3.5 text-slate-400" />} label={tx(lang, 'Bu hafta', 'This week', 'Diese Woche', 'Vê hefteyê', '本周', 'На этой неделе')} value={weekH != null ? hoursText(weekH, lang) : '–'} />
          {member.task && <Row icon={<Target className="w-3.5 h-3.5 text-emerald-400" />} label={tx(lang, 'Şu an', 'Now', 'Jetzt', 'Niha', '当前', 'Сейчас')} value={member.task} />}
          {aura && <Row icon={<Palette className="w-3.5 h-3.5 text-slate-400" />} label={tx(lang, 'Aura', 'Aura', 'Aura', 'Aura', '光环', 'Аура')} value={auraLabelOf(aura, lang)} />}
        </div>

        {/* Bildir / Engelle: yalnızca gerçek, başka bir kullanıcı için (kendin ve CORE'un otomatik hesapları hariç) */}
        {!isAuto && member.uid && member.uid !== viewerUid && (onReport || onBlock) && (
          <div data-testid="member-card-actions" className="mt-3 flex items-center gap-2">
            {onReport && (
              <button
                type="button"
                data-testid="member-report"
                onClick={() => onReport(member)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-200 transition cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 text-amber-300" /> {mt(lang, 'send')}
              </button>
            )}
            {onBlock && (
              <button
                type="button"
                data-testid="member-block"
                onClick={() => onBlock(member)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-[11px] font-bold text-red-300 transition cursor-pointer"
              >
                <Ban className="w-3.5 h-3.5" /> {mt(lang, 'block')}
              </button>
            )}
          </div>
        )}

        {isAuto && (
          <p data-testid="member-card-disclosure" className="mt-3 flex items-start gap-1.5 text-[10px] text-slate-400 leading-relaxed">
            <Sparkles className="w-3 h-3 text-indigo-300 shrink-0 mt-0.5" />
            <span>
              {tx(lang, 'CORE çalışma arkadaşı · otomatik hesap. Odaların canlı kalması için CORE tarafından işletilir; gerçek bir kullanıcı değildir.', 'CORE study buddy · automated account. Run by CORE to keep rooms lively; not a real user.', 'CORE-Lernpartner · automatisches Konto. Wird von CORE betrieben, damit die Räume lebendig bleiben; kein echter Nutzer.', 'Hevalê xwendinê yê CORE · hesabê otomatîk. Ji aliyê CORE ve tê birêvebirin da ku ode zindî bimînin; ne bikarhênerekî rast e.', 'CORE 学习伙伴 · 自动账号。由 CORE 运营，让房间保持活跃；不是真实用户。', 'Партнёр по учёбе CORE · автоматический аккаунт. Управляется CORE, чтобы комнаты оставались живыми; это не реальный пользователь.')}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <div className="rounded-xl bg-white/[0.04] border border-white/10 py-2 px-1 min-w-0">
      <div className="text-sm font-bold text-white truncate">{value}</div>
      {sub && <div className="text-[9px] font-semibold text-slate-200 truncate leading-tight">{sub}</div>}
      <div className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  );
}

function Row({ icon, label, value }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="inline-flex items-center gap-1.5 text-slate-400 shrink-0">
        {icon} {label}
      </span>
      <strong className="text-slate-100 truncate text-right">{value}</strong>
    </div>
  );
}
