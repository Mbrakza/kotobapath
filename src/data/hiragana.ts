import { KanaChar, LookAlikePair } from '../types/curriculum';

const H_STROKES: Record<string, string[]> = {
  'あ': ['M 24 32 Q 52 28 74 30', 'M 50 16 Q 48 52 50 82', 'M 66 44 Q 58 76 34 78 Q 22 76 28 60 Q 44 44 72 52 Q 84 62 72 82'],
  'い': ['M 30 26 Q 28 64 42 74', 'M 64 32 Q 74 52 72 72'],
  'う': ['M 44 18 Q 54 22 60 28', 'M 28 44 Q 54 34 68 48 Q 74 68 44 84'],
  'え': ['M 42 18 Q 52 22 60 28', 'M 26 42 L 66 38 Q 48 56 26 78 Q 44 64 56 68 Q 62 78 78 76'],
  'お': ['M 24 34 Q 44 32 62 30', 'M 42 18 L 42 74 Q 34 84 24 72 Q 26 54 58 52 Q 78 54 74 74 Q 68 84 56 80', 'M 72 26 Q 80 32 84 40'],
  'か': ['M 22 40 Q 48 34 56 44 Q 58 68 46 80 L 38 72', 'M 44 20 Q 38 56 24 80', 'M 68 34 Q 78 48 82 64'],
  'き': ['M 26 32 Q 50 28 72 26', 'M 24 50 Q 52 46 74 44', 'M 44 18 Q 52 46 62 64', 'M 30 68 Q 38 82 68 80'],
  'く': ['M 60 20 Q 42 36 32 50 Q 46 66 64 82'],
  'け': ['M 28 24 Q 24 54 30 80', 'M 48 40 Q 64 38 76 36', 'M 64 20 Q 66 58 54 82'],
  'こ': ['M 30 32 Q 52 28 70 36', 'M 28 66 Q 48 80 74 74'],
  'さ': ['M 24 34 Q 50 30 74 26', 'M 44 18 Q 52 46 62 64', 'M 30 68 Q 38 82 68 80'],
  'し': ['M 38 20 Q 36 58 40 74 Q 52 84 74 66'],
  'す': ['M 22 34 Q 50 30 78 30', 'M 54 18 L 54 54 Q 52 68 40 66 Q 32 58 42 46 Q 54 42 56 58 Q 56 76 42 86'],
  'せ': ['M 22 44 Q 50 40 78 38', 'M 64 22 Q 66 44 60 56', 'M 38 22 L 38 68 Q 40 80 72 76'],
  'そ': ['M 34 24 L 64 22 L 30 48 L 74 44 Q 44 58 46 74 Q 54 84 70 80'],
  'た': ['M 22 34 Q 42 32 58 28', 'M 42 18 Q 36 52 26 82', 'M 54 48 Q 66 44 74 48', 'M 52 72 Q 66 80 78 76'],
  'ち': ['M 24 34 Q 50 30 72 28', 'M 44 18 Q 40 44 36 56 Q 58 44 72 56 Q 76 74 46 82'],
  'つ': ['M 22 42 Q 56 26 76 46 Q 80 70 44 80'],
  'て': ['M 22 30 Q 48 26 74 26 Q 46 42 46 64 Q 50 80 70 80'],
  'と': ['M 38 20 Q 42 36 48 50', 'M 72 34 Q 42 48 34 66 Q 38 80 74 78'],
  'な': ['M 22 34 Q 42 32 56 28', 'M 38 18 Q 34 48 26 72', 'M 64 32 Q 74 38 80 44', 'M 64 52 Q 66 74 52 80 Q 38 80 42 68 Q 52 62 76 76'],
  'に': ['M 28 24 Q 24 54 28 80', 'M 48 36 Q 62 34 74 36', 'M 46 68 Q 60 76 76 74'],
  'ぬ': ['M 34 22 Q 36 52 44 72', 'M 62 20 Q 56 64 34 78 Q 22 76 26 60 Q 44 40 72 50 Q 82 64 68 78 Q 58 80 62 66'],
  'ね': ['M 32 18 L 32 82', 'M 20 38 L 44 32 L 24 68 Q 52 34 72 42 Q 76 66 64 78 Q 52 80 56 68 Q 66 62 78 76'],
  'の': ['M 54 26 Q 50 58 34 74 Q 22 74 24 54 Q 34 28 62 28 Q 82 36 74 64 Q 66 80 52 82'],
  'は': ['M 28 22 Q 24 52 28 80', 'M 46 38 Q 62 36 76 34', 'M 64 20 L 64 70 Q 62 82 48 80 Q 42 70 54 66 Q 66 68 78 76'],
  'ひ': ['M 22 34 Q 34 28 42 30 Q 26 56 36 74 Q 52 82 66 66 Q 64 46 60 30 Q 70 46 82 62'],
  'ふ': ['M 44 18 Q 50 24 56 30', 'M 42 40 Q 58 56 50 76 L 40 72', 'M 24 56 Q 20 66 18 76', 'M 72 52 Q 80 62 84 74'],
  'へ': ['M 18 58 Q 36 32 46 38 Q 64 56 84 70'],
  'ほ': ['M 28 22 Q 24 52 28 80', 'M 44 32 Q 62 30 76 28', 'M 44 50 Q 62 48 76 46', 'M 62 20 L 62 70 Q 60 82 46 80 Q 42 70 54 66 Q 66 68 78 76'],
  'ま': ['M 26 32 Q 50 30 72 28', 'M 28 50 Q 50 48 70 46', 'M 52 18 L 52 70 Q 50 82 36 80 Q 30 68 44 64 Q 58 66 74 76'],
  'み': ['M 26 28 Q 44 22 54 24 Q 44 52 34 72 Q 24 76 26 62 Q 44 50 76 58', 'M 72 40 Q 68 64 56 82'],
  'む': ['M 22 34 Q 42 32 58 30', 'M 42 18 L 42 60 Q 34 68 28 58 Q 34 46 44 54 L 44 74 Q 48 82 74 76', 'M 68 28 Q 76 34 82 42'],
  'め': ['M 32 24 Q 34 54 44 74', 'M 64 22 Q 56 64 34 78 Q 22 76 26 60 Q 44 40 74 52 Q 82 68 64 82'],
  'も': ['M 36 18 Q 32 58 42 76 Q 58 84 70 68', 'M 28 36 Q 48 34 62 32', 'M 28 56 Q 48 54 62 52'],
  'や': ['M 22 46 Q 56 28 74 44 Q 76 62 58 64', 'M 56 22 Q 62 30 66 36', 'M 36 22 Q 44 54 54 82'],
  'ゆ': ['M 26 26 Q 24 58 30 76 Q 44 42 68 40 Q 82 52 68 72 Q 56 80 42 74', 'M 54 20 Q 56 56 50 84'],
  'よ': ['M 48 36 Q 62 34 74 32', 'M 46 20 L 46 70 Q 44 82 28 80 Q 22 68 38 64 Q 56 66 74 76'],
  'ら': ['M 40 18 Q 52 24 60 30', 'M 32 36 Q 28 54 32 62 Q 56 44 70 56 Q 74 74 42 82'],
  'り': ['M 34 24 Q 30 50 38 62', 'M 64 22 Q 68 58 46 82'],
  'る': ['M 30 24 L 64 22 L 30 54 Q 62 42 74 58 Q 74 78 44 80 Q 34 76 42 66 Q 52 66 56 76'],
  'れ': ['M 32 18 L 32 82', 'M 20 38 L 44 32 L 24 68 Q 54 34 70 42 Q 72 68 74 78 Q 80 82 84 74'],
  'ろ': ['M 30 24 L 64 22 L 30 54 Q 62 42 74 58 Q 74 78 42 82'],
  'わ': ['M 32 18 L 32 82', 'M 20 38 L 44 32 L 24 68 Q 54 34 72 44 Q 78 66 54 80'],
  'を': ['M 24 32 Q 48 30 68 28', 'M 44 18 Q 38 38 30 50 Q 46 44 54 56 L 54 70', 'M 72 46 Q 42 54 38 70 Q 42 82 72 80'],
  'ん': ['M 48 20 L 24 80 Q 40 48 56 50 Q 58 74 68 78 Q 78 78 82 64'],
};

