import { Check, Play, Trash2, Volume2 } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';

interface MistakesPageProps {
  account: GuestAccountState;
  onRemoveMistake: (id: string) => void;
  onClearAllMistakes: () => void;
}

export function MistakesPage({
  account,
  onRemoveMistake,
  onClearAllMistakes,
}: MistakesPageProps) {
  const { mistakes } = account;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-12">
      <header className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-slate-500">
            Catatan Kesalahan Otomatis · Mode Guest
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
            Latihan Ulang Item Salah
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Setiap jawaban yang meleset saat latihan otomatis masuk ke daftar ini agar bisa Anda ulang secara terfokus.
          </p>
        </div>

        {mistakes.length > 0 && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClearAllMistakes}
              className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
            >
              Bersihkan Daftar
            </button>
            <button
              type="button"
              onClick={() => navigate('/drill/mistakes')}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              <span>Latih Semua ({mistakes.length})</span>
            </button>
          </div>
        )}
      </header>

      {mistakes.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-10 text-center text-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] text-white">
            <Check className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            Belum Ada Catatan Kesalahan
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Kerjakan kuis Hiragana, Katakana, atau Bab 1–50 terlebih dahulu. Item yang salah akan otomatis terkumpul di sini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/path')}
            className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2"
          >
            Mulai Latihan dari Learning Path
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {mistakes.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5 text-slate-900 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                {item.audioText && (
                  <button
                    type="button"
                    onClick={() => void speakJapanese(item.audioText!)}
                    aria-label="Putar audio"
                    className="btn-tactile mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-slate-200 bg-slate-50 text-slate-700 hover:border-[#6B1AF6] hover:text-[#6B1AF6] active:border-b-2"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
                <div>
                  <p className="text-xs font-semibold text-slate-500 tabular-nums">
                    {item.slug.toUpperCase()} · {item.wrongCount}x salah
                  </p>
                  <p className="mt-1 font-jp text-lg font-bold text-slate-900">
                    {item.prompt}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#6B1AF6]">
                    Jawaban tepat: {item.correctAnswer}
                    {item.romaji && item.romaji !== item.correctAnswer ? ` (${item.romaji})` : ''}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{item.explanation}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => navigate(`/drill/${item.slug}`)}
                  className="btn-tactile rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap"
                >
                  Buka Topik
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveMistake(item.id)}
                  aria-label="Hapus dari daftar salah"
                  className="btn-tactile inline-flex items-center gap-1 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Sudah Paham</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
