import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { StartingPoint, TargetFocus, UserPathConfig } from '../../types/curriculum';
import { computeRecommendedSlug } from '../../lib/storage/guestStorage';
import { navigate } from '../../lib/router';

interface OnboardingPageProps {
  initialConfig: UserPathConfig;
  onComplete: (config: UserPathConfig) => void;
}

export function OnboardingPage({ initialConfig, onComplete }: OnboardingPageProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [startingPoint, setStartingPoint] = useState<StartingPoint>(initialConfig.startingPoint);
  const [targetFocus, setTargetFocus] = useState<TargetFocus>(initialConfig.targetFocus);
  const [showHints, setShowHints] = useState<boolean>(initialConfig.showHints);
  const [autoPlayAudio, setAutoPlayAudio] = useState<boolean>(initialConfig.autoPlayAudio);

  const finishOnboarding = (overrideStarting?: StartingPoint) => {
    const finalStart = overrideStarting || startingPoint;
    const recommendedSlug = computeRecommendedSlug({
      startingPoint: finalStart,
      targetFocus,
    });
    onComplete({
      onboardingCompleted: true,
      startingPoint: finalStart,
      targetFocus,
      showHints,
      autoPlayAudio,
      recommendedSlug,
    });
    navigate('/path');
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span className="font-mono-tabular text-slate-900">Langkah {step} dari 3</span>
        <button
          type="button"
          onClick={() => finishOnboarding('zero')}
          className="text-slate-600 hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap"
        >
          Lewati / Mulai dari Nol
        </button>
      </div>

      {/* Stepper progress bar */}
      <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
        <div
          className="h-full rounded-full bg-orange-500 transition-all duration-200"
          style={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      <div className="mt-8 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6 text-slate-900 sm:p-8">
        {step === 1 && (
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Sejauh mana Anda menguasai aksara Jepang?
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Kami akan menyorot titik awal terbaik di Learning Path. Anda tetap bebas membuka materi lain kapan saja.
            </p>

            <div className="mt-6 space-y-3">
              {[
                {
                  id: 'zero' as StartingPoint,
                  badge: 'あ',
                  badgeStyle: 'border-orange-700 bg-orange-500 text-white',
                  selectedCard: 'border-orange-500 bg-white',
                  checkStyle: 'border-orange-600 bg-orange-500 text-white',
                  title: 'Belum bisa baca Hiragana/Katakana sama sekali',
                  desc: 'Mulai dari Tahap 1: Hiragana (46 huruf dasar, goresan, dan latihan cepat).',
                },
                {
                  id: 'hiragana_done' as StartingPoint,
                  badge: 'ア',
                  badgeStyle: 'border-[#5212C2] bg-[#6B1AF6] text-white',
                  selectedCard: 'border-[#6B1AF6] bg-white',
                  checkStyle: 'border-[#6B1AF6] bg-[#6B1AF6] text-white',
                  title: 'Sudah bisa Hiragana, butuh Katakana',
                  desc: 'Mulai dari Tahap 2: Katakana dan kata serapan Minna no Nihongo.',
                },
                {
                  id: 'kana_done' as StartingPoint,
                  badge: '漢',
                  badgeStyle: 'border-orange-700 bg-orange-500 text-white',
                  selectedCard: 'border-orange-500 bg-white',
                  checkStyle: 'border-orange-600 bg-orange-500 text-white',
                  title: 'Sudah lancar Hiragana & Katakana',
                  desc: 'Langsung masuk ke kosakata dan tata bahasa Minna no Nihongo.',
                },
              ].map((opt) => {
                const selected = startingPoint === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStartingPoint(opt.id)}
                    className={`btn-tactile flex w-full items-center justify-between gap-4 rounded-2xl border-2 border-b-4 p-4 text-left active:border-b-2 ${
                      selected
                        ? opt.selectedCard
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 font-jp text-lg font-bold ${
                          selected
                            ? opt.badgeStyle
                            : 'border-slate-200 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt.badge}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{opt.desc}</p>
                      </div>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? opt.checkStyle : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Apa target belajar utama Anda saat ini?
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Pilih fokus level JLPT agar tampilan Learning Path memprioritaskan bab yang paling relevan.
            </p>

            <div className="mt-6 space-y-3">
              {[
                {
                  id: 'n5' as TargetFocus,
                  badge: 'N5',
                  badgeStyle: 'border-orange-700 bg-orange-500 text-white',
                  selectedCard: 'border-orange-500 bg-white',
                  checkStyle: 'border-orange-600 bg-orange-500 text-white',
                  title: 'Zero to JLPT N5',
                  desc: 'Fokus menguasai Aksara Kana serta Minna no Nihongo I (Bab 1–25).',
                },
                {
                  id: 'n4' as TargetFocus,
                  badge: 'N4',
                  badgeStyle: 'border-[#5212C2] bg-[#6B1AF6] text-white',
                  selectedCard: 'border-[#6B1AF6] bg-white',
                  checkStyle: 'border-[#6B1AF6] bg-[#6B1AF6] text-white',
                  title: 'JLPT N5 ke N4',
                  desc: 'Fokus pada Minna no Nihongo II (Bab 26–50), konjugasi lanjutan, dan Keigo.',
                },
                {
                  id: 'free' as TargetFocus,
                  badge: 'ALL',
                  badgeStyle: 'border-orange-700 bg-orange-500 text-white',
                  selectedCard: 'border-orange-500 bg-white',
                  checkStyle: 'border-orange-600 bg-orange-500 text-white',
                  title: 'Eksplorasi Bebas',
                  desc: 'Tampilkan seluruh tahap secara seimbang sebagai referensi dan latihan bebas.',
                },
              ].map((opt) => {
                const selected = targetFocus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTargetFocus(opt.id)}
                    className={`btn-tactile flex w-full items-center justify-between gap-4 rounded-2xl border-2 border-b-4 p-4 text-left active:border-b-2 ${
                      selected
                        ? opt.selectedCard
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 font-mono-tabular text-xs font-bold ${
                          selected
                            ? opt.badgeStyle
                            : 'border-slate-200 bg-slate-100 text-slate-700'
                        }`}
                      >
                        {opt.badge}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{opt.desc}</p>
                      </div>
                    </div>
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? opt.checkStyle : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Preferensi Bantuan &amp; Audio
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Anda dapat mengubah pengaturan ini kapan saja langsung dari panel kontrol saat latihan.
            </p>

            <div className="mt-6 space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-900">Bantuan Bacaan (Romaji / Furigana)</p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setShowHints(true)}
                    className={`btn-tactile rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left text-xs font-bold active:border-b-2 ${
                      showHints
                        ? 'border-orange-700 bg-orange-500 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Tampilkan Romaji &amp; Bantuan (Disarankan untuk pemula)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHints(false)}
                    className={`btn-tactile rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left text-xs font-bold active:border-b-2 ${
                      !showHints
                        ? 'border-orange-700 bg-orange-500 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Sembunyikan Bantuan (Fokus huruf &amp; Kanji asli)
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-bold text-slate-900">Auto-Play Audio Pelafalan (ja-JP)</p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setAutoPlayAudio(true)}
                    className={`btn-tactile rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left text-xs font-bold active:border-b-2 ${
                      autoPlayAudio
                        ? 'border-[#5212C2] bg-[#6B1AF6] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Aktif (Putar otomatis saat kartu baru muncul)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoPlayAudio(false)}
                    className={`btn-tactile rounded-xl border-2 border-b-4 px-3.5 py-2.5 text-left text-xs font-bold active:border-b-2 ${
                      !autoPlayAudio
                        ? 'border-[#5212C2] bg-[#6B1AF6] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Mati (Putar hanya saat tombol audio ditekan)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap"
            >
              <span>Lanjut</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => finishOnboarding()}
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap"
            >
              <span>Buka Learning Path</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
