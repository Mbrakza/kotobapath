import { Check, Play, Trash2, Volume2 } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';

interface MistakesPageProps {
  account: GuestAccountState;
  onRemoveMistake: (id: string) => void;
  onClearAllMistakes: () => void;
}

function isPurpleStage(slug: string) {
  if (slug === 'katakana') return true;
  const match = slug.match(/bab-(\d+)/);
  return Boolean(match && Number(match[1]) >= 26);
}

export function MistakesPage({
  account,
  onRemoveMistake,
  onClearAllMistakes,
}: MistakesPageProps) {
  const { mistakes } = account;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-b-4 border-purple-800 bg-purple-600 p-6 text-white sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold text-purple-100">
            Catatan Kesalahan Otomatis · Mode Guest
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
            Latihan Ulang Item Salah
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-purple-50">
            Setiap jawaban yang meleset saat latihan otomatis masuk ke daftar ini agar bisa Anda ulang secara terfokus.
          </p>
        </div>

        {mistakes.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClearAllMistakes}
              className="btn-tactile rounded-xl border-2 border-b-4 border-purple-800 bg-purple-700 px-4 py-2 text-xs font-bold text-white hover:bg-purple-800 active:border-b-2 whitespace-nowrap"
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
        <div className="mt-8 rounded-2xl border-2 border-b-4 border-purple-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-4 border-orange-700 bg-orange-500 text-white">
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
          {mistakes.map((item) => {
            const purple = isPurpleStage(item.slug);
            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border-2 border-b-4 ${
                  purple ? 'border-purple-200' : 'border-orange-200'
                } bg-white p-5 sm:flex-row sm:items-center`}
              >
                <div className="flex items-start gap-3.5">
                  {item.audioText && (
                    <button
                      type="button"
                      onClick={() => void speakJapanese(item.audioText!)}
                      aria-label="Putar audio"
                      className="btn-tactile mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 active:border-b-2"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  )}
                  <div>
                    <p className="text-xs font-bold tabular-nums">
                      <span className={purple ? 'text-purple-700' : 'text-orange-700'}>
                        {item.slug.toUpperCase()}
                      </span>{' '}
                      <span className="text-slate-400">·</span>{' '}
                      <span className="text-rose-600">{item.wrongCount}x salah</span>
                    </p>
                    <p className="mt-1 font-jp text-lg font-bold text-slate-900">
                      {item.prompt}
                    </p>
                    <p className="mt-1 text-sm font-bold text-purple-700">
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
                    className="btn-tactile rounded-xl border-2 border-b-4 border-purple-200 bg-purple-50 px-3.5 py-2 text-xs font-bold text-purple-800 hover:bg-purple-100 active:border-b-2 whitespace-nowrap"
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
            );
          })}
        </div>
      )}
    </main>
  );
}
