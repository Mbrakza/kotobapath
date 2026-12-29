import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  PenTool,
  Play,
  Volume2,
} from 'lucide-react';
import {
  HIRAGANA_CHARS,
  HIRAGANA_LOOK_ALIKES,
  HIRAGANA_SPECIAL_RULES,
} from '../../data/hiragana';
import {
  KATAKANA_CHARS,
  KATAKANA_LOANWORDS,
  KATAKANA_LOOK_ALIKES,
} from '../../data/katakana';
import { ALL_CHAPTERS, getChapterBySlug } from '../../data/chapters';
import { GuestAccountState, KanaCategory, KanaChar } from '../../types/curriculum';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';
import { StrokeViewer } from '../study/StrokeViewer';

interface StudyPageProps {
  slug: string;
  account: GuestAccountState;
  onToggleStudied: (slug: string) => void;
  onToggleHints: () => void;
}

export function StudyPage({
  slug,
  account,
  onToggleStudied,
  onToggleHints,
}: StudyPageProps) {
  const isHiragana = slug === 'hiragana';
  const isKatakana = slug === 'katakana';
  const isKana = isHiragana || isKatakana;

  if (isKana) {
    return (
      <KanaStudyView
        script={isHiragana ? 'hiragana' : 'katakana'}
        account={account}
        onToggleStudied={onToggleStudied}
      />
    );
  }

  const chapter = getChapterBySlug(slug);
  if (!chapter) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Materi tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Topik "{slug}" tidak tersedia dalam kurikulum.
        </p>
        <button
          type="button"
          onClick={() => navigate('/path')}
          className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
        >
          Kembali ke Learning Path
        </button>
      </main>
    );
  }

  const isStudied = account.progress.studiedSlugs.includes(chapter.slug);
  const showHints = account.pathConfig.showHints;
  const chapterIndex = ALL_CHAPTERS.findIndex((c) => c.slug === chapter.slug);
  const prevChapter = chapterIndex > 0 ? ALL_CHAPTERS[chapterIndex - 1] : null;
  const nextChapter =
    chapterIndex < ALL_CHAPTERS.length - 1 ? ALL_CHAPTERS[chapterIndex + 1] : null;
  const isN5 = chapter.level === 'N5';

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/path')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Learning Path</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleHints}
            className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
          >
            {showHints ? 'Sembunyikan Romaji' : 'Tampilkan Romaji'}
          </button>
          <button
            type="button"
            onClick={() => onToggleStudied(chapter.slug)}
            className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3.5 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
              isStudied
                ? 'border-[#5212C2] bg-[#6B1AF6] text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isStudied ? 'Sudah Dipelajari' : 'Tandai Selesai Baca'}</span>
          </button>
        </div>
      </div>

      <header className="mt-6 flex flex-col justify-between gap-6 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono-tabular text-xs font-semibold text-slate-500">
            JLPT {chapter.level} · {chapter.unitTitle}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
            {chapter.title}
          </h1>
          <p className="mt-1.5 font-jp text-sm font-bold text-slate-700">
            {chapter.subtitle}
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            {chapter.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate(`/flashcards/${chapter.slug}`)}
            className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
          >
            <Layers className="h-4 w-4" />
            <span>Flashcard</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`/write/${chapter.slug}`)}
            className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
          >
            <PenTool className="h-4 w-4" />
            <span>Tulis Kalimat</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`/drill/${chapter.slug}`)}
            className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-xl border-2 border-b-4 px-5 py-3 text-sm font-bold text-white active:border-b-2 whitespace-nowrap ${
              isN5
                ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
                : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
            }`}
          >
            <Play className="h-4 w-4" />
            <span>Latih Materi Ini</span>
          </button>
        </div>
      </header>

      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Kosakata Bab {chapter.number}
          </h2>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {chapter.vocab.length} kosakata inti · klik ikon suara untuk dengar
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {chapter.vocab.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 text-slate-900"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => void speakJapanese(item.kana)}
                  aria-label={`Dengar pelafalan ${item.kana}`}
                  className="btn-tactile mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-slate-200 bg-slate-50 text-slate-700 hover:border-[#6B1AF6] hover:bg-white hover:text-[#6B1AF6] active:border-b-2"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-jp text-lg font-bold text-slate-900">
                      {item.kana}
                    </span>
                    {item.kanji && (
                      <span className="font-jp text-sm font-medium text-slate-500">
                        [{item.kanji}]
                      </span>
                    )}
                    {showHints && (
                      <span className="font-mono-tabular text-xs font-semibold text-slate-500">
                        {item.romaji}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-slate-800">{item.meaning}</p>
                  {item.pos && (
                    <p className="text-xs font-medium text-slate-500">{item.pos}</p>
                  )}
                  {item.example && (
                    <p className="mt-1.5 text-xs text-slate-600">
                      <span className="font-jp font-medium text-slate-800">{item.example.jp}</span>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span>{item.example.id}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold text-slate-900">
          Pola Kalimat Inti (Bunpou)
        </h2>

        <div className="mt-4 space-y-4">
          {chapter.grammar.map((g, idx) => (
            <div
              key={g.id}
              className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5 text-slate-900 sm:p-6"
            >
              <p className="text-xs font-bold text-slate-500 tabular-nums">
                Pola {idx + 1} · {g.title}
              </p>
              <h3 className="mt-1 font-jp text-lg font-bold text-slate-900">
                {g.pattern}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {g.explanation}
              </p>

              <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                {g.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div>
                      <p className="font-jp text-sm font-bold text-slate-900">
                        {ex.jp}
                      </p>
                      {showHints && (
                        <p className="mt-0.5 font-mono-tabular text-xs font-medium text-slate-500">
                          {ex.romaji}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-slate-600">{ex.id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void speakJapanese(ex.jp)}
                      aria-label="Putar contoh kalimat"
                      className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white p-2 text-slate-700 hover:border-[#6B1AF6] hover:text-[#6B1AF6] active:border-b-2 shrink-0"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {chapter.conjugations && chapter.conjugations.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Contoh Perubahan Bentuk Kata
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {chapter.conjugations.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 text-slate-900"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>{c.targetForm}</span>
                  <span>{c.meaning}</span>
                </div>
                <div className="mt-2 flex items-center gap-2 font-jp text-base font-bold text-slate-900">
                  <span>{c.base}</span>
                  <span className="text-slate-400">→</span>
                  <span className="text-[#6B1AF6]">{c.answer}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{c.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">
        {prevChapter ? (
          <button
            type="button"
            onClick={() => navigate(`/study/${prevChapter.slug}`)}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Bab {prevChapter.number}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/study/katakana')}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Katakana</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => navigate(`/drill/${chapter.slug}`)}
          className={`btn-tactile rounded-xl border-2 border-b-4 px-6 py-2.5 text-sm font-bold text-white active:border-b-2 whitespace-nowrap ${
            isN5
              ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
              : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
          }`}
        >
          Latih Bab {chapter.number} Sekarang
        </button>

        {nextChapter ? (
          <button
            type="button"
            onClick={() => navigate(`/study/${nextChapter.slug}`)}
            className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            <span>Bab {nextChapter.number}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div />
        )}
      </footer>
    </main>
  );
}

function KanaStudyView({
  script,
  account,
  onToggleStudied,
}: {
  script: 'hiragana' | 'katakana';
  account: GuestAccountState;
  onToggleStudied: (slug: string) => void;
}) {
  const chars = script === 'hiragana' ? HIRAGANA_CHARS : KATAKANA_CHARS;
  const lookAlikes = script === 'hiragana' ? HIRAGANA_LOOK_ALIKES : KATAKANA_LOOK_ALIKES;

  const [categoryTab, setCategoryTab] = useState<'all' | KanaCategory>('gojuon');
  const [selectedChar, setSelectedChar] = useState<KanaChar>(chars[0]);

  const filteredChars = useMemo(() => {
    if (categoryTab === 'all') return chars;
    return chars.filter((c) => c.category === categoryTab);
  }, [chars, categoryTab]);

  const groupedByRow = useMemo(() => {
    const groups: { row: string; rowLabel: string; items: KanaChar[] }[] = [];
    for (const c of filteredChars) {
      const existing = groups.find((g) => g.row === c.row);
      if (existing) existing.items.push(c);
      else groups.push({ row: c.row, rowLabel: c.rowLabel, items: [c] });
    }
    return groups;
  }, [filteredChars]);

  const isStudied = account.progress.studiedSlugs.includes(script);
  const isHiragana = script === 'hiragana';

  const handleSelectChar = (c: KanaChar) => {
    setSelectedChar(c);
    void speakJapanese(c.char);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/path')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Learning Path</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleStudied(script)}
          className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3.5 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
            isStudied
              ? 'border-[#5212C2] bg-[#6B1AF6] text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{isStudied ? 'Materi Ditandai Selesai' : 'Tandai Materi Dibaca'}</span>
        </button>
      </div>

      <header className="mt-6 flex flex-col justify-between gap-6 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono-tabular text-xs font-semibold text-slate-500">
            {isHiragana ? 'Tahap 1 · Aksara Dasar Jepang' : 'Tahap 2 · Aksara Kata Serapan'}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
            Materi {isHiragana ? 'Hiragana' : 'Katakana'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Ketuk tombol huruf mana saja pada tabel untuk mendengar suara dan melihat urutan goresan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate(`/flashcards/${script}`)}
            className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
          >
            <Layers className="h-4 w-4" />
            <span>Flashcard</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`/drill/${script}`)}
            className={`btn-tactile inline-flex items-center justify-center gap-2 rounded-xl border-2 border-b-4 px-6 py-3 text-sm font-bold text-white active:border-b-2 whitespace-nowrap ${
              isHiragana
                ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
                : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
            }`}
          >
            <Play className="h-4 w-4" />
            <span>Latih Materi Ini</span>
          </button>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {[
              { id: 'gojuon' as const, label: '46 Huruf Dasar' },
              { id: 'dakuon' as const, label: 'Dakuon' },
              { id: 'handakuon' as const, label: 'Handakuon' },
              { id: 'yoon' as const, label: 'Yoon' },
              ...(script === 'katakana'
                ? [{ id: 'extended' as const, label: 'Bunyi Serapan' }]
                : []),
              { id: 'all' as const, label: 'Semua' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryTab(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  categoryTab === tab.id
                    ? isHiragana
                      ? 'bg-orange-500 text-white'
                      : 'bg-[#6B1AF6] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-5 space-y-5">
            {groupedByRow.map((group) => (
              <div key={group.row} className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 text-slate-900">
                <p className="text-xs font-bold text-slate-500">{group.rowLabel}</p>
                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                  {group.items.map((item) => {
                    const active = selectedChar.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectChar(item)}
                        className={`btn-tactile flex flex-col items-center justify-center rounded-xl border-2 border-b-4 py-3 active:border-b-2 ${
                          active
                            ? isHiragana
                              ? 'border-orange-700 bg-orange-500 text-white'
                              : 'border-[#5212C2] bg-[#6B1AF6] text-white'
                            : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-jp text-2xl font-bold">{item.char}</span>
                        <span
                          className={`mt-1 font-mono-tabular text-xs font-semibold ${
                            active ? 'text-white/90' : 'text-slate-500'
                          }`}
                        >
                          {item.romaji}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5 text-slate-900">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-slate-500">{selectedChar.rowLabel}</p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-jp text-4xl font-bold text-slate-900">
                    {selectedChar.char}
                  </span>
                  <span className="font-mono-tabular text-lg font-bold text-[#6B1AF6]">
                    {selectedChar.romaji}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void speakJapanese(selectedChar.char)}
                aria-label="Putar audio huruf"
                className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-3 py-2 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap"
              >
                <Volume2 className="h-4 w-4" />
                <span>Audio</span>
              </button>
            </div>

            <div className="pt-4">
              <StrokeViewer char={selectedChar.char} strokes={selectedChar.strokes} />

              {selectedChar.tip && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                  <span className="font-bold text-slate-900">Catatan: </span>
                  {selectedChar.tip}
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-14 border-t border-slate-200 pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Huruf yang Sering Tertukar
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Bandingkan detail bentuknya, lalu uji langsung dengan preset khusus.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/drill/${script}?preset=lookalike`)}
            className="btn-tactile rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-4 py-2 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap"
          >
            Latih Khusus Huruf Mirip
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {lookAlikes.map((pair) => (
            <div key={pair.id} className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5 text-slate-900">
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-base font-bold text-slate-900">
                  {pair.title}
                </h3>
                <div className="flex items-center gap-2 font-jp text-2xl font-bold text-slate-900">
                  {pair.chars.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => void speakJapanese(ch)}
                      className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-slate-50 px-3 py-1 hover:border-[#6B1AF6] hover:text-[#6B1AF6] active:border-b-2"
                      title={`Dengar ${ch}`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {pair.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {script === 'hiragana' ? (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Aturan Tambahan: Sokuon (っ) &amp; Vokal Panjang
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {HIRAGANA_SPECIAL_RULES.map((rule) => (
              <div key={rule.title} className="rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5 text-slate-900">
                <h3 className="text-sm font-bold text-slate-900">{rule.title}</h3>
                <p className="mt-1 font-jp text-sm font-bold text-orange-600">
                  {rule.example}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {rule.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Kosakata Serapan Umum di Minna no Nihongo
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {KATAKANA_LOANWORDS.map((lw) => (
              <div
                key={lw.id}
                className="flex items-center justify-between rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-4 text-slate-900"
              >
                <div>
                  <p className="font-jp text-base font-bold text-slate-900">{lw.katakana}</p>
                  <p className="font-mono-tabular text-xs font-semibold text-slate-500">{lw.romaji}</p>
                  <p className="mt-1 text-xs text-slate-700">{lw.meaning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void speakJapanese(lw.katakana)}
                  aria-label={`Putar ${lw.katakana}`}
                  className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-slate-50 p-2 text-slate-700 hover:border-[#6B1AF6] hover:text-[#6B1AF6] active:border-b-2"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
