import { HIRAGANA_CHARS } from '../data/hiragana';
import { KATAKANA_CHARS, KATAKANA_LOANWORDS } from '../data/katakana';
import { ALL_CHAPTERS, getChapterBySlug } from '../data/chapters';
import {
  ChapterData,
  DrillMode,
  DrillQuestion,
  KanaChar,
  MistakeItem,
} from '../types/curriculum';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors(correct: string, pool: string[], count = 3): string[] {
  const unique = Array.from(new Set(pool.filter((p) => p && p !== correct)));
  return shuffle(unique).slice(0, count);
}

export interface KanaDrillConfig {
  selectedRows: string[];
  lookAlikeOnly: boolean;
  includeLoanwords: boolean;
  inputStyle: 'romaji-type' | 'quick-choice' | 'listening';
  maxQuestions?: number;
}

export function generateKanaDrill(
  script: 'hiragana' | 'katakana',
  config: KanaDrillConfig,
  mistakes: MistakeItem[],
  mistakesOnly: boolean
): DrillQuestion[] {
  const allChars = script === 'hiragana' ? HIRAGANA_CHARS : KATAKANA_CHARS;
  const allRomajiPool = allChars.map((c) => c.romaji);

  let pool: KanaChar[] = allChars;
  if (mistakesOnly) {
    const mistakeKeys = new Set(mistakes.map((m) => m.id));
    pool = allChars.filter((c) => mistakeKeys.has(`${script}:${c.char}`));
  } else if (config.lookAlikeOnly) {
    pool = allChars.filter((c) => Boolean(c.lookAlikeGroup));
  } else if (config.selectedRows.length > 0) {
    const rowSet = new Set(config.selectedRows);
    pool = allChars.filter((c) => rowSet.has(c.row));
  }

  if (pool.length === 0) {
    pool = allChars.slice(0, 15);
  }

  const questions: DrillQuestion[] = shuffle(pool).map((item) => {
    if (config.inputStyle === 'listening') {
      const distractors = pickDistractors(item.char, allChars.map((c) => c.char), 3);
      return {
        id: `q-${item.id}-${Math.random().toString(36).slice(2, 6)}`,
        mistakeKey: `${script}:${item.char}`,
        slug: script,
        category: 'kana',
        mode: 'listening',
        prompt: 'Dengarkan pelafalan lalu pilih huruf yang tepat',
        promptSub: item.rowLabel,
        audioText: item.char,
        correctAnswer: item.char,
        acceptedAnswers: [item.char],
        options: shuffle([item.char, ...distractors]),
        romaji: item.romaji,
        explanation: item.tip || `${item.char} dibaca "${item.romaji}" (${item.rowLabel}).`,
      };
    }

    if (config.inputStyle === 'quick-choice') {
      const distractors = pickDistractors(item.romaji, allRomajiPool, 3);
      return {
        id: `q-${item.id}-${Math.random().toString(36).slice(2, 6)}`,
        mistakeKey: `${script}:${item.char}`,
        slug: script,
        category: 'kana',
        mode: 'quick-choice',
        prompt: item.char,
        promptSub: item.rowLabel,
        audioText: item.char,
        correctAnswer: item.romaji,
        acceptedAnswers: item.acceptedRomaji,
        options: shuffle([item.romaji, ...distractors]),
        romaji: item.romaji,
        explanation: item.tip || `${item.char} dibaca "${item.romaji}".`,
      };
    }

    return {
      id: `q-${item.id}-${Math.random().toString(36).slice(2, 6)}`,
      mistakeKey: `${script}:${item.char}`,
      slug: script,
      category: 'kana',
      mode: 'romaji-type',
      prompt: item.char,
      promptSub: item.rowLabel,
      audioText: item.char,
      correctAnswer: item.romaji,
      acceptedAnswers: item.acceptedRomaji,
      romaji: item.romaji,
      explanation: item.tip || `${item.char} dibaca "${item.romaji}".`,
    };
  });

  if (script === 'katakana' && config.includeLoanwords && !mistakesOnly && !config.lookAlikeOnly) {
    const loanQuestions: DrillQuestion[] = shuffle(KATAKANA_LOANWORDS)
      .slice(0, 4)
      .map((lw) => ({
        id: `q-${lw.id}`,
        mistakeKey: `katakana:${lw.katakana}`,
        slug: 'katakana',
        category: 'kana',
        mode: config.inputStyle === 'quick-choice' ? 'quick-choice' : 'romaji-type',
        prompt: lw.katakana,
        promptSub: `Kata Serapan (${lw.origin})`,
        audioText: lw.katakana,
        correctAnswer: lw.romaji,
        acceptedAnswers: [lw.romaji],
        options:
          config.inputStyle === 'quick-choice'
            ? shuffle([
                lw.romaji,
                ...pickDistractors(
                  lw.romaji,
                  KATAKANA_LOANWORDS.map((k) => k.romaji),
                  3
                ),
              ])
            : undefined,
        romaji: lw.romaji,
        explanation: `${lw.katakana} (${lw.romaji}) berarti "${lw.meaning}" dari kata "${lw.origin}".`,
      }));
    questions.splice(Math.min(5, questions.length), 0, ...loanQuestions);
  }

  return questions.slice(0, config.maxQuestions || 20);
}

