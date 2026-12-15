import { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Trash2, User as UserIcon, UserCheck, X } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import {
  getTrackLabel,
  LearningTrackChoice,
  loadSavedProfiles,
  removeSavedProfile,
} from '../../lib/storage/guestStorage';

interface SignInModalProps {
  open: boolean;
  isWelcomePrompt?: boolean;
  onClose: () => void;
  onCreateProfile: (name: string, track: LearningTrackChoice) => void;
  onSelectSavedProfile: (profile: GuestAccountState) => void;
  onContinueAsGuest: () => void;
  account: GuestAccountState;
}

export function SignInModal({
  open,
  isWelcomePrompt = false,
  onClose,
  onCreateProfile,
  onSelectSavedProfile,
  onContinueAsGuest,
  account,
}: SignInModalProps) {
  const [name, setName] = useState('');
  const [track, setTrack] = useState<LearningTrackChoice>('zero_to_n5');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedProfiles, setSavedProfiles] = useState<GuestAccountState[]>([]);

  useEffect(() => {
    if (open) {
      setSavedProfiles(loadSavedProfiles());
      setName('');
      setErrorMessage(null);
      setTrack(account.pathConfig.targetFocus === 'n4' ? 'n5_to_n4' : 'zero_to_n5');
    }
  }, [open, account.pathConfig.targetFocus]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMessage('Masukkan nama kamu dulu ya.');
      return;
    }
    onCreateProfile(trimmed, track);
  };

  const handleDeleteSaved = (sessionId: string) => {
    const next = removeSavedProfile(sessionId);
    setSavedProfiles(next);
  };

  const hasLocalGuestProgress =
    account.mode === 'guest' &&
    (account.progress.studiedSlugs.length > 0 ||
      Object.keys(account.progress.drilledSlugs).length > 0 ||
      account.mistakes.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="animate-pop-in my-auto w-full max-w-md rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-bold uppercase tracking-widest text-[#6B1AF6]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isWelcomePrompt ? 'Selamat Datang di KotobaPath' : 'Profil Belajar'}</span>
            </span>
            <h2 id="signin-modal-title" className="mt-1 font-display text-xl font-bold text-slate-900">
              Buat Akun Belajar Cepat
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Cukup isi nama dan pilih target belajar — tanpa email atau password. Semua progres tetap tersimpan otomatis.
            </p>
          </div>
          <button
            type="button"
            onClick={isWelcomePrompt ? onContinueAsGuest : onClose}
            aria-label="Tutup dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {savedProfiles.length > 0 && (
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Masuk Lagi ke Profil Tersimpan
            </p>
            <div className="mt-2 space-y-2 max-h-36 overflow-y-auto pr-0.5">
              {savedProfiles.map((profile) => {
                const isCurrent =
                  account.mode === 'profile' && account.sessionId === profile.sessionId;
                return (
                  <div
                    key={profile.sessionId}
                    className="flex items-center gap-2 rounded-xl border-2 border-slate-200 bg-slate-50 p-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectSavedProfile(profile)}
                      className="flex flex-1 items-center gap-3 text-left min-w-0"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6B1AF6] font-display text-sm font-bold text-white shrink-0">
                        {profile.displayName.charAt(0).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-slate-900">
                          {profile.displayName} {isCurrent ? '(Aktif)' : ''}
                        </span>
                        <span className="block font-mono-tabular text-[11px] text-slate-500">
                          {getTrackLabel(profile.pathConfig)} · {profile.progress.studiedSlugs.length} materi
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
                    </button>
                    {!isCurrent && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSaved(profile.sessionId)}
                        aria-label={`Hapus profil ${profile.displayName}`}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {hasLocalGuestProgress && (
          <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50/70 px-3.5 py-2.5 text-xs text-slate-700">
            <span className="font-bold text-slate-900">Progres Guest aktif akan otomatis ikut disimpan</span>{' '}
            ({account.progress.studiedSlugs.length} materi, {Object.keys(account.progress.drilledSlugs).length} latihan).
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-bold text-slate-700">
              Nama Kamu
            </label>
            <div className="relative mt-1.5">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="profile-name"
                type="text"
                maxLength={50}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Contoh: Budi, Raka, Sora"
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6B1AF6] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-700">Target Belajar</span>
            <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTrack('zero_to_n5')}
                className={`rounded-xl border-2 border-b-4 p-3 text-left transition-colors ${
                  track === 'zero_to_n5'
                    ? 'border-[#6B1AF6] bg-[#6B1AF6]/6'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <span className="block font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-orange-600">
                  Pemula
                </span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900">
                  Dari 0 → JLPT N5
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-600">
                  Hiragana, Katakana, Bab 1–25
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTrack('n5_to_n4')}
                className={`rounded-xl border-2 border-b-4 p-3 text-left transition-colors ${
                  track === 'n5_to_n4'
                    ? 'border-[#6B1AF6] bg-[#6B1AF6]/6'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <span className="block font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#6B1AF6]">
                  Lanjutan
                </span>
                <span className="mt-0.5 block text-sm font-bold text-slate-900">
                  Dari N5 → JLPT N4
                </span>
                <span className="mt-0.5 block text-[11px] text-slate-600">
                  Lanjut Minna II Bab 26–50
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-tactile flex w-full items-center justify-center gap-2 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap"
          >
            <span>Masuk &amp; Mulai Belajar</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="relative my-3.5">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-[11px] font-semibold uppercase tracking-wider">
            <span className="bg-white px-2.5 text-slate-400">atau</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinueAsGuest}
          className="btn-tactile flex w-full items-center justify-center gap-2 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap"
        >
          <UserCheck className="h-4 w-4" />
          <span>Lanjutkan sebagai Guest</span>
        </button>

        <p className="mt-3.5 text-center text-[11px] leading-relaxed text-slate-500">
          Tanpa bikin akun pun progres Guest tetap tersimpan otomatis di browser ini.
        </p>
      </div>
    </div>
  );
}
