import { useState } from 'react';
import { X, Cloud, Sparkles, UserCheck } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { signInWithGooglePopup } from '../../lib/firebase/client';

interface SignInModalProps {
  open: boolean;
  isWelcomePrompt?: boolean;
  onClose: () => void;
  onContinueAsGuest: () => void;
  account: GuestAccountState;
}

export function SignInModal({
  open,
  isWelcomePrompt = false,
  onClose,
  onContinueAsGuest,
  account,
}: SignInModalProps) {
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogleAuth = async () => {
    setErrorMessage(null);
    setLoading(true);
    try {
      await signInWithGooglePopup();
      onClose();
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMessage('Jendela login Google ditutup sebelum selesai. Anda bisa coba lagi atau lanjut sebagai Guest.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage('Popup login diblokir oleh browser. Izinkan popup untuk situs ini atau lanjut sebagai Guest.');
      } else {
        setErrorMessage('Gagal masuk dengan Google. Silakan coba lagi atau lanjut sebagai Guest.');
      }
    } finally {
      setLoading(false);
    }
  };

  const hasLocalProgress =
    account.progress.studiedSlugs.length > 0 ||
    Object.keys(account.progress.drilledSlugs).length > 0 ||
    account.mistakes.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="animate-pop-in w-full max-w-md rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-bold uppercase tracking-widest text-[#6B1AF6]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isWelcomePrompt ? 'Selamat Datang di KotobaPath' : 'Akun KotobaPath'}</span>
            </span>
            <h2 id="signin-modal-title" className="mt-1 font-display text-xl font-bold text-slate-900">
              {authTab === 'signin' ? 'Masuk ke Akun Anda' : 'Buat Akun Baru'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {authTab === 'signin'
                ? 'Login cepat dengan Google untuk menyimpan dan menyinkronkan progres Hiragana, Katakana, hingga Bab 50.'
                : 'Daftar instan sekali klik dengan akun Google, atau mulai belajar langsung sebagai Guest.'}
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

        {/* Sign In / Sign Up Tab Switcher */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setAuthTab('signin');
              setErrorMessage(null);
            }}
            className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${
              authTab === 'signin'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign In (Masuk)
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab('signup');
              setErrorMessage(null);
            }}
            className={`rounded-lg py-1.5 text-xs font-bold transition-colors ${
              authTab === 'signup'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sign Up (Daftar)
          </button>
        </div>

        {hasLocalProgress && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Cloud className="h-4 w-4 text-[#6B1AF6]" />
              <span>Progres Guest Lokal Siap Disinkronkan</span>
            </div>
            <p className="mt-1 font-mono-tabular text-[11px] text-slate-600">
              {account.progress.studiedSlugs.length} materi ·{' '}
              {Object.keys(account.progress.drilledSlugs).length} topik latihan ·{' '}
              {account.mistakes.length} catatan salah akan otomatis digabung.
            </p>
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            {errorMessage}
          </div>
        )}

        {/* Primary Fast Google Sign-In / Sign-Up CTA */}
        <div className="mt-5 space-y-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogleAuth()}
            className="btn-tactile flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-4 py-3 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 disabled:opacity-60 whitespace-nowrap"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white p-0.5">
              <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
            </span>
            <span>
              {loading
                ? 'Menghubungkan ke Google...'
                : authTab === 'signin'
                ? 'Masuk Cepat dengan Google'
                : 'Daftar Cepat dengan Google'}
            </span>
          </button>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[11px] font-semibold uppercase tracking-wider">
              <span className="bg-white px-2.5 text-slate-400">atau</span>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onContinueAsGuest}
            className="btn-tactile flex w-full items-center justify-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 disabled:opacity-60 whitespace-nowrap"
          >
            <UserCheck className="h-4 w-4 text-orange-500" />
            <span>Lanjutkan sebagai Guest</span>
          </button>
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-500">
          Tanpa login pun Anda bebas belajar semua materi dan kuis. Login Google hanya diperlukan jika ingin menyimpan progres antar perangkat.
        </p>
      </div>
    </div>
  );
}