export interface ChapterDrillConfig {
  selectedSlugs: string[];
  allowedModes: DrillMode[];
  maxQuestions?: number;
}

export function generateChapterDrill(
  primarySlug: string,
  config: ChapterDrillConfig,
  mistakes: MistakeItem[],
  mistakesOnly: boolean
): DrillQuestion[] {
  const slugs = config.selectedSlugs.length > 0 ? config.selectedSlugs : [primarySlug];
  const chapters: ChapterData[] = slugs
    .map((s) => getChapterBySlug(s))
    .filter((c): c is ChapterData => Boolean(c));

  if (chapters.length === 0) return [];

  const allVocabMeanings = ALL_CHAPTERS.flatMap((c) => c.vocab.map((v) => v.meaning));
  const mistakeKeySet = new Set(mistakes.map((m) => m.id));
  const modeSet = new Set(config.allowedModes);

  const questions: DrillQuestion[] = [];

  for (const ch of chapters) {
    // 1. Vocab Recall (quick-choice & listening)
    for (const v of ch.vocab) {
      const mKey = `${ch.slug}:vocab:${v.id}`;
      if (mistakesOnly && !mistakeKeySet.has(mKey)) continue;

      if (modeSet.has('quick-choice')) {
        const distractors = pickDistractors(v.meaning, allVocabMeanings, 3);
        questions.push({
          id: `v-${ch.slug}-${v.id}`,
          mistakeKey: mKey,
          slug: ch.slug,
          category: 'vocab',
          mode: 'quick-choice',
          prompt: v.kanji ? `${v.kanji}（${v.kana}）` : v.kana,
          promptSub: `${ch.title} · ${v.pos || 'Kosakata'}`,
          hintText: v.romaji,
          audioText: v.kana,
          correctAnswer: v.meaning,
          acceptedAnswers: [v.meaning],
          options: shuffle([v.meaning, ...distractors]),
          romaji: v.romaji,
          explanation: v.example
            ? `${v.kana} (${v.romaji}) = ${v.meaning}. Contoh: ${v.example.jp} (${v.example.id})`
            : `${v.kana} (${v.romaji}) berarti "${v.meaning}".`,
        });
      }

      if (modeSet.has('listening')) {
        const distractors = pickDistractors(v.meaning, allVocabMeanings, 3);
        questions.push({
          id: `l-${ch.slug}-${v.id}`,
          mistakeKey: mKey,
          slug: ch.slug,
          category: 'vocab',
          mode: 'listening',
          prompt: 'Dengarkan audio kosakata lalu pilih arti yang tepat',
          promptSub: ch.title,
          hintText: `${v.kana} (${v.romaji})`,
          audioText: v.kana,
          correctAnswer: v.meaning,
          acceptedAnswers: [v.meaning],
          options: shuffle([v.meaning, ...distractors]),
          romaji: v.romaji,
          explanation: `Audio melafalkan ${v.kana} (${v.romaji}) yang berarti "${v.meaning}".`,
        });
      }
    }

    // 2. Particle / Grammar Fill & Word Builder
    for (const s of ch.sentences) {
      const mKey = `${ch.slug}:grammar:${s.id}`;
      if (mistakesOnly && !mistakeKeySet.has(mKey)) continue;

      if (modeSet.has('quick-choice') && s.blankSentence && s.blankAnswer && s.blankOptions) {
        questions.push({
          id: `g-${ch.slug}-${s.id}`,
          mistakeKey: mKey,
          slug: ch.slug,
          category: 'grammar',
          mode: 'quick-choice',
          prompt: s.blankSentence,
          promptSub: `Lengkapi Kalimat · ${s.promptId}`,
          hintText: s.romaji,
          audioText: s.japaneseFull,
          correctAnswer: s.blankAnswer,
          acceptedAnswers: [s.blankAnswer],
          options: shuffle(s.blankOptions),
          romaji: s.romaji,
          explanation: `${s.japaneseFull} — ${s.explanation}`,
        });
      }

      if (modeSet.has('word-builder') && s.tokens.length >= 2) {
        questions.push({
          id: `wb-${ch.slug}-${s.id}`,
          mistakeKey: mKey,
          slug: ch.slug,
          category: 'grammar',
          mode: 'word-builder',
          prompt: s.promptId,
          promptSub: `Susun Kalimat · ${ch.title}`,
          hintText: s.romaji,
          audioText: s.japaneseFull,
          correctAnswer: s.tokens.join(' '),
          acceptedAnswers: [s.tokens.join(' '), s.tokens.join('')],
          wordTokens: shuffle(s.tokens),
          romaji: s.romaji,
          explanation: `Susunan tepat: ${s.japaneseFull} (${s.romaji}). ${s.explanation}`,
        });
      }
    }

    // 3. Conjugation Drill
    if (ch.conjugations && modeSet.has('conjugation')) {
      for (const conj of ch.conjugations) {
        const mKey = `${ch.slug}:conj:${conj.id}`;
        if (mistakesOnly && !mistakeKeySet.has(mKey)) continue;

        questions.push({
          id: `c-${ch.slug}-${conj.id}`,
          mistakeKey: mKey,
          slug: ch.slug,
          category: 'conjugation',
          mode: 'conjugation',
          prompt: conj.base,
          promptSub: `Ubah ke: ${conj.targetForm}`,
          hintText: `${conj.baseReading} (${conj.meaning})`,
          audioText: conj.base,
          correctAnswer: conj.answer,
          acceptedAnswers: conj.acceptedAnswers || [conj.answer],
          romaji: conj.answerRomaji,
          explanation: `${conj.base} → ${conj.answer} (${conj.answerRomaji}). ${conj.note}`,
        });
      }
    }
  }

  return shuffle(questions).slice(0, config.maxQuestions || 16);
}

