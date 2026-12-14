import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  X,
} from 'lucide-react';
import { HIRAGANA_CHARS } from '../../data/hiragana';
import { KATAKANA_CHARS } from '../../data/katakana';
import { ALL_CHAPTERS, getChapterBySlug } from '../../data/chapters';
import {
  DrillMode,
  DrillQuestion,
  GuestAccountState,
  MistakeItem,
} from '../../types/curriculum';
import {
  generateChapterDrill,
  generateKanaDrill,
  generateMistakeSessionDrill,
} from '../../lib/drill-engine';
import { speakJapanese } from '../../lib/audio';
import { navigate } from '../../lib/router';
import { StrokeViewer } from '../study/StrokeViewer';

interface DrillPageProps {
  slug: string;
  account: GuestAccountState;
  onRecordResult: (
    slug: string,
    isCorrect: boolean,
    mistake?: Omit<MistakeItem, 'wrongCount' | 'lastMissedAt'>
  ) => void;
  onUpdatePreferences: (patch: { showHints?: boolean; autoPlayAudio?: boolean }) => void;
}

const HIRAGANA_ROWS = [
  { id: 'a', glyph: 'あ', label: 'a · i · u · e · o', group: 'gojuon' },
  { id: 'ka', glyph: 'か', label: 'ka · ki · ku · ke · ko', group: 'gojuon' },
  { id: 'sa', glyph: 'さ', label: 'sa · shi · su · se · so', group: 'gojuon' },
  { id: 'ta', glyph: 'た', label: 'ta · chi · tsu · te · to', group: 'gojuon' },
  { id: 'na', glyph: 'な', label: 'na · ni · nu · ne · no', group: 'gojuon' },
  { id: 'ha', glyph: 'は', label: 'ha · hi · fu · he · ho', group: 'gojuon' },
  { id: 'ma', glyph: 'ま', label: 'ma · mi · mu · me · mo', group: 'gojuon' },
  { id: 'ya', glyph: 'や', label: 'ya · yu · yo', group: 'gojuon' },
  { id: 'ra', glyph: 'ら', label: 'ra · ri · ru · re · ro', group: 'gojuon' },
  { id: 'wa', glyph: 'わ', label: 'wa · wo · n', group: 'gojuon' },
  { id: 'ga', glyph: 'が', label: 'ga – go (Dakuon)', group: 'dakuon' },
  { id: 'za', glyph: 'ざ', label: 'za – zo (Dakuon)', group: 'dakuon' },
  { id: 'da', glyph: 'だ', label: 'da – do (Dakuon)', group: 'dakuon' },
  { id: 'ba', glyph: 'ば', label: 'ba – bo (Dakuon)', group: 'dakuon' },
  { id: 'pa', glyph: 'ぱ', label: 'pa – po (Handakuon)', group: 'handakuon' },
  { id: 'yoon', glyph: 'きゃ', label: 'Yoon (Gabungan)', group: 'yoon' },
] as const;

const KATAKANA_ROWS = [
  { id: 'a', glyph: 'ア', label: 'a · i · u · e · o', group: 'gojuon' },
  { id: 'ka', glyph: 'カ', label: 'ka · ki · ku · ke · ko', group: 'gojuon' },
  { id: 'sa', glyph: 'サ', label: 'sa · shi · su · se · so', group: 'gojuon' },
  { id: 'ta', glyph: 'タ', label: 'ta · chi · tsu · te · to', group: 'gojuon' },
  { id: 'na', glyph: 'ナ', label: 'na · ni · nu · ne · no', group: 'gojuon' },
  { id: 'ha', glyph: 'ハ', label: 'ha · hi · fu · he · ho', group: 'gojuon' },
  { id: 'ma', glyph: 'マ', label: 'ma · mi · mu · me · mo', group: 'gojuon' },
  { id: 'ya', glyph: 'ヤ', label: 'ya · yu · yo', group: 'gojuon' },
  { id: 'ra', glyph: 'ラ', label: 'ra · ri · ru · re · ro', group: 'gojuon' },
  { id: 'wa', glyph: 'ワ', label: 'wa · wo · n', group: 'gojuon' },
  { id: 'ga', glyph: 'ガ', label: 'ga – go (Dakuon)', group: 'dakuon' },
  { id: 'za', glyph: 'ザ', label: 'za – zo (Dakuon)', group: 'dakuon' },
  { id: 'da', glyph: 'ダ', label: 'da – do (Dakuon)', group: 'dakuon' },
  { id: 'ba', glyph: 'バ', label: 'ba – bo (Dakuon)', group: 'dakuon' },
  { id: 'pa', glyph: 'パ', label: 'pa – po (Handakuon)', group: 'handakuon' },
  { id: 'yoon', glyph: 'キャ', label: 'Yoon (Gabungan)', group: 'yoon' },
  { id: 'ext', glyph: 'ティ', label: 'Bunyi Serapan', group: 'ext' },
] as const;

