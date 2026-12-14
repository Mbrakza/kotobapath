import { ChapterData } from '../../types/curriculum';
import { N5_BAB_01_06 } from './n5/bab-01-06';
import { N5_BAB_07_12 } from './n5/bab-07-12';
import { N5_BAB_13_19 } from './n5/bab-13-19';
import { N5_BAB_20_25 } from './n5/bab-20-25';
import { N4_BAB_26_32 } from './n4/bab-26-32';
import { N4_BAB_33_41 } from './n4/bab-33-41';
import { N4_BAB_42_50 } from './n4/bab-42-50';

export const N5_CHAPTERS: ChapterData[] = [
  ...N5_BAB_01_06,
  ...N5_BAB_07_12,
  ...N5_BAB_13_19,
  ...N5_BAB_20_25,
];

export const N4_CHAPTERS: ChapterData[] = [
  ...N4_BAB_26_32,
  ...N4_BAB_33_41,
  ...N4_BAB_42_50,
];

export const ALL_CHAPTERS: ChapterData[] = [
  ...N5_CHAPTERS,
  ...N4_CHAPTERS,
];

export function getChapterBySlug(slug: string): ChapterData | undefined {
  return ALL_CHAPTERS.find((c) => c.slug === slug);
}
