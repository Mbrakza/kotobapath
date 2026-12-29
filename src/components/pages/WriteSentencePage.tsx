import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eraser,
  Eye,
  EyeOff,
  Keyboard,
  Layers,
  Lightbulb,
  PenTool,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { ALL_CHAPTERS, getChapterBySlug } from '../../data/chapters';
import { GuestAccountState, MistakeItem } from '../../types/curriculum';
import {
  convertRomajiToHiragana,
  isSentenceMatch,
  normalizeSentence,
} from '../../lib/romajiToKana';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';

interface WriteSentencePageProps {
  slug?: string;
  account: GuestAccountState;
  onRecordResult: (
    slug: string,
    isCorrect: boolean,
    mistake?: Omit<MistakeItem, 'wrongCount' | 'lastMissedAt'>
  ) => void;
}

interface WritingPrompt {
  id: string;
  mistakeKey: string;
  promptId: string;
  japaneseFull: string;
  romaji: string;
  tokens: string[];
  blankSentence?: string;
  explanation: string;
  grammarHint?: string;
}

type WriteMode = 'type' | 'canvas';

function shuffleStrings(arr: string[]): string[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function WriteSentencePage({
  slug,
  account,
  onRecordResult,
}: WriteSentencePageProps) {
  if (!slug) {
    return <WriteChapterPicker account={account} />;
  }

  return (
    <WriteSentenceSession
      slug={slug}
      account={account}
      onRecordResult={onRecordResult}
    />
  );
}

function WriteChapterPicker({ account }: { account: GuestAccountState }) {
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

  const recommendedChapter =
    getChapterBySlug(account.pathConfig.recommendedSlug)?.slug || 'n5-bab-01';

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
      <section className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-tabular text-xs font-semibold uppercase tracking-widest text-slate-500">
            Learning Path · Latihan Menulis Kalimat
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
            Belajar Nulis Kalimat Bahasa Jepang
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Latih kemampuan menyusun dan menulis kalimat sesuai pola Minna no Nihongo Bab 1–50. Bisa diketik dengan konversi Romaji → Hiragana otomatis atau ditulis langsung di kanvas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/write/${recommendedChapter}`)}
          className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 whitespace-nowrap shrink-0"
        >
          <PenTool className="h-4 w-4" />
          <span>Mulai Bab Rekomendasi</span>
        </button>
      </section>

      <section className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                  ? 'bg-[#6B1AF6] text-white'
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
            placeholder="Cari bab atau pola kalimat..."
            aria-label="Cari bab latihan menulis kalimat"
            className="w-full rounded-xl border-2 border-slate-200 bg-white py-2 pl-9 pr-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#6B1AF6] focus:outline-none"
          />
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredChapters.map((ch) => {
          const isN5 = ch.level === 'N5';
          const sentenceCount =
            ch.sentences.length +
            ch.grammar.reduce((acc, g) => acc + g.examples.length, 0);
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
                    {sentenceCount} kalimat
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
                  className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3.5 py-1.5 text-xs font-bold text-white active:border-b-2 whitespace-nowrap ${
                    isN5
                      ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
                      : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]'
                  }`}
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Latihan Nulis</span>
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
}

