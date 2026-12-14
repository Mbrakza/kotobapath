import { KanaChar, LoanwordItem, LookAlikePair } from '../types/curriculum';

const K_STROKES: Record<string, string[]> = {
  'ア': ['M 20 26 L 76 24 L 54 46', 'M 52 38 Q 48 64 26 82'],
  'イ': ['M 66 20 Q 46 42 22 56', 'M 52 40 L 52 84'],
  'ウ': ['M 50 16 L 50 28', 'M 24 30 L 24 48', 'M 24 30 L 74 28 Q 70 64 36 82'],
  'エ': ['M 26 30 L 74 30', 'M 50 30 L 50 74', 'M 20 74 L 80 74'],
  'オ': ['M 20 34 L 78 34', 'M 56 18 L 56 82 L 42 72', 'M 54 36 Q 38 60 22 72'],
  'カ': ['M 24 38 L 72 34 Q 70 68 58 80 L 46 72', 'M 50 20 Q 42 58 24 80'],
  'キ': ['M 26 34 L 72 28', 'M 20 56 L 78 48', 'M 46 18 L 54 84'],
  'ク': ['M 44 18 Q 34 38 22 50', 'M 40 28 L 72 26 Q 60 64 26 82'],
  'ケ': ['M 40 18 Q 30 40 20 54', 'M 32 36 L 78 34', 'M 56 36 Q 52 66 30 82'],
  'コ': ['M 26 28 L 72 28 L 72 74', 'M 26 74 L 72 74'],
  'サ': ['M 20 38 L 80 38', 'M 36 20 L 36 56', 'M 64 18 Q 64 62 34 82'],
  'シ': ['M 28 24 L 42 32', 'M 22 44 L 36 52', 'M 26 80 Q 58 64 78 34'],
  'ス': ['M 24 28 L 72 26 Q 52 58 22 78', 'M 54 54 L 78 78'],
  'セ': ['M 20 42 L 78 32 L 58 56', 'M 38 20 L 38 72 Q 40 80 74 78'],
  'ソ': ['M 28 24 L 38 44', 'M 74 24 Q 60 64 28 82'],
  'タ': ['M 44 18 Q 34 38 22 50', 'M 40 28 L 72 26 Q 58 64 24 82', 'M 36 44 L 54 56'],
  'チ': ['M 66 20 Q 44 26 26 28', 'M 20 48 L 80 46', 'M 52 26 Q 52 62 30 82'],
  'ツ': ['M 26 24 L 34 42', 'M 46 20 L 54 38', 'M 74 26 Q 62 64 28 82'],
  'テ': ['M 28 24 L 72 24', 'M 20 46 L 80 46', 'M 52 46 Q 50 70 32 82'],
  'ト': ['M 44 18 L 44 82', 'M 44 44 L 74 58'],
  'ナ': ['M 20 38 L 80 38', 'M 52 18 Q 52 62 28 82'],
  'ニ': ['M 28 32 L 72 32', 'M 20 72 L 80 72'],
  'ヌ': ['M 28 28 L 72 26 Q 52 60 22 80', 'M 34 44 L 72 74'],
  'ネ': ['M 48 16 L 54 26', 'M 24 34 L 72 32 L 22 64', 'M 52 50 L 52 84', 'M 52 54 L 78 72'],
  'ノ': ['M 68 22 Q 52 60 24 80'],
  'ハ': ['M 36 28 Q 30 56 18 76', 'M 62 28 Q 72 56 84 76'],
  'ヒ': ['M 32 46 L 72 34', 'M 32 22 L 32 72 Q 34 80 74 78'],
  'フ': ['M 24 28 L 74 26 Q 60 62 26 80'],
  'ヘ': ['M 18 58 L 44 34 L 82 70'],
  'ホ': ['M 22 34 L 78 34', 'M 50 18 L 50 82 L 38 72', 'M 32 52 L 20 72', 'M 66 52 L 80 72'],
  'マ': ['M 22 30 L 76 28 L 52 56', 'M 38 50 L 62 76'],
  'ミ': ['M 32 24 L 68 34', 'M 28 46 L 68 56', 'M 24 70 L 74 82'],
  'ム': ['M 50 22 L 24 74 L 72 66', 'M 62 52 L 80 78'],
  'メ': ['M 66 22 Q 48 58 24 80', 'M 34 38 L 72 68'],
  'モ': ['M 26 30 L 72 30', 'M 20 50 L 78 50', 'M 48 30 L 48 72 Q 50 80 76 76'],
  'ヤ': ['M 20 42 L 78 30 L 58 52', 'M 40 20 L 54 84'],
  'ユ': ['M 28 30 L 66 30 L 60 72', 'M 20 74 L 80 74'],
  'ヨ': ['M 26 28 L 72 28 L 72 74', 'M 26 50 L 72 50', 'M 24 74 L 72 74'],
  'ラ': ['M 30 24 L 70 24', 'M 22 44 L 76 42 Q 66 68 34 82'],
  'リ': ['M 34 24 L 34 58', 'M 66 22 L 66 54 Q 64 74 42 84'],
  'ル': ['M 36 26 Q 34 60 20 78', 'M 58 22 L 58 78 Q 74 68 84 52'],
  'レ': ['M 34 22 L 34 78 Q 62 66 80 44'],
  'ロ': ['M 26 28 L 26 76', 'M 26 28 L 74 28 L 74 76', 'M 26 76 L 74 76'],
  'ワ': ['M 28 26 L 28 48', 'M 28 26 L 74 26 Q 68 64 36 82'],
  'ヲ': ['M 24 28 L 74 28', 'M 26 48 L 68 48', 'M 74 28 Q 64 64 32 82'],
  'ン': ['M 26 26 L 42 40', 'M 26 80 Q 58 64 78 34'],
};

