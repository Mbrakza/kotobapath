import { useState } from 'react';
import { AlertCircle, ArrowRight, Check, Volume2 } from 'lucide-react';
import { GuestAccountState } from '../../types/curriculum';
import { navigate } from '../../lib/router';
import { speakJapanese } from '../../lib/audio';

interface HomePageProps {
  account: GuestAccountState;
  onOpenSignIn: () => void;
}

const PREVIEW_KANA = [
  { char: 'あ', romaji: 'a', note: 'Hiragana dasar', badgeColor: 'bg-orange-50 border-orange-300 text-orange-950' },
  { char: 'ぬ', romaji: 'nu', note: 'Ada simpul di ujung bawah', badgeColor: 'bg-purple-50 border-purple-300 text-purple-950' },
  { char: 'シ', romaji: 'shi', note: 'Katakana · tarik dari bawah ke atas', badgeColor: 'bg-orange-50 border-orange-300 text-orange-950' },
  { char: 'ツ', romaji: 'tsu', note: 'Katakana · tarik dari atas ke bawah', badgeColor: 'bg-purple-50 border-purple-300 text-purple-950' },
  { char: 'たべます', romaji: 'tabemasu', note: 'Bab 6 N5 · Makan', badgeColor: 'bg-orange-50 border-orange-300 text-orange-950' },
];