const ROW_GROUP_STYLE: Record<
  string,
  {
    active: string;
    activeSub: string;
    idle: string;
    idleGlyph: string;
  }
> = {
  gojuon: {
    active: 'border-indigo-800 bg-indigo-600 text-white',
    activeSub: 'text-indigo-100',
    idle: 'border-indigo-200 bg-indigo-50/60 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50',
    idleGlyph: 'text-indigo-700',
  },
  dakuon: {
    active: 'border-violet-800 bg-violet-600 text-white',
    activeSub: 'text-violet-100',
    idle: 'border-violet-200 bg-violet-50/60 text-slate-800 hover:border-violet-300 hover:bg-violet-50',
    idleGlyph: 'text-violet-700',
  },
  handakuon: {
    active: 'border-teal-800 bg-teal-600 text-white',
    activeSub: 'text-teal-100',
    idle: 'border-teal-200 bg-teal-50/60 text-slate-800 hover:border-teal-300 hover:bg-teal-50',
    idleGlyph: 'text-teal-700',
  },
  yoon: {
    active: 'border-amber-700 bg-amber-500 text-white',
    activeSub: 'text-amber-50',
    idle: 'border-amber-200 bg-amber-50/60 text-slate-800 hover:border-amber-300 hover:bg-amber-50',
    idleGlyph: 'text-amber-700',
  },
  ext: {
    active: 'border-sky-700 bg-sky-500 text-white',
    activeSub: 'text-sky-50',
    idle: 'border-sky-200 bg-sky-50/60 text-slate-800 hover:border-sky-300 hover:bg-sky-50',
    idleGlyph: 'text-sky-700',
  },
};

const OPTION_BADGE_COLORS = [
  'border-indigo-200 bg-indigo-50 text-indigo-700',
  'border-sky-200 bg-sky-50 text-sky-700',
  'border-emerald-200 bg-emerald-50 text-emerald-700',
  'border-amber-200 bg-amber-50 text-amber-700',
];