function WriteSentenceSession({
  slug,
  account,
  onRecordResult,
}: {
  slug: string;
  account: GuestAccountState;
  onRecordResult: WriteSentencePageProps['onRecordResult'];
}) {
  const chapter = getChapterBySlug(slug);

  const prompts = useMemo<WritingPrompt[]>(() => {
    if (!chapter) return [];
    const items: WritingPrompt[] = [];
    const seen = new Set<string>();

    for (const s of chapter.sentences) {
      const key = normalizeSentence(s.japaneseFull);
      if (seen.has(key)) continue;
      seen.add(key);
      items.push({
        id: s.id,
        mistakeKey: `${chapter.slug}:write:${s.id}`,
        promptId: s.promptId,
        japaneseFull: s.japaneseFull,
        romaji: s.romaji,
        tokens: s.tokens,
        blankSentence: s.blankSentence,
        explanation: s.explanation,
      });
    }

    // Also include grammar example sentences so each chapter has plenty of writing practice
    for (const g of chapter.grammar) {
      for (let i = 0; i < g.examples.length; i++) {
        const ex = g.examples[i];
        const key = normalizeSentence(ex.jp);
        if (seen.has(key)) continue;
        seen.add(key);
        const tokens = ex.jp
          .split(/\s+/)
          .map((t) => t.trim())
          .filter(Boolean);
        items.push({
          id: `${g.id}-ex-${i}`,
          mistakeKey: `${chapter.slug}:write:${g.id}-${i}`,
          promptId: ex.id,
          japaneseFull: ex.jp,
          romaji: ex.romaji,
          tokens,
          explanation: `${g.pattern} — ${g.explanation}`,
          grammarHint: g.pattern,
        });
      }
    }

    return items;
  }, [chapter]);

  const [mode, setMode] = useState<WriteMode>('type');
  const [autoKana, setAutoKana] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [typedValue, setTypedValue] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [showWordBank, setShowWordBank] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });

  // Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [showTraceGuide, setShowTraceGuide] = useState(true);
  const [canvasRevealed, setCanvasRevealed] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  }, []);

  useEffect(() => {
    setCurrentIdx(0);
    setTypedValue('');
    setHintLevel(0);
    setShowWordBank(false);
    setFeedback('idle');
    setSessionStats({ correct: 0, total: 0 });
    setCanvasRevealed(false);
    clearCanvas();
  }, [slug, clearCanvas]);

  const currentPrompt = prompts[currentIdx];
  const isFinished = prompts.length > 0 && currentIdx >= prompts.length;

  const shuffledTokens = useMemo(() => {
    if (!currentPrompt) return [];
    return shuffleStrings(currentPrompt.tokens);
  }, [currentPrompt]);

  useEffect(() => {
    if (!currentPrompt || isFinished) return;
    if (mode === 'type' && feedback === 'idle') {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [currentIdx, mode, feedback, currentPrompt, isFinished]);

  if (!chapter) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Bab latihan menulis tidak ditemukan
        </h1>
        <button
          type="button"
          onClick={() => navigate('/write')}
          className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-orange-700 bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
        >
          Pilih Bab Lain
        </button>
      </main>
    );
  }

  const chapterIndex = ALL_CHAPTERS.findIndex((c) => c.slug === chapter.slug);
  const nextChapter =
    chapterIndex >= 0 && chapterIndex < ALL_CHAPTERS.length - 1
      ? ALL_CHAPTERS[chapterIndex + 1]
      : null;

  const isN5 = chapter.level === 'N5';
  const primaryBtn = isN5
    ? 'border-orange-700 bg-orange-500 hover:bg-orange-400'
    : 'border-[#5212C2] bg-[#6B1AF6] hover:bg-[#7A2FF8]';
  const activeTabBg = isN5 ? 'bg-orange-500 text-white' : 'bg-[#6B1AF6] text-white';

  const handleInputChange = (raw: string) => {
    if (autoKana) {
      setTypedValue(convertRomajiToHiragana(raw, false));
    } else {
      setTypedValue(raw);
    }
  };

  const handleAppendToken = (token: string) => {
    if (feedback !== 'idle') return;
    setTypedValue((prev) => (prev ? `${prev} ${token}` : token));
    inputRef.current?.focus();
  };

  const handleCheckTyped = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentPrompt || feedback !== 'idle') return;
    const finalized = autoKana
      ? convertRomajiToHiragana(typedValue, true)
      : typedValue.trim();
    if (!finalized.trim()) return;

    if (autoKana) setTypedValue(finalized);

    const correct = isSentenceMatch(
      finalized,
      currentPrompt.japaneseFull,
      currentPrompt.romaji
    );

    setFeedback(correct ? 'correct' : 'wrong');
    setSessionStats((prev) => ({
      correct: prev.correct + (correct ? 1 : 0),
      total: prev.total + 1,
    }));

    if (account.pathConfig.autoPlayAudio) {
      void speakJapanese(currentPrompt.japaneseFull);
    }

    onRecordResult(
      chapter.slug,
      correct,
      correct
        ? undefined
        : {
            id: currentPrompt.mistakeKey,
            slug: chapter.slug,
            category: 'grammar',
            prompt: currentPrompt.promptId,
            promptSub: `Tulis Kalimat · ${chapter.title}`,
            correctAnswer: currentPrompt.japaneseFull,
            romaji: currentPrompt.romaji,
            explanation: currentPrompt.explanation,
            audioText: currentPrompt.japaneseFull,
          }
    );
  };

  const handleNext = () => {
    setCurrentIdx((i) => i + 1);
    setTypedValue('');
    setHintLevel(0);
    setShowWordBank(false);
    setFeedback('idle');
    setCanvasRevealed(false);
    clearCanvas();
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setTypedValue('');
    setHintLevel(0);
    setShowWordBank(false);
    setFeedback('idle');
    setSessionStats({ correct: 0, total: 0 });
    setCanvasRevealed(false);
    clearCanvas();
  };

  // Canvas pointer handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCanvasPoint(e);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(x, y);
    drawingRef.current = true;
    setHasDrawn(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleCanvasGrade = (mastered: boolean) => {
    if (!currentPrompt) return;
    setSessionStats((prev) => ({
      correct: prev.correct + (mastered ? 1 : 0),
      total: prev.total + 1,
    }));
    onRecordResult(
      chapter.slug,
      mastered,
      mastered
        ? undefined
        : {
            id: currentPrompt.mistakeKey,
            slug: chapter.slug,
            category: 'grammar',
            prompt: currentPrompt.promptId,
            promptSub: `Tulis Kalimat · ${chapter.title}`,
            correctAnswer: currentPrompt.japaneseFull,
            romaji: currentPrompt.romaji,
            explanation: currentPrompt.explanation,
            audioText: currentPrompt.japaneseFull,
          }
    );
    handleNext();
  };

  const progressPct =
    prompts.length > 0 ? Math.round((Math.min(currentIdx, prompts.length) / prompts.length) * 100) : 0;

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
            onClick={() => navigate(`/study/${chapter.slug}`)}
            className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            Lihat Materi
          </button>
          <button
            type="button"
            onClick={() => navigate('/write')}
            className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 active:border-b-2"
          >
            Pilih Bab Lain
          </button>
        </div>
      </div>

      <header className="mt-5">
        <p className="font-mono-tabular text-xs font-semibold text-slate-500">
          JLPT {chapter.level} · Belajar Nulis Kalimat
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          {chapter.title}
        </h1>
        <p className="mt-1 font-jp text-xs font-semibold text-slate-600">
          {chapter.subtitle}
        </p>

        {/* Mode Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setMode('type')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                mode === 'type' ? activeTabBg : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span>Ketik Kalimat</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('canvas')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                mode === 'canvas' ? activeTabBg : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>Kanvas Tulis Tangan</span>
            </button>
          </div>

          {mode === 'type' && (
            <button
              type="button"
              onClick={() => setAutoKana((v) => !v)}
              className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 ${
                autoKana
                  ? 'border-[#5212C2] bg-[#6B1AF6] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Auto Hiragana: {autoKana ? 'ON' : 'OFF'}</span>
            </button>
          )}
        </div>

        {/* Progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
            <span>
              Kalimat {Math.min(currentIdx + 1, prompts.length)} / {prompts.length}
            </span>
            <span className="text-emerald-600">{sessionStats.correct} tepat</span>
          </div>
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200 p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isN5 ? 'bg-orange-500' : 'bg-[#6B1AF6]'
              }`}
              style={{ width: `${Math.max(progressPct, currentIdx > 0 ? 5 : 0)}%` }}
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
          <p className="mt-4 text-xs font-bold text-[#6B1AF6]">Latihan Nulis Kalimat Selesai</p>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {sessionStats.correct} / {sessionStats.total} Kalimat Tepat
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Bagus! Menulis kalimat langsung membantu menguatkan struktur partikel dan tata bahasa Jepang.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className={`btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 px-5 py-2.5 text-sm font-bold text-white active:border-b-2 ${primaryBtn}`}
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi Bab Ini</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(`/flashcards/${chapter.slug}`)}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 active:border-b-2"
            >
              <Layers className="h-4 w-4" />
              <span>Flashcard Bab {chapter.number}</span>
            </button>
            {nextChapter && (
              <button
                type="button"
                onClick={() => navigate(`/write/${nextChapter.slug}`)}
                className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#7A2FF8] active:border-b-2"
              >
                <span>Lanjut Bab {nextChapter.number}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>
      ) : currentPrompt ? (
        <section
          className={`mt-6 rounded-2xl border-2 border-b-4 bg-white p-6 sm:p-8 transition-colors ${
            feedback === 'correct'
              ? 'border-emerald-500'
              : feedback === 'wrong'
              ? 'border-rose-500 animate-shake'
              : 'border-slate-200'
          }`}
        >
          {/* Prompt Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold text-slate-500">
                Tuliskan dalam Bahasa Jepang:
              </p>
              <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 sm:text-2xl">
                {currentPrompt.promptId}
              </h2>
              {currentPrompt.grammarHint && (
                <p className="mt-1 font-jp text-xs font-semibold text-[#6B1AF6]">
                  Pola: {currentPrompt.grammarHint}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => void speakJapanese(currentPrompt.japaneseFull)}
              aria-label="Dengar pelafalan kalimat"
              className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-[#5212C2] bg-[#6B1AF6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#7A2FF8] active:border-b-2 shrink-0"
            >
              <Volume2 className="h-4 w-4" />
              <span>Audio</span>
            </button>
          </div>

          {mode === 'type' ? (
            <div className="mt-6">
              {/* Progressive Hints */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => (h < 2 ? ((h + 1) as 0 | 1 | 2) : 0))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  <span>
                    {hintLevel === 0
                      ? 'Minta Petunjuk'
                      : hintLevel === 1
                      ? 'Lihat Romaji'
                      : 'Sembunyikan Petunjuk'}
                  </span>
                </button>

                {shuffledTokens.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowWordBank((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <span>{showWordBank ? 'Tutup Bank Kata' : 'Bantuan Bank Kata'}</span>
                  </button>
                )}
              </div>

              {hintLevel >= 1 && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
                  {currentPrompt.blankSentence ? (
                    <p>
                      <span className="font-bold">Struktur: </span>
                      <span className="font-jp font-semibold">{currentPrompt.blankSentence}</span>
                    </p>
                  ) : (
                    <p>
                      <span className="font-bold">Jumlah bagian kata: </span>
                      {currentPrompt.tokens.length} bagian
                    </p>
                  )}
                  {hintLevel >= 2 && (
                    <p className="mt-1 font-mono-tabular font-semibold text-amber-800">
                      Romaji: {currentPrompt.romaji}
                    </p>
                  )}
                </div>
              )}

              {showWordBank && shuffledTokens.length > 0 && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-[11px] font-bold text-slate-500">
                    Klik kata untuk memasukkan ke kolom ketik:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {shuffledTokens.map((tok, i) => (
                      <button
                        key={`${tok}-${i}`}
                        type="button"
                        disabled={feedback !== 'idle'}
                        onClick={() => handleAppendToken(tok)}
                        className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-3 py-1.5 font-jp text-sm font-bold text-slate-800 hover:border-[#6B1AF6] hover:text-[#6B1AF6] active:border-b-2 disabled:opacity-50"
                      >
                        {tok}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Typing Form */}
              <form onSubmit={handleCheckTyped} className="mt-5">
                <label htmlFor="sentence-write-input" className="sr-only">
                  Ketik kalimat Bahasa Jepang
                </label>
                <input
                  id="sentence-write-input"
                  ref={inputRef}
                  type="text"
                  value={typedValue}
                  disabled={feedback !== 'idle'}
                  onChange={(e) => handleInputChange(e.target.value)}
                  placeholder={
                    autoKana
                      ? 'Ketik romaji (otomatis jadi hiragana), misal: watashi ha gakusei desu'
                      : 'Ketik dalam Hiragana / Katakana atau Romaji...'
                  }
                  autoComplete="off"
                  className="w-full rounded-2xl border-2 border-slate-300 bg-slate-50 px-4 py-4 font-jp text-lg font-bold text-slate-900 placeholder:font-sans placeholder:text-sm placeholder:font-medium placeholder:text-slate-400 focus:border-[#6B1AF6] focus:bg-white focus:outline-none disabled:opacity-75"
                />
                {autoKana && (
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Tips: Ketik <code className="rounded bg-slate-100 px-1 font-mono-tabular">ha</code> untuk partikel は, <code className="rounded bg-slate-100 px-1 font-mono-tabular">wo</code> untuk を, atau ketik romaji biasa (<code className="rounded bg-slate-100 px-1 font-mono-tabular">wa</code> juga diterima).
                  </p>
                )}

                {feedback === 'idle' ? (
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback('wrong');
                        setSessionStats((prev) => ({
                          correct: prev.correct,
                          total: prev.total + 1,
                        }));
                      }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 hover:underline"
                    >
                      Lihat Jawaban
                    </button>

                    <button
                      type="submit"
                      disabled={!typedValue.trim()}
                      className={`btn-tactile rounded-xl border-2 border-b-4 px-6 py-3 text-sm font-bold text-white active:border-b-2 disabled:opacity-40 ${primaryBtn}`}
                    >
                      Periksa Jawaban
                    </button>
                  </div>
                ) : (
                  <div
                    className={`animate-pop-in mt-5 rounded-2xl border-2 p-4 ${
                      feedback === 'correct'
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-rose-200 bg-rose-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p
                          className={`text-xs font-bold ${
                            feedback === 'correct' ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {feedback === 'correct'
                            ? 'Tepat sekali!'
                            : 'Belum tepat — perhatikan kalimat yang benar:'}
                        </p>
                        <p className="mt-1 font-jp text-lg font-bold text-slate-900">
                          {currentPrompt.japaneseFull}
                        </p>
                        <p className="mt-0.5 font-mono-tabular text-xs font-semibold text-slate-600">
                          {currentPrompt.romaji}
                        </p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-700">
                          {currentPrompt.explanation}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={handleNext}
                        className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-5 py-2.5 text-sm font-bold text-white active:border-b-2 ${primaryBtn}`}
                      >
                        <span>
                          {currentIdx + 1 >= prompts.length ? 'Lihat Ringkasan' : 'Kalimat Berikutnya'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          ) : (
            /* HANDWRITING CANVAS MODE */
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowTraceGuide((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  {showTraceGuide ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {showTraceGuide ? 'Sembunyikan Panduan Jiplak' : 'Tampilkan Panduan Jiplak'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={clearCanvas}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Hapus Kanvas</span>
                </button>
              </div>

              <div className="relative mt-3 h-52 w-full overflow-hidden rounded-2xl border-2 border-slate-300 bg-white">
                {/* Horizontal writing lines & optional trace guide */}
                <div className="pointer-events-none absolute inset-0 flex flex-col justify-center px-4">
                  <div className="w-full border-b border-dashed border-slate-200" />
                </div>
                {showTraceGuide && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center">
                    <span className="font-jp text-2xl font-bold tracking-wider text-slate-200 select-none sm:text-3xl">
                      {currentPrompt.japaneseFull}
                    </span>
                  </div>
                )}
                <canvas
                  ref={canvasRef}
                  width={760}
                  height={240}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative z-10 h-full w-full touch-none cursor-crosshair"
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Tulis kalimat di atas menggunakan mouse, trackpad, stylus, atau jari.
              </p>

              {!canvasRevealed ? (
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setCanvasRevealed(true);
                      if (account.pathConfig.autoPlayAudio) {
                        void speakJapanese(currentPrompt.japaneseFull);
                      }
                    }}
                    className={`btn-tactile rounded-xl border-2 border-b-4 px-5 py-2.5 text-sm font-bold text-white active:border-b-2 ${primaryBtn}`}
                  >
                    {hasDrawn ? 'Cocokkan Jawaban' : 'Buka Jawaban'}
                  </button>
                </div>
              ) : (
                <div className="animate-pop-in mt-5 rounded-2xl border-2 border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold text-slate-500">Jawaban yang benar:</p>
                  <p className="mt-1 font-jp text-xl font-bold text-slate-900">
                    {currentPrompt.japaneseFull}
                  </p>
                  <p className="mt-0.5 font-mono-tabular text-xs font-semibold text-[#6B1AF6]">
                    {currentPrompt.romaji}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {currentPrompt.explanation}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleCanvasGrade(false)}
                      className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-rose-700 bg-rose-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-400 active:border-b-2"
                    >
                      <X className="h-4 w-4" />
                      <span>Perlu Ulang</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCanvasGrade(true)}
                      className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-400 active:border-b-2"
                    >
                      <Check className="h-4 w-4" />
                      <span>Sudah Tepat</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : null}
    </main>
  );
}
