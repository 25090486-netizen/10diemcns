import type { UiLocale } from '../types/valentime';

export interface FixedCabinetFile {
  id: string;
  cabinetId: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  name: string;
  type: string;
  size: number;
  /** Path under /public, e.g. '/assets/aistudio/B1CNS_e66f4868.pdf' */
  url: string;
}

/**
 * Fixed titles for all 7 cabinets shown to every visitor.
 */
export const FIXED_CABINET_TITLES: Partial<
  Record<1 | 2 | 3 | 4 | 5 | 6 | 7, Partial<Record<UiLocale, string>> | string>
> = {
  1: { vi: 'Bài 1 · Quản lý tệp', en: 'Task 1 · File Mgmt' },
  2: { vi: 'Bài 2 · Đánh giá nguồn', en: 'Task 2 · Sources' },
  3: { vi: 'Bài 3 · Tổng hợp AI', en: 'Task 3 · AI Review' },
  4: { vi: 'Bài 4 · Hợp tác nhóm', en: 'Task 4 · Teamwork' },
  5: { vi: 'Bài 5 · Money Smart', en: 'Task 5 · Money Smart' },
  6: { vi: 'Bài 6 · AI trách nhiệm', en: 'Task 6 · Ethics' },
  7: { vi: 'Bài 7 · Phân tích tin', en: 'Task 7 · Discourse' },
};

/**
 * All 7 course assignment PDFs permanently bundled under public/assets/aistudio/
 * so every GitHub Pages visitor can preview and download them.
 */
export const FIXED_CABINET_FILES: FixedCabinetFile[] = [
  {
    id: 'fixed-b1cns-pdf',
    cabinetId: 1,
    name: 'B1CNS - Quản lý tệp và thư mục trên Windows.pdf',
    type: 'application/pdf',
    size: 1226865,
    url: '/assets/aistudio/B1CNS_e66f4868.pdf',
  },
  {
    id: 'fixed-b2cns-pdf',
    cabinetId: 2,
    name: 'B2CNS - Đánh giá nguồn thông tin.pdf',
    type: 'application/pdf',
    size: 613371,
    url: '/assets/aistudio/B2CNS_5fa1689b.pdf',
  },
  {
    id: 'fixed-b3cns-pdf',
    cabinetId: 3,
    name: 'B3CNS - AI hỗ trợ tổng hợp tài liệu nghiên cứu.pdf',
    type: 'application/pdf',
    size: 1112039,
    url: '/assets/aistudio/B3CNS_dfabcd22.pdf',
  },
  {
    id: 'fixed-b4cns-pdf',
    cabinetId: 4,
    name: 'B4CNS - Công cụ hợp tác trực tuyến nhóm.pdf',
    type: 'application/pdf',
    size: 482574,
    url: '/assets/aistudio/B4CNS_c7c358bf.pdf',
  },
  {
    id: 'fixed-b5cns-pdf',
    cabinetId: 5,
    name: 'B5CNS - Dự án sáng tạo nội dung số MONEY SMART.pdf',
    type: 'application/pdf',
    size: 482072,
    url: '/assets/aistudio/B5CNS_c7ba7b64.pdf',
  },
  {
    id: 'fixed-b6cns-pdf',
    cabinetId: 6,
    name: 'B6CNS - Sử dụng AI có trách nhiệm trong học thuật.pdf',
    type: 'application/pdf',
    size: 527496,
    url: '/assets/aistudio/B6CNS_8b516bb1.pdf',
  },
  {
    id: 'fixed-b7cns-pdf',
    cabinetId: 7,
    name: 'B7CNS - Phân tích diễn ngôn và tình cảm trong tin tức.pdf',
    type: 'application/pdf',
    size: 236120,
    url: '/assets/aistudio/B7CNS_f061c326.pdf',
  },
];
