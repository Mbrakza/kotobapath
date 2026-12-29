import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Layers,
  PenTool,
  RotateCcw,
  Search,
  Shuffle,
  Volume2,
  X,
} from 'lucide-react';
import { HIRAGANA_CHARS } from '../../data/hiragana';
import { KATAKANA_CHARS } from '../../data/katakana';
import { ALL_CHAPTERS, getChapterBySlug } from '../../data/chapters';
import {
  GuestAccountState,
  KanaCategory,
  MistakeItem,
} from '../../types/curriculum';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';

interface FlashcardPageProps {
  slug?: string;
  account: GuestAccountState;
  onRecordResult: (
    slug: string,
    isCorrect: boolean,
    mistake?: Omit<MistakeItem, 'wrongCount' | 'lastMissedAt'>
  ) => void;
  onToggleHints: () => void;
}

interface FlashcardItem {
  id: string;
  mistakeKey: string;
  slug: string;
  category: 'kana' | 'vocab' | 'grammar';
  badge: string;
  frontMain: string;
  frontSub?: string;
  frontHint?: string;
  frontIsJp: boolean;
  backMain: string;
  backSub?: string;
  backExtra?: string;
  audioText?: string;
  romaji?: string;
  explanation: string;
}

type KanaDirection = 'kana-to-romaji' | 'romaji-to-kana';
type ChapterMode = 'vocab-jp-id' | 'vocab-id-jp' | 'sentence-id-jp';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function FlashcardPage({
  slug,
  account,
  onRecordResult,
  onToggleHints,
}: FlashcardPageProps) {
  if (!slug) {
    return <FlashcardDeckPicker account={account} />;
  }

  return (
    <FlashcardSession
      slug={slug}
      account={account}
      onRecordResult={onRecordResult}
      onToggleHints={onToggleHints}
    />
  );
}