function makeKatakana(
  char: string,
  romaji: string,
  row: string,
  rowLabel: string,
  category: KanaChar['category'],
  options?: {
    accepted?: string[];
    tip?: string;
    lookAlikeGroup?: string;
    baseCharForStrokes?: string;
  }
): KanaChar {
  const baseKey = options?.baseCharForStrokes || char;
  const strokes = K_STROKES[baseKey] || ['M 24 50 L 76 50', 'M 50 24 L 50 78'];
  return {
    id: `k-${char}`,
    char,
    romaji,
    acceptedRomaji: options?.accepted ?? [romaji],
    row,
    rowLabel,
    category,
    script: 'katakana',
    strokes,
    tip: options?.tip,
    lookAlikeGroup: options?.lookAlikeGroup,
  };
}

export const KATAKANA_CHARS: KanaChar[] = [
  // Gojuon
  makeKatakana('ア', 'a', 'a', 'Baris ア (a-o)', 'gojuon'),
  makeKatakana('イ', 'i', 'a', 'Baris ア (a-o)', 'gojuon'),
  makeKatakana('ウ', 'u', 'a', 'Baris ア (a-o)', 'gojuon', { lookAlikeGroup: 'u-wa', tip: 'Punya goresan vertikal pendek di atas atapnya (berbeda dari ワ).' }),
  makeKatakana('エ', 'e', 'a', 'Baris ア (a-o)', 'gojuon'),
  makeKatakana('オ', 'o', 'a', 'Baris ア (a-o)', 'gojuon'),

  makeKatakana('カ', 'ka', 'ka', 'Baris カ (ka-ko)', 'gojuon'),
  makeKatakana('キ', 'ki', 'ka', 'Baris カ (ka-ko)', 'gojuon'),
  makeKatakana('ク', 'ku', 'ka', 'Baris カ (ka-ko)', 'gojuon', { lookAlikeGroup: 'ku-ke', tip: 'Hanya 2 goresan tanpa garis horizontal tengah.' }),
  makeKatakana('ケ', 'ke', 'ka', 'Baris カ (ka-ko)', 'gojuon', { lookAlikeGroup: 'ku-ke', tip: 'Terdiri dari 3 goresan dengan garis tengah memanjang ke kanan.' }),
  makeKatakana('コ', 'ko', 'ka', 'Baris カ (ka-ko)', 'gojuon'),

  makeKatakana('サ', 'sa', 'sa', 'Baris サ (sa-so)', 'gojuon'),
  makeKatakana('シ', 'shi', 'sa', 'Baris サ (sa-so)', 'gojuon', { accepted: ['shi', 'si'], lookAlikeGroup: 'shi-tsu', tip: 'Dua titik berbaris vertikal dan goresan panjang ditarik DARI BAWAH KE ATAS.' }),
  makeKatakana('ス', 'su', 'sa', 'Baris サ (sa-so)', 'gojuon'),
  makeKatakana('セ', 'se', 'sa', 'Baris サ (sa-so)', 'gojuon'),
  makeKatakana('ソ', 'so', 'sa', 'Baris サ (sa-so)', 'gojuon', { lookAlikeGroup: 'so-n', tip: 'Satu titik di atas dan goresan panjang ditarik DARI ATAS KE BAWAH.' }),

  makeKatakana('タ', 'ta', 'ta', 'Baris タ (ta-to)', 'gojuon'),
  makeKatakana('チ', 'chi', 'ta', 'Baris タ (ta-to)', 'gojuon', { accepted: ['chi', 'ti'] }),
  makeKatakana('ツ', 'tsu', 'ta', 'Baris タ (ta-to)', 'gojuon', { accepted: ['tsu', 'tu'], lookAlikeGroup: 'shi-tsu', tip: 'Dua titik berjajar horizontal dan goresan panjang ditarik DARI ATAS KE BAWAH.' }),
  makeKatakana('テ', 'te', 'ta', 'Baris タ (ta-to)', 'gojuon'),
  makeKatakana('ト', 'to', 'ta', 'Baris タ (ta-to)', 'gojuon'),

  makeKatakana('ナ', 'na', 'na', 'Baris ナ (na-no)', 'gojuon'),
  makeKatakana('ニ', 'ni', 'na', 'Baris ナ (na-no)', 'gojuon'),
  makeKatakana('ヌ', 'nu', 'na', 'Baris ナ (na-no)', 'gojuon'),
  makeKatakana('ネ', 'ne', 'na', 'Baris ナ (na-no)', 'gojuon'),
  makeKatakana('ノ', 'no', 'na', 'Baris ナ (na-no)', 'gojuon', { lookAlikeGroup: 'no-me' }),

  makeKatakana('ハ', 'ha', 'ha', 'Baris ハ (ha-ho)', 'gojuon'),
  makeKatakana('ヒ', 'hi', 'ha', 'Baris ハ (ha-ho)', 'gojuon'),
  makeKatakana('フ', 'fu', 'ha', 'Baris ハ (ha-ho)', 'gojuon', { accepted: ['fu', 'hu'] }),
  makeKatakana('ヘ', 'he', 'ha', 'Baris ハ (ha-ho)', 'gojuon'),
  makeKatakana('ホ', 'ho', 'ha', 'Baris ハ (ha-ho)', 'gojuon'),

  makeKatakana('マ', 'ma', 'ma', 'Baris マ (ma-mo)', 'gojuon'),
  makeKatakana('ミ', 'mi', 'ma', 'Baris マ (ma-mo)', 'gojuon'),
  makeKatakana('ム', 'mu', 'ma', 'Baris マ (ma-mo)', 'gojuon'),
  makeKatakana('メ', 'me', 'ma', 'Baris マ (ma-mo)', 'gojuon', { lookAlikeGroup: 'no-me', tip: 'Seperti ノ yang disilang garis pendek.' }),
  makeKatakana('モ', 'mo', 'ma', 'Baris マ (ma-mo)', 'gojuon'),

  makeKatakana('ヤ', 'ya', 'ya', 'Baris ヤ (ya-yo)', 'gojuon'),
  makeKatakana('ユ', 'yu', 'ya', 'Baris ヤ (ya-yo)', 'gojuon'),
  makeKatakana('ヨ', 'yo', 'ya', 'Baris ヤ (ya-yo)', 'gojuon'),

  makeKatakana('ラ', 'ra', 'ra', 'Baris ラ (ra-ro)', 'gojuon'),
  makeKatakana('リ', 'ri', 'ra', 'Baris ラ (ra-ro)', 'gojuon'),
  makeKatakana('ル', 'ru', 'ra', 'Baris ラ (ra-ro)', 'gojuon'),
  makeKatakana('レ', 're', 'ra', 'Baris ラ (ra-ro)', 'gojuon'),
  makeKatakana('ロ', 'ro', 'ra', 'Baris ラ (ra-ro)', 'gojuon'),

  makeKatakana('ワ', 'wa', 'wa', 'Baris ワ (wa-n)', 'gojuon', { lookAlikeGroup: 'u-wa', tip: 'Bagian atas datar tanpa garis vertikal di puncak (beda dengan ウ).' }),
  makeKatakana('ヲ', 'wo', 'wa', 'Baris ワ (wa-n)', 'gojuon', { accepted: ['wo', 'o'] }),
  makeKatakana('ン', 'n', 'wa', 'Baris ワ (wa-n)', 'gojuon', { accepted: ['n', 'nn'], lookAlikeGroup: 'so-n', tip: 'Goresan panjang ditarik DARI BAWAH KE ATAS, miring lebih landai dibanding ソ.' }),

  // Dakuon
  makeKatakana('ガ', 'ga', 'ga', 'Dakuon ガ (ga-go)', 'dakuon', { baseCharForStrokes: 'カ' }),
  makeKatakana('ギ', 'gi', 'ga', 'Dakuon ガ (ga-go)', 'dakuon', { baseCharForStrokes: 'キ' }),
  makeKatakana('グ', 'gu', 'ga', 'Dakuon ガ (ga-go)', 'dakuon', { baseCharForStrokes: 'ク' }),
  makeKatakana('ゲ', 'ge', 'ga', 'Dakuon ガ (ga-go)', 'dakuon', { baseCharForStrokes: 'ケ' }),
  makeKatakana('ゴ', 'go', 'ga', 'Dakuon ガ (ga-go)', 'dakuon', { baseCharForStrokes: 'コ' }),

  makeKatakana('ザ', 'za', 'za', 'Dakuon ザ (za-zo)', 'dakuon', { baseCharForStrokes: 'サ' }),
  makeKatakana('ジ', 'ji', 'za', 'Dakuon ザ (za-zo)', 'dakuon', { accepted: ['ji', 'zi'], baseCharForStrokes: 'シ' }),
  makeKatakana('ズ', 'zu', 'za', 'Dakuon ザ (za-zo)', 'dakuon', { baseCharForStrokes: 'ス' }),
  makeKatakana('ゼ', 'ze', 'za', 'Dakuon ザ (za-zo)', 'dakuon', { baseCharForStrokes: 'セ' }),
  makeKatakana('ゾ', 'zo', 'za', 'Dakuon ザ (za-zo)', 'dakuon', { baseCharForStrokes: 'ソ' }),

  makeKatakana('ダ', 'da', 'da', 'Dakuon ダ (da-do)', 'dakuon', { baseCharForStrokes: 'タ' }),
  makeKatakana('ヂ', 'ji', 'da', 'Dakuon ダ (da-do)', 'dakuon', { accepted: ['ji', 'di'], baseCharForStrokes: 'チ' }),
  makeKatakana('ヅ', 'zu', 'da', 'Dakuon ダ (da-do)', 'dakuon', { accepted: ['zu', 'du'], baseCharForStrokes: 'ツ' }),
  makeKatakana('デ', 'de', 'da', 'Dakuon ダ (da-do)', 'dakuon', { baseCharForStrokes: 'テ' }),
  makeKatakana('ド', 'do', 'da', 'Dakuon ダ (da-do)', 'dakuon', { baseCharForStrokes: 'ト' }),

  makeKatakana('バ', 'ba', 'ba', 'Dakuon バ (ba-bo)', 'dakuon', { baseCharForStrokes: 'ハ' }),
  makeKatakana('ビ', 'bi', 'ba', 'Dakuon バ (ba-bo)', 'dakuon', { baseCharForStrokes: 'ヒ' }),
  makeKatakana('ブ', 'bu', 'ba', 'Dakuon バ (ba-bo)', 'dakuon', { baseCharForStrokes: 'フ' }),
  makeKatakana('ベ', 'be', 'ba', 'Dakuon バ (ba-bo)', 'dakuon', { baseCharForStrokes: 'ヘ' }),
  makeKatakana('ボ', 'bo', 'ba', 'Dakuon バ (ba-bo)', 'dakuon', { baseCharForStrokes: 'ホ' }),

  // Handakuon
  makeKatakana('パ', 'pa', 'pa', 'Handakuon パ (pa-po)', 'handakuon', { baseCharForStrokes: 'ハ' }),
  makeKatakana('ピ', 'pi', 'pa', 'Handakuon パ (pa-po)', 'handakuon', { baseCharForStrokes: 'ヒ' }),
  makeKatakana('プ', 'pu', 'pa', 'Handakuon パ (pa-po)', 'handakuon', { baseCharForStrokes: 'フ' }),
  makeKatakana('ペ', 'pe', 'pa', 'Handakuon パ (pa-po)', 'handakuon', { baseCharForStrokes: 'ヘ' }),
  makeKatakana('ポ', 'po', 'pa', 'Handakuon パ (pa-po)', 'handakuon', { baseCharForStrokes: 'ホ' }),

  // Yoon
  makeKatakana('キャ', 'kya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'キ' }),
  makeKatakana('キュ', 'kyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'キ' }),
  makeKatakana('キョ', 'kyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'キ' }),
  makeKatakana('シャ', 'sha', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['sha', 'sya'], baseCharForStrokes: 'シ' }),
  makeKatakana('シュ', 'shu', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['shu', 'syu'], baseCharForStrokes: 'シ' }),
  makeKatakana('ショ', 'sho', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['sho', 'syo'], baseCharForStrokes: 'シ' }),
  makeKatakana('チャ', 'cha', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['cha', 'tya'], baseCharForStrokes: 'チ' }),
  makeKatakana('チュ', 'chu', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['chu', 'tyu'], baseCharForStrokes: 'チ' }),
  makeKatakana('チョ', 'cho', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['cho', 'tyo'], baseCharForStrokes: 'チ' }),
  makeKatakana('ニャ', 'nya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ニ' }),
  makeKatakana('ニュ', 'nyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ニ' }),
  makeKatakana('ニョ', 'nyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ニ' }),
  makeKatakana('ヒャ', 'hya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ヒ' }),
  makeKatakana('ヒュ', 'hyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ヒ' }),
  makeKatakana('ヒョ', 'hyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ヒ' }),
  makeKatakana('ミャ', 'mya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ミ' }),
  makeKatakana('ミュ', 'myu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ミ' }),
  makeKatakana('ミョ', 'myo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ミ' }),
  makeKatakana('リャ', 'rya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'リ' }),
  makeKatakana('リュ', 'ryu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'リ' }),
  makeKatakana('リョ', 'ryo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'リ' }),
  makeKatakana('ジャ', 'ja', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['ja', 'jya', 'zya'], baseCharForStrokes: 'シ' }),
  makeKatakana('ジュ', 'ju', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['ju', 'jyu', 'zyu'], baseCharForStrokes: 'シ' }),
  makeKatakana('ジョ', 'jo', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['jo', 'jyo', 'zyo'], baseCharForStrokes: 'シ' }),

  // Extended loanword combinations
  makeKatakana('ティ', 'ti', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'テ', tip: 'Dipakai untuk bunyi "ti" serapan seperti パーティー (party).' }),
  makeKatakana('ディ', 'di', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'テ', tip: 'Dipakai untuk bunyi "di" serapan seperti ディナー (dinner).' }),
  makeKatakana('ファ', 'fa', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'フ' }),
  makeKatakana('フィ', 'fi', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'フ' }),
  makeKatakana('フェ', 'fe', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'フ' }),
  makeKatakana('フォ', 'fo', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'フ' }),
  makeKatakana('ヴァ', 'va', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'ウ' }),
  makeKatakana('ウォ', 'wo', 'ext', 'Serapan Tambahan', 'extended', { baseCharForStrokes: 'ウ' }),
];

