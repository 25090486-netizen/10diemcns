import type { UiLocale } from '../types/valentime';

export interface FixedCabinetFile {
  id: string;
  cabinetId: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  name: string;
  type: string;
  size: number;
  /** Path under /public, e.g. '/assets/cabinets/01/bai-tap-1.pdf' */
  url: string;
}

/**
 * Optional fixed custom titles for each cabinet (1–7) shown to every visitor.
 * Leave empty to fall back to the default poetic Vietnamese/English names.
 */
export const FIXED_CABINET_TITLES: Partial<
  Record<1 | 2 | 3 | 4 | 5 | 6 | 7, Partial<Record<UiLocale, string>> | string>
> = {};

/**
 * Static files bundled into the site (under public/assets/cabinets/) so all
 * GitHub Pages visitors see the exact same files inside each cabinet.
 */
export const FIXED_CABINET_FILES: FixedCabinetFile[] = [];