export function HomePage({ account, onOpenSignIn }: HomePageProps) {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const current = PREVIEW_KANA[idx];
  const hasOnboarded = account.pathConfig.onboardingCompleted;

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback !== 'idle') {
      setIdx((prev) => (prev + 1) % PREVIEW_KANA.length);
      setAnswer('');
      setFeedback('idle');
      return;
    }
    const clean = answer.trim().toLowerCase();
    if (!clean) return;
    if (clean === current.romaji) {
      setFeedback('correct');
      if (account.pathConfig.autoPlayAudio) {
        void speakJapanese(current.char);
      }
    } else {
      setFeedback('wrong');
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-sm font-bold text-purple-700">
            Zero to JLPT N4 · Mode Guest Aktif
          </p>

          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 text-balance sm:text-5xl">
            Belajar Bahasa Jepang{' '}
            <span className="text-orange-500">Terstruktur</span>,{' '}
            <span className="text-purple-600">Cepat</span>, dan Interaktif
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Mulai dari Hiragana dan Katakana ala kuis cepat Tofugu, lalu kuasai kosakata, tata bahasa, dan konjugasi Minna no Nihongo I &amp; II (Bab 1–50) tahap demi tahap.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(hasOnboarded ? '/path' : '/onboarding')}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-orange-500"
            >
              <span>{hasOnboarded ? 'Lanjutkan Learning Path' : 'Mulai Belajar sebagai Guest'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/path')}
              className="btn-tactile inline-flex items-center rounded-xl border-2 border-b-4 border-purple-200 bg-purple-50 px-5 py-3 text-sm font-bold text-purple-900 hover:bg-purple-100 active:border-b-2 whitespace-nowrap shrink-0"
            >
              Buka Peta Bab 1–50
            </button>

            {!hasOnboarded && (
              <button
                type="button"
                onClick={onOpenSignIn}
                className="text-sm font-semibold text-purple-700 hover:text-orange-600 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Sudah punya progres? Sign In
              </button>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t-2 border-purple-100 pt-6 text-xs font-semibold text-slate-600 tabular-nums">
            <span className="text-orange-700">2 Aksara Kana + Goresan SVG</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-purple-700">50 Bab Minna no Nihongo (N5 &amp; N4)</span>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-orange-700">Simpan Lokal Otomatis</span>
          </div>
        </div>

        {/* Interactive Tofugu-style Live Mini Drill */}
        <div className="lg:col-span-5 flex flex-col">
          <div
            className={`flex h-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-b-4 bg-white transition-colors ${
              feedback === 'correct'
                ? 'border-emerald-500'
                : feedback === 'wrong'
                ? 'border-rose-400 animate-shake'
                : 'border-purple-200'
            }`}
          >
            <div className="flex items-center justify-between bg-purple-600 px-6 py-4 text-white">
              <div>
                <h2 className="text-sm font-bold">Kuis Cepat Kana</h2>
                <p className="text-xs font-medium text-purple-100">{current.note}</p>
              </div>
              <button
                type="button"
                onClick={() => void speakJapanese(current.char)}
                aria-label="Putar audio pelafalan"
                className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-purple-800 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 hover:bg-purple-50 active:border-b-2 whitespace-nowrap shrink-0"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Dengar</span>
              </button>
            </div>

            <div className="p-6">
              <div className="my-4 flex flex-col items-center text-center">
                <div
                  className={`flex h-28 min-w-[7.5rem] items-center justify-center rounded-2xl border-2 border-b-4 px-6 ${current.badgeColor}`}
                >
                  <span className="font-jp text-5xl font-bold tracking-tight sm:text-6xl">
                    {current.char}
                  </span>
                </div>
                <p className="mt-3 text-xs font-semibold text-slate-500">
                  Ketik bacaan Romaji lalu tekan Enter
                </p>
              </div>

              <form onSubmit={handleCheck} className="mt-5 space-y-3">
                <input
                  type="text"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={feedback !== 'idle'}
                  placeholder="Ketik romaji (contoh: a, nu, shi)"
                  aria-label="Jawaban Romaji"
                  className="w-full rounded-xl border-2 border-purple-200 bg-purple-50/30 px-4 py-3 text-center font-mono-tabular text-base font-semibold text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none disabled:opacity-80"
                />

                {feedback !== 'idle' && (
                  <div
                    className={`animate-pop-in flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-xs font-bold ${
                      feedback === 'correct'
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                        : 'border-rose-300 bg-rose-50 text-rose-900'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      {feedback === 'correct' ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-700" />
                          <span>Benar: {current.romaji}</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4 text-rose-700" />
                          <span>Jawaban tepat: {current.romaji}</span>
                        </>
                      )}
                    </span>
                    <span className="font-medium opacity-75">Enter → lanjut</span>
                  </div>
                )}

                <button
                  type="submit"
                  className={`btn-tactile w-full rounded-xl border-2 border-b-4 px-4 py-2.5 text-sm font-bold text-white active:border-b-2 whitespace-nowrap ${
                    feedback === 'correct'
                      ? 'border-emerald-700 bg-emerald-500 hover:bg-emerald-400'
                      : feedback === 'wrong'
                      ? 'border-rose-700 bg-rose-500 hover:bg-rose-400'
                      : 'border-orange-700 bg-orange-500 hover:bg-orange-400'
                  }`}
                >
                  {feedback === 'idle' ? 'Periksa Jawaban' : 'Kartu Berikutnya →'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Stage Learning Path Overview */}
      <section className="mt-16 border-t-2 border-purple-100 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              4 Tahap Kurikulum Terpadu
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Setiap tahap memiliki materi terstruktur, audio pelafalan, dan papan latihan cepat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="text-sm font-bold text-purple-700 hover:text-orange-600 hover:underline underline-offset-4 whitespace-nowrap"
          >
            Atur Titik Mulai (3 Langkah) →
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              num: '01',
              title: 'Hiragana',
              meta: '46 Dasar · Dakuon · Yoon',
              desc: 'Panduan urutan goresan, catatan huruf mirip (ぬ/め, は/ほ), dan latihan ketik cepat.',
              studySlug: 'hiragana',
              drillSlug: 'hiragana',
              cardBg: 'border-orange-200 bg-orange-50/50',
              badge: 'bg-orange-500 text-white border-orange-700',
              btn: 'border-orange-700 bg-orange-500 hover:bg-orange-400 text-white',
            },
            {
              num: '02',
              title: 'Katakana',
              meta: 'Aksara Serapan · Preset Mirip',
              desc: 'Kuasai シ/ツ dan ソ/ン beserta kosakata serapan umum di Minna no Nihongo.',
              studySlug: 'katakana',
              drillSlug: 'katakana',
              cardBg: 'border-purple-200 bg-purple-50/50',
              badge: 'bg-purple-600 text-white border-purple-800',
              btn: 'border-purple-800 bg-purple-600 hover:bg-purple-500 text-white',
            },
            {
              num: '03',
              title: 'Minna I (N5)',
              meta: 'JLPT N5 · Bab 1–25',
              desc: 'Kosakata dasar, partikel inti, kata sifat, bentuk-Te, Nai, Jisho-kei, hingga pengandaian.',
              studySlug: 'n5-bab-01',
              drillSlug: 'n5-bab-01',
              cardBg: 'border-orange-200 bg-orange-50/50',
              badge: 'bg-orange-500 text-white border-orange-700',
              btn: 'border-orange-700 bg-orange-500 hover:bg-orange-400 text-white',
            },
            {
              num: '04',
              title: 'Minna II (N4)',
              meta: 'JLPT N4 · Bab 26–50',
              desc: 'Potensial, pasif, kausatif, dugaan, serta bahasa hormat Sonkeigo dan Kenjougo.',
              studySlug: 'n4-bab-26',
              drillSlug: 'n4-bab-26',
              cardBg: 'border-purple-200 bg-purple-50/50',
              badge: 'bg-purple-600 text-white border-purple-800',
              btn: 'border-purple-800 bg-purple-600 hover:bg-purple-500 text-white',
            },
          ].map((stage) => (
            <div
              key={stage.num}
              className={`flex flex-col justify-between rounded-2xl border-2 border-b-4 p-5 ${stage.cardBg}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-b-4 font-mono-tabular text-sm font-bold ${stage.badge}`}
                  >
                    {stage.num}
                  </span>
                  <span className="text-xs font-semibold text-slate-600">{stage.meta}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {stage.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{stage.desc}</p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-200/70 pt-4">
                <button
                  type="button"
                  onClick={() => navigate(`/study/${stage.studySlug}`)}
                  className="btn-tactile rounded-xl border-2 border-b-4 border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
                >
                  Materi
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/drill/${stage.drillSlug}`)}
                  className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-2 text-xs font-bold active:border-b-2 whitespace-nowrap ${stage.btn}`}
                >
                  Latihan
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