export function generateMistakeSessionDrill(mistakes: MistakeItem[]): DrillQuestion[] {
  return shuffle(mistakes).map((m) => {
    const allMeaningPool = ALL_CHAPTERS.flatMap((c) => c.vocab.map((v) => v.meaning));
    const kanaPool = [...HIRAGANA_CHARS, ...KATAKANA_CHARS].map((k) => k.romaji);

    if (m.category === 'kana') {
      return {
        id: `m-${m.id}`,
        mistakeKey: m.id,
        slug: m.slug,
        category: 'kana',
        mode: 'romaji-type',
        prompt: m.prompt,
        promptSub: `Ulangi Kesalahan (${m.wrongCount}x salah)`,
        audioText: m.audioText || m.prompt,
        correctAnswer: m.correctAnswer,
        acceptedAnswers: [m.correctAnswer],
        romaji: m.romaji,
        explanation: m.explanation,
      };
    }

    if (m.category === 'conjugation') {
      return {
        id: `m-${m.id}`,
        mistakeKey: m.id,
        slug: m.slug,
        category: 'conjugation',
        mode: 'conjugation',
        prompt: m.prompt,
        promptSub: m.promptSub || `Ulangi Konjugasi (${m.wrongCount}x salah)`,
        hintText: m.romaji,
        audioText: m.audioText,
        correctAnswer: m.correctAnswer,
        acceptedAnswers: [m.correctAnswer],
        romaji: m.romaji,
        explanation: m.explanation,
      };
    }

    const pool = m.category === 'vocab' ? allMeaningPool : kanaPool;
    const distractors = pickDistractors(m.correctAnswer, pool, 3);
    const options =
      distractors.length >= 2
        ? shuffle([m.correctAnswer, ...distractors])
        : undefined;

    return {
      id: `m-${m.id}`,
      mistakeKey: m.id,
      slug: m.slug,
      category: m.category,
      mode: options ? 'quick-choice' : 'romaji-type',
      prompt: m.prompt,
      promptSub: m.promptSub || `Ulangi Kesalahan (${m.wrongCount}x salah)`,
      hintText: m.romaji,
      audioText: m.audioText,
      correctAnswer: m.correctAnswer,
      acceptedAnswers: [m.correctAnswer],
      options,
      romaji: m.romaji,
      explanation: m.explanation,
    };
  });
}
