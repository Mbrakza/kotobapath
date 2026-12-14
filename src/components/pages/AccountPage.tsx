import { useState } from 'react';
import { Cloud, Download, RotateCcw, Sliders } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { navigate } from '../../lib/router';

interface AccountPageProps {
  account: GuestAccountState;
  onOpenSignIn: () => void;
  onResetAll: () => void;
}

export function AccountPage({
  account,
  onOpenSignIn,
  onResetAll,
}: AccountPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalDrilledQuestions = Object.values(account.progress.drilledSlugs).reduce(
    (sum, item) => sum + item.attempts,
    0
  );
  const totalCorrectQuestions = Object.values(account.progress.drilledSlugs).reduce(
    (sum, item) => sum + item.correct,
    0
  );

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(account, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kotobapath-progress-${account.sessionId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="rounded-2xl border-2 border-b-4 border-purple-800 bg-purple-600 p-6 text-white">
        <p className="text-xs font-bold text-purple-100">
          Manajemen Sesi &amp; Preferensi Belajar
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Akun &amp; Status Sinkronisasi
        </h1>
      </header>

      {/* Guest / Sync Status Card */}
      <section className="mt-6 rounded-2xl border-2 border-b-4 border-purple-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold text-purple-700">
              {account.email
                ? `Email Tertaut untuk Sync: ${account.email}`
                : 'Guest Session Aktif (Tersimpan Lokal di Browser)'}
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
              {account.displayName}
            </h2>
            <p className="mt-1 font-mono-tabular text-xs text-slate-500">
              ID Sesi: {account.sessionId}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSignIn}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0"
          >
            <Cloud className="h-4 w-4" />
            <span>{account.email ? 'Ubah Email Sync' : 'Sign In / Sync Progress'}</span>
          </button>
        </div>

        <p className="mt-4 border-t border-purple-100 pt-4 text-xs leading-relaxed text-slate-600">
          Semua progres belajar, pengaturan path, dan daftar kesalahan disimpan di penyimpanan lokal browser melalui storage adapter. Saat autentikasi cloud diaktifkan, seluruh progres Guest akan otomatis digabungkan ke akun Anda.
        </p>
      </section>

      {/* Learning Stats */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-b-4 border-orange-200 bg-orange-50/60 p-5">
          <p className="text-xs font-bold text-orange-700">Materi Dibaca</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-orange-950">
            {account.progress.studiedSlugs.length}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-b-4 border-purple-200 bg-purple-50/60 p-5">
          <p className="text-xs font-bold text-purple-700">Total Soal Dilatih</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-purple-950">
            {totalDrilledQuestions}
            {totalDrilledQuestions > 0 && (
              <span className="ml-2 text-xs font-bold text-purple-700">
                ({Math.round((totalCorrectQuestions / totalDrilledQuestions) * 100)}% benar)
              </span>
            )}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-b-4 border-orange-200 bg-orange-50/60 p-5">
          <p className="text-xs font-bold text-orange-700">Item Perlu Diulang</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-orange-950">
            {account.mistakes.length}
          </p>
        </div>
      </section>

      {/* Path Configuration */}
      <section className="mt-6 rounded-2xl border-2 border-b-4 border-purple-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Konfigurasi Learning Path
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Rekomendasi awal: <span className="font-bold text-orange-700">{account.pathConfig.recommendedSlug}</span> ·{' '}
              Bantuan Romaji: <span className="font-bold text-purple-700">{account.pathConfig.showHints ? 'Tampil' : 'Sembunyi'}</span> ·{' '}
              Auto-Audio: <span className="font-bold text-orange-700">{account.pathConfig.autoPlayAudio ? 'Aktif' : 'Mati'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-purple-800 bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500 active:border-b-2 whitespace-nowrap"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Atur Ulang Onboarding</span>
          </button>
        </div>
      </section>

      {/* Backup & Reset */}
      <section className="mt-6 rounded-2xl border-2 border-b-4 border-orange-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Cadangan &amp; Reset Data Lokal
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleExportJson}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Unduh Cadangan JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-purple-200 bg-purple-50 px-4 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100 active:border-b-2 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Progres Lokal</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-700">Hapus semua progres lokal?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="btn-tactile rounded-xl border-2 border-b-4 border-rose-800 bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500 active:border-b-2"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
              >
                Batal
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