export const KATAKANA_LOOK_ALIKES: LookAlikePair[] = [
  {
    id: 'shi-tsu',
    title: 'シ (shi) vs ツ (tsu)',
    chars: ['シ', 'ツ'],
    explanation: 'Pada シ, dua goresan kecil tersusun dari atas ke bawah dan goresan panjang naik dari bawah ke atas. Pada ツ, dua goresan kecil sejajar mendatar dan goresan panjang turun dari atas ke bawah.',
  },
  {
    id: 'so-n',
    title: 'ソ (so) vs ン (n)',
    chars: ['ソ', 'ン'],
    explanation: 'ソ dimulai dari atas lalu menarik garis panjang ke bawah-kiri. ン dimulai dari bawah dengan sudut lebih landai lalu menyapu ke atas-kanan.',
  },
  {
    id: 'u-wa',
    title: 'ウ (u) vs ワ (wa)',
    chars: ['ウ', 'ワ'],
    explanation: 'ウ memiliki goresan kecil di bagian paling atas tengah sebelum garis horizontal, sedangkan ワ bagian atasnya rata.',
  },
  {
    id: 'ku-ke',
    title: 'ク (ku) vs ケ (ke)',
    chars: ['ク', 'ケ'],
    explanation: 'ク berbentuk sudut miring tanpa palang tengah, sedangkan ケ memiliki palang horizontal yang menjulur ke kanan.',
  },
];

export const KATAKANA_LOANWORDS: LoanwordItem[] = [
  { id: 'lw-1', katakana: 'エレベーター', romaji: 'erebeetaa', meaning: 'Lift / Elevator', origin: 'elevator' },
  { id: 'lw-2', katakana: 'デパート', romaji: 'depaato', meaning: 'Pusat perbelanjaan (department store)', origin: 'department store' },
  { id: 'lw-3', katakana: 'レストラン', romaji: 'resutoran', meaning: 'Restoran', origin: 'restaurant' },
  { id: 'lw-4', katakana: 'パソコン', romaji: 'pasokon', meaning: 'Komputer pribadi / laptop', origin: 'personal computer' },
  { id: 'lw-5', katakana: 'ホテル', romaji: 'hoteru', meaning: 'Hotel', origin: 'hotel' },
  { id: 'lw-6', katakana: 'タクシー', romaji: 'takushii', meaning: 'Taksi', origin: 'taxi' },
  { id: 'lw-7', katakana: 'コーヒー', romaji: 'koohii', meaning: 'Kopi', origin: 'coffee' },
  { id: 'lw-8', katakana: 'プレゼント', romaji: 'purezento', meaning: 'Hadiah / Kado', origin: 'present' },
];
