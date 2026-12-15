import { useState } from 'react';
import { Download, LogOut, Pencil, RotateCcw, Sliders, UserPlus } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { getTrackLabel, LearningTrackChoice } from '../../lib/storage/guestStorage';
import { navigate } from '../../lib/router';

interface AccountPageProps {
  account: GuestAccountState;
  onOpenSignIn: () => void;
  onUpdateProfile: (name: string, track: LearningTrackChoice) => void;
  onSignOut: () => void;
  onResetAll: () => void;
}

export function AccountPage({
  account,
  onOpenSignIn,
  onUpdateProfile,
  onSignOut,
  onResetAll,
}: AccountPageProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(account.displayName);
  const [editTrack, setEditTrack] = useState<LearningTrackChoice>(
    account.pathConfig.targetFocus === 'n4' ? 'n5_to_n4' : 'zero_to_n5'
  );

  const isProfile = account.mode === 'profile';

  const totalDrilledQuestions = Object.values(account.progress.drilledSlugs).reduce(
    (sum, item) => sum + item.attempts,
    0
  );
  const totalCorrectQuestions = Object.values(account.progress.drilledSlugs).reduce(
    (sum, item) => sum + item.correct,
    0
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdateProfile(editName.trim(), editTrack);
    setEditing(false);
  };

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
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
      <header className="border-b border-slate-200 pb-6">
        <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-slate-500">
          Manajemen Profil &amp; Preferensi Belajar
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
          Profil &amp; Progres Tersimpan
        </h1>
      </header>

      <section className="mt-6 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            {isProfile && (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] font-display text-lg font-bold text-white shrink-0">
                {(account.displayName || 'P').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#6B1AF6]">
                {isProfile
                  ? `Profil Aktif · ${getTrackLabel(account.pathConfig)}`
                  : 'Mode Guest Aktif (Tersimpan Otomatis di Browser)'}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                {account.displayName}
              </h2>
              <p className="mt-1 font-mono-tabular text-xs text-slate-500">
                ID Sesi: {account.sessionId}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditName(account.displayName);
                    setEditTrack(
                      account.pathConfig.targetFocus === 'n4' ? 'n5_to_n4' : 'zero_to_n5'
                    );
                    setEditing((v) => !v);
                  }}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap shrink-0"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Ubah Nama / Target</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSignIn}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Ganti Profil</span>
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Keluar ke Guest</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap shrink-0"
              >
                <UserPlus className="h-4 w-4" />
                <span>Masuk / Buat Profil</span>
              </button>
            )}
          </div>
        </div>

        {editing && isProfile && (
          <form
            onSubmit={handleSaveEdit}
            className="mt-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-profile-name" className="block text-xs font-bold text-slate-700">
                  Nama Profil
                </label>
                <input
                  id="edit-profile-name"
                  type="text"
                  maxLength={50}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-[#6B1AF6] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="edit-profile-track" className="block text-xs font-bold text-slate-700">
                  Target Belajar
                </label>
                <select
                  id="edit-profile-track"
                  value={editTrack}
                  onChange={(e) => setEditTrack(e.target.value as LearningTrackChoice)}
                  className="mt-1 w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-[#6B1AF6] focus:outline-none"
                >
                  <option value="zero_to_n5">Dari 0 → JLPT N5</option>
                  <option value="n5_to_n4">Dari N5 → JLPT N4</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="btn-tactile rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-4 py-2 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2"
              >
                Simpan Perubahan
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
              >
                Batal
              </button>
            </div>
          </form>
        )}

        <p className="mt-4 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
          {isProfile
            ? 'Semua materi dibaca, hasil latihan, catatan salah, dan target belajar otomatis tersimpan untuk profil ini di browser Anda.'
            : 'Saat ini Anda belajar sebagai Guest dan progres tetap tersimpan otomatis di browser ini. Buat profil dengan nama kapan saja tanpa perlu email atau password.'}
        </p>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Materi Dibaca</p>
          <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-slate-900">
            {account.progress.studiedSlugs.length}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Total Soal Dilatih</p>
          <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-slate-900">
            {totalDrilledQuestions}
            {totalDrilledQuestions > 0 && (
              <span className="ml-2 text-xs font-semibold text-slate-500">
                ({Math.round((totalCorrectQuestions / totalDrilledQuestions) * 100)}% benar)
              </span>
            )}
          </p>
        </div>
        <div className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-500">Item Perlu Diulang</p>
          <p className="mt-1.5 font-mono-tabular text-3xl font-bold text-slate-900">
            {account.mistakes.length}
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Konfigurasi Learning Path
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Rekomendasi awal: <span className="font-bold text-slate-900">{account.pathConfig.recommendedSlug}</span> ·{' '}
              Bantuan Romaji: <span className="font-bold text-slate-900">{account.pathConfig.showHints ? 'Tampil' : 'Sembunyi'}</span> ·{' '}
              Auto-Audio: <span className="font-bold text-slate-900">{account.pathConfig.autoPlayAudio ? 'Aktif' : 'Mati'}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Atur Ulang Onboarding</span>
          </button>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Cadangan &amp; Reset Progres
        </h2>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleExportJson}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Unduh Cadangan JSON</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:border-rose-300 hover:text-rose-600 active:border-b-2 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{isProfile ? 'Reset Progres Profil' : 'Reset Progres Lokal'}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-rose-600">Hapus semua progres belajar?</span>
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
