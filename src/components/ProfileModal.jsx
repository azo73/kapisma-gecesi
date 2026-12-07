import { useState, useRef, useEffect } from "react";
import { Camera, LogOut, Sparkles, User, Check, X } from "lucide-react";
import { changeUsername, syncUserProgress } from "../services/coreSync";
import { TRANSLATIONS } from "../i18n/translations.js";
import PrivacyModal from "./PrivacyModal.jsx";
import { fmt } from "../lib/utils.js";
import { friendlyAuthError } from "../lib/authErrors.js";

// Yüklenen fotoğrafı tarayıcıda 128x128 boyutuna küçültür (ücretsiz Firestore için ideal)
function compressAvatar(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProfileModal({
  lang = "tr",
  user,
  xp,
  wallet,
  titleText,
  unlockedCount,
  onUpdateLocal,
  presenceOn = true,
  onPresence,
  onLogout,
  deleteMode = "password",
  onDeleteAccount,
  onClose,
}) {
  const [username, setUsername] = useState(user.username || "");
  const [bio, setBio] = useState(user.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedOk, setSavedOk] = useState(false);
  const fileRef = useRef(null);
  const t = TRANSLATIONS[lang] || TRANSLATIONS.tr;
  const closeTimerRef = useRef(null);
  const [showPrivacy, setShowPrivacy] = useState(false);
  // Hesabı silme (Google Play zorunluluğu): açılır panel, parola ya da Google ile yeniden doğrulama
  const [delOpen, setDelOpen] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delErr, setDelErr] = useState("");

  const level = Math.floor(xp / 100) + 1;

  // Escape ile kapat
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !showPrivacy && !delBusy) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, showPrivacy, delBusy]);

  const DEL_ERRORS = {
    "password-required": t.accDeleteErrPassword,
    "wrong-password": t.accDeleteErrWrong,
    busy: t.accDeleteErrBusy,
    network: t.accDeleteErrNetwork,
    popup: t.accDeleteErrPopup,
    recent: t.accDeleteErrRecent,
  };
  const runDelete = async () => {
    if (delBusy) return;
    if (deleteMode === "password" && !delPw) {
      setDelErr(t.accDeleteErrPassword);
      return;
    }
    setDelBusy(true);
    setDelErr("");
    let r = null;
    try {
      r = await onDeleteAccount(delPw);
    } catch (err) {
      r = { ok: false, kind: "unknown" };
    }
    if (r && r.ok) return; // başarı: sayfa yenilenir
    setDelBusy(false);
    setDelPw("");
    setDelErr(DEL_ERRORS[r && r.kind] || t.accDeleteErrUnknown);
  };

  // Bekleyen "kaydedildi → kapan" zamanlayıcısı yalnızca bileşen kalkarken temizlenir
  // (Escape efektiyle birleştirmeyin: o efekt her yeniden çizimde çalışır ve zamanlayıcıyı iptal eder)
  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError(t.profileErrImage);
      return;
    }
    try {
      const compressed = await compressAvatar(file);
      setAvatarUrl(compressed);
      setError("");
    } catch {
      setError(t.profileErrPhoto);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSavedOk(false);
    setSaving(true);

    try {
      let finalName = user.username;
      if (username.trim() !== user.username) {
        finalName = await changeUsername(user.uid, user.username, username);
      }

      const cleanBio = bio.trim().slice(0, 40);
      await syncUserProgress(user.uid, {
        bio: cleanBio,
        avatarUrl,
      });

      onUpdateLocal({
        username: finalName,
        bio: cleanBio,
        avatarUrl,
      });

      setSavedOk(true);
      closeTimerRef.current = setTimeout(() => onClose?.(), 600);
    } catch (err) {
      // Kullanıcı adı hataları (kısa / alınmış) çevrilir; diğerleri genel mesaja düşer
      const known = err && typeof err.code === "string" && err.code.startsWith("core/");
      setError(known ? friendlyAuthError(err, t) : t.profileErrSave);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose?.();
      }}
    >
      <div className="w-full max-w-sm max-h-full overflow-y-auto custom-scrollbar rounded-3xl border border-white/15 bg-slate-900 p-6 text-white shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="profile-title" className="text-sm font-bold tracking-[0.2em] uppercase text-slate-200">
            {t.profileTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-1 -mr-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Avatar & Seviye Özeti */}
        <div className="flex flex-col items-center mb-5">
          <div className="relative group">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label={t.profileChangePhoto}
              className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/20 bg-white/5 flex items-center justify-center cursor-pointer relative"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8 text-slate-400" />
              )}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bold">
              LVL {level}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 font-semibold flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" /> {xp} XP
            </span>
            {typeof wallet === "number" && wallet !== xp && (
              <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 font-semibold">
                {wallet} {t.walletSpendable}
              </span>
            )}
            {titleText && (
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 font-semibold">
                {titleText}
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 font-semibold">
              {fmt(t.profileAuraCount, { n: unlockedCount })}
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label htmlFor="profile-username" className="block text-[10px] font-bold tracking-widest uppercase text-slate-400 mb-1">
              {t.profileUsername}
            </label>
            <input
              id="profile-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={20}
              required
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white outline-none focus:border-indigo-400"
            />
          </div>

          <div>
            <label htmlFor="profile-bio" className="block text-[10px] font-bold tracking-widest uppercase text-slate-400 mb-1">
              {t.profileBio}
            </label>
            <input
              id="profile-bio"
              type="text"
              placeholder={t.profileBioPh}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={40}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-indigo-400"
            />
          </div>

          <div aria-live="polite">{error && <p className="text-xs text-red-400">{error}</p>}</div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs tracking-wider hover:bg-slate-200 transition disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {savedOk ? (
              <>
                <Check className="w-4 h-4" /> {t.profileSaved}
              </>
            ) : saving ? (
              t.profileSaving
            ) : (
              t.profileSave
            )}
          </button>
        </form>

        {onPresence && (
          <div className="mt-3 p-3 rounded-xl bg-white/[0.03] border border-white/10">
            <div className="flex items-center justify-between gap-3">
              <span id="presence-toggle-label" className="text-[11px] font-semibold text-slate-200">{t.presenceToggle}</span>
              <button
                type="button"
                role="switch"
                aria-checked={presenceOn}
                aria-labelledby="presence-toggle-label"
                data-testid="presence-toggle"
                onClick={onPresence}
                className={`relative w-10 h-6 rounded-full border transition shrink-0 cursor-pointer ${presenceOn ? 'bg-emerald-500/70 border-emerald-300/40' : 'bg-white/10 border-white/15'}`}
              >
                <span className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-all ${presenceOn ? 'left-[1.1rem]' : 'left-0.5'}`} style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{t.presenceHint}</p>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            onClose?.();
            onLogout?.();
          }}
          className="mt-3 w-full py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-300 font-semibold text-xs tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> {t.profileLogout}
        </button>

        {onDeleteAccount && (
          <div className="mt-3">
            {!delOpen ? (
              <button
                type="button"
                data-testid="delete-open"
                onClick={() => {
                  setDelOpen(true);
                  setDelErr("");
                }}
                className="w-full text-center text-[10px] text-slate-500 hover:text-red-300 underline underline-offset-2 transition cursor-pointer"
              >
                {t.accDeleteLink}
              </button>
            ) : (
              <section
                data-testid="delete-panel"
                aria-labelledby="delete-title"
                className="p-3 rounded-xl bg-red-500/[0.06] border border-red-500/25 space-y-2"
              >
                <h3 id="delete-title" className="text-[11px] font-bold tracking-wider text-red-300">
                  {t.accDeleteTitle}
                </h3>
                <p className="text-[11px] leading-relaxed text-slate-300">{t.accDeleteWarn}</p>
                {deleteMode === "password" && (
                  <label className="block">
                    <span className="block mb-1 text-[10px] text-slate-400">{t.accDeletePwLabel}</span>
                    <input
                      type="password"
                      autoComplete="current-password"
                      data-testid="delete-password"
                      value={delPw}
                      disabled={delBusy}
                      onChange={(e) => setDelPw(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/30 border border-white/10 text-xs text-white outline-none focus:border-red-400/50"
                    />
                  </label>
                )}
                {deleteMode === "google" && <p className="text-[10px] text-slate-400">{t.accDeleteGoogleNote}</p>}
                {delErr && (
                  <p role="alert" data-testid="delete-error" className="text-[11px] text-red-300">
                    {delErr}
                  </p>
                )}
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="delete-cancel"
                    disabled={delBusy}
                    onClick={() => {
                      setDelOpen(false);
                      setDelPw("");
                      setDelErr("");
                    }}
                    className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold tracking-wider text-slate-300 transition disabled:opacity-50 cursor-pointer"
                  >
                    {t.accDeleteCancel}
                  </button>
                  <button
                    type="button"
                    data-testid="delete-confirm"
                    disabled={delBusy}
                    onClick={runDelete}
                    className="flex-1 py-2 rounded-lg bg-red-500/80 hover:bg-red-500 border border-red-300/30 text-[11px] font-bold tracking-wider text-white transition disabled:opacity-60 cursor-pointer"
                  >
                    {delBusy ? t.accDeleteBusy : t.accDeleteConfirm}
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => setShowPrivacy(true)}
            className="text-[10px] text-slate-500 underline underline-offset-2 hover:text-slate-300 transition cursor-pointer"
          >
            {t.privacyLink}
          </button>
        </div>
      </div>
    </div>
    {showPrivacy && <PrivacyModal lang={lang} onClose={() => setShowPrivacy(false)} />}
    </>
  );
}