export function DrillPage({
  slug,
  account,
  onRecordResult,
  onUpdatePreferences,
}: DrillPageProps) {
  const isMistakeMode = slug === 'mistakes';
  const isHiragana = slug === 'hiragana';
  const isKatakana = slug === 'katakana';
  const isKana = isHiragana || isKatakana;
  const chapter = !isKana && !isMistakeMode ? getChapterBySlug(slug) : undefined;

  const theme = useMemo(() => {
    if (isMistakeMode) {
      return {
        titleText: 'text-rose-700',
        trackBg: 'bg-rose-100',
        barFill: 'bg-rose-500',
        cardBorder: 'border-rose-200',
        promptBox: 'border-rose-200 bg-rose-50/70',
        promptGlyph: 'text-rose-950',
        primaryBtn: 'border-rose-700 bg-rose-500 hover:bg-rose-400',
        activeChip: 'border-rose-700 bg-rose-500 text-white',
        softBtn: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
      };
    }
    if (isHiragana) {
      return {
        titleText: 'text-indigo-700',
        trackBg: 'bg-indigo-100',
        barFill: 'bg-emerald-500',
        cardBorder: 'border-indigo-200',
        promptBox: 'border-indigo-200 bg-indigo-50/70',
        promptGlyph: 'text-indigo-950',
        primaryBtn: 'border-indigo-800 bg-indigo-600 hover:bg-indigo-500',
        activeChip: 'border-indigo-700 bg-indigo-600 text-white',
        softBtn: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100',
      };
    }
    if (isKatakana) {
      return {
        titleText: 'text-sky-700',
        trackBg: 'bg-sky-100',
        barFill: 'bg-sky-500',
        cardBorder: 'border-sky-200',
        promptBox: 'border-sky-200 bg-sky-50/80',
        promptGlyph: 'text-sky-950',
        primaryBtn: 'border-sky-700 bg-sky-500 hover:bg-sky-400',
        activeChip: 'border-sky-700 bg-sky-500 text-white',
        softBtn: 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100',
      };
    }
    if (chapter?.level === 'N4') {
      return {
        titleText: 'text-orange-700',
        trackBg: 'bg-orange-100',
        barFill: 'bg-orange-500',
        cardBorder: 'border-orange-200',
        promptBox: 'border-amber-200 bg-amber-50/80',
        promptGlyph: 'text-orange-950',
        primaryBtn: 'border-orange-700 bg-orange-500 hover:bg-orange-400',
        activeChip: 'border-orange-700 bg-orange-500 text-white',
        softBtn: 'border-orange-200 bg-orange-50 text-orange-800 hover:bg-orange-100',
      };
    }
    return {
      titleText: 'text-emerald-700',
      trackBg: 'bg-emerald-100',
      barFill: 'bg-emerald-500',
      cardBorder: 'border-emerald-200',
      promptBox: 'border-emerald-200 bg-emerald-50/70',
      promptGlyph: 'text-emerald-950',
      primaryBtn: 'border-emerald-700 bg-emerald-500 hover:bg-emerald-400',
      activeChip: 'border-emerald-700 bg-emerald-500 text-white',
      softBtn: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
    };
  }, [isMistakeMode, isHiragana, isKatakana, chapter]);

  const initialLookAlike = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('preset') === 'lookalike';
  }, [slug]);

  const [controlsOpen, setControlsOpen] = useState(isKana);
  const [mistakesOnly, setMistakesOnly] = useState(isMistakeMode);

  // Kana settings
  const [selectedRows, setSelectedRows] = useState<string[]>(['a', 'ka', 'sa', 'ta', 'na']);
  const [lookAlikeOnly, setLookAlikeOnly] = useState(initialLookAlike);
  const [kanaInputStyle, setKanaInputStyle] = useState<
    'romaji-type' | 'quick-choice' | 'listening' | 'canvas'
  >('romaji-type');

  // Chapter settings
  const [selectedChapterSlugs, setSelectedChapterSlugs] = useState<string[]>([slug]);
  const [allowedModes, setAllowedModes] = useState<DrillMode[]>([
    'quick-choice',
    'word-builder',
    'conjugation',
    'listening',
  ]);

  // Session state
  const [questions, setQuestions] = useState<DrillQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [builtTokens, setBuiltTokens] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [sessionStats, setSessionStats] = useState({ correct: 0, total: 0 });
  const [canvasRevealed, setCanvasRevealed] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setSelectedChapterSlugs([slug]);
    setMistakesOnly(isMistakeMode);
    setLookAlikeOnly(initialLookAlike);
  }, [slug, isMistakeMode, initialLookAlike]);

  const buildQuestions = useCallback(() => {
    let generated: DrillQuestion[] = [];
    if (isMistakeMode) {
      generated = generateMistakeSessionDrill(account.mistakes);
    } else if (isKana) {
      generated = generateKanaDrill(
        isHiragana ? 'hiragana' : 'katakana',
        {
          selectedRows,
          lookAlikeOnly,
          includeLoanwords: isKatakana,
          inputStyle: kanaInputStyle === 'canvas' ? 'romaji-type' : kanaInputStyle,
          maxQuestions: 20,
        },
        account.mistakes,
        mistakesOnly
      );
    } else if (chapter) {
      generated = generateChapterDrill(
        chapter.slug,
        {
          selectedSlugs: selectedChapterSlugs,
          allowedModes,
          maxQuestions: 16,
        },
        account.mistakes,
        mistakesOnly
      );
    }

    setQuestions(generated);
    setCurrentIdx(0);
    setTextInput('');
    setBuiltTokens([]);
    setFeedback('idle');
    setCanvasRevealed(false);
    setSessionStats({ correct: 0, total: 0 });
  }, [
    isMistakeMode,
    isKana,
    isHiragana,
    isKatakana,
    chapter,
    selectedRows,
    lookAlikeOnly,
    kanaInputStyle,
    selectedChapterSlugs,
    allowedModes,
    mistakesOnly,
    account.mistakes,
  ]);

  useEffect(() => {
    buildQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, selectedRows, lookAlikeOnly, kanaInputStyle, selectedChapterSlugs, allowedModes, mistakesOnly]);

  const currentQuestion = questions[currentIdx];
  const isFinished = questions.length > 0 && currentIdx >= questions.length;

  useEffect(() => {
    if (!currentQuestion || isFinished) return;
    if (account.pathConfig.autoPlayAudio && currentQuestion.audioText) {
      void speakJapanese(currentQuestion.audioText);
    }
    if (
      (currentQuestion.mode === 'romaji-type' || currentQuestion.mode === 'conjugation') &&
      kanaInputStyle !== 'canvas'
    ) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [currentIdx, currentQuestion?.id, isFinished, account.pathConfig.autoPlayAudio, kanaInputStyle]);

  const submitAnswer = useCallback(
    (submitted: string) => {
      if (!currentQuestion || feedback !== 'idle') return;
      const normalized = submitted.trim().toLowerCase();
      if (!normalized) return;

      const accepted = currentQuestion.acceptedAnswers.map((a) => a.trim().toLowerCase());
      const isCorrect = accepted.includes(normalized);

      setFeedback(isCorrect ? 'correct' : 'wrong');
      setSessionStats((prev) => ({
        correct: prev.correct + (isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));

      onRecordResult(
        currentQuestion.slug,
        isCorrect,
        isCorrect
          ? undefined
          : {
              id: currentQuestion.mistakeKey,
              slug: currentQuestion.slug,
              category: currentQuestion.category,
              prompt: currentQuestion.prompt,
              promptSub: currentQuestion.promptSub,
              correctAnswer: currentQuestion.correctAnswer,
              romaji: currentQuestion.romaji,
              explanation: currentQuestion.explanation,
              audioText: currentQuestion.audioText,
            }
      );

      if (account.pathConfig.autoPlayAudio && currentQuestion.audioText) {
        void speakJapanese(currentQuestion.audioText);
      }
    },
    [currentQuestion, feedback, onRecordResult, account.pathConfig.autoPlayAudio]
  );

  const handleNext = useCallback(() => {
    setCurrentIdx((i) => i + 1);
    setTextInput('');
    setBuiltTokens([]);
    setFeedback('idle');
    setCanvasRevealed(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion || isFinished) return;
      const target = e.target as HTMLElement | null;
      const isTyping = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (e.key === 'Enter' && feedback !== 'idle') {
        e.preventDefault();
        handleNext();
        return;
      }

      if ((e.key === 'r' || e.key === 'R') && (!isTyping || e.altKey)) {
        if (currentQuestion.audioText) {
          e.preventDefault();
          void speakJapanese(currentQuestion.audioText);
        }
        return;
      }

      if (
        !isTyping &&
        feedback === 'idle' &&
        (currentQuestion.mode === 'quick-choice' || currentQuestion.mode === 'listening') &&
        currentQuestion.options
      ) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQuestion.options.length) {
          e.preventDefault();
          submitAnswer(currentQuestion.options[num - 1]);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, isFinished, feedback, handleNext, submitAnswer]);

  const unitChapters = useMemo(() => {
    if (!chapter) return [];
    return ALL_CHAPTERS.filter((c) => c.unitTitle === chapter.unitTitle);
  }, [chapter]);

  const kanaObj = useMemo(() => {
    if (!isKana || !currentQuestion) return undefined;
    const pool = isHiragana ? HIRAGANA_CHARS : KATAKANA_CHARS;
    return pool.find((c) => c.char === currentQuestion.prompt);
  }, [isKana, isHiragana, currentQuestion]);

  if (!isKana && !isMistakeMode && !chapter) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Topik latihan tidak ditemukan
        </h1>
        <button
          type="button"
          onClick={() => navigate('/path')}
          className="btn-tactile mt-6 rounded-xl border-2 border-b-4 border-indigo-800 bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Kembali ke Learning Path
        </button>
      </main>
    );
  }

  const pageTitle = isMistakeMode
    ? 'Latihan Ulang Item Salah'
    : isHiragana
    ? 'Kuis Hiragana'
    : isKatakana
    ? 'Kuis Katakana'
    : `Latihan ${chapter?.title}`;

  const rowList = isHiragana ? HIRAGANA_ROWS : KATAKANA_ROWS;

  const toggleRow = (rowId: string) => {
    setLookAlikeOnly(false);
    setSelectedRows((prev) =>
      prev.includes(rowId) ? (prev.length > 1 ? prev.filter((r) => r !== rowId) : prev) : [...prev, rowId]
    );
  };

  const toggleChapterSlug = (cSlug: string) => {
    setSelectedChapterSlugs((prev) =>
      prev.includes(cSlug) ? (prev.length > 1 ? prev.filter((s) => s !== cSlug) : prev) : [...prev, cSlug]
    );
  };

  const toggleMode = (mode: DrillMode) => {
    setAllowedModes((prev) =>
      prev.includes(mode) ? (prev.length > 1 ? prev.filter((m) => m !== mode) : prev) : [...prev, mode]
    );
  };

  const progressPercent =
    questions.length > 0
      ? Math.round(((currentIdx + (feedback !== 'idle' ? 1 : 0)) / questions.length) * 100)
      : 0;

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Duolingo-style Top Session Header */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate(isMistakeMode ? '/mistakes' : `/study/${slug}`)}
          aria-label={isMistakeMode ? 'Kembali ke daftar salah' : 'Kembali ke materi'}
          className="btn-tactile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-b-4 border-rose-200 bg-white text-rose-600 hover:bg-rose-50 hover:text-rose-700 active:border-b-2"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Chunky Progress Bar */}
        <div className="flex-1">
          <div className={`h-4 w-full overflow-hidden rounded-full ${theme.trackBg} p-0.5`}>
            <div
              className={`h-full rounded-full ${theme.barFill} transition-all duration-300`}
              style={{ width: `${Math.max(progressPercent, questions.length > 0 ? 5 : 0)}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setControlsOpen((o) => !o)}
          aria-expanded={controlsOpen}
          className={`btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 px-3.5 py-2 text-xs font-bold active:border-b-2 whitespace-nowrap shrink-0 ${theme.softBtn}`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Atur Kuis</span>
          {controlsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Session Title & Accuracy Meta */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 tabular-nums">
        <h1 className={`font-bold ${theme.titleText}`}>{pageTitle}</h1>
        {questions.length > 0 && !isFinished && (
          <span>
            Soal {currentIdx + 1}/{questions.length} · Benar{' '}
            <span className="font-bold text-emerald-700">
              {sessionStats.correct}/{sessionStats.total}
            </span>
          </span>
        )}
      </div>

      {/* Collapsible Tofugu-style Control Panel */}
      {controlsOpen && (
        <section className={`mt-4 rounded-2xl border-2 border-b-4 ${theme.cardBorder} bg-white p-5`}>
          {/* Global toggles */}
          <div className="flex flex-wrap items-center gap-2 border-b border-indigo-100 pb-4">
            <button
              type="button"
              onClick={() =>
                onUpdatePreferences({ autoPlayAudio: !account.pathConfig.autoPlayAudio })
              }
              className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
                account.pathConfig.autoPlayAudio
                  ? 'border-sky-700 bg-sky-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Auto-Play Audio: {account.pathConfig.autoPlayAudio ? 'Aktif' : 'Mati'}
            </button>

            <button
              type="button"
              onClick={() => onUpdatePreferences({ showHints: !account.pathConfig.showHints })}
              className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
                account.pathConfig.showHints
                  ? 'border-amber-600 bg-amber-400 text-amber-950'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              Romaji / Bantuan: {account.pathConfig.showHints ? 'Tampil' : 'Sembunyi'}
            </button>

            {!isMistakeMode && (
              <button
                type="button"
                onClick={() => setMistakesOnly((m) => !m)}
                className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
                  mistakesOnly
                    ? 'border-rose-700 bg-rose-500 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                Fokus Item Salah: {mistakesOnly ? 'Aktif' : 'Mati'}
              </button>
            )}
          </div>

          {/* Tofugu-style Kana Row Tile Grid */}
          {isKana && (
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-700">Mode Input Kuis</p>
                <div className="mt-2 inline-flex flex-wrap items-center gap-1 rounded-xl border-2 border-indigo-100 bg-indigo-50/70 p-1">
                  {[
                    { id: 'romaji-type' as const, label: 'Ketik Romaji' },
                    { id: 'quick-choice' as const, label: 'Pilihan Cepat' },
                    { id: 'listening' as const, label: 'Cek Dengar' },
                    { id: 'canvas' as const, label: 'Kanvas Goresan' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setKanaInputStyle(m.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                        kanaInputStyle === m.id
                          ? `${theme.activeChip} shadow-xs`
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-700">
                    Pilih Baris Kana (Tofugu-Style)
                  </p>
                  <div className="flex items-center gap-3 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setLookAlikeOnly(false);
                        setSelectedRows(rowList.map((r) => r.id));
                      }}
                      className="text-emerald-700 hover:underline"
                    >
                      Pilih Semua
                    </button>
                    <button
                      type="button"
                      onClick={() => setLookAlikeOnly((v) => !v)}
                      className={lookAlikeOnly ? 'text-rose-700 underline' : 'text-rose-600 hover:underline'}
                    >
                      Preset Huruf Mirip ({lookAlikeOnly ? 'Aktif' : 'Mati'})
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {rowList.map((row) => {
                    const active = !lookAlikeOnly && selectedRows.includes(row.id);
                    const style = ROW_GROUP_STYLE[row.group] ?? ROW_GROUP_STYLE.gojuon;
                    return (
                      <button
                        key={row.id}
                        type="button"
                        onClick={() => toggleRow(row.id)}
                        className={`btn-tactile flex items-center gap-2.5 rounded-xl border-2 border-b-4 px-3 py-2 text-left active:border-b-2 ${
                          active ? style.active : style.idle
                        }`}
                      >
                        <span
                          className={`font-jp text-lg font-bold shrink-0 ${
                            active ? 'text-white' : style.idleGlyph
                          }`}
                        >
                          {row.glyph}
                        </span>
                        <span
                          className={`truncate font-mono-tabular text-[11px] font-semibold ${
                            active ? style.activeSub : 'text-slate-600'
                          }`}
                        >
                          {row.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Chapter specific controls */}
          {chapter && (
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-700">Tipe Soal Aktif</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    { id: 'quick-choice' as DrillMode, label: 'Kosakata & Partikel' },
                    { id: 'word-builder' as DrillMode, label: 'Susun Kalimat' },
                    { id: 'conjugation' as DrillMode, label: 'Konjugasi Kata' },
                    { id: 'listening' as DrillMode, label: 'Cek Dengar' },
                  ].map((m) => {
                    const active = allowedModes.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMode(m.id)}
                        className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
                          active
                            ? theme.activeChip
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700">
                  Cakupan Bab dalam Unit Ini
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {unitChapters.map((uc) => {
                    const active = selectedChapterSlugs.includes(uc.slug);
                    return (
                      <button
                        key={uc.slug}
                        type="button"
                        onClick={() => toggleChapterSlug(uc.slug)}
                        className={`btn-tactile rounded-xl border-2 border-b-4 px-3 py-1.5 text-xs font-bold active:border-b-2 whitespace-nowrap ${
                          active
                            ? theme.activeChip
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        Bab {uc.number}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Empty State */}
      {questions.length === 0 && (
        <div className={`mt-8 rounded-2xl border-2 border-b-4 ${theme.cardBorder} bg-white p-10 text-center`}>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Belum ada soal untuk filter ini
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {mistakesOnly
              ? 'Belum ada catatan kesalahan pada topik ini. Matikan "Fokus Item Salah" untuk berlatih semua materi.'
              : 'Sesuaikan baris atau tipe soal pada panel pengaturan di atas.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            {mistakesOnly && (
              <button
                type="button"
                onClick={() => setMistakesOnly(false)}
                className={`btn-tactile rounded-xl border-2 border-b-4 px-4 py-2 text-sm font-bold text-white ${theme.primaryBtn}`}
              >
                Latih Semua Materi
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/path')}
              className="btn-tactile rounded-xl border-2 border-b-4 border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-100"
            >
              Learning Path
            </button>
          </div>
        </div>
      )}

      {/* Session Finished Summary */}
      {isFinished && (
        <div className="animate-pop-in mt-8 rounded-2xl border-2 border-b-4 border-emerald-400 bg-gradient-to-b from-emerald-50/70 to-white p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-b-4 border-emerald-700 bg-emerald-500 text-white">
            <Check className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-bold text-emerald-700">Sesi Latihan Selesai</p>
          <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {sessionStats.correct} / {sessionStats.total} Benar (
            {Math.round((sessionStats.correct / Math.max(1, sessionStats.total)) * 100)}%)
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Progres dan catatan item yang perlu diulang telah disimpan otomatis di browser Anda.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={buildQuestions}
              className="btn-tactile inline-flex items-center gap-2 rounded-xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-400 active:border-b-2 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Ulangi Kuis</span>
            </button>
            {account.mistakes.length > 0 && !isMistakeMode && (
              <button
                type="button"
                onClick={() => navigate('/mistakes')}
                className="btn-tactile rounded-xl border-2 border-b-4 border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-800 hover:bg-rose-100 active:border-b-2 whitespace-nowrap"
              >
                Lihat Daftar Salah ({account.mistakes.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/path')}
              className="btn-tactile rounded-xl border-2 border-b-4 border-sky-200 bg-sky-50 px-5 py-2.5 text-sm font-bold text-sky-800 hover:bg-sky-100 active:border-b-2 whitespace-nowrap"
            >
              Learning Path
            </button>
          </div>
        </div>
      )}

      {/* Active Flashcard Stage */}
      {currentQuestion && !isFinished && (
        <section
          className={`mt-6 rounded-2xl border-2 border-b-4 bg-white p-6 sm:p-8 transition-colors ${
            feedback === 'correct'
              ? 'border-emerald-500'
              : feedback === 'wrong'
              ? 'border-rose-500 animate-shake'
              : theme.cardBorder
          }`}
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className={`text-xs font-bold ${theme.titleText}`}>
                {currentQuestion.promptSub || pageTitle}
              </p>
              {account.pathConfig.showHints &&
                currentQuestion.hintText &&
                currentQuestion.mode !== 'listening' && (
                  <p className="mt-1 font-mono-tabular text-xs font-bold text-amber-700">
                    Bantuan: {currentQuestion.hintText}
                  </p>
                )}
            </div>

            {currentQuestion.audioText && (
              <button
                type="button"
                onClick={() => void speakJapanese(currentQuestion.audioText!)}
                aria-label="Putar audio (R)"
                className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border-2 border-b-4 border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100 active:border-b-2 whitespace-nowrap shrink-0"
              >
                <Volume2 className="h-4 w-4" />
                <span>Audio (R)</span>
              </button>
            )}
          </div>

          {/* Canvas Writing Mode for Kana */}
          {isKana && kanaInputStyle === 'canvas' && kanaObj ? (
            <div className="my-6 text-center">
              <p className="text-sm font-semibold text-slate-600">
                Tuliskan huruf {isHiragana ? 'Hiragana' : 'Katakana'} untuk bunyi:
              </p>
              <p className={`mt-1 font-mono-tabular text-4xl font-bold ${theme.titleText}`}>
                {kanaObj.romaji}
              </p>

              <div className="mt-6">
                {!canvasRevealed ? (
                  <div className="mx-auto max-w-[260px] space-y-4">
                    <StrokeViewer
                      char={kanaObj.char}
                      strokes={kanaObj.strokes}
                      allowCanvas={false}
                    />
                    <button
                      type="button"
                      onClick={() => setCanvasRevealed(true)}
                      className={`btn-tactile w-full rounded-xl border-2 border-b-4 px-4 py-2.5 text-sm font-bold text-white active:border-b-2 ${theme.primaryBtn}`}
                    >
                      Buka Kanvas &amp; Nilai Sendiri
                    </button>
                  </div>
                ) : (
                  <div className="mx-auto max-w-[260px]">
                    <StrokeViewer
                      char={kanaObj.char}
                      strokes={kanaObj.strokes}
                      allowCanvas
                      onCanvasDone={(mastered) => {
                        onRecordResult(
                          currentQuestion.slug,
                          mastered,
                          mastered
                            ? undefined
                            : {
                                id: currentQuestion.mistakeKey,
                                slug: currentQuestion.slug,
                                category: 'kana',
                                prompt: kanaObj.char,
                                promptSub: kanaObj.rowLabel,
                                correctAnswer: kanaObj.romaji,
                                romaji: kanaObj.romaji,
                                explanation: currentQuestion.explanation,
                                audioText: kanaObj.char,
                              }
                        );
                        setSessionStats((prev) => ({
                          correct: prev.correct + (mastered ? 1 : 0),
                          total: prev.total + 1,
                        }));
                        handleNext();
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Prompt Display */}
              <div className="my-8 flex flex-col items-center text-center">
                {currentQuestion.mode === 'listening' ? (
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() =>
                        currentQuestion.audioText &&
                        void speakJapanese(currentQuestion.audioText)
                      }
                      className="btn-tactile inline-flex items-center gap-2.5 rounded-2xl border-2 border-b-4 border-sky-700 bg-sky-500 px-7 py-4 text-sm font-bold text-white hover:bg-sky-400 active:border-b-2"
                    >
                      <Volume2 className="h-5 w-5" />
                      <span>Putar Audio Soal</span>
                    </button>
                    <p className="mt-4 text-sm font-medium text-slate-600">{currentQuestion.prompt}</p>
                  </div>
                ) : (
                  <div
                    className={`${
                      currentQuestion.prompt.length <= 3
                        ? `flex h-32 min-w-[8.5rem] items-center justify-center rounded-2xl border-2 border-b-4 ${theme.promptBox} px-8`
                        : 'rounded-2xl border-2 border-amber-100 bg-amber-50/40 px-6 py-4'
                    }`}
                  >
                    <p
                      className={`font-jp font-bold ${
                        currentQuestion.prompt.length <= 3
                          ? `text-6xl sm:text-7xl ${theme.promptGlyph}`
                          : currentQuestion.prompt.length <= 16
                          ? 'text-3xl sm:text-4xl text-slate-900'
                          : 'text-xl sm:text-2xl leading-relaxed text-slate-900'
                      }`}
                    >
                      {currentQuestion.prompt}
                    </p>
                  </div>
                )}
              </div>

              {/* Input Area by Mode */}
              {(currentQuestion.mode === 'romaji-type' ||
                currentQuestion.mode === 'conjugation') && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (feedback !== 'idle') {
                      handleNext();
                    } else {
                      submitAnswer(textInput);
                    }
                  }}
                  className="mx-auto max-w-md space-y-3"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    disabled={feedback !== 'idle'}
                    placeholder={
                      currentQuestion.mode === 'conjugation'
                        ? 'Ketik bentuk perubahan (Hiragana)...'
                        : 'Ketik romaji lalu tekan Enter...'
                    }
                    aria-label="Kolom jawaban"
                    className="w-full rounded-xl border-2 border-indigo-200 bg-indigo-50/40 px-4 py-3.5 text-center font-mono-tabular text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:outline-none disabled:opacity-80"
                  />
                  {feedback === 'idle' && (
                    <button
                      type="submit"
                      className="btn-tactile w-full rounded-xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-400 active:border-b-2"
                    >
                      Periksa Jawaban (Enter)
                    </button>
                  )}
                </form>
              )}

              {(currentQuestion.mode === 'quick-choice' ||
                currentQuestion.mode === 'listening') &&
                currentQuestion.options && (
                  <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                    {currentQuestion.options.map((opt, idx) => {
                      const isCorrectOpt = opt === currentQuestion.correctAnswer;
                      let stateStyle =
                        'border-indigo-200 border-b-4 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50/50 active:border-b-2';
                      if (feedback !== 'idle') {
                        if (isCorrectOpt) {
                          stateStyle =
                            'border-emerald-600 border-b-4 bg-emerald-100 text-emerald-950';
                        } else {
                          stateStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                        }
                      }

                      const badgeColor =
                        OPTION_BADGE_COLORS[idx % OPTION_BADGE_COLORS.length];

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={feedback !== 'idle'}
                          onClick={() => submitAnswer(opt)}
                          className={`btn-tactile flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold ${stateStyle}`}
                        >
                          <span className="font-jp">{opt}</span>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono-tabular text-xs font-bold ${
                              feedback !== 'idle' && !isCorrectOpt
                                ? 'border-slate-200 bg-slate-50 text-slate-400'
                                : badgeColor
                            }`}
                          >
                            {idx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

              {currentQuestion.mode === 'word-builder' && currentQuestion.wordTokens && (
                <div className="mx-auto max-w-xl space-y-4">
                  {/* Assembled Answer Tray */}
                  <div className="min-h-[64px] rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-3 flex flex-wrap items-center gap-2">
                    {builtTokens.length === 0 ? (
                      <span className="text-xs font-semibold text-indigo-500">
                        Ketuk potongan kata di bawah untuk menyusun kalimat...
                      </span>
                    ) : (
                      builtTokens.map((tokenIndex, orderIdx) => (
                        <button
                          key={`${tokenIndex}-${orderIdx}`}
                          type="button"
                          disabled={feedback !== 'idle'}
                          onClick={() =>
                            setBuiltTokens((prev) => prev.filter((_, i) => i !== orderIdx))
                          }
                          className="btn-tactile rounded-xl border-2 border-b-4 border-indigo-700 bg-indigo-600 px-3.5 py-1.5 font-jp text-sm font-bold text-white hover:bg-rose-500 hover:border-rose-700 active:border-b-2"
                        >
                          {currentQuestion.wordTokens![tokenIndex]}
                        </button>
                      ))
                    )}
                  </div>

                  {/* Available Token Tiles */}
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {currentQuestion.wordTokens.map((tok, tIdx) => {
                      const used = builtTokens.includes(tIdx);
                      return (
                        <button
                          key={`${tok}-${tIdx}`}
                          type="button"
                          disabled={used || feedback !== 'idle'}
                          onClick={() => setBuiltTokens((prev) => [...prev, tIdx])}
                          className={`btn-tactile rounded-xl border-2 px-4 py-2 font-jp text-sm font-bold ${
                            used
                              ? 'border-slate-200 bg-slate-100 text-transparent select-none'
                              : 'border-b-4 border-sky-200 bg-sky-50/70 text-slate-900 hover:border-sky-400 hover:bg-sky-100 active:border-b-2'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    })}
                  </div>

                  {feedback === 'idle' && (
                    <div className="flex justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setBuiltTokens([])}
                        className="btn-tactile rounded-xl border-2 border-b-4 border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 active:border-b-2"
                      >
                        Ulang Susunan
                      </button>
                      <button
                        type="button"
                        disabled={builtTokens.length === 0}
                        onClick={() => {
                          const assembled = builtTokens
                            .map((i) => currentQuestion.wordTokens![i])
                            .join(' ');
                          submitAnswer(assembled);
                        }}
                        className="btn-tactile rounded-xl border-2 border-b-4 border-emerald-700 bg-emerald-500 px-6 py-2 text-sm font-bold text-white hover:bg-emerald-400 active:border-b-2 disabled:opacity-40"
                      >
                        Periksa Kalimat
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Tactile Duolingo/Tofugu Feedback Banner */}
              {feedback !== 'idle' && (
                <div
                  className={`animate-pop-in mt-6 rounded-2xl border-2 border-b-4 p-4 sm:p-5 ${
                    feedback === 'correct'
                      ? 'border-emerald-500 bg-emerald-100/80 text-emerald-950'
                      : 'border-rose-500 bg-rose-100/80 text-rose-950'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2 text-base font-bold">
                        {feedback === 'correct' ? (
                          <>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                              <Check className="h-4 w-4" />
                            </span>
                            <span>Benar!</span>
                          </>
                        ) : (
                          <>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white">
                              <AlertCircle className="h-4 w-4" />
                            </span>
                            <span>
                              Kurang Tepat · Jawaban: {currentQuestion.correctAnswer}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-medium leading-relaxed opacity-90">
                        {currentQuestion.explanation}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleNext}
                      className={`btn-tactile rounded-xl border-2 border-b-4 px-6 py-2.5 text-xs font-bold text-white active:border-b-2 whitespace-nowrap shrink-0 ${
                        feedback === 'correct'
                          ? 'border-emerald-800 bg-emerald-600 hover:bg-emerald-500'
                          : 'border-rose-800 bg-rose-600 hover:bg-rose-500'
                      }`}
                    >
                      Lanjut (Enter) →
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}
    </main>
  );
}
