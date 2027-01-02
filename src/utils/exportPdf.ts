import { jsPDF } from 'jspdf';
import memoryRosesUrl from '../assets/images/memory_blush_roses_1797811491838.jpg';
import memoryCafeUrl from '../assets/images/memory_candlelight_cafe_1797811491791.jpg';
import memoryWindowUrl from '../assets/images/memory_rainy_window_1797811492327.jpg';
import memoryLetterUrl from '../assets/images/memory_wax_letter_1797811493537.jpg';
import {
  FIXED_CABINET_FILES,
  FIXED_CABINET_TITLES,
} from '../data/cabinetFiles';
import {
  REFLECTION_LETTER,
  SEVEN_LESSONS,
  SUMMARY_PILLARS,
} from '../data/lessons';
import {
  CHARM_LABELS_VI,
  CHARM_OPTIONS,
  COLOR_LABELS_VI,
  COLOR_OPTIONS,
  FRAME_LABELS_VI,
  FRAME_OPTIONS,
  MATERIAL_LABELS_VI,
  MATERIAL_OPTIONS,
  getStoryChapters,
  type HeartConfig,
  type UiLocale,
} from '../types/valentime';
import { assetUrl } from './assetUrl';
import {
  formatFileSize,
  loadAllCabinetFiles,
  loadCabinetMeta,
} from './exerciseStorage';
import {
  loadFilmMemories,
  type FilmFilterId,
  type StoredFilmMemory,
} from './filmStorage';

// A4 at 150 DPI
const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN = 74;
const CW = PAGE_W - MARGIN * 2; // 1092
const HEADER_RULE_Y = 104;
const FOOTER_RULE_Y = 1656;

// Editorial & Academic Color System (Signature cover + airy ivory interior)
const PALETTE = {
  ivory: '#FAF6F0',
  ivoryCard: '#FFFFFF',
  ivoryTint: '#F4EDE3',
  parchmentA: '#F8EFE0',
  parchmentB: '#EEDDC2',
  burgundy: '#5C142B',
  burgundyDeep: '#310917',
  burgundySoft: '#F3E8EC',
  gold: '#B8842E',
  goldBright: '#E5B962',
  goldLight: '#F6DFAC',
  ink: '#211918',
  inkMuted: '#5D4E47',
  inkFaint: '#8B7B72',
  border: '#DDD0BF',
  borderGold: 'rgba(184, 132, 46, 0.36)',
  coverTop: '#240712',
  coverMid: '#16040B',
  coverBot: '#0C0206',
  filmDark: '#17100D',
  filmBorder: '#3C2B22',
} as const;

const POSES_KEY = 'valentime_intro_poses_v2';
const CONTACT_KEY = 'valentime_contact_info_v1';
const CABINET_NOTES_KEY = 'valentime_cabinet_notes_v1';
const REVIEWS_KEY = 'valentime_reviews_v1';
const FILM_COMMENTS_KEY = 'valentime_film_comments_v1';

const STUDENT_PROFILE = {
  fullName: 'Nguyễn Thị Phương Anh',
  studentId: '25090486',
  className: '25TH2',
  major: 'Quản trị thương hiệu',
  school: 'Khoa học Liên ngành và Nghệ thuật - ĐHQGHN',
  universityShort: 'ĐẠI HỌC QUỐC GIA HÀ NỘI',
  schoolUpper: 'TRƯỜNG KHOA HỌC LIÊN NGÀNH VÀ NGHỆ THUẬT',
  courseCode: 'VNU1001',
  courseNameVi: 'Nhập môn Công nghệ số và Trí tuệ nhân tạo',
  courseNameEn: 'Digital Technology & Artificial Intelligence',
  email: '25090486@vnu.edu.vn',
} as const;

interface PoseRow {
  id: string;
  image: string;
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
}

interface ContactData {
  fullName: string;
  studentId: string;
  email: string;
  phone: string;
  social: string;
  note: string;
}

interface CabinetNoteRow {
  id: string;
  author: string;
  contact?: string;
  rating: number;
  text: string;
  createdAt: string;
}

interface ReviewRow {
  id: string;
  author: string;
  contact?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface FilmCommentRow {
  id: string;
  author: string;
  contact?: string;
  rating: number;
  text: string;
  createdAt: string;
}

const DEFAULT_POSES: PoseRow[] = [
  {
    id: 'pose-1',
    image: '/assets/aistudio/intro_pose_1.png',
    titleVi: 'Chân dung',
    titleEn: 'Portrait',
    contentVi:
      'Một phiên bản dịu dàng nhưng kiêu hãnh của chính mình — luôn biết giữ nét riêng giữa ánh đèn rực rỡ.',
    contentEn:
      'A gentle yet poised version of myself — always keeping an unmistakable spark beneath the glow.',
  },
  {
    id: 'pose-2',
    image: '/assets/aistudio/intro_pose_5.png',
    titleVi: 'Mục tiêu',
    titleEn: 'Goals',
    contentVi:
      'Không ngừng học hỏi, hoàn thiện tư duy sáng tạo và xây dựng dấu ấn cá nhân thật chỉn chu qua từng dự án.',
    contentEn:
      'Continuously learning, sharpening creative thinking, and building a refined personal signature across every project.',
  },
  {
    id: 'pose-3',
    image: '/assets/aistudio/intro_pose_2.png',
    titleVi: 'Điểm mạnh',
    titleEn: 'Strengths',
    contentVi:
      'Tinh tế trong cảm nhận thẩm mỹ, kiên nhẫn với chi tiết nhỏ và luôn giữ được sự bình tĩnh khi giải quyết vấn đề.',
    contentEn:
      'Keen eye for aesthetics, patience for subtle details, and calm focus when navigating challenges.',
  },
  {
    id: 'pose-4',
    image: '/assets/aistudio/intro_pose_3.png',
    titleVi: 'Điểm yếu',
    titleEn: 'Growth Areas',
    contentVi:
      'Đôi lúc hơi cầu toàn và suy nghĩ nhiều, nên đang tập ưu tiên tiến độ rõ ràng và tin tưởng trực giác hơn.',
    contentEn:
      'Occasionally overly perfectionist and reflective, so practicing clearer pacing and trusting intuition more.',
  },
  {
    id: 'pose-5',
    image: '/assets/aistudio/intro_pose_4.png',
    titleVi: 'Đam mê',
    titleEn: 'Passions',
    contentVi:
      'Yêu nghệ thuật thị giác, những giai điệu sâu lắng, hoa hồng phấn và những câu chuyện mang đậm cảm xúc.',
    contentEn:
      'Drawn to visual art, dreamy melodies, blush roses, and stories rich with emotion.',
  },
  {
    id: 'pose-6',
    image: '/assets/aistudio/intro_pose_7.png',
    titleVi: 'Nguyên tắc',
    titleEn: 'Values',
    contentVi:
      'Chân thành, tôn trọng cảm xúc của người đối diện và luôn đặt trọn tâm huyết vào những điều mình lựa chọn.',
    contentEn:
      'Sincerity, respect for others’ feelings, and full devotion to every promise I choose to make.',
  },
  {
    id: 'pose-7',
    image: '/assets/aistudio/intro_pose_8.png',
    titleVi: 'Phong cách',
    titleEn: 'Style',
    contentVi:
      'Mềm mại, cổ điển nhưng vẫn hiện đại — yêu vẻ đẹp tinh khôi, nhẹ nhàng như sương khói.',
    contentEn:
      'Soft, vintage yet modern — embracing effortless beauty as delicate as drifting mist.',
  },
  {
    id: 'pose-8',
    image: '/assets/aistudio/intro_pose_6.png',
    titleVi: 'Ước mơ',
    titleEn: 'Dreams',
    contentVi:
      'Tạo ra thật nhiều tác phẩm chạm tới cảm xúc và sống một hành trình rực rỡ, tự do đúng như bản chất mình.',
    contentEn:
      'Crafting work that genuinely moves people while living a luminous, authentic journey of my own.',
  },
];

const STATIC_FILM_IMAGE_MAP: Record<string, string> = {
  'film-1': memoryCafeUrl,
  'film-2': memoryRosesUrl,
  'film-3': memoryWindowUrl,
  'film-4': memoryLetterUrl,
};

const DEFAULT_FILM_MEMORIES: StoredFilmMemory[] = [
  {
    id: 'film-1',
    order: 1,
    titleVi: 'Chiều Hẹn Bên Nến',
    titleEn: 'Candlelit Dusk',
    dateStamp: '2024 · 02 · 14',
    noteVi: 'Hai tách trà còn ấm, ngọn nến khẽ rung giữa góc phố chiều.',
    noteEn: 'Two warm teacups and a single candle glowing at dusk.',
    filter: 'warm',
    defaultImage: memoryCafeUrl,
    imageBlob: null,
    updatedAt: 0,
  },
  {
    id: 'film-2',
    order: 2,
    titleVi: 'Nắng Sớm & Hồng Phấn',
    titleEn: 'Blush Roses in Sun',
    dateStamp: '2024 · 05 · 20',
    noteVi: 'Bó hồng phấn gói giấy cũ, dịu dàng như tia nắng đầu mùa.',
    noteEn: 'Blush roses in aged parchment bathed in late afternoon light.',
    filter: 'faded',
    defaultImage: memoryRosesUrl,
    imageBlob: null,
    updatedAt: 0,
  },
  {
    id: 'film-3',
    order: 3,
    titleVi: 'Góc Cửa Mưa Rơi',
    titleEn: 'Twilight Rain Window',
    dateStamp: '2024 · 10 · 18',
    noteVi: 'Đèn phố nhòe qua khung kính ướt, thời gian như chậm lại.',
    noteEn: 'Streetlamps softened by rain through an arched twilight window.',
    filter: 'mono',
    defaultImage: memoryWindowUrl,
    imageBlob: null,
    updatedAt: 0,
  },
  {
    id: 'film-4',
    order: 4,
    titleVi: 'Bức Thư Niêm Sáp',
    titleEn: 'Wax-Sealed Promise',
    dateStamp: '2025 · 01 · 01',
    noteVi: 'Cánh hoa ép khô cùng dấu sáp đỏ giữ trọn một lời thương.',
    noteEn: 'A pressed rose petal and crimson wax seal on dark velvet.',
    filter: 'warm',
    defaultImage: memoryLetterUrl,
    imageBlob: null,
    updatedAt: 0,
  },
];

const DEFAULT_CABINET_NAMES: Record<UiLocale, Record<number, string>> = {
  vi: {
    1: 'Quản lý tệp',
    2: 'Đánh giá nguồn',
    3: 'Tổng hợp AI',
    4: 'Hợp tác nhóm',
    5: 'Money Smart',
    6: 'AI trách nhiệm',
    7: 'Phân tích tin',
  },
  en: {
    1: 'File Management',
    2: 'Source Evaluation',
    3: 'AI Synthesis',
    4: 'Team Collaboration',
    5: 'Money Smart',
    6: 'Responsible AI',
    7: 'News Discourse',
  },
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function makePageCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function loadImage(src: string | null | undefined): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0,
  objectPositionY = 0.5,
  canvasFilter?: string,
) {
  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }
  if (canvasFilter) {
    ctx.filter = canvasFilter;
  }

