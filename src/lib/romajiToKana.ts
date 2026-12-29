// Lightweight Romaji -> Hiragana live converter & Japanese sentence normalizer
// Designed for learners practicing sentence writing without needing a JP IME installed.

const ROMAJI_TABLE: Record<string, string> = {
  // 3-char combinations
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ',
  sya: 'しゃ', syu: 'しゅ', syo: 'しょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ',
  tya: 'ちゃ', tyu: 'ちゅ', tyo: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  jya: 'じゃ', jyu: 'じゅ', jyo: 'じょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
  shi: 'し', chi: 'ち', tsu: 'つ',
  xtu: 'っ', ltu: 'っ', xtsu: 'っ',
  // 2-char combinations
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  sa: 'さ', si: 'し', su: 'す', se: 'せ', so: 'そ',
  ta: 'た', ti: 'ち', tu: 'つ', te: 'て', to: 'と',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', fu: 'ふ', hu: 'ふ', he: 'へ', ho: 'ほ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wo: 'を',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  da: 'だ', di: 'ぢ', du: 'づ', de: 'で', do: 'ど',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  nn: 'ん', "n'": 'ん',
  // 1-char vowels & punctuation
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  '-': 'ー', '.': '。', ',': '、',
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);
const DOUBLE_CONSONANTS = new Set([
  'k', 's', 't', 'p', 'c', 'g', 'z', 'd', 'b', 'f', 'h', 'j', 'm', 'r', 'w', 'y',
]);

/**
 * Converts romaji text into hiragana incrementally (safe for live input).
 * Trailing unfinished syllables (e.g., "k", "sh", "n") are preserved as-is until completed.
 */
export function convertRomajiToHiragana(input: string, finalize = false): string {
  const lower = input.toLowerCase();
  let result = '';
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];

    // Pass through non-ASCII or spaces directly
    if (!/[a-z'.\-]/.test(ch)) {
      result += input[i];
      i += 1;
      continue;
    }

    // Handle double consonant -> っ (sokuon), e.g., "kk", "tt", "ss", "pp", "tc"
    if (
      i + 1 < lower.length &&
      DOUBLE_CONSONANTS.has(ch) &&
      (lower[i + 1] === ch || (ch === 't' && lower[i + 1] === 'c'))
    ) {
      result += 'っ';
      i += 1;
      continue;
    }

    // Check 4-char, 3-char, 2-char, 1-char matches
    const s4 = lower.slice(i, i + 4);
    if (s4.length === 4 && ROMAJI_TABLE[s4]) {
      result += ROMAJI_TABLE[s4];
      i += 4;
      continue;
    }

    const s3 = lower.slice(i, i + 3);
    if (s3.length === 3 && ROMAJI_TABLE[s3]) {
      result += ROMAJI_TABLE[s3];
      i += 3;
      continue;
    }

    const s2 = lower.slice(i, i + 2);
    if (s2.length === 2 && ROMAJI_TABLE[s2]) {
      result += ROMAJI_TABLE[s2];
      i += 2;
      continue;
    }

    // Handle standalone 'n' before non-vowel / non-y / end of string when finalized
    if (ch === 'n') {
      const next = lower[i + 1];
      if (!next) {
        result += finalize ? 'ん' : 'n';
        i += 1;
        continue;
      }
      if (!VOWELS.has(next) && next !== 'y' && next !== 'n' && next !== "'") {
        result += 'ん';
        i += 1;
        continue;
      }
    }

    if (ROMAJI_TABLE[ch]) {
      result += ROMAJI_TABLE[ch];
      i += 1;
      continue;
    }

    // Preserve unfinished consonant or unrecognized char
    result += input[i];
    i += 1;
  }

  return result;
}

/**
 * Normalizes Japanese / Romaji text for forgiving comparison:
 * removes whitespace, Japanese/ASCII punctuation, and lowercases ASCII.
 */
export function normalizeSentence(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s　。、.,!?！？・「」『』()（）\-ー~〜]/g, '');
}

/**
 * Checks whether user's typed answer matches either the Japanese sentence or its Romaji.
 * Also handles common romaji-to-hiragana particle equivalence (e.g., typing "wa" -> わ for particle は).
 */
export function isSentenceMatch(
  userInput: string,
  japaneseFull: string,
  romaji: string
): boolean {
  const normUser = normalizeSentence(userInput);
  if (!normUser) return false;

  const normJp = normalizeSentence(japaneseFull);
  const normRomaji = normalizeSentence(romaji);

  if (normUser === normJp || normUser === normRomaji) {
    return true;
  }

  // Finalize any trailing 'n' and compare
  const convertedUser = normalizeSentence(convertRomajiToHiragana(userInput, true));
  if (convertedUser === normJp) {
    return true;
  }

  // Allow particle は typed as "wa" -> わ, or へ typed as "e" -> え, or を typed as "o" -> お
  const relaxParticles = (s: string) =>
    s.replace(/は/g, 'わ').replace(/へ/g, 'え').replace(/を/g, 'お');

  if (relaxParticles(convertedUser) === relaxParticles(normJp)) {
    return true;
  }

  return false;
}
