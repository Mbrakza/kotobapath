import { useState } from 'react';
import { X, CheckCircle2, Cloud } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { navigate } from '../../lib/router';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  account: GuestAccountState;
  onLinkPreview: (email: string) => void;
}

export function SignInModal({ open, onClose, account, onLinkPreview }: SignInModalProps) {
  const [email, setEmail] = useState(account.email || '');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onLinkPreview(email.trim());
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border-2 border-b-4 border-purple-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="signin-modal-title" className="font-display text-xl font-bold text-slate-900">
              Sign In &amp; Sync Progress
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Progres belajar Anda saat ini tersimpan aman di browser sebagai Guest.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-xl p-2 text-slate-500 hover:bg-purple-50 hover:text-purple-700 focus-visible:outline-2 focus-visible:outline-purple-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border-2 border-purple-100 bg-purple-50/50 p-4 text-sm text-slate-700">
          <div className="flex items-center gap-2 font-bold text-purple-900">
            <Cloud className="h-4 w-4 text-purple-600" />
            <span>Ringkasan Data Lokal Siap Digabungkan</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
            {account.progress.studiedSlugs.length} materi dibaca ·{' '}
            {Object.keys(account.progress.drilledSlugs).length} topik dilatih ·{' '}
            {account.mistakes.length} catatan kesalahan
          </p>
        </div>

        {submitted ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border-2 border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div>
                <p className="font-semibold">Preferensi Sync Disiapkan</p>
                <p className="mt-1 text-xs text-emerald-800">
                  Alamat <span className="font-medium">{email}</span> ditandai untuk penggabungan otomatis saat autentikasi cloud diaktifkan. Anda dapat terus belajar secara lokal sekarang.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="btn-tactile w-full rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0"
            >
              Lanjutkan Belajar
            </button>
          </div>
        ) : (
          <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="sync-email" className="block text-sm font-semibold text-slate-800">
                Email untuk Sinkronisasi Cloud (Fase Berikutnya)
              </label>
              <input
                id="sync-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@contoh.com"
                className="mt-1.5 w-full rounded-xl border-2 border-purple-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="btn-tactile w-full rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 transition-colors whitespace-nowrap shrink-0"
            >
              Tandai Email &amp; Simpan Lokal
            </button>

            <div className="flex items-center justify-between pt-3 text-xs text-slate-500 border-t border-purple-100">
              <span>Mode saat ini: Guest Session</span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/account');
                }}
                className="font-bold text-purple-700 hover:underline whitespace-nowrap shrink-0"
              >
                Kelola Data di Halaman Akun
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