function FlashcardDeckPicker({ account }: { account: GuestAccountState }) {
  const [filter, setFilter] = useState<'all' | 'N5' | 'N4'>('all');
  const [query, setQuery] = useState('');

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CHAPTERS.filter((ch) => {
      if (filter === 'N5' && ch.level !== 'N5') return false;
      if (filter === 'N4' && ch.level !== 'N4') return false;
      if (!q) return true;
      return (
        ch.title.toLowerCase().includes(q) ||
        ch.subtitle.toLowerCase().includes(q) ||
        `bab ${ch.number}`.includes(q)
      );
    });
  }, [filter, query]);

  const recommended = account.pathConfig.recommendedSlug;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
      <section className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-slate-500">
            Active Recall · Mode Tebak Kartu
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
            Flashcard KotobaPath
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Latih hafalan dengan membalik kartu: tebak bacaan Kana, arti kosakata, hingga kalimat Bahasa Jepang. Kartu yang belum hafal otomatis muncul lagi sampai Anda kuasai.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/flashcards/${recommended}`)}
          className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-400 active:border-b-2 whitespace-nowrap shrink-0"
        >
          <Layers className="h-4 w-4" />
          <span>Mulai Deck Rekomendasi</span>
        </button>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Deck Aksara (Kana)
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              slug: 'hiragana',
              glyph: 'あ',
              title: 'Flashcard Hiragana',
              desc: `${HIRAGANA_CHARS.length} kartu huruf (Gojuon, Dakuon, Handakuon, Yoon).`,
              accent: 'border-orange-700 bg-orange-500 text-white',
              btn: 'border-orange-700 bg-orange-500 hover:bg-orange-400 text-white',
            },
            {
              slug: 'katakana',
              glyph: 'ア',
              title: 'Flashcard Katakana',
              desc: `${KATAKANA_CHARS.length} kartu huruf termasuk bunyi serapan.`,
              accent: 'border-[#5212C2] bg-[#6B1AF6] text-white',
              btn: 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8] text-white',
            },
          ].map((deck) => (
            <div
              key={deck.slug}
              className="flex items-center justify-between gap-4 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-b-4 font-jp text-2xl font-bold ${deck.accent}`}
                >
                  {deck.glyph}
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {deck.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">{deck.desc}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/flashcards/${deck.slug}`)}
                className={`btn-tactile rounded-xl border-2 border-b-4 px-4 py-2 text-xs font-bold active:border-b-2 whitespace-nowrap ${deck.btn}`}
              >
                Buka Deck
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 self-start">
            {[
              { id: 'all' as const, label: 'Semua Bab (1–50)' },
              { id: 'N5' as const, label: 'JLPT N5 (Bab 1–25)' },
              { id: 'N4' as const, label: 'JLPT N4 (Bab 26–50)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                  filter === t.id
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari bab atau topik..."
              aria-label="Cari deck flashcard"
              className="w-full rounded-xl border-2 border-slate-200 bg-white py-2 pl-9 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6B1AF6] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredChapters.map((ch) => {
            const isN5 = ch.level === 'N5';
            return (
              <div
                key={ch.slug}
                className="flex flex-col justify-between rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-5 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg px-2 py-0.5 font-mono-tabular text-[11px] font-bold ${
                        isN5
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-[#6B1AF6]/10 text-[#6B1AF6]'
                      }`}
                    >
                      JLPT {ch.level} · Bab {ch.number}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {ch.vocab.length} kata · {ch.sentences.length} kalimat
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                    {ch.title}
                  </h3>
                  <p className="mt-1 font-jp text-xs font-semibold text-slate-600 line-clamp-1">
                    {ch.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/write/${ch.slug}`)}
                    className="btn-tactile inline-flex items-center gap-1 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2 whitespace-nowrap"
                  >
                    <PenTool className="h-3 w-3" />
                    <span>Tulis</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/flashcards/${ch.slug}`)}
                    className={`btn-tactile inline-flex items-center gap-1 rounded-xl border-2 border-b-4 px-3.5 py-1.5 text-xs font-bold text-white active:border-b-2 whitespace-nowrap ${
                      isN5
                        ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
                        : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    <span>Mulai Flashcard</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}

function FlashcardSession({
  slug,
  account,
  onRecordResult,
  onToggleHints,
}: {
  slug: string;
  account: GuestAccountState;
  onRecordResult: FlashcardPageProps['onRecordResult'];
  onToggleHints: () => void;
}) {
  const isHiragana = slug === 'hiragana';
  const isKatakana = slug === 'katakana';
  const isKana = isHiragana || isKatakana;
  const chapter = !isKana ? getChapterBySlug(slug) : undefined;

  const [kanaCategory, setKanaCategory] = useState<'all' | KanaCategory>('gojuon');
  const [kanaDirection, setKanaDirection] = useState<KanaDirection>('kana-to-romaji');
  const [chapterMode, setChapterMode] = useState<ChapterMode>('vocab-jp-id');
  const [isShuffled, setIsShuffled] = useState(false);

  const baseCards = useMemo<FlashcardItem[]>(() => {
    if (isKana) {
      const source = isHiragana ? HIRAGANA_CHARS : KATAKANA_CHARS;
      const filtered =
        kanaCategory === 'all'
          ? source
          : source.filter((c) => c.category === kanaCategory);

      return filtered.map((c) => {
        const frontIsKana = kanaDirection === 'kana-to-romaji';
        return {
          id: `${slug}:${c.id}:${kanaDirection}`,
          mistakeKey: `${slug}:${c.char}`,
          slug,
          category: 'kana',
          badge: c.rowLabel,
          frontMain: frontIsKana ? c.char : c.romaji,
          frontSub: frontIsKana ? 'Tebak bacaan romaji-nya' : `Tebak huruf ${isHiragana ? 'Hiragana' : 'Katakana'}-nya`,
          frontIsJp: frontIsKana,
          backMain: frontIsKana ? c.romaji : c.char,
          backSub: frontIsKana ? c.char : c.romaji,
          backExtra: c.tip,
          audioText: c.char,
          romaji: c.romaji,
          explanation: c.tip || `${c.char} dibaca "${c.romaji}" (${c.rowLabel}).`,
        };
      });
    }

    if (!chapter) return [];

    if (chapterMode === 'sentence-id-jp') {
      return chapter.sentences.map((s) => ({
        id: `${chapter.slug}:s:${s.id}`,
        mistakeKey: `${chapter.slug}:grammar:${s.id}`,
        slug: chapter.slug,
        category: 'grammar',
        badge: `Kalimat · Bab ${chapter.number}`,
        frontMain: s.promptId,
        frontSub: 'Tebak kalimat Bahasa Jepangnya',
        frontHint: s.blankSentence,
        frontIsJp: false,
        backMain: s.japaneseFull,
        backSub: s.romaji,
        backExtra: s.explanation,
        audioText: s.japaneseFull,
        romaji: s.romaji,
        explanation: `${s.japaneseFull} — ${s.explanation}`,
      }));
    }

    return chapter.vocab.map((v) => {
      const jpToId = chapterMode === 'vocab-jp-id';
      const jpDisplay = v.kanji ? `${v.kanji}（${v.kana}）` : v.kana;
      return {
        id: `${chapter.slug}:v:${v.id}:${chapterMode}`,
        mistakeKey: `${chapter.slug}:vocab:${v.id}`,
        slug: chapter.slug,
        category: 'vocab',
        badge: v.pos ? `${v.pos} · Bab ${chapter.number}` : `Kosakata · Bab ${chapter.number}`,
        frontMain: jpToId ? jpDisplay : v.meaning,
        frontSub: jpToId ? 'Tebak artinya dalam Bahasa Indonesia' : 'Tebak bahasa Jepangnya',
        frontHint: jpToId ? v.romaji : undefined,
        frontIsJp: jpToId,
        backMain: jpToId ? v.meaning : jpDisplay,
        backSub: v.romaji,
        backExtra: v.example ? `${v.example.jp} — ${v.example.id}` : undefined,
        audioText: v.kana,
        romaji: v.romaji,
        explanation: v.example
          ? `${v.kana} (${v.romaji}) = ${v.meaning}. Contoh: ${v.example.jp}`
          : `${v.kana} (${v.romaji}) berarti "${v.meaning}".`,
      };
    });
  }, [isKana, isHiragana, slug, kanaCategory, kanaDirection, chapter, chapterMode]);

  const [queue, setQueue] = useState<FlashcardItem[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [missedIds, setMissedIds] = useState<string[]>([]);

  const resetSession = useCallback(
    (cards: FlashcardItem[], shuffle: boolean) => {
      setQueue(shuffle ? shuffleArray(cards) : cards);
      setFlipped(false);
      setMasteredIds([]);
      setMissedIds([]);
    },
    []
  );

  useEffect(() => {
    resetSession(baseCards, isShuffled);
  }, [baseCards, isShuffled, resetSession]);

  const currentCard = queue[0];
  const isFinished = baseCards.length > 0 && queue.length === 0;
  const totalUnique = baseCards.length;
  const masteredCount = masteredIds.length;
  const progressPct = totalUnique > 0 ? Math.round((masteredCount / totalUnique) * 100) : 0;

  const usePurple = isKatakana || chapter?.level === 'N4';
  const primaryBtn = usePurple
    ? 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
    : 'border-orange-700 bg-orange-500 hover:bg-orange-400';
  const activeTabBg = usePurple ? 'bg-[#6B1AF6] text-white' : 'bg-orange-500 text-white';

  const handleFlip = useCallback(() => {
    setFlipped((prev) => {
      const next = !prev;
      if (next && currentCard?.audioText && account.pathConfig.autoPlayAudio) {
        void speakJapanese(currentCard.audioText);
      }
      return next;
    });
  }, [currentCard?.audioText, account.pathConfig.autoPlayAudio]);

  const handleGrade = useCallback(
    (knewIt: boolean) => {
      if (!currentCard) return;

      onRecordResult(
        currentCard.slug,
        knewIt,
        knewIt
          ? undefined
          : {
              id: currentCard.mistakeKey,
              slug: currentCard.slug,
              category: currentCard.category,
              prompt: currentCard.frontMain,
              promptSub: currentCard.badge,
              correctAnswer: currentCard.backMain,
              romaji: currentCard.romaji,
              explanation: currentCard.explanation,
              audioText: currentCard.audioText,
            }
      );

      setFlipped(false);

      if (knewIt) {
        setMasteredIds((prev) =>
          prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]
        );
        setQueue((prev) => prev.slice(1));
      } else {
        setMissedIds((prev) =>
          prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]
        );
        // Spaced repetition inside session: push missed card back 3 positions (or end of queue)
        setQueue((prev) => {
          const rest = prev.slice(1);
          const insertAt = Math.min(3, rest.length);
          return [...rest.slice(0, insertAt), currentCard, ...rest.slice(insertAt)];
        });
      }
    },
    [currentCard, onRecordResult]
  );

  // Keyboard shortcuts: Space/Enter to flip, 1/Left = Belum Hafal, 2/Right = Hafal, R = Audio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (isFinished || !currentCard) return;

      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === 'r' || e.key === 'R') {
        if (currentCard.audioText) {
          e.preventDefault();
          void speakJapanese(currentCard.audioText);
        }
      } else if (flipped && (e.key === '1' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        handleGrade(false);
      } else if (flipped && (e.key === '2' || e.key === 'ArrowRight')) {
        e.preventDefault();
        handleGrade(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentCard, flipped, isFinished, handleFlip, handleGrade]);

  if (!isKana && !chapter) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Deck Flashcard tidak ditemukan
        </h1>
        <button
          type="button"
          onClick={() => navigate('/flashcards')}
          className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
        >
          Pilih Deck Flashcard
        </button>
      </main>
    );
  }

  const deckTitle = isHiragana
    ? 'Flashcard Hiragana'
    : isKatakana
    ? 'Flashcard Katakana'
    : `Flashcard ${chapter!.title}`;

  const showHints = account.pathConfig.showHints;

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/path')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Learning Path</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/flashcards')}
            className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            Ganti Deck
          </button>
          <button
            type="button"
            onClick={onToggleHints}
            className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            {showHints ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showHints ? 'Sembunyikan Hint' : 'Tampilkan Hint'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsShuffled((s) => !s)}
            className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 ${
              isShuffled
                ? `${primaryBtn} text-white`
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>{isShuffled ? 'Diacak' : 'Acak'}</span>
          </button>
        </div>
      </div>

      <header className="mt-5">
        <p className="font-mono-tabular text-xs font-semibold text-slate-500">
          Mode Tebak Kartu · Tekan Spasi untuk membalik
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          {deckTitle}
        </h1>

        {/* Mode / Category Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {isKana ? (
            <>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                {[
                  { id: 'kana-to-romaji' as const, label: 'Huruf → Romaji' },
                  { id: 'romaji-to-kana' as const, label: 'Romaji → Huruf' },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setKanaDirection(d.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      kanaDirection === d.id
                        ? activeTabBg
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
                {[
                  { id: 'gojuon' as const, label: 'Dasar' },
                  { id: 'dakuon' as const, label: 'Dakuon' },
                  { id: 'handakuon' as const, label: 'Handakuon' },
                  { id: 'yoon' as const, label: 'Yoon' },
                  { id: 'all' as const, label: 'Semua' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setKanaCategory(c.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      kanaCategory === c.id
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
              {[
                { id: 'vocab-jp-id' as const, label: 'Kosakata (JP → ID)' },
                { id: 'vocab-id-jp' as const, label: 'Kosakata (ID → JP)' },
                { id: 'sentence-id-jp' as const, label: 'Kalimat (ID → JP)' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChapterMode(m.id)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    chapterMode === m.id
                      ? activeTabBg
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
            <span>
              Hafal: <span className="text-emerald-600">{masteredCount}</span> / {totalUnique} kartu
            </span>
            <span>Sisa antrean: {queue.length}</span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                usePurple ? 'bg-[#6B1AF6]' : 'bg-orange-500'
              }`}
              style={{ width: `${Math.max(progressPct, masteredCount > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>
      </header>

      {isFinished ? (
        <section className="animate-pop-in mt-8 rounded-2xl border-2 border-b-4 border-slate-200 bg-white p-8 text-center">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-4 text-white ${primaryBtn}`}
          >
            <Check className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-bold text-[#6B1AF6]">Semua Kartu Dikuasai!</p>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {totalUnique} / {totalUnique} Kartu Selesai
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            {missedIds.length === 0
              ? 'Mantap! Semua kartu langsung hafal pada percobaan pertama.'
              : `${totalUnique - missedIds.length} kartu langsung hafal, ${missedIds.length} kartu sempat diulang hingga berhasil.`}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => resetSession(baseCards, isShuffled)}
              className={`btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 px-5 py-2.5 text-sm font-bold text-white active:border-b-2 ${primaryBtn}`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi Semua</span>
            </button>
            {missedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const missedSet = new Set(missedIds);
                  const subset = baseCards.filter((c) => missedSet.has(c.id));
                  resetSession(subset, true);
                }}
                className="btn-tactile rounded-xl border-2 border-b-4 border-rose-700 bg-rose-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-400 active:border-b-2"
              >
                Latih {missedIds.length} Kartu Sulit
              </button>
            )}
            {chapter && (
              <button
                type="button"
                onClick={() => navigate(`/write/${chapter.slug}`)}
                className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2"
              >
                <PenTool className="h-4 w-4" />
                <span>Lanjut Nulis Kalimat</span>
              </button>
            )}
          </div>
        </section>
      ) : currentCard ? (
        <section className="mt-7">
          {/* 3D Flip Card */}
          <div className="flashcard-scene">
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? 'Balik ke sisi depan kartu' : 'Balik kartu untuk melihat jawaban'}
              onClick={handleFlip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleFlip();
                }
              }}
              className={`flashcard-inner min-h-[360px] cursor-pointer select-none ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* FRONT FACE */}
              <div className="flashcard-face absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-b-4 border-slate-200 bg-white p-6 sm:p-8 shadow-xs hover:border-slate-300">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                    {currentCard.badge}
                  </span>
                  {currentCard.frontIsJp && currentCard.audioText && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void speakJapanese(currentCard.audioText!);
                      }}
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#6B1AF6] hover:text-[#6B1AF6] active:border-b-2"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Audio (R)</span>
                    </button>
                  )}
                </div>

                <div className="my-6 flex flex-col items-center justify-center text-center">
                  <p
                    className={`font-bold text-slate-900 ${
                      isKana
                        ? 'font-jp text-6xl sm:text-7xl'
                        : currentCard.frontIsJp
                        ? 'font-jp text-3xl sm:text-4xl'
                        : 'font-display text-2xl sm:text-3xl'
                    }`}
                  >
                    {currentCard.frontMain}
                  </p>

                  {showHints && currentCard.frontHint && (
                    <p className="mt-3 rounded-lg bg-[#6B1AF6]/8 px-3 py-1 font-mono-tabular text-xs font-bold text-[#6B1AF6]">
                      Hint: {currentCard.frontHint}
                    </p>
                  )}

                  {currentCard.frontSub && (
                    <p className="mt-4 text-xs font-medium text-slate-500">
                      {currentCard.frontSub}
                    </p>
                  )}
                </div>

                <div className="text-center text-xs font-bold text-slate-400">
                  Klik kartu atau tekan <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] text-slate-600">Spasi</kbd> untuk membuka jawaban
                </div>
              </div>

              {/* BACK FACE */}
              <div
                className={`flashcard-face flashcard-face-back absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-b-4 bg-white p-6 sm:p-8 shadow-xs ${
                  usePurple ? 'border-[#6B1AF6]' : 'border-orange-500'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      usePurple
                        ? 'bg-[#6B1AF6]/10 text-[#6B1AF6]'
                        : 'bg-orange-100 text-orange-700'
                    }`}
                  >
                    Jawaban
                  </span>
                  {currentCard.audioText && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void speakJapanese(currentCard.audioText!);
                      }}
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Dengar (R)</span>
                    </button>
                  )}
                </div>

                <div className="my-5 flex flex-col items-center justify-center text-center">
                  <p
                    className={`font-bold text-slate-900 ${
                      isKana && kanaDirection === 'romaji-to-kana'
                        ? 'font-jp text-6xl sm:text-7xl'
                        : !currentCard.frontIsJp
                        ? 'font-jp text-2xl sm:text-3xl'
                        : 'font-display text-2xl sm:text-3xl'
                    }`}
                  >
                    {currentCard.backMain}
                  </p>

                  {currentCard.backSub && (
                    <p className="mt-2 font-mono-tabular text-sm font-bold text-[#6B1AF6]">
                      {currentCard.backSub}
                    </p>
                  )}

                  {currentCard.backExtra && (
                    <p className="mt-4 max-w-lg rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs leading-relaxed text-slate-700">
                      {currentCard.backExtra}
                    </p>
                  )}
                </div>

                <div className="text-center text-xs font-medium text-slate-400">
                  Apakah tebakan Anda sudah tepat? Pilih penilaian di bawah
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6">
            {!flipped ? (
              <button
                type="button"
                onClick={handleFlip}
                className={`btn-tactile w-full rounded-2xl border-2 border-b-4 px-6 py-3.5 text-sm font-bold text-white active:border-b-2 ${primaryBtn}`}
              >
                Lihat Jawaban (Spasi)
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3 animate-pop-in">
                <button
                  type="button"
                  onClick={() => handleGrade(false)}
                  className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-rose-700 bg-rose-500 px-4 py-3.5 text-sm font-bold text-white hover:bg-rose-400 active:border-b-2"
                >
                  <X className="h-4 w-4" />
                  <span>Belum Hafal · Ulangi (1)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleGrade(true)}
                  className="btn-tactile inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-4 py-3.5 text-sm font-bold text-white hover:bg-emerald-400 active:border-b-2"
                >
                  <Check className="h-4 w-4" />
                  <span>Sudah Hafal (2)</span>
                </button>
              </div>
            )}
          </div>
        </section>
      ) : null}
    </main>
  );
}