  const imgRatio = img.width / Math.max(1, img.height);
  const boxRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) * objectPositionY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 12,
): string[] {
  const paragraphs = (text || '').split(/\n+/);
  const out: string[] = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const words = paragraphs[pIdx].trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let line = '';
    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const word = words[wIdx];
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
      } else {
        if (line) out.push(line);
        if (out.length >= maxLines) {
          out[maxLines - 1] = truncateEllipsis(ctx, `${out[maxLines - 1]}...`, maxWidth);
          return out;
        }
        line = word;
      }
    }
    if (line) {
      if (out.length >= maxLines) return out;
      out.push(line);
    }
  }

  return out;
}

function truncateEllipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text.replace(/\.{3}$/, '');
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1).trimEnd();
  }
  return `${trimmed}...`;
}

function drawParagraphs(
  ctx: CanvasRenderingContext2D,
  paragraphs: string[],
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  paraGap: number,
  maxBottomY?: number,
): number {
  let cursor = y;
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
      } else {
        if (maxBottomY && cursor + lineHeight > maxBottomY) {
          ctx.fillText(truncateEllipsis(ctx, `${line}...`, maxWidth), x, cursor);
          return cursor + lineHeight;
        }
        ctx.fillText(line, x, cursor);
        cursor += lineHeight;
        line = word;
      }
    }
    if (line) {
      if (maxBottomY && cursor + lineHeight > maxBottomY) {
        ctx.fillText(truncateEllipsis(ctx, `${line}...`, maxWidth), x, cursor);
        return cursor + lineHeight;
      }
      ctx.fillText(line, x, cursor);
      cursor += lineHeight;
    }
    cursor += paraGap;
  }
  return cursor - paraGap;
}

function drawEditorialChrome(
  ctx: CanvasRenderingContext2D,
  sectionLabel: string,
) {
  // Crisp warm ivory paper background
  ctx.fillStyle = PALETTE.ivory;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Top signature burgundy accent ribbon
  ctx.fillStyle = PALETTE.burgundy;
  ctx.fillRect(0, 0, PAGE_W, 12);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.fillRect(0, 12, PAGE_W, 3);

  // Subtle fine outer editorial border
  ctx.strokeStyle = 'rgba(184, 132, 46, 0.24)';
  ctx.lineWidth = 1;
  ctx.strokeRect(32, 34, PAGE_W - 64, PAGE_H - 66);

  // Running header
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.burgundy;
  ctx.font = '600 17px "Lora", Georgia, serif';
  ctx.fillText(`pa with AI  ·  ${STUDENT_PROFILE.courseCode}`, MARGIN, 82);

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.inkFaint;
  ctx.font = '500 15px "Lora", Georgia, serif';
  ctx.fillText(sectionLabel.toUpperCase(), PAGE_W - MARGIN, 82);

  ctx.strokeStyle = PALETTE.border;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(MARGIN, HEADER_RULE_Y);
  ctx.lineTo(PAGE_W - MARGIN, HEADER_RULE_Y);
  ctx.stroke();

  // Short gold highlight under left side of header rule
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(MARGIN, HEADER_RULE_Y);
  ctx.lineTo(MARGIN + 110, HEADER_RULE_Y);
  ctx.stroke();
}