function makeHiragana(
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
  const strokes = H_STROKES[baseKey] || ['M 24 50 Q 50 24 76 50', 'M 50 24 L 50 78'];
  return {
    id: `h-${char}`,
    char,
    romaji,
    acceptedRomaji: options?.accepted ?? [romaji],
    row,
    rowLabel,
    category,
    script: 'hiragana',
    strokes,
    tip: options?.tip,
    lookAlikeGroup: options?.lookAlikeGroup,
  };
}

export const HIRAGANA_CHARS: KanaChar[] = [
  // Gojuon
  makeHiragana('あ', 'a', 'a', 'Baris あ (a-o)', 'gojuon', { tip: 'Goresan ke-3 membentuk lengkungan besar seperti huruf "a".' }),
  makeHiragana('い', 'i', 'a', 'Baris あ (a-o)', 'gojuon', { tip: 'Dua garis vertikal melengkung; kiri lebih panjang dari kanan.' }),
  makeHiragana('う', 'u', 'a', 'Baris あ (a-o)', 'gojuon', { tip: 'Tanda miring di atas diikuti lengkungan menyerupai telinga.' }),
  makeHiragana('え', 'e', 'a', 'Baris あ (a-o)', 'gojuon'),
  makeHiragana('お', 'o', 'a', 'Baris あ (a-o)', 'gojuon', { tip: 'Memiliki titik kecil di kanan atas, beda dengan あ.' }),

  makeHiragana('か', 'ka', 'ka', 'Baris か (ka-ko)', 'gojuon'),
  makeHiragana('き', 'ki', 'ka', 'Baris か (ka-ko)', 'gojuon', { tip: 'Dua garis horizontal di atas, mirip さ namun punya dua palang.' }),
  makeHiragana('く', 'ku', 'ka', 'Baris か (ka-ko)', 'gojuon', { tip: 'Satu goresan sudut seperti paruh burung.' }),
  makeHiragana('け', 'ke', 'ka', 'Baris か (ka-ko)', 'gojuon'),
  makeHiragana('こ', 'ko', 'ka', 'Baris か (ka-ko)', 'gojuon'),

  makeHiragana('さ', 'sa', 'sa', 'Baris さ (sa-so)', 'gojuon', { lookAlikeGroup: 'sa-chi', tip: 'Hanya satu garis horizontal di atas (berbeda dari き).' }),
  makeHiragana('し', 'shi', 'sa', 'Baris さ (sa-so)', 'gojuon', { accepted: ['shi', 'si'], tip: 'Dibaca "shi" (bukan "si" biasa), bentuknya seperti kail pancing.' }),
  makeHiragana('す', 'su', 'sa', 'Baris さ (sa-so)', 'gojuon'),
  makeHiragana('せ', 'se', 'sa', 'Baris さ (sa-so)', 'gojuon'),
  makeHiragana('そ', 'so', 'sa', 'Baris さ (sa-so)', 'gojuon'),

  makeHiragana('た', 'ta', 'ta', 'Baris た (ta-to)', 'gojuon'),
  makeHiragana('ち', 'chi', 'ta', 'Baris た (ta-to)', 'gojuon', { accepted: ['chi', 'ti'], lookAlikeGroup: 'sa-chi', tip: 'Arah lengkungannya ke kanan, kebalikan dari さ.' }),
  makeHiragana('つ', 'tsu', 'ta', 'Baris た (ta-to)', 'gojuon', { accepted: ['tsu', 'tu'], tip: 'Dibaca "tsu". Bentuk kecilnya (っ) menjadi konsonan rangkap.' }),
  makeHiragana('て', 'te', 'ta', 'Baris た (ta-to)', 'gojuon'),
  makeHiragana('と', 'to', 'ta', 'Baris た (ta-to)', 'gojuon'),

  makeHiragana('な', 'na', 'na', 'Baris な (na-no)', 'gojuon'),
  makeHiragana('に', 'ni', 'na', 'Baris な (na-no)', 'gojuon'),
  makeHiragana('ぬ', 'nu', 'na', 'Baris な (na-no)', 'gojuon', { lookAlikeGroup: 'nu-me', tip: 'Punya simpul kecil di ujung kanan bawah, membedakannya dari め.' }),
  makeHiragana('ね', 'ne', 'na', 'Baris な (na-no)', 'gojuon', { lookAlikeGroup: 're-wa-ne', tip: 'Berakhir dengan simpul melingkar di kanan bawah.' }),
  makeHiragana('の', 'no', 'na', 'Baris な (na-no)', 'gojuon', { tip: 'Satu goresan spiral penuh; sering dipakai sebagai partikel kepemilikan.' }),

  makeHiragana('は', 'ha', 'ha', 'Baris は (ha-ho)', 'gojuon', { accepted: ['ha', 'wa'], lookAlikeGroup: 'ha-ho', tip: 'Hanya 1 garis horizontal di sisi kanan; sebagai partikel dibaca "wa".' }),
  makeHiragana('ひ', 'hi', 'ha', 'Baris は (ha-ho)', 'gojuon'),
  makeHiragana('ふ', 'fu', 'ha', 'Baris は (ha-ho)', 'gojuon', { accepted: ['fu', 'hu'], tip: 'Pelafalan lembut antara "fu" dan "hu" (tanpa menggigit bibir).' }),
  makeHiragana('へ', 'he', 'ha', 'Baris は (ha-ho)', 'gojuon', { accepted: ['he', 'e'], tip: 'Bentuknya hampir identik dengan Katakana ヘ; sebagai partikel dibaca "e".' }),
  makeHiragana('ほ', 'ho', 'ha', 'Baris は (ha-ho)', 'gojuon', { lookAlikeGroup: 'ha-ho', tip: 'Punya 2 garis horizontal di sisi kanan dan garis vertikal tidak menembus atas.' }),

  makeHiragana('ま', 'ma', 'ma', 'Baris ま (ma-mo)', 'gojuon'),
  makeHiragana('み', 'mi', 'ma', 'Baris ま (ma-mo)', 'gojuon'),
  makeHiragana('む', 'mu', 'ma', 'Baris ま (ma-mo)', 'gojuon'),
  makeHiragana('め', 'me', 'ma', 'Baris ま (ma-mo)', 'gojuon', { lookAlikeGroup: 'nu-me', tip: 'Tidak memiliki simpul di ujung akhir, berbeda dari ぬ.' }),
  makeHiragana('も', 'mo', 'ma', 'Baris ま (ma-mo)', 'gojuon'),

  makeHiragana('や', 'ya', 'ya', 'Baris や (ya-yo)', 'gojuon'),
  makeHiragana('ゆ', 'yu', 'ya', 'Baris や (ya-yo)', 'gojuon'),
  makeHiragana('よ', 'yo', 'ya', 'Baris や (ya-yo)', 'gojuon'),

  makeHiragana('ら', 'ra', 'ra', 'Baris ら (ra-ro)', 'gojuon'),
  makeHiragana('り', 'ri', 'ra', 'Baris ら (ra-ro)', 'gojuon'),
  makeHiragana('る', 'ru', 'ra', 'Baris ら (ra-ro)', 'gojuon', { lookAlikeGroup: 'ru-ro', tip: 'Ada lingkaran simpul di bagian bawah (beda dengan ろ).' }),
  makeHiragana('れ', 're', 'ra', 'Baris ら (ra-ro)', 'gojuon', { lookAlikeGroup: 're-wa-ne', tip: 'Ujung kanan melengkung keluar ke atas.' }),
  makeHiragana('ろ', 'ro', 'ra', 'Baris ら (ra-ro)', 'gojuon', { lookAlikeGroup: 'ru-ro', tip: 'Mirip angka 3 terbuka tanpa simpul di bawah.' }),

  makeHiragana('わ', 'wa', 'wa', 'Baris わ (wa-n)', 'gojuon', { lookAlikeGroup: 're-wa-ne', tip: 'Sisi kanan melengkung penuh ke dalam tanpa simpul dan tanpa ekor keluar.' }),
  makeHiragana('を', 'wo', 'wa', 'Baris わ (wa-n)', 'gojuon', { accepted: ['wo', 'o'], tip: 'Digunakan khusus sebagai partikel objek, umumnya dilafalkan "o".' }),
  makeHiragana('ん', 'n', 'wa', 'Baris わ (wa-n)', 'gojuon', { accepted: ['n', 'nn'], tip: 'Satu-satunya konsonan tunggal yang berdiri sendiri.' }),

  // Dakuon
  makeHiragana('が', 'ga', 'ga', 'Dakuon が (ga-go)', 'dakuon', { baseCharForStrokes: 'か' }),
  makeHiragana('ぎ', 'gi', 'ga', 'Dakuon が (ga-go)', 'dakuon', { baseCharForStrokes: 'き' }),
  makeHiragana('ぐ', 'gu', 'ga', 'Dakuon が (ga-go)', 'dakuon', { baseCharForStrokes: 'く' }),
  makeHiragana('げ', 'ge', 'ga', 'Dakuon が (ga-go)', 'dakuon', { baseCharForStrokes: 'け' }),
  makeHiragana('ご', 'go', 'ga', 'Dakuon が (ga-go)', 'dakuon', { baseCharForStrokes: 'こ' }),

  makeHiragana('ざ', 'za', 'za', 'Dakuon ざ (za-zo)', 'dakuon', { baseCharForStrokes: 'さ' }),
  makeHiragana('じ', 'ji', 'za', 'Dakuon ざ (za-zo)', 'dakuon', { accepted: ['ji', 'zi'], baseCharForStrokes: 'し' }),
  makeHiragana('ず', 'zu', 'za', 'Dakuon ざ (za-zo)', 'dakuon', { baseCharForStrokes: 'す' }),
  makeHiragana('ぜ', 'ze', 'za', 'Dakuon ざ (za-zo)', 'dakuon', { baseCharForStrokes: 'せ' }),
  makeHiragana('ぞ', 'zo', 'za', 'Dakuon ざ (za-zo)', 'dakuon', { baseCharForStrokes: 'そ' }),

  makeHiragana('だ', 'da', 'da', 'Dakuon だ (da-do)', 'dakuon', { baseCharForStrokes: 'た' }),
  makeHiragana('ぢ', 'ji', 'da', 'Dakuon だ (da-do)', 'dakuon', { accepted: ['ji', 'di'], baseCharForStrokes: 'ち' }),
  makeHiragana('づ', 'zu', 'da', 'Dakuon だ (da-do)', 'dakuon', { accepted: ['zu', 'du'], baseCharForStrokes: 'つ' }),
  makeHiragana('で', 'de', 'da', 'Dakuon だ (da-do)', 'dakuon', { baseCharForStrokes: 'て' }),
  makeHiragana('ど', 'do', 'da', 'Dakuon だ (da-do)', 'dakuon', { baseCharForStrokes: 'と' }),

  makeHiragana('ば', 'ba', 'ba', 'Dakuon ば (ba-bo)', 'dakuon', { baseCharForStrokes: 'は' }),
  makeHiragana('び', 'bi', 'ba', 'Dakuon ば (ba-bo)', 'dakuon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ぶ', 'bu', 'ba', 'Dakuon ば (ba-bo)', 'dakuon', { baseCharForStrokes: 'ふ' }),
  makeHiragana('べ', 'be', 'ba', 'Dakuon ば (ba-bo)', 'dakuon', { baseCharForStrokes: 'へ' }),
  makeHiragana('ぼ', 'bo', 'ba', 'Dakuon ば (ba-bo)', 'dakuon', { baseCharForStrokes: 'ほ' }),

  // Handakuon
  makeHiragana('ぱ', 'pa', 'pa', 'Handakuon ぱ (pa-po)', 'handakuon', { baseCharForStrokes: 'は' }),
  makeHiragana('ぴ', 'pi', 'pa', 'Handakuon ぱ (pa-po)', 'handakuon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ぷ', 'pu', 'pa', 'Handakuon ぱ (pa-po)', 'handakuon', { baseCharForStrokes: 'ふ' }),
  makeHiragana('ぺ', 'pe', 'pa', 'Handakuon ぱ (pa-po)', 'handakuon', { baseCharForStrokes: 'へ' }),
  makeHiragana('ぽ', 'po', 'pa', 'Handakuon ぱ (pa-po)', 'handakuon', { baseCharForStrokes: 'ほ' }),

  // Yoon
  makeHiragana('きゃ', 'kya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'き' }),
  makeHiragana('きゅ', 'kyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'き' }),
  makeHiragana('きょ', 'kyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'き' }),
  makeHiragana('しゃ', 'sha', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['sha', 'sya'], baseCharForStrokes: 'し' }),
  makeHiragana('しゅ', 'shu', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['shu', 'syu'], baseCharForStrokes: 'し' }),
  makeHiragana('しょ', 'sho', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['sho', 'syo'], baseCharForStrokes: 'し' }),
  makeHiragana('ちゃ', 'cha', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['cha', 'tya'], baseCharForStrokes: 'ち' }),
  makeHiragana('ちゅ', 'chu', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['chu', 'tyu'], baseCharForStrokes: 'ち' }),
  makeHiragana('ちょ', 'cho', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['cho', 'tyo'], baseCharForStrokes: 'ち' }),
  makeHiragana('にゃ', 'nya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'に' }),
  makeHiragana('にゅ', 'nyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'に' }),
  makeHiragana('にょ', 'nyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'に' }),
  makeHiragana('ひゃ', 'hya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ひゅ', 'hyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ひょ', 'hyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('みゃ', 'mya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'み' }),
  makeHiragana('みゅ', 'myu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'み' }),
  makeHiragana('みょ', 'myo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'み' }),
  makeHiragana('りゃ', 'rya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'り' }),
  makeHiragana('りゅ', 'ryu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'り' }),
  makeHiragana('りょ', 'ryo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'り' }),
  makeHiragana('ぎゃ', 'gya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'き' }),
  makeHiragana('ぎゅ', 'gyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'き' }),
  makeHiragana('ぎょ', 'gyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'き' }),
  makeHiragana('じゃ', 'ja', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['ja', 'jya', 'zya'], baseCharForStrokes: 'し' }),
  makeHiragana('じゅ', 'ju', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['ju', 'jyu', 'zyu'], baseCharForStrokes: 'し' }),
  makeHiragana('じょ', 'jo', 'yoon', 'Yoon (Gabungan)', 'yoon', { accepted: ['jo', 'jyo', 'zyo'], baseCharForStrokes: 'し' }),
  makeHiragana('びゃ', 'bya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('びゅ', 'byu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('びょ', 'byo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ぴゃ', 'pya', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ぴゅ', 'pyu', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
  makeHiragana('ぴょ', 'pyo', 'yoon', 'Yoon (Gabungan)', 'yoon', { baseCharForStrokes: 'ひ' }),
];

export const HIRAGANA_LOOK_ALIKES: LookAlikePair[] = [
  {
    id: 'nu-me',
    title: 'ぬ (nu) vs め (me)',
    chars: ['ぬ', 'め'],
    explanation: 'Keduanya memiliki lengkungan silang yang sama, namun ぬ memiliki simpul kecil di ujung kanan bawah sedangkan め terbuka polos.',
  },
  {
    id: 're-wa-ne',
    title: 'れ (re) vs わ (wa) vs ね (ne)',
    chars: ['れ', 'わ', 'ね'],
    explanation: 'Ketiganya berawal dari tiang vertikal kiri. れ melengkung keluar ke atas, わ melengkung bulat ke dalam, dan ね memiliki simpul di ujung kanan bawah.',
  },
  {
    id: 'ha-ho',
    title: 'は (ha) vs ほ (ho)',
    chars: ['は', 'ほ'],
    explanation: 'は hanya mempunyai satu palang horizontal di sisi kanan; ほ memiliki dua palang horizontal dan tiang kanannya tidak menembus palang teratas.',
  },
  {
    id: 'ru-ro',
    title: 'る (ru) vs ろ (ro)',
    chars: ['る', 'ろ'],
    explanation: 'る memiliki lingkaran simpul tertutup di bagian bawah (seperti memegang permata), sedangkan ろ terbuka tanpa simpul.',
  },
];

export const HIRAGANA_SPECIAL_RULES = [
  {
    title: 'Sokuon (っ kecil) — Konsonan Rangkap',
    example: 'きって (kitte = perangko) vs きて (kite = datanglah)',
    description: 'Huruf っ kecil menggandakan konsonan huruf berikutnya, memberi jeda singkat setengah ketukan sebelum bunyi berikutnya.',
  },
  {
    title: 'Chouon — Vokal Panjang',
    example: 'おかあさん (okaasan), おにいさん (oniisan), せんせい (sensei)',
    description: 'Bunyi vokal dipanjangkan dua ketukan. Umumnya baris-e dipanjangkan dengan い (mis. せんせい) dan baris-o dengan う (mis. おはよう).',
  },
];
