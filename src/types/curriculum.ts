export type KanaScript = 'hiragana' | 'katakana';

export type KanaCategory =
  | 'gojuon'
  | 'dakuon'
  | 'handakuon'
  | 'yoon'
  | 'extended';

export interface KanaChar {
  id: string;
  char: string;
  romaji: string;
  acceptedRomaji: string[];
  row: string; // e.g., 'a', 'ka', 'sa', 'ga', 'kya', 'ext'
  rowLabel: string; // e.g., 'Baris あ (a-o)'
  category: KanaCategory;
  script: KanaScript;
  strokes: string[]; // SVG paths in 100x100 viewBox
  tip?: string;
  lookAlikeGroup?: string;
}

export interface LookAlikePair {
  id: string;
  title: string;
  chars: string[];
  explanation: string;
}

export interface LoanwordItem {
  id: string;
  katakana: string;
  romaji: string;
  meaning: string;
  origin: string;
}

export type JLPTLevel = 'N5' | 'N4';

export interface VocabItem {
  id: string;
  kana: string;
  kanji?: string;
  romaji: string;
  meaning: string;
  pos?: string; // Kata Kerja, Kata Benda, Kata Sifat-い, Kata Sifat-な, dll.
  example?: {
    jp: string;
    romaji: string;
    id: string;
  };
}

export interface GrammarPoint {
  id: string;
  pattern: string;
  title: string;
  explanation: string;
  examples: {
    jp: string;
    romaji: string;
    id: string;
  }[];
}

export interface ConjugationItem {
  id: string;
  base: string;
  baseReading: string;
  meaning: string;
  targetForm: string; // e.g., 'Bentuk-Te', 'Bentuk-Nai', 'Potensial', 'Pasif'
  answer: string;
  acceptedAnswers?: string[];
  answerRomaji: string;
  note: string;
}

export interface SentenceDrillItem {
  id: string;
  promptId: string; // Indonesian sentence or context
  japaneseFull: string;
  romaji: string;
  tokens: string[]; // ordered word tokens for Word Builder
  blankSentence?: string; // e.g. 'わたし ___ がくせいです。'
  blankAnswer?: string; // e.g. 'は'
  blankOptions?: string[];
  explanation: string;
}

export interface ChapterData {
  slug: string; // e.g. 'n5-bab-01'
  number: number; // 1..50
  level: JLPTLevel;
  unitTitle: string;
  title: string;
  subtitle: string;
  summary: string;
  vocab: VocabItem[];
  grammar: GrammarPoint[];
  sentences: SentenceDrillItem[];
  conjugations?: ConjugationItem[];
}

export type StartingPoint = 'zero' | 'hiragana_done' | 'kana_done';
export type TargetFocus = 'n5' | 'n4' | 'free';

export interface UserPathConfig {
  onboardingCompleted: boolean;
  startingPoint: StartingPoint;
  targetFocus: TargetFocus;
  showHints: boolean; // Romaji / Furigana
  autoPlayAudio: boolean;
  recommendedSlug: string;
}

export interface ProgressStats {
  studiedSlugs: string[];
  drilledSlugs: Record<
    string,
    {
      attempts: number;
      correct: number;
      lastDrilledAt: string;
    }
  >;
  masteredKanaIds: string[];
}

export interface MistakeItem {
  id: string; // unique item id, e.g. 'hiragana:ぬ' or 'n5-bab-01:vocab:1'
  slug: string;
  category: 'kana' | 'vocab' | 'grammar' | 'conjugation';
  prompt: string;
  promptSub?: string;
  correctAnswer: string;
  romaji?: string;
  explanation: string;
  audioText?: string;
  wrongCount: number;
  lastMissedAt: string;
}

export interface GamificationState {
  xp: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  dailyCount: number;
  dailyDate: string; // YYYY-MM-DD
  dailyGoal: number;
  bestCombo: number;
  soundFxEnabled: boolean;
}

export interface GuestAccountState {
  sessionId: string;
  uid?: string;
  mode: 'guest' | 'authenticated';
  displayName: string;
  email?: string;
  photoURL?: string;
  createdAt: string;
  pathConfig: UserPathConfig;
  progress: ProgressStats;
  mistakes: MistakeItem[];
  gamification: GamificationState;
}

export type DrillMode =
  | 'romaji-type'
  | 'quick-choice'
  | 'word-builder'
  | 'conjugation'
  | 'listening';

export interface DrillQuestion {
  id: string;
  mistakeKey: string;
  slug: string;
  category: 'kana' | 'vocab' | 'grammar' | 'conjugation';
  mode: DrillMode;
  prompt: string;
  promptSub?: string;
  hintText?: string;
  audioText?: string;
  correctAnswer: string;
  acceptedAnswers: string[];
  options?: string[];
  wordTokens?: string[];
  romaji?: string;
  explanation: string;
}