function drawEditorialFooter(
  ctx: CanvasRenderingContext2D,
  pageIndex: number,
  totalPages: number,
  isVi: boolean,
) {
  ctx.strokeStyle = PALETTE.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN, FOOTER_RULE_Y);
  ctx.lineTo(PAGE_W - MARGIN, FOOTER_RULE_Y);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.inkFaint;
  ctx.font = '400 15px "Lora", Georgia, serif';
  ctx.fillText(
    `${STUDENT_PROFILE.fullName} (${STUDENT_PROFILE.studentId})  ·  ${STUDENT_PROFILE.className}  ·  ${STUDENT_PROFILE.school}`,
    MARGIN,
    FOOTER_RULE_Y + 34,
    CW - 180,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.burgundy;
  ctx.font = '600 15.5px "Lora", Georgia, serif';
  ctx.fillText(
    isVi
      ? `Trang ${String(pageIndex).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`
      : `Page ${String(pageIndex).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
    PAGE_W - MARGIN,
    FOOTER_RULE_Y + 34,
  );
}

function drawEditorialHeading(
  ctx: CanvasRenderingContext2D,
  eyebrow: string,
  title: string,
  subtitle: string,
  y = 148,
): number {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '600 15px "Lora", Georgia, serif';
  ctx.fillText(eyebrow.toUpperCase(), MARGIN, y);

  ctx.fillStyle = PALETTE.burgundyDeep;
  ctx.font = '700 42px "Lora", Georgia, serif';
  ctx.fillText(title, MARGIN, y + 50, CW);

  ctx.fillStyle = PALETTE.inkMuted;
  ctx.font = 'italic 18.5px "Lora", Georgia, serif';
  const lines = wrapLines(ctx, subtitle, CW, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, MARGIN, y + 84 + i * 26);
  });

  const endY = y + 98 + lines.length * 26;
  ctx.strokeStyle = 'rgba(184, 132, 46, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN, endY);
  ctx.lineTo(MARGIN + 150, endY);
  ctx.stroke();

  return endY + 24;
}

function drawCardShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string = PALETTE.border,
  strokeWidth = 1.2,
) {
  ctx.save();
  ctx.shadowColor = 'rgba(49, 9, 23, 0.06)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();

  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = strokeWidth;
  ctx.stroke();
}

function filmFilterCss(filter: FilmFilterId): string {
  switch (filter) {
    case 'warm':
      return 'sepia(0.40) contrast(1.08) brightness(0.94) saturate(0.80)';
    case 'faded':
      return 'sepia(0.24) contrast(0.92) brightness(1.05) saturate(0.72)';
    case 'mono':
      return 'grayscale(1) contrast(1.16) brightness(0.94)';
    default:
      return 'contrast(1.03) brightness(0.98)';
  }
}

export async function exportWebsitePdf(
  locale: UiLocale,
  config: HeartConfig,
  heartSnapshotDataUrl?: string | null,
): Promise<boolean> {
  const isVi = locale === 'vi';
  const objectUrlsToRevoke: string[] = [];

  try {
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await document.fonts.ready;
    }

    const hero = getStoryChapters(locale)[0];

    // Load saved state cleanly with reliable defaults
    const savedPosesRaw = readJson<PoseRow[]>(POSES_KEY, DEFAULT_POSES);
    const poses =
      Array.isArray(savedPosesRaw) && savedPosesRaw.length > 0
        ? savedPosesRaw
        : DEFAULT_POSES;

    const storedFilm = await loadFilmMemories();
    const filmMemories =
      storedFilm.length > 0 ? storedFilm : DEFAULT_FILM_MEMORIES;
    const filmCommentsMap = readJson<Record<string, FilmCommentRow[]>>(
      FILM_COMMENTS_KEY,
      {},
    );

    const [cabinetFiles, cabinetMeta] = await Promise.all([
      loadAllCabinetFiles(),
      loadCabinetMeta(),
    ]);
    const cabinetNotes = readJson<Record<string, CabinetNoteRow[]>>(
      CABINET_NOTES_KEY,
      {},
    );

    const savedContact = readJson<Partial<ContactData>>(CONTACT_KEY, {});
    const contact: ContactData = {
      fullName: savedContact.fullName?.trim() || STUDENT_PROFILE.fullName,
      studentId:
        savedContact.studentId?.trim() ||
        `${STUDENT_PROFILE.studentId} · ${STUDENT_PROFILE.className}`,
      email: savedContact.email?.trim() || STUDENT_PROFILE.email,
      phone: savedContact.phone?.trim() || '',
      social: savedContact.social?.trim() || '',
      note: savedContact.note?.trim() || '',
    };

    const reviews = readJson<ReviewRow[]>(REVIEWS_KEY, []);

    // Preload images (with guaranteed static URLs for default 35mm frames)
    const heartImg = await loadImage(heartSnapshotDataUrl ?? null);
    const poseImgs = await Promise.all(
      poses.map((p) => loadImage(assetUrl(p.image))),
    );
    const filmImgs = await Promise.all(
      filmMemories.map(async (m) => {
        if (m.imageBlob) {
          const url = URL.createObjectURL(m.imageBlob);
          objectUrlsToRevoke.push(url);
          return loadImage(url);
        }
        const staticFallback = STATIC_FILM_IMAGE_MAP[m.id];
        if (staticFallback) return loadImage(staticFallback);
        if (m.defaultImage && !m.defaultImage.startsWith('/src/')) {
          return loadImage(assetUrl(m.defaultImage));
        }
        return loadImage(memoryCafeUrl);
      }),
    );

    const totalFilmComments = Object.values(filmCommentsMap).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0,
    );
    const totalCabinetNotes = Object.values(cabinetNotes).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0,
    );

    const exportDateStr = new Date().toLocaleDateString(
      isVi ? 'vi-VN' : 'en-US',
      { year: 'numeric', month: 'long', day: 'numeric' },
    );

    const pages: HTMLCanvasElement[] = [];

    // =========================================================================
    // PAGE 01: SIGNATURE LUXURY COVER (Deep Velvet Burgundy + Gold Dossier)
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      const bg = ctx.createRadialGradient(
        PAGE_W * 0.5,
        PAGE_H * 0.36,
        60,
        PAGE_W * 0.5,
        PAGE_H * 0.5,
        PAGE_H * 0.72,
      );
      bg.addColorStop(0, '#380C1C');
      bg.addColorStop(0.5, PALETTE.coverMid);
      bg.addColorStop(1, PALETTE.coverBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, PAGE_W, PAGE_H);

      // Refined double gold border frame with corner ornaments
      ctx.strokeStyle = 'rgba(229, 185, 98, 0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 36, PAGE_W - 72, PAGE_H - 72);
      ctx.strokeStyle = 'rgba(229, 185, 98, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(50, 50, PAGE_W - 100, PAGE_H - 100);

      const corners: [number, number, number, number][] = [
        [36, 36, 1, 1],
        [PAGE_W - 36, 36, -1, 1],
        [36, PAGE_H - 36, 1, -1],
        [PAGE_W - 36, PAGE_H - 36, -1, -1],
      ];
      ctx.strokeStyle = PALETTE.goldBright;
      ctx.lineWidth = 3;
      corners.forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx + dx * 28, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + dy * 28);
        ctx.stroke();
      });

      // Institutional Header
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.goldLight;
      ctx.font = '600 18px "Lora", Georgia, serif';
      ctx.fillText(STUDENT_PROFILE.universityShort, PAGE_W / 2, 128);
      ctx.fillStyle = 'rgba(246, 223, 172, 0.85)';
      ctx.font = '500 16px "Lora", Georgia, serif';
      ctx.fillText(STUDENT_PROFILE.schoolUpper, PAGE_W / 2, 158);

      // Short decorative diamond rule
      ctx.strokeStyle = 'rgba(229, 185, 98, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(PAGE_W / 2 - 120, 188);
      ctx.lineTo(PAGE_W / 2 + 120, 188);
      ctx.stroke();
      ctx.fillStyle = PALETTE.goldBright;
      ctx.beginPath();
      ctx.moveTo(PAGE_W / 2, 181);
      ctx.lineTo(PAGE_W / 2 + 7, 188);
      ctx.lineTo(PAGE_W / 2, 195);
      ctx.lineTo(PAGE_W / 2 - 7, 188);
      ctx.closePath();
      ctx.fill();

      // Dossier Label + Signature Title
      ctx.fillStyle = PALETTE.goldBright;
      ctx.font = '600 18px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'HỒ SƠ NĂNG LỰC & KỶ VẬT SỐ CÁ NHÂN'
          : 'DIGITAL PORTFOLIO & 3D KEEPSAKE DOSSIER',
        PAGE_W / 2,
        244,
      );

      ctx.fillStyle = '#FFF8EE';
      ctx.font = '600 124px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText('pa with AI', PAGE_W / 2, 372);

      ctx.fillStyle = '#E8D9C9';
      ctx.font = 'italic 23px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? `Học phần: ${STUDENT_PROFILE.courseNameVi} (${STUDENT_PROFILE.courseCode})`
          : `Course: ${STUDENT_PROFILE.courseNameEn} (${STUDENT_PROFILE.courseCode})`,
        PAGE_W / 2,
        426,
      );

      // Soft glowing halo & framed live 3D Heart Snapshot
      const frameW = 796;
      const frameH = 486;
      const frameX = (PAGE_W - frameW) / 2;
      const frameY = 486;

      const glow = ctx.createRadialGradient(
        PAGE_W / 2,
        frameY + frameH / 2,
        40,
        PAGE_W / 2,
        frameY + frameH / 2,
        420,
      );
      glow.addColorStop(0, 'rgba(208, 48, 86, 0.34)');
      glow.addColorStop(0.55, 'rgba(229, 185, 98, 0.14)');
      glow.addColorStop(1, 'rgba(18, 4, 9, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, frameY - 70, PAGE_W, frameH + 140);

      // Outer mat border
      roundRectPath(ctx, frameX - 10, frameY - 10, frameW + 20, frameH + 20, 18);
      ctx.fillStyle = 'rgba(24, 6, 13, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 185, 98, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      roundRectPath(ctx, frameX, frameY, frameW, frameH, 12);
      ctx.fillStyle = '#14040A';
      ctx.fill();
      if (heartImg) {
        drawCoverImage(
          ctx,
          heartImg,
          frameX,
          frameY,
          frameW,
          frameH,
          12,
          0.46,
        );
      } else {
        ctx.fillStyle = PALETTE.goldBright;
        ctx.font = '600 92px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText('♥', PAGE_W / 2, frameY + frameH / 2 + 28);
      }

      // Quote / intro caption beneath heart snapshot
      ctx.fillStyle = '#DFCFC1';
      ctx.font = 'italic 21px "Lora", Georgia, serif';
      const coverQuote = wrapLines(ctx, `“${hero.body}”`, 820, 2);
      coverQuote.forEach((line, i) => {
        ctx.fillText(line, PAGE_W / 2, frameY + frameH + 62 + i * 32);
      });

      // Refined Student Identity Dossier Plate
      const plateW = 860;
      const plateH = 310;
      const plateX = (PAGE_W - plateW) / 2;
      const plateY = 1140;

      roundRectPath(ctx, plateX, plateY, plateW, plateH, 16);
      ctx.fillStyle = 'rgba(30, 8, 17, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 185, 98, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.goldBright;
      ctx.font = '600 15px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'THÔNG TIN NGƯỜI THỰC HIỆN' : 'STUDENT INFORMATION',
        PAGE_W / 2,
        plateY + 42,
      );

      ctx.strokeStyle = 'rgba(229, 185, 98, 0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(plateX + 52, plateY + 60);
      ctx.lineTo(plateX + plateW - 52, plateY + 60);
      ctx.stroke();

      const coverRows: [string, string][] = isVi
        ? [
            ['Họ và tên', STUDENT_PROFILE.fullName],
            ['Mã sinh viên / Lớp', `${STUDENT_PROFILE.studentId}   ·   Lớp ${STUDENT_PROFILE.className}`],
            ['Ngành học', STUDENT_PROFILE.major],
            ['Trường', STUDENT_PROFILE.school],
            ['Email liên hệ', STUDENT_PROFILE.email],
          ]
        : [
            ['Full Name', STUDENT_PROFILE.fullName],
            ['Student ID / Class', `${STUDENT_PROFILE.studentId}   ·   Class ${STUDENT_PROFILE.className}`],
            ['Major', STUDENT_PROFILE.major],
            ['School', STUDENT_PROFILE.school],
            ['Email', STUDENT_PROFILE.email],
          ];

      coverRows.forEach(([k, v], i) => {
        const ry = plateY + 104 + i * 44;
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(230, 200, 150, 0.82)';
        ctx.font = '500 18px "Lora", Georgia, serif';
        ctx.fillText(k, plateX + 60, ry);

        ctx.textAlign = 'right';
        ctx.fillStyle = i === 0 ? '#FFF8EE' : '#F0E5DA';
        ctx.font = i === 0 ? '700 22px "Lora", Georgia, serif' : '500 19px "Lora", Georgia, serif';
        ctx.fillText(v, plateX + plateW - 60, ry, plateW - 310);

        if (i < coverRows.length - 1) {
          ctx.strokeStyle = 'rgba(229, 185, 98, 0.12)';
          ctx.beginPath();
          ctx.moveTo(plateX + 60, ry + 15);
          ctx.lineTo(plateX + plateW - 60, ry + 15);
          ctx.stroke();
        }
      });

      // Bottom Edition Stamp
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(230, 200, 150, 0.78)';
      ctx.font = '500 17px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? `HÀ NỘI · XUẤT BẢN NGÀY ${exportDateStr.toUpperCase()}`
          : `HANOI · PDF EDITION · ${exportDateStr.toUpperCase()}`,
        PAGE_W / 2,
        1598,
      );

      ctx.fillStyle = 'rgba(229, 185, 98, 0.55)';
      ctx.font = '400 14px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'Phiên bản trình bày chuẩn A4 · 08 trang' : 'Structured A4 Portfolio · 08 Pages',
        PAGE_W / 2,
        1632,
      );

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 02: EXECUTIVE OVERVIEW, METRICS, TABLE OF CONTENTS & LEARNING MAP
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Tổng quan & Mục lục' : 'Overview & Contents',
      );
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Cấu trúc hồ sơ' : 'Portfolio Structure',
        isVi ? 'Tổng Quan & Mục Lục' : 'Executive Overview & Contents',
        isVi
          ? 'Bố cục khoa học gồm 6 chương giúp Thầy / Cô theo dõi trọn vẹn hồ sơ cá nhân, 7 bài tập và kết quả tự đánh giá.'
          : 'A structured 6-chapter layout guiding readers through personal profile, seven assignments, and reflections.',
      );

      // 4 KPI Summary Cards
      const kpiGap = 20;
      const kpiW = (CW - kpiGap * 3) / 4;
      const kpiH = 140;
      const kpis: { num: string; label: string; sub: string }[] = isVi
        ? [
            { num: '07', label: 'Bài tập thực hành', sub: 'B1CNS – B7CNS (PDF)' },
            { num: String(poses.length).padStart(2, '0'), label: 'Khía cạnh cá nhân', sub: 'Chân dung & Tự sự' },
            {
              num: String(filmMemories.length).padStart(2, '0'),
              label: 'Khung phim 35mm',
              sub: `${totalFilmComments} bình luận ảnh`,
            },
            {
              num: '03',
              label: 'Trụ cột bài học',
              sub: `${totalCabinetNotes + reviews.length} góp ý đã lưu`,
            },
          ]
        : [
            { num: '07', label: 'Assignments', sub: 'B1CNS – B7CNS PDFs' },
            { num: String(poses.length).padStart(2, '0'), label: 'Profile Facets', sub: 'Portraits & Notes' },
            {
              num: String(filmMemories.length).padStart(2, '0'),
              label: '35mm Film Frames',
              sub: `${totalFilmComments} photo comments`,
            },
            {
              num: '03',
              label: 'Core Pillars',
              sub: `${totalCabinetNotes + reviews.length} saved notes`,
            },
          ];

      kpis.forEach((k, i) => {
        const kx = MARGIN + i * (kpiW + kpiGap);
        drawCardShadow(ctx, kx, cursorY, kpiW, kpiH, 12, PALETTE.ivoryCard, PALETTE.border);
        // Thin burgundy top accent
        ctx.fillStyle = i % 2 === 0 ? PALETTE.burgundy : PALETTE.gold;
        roundRectPath(ctx, kx, cursorY, kpiW, 5, 3);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.burgundy;
        ctx.font = '700 44px "Lora", Georgia, serif';
        ctx.fillText(k.num, kx + kpiW / 2, cursorY + 62);

        ctx.fillStyle = PALETTE.ink;
        ctx.font = '600 16px "Lora", Georgia, serif';
        ctx.fillText(k.label, kx + kpiW / 2, cursorY + 95);

        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = '400 13.5px "Lora", Georgia, serif';
        ctx.fillText(k.sub, kx + kpiW / 2, cursorY + 119);
      });

      cursorY += kpiH + 40;

      // Exact Table of Contents with Dot Leaders & Page Numbers
      const tocBoxH = 540;
      drawCardShadow(ctx, MARGIN, cursorY, CW, tocBoxH, 14, PALETTE.ivoryCard, PALETTE.border);

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 20px "Lora", Georgia, serif';
      ctx.fillText(isVi ? 'MỤC LỤC HỒ SƠ' : 'TABLE OF CONTENTS', MARGIN + 36, cursorY + 48);

      ctx.textAlign = 'right';
      ctx.fillStyle = PALETTE.inkFaint;
      ctx.font = '600 14px "Lora", Georgia, serif';
      ctx.fillText(isVi ? 'TRANG' : 'PAGE', MARGIN + CW - 36, cursorY + 48);

      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(MARGIN + 36, cursorY + 64);
      ctx.lineTo(MARGIN + CW - 36, cursorY + 64);
      ctx.stroke();

      const tocEntries: [string, string, string, string][] = isVi
        ? [
            ['CHƯƠNG 01', 'Hồ Sơ Cá Nhân & Chân Dung', 'Thông tin sinh viên cùng 8 khía cạnh tự sự', '03'],
            ['CHƯƠNG 02', 'Kho Lưu Trữ 7 Bài Tập (B1–B7)', 'Bảng danh mục tệp PDF thực tế, tóm tắt và nhận xét từng ngăn', '04'],
            ['CHƯƠNG 03', 'Tâm Thư & Bài Học Rút Ra', 'Tâm thư học phần và bảng đối chiếu kinh nghiệm sau 7 bài', '05'],
            ['CHƯƠNG 04', 'Tổng Kết Năng Lực & Kết Luận', 'Ba trụ cột cốt lõi và bản đồ bao phủ năng lực số', '06'],
            ['CHƯƠNG 05', 'Trải Nghiệm · Cuộn Phim 35mm', 'Bốn khung ảnh hoài niệm kèm bình luận kỷ niệm', '07'],
            ['CHƯƠNG 06', 'Bức Thư, Liên Hệ & Kỷ Vật 3D', 'Lời gửi Thầy / Cô, thông tin liên hệ và tổng hợp đánh giá', '08'],
          ]
        : [
            ['CHAPTER 01', 'Profile & Personal Portraits', 'Student info and 8 personal portrait narratives', '03'],
            ['CHAPTER 02', 'Seven Assignments Archive', 'Catalog of bundled B1–B7 PDFs, summaries, and feedback', '04'],
            ['CHAPTER 03', 'Reflection Letter & Lessons', 'Full reflection letter and 7-task lessons matrix', '05'],
            ['CHAPTER 04', 'Competency Synthesis', 'Three core pillars and digital competency coverage map', '06'],
            ['CHAPTER 05', 'Experience · 35mm Film Reel', 'Nostalgic memory frames and visitor photo comments', '07'],
            ['CHAPTER 06', 'Letter, Contact & 3D Heart', 'Note to instructor, contact sheet, specs, and reviews', '08'],
          ];

      tocEntries.forEach(([ch, title, desc, pageNum], i) => {
        const ry = cursorY + 116 + i * 70;
        const leftX = MARGIN + 36;
        const rightX = MARGIN + CW - 36;

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.gold;
        ctx.font = '600 13.5px ui-monospace, monospace';
        ctx.fillText(ch, leftX, ry - 4);

        ctx.fillStyle = PALETTE.ink;
        ctx.font = '700 20px "Lora", Georgia, serif';
        ctx.fillText(title, leftX + 128, ry - 4);

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '400 15px "Lora", Georgia, serif';
        ctx.fillText(desc, leftX + 128, ry + 20, CW - 290);

        // Dotted leader from title end to page number
        const titleEnd = leftX + 128 + ctx.measureText(title).width;
        ctx.textAlign = 'right';
        ctx.fillStyle = PALETTE.burgundy;
        ctx.font = '700 22px ui-monospace, monospace';
        ctx.fillText(pageNum, rightX, ry - 2);

        const dotStart = Math.max(titleEnd + 18, leftX + 490);
        const dotEnd = rightX - 46;
        if (dotEnd > dotStart + 10) {
          ctx.save();
          ctx.strokeStyle = 'rgba(139, 123, 114, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([2, 6]);
          ctx.beginPath();
          ctx.moveTo(dotStart, ry - 8);
          ctx.lineTo(dotEnd, ry - 8);
          ctx.stroke();
          ctx.restore();
        }

        if (i < tocEntries.length - 1) {
          ctx.strokeStyle = PALETTE.ivoryTint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(leftX, ry + 36);
          ctx.lineTo(rightX, ry + 36);
          ctx.stroke();
        }
      });

      cursorY += tocBoxH + 38;

      // Visual 4-Stage Course Architecture Diagram (Logical & Scientific)
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 19px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'LỘ TRÌNH PHÁT TRIỂN NĂNG LỰC QUA 7 BÀI TẬP'
          : 'FOUR-STAGE LEARNING ARCHITECTURE (B1–B7)',
        MARGIN,
        cursorY,
      );
      cursorY += 22;

      const stageGap = 24;
      const stageW = (CW - stageGap * 3) / 4;
      const stageH = 216;
      const stages: [string, string, string, string][] = isVi
        ? [
            ['GIAI ĐOẠN 01', 'Nền tảng số', 'B1CNS · B4CNS', 'Quản lý tệp có hệ thống & hợp tác trực tuyến trên Trello, Docs, Drive, Teams.'],
            ['GIAI ĐOẠN 02', 'Nghiên cứu & Kiểm chứng', 'B2CNS · B3CNS', 'Thẩm định 12 nguồn học thuật, kiểm tra DOI & tổng hợp tài liệu có hỗ trợ AI.'],
            ['GIAI ĐOẠN 03', 'Sáng tạo nội dung', 'B5CNS', 'Kết hợp ChatGPT, ImageGen & Canva AI tạo infographic Money Smart (50-30-20).'],
            ['GIAI ĐOẠN 04', 'Đạo đức & Phản biện', 'B6CNS · B7CNS', 'Tuân thủ chuẩn VNU-LIC, ULIS, UNESCO & phân tích khung diễn ngôn báo chí.'],
          ]
        : [
            ['STAGE 01', 'Digital Foundation', 'B1CNS · B4CNS', 'Structured file workflows and online teamwork across Trello, Docs, Drive, and Teams.'],
            ['STAGE 02', 'Research & Verify', 'B2CNS · B3CNS', 'Scoring 12 academic sources, verifying DOIs, and AI-assisted synthesis.'],
            ['STAGE 03', 'Creative Design', 'B5CNS', 'Combining ChatGPT, ImageGen, and Canva AI for the Money Smart infographic.'],
            ['STAGE 04', 'Ethics & Critique', 'B6CNS · B7CNS', 'Applying VNU-LIC, ULIS & UNESCO principles and news discourse framing.'],
          ];

      stages.forEach(([tag, title, codes, body], i) => {
        const sx = MARGIN + i * (stageW + stageGap);
        drawCardShadow(ctx, sx, cursorY, stageW, stageH, 12, PALETTE.ivoryTint, 'rgba(92,20,43,0.18)');

        // Arrow connector between stages
        if (i < stages.length - 1) {
          const ax1 = sx + stageW + 3;
          const ax2 = sx + stageW + stageGap - 3;
          const ay = cursorY + stageH / 2;
          ctx.strokeStyle = PALETTE.gold;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ax1, ay);
          ctx.lineTo(ax2, ay);
          ctx.stroke();
          ctx.fillStyle = PALETTE.gold;
          ctx.beginPath();
          ctx.moveTo(ax2, ay);
          ctx.lineTo(ax2 - 8, ay - 5);
          ctx.lineTo(ax2 - 8, ay + 5);
          ctx.closePath();
          ctx.fill();
        }

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.gold;
        ctx.font = '600 12.5px ui-monospace, monospace';
        ctx.fillText(tag, sx + 18, cursorY + 32);

        ctx.fillStyle = PALETTE.burgundyDeep;
        ctx.font = '700 18.5px "Lora", Georgia, serif';
        ctx.fillText(title, sx + 18, cursorY + 62, stageW - 36);

        // Code pill
        roundRectPath(ctx, sx + 18, cursorY + 76, 128, 26, 5);
        ctx.fillStyle = PALETTE.burgundy;
        ctx.fill();
        ctx.fillStyle = '#FFF8EE';
        ctx.font = '600 12.5px ui-monospace, monospace';
        ctx.fillText(codes, sx + 28, cursorY + 94);

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '400 14px "Lora", Georgia, serif';
        const sLines = wrapLines(ctx, body, stageW - 36, 5);
        sLines.forEach((l, li) => {
          ctx.fillText(l, sx + 18, cursorY + 128 + li * 20);
        });
      });

      cursorY += stageH + 38;

      // Short Editorial Preface Note
      const prefH = 190;
      drawCardShadow(ctx, MARGIN, cursorY, CW, prefH, 12, PALETTE.ivoryCard, PALETTE.border);
      ctx.fillStyle = PALETTE.burgundy;
      ctx.fillRect(MARGIN, cursorY, 6, prefH);

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 16px "Lora", Georgia, serif';
      ctx.fillText(isVi ? 'LỜI MỞ ĐẦU' : 'PREFACE', MARGIN + 30, cursorY + 38);

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '400 17px "Lora", Georgia, serif';
      drawParagraphs(
        ctx,
        [
          isVi
            ? 'Hồ sơ này tổng hợp toàn bộ quá trình học tập học phần Nhập môn Công nghệ số và Trí tuệ nhân tạo (VNU1001) tại Trường Khoa học Liên ngành và Nghệ thuật – ĐHQGHN. Bên cạnh 07 báo cáo bài tập gốc, tài liệu hệ thống hóa những bài học cốt lõi, tư duy sử dụng AI có trách nhiệm và dấu ấn thẩm mỹ cá nhân qua từng cột mốc.'
            : 'This portfolio synthesizes my learning journey in Digital Technology & Artificial Intelligence (VNU1001) at the School of Interdisciplinary Sciences and Arts – VNU Hanoi. Alongside all 7 original PDF assignments, it organizes key takeaways, ethical AI habits, and personal visual craft across each milestone.',
        ],
        MARGIN + 30,
        cursorY + 74,
        CW - 60,
        28,
        8,
        cursorY + prefH - 18,
      );

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 03: CHAPTER 01 — PERSONAL PROFILE & 8 PORTRAIT FACETS
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Chương 01 · Hồ sơ cá nhân' : 'Chapter 01 · Personal Profile',
      );
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Chương 01 · Định danh cá nhân' : 'Chapter 01 · Personal Identity',
        isVi ? 'Hồ Sơ Cá Nhân & Chân Dung' : 'Profile & Personal Portraits',
        isVi
          ? 'Thông tin sinh viên cơ bản cùng 8 mảnh ghép phản ánh tính cách, mục tiêu, điểm mạnh và ước mơ.'
          : 'Core student information alongside eight portraits capturing personality, goals, strengths, and dreams.',
      );

      // Structured Basic Info Table (2 columns × 3 rows)
      const infoH = 178;
      drawCardShadow(ctx, MARGIN, cursorY, CW, infoH, 12, PALETTE.ivoryCard, PALETTE.border);
      ctx.fillStyle = PALETTE.burgundy;
      roundRectPath(ctx, MARGIN, cursorY, CW, 42, 12);
      ctx.fill();
      ctx.fillRect(MARGIN, cursorY + 26, CW, 16);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFF8EE';
      ctx.font = '600 15px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'THÔNG TIN SINH VIÊN CƠ BẢN' : 'BASIC STUDENT INFORMATION',
        MARGIN + 24,
        cursorY + 27,
      );

      const gridItems: [string, string][] = isVi
        ? [
            ['Họ và tên', STUDENT_PROFILE.fullName],
            ['Mã sinh viên', STUDENT_PROFILE.studentId],
            ['Ngành học', STUDENT_PROFILE.major],
            ['Lớp', STUDENT_PROFILE.className],
            ['Trường', STUDENT_PROFILE.school],
            ['Email', STUDENT_PROFILE.email],
          ]
        : [
            ['Full Name', STUDENT_PROFILE.fullName],
            ['Student ID', STUDENT_PROFILE.studentId],
            ['Major', STUDENT_PROFILE.major],
            ['Class', STUDENT_PROFILE.className],
            ['School', STUDENT_PROFILE.school],
            ['Email', STUDENT_PROFILE.email],
          ];

      const halfW = CW / 2;
      gridItems.forEach(([label, val], idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const gx = MARGIN + col * halfW + 24;
        const gy = cursorY + 74 + row * 44;

        if (row > 0 && col === 0) {
          ctx.strokeStyle = PALETTE.ivoryTint;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(MARGIN + 18, gy - 26);
          ctx.lineTo(MARGIN + CW - 18, gy - 26);
          ctx.stroke();
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = '500 14.5px "Lora", Georgia, serif';
        ctx.fillText(`${label}:`, gx, gy);

        ctx.fillStyle = idx === 1 ? PALETTE.burgundy : PALETTE.ink;
        ctx.font =
          idx === 0 || idx === 1
            ? '700 16.5px "Lora", Georgia, serif'
            : '500 16px "Lora", Georgia, serif';
        ctx.fillText(val, gx + 124, gy, halfW - 160);
      });

      // Vertical center divider
      ctx.strokeStyle = PALETTE.ivoryTint;
      ctx.beginPath();
      ctx.moveTo(MARGIN + halfW, cursorY + 46);
      ctx.lineTo(MARGIN + halfW, cursorY + infoH - 12);
      ctx.stroke();

      cursorY += infoH + 30;

      // 8 Portrait Facets (2 cols × 4 rows)
      const cols = 2;
      const gapX = 24;
      const gapY = 20;
      const cardW = (CW - gapX) / cols;
      const cardH = 260;

      poses.slice(0, 8).forEach((pose, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = MARGIN + col * (cardW + gapX);
        const y = cursorY + row * (cardH + gapY);

        drawCardShadow(ctx, x, y, cardW, cardH, 12, PALETTE.ivoryCard, PALETTE.border);

        const imgW = 166;
        const imgH = cardH - 32;
        const img = poseImgs[idx];
        if (img) {
          drawCoverImage(ctx, img, x + 16, y + 16, imgW, imgH, 10, 0.14);
        } else {
          roundRectPath(ctx, x + 16, y + 16, imgW, imgH, 10);
          ctx.fillStyle = PALETTE.burgundySoft;
          ctx.fill();
        }
        roundRectPath(ctx, x + 16, y + 16, imgW, imgH, 10);
        ctx.strokeStyle = 'rgba(184, 132, 46, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();

        const tx = x + 16 + imgW + 22;
        const tw = cardW - imgW - 54;

        // Number badge
        roundRectPath(ctx, tx, y + 20, 42, 24, 4);
        ctx.fillStyle = PALETTE.burgundySoft;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.burgundy;
        ctx.font = '700 13px ui-monospace, monospace';
        ctx.fillText(`0${idx + 1}`, tx + 21, y + 37);

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.burgundyDeep;
        ctx.font = '700 22px "Lora", Georgia, serif';
        ctx.fillText(isVi ? pose.titleVi : pose.titleEn, tx, y + 76, tw);

        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(tx, y + 88);
        ctx.lineTo(tx + 44, y + 88);
        ctx.stroke();

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '400 16px "Lora", Georgia, serif';
        const lines = wrapLines(
          ctx,
          isVi ? pose.contentVi : pose.contentEn,
          tw,
          6,
        );
        lines.forEach((line, li) => {
          ctx.fillText(line, tx, y + 116 + li * 23);
        });
      });

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 04: CHAPTER 02 — ARCHIVE MATRIX OF 7 ASSIGNMENTS (B1–B7)
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Chương 02 · Kho bài tập' : 'Chapter 02 · Assignments',
      );
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Chương 02 · Danh mục sản phẩm' : 'Chapter 02 · Deliverables',
        isVi ? 'Kho Lưu Trữ 7 Bài Tập (B1–B7)' : 'Seven Assignments Archive',
        isVi
          ? 'Bảng thống kê tệp PDF thực tế đã đính kèm trong 7 ngăn tủ cùng tóm tắt nội dung và ghi chú phản hồi.'
          : 'Structured inventory of all seven bundled assignment PDFs, summaries, and recorded feedback.',
      );

      // Academic Summary Table
      const colWidths = [88, 520, 128, 178, 178];
      const tableHeaderH = 42;
      const rowH = 44;
      const tableH = tableHeaderH + rowH * 7;

      drawCardShadow(ctx, MARGIN, cursorY, CW, tableH, 10, PALETTE.ivoryCard, PALETTE.border);
      ctx.fillStyle = PALETTE.burgundy;
      roundRectPath(ctx, MARGIN, cursorY, CW, tableHeaderH, 10);
      ctx.fill();
      ctx.fillRect(MARGIN, cursorY + 24, CW, 18);

      const headers = isVi
        ? ['MÃ', 'TÊN TỆP BÁO CÁO (PDF)', 'DUNG LƯỢNG', 'CHỦ ĐỀ CHÍNH', 'PHẢN HỒI']
        : ['ID', 'ATTACHED PDF REPORT', 'SIZE', 'TOPIC', 'FEEDBACK'];

      let hx = MARGIN;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFF8EE';
      ctx.font = '600 13px "Lora", Georgia, serif';
      headers.forEach((h, i) => {
        ctx.fillText(h, hx + 14, cursorY + 26);
        hx += colWidths[i];
      });

      for (let id = 1; id <= 7; id += 1) {
        const ry = cursorY + tableHeaderH + (id - 1) * rowH;
        if (id % 2 === 0) {
          ctx.fillStyle = PALETTE.ivoryTint;
          ctx.fillRect(MARGIN + 1, ry, CW - 2, rowH);
        }
        if (id > 1) {
          ctx.strokeStyle = PALETTE.border;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(MARGIN, ry);
          ctx.lineTo(MARGIN + CW, ry);
          ctx.stroke();
        }

        const fixedFiles = FIXED_CABINET_FILES.filter((f) => f.cabinetId === id);
        const files =
          fixedFiles.length > 0
            ? fixedFiles
            : cabinetFiles.filter((f) => f.cabinetId === id);
        const firstFile = files[0];
        const fixedTitle =
          FIXED_CABINET_TITLES[id as 1 | 2 | 3 | 4 | 5 | 6 | 7];
        const shortTopic =
          (typeof fixedTitle === 'string'
            ? fixedTitle
            : fixedTitle?.[locale]) ||
          cabinetMeta[id] ||
          DEFAULT_CABINET_NAMES[locale][id];
        const notes = cabinetNotes[String(id)] ?? [];

        let cx = MARGIN;
        ctx.fillStyle = PALETTE.burgundy;
        ctx.font = '700 14px ui-monospace, monospace';
        ctx.fillText(`B${id}CNS`, cx + 14, ry + 28);
        cx += colWidths[0];

        ctx.fillStyle = PALETTE.ink;
        ctx.font = '500 13.8px "Lora", Georgia, serif';
        ctx.fillText(
          firstFile
            ? truncateEllipsis(ctx, firstFile.name, colWidths[1] - 24)
            : '—',
          cx + 14,
          ry + 28,
        );
        cx += colWidths[1];

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '500 13px ui-monospace, monospace';
        ctx.fillText(
          firstFile ? formatFileSize(firstFile.size) : '—',
          cx + 14,
          ry + 28,
        );
        cx += colWidths[2];

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '400 13.2px "Lora", Georgia, serif';
        const cleanTopic = shortTopic.replace(/^Bài \d+\s*·\s*/i, '').replace(/^Task \d+\s*·\s*/i, '');
        ctx.fillText(
          truncateEllipsis(ctx, cleanTopic, colWidths[3] - 22),
          cx + 14,
          ry + 28,
        );
        cx += colWidths[3];

        ctx.fillStyle = notes.length > 0 ? PALETTE.gold : PALETTE.inkFaint;
        ctx.font = notes.length > 0 ? '600 13.2px "Lora", Georgia, serif' : '400 12.8px "Lora", Georgia, serif';
        ctx.fillText(
          notes.length > 0
            ? isVi
              ? `${notes.length} nhận xét ★${notes[0].rating}`
              : `${notes.length} note(s) ★${notes[0].rating}`
            : isVi
              ? 'Sẵn sàng góp ý'
              : 'Open for review',
          cx + 14,
          ry + 28,
        );
      }

      cursorY += tableH + 28;

      // Detailed assignment cards with summaries + instructor notes
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 17.5px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'TÓM TẮT NỘI DUNG & NHẬN XÉT TỪNG NGĂN (01–07)'
          : 'SUMMARY & FEEDBACK BY VAULT (01–07)',
        MARGIN,
        cursorY,
      );
      cursorY += 16;

      const cardH = 110;
      const cardGap = 11;
      SEVEN_LESSONS.forEach((item) => {
        const y = cursorY + (item.id - 1) * (cardH + cardGap);
        drawCardShadow(ctx, MARGIN, y, CW, cardH, 10, PALETTE.ivoryCard, PALETTE.border);
        ctx.fillStyle = item.id % 2 === 1 ? PALETTE.burgundy : PALETTE.gold;
        ctx.fillRect(MARGIN, y, 5, cardH);

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.burgundy;
        ctx.font = '700 14px ui-monospace, monospace';
        ctx.fillText(`0${item.id}`, MARGIN + 22, y + 29);

        ctx.fillStyle = PALETTE.burgundyDeep;
        ctx.font = '700 17.5px "Lora", Georgia, serif';
        ctx.fillText(item.title[locale], MARGIN + 58, y + 29, CW - 230);

        const notes = cabinetNotes[String(item.id)] ?? [];
        ctx.textAlign = 'right';
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = '500 12.8px "Lora", Georgia, serif';
        ctx.fillText(
          notes.length > 0
            ? `${notes[0].author} · ${notes[0].rating}/5★`
            : item.label[locale],
          MARGIN + CW - 20,
          y + 29,
        );

        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '400 14px "Lora", Georgia, serif';
        const sLines = wrapLines(ctx, item.summary[locale], CW - 84, 2);
        sLines.forEach((l, li) => {
          ctx.fillText(l, MARGIN + 58, y + 54 + li * 19);
        });

        ctx.fillStyle = notes.length > 0 ? PALETTE.burgundy : PALETTE.inkFaint;
        ctx.font = 'italic 13px "Lora", Georgia, serif';
        const noteText =
          notes.length > 0
            ? `${isVi ? 'Nhận xét gần nhất: ' : 'Latest note: '}“${notes[0].text}”`
            : isVi
              ? 'Nhận xét: Chưa có ghi chú lưu trên trình duyệt này.'
              : 'Feedback: No saved notes in this browser yet.';
        ctx.fillText(
          truncateEllipsis(ctx, noteText, CW - 84),
          MARGIN + 58,
          y + 96,
        );
      });

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 05: CHAPTER 03 — REFLECTION LETTER & 7 LESSONS MATRIX
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Chương 03 · Tâm thư & Bài học' : 'Chapter 03 · Lessons',
      );
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Chương 03 · Chiêm nghiệm cá nhân' : 'Chapter 03 · Reflections',
        isVi ? 'Tâm Thư & Bài Học Sau 7 Bài Tập' : 'Reflection Letter & Lessons',
        isVi
          ? 'Toàn văn tâm thư nhìn lại hành trình cùng bảng đối chiếu bài học cốt lõi và hướng cải thiện từng bài.'
          : 'Complete reflection letter and structured matrix of key lessons and growth notes across all seven tasks.',
      );

      // Parchment Reflection Letter Card (CRISP BLACK INK, FULL TEXT — ZERO TRUNCATION)
      const letter = REFLECTION_LETTER[locale];
      const letterH = 478;
      const pGrad = ctx.createLinearGradient(
        MARGIN,
        cursorY,
        MARGIN + CW,
        cursorY + letterH,
      );
      pGrad.addColorStop(0, PALETTE.parchmentA);
      pGrad.addColorStop(0.55, '#F2E5CF');
      pGrad.addColorStop(1, PALETTE.parchmentB);
      drawCardShadow(ctx, MARGIN, cursorY, CW, letterH, 14, '#F5EBDA', 'rgba(155, 110, 48, 0.5)', 1.6);
      roundRectPath(ctx, MARGIN, cursorY, CW, letterH, 14);
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 110, 48, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Subtle inner rule
      ctx.strokeStyle = 'rgba(155, 110, 48, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(MARGIN + 16, cursorY + 16, CW - 32, letterH - 32);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#000000';
      ctx.font = '600 32px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(letter.salutation, MARGIN + 42, cursorY + 58);

      ctx.fillStyle = '#000000';
      ctx.font = '400 15.5px "Lora", Georgia, serif';
      drawParagraphs(
        ctx,
        letter.paragraphs,
        MARGIN + 42,
        cursorY + 96,
        CW - 84,
        24.5,
        12,
        cursorY + letterH - 58,
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#000000';
      ctx.font = '600 28px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(letter.signOff, MARGIN + CW - 42, cursorY + letterH - 30);

      cursorY += letterH + 30;

      // Structured 3-Column Academic Matrix: Lessons & Reflections (B1–B7)
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 18px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'MA TRẬN BÀI HỌC & RÚT KINH NGHIỆM (B1CNS – B7CNS)'
          : 'LESSONS LEARNED & IMPROVEMENTS MATRIX (B1–B7)',
        MARGIN,
        cursorY,
      );
      cursorY += 16;

      const mCols = [96, 516, 480];
      const mHeaderH = 42;
      const mRowH = 100;
      const mTotalH = mHeaderH + mRowH * 7;

      drawCardShadow(ctx, MARGIN, cursorY, CW, mTotalH, 10, PALETTE.ivoryCard, PALETTE.border);
      ctx.fillStyle = PALETTE.burgundy;
      roundRectPath(ctx, MARGIN, cursorY, CW, mHeaderH, 10);
      ctx.fill();
      ctx.fillRect(MARGIN, cursorY + 24, CW, 18);

      const mHeaders = isVi
        ? ['BÀI', 'BÀI HỌC CỐT LÕI NHẬN ĐƯỢC', 'RÚT KINH NGHIỆM & CẢI THIỆN']
        : ['TASK', 'KEY LESSON LEARNED', 'REFLECTION & IMPROVEMENT'];

      let mx = MARGIN;
      ctx.fillStyle = '#FFF8EE';
      ctx.font = '600 13px "Lora", Georgia, serif';
      mHeaders.forEach((h, i) => {
        ctx.fillText(h, mx + 14, cursorY + 26);
        mx += mCols[i];
      });

      SEVEN_LESSONS.forEach((item, idx) => {
        const ry = cursorY + mHeaderH + idx * mRowH;
        if (idx % 2 === 1) {
          ctx.fillStyle = PALETTE.ivoryTint;
          ctx.fillRect(MARGIN + 1, ry, CW - 2, mRowH);
        }
        if (idx > 0) {
          ctx.strokeStyle = PALETTE.border;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(MARGIN, ry);
          ctx.lineTo(MARGIN + CW, ry);
          ctx.stroke();
        }

        // Column dividers
        ctx.strokeStyle = 'rgba(221, 208, 191, 0.7)';
        ctx.beginPath();
        ctx.moveTo(MARGIN + mCols[0], ry);
        ctx.lineTo(MARGIN + mCols[0], ry + mRowH);
        ctx.moveTo(MARGIN + mCols[0] + mCols[1], ry);
        ctx.lineTo(MARGIN + mCols[0] + mCols[1], ry + mRowH);
        ctx.stroke();

        // Col 1: Badge
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.burgundy;
        ctx.font = '700 14.5px ui-monospace, monospace';
        ctx.fillText(`B${item.id}CNS`, MARGIN + 14, ry + 34);
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = '400 12px "Lora", Georgia, serif';
        ctx.fillText(`0${item.id} / 07`, MARGIN + 14, ry + 56);

        // Col 2: Core Lesson
        ctx.fillStyle = PALETTE.ink;
        ctx.font = '400 13.8px "Lora", Georgia, serif';
        const lLines = wrapLines(ctx, item.lesson[locale], mCols[1] - 28, 4);
        lLines.forEach((l, li) => {
          ctx.fillText(l, MARGIN + mCols[0] + 14, ry + 27 + li * 20.5);
        });

        // Col 3: Reflection
        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = 'italic 13.5px "Lora", Georgia, serif';
        const rLines = wrapLines(ctx, item.reflection[locale], mCols[2] - 28, 4);
        rLines.forEach((l, li) => {
          ctx.fillText(l, MARGIN + mCols[0] + mCols[1] + 14, ry + 27 + li * 20.5);
        });
      });

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 06: CHAPTER 04 — SYNTHESIS, COMPETENCY MAP & CONCLUSION
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Chương 04 · Tổng kết năng lực' : 'Chapter 04 · Synthesis',
      );
      const summary = SUMMARY_PILLARS[locale];
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Chương 04 · Đúc kết học phần' : 'Chapter 04 · Course Synthesis',
        summary.heading,
        summary.subtitle,
      );

      // 3 Tall Pillar Cards
      const pGap = 24;
      const pW = (CW - pGap * 2) / 3;
      const pH = 330;
      summary.pillars.forEach((p, idx) => {
        const px = MARGIN + idx * (pW + pGap);
        drawCardShadow(ctx, px, cursorY, pW, pH, 14, PALETTE.ivoryCard, PALETTE.border);
        ctx.fillStyle = idx === 1 ? PALETTE.gold : PALETTE.burgundy;
        roundRectPath(ctx, px, cursorY, pW, 7, 4);
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(92, 20, 43, 0.16)';
        ctx.font = '700 66px "Lora", Georgia, serif';
        ctx.fillText(p.number, px + 24, cursorY + 80);

        ctx.fillStyle = PALETTE.burgundyDeep;
        ctx.font = '700 22px "Lora", Georgia, serif';
        const tLines = wrapLines(ctx, p.title, pW - 48, 2);
        tLines.forEach((line, li) => {
          ctx.fillText(line, px + 24, cursorY + 124 + li * 30);
        });

        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 1.6;
        const ruleY = cursorY + 138 + tLines.length * 26;
        ctx.beginPath();
        ctx.moveTo(px + 24, ruleY);
        ctx.lineTo(px + 74, ruleY);
        ctx.stroke();

        ctx.fillStyle = PALETTE.inkMuted;
        ctx.font = '400 16px "Lora", Georgia, serif';
        const bLines = wrapLines(ctx, p.body, pW - 48, 6);
        bLines.forEach((line, li) => {
          ctx.fillText(line, px + 24, ruleY + 32 + li * 25);
        });
      });

      cursorY += pH + 46;

      // Visual Competency Coverage Chart (honest mapping of assignments to skill domains)
      const chartH = 446;
      drawCardShadow(ctx, MARGIN, cursorY, CW, chartH, 14, PALETTE.ivoryCard, PALETTE.border);

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 19px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'BẢN ĐỒ BAO PHỦ NHÓM NĂNG LỰC SỐ QUA 7 BÀI TẬP'
          : 'DIGITAL COMPETENCY COVERAGE BY ASSIGNMENTS',
        MARGIN + 32,
        cursorY + 46,
      );
      ctx.fillStyle = PALETTE.inkFaint;
      ctx.font = 'italic 14.5px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'Phân nhóm định tính dựa trên nội dung thực tế đã thực hiện ở B1CNS – B7CNS (số lượng bài tập liên quan).'
          : 'Qualitative mapping showing which assignments (B1–B7) directly train each competency domain.',
        MARGIN + 32,
        cursorY + 72,
      );

      const domains: { label: string; tasks: string[]; count: number; color: string }[] = isVi
        ? [
            { label: 'Kỹ năng số & Quản trị dữ liệu', tasks: ['B1', 'B4'], count: 2, color: '#5C142B' },
            { label: 'Tìm kiếm & Kiểm chứng nguồn tin', tasks: ['B2', 'B3', 'B7'], count: 3, color: '#8A2A46' },
            { label: 'Ứng dụng AI tạo sinh & Sáng tạo', tasks: ['B3', 'B5', 'B7'], count: 3, color: '#B8842E' },
            { label: 'Đạo đức, Minh bạch & Trách nhiệm AI', tasks: ['B2', 'B5', 'B6'], count: 3, color: '#6E263E' },
            { label: 'Hợp tác trực tuyến & Giao tiếp số', tasks: ['B4', 'B5'], count: 2, color: '#C59A4D' },
          ]
        : [
            { label: 'Digital Workflow & File Mgmt', tasks: ['B1', 'B4'], count: 2, color: '#5C142B' },
            { label: 'Source Evaluation & Fact-Checking', tasks: ['B2', 'B3', 'B7'], count: 3, color: '#8A2A46' },
            { label: 'Generative AI & Content Design', tasks: ['B3', 'B5', 'B7'], count: 3, color: '#B8842E' },
            { label: 'AI Ethics & Academic Integrity', tasks: ['B2', 'B5', 'B6'], count: 3, color: '#6E263E' },
            { label: 'Online Collaboration & Comms', tasks: ['B4', 'B5'], count: 2, color: '#C59A4D' },
          ];

      const barLeft = MARGIN + 350;
      const barMaxW = CW - 510;
      domains.forEach((d, idx) => {
        const dy = cursorY + 122 + idx * 62;
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.ink;
        ctx.font = '600 15.5px "Lora", Georgia, serif';
        ctx.fillText(d.label, MARGIN + 32, dy + 19, 304);

        // Track
        roundRectPath(ctx, barLeft, dy, barMaxW, 26, 6);
        ctx.fillStyle = PALETTE.ivoryTint;
        ctx.fill();

        // Fill proportional to task count out of 3
        const fillW = Math.round((d.count / 3) * barMaxW);
        roundRectPath(ctx, barLeft, dy, fillW, 26, 6);
        ctx.fillStyle = d.color;
        ctx.fill();

        // Right-aligned task badges
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.burgundyDeep;
        ctx.font = '600 13.5px ui-monospace, monospace';
        ctx.fillText(d.tasks.join(' · '), barLeft + barMaxW + 18, dy + 18);
      });

      cursorY += chartH + 42;

      // Conclusion & Next Steps Box
      const concH = 340;
      drawCardShadow(ctx, MARGIN, cursorY, CW, concH, 14, PALETTE.ivoryTint, PALETTE.borderGold, 1.5);
      ctx.fillStyle = PALETTE.burgundy;
      ctx.fillRect(MARGIN, cursorY, 7, concH);

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 20px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'KẾT LUẬN & ĐỊNH HƯỚNG PHÁT TRIỂN' : 'CONCLUSION & FUTURE DIRECTION',
        MARGIN + 34,
        cursorY + 46,
      );

      ctx.fillStyle = PALETTE.ink;
      ctx.font = '400 17px "Lora", Georgia, serif';
      const concParas = isVi
        ? [
            'Hoàn thành trọn 7 bài tập của học phần Nhập môn Công nghệ số và Trí tuệ nhân tạo giúp em hình thành một tư duy làm việc rõ ràng hơn: biết sử dụng công nghệ để tăng tốc, nhưng luôn giữ vai trò kiểm chứng, biên tập và chịu trách nhiệm cuối cùng cho mọi sản phẩm.',
            'Trong các môn học chuyên ngành Quản trị thương hiệu sắp tới, em dự định tiếp tục vận dụng bộ kỹ năng này vào nghiên cứu hành vi người tiêu dùng, thẩm định thông tin truyền thông và thiết kế các ấn phẩm số chỉn chu, sáng tạo nhưng vẫn đảm bảo chuẩn mực đạo đức học thuật.',
          ]
        : [
            'Completing all seven assignments in Digital Technology & Artificial Intelligence helped establish a clearer working mindset: use digital tools and AI to accelerate exploration, yet always retain verification, editing, and accountability for the final output.',
            'Moving forward in Brand Management coursework, I plan to apply these skills directly to consumer research, credible source evaluation, and thoughtful digital campaign design grounded in academic integrity.',
          ];
      const afterConc = drawParagraphs(
        ctx,
        concParas,
        MARGIN + 34,
        cursorY + 86,
        CW - 68,
        29,
        16,
      );

      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'italic 20px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? '“Công nghệ mở ra tốc độ — tư duy phản biện và sự chân thành tạo nên giá trị.”'
          : '“Technology brings speed — critical thinking and sincerity create lasting value.”',
        MARGIN + 34,
        Math.min(afterConc + 38, cursorY + concH - 30),
      );

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 07: CHAPTER 05 — 35MM MEMORY FILM REEL EXHIBITION PLATE
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Chương 05 · Trải nghiệm' : 'Chapter 05 · Experience',
      );
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Chương 05 · Cuộn phim 35mm' : 'Chapter 05 · 35mm Film Reel',
        isVi ? 'Trải Nghiệm & Kỷ Niệm' : 'Memory Film Reel',
        isVi
          ? 'Những khoảnh khắc hoài niệm được trình bày như một bản tiếp xúc phim 35mm cùng bình luận lưu giữ.'
          : 'Nostalgic moments curated as a 35mm exhibition contact sheet alongside visitor comments.',
      );

      // Dark 35mm Exhibition Plate floating gracefully inside ivory page
      const sheetX = MARGIN;
      const sheetY = cursorY;
      const sheetW = CW;
      const sheetH = 1044;
      drawCardShadow(
        ctx,
        sheetX,
        sheetY,
        sheetW,
        sheetH,
        16,
        PALETTE.filmDark,
        PALETTE.filmBorder,
        2,
      );

      const drawSprockets = (sy: number) => {
        ctx.fillStyle = 'rgba(245, 212, 160, 0.16)';
        for (let sx = sheetX + 26; sx < sheetX + sheetW - 36; sx += 52) {
          roundRectPath(ctx, sx, sy, 22, 14, 3);
          ctx.fill();
        }
      };
      drawSprockets(sheetY + 20);
      drawSprockets(sheetY + sheetH - 34);

      const fCols = 2;
      const fGapX = 36;
      const fGapY = 36;
      const fW = (sheetW - 84 - fGapX) / fCols;
      const fImgH = Math.round(fW * 0.62);
      const fCardH = fImgH + 128;

      filmMemories.slice(0, 4).forEach((mem, idx) => {
        const col = idx % fCols;
        const row = Math.floor(idx / fCols);
        const x = sheetX + 42 + col * (fW + fGapX);
        const y = sheetY + 64 + row * (fCardH + fGapY);

        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(229, 185, 98, 0.85)';
        ctx.font = '600 13px ui-monospace, monospace';
        ctx.fillText(`FRAME 0${idx + 1}A  ·  ROSE ERA 400`, x, y);
        ctx.textAlign = 'right';
        ctx.fillText(mem.dateStamp, x + fW, y);

        const img = filmImgs[idx];
        const imgY = y + 12;
        if (img) {
          drawCoverImage(
            ctx,
            img,
            x,
            imgY,
            fW,
            fImgH,
            6,
            0.5,
            filmFilterCss(mem.filter),
          );
        } else {
          ctx.fillStyle = '#241814';
          ctx.fillRect(x, imgY, fW, fImgH);
        }

        // Subtle warm vignette
        const vig = ctx.createRadialGradient(
          x + fW / 2,
          imgY + fImgH / 2,
          fW * 0.28,
          x + fW / 2,
          imgY + fImgH / 2,
          fW * 0.65,
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(14,5,3,0.45)');
        ctx.fillStyle = vig;
        ctx.fillRect(x, imgY, fW, fImgH);

        ctx.strokeStyle = 'rgba(229, 185, 98, 0.44)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(x, imgY, fW, fImgH);

        // Amber quartz date stamp
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(255, 192, 102, 0.94)';
        ctx.font = '600 16px ui-monospace, monospace';
        ctx.fillText(mem.dateStamp, x + fW - 12, imgY + fImgH - 12);

        // Title & caption
        const commentsForFrame = filmCommentsMap[mem.id] ?? [];
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFF2DF';
        ctx.font = '700 21px "Lora", Georgia, serif';
        ctx.fillText(
          isVi ? mem.titleVi : mem.titleEn,
          x,
          imgY + fImgH + 34,
          fW - 90,
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = PALETTE.goldBright;
        ctx.font = '500 12.5px "Lora", Georgia, serif';
        ctx.fillText(
          commentsForFrame.length > 0
            ? `${commentsForFrame.length} ${isVi ? 'bình luận' : 'note(s)'}`
            : '',
          x + fW,
          imgY + fImgH + 33,
        );

        ctx.textAlign = 'left';
        ctx.fillStyle = '#D4BEA8';
        ctx.font = '400 14.5px "Lora", Georgia, serif';
        const capLines = wrapLines(
          ctx,
          isVi ? mem.noteVi : mem.noteEn,
          fW,
          2,
        );
        capLines.forEach((line, li) => {
          ctx.fillText(line, x, imgY + fImgH + 62 + li * 21);
        });
      });

      cursorY = sheetY + sheetH + 30;

      // Saved Film Photo Comments Section
      const allFilmComments: (FilmCommentRow & { frameTitle: string })[] = [];
      filmMemories.forEach((mem) => {
        const list = filmCommentsMap[mem.id] ?? [];
        list.forEach((c) => {
          allFilmComments.push({
            ...c,
            frameTitle: isVi ? mem.titleVi : mem.titleEn,
          });
        });
      });

      const commentBoxH = FOOTER_RULE_Y - 26 - cursorY;
      drawCardShadow(ctx, MARGIN, cursorY, CW, commentBoxH, 12, PALETTE.ivoryCard, PALETTE.border);
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 16.5px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? `BÌNH LUẬN KHUNG ẢNH ĐÃ LƯU (${allFilmComments.length})`
          : `SAVED PHOTO COMMENTS (${allFilmComments.length})`,
        MARGIN + 26,
        cursorY + 38,
      );

      if (allFilmComments.length === 0) {
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = 'italic 15.5px "Lora", Georgia, serif';
        ctx.fillText(
          isVi
            ? 'Chưa có bình luận ảnh nào lưu cục bộ. Mời bạn mở mục Trải nghiệm trên web để lướt ảnh và để lại cảm nhận (tự động gửi về 25090486@vnu.edu.vn).'
            : 'No local photo comments saved yet. Visit Experience on the website to browse frames and post comments.',
          MARGIN + 26,
          cursorY + 92,
          CW - 52,
        );
      } else {
        allFilmComments.slice(0, 3).forEach((c, idx) => {
          const cy = cursorY + 56 + idx * 54;
          ctx.fillStyle = PALETTE.ink;
          ctx.font = '600 14px "Lora", Georgia, serif';
          ctx.fillText(
            `${c.author}  ·  ${c.frameTitle}  ·  ${'★'.repeat(Math.max(1, Math.min(5, c.rating)))}`,
            MARGIN + 26,
            cy + 15,
            CW - 180,
          );
          ctx.textAlign = 'right';
          ctx.fillStyle = PALETTE.inkFaint;
          ctx.font = '400 12.5px "Lora", Georgia, serif';
          ctx.fillText(c.createdAt, MARGIN + CW - 26, cy + 15);

          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.inkMuted;
          ctx.font = 'italic 13.5px "Lora", Georgia, serif';
          ctx.fillText(
            truncateEllipsis(ctx, `“${c.text}”`, CW - 52),
            MARGIN + 26,
            cy + 36,
          );

          if (idx < Math.min(2, allFilmComments.length - 1)) {
            ctx.strokeStyle = PALETTE.ivoryTint;
            ctx.beginPath();
            ctx.moveTo(MARGIN + 26, cy + 46);
            ctx.lineTo(MARGIN + CW - 26, cy + 46);
            ctx.stroke();
          }
        });
      }

      pages.push(canvas);
    }

    // =========================================================================
    // PAGE 08: CHAPTER 06 — LETTER, CONTACT, 3D HEART & REVIEWS SUMMARY
    // =========================================================================
    {
      const [canvas, ctx] = makePageCanvas();
      drawEditorialChrome(
        ctx,
        isVi ? 'Chương 06 · Liên hệ & Kỷ vật' : 'Chapter 06 · Closing Keepsake',
      );
      let cursorY = drawEditorialHeading(
        ctx,
        isVi ? 'Chương 06 · Dấu ấn khép lại' : 'Chapter 06 · Closing Chapter',
        isVi
          ? 'Bức Thư, Liên Hệ & Kỷ Vật 3D'
          : 'Letter, Contact & 3D Keepsake',
        isVi
          ? 'Đôi lời tri ân gửi Thầy / Cô, thông tin liên hệ, thông số trái tim 3D và tổng hợp đánh giá.'
          : 'A heartfelt closing letter, contact sheet, 3D heart specification, and guest reviews.',
      );

      // Parchment Letter Block (Full text, crisp black ink)
      const letterH = 382;
      const pGrad = ctx.createLinearGradient(
        MARGIN,
        cursorY,
        MARGIN + CW,
        cursorY + letterH,
      );
      pGrad.addColorStop(0, PALETTE.parchmentA);
      pGrad.addColorStop(0.55, '#F2E5CF');
      pGrad.addColorStop(1, PALETTE.parchmentB);
      drawCardShadow(ctx, MARGIN, cursorY, CW, letterH, 14, '#F5EBDA', 'rgba(155,110,48,0.5)', 1.5);
      roundRectPath(ctx, MARGIN, cursorY, CW, letterH, 14);
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 110, 48, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(155, 110, 48, 0.24)';
      ctx.lineWidth = 1;
      ctx.strokeRect(MARGIN + 16, cursorY + 16, CW - 32, letterH - 32);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.font = '600 13.5px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'BỨC THƯ NHỎ GỬI THẦY / CÔ' : 'A SMALL NOTE TO MY INSTRUCTOR',
        PAGE_W / 2,
        cursorY + 52,
      );

      ctx.font = '600 34px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'Kính gửi Thầy / Cô,' : 'Dear Instructor,',
        PAGE_W / 2,
        cursorY + 102,
      );

      ctx.font = '400 16.5px "Lora", Georgia, serif';
      const noteParas = isVi
        ? [
            'Từng góc nhỏ trong trang web này đều được em gói ghém bằng cả sự chỉn chu, lòng biết ơn và chút mơ mộng của riêng mình.',
            'Cảm ơn Thầy / Cô đã dành thời gian lắng nghe, xem qua từng trang kỷ niệm và bài tập của em. Nếu có một điều ước thật khẽ cho bài thi kết thúc học phần này, em chỉ mong công sức nhỏ bé ấy sẽ chạm được tới sự yêu mến của Thầy / Cô — và được ưu ái bằng một con điểm thật tròn trịa, rực rỡ ạ!',
          ]
        : [
            'Every quiet detail across this website was crafted with care, gratitude, and a touch of my own daydreaming.',
            'Thank you sincerely for taking the time to explore my work and memories. If I may make one gentle wish for this final course project, I hope the heart poured into it shines through — and earns a warm, bright grade.',
          ];

      let ly = cursorY + 144;
      noteParas.forEach((para) => {
        const lines = wrapLines(ctx, para, CW - 140, 4);
        lines.forEach((l) => {
          ctx.fillText(l, PAGE_W / 2, ly);
          ly += 27;
        });
        ly += 12;
      });

      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PAGE_W / 2 - 90, cursorY + letterH - 78);
      ctx.lineTo(PAGE_W / 2 + 90, cursorY + letterH - 78);
      ctx.stroke();

      ctx.font = '600 28px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'Thân mến, học trò nhỏ luôn trân quý' : 'With warm gratitude, your student',
        PAGE_W / 2,
        cursorY + letterH - 36,
      );

      cursorY += letterH + 30;

      // 2-Column Mid Row: Contact Sheet (left) | 3D Heart Spec (right)
      const midGap = 24;
      const midW = (CW - midGap) / 2;
      const midH = 380;

      // LEFT: Contact Card
      drawCardShadow(ctx, MARGIN, cursorY, midW, midH, 12, PALETTE.ivoryCard, PALETTE.border);
      ctx.fillStyle = PALETTE.burgundy;
      roundRectPath(ctx, MARGIN, cursorY, midW, 44, 12);
      ctx.fill();
      ctx.fillRect(MARGIN, cursorY + 26, midW, 18);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFF8EE';
      ctx.font = '600 14.5px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'THÔNG TIN LIÊN HỆ' : 'CONTACT DETAILS',
        MARGIN + 22,
        cursorY + 28,
      );

      const contactFields: [string, string][] = isVi
        ? [
            ['Họ và tên', contact.fullName],
            ['MSV / Lớp', contact.studentId],
            ['Email', contact.email],
            ['Điện thoại', contact.phone || '—'],
            ['Mạng xã hội', contact.social || '—'],
            ['Lời nhắn', contact.note || '—'],
          ]
        : [
            ['Full Name', contact.fullName],
            ['ID / Class', contact.studentId],
            ['Email', contact.email],
            ['Phone', contact.phone || '—'],
            ['Social', contact.social || '—'],
            ['Note', contact.note || '—'],
          ];

      contactFields.forEach(([k, v], i) => {
        const fy = cursorY + 84 + i * 50;
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = '500 14px "Lora", Georgia, serif';
        ctx.fillText(k, MARGIN + 22, fy);

        ctx.fillStyle = v === '—' ? PALETTE.inkFaint : PALETTE.ink;
        ctx.font = '500 15px "Lora", Georgia, serif';
        ctx.fillText(
          truncateEllipsis(ctx, v, midW - 158),
          MARGIN + 136,
          fy,
        );

        if (i < contactFields.length - 1) {
          ctx.strokeStyle = PALETTE.ivoryTint;
          ctx.beginPath();
          ctx.moveTo(MARGIN + 22, fy + 18);
          ctx.lineTo(MARGIN + midW - 22, fy + 18);
          ctx.stroke();
        }
      });

      // RIGHT: 3D Heart Spec Card
      const rx = MARGIN + midW + midGap;
      drawCardShadow(ctx, rx, cursorY, midW, midH, 12, PALETTE.ivoryCard, PALETTE.border);
      ctx.fillStyle = PALETTE.gold;
      roundRectPath(ctx, rx, cursorY, midW, 44, 12);
      ctx.fill();
      ctx.fillRect(rx, cursorY + 26, midW, 18);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFF8EE';
      ctx.font = '600 14.5px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'THÔNG SỐ TRÁI TIM 3D' : '3D HEART SPECIFICATION',
        rx + 22,
        cursorY + 28,
      );

      // Mini snapshot
      const miniW = 190;
      const miniH = 190;
      if (heartImg) {
        drawCoverImage(ctx, heartImg, rx + 22, cursorY + 66, miniW, miniH, 10, 0.45);
      } else {
        roundRectPath(ctx, rx + 22, cursorY + 66, miniW, miniH, 10);
        ctx.fillStyle = PALETTE.burgundyDeep;
        ctx.fill();
      }
      roundRectPath(ctx, rx + 22, cursorY + 66, miniW, miniH, 10);
      ctx.strokeStyle = PALETTE.borderGold;
      ctx.stroke();

      const matLabel = isVi
        ? MATERIAL_LABELS_VI[config.material].label
        : MATERIAL_OPTIONS.find((m) => m.id === config.material)?.label ?? config.material;
      const colLabel = isVi
        ? COLOR_LABELS_VI[config.color]
        : COLOR_OPTIONS.find((c) => c.id === config.color)?.label ?? config.color;
      const frmLabel = isVi
        ? FRAME_LABELS_VI[config.frame]
        : FRAME_OPTIONS.find((f) => f.id === config.frame)?.label ?? config.frame;
      const chmLabel =
        config.charms.length > 0
          ? config.charms
              .map((c) =>
                isVi
                  ? CHARM_LABELS_VI[c]
                  : CHARM_OPTIONS.find((o) => o.id === c)?.label ?? c,
              )
              .join(', ')
          : isVi
            ? 'Không chọn'
            : 'None';

      const specX = rx + 232;
      const specW = midW - 254;
      const specs: [string, string][] = isVi
        ? [
            ['Chất liệu', matLabel],
            ['Màu sắc', colLabel],
            ['Khung viền', frmLabel],
            ['Phụ kiện', chmLabel],
          ]
        : [
            ['Surface', matLabel],
            ['Color', colLabel],
            ['Frame', frmLabel],
            ['Charms', chmLabel],
          ];

      specs.forEach(([k, v], i) => {
        const sy = cursorY + 90 + i * 44;
        ctx.textAlign = 'left';
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = '500 13px "Lora", Georgia, serif';
        ctx.fillText(k, specX, sy);
        ctx.fillStyle = PALETTE.ink;
        ctx.font = '600 14.5px "Lora", Georgia, serif';
        ctx.fillText(truncateEllipsis(ctx, v, specW), specX, sy + 20);
      });

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '600 13.5px "Lora", Georgia, serif';
      ctx.fillText(
        `${isVi ? 'Gửi đến' : 'To'}: ${config.to}   ·   ${isVi ? 'Từ' : 'From'}: ${config.from}`,
        rx + 22,
        cursorY + 296,
        midW - 44,
      );

      ctx.fillStyle = PALETTE.inkMuted;
      ctx.font = 'italic 15px "Lora", Georgia, serif';
      const hNoteLines = wrapLines(ctx, `“${config.note}”`, midW - 44, 2);
      hNoteLines.forEach((l, li) => {
        ctx.fillText(l, rx + 22, cursorY + 328 + li * 22);
      });

      cursorY += midH + 30;

      // Global Ratings & Reviews Summary
      const revH = FOOTER_RULE_Y - 26 - cursorY;
      drawCardShadow(ctx, MARGIN, cursorY, CW, revH, 12, PALETTE.ivoryCard, PALETTE.border);

      const avgScore =
        reviews.length > 0
          ? (
              reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            ).toFixed(1)
          : null;

      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.burgundy;
      ctx.font = '700 18px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'TỔNG HỢP CHẤM ĐIỂM & NHẬN XÉT' : 'RATINGS & REVIEWS SUMMARY',
        MARGIN + 28,
        cursorY + 42,
      );

      if (avgScore) {
        ctx.textAlign = 'right';
        ctx.fillStyle = PALETTE.gold;
        ctx.font = '700 20px "Lora", Georgia, serif';
        ctx.fillText(
          `${avgScore} / 5 ★  (${reviews.length})`,
          MARGIN + CW - 28,
          cursorY + 42,
        );
      }

      ctx.strokeStyle = PALETTE.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(MARGIN + 28, cursorY + 58);
      ctx.lineTo(MARGIN + CW - 28, cursorY + 58);
      ctx.stroke();

      if (reviews.length === 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.inkFaint;
        ctx.font = 'italic 16px "Lora", Georgia, serif';
        ctx.fillText(
          isVi
            ? 'Chưa có nhận xét nào được lưu trên trình duyệt này. Mọi đánh giá mới gửi trên web sẽ tự động báo về 25090486@vnu.edu.vn.'
            : 'No reviews saved in this browser yet. New submissions automatically notify 25090486@vnu.edu.vn.',
          PAGE_W / 2,
          cursorY + revH / 2 + 20,
          CW - 120,
        );
      } else {
        let itemY = cursorY + 78;
        for (const rev of reviews.slice(0, 4)) {
          if (itemY > cursorY + revH - 86) break;
          roundRectPath(ctx, MARGIN + 28, itemY, CW - 56, 78, 8);
          ctx.fillStyle = PALETTE.ivoryTint;
          ctx.fill();
          ctx.strokeStyle = PALETTE.border;
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.burgundyDeep;
          ctx.font = '700 15px "Lora", Georgia, serif';
          const who = rev.contact ? `${rev.author} (${rev.contact})` : rev.author;
          ctx.fillText(
            truncateEllipsis(ctx, who || (isVi ? 'Ẩn danh' : 'Guest'), CW - 340),
            MARGIN + 46,
            itemY + 28,
          );

          ctx.textAlign = 'right';
          ctx.fillStyle = PALETTE.gold;
          ctx.font = '600 15px "Lora", Georgia, serif';
          ctx.fillText(
            `${'★'.repeat(Math.max(1, Math.min(5, rev.rating)))} (${rev.rating}/5)  ·  ${rev.createdAt}`,
            MARGIN + CW - 46,
            itemY + 28,
          );

          ctx.textAlign = 'left';
          ctx.fillStyle = PALETTE.inkMuted;
          ctx.font = '400 14.5px "Lora", Georgia, serif';
          const rLines = wrapLines(ctx, rev.comment, CW - 92, 1);
          ctx.fillText(rLines[0] || '', MARGIN + 46, itemY + 56);

          itemY += 92;
        }
      }

      pages.push(canvas);
    }

    // Stamp footers & compile crisp A4 PDF
    const total = pages.length;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    pages.forEach((pageCanvas, idx) => {
      if (idx > 0) {
        const ctx = pageCanvas.getContext('2d')!;
        drawEditorialFooter(ctx, idx + 1, total, isVi);
        pdf.addPage();
      }
      const jpeg = pageCanvas.toDataURL('image/jpeg', 0.92);
      pdf.addImage(jpeg, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    });

    pdf.save(`Ho-so-pa-with-AI-${STUDENT_PROFILE.studentId}.pdf`);
    return true;
  } catch {
    return false;
  } finally {
    for (const url of objectUrlsToRevoke) {
      URL.revokeObjectURL(url);
    }
  }
}
