import type { UiLocale } from '../types/valentime';

export interface FixedCabinetFile {
  id: string;
  cabinetId: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  name: string;
  type: string;
  size: number;
  /** Path under /public, e.g. '/assets/aistudio/B2CNS_5fa1689b.pdf' */
  url: string;
}

/**
 * Optional fixed custom titles for each cabinet (1–7) shown to every visitor.
 * Leave empty to fall back to the default poetic Vietnamese/English names.
 */
export const FIXED_CABINET_TITLES: Partial<
  Record<1 | 2 | 3 | 4 | 5 | 6 | 7, Partial<Record<UiLocale, string>> | string>
> = {
  2: {
    vi: 'Bài 2 · B2CNS',
    en: 'Task 2 · B2CNS',
  },
};

/**
 * Static files bundled into the site (under public/assets/) so all
 * GitHub Pages visitors see the exact same files inside each cabinet.
 */
export const FIXED_CABINET_FILES: FixedCabinetFile[] = [
  {
    id: 'fixed-b2cns-pdf',
    cabinetId: 2,
    name: 'B2CNS - Đánh giá nguồn thông tin.pdf',
    type: 'application/pdf',
    size: 613371,
    url: '/assets/aistudio/B2CNS_5fa1689b.pdf',
  },
];
