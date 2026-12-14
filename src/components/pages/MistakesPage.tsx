import { Check, Play, Trash2, Volume2 } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';

interface MistakesPageProps {
  account: GuestAccountState;
  onRemoveMistake: (id: string) => void;
  onClearAllMistakes: () => void;
}

function getSlugAccent(slug: string) {
  if (slug === 'hiragana') return 'text-indigo-700';
  if (slug === 'katakana') return 'text-sky-700';
  const match = slug.match(/bab-(\d+)/);
  if (match && Number(match[1]) >= 26) return 'text-orange-700';
  return 'text-emerald-700';
}

function getCardBorder(slug: string) {
  if (slug === 'hiragana') return 'border-indigo-200';
  if (slug === 'katakana') return 'border-sky-200';
  const match = slug.match(/bab-(\d+)/);
  if (match && Number(match[1]) >= 26) return 'border-orange-200';
  return 'border-emerald-200';
}

export function MistakesPage({
  account,
  onRemoveMistake,
  onClearAllMistakes,
}: MistakesPageProps) {
  const { mistakes } = account;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
      <header className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-b-4 border-rose-700 bg-rose-500 p-6 text-white sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold text-rose-100">
            Catatan Kesalahan Otomatis · Mode Guest
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
            Latihan Ulang Item Salah
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-rose-50">
            Setiap jawaban yang meleset saat latihan otomatis masuk ke daftar ini agar bisa Anda ulang secara terfokus.
          </p>
        </div>

        {mistakes.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClearAllMistakes}
              className="btn-tactile rounded-xl border-2 border-b-4 border-rose-700 bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 active:border-b-2 whitespace-nowrap"
            >
              Bersihkan Daftar
            </button>
            <button
              type="button"
              onClick={() => navigate('/drill/mistakes')}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-amber-300 bg-white px-5 py-2.5 text-sm font-bold text-rose-700 hover:bg-amber-50 active:border-b-2 whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              <span>Latih Semua ({mistakes.length})</span>
            </button>
          </div>
        )}
      </header>

      {mistakes.length === 0 ? (
        <div className="mt-8 rounded-2xl border-2 border-b-4 border-emerald-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-4 border-emerald-700 bg-emerald-500 text-white">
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
            className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-400 active:border-b-2"
          >
            Mulai Latihan dari Learning Path
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {mistakes.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl border-2 border-b-4 ${getCardBorder(
                item.slug
              )} bg-white p-5 sm:flex-row sm:items-center`}
            >
              <div className="flex items-start gap-3.5">
                {item.audioText && (
                  <button
                    type="button"
                    onClick={() => void speakJapanese(item.audioText!)}
                    aria-label="Putar audio"
                    className="btn-tactile mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 active:border-b-2"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
                <div>
                  <p className="text-xs font-bold tabular-nums">
                    <span className={getSlugAccent(item.slug)}>
                      {item.slug.toUpperCase()}
                    </span>{' '}
                    <span className="text-slate-400">·</span>{' '}
                    <span className="text-rose-600">{item.wrongCount}x salah</span>
                  </p>
                  <p className="mt-1 font-jp text-lg font-bold text-slate-900">
                    {item.prompt}
                  </p>
                  <p className="mt-1 text-sm font-bold text-emerald-700">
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
                  className="btn-tactile rounded-xl border-2 border-b-4 border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-800 hover:bg-indigo-100 active:border-b-2 whitespace-nowrap"
                >
                  Buka Topik
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveMistake(item.id)}
                  aria-label="Hapus dari daftar salah"
                  className="btn-tactile inline-flex items-center gap-1 rounded-xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-400 active:border-b-2 whitespace-nowrap"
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
