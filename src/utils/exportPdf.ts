import { jsPDF } from 'jspdf';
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
import { loadFilmMemories, type FilmFilterId, type StoredFilmMemory } from './filmStorage';
import {
  FIXED_CABINET_FILES,
  FIXED_CABINET_TITLES,
} from '../data/cabinetFiles';
import {
  REFLECTION_LETTER,
  SEVEN_LESSONS,
  SUMMARY_PILLARS,
} from '../data/lessons';

const PAGE_W = 1240;
const PAGE_H = 1754;
const MARGIN = 78;

const POSES_KEY = 'valentime_intro_poses_v2';
const CONTACT_KEY = 'valentime_contact_info_v1';
const CABINET_NOTES_KEY = 'valentime_cabinet_notes_v1';
const REVIEWS_KEY = 'valentime_reviews_v1';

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
  rating: number;
  text: string;
  createdAt: string;
}

interface ReviewRow {
  id: string;
  author: string;
  rating: number;
  comment: string;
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
    defaultImage: '/src/assets/images/memory_candlelight_cafe_1797811491791.jpg',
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
    defaultImage: '/src/assets/images/memory_blush_roses_1797811491838.jpg',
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
    defaultImage: '/src/assets/images/memory_rainy_window_1797811492327.jpg',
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
    defaultImage: '/src/assets/images/memory_wax_letter_1797811493537.jpg',
    imageBlob: null,
    updatedAt: 0,
  },
];

const DEFAULT_CABINET_NAMES: Record<UiLocale, Record<number, string>> = {
  vi: {
    1: 'Khởi Nguyên',
    2: 'Mạch Sáng',
    3: 'Đan Tâm',
    4: 'Chiêm Nghiệm',
    5: 'Kết Tinh',
    6: 'Dư Âm',
    7: 'Viễn Vọng',
  },
  en: {
    1: 'Origin',
    2: 'Radiance',
    3: 'Devotion',
    4: 'Reflection',
    5: 'Distillation',
    6: 'Resonance',
    7: 'Horizon',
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
  maxLines = 8,
): string[] {
  const paragraphs = (text || '').split(/\n+/);
  const out: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
      } else {
        if (line) out.push(line);
        line = word;
        if (out.length >= maxLines) break;
      }
    }
    if (line && out.length < maxLines) out.push(line);
    if (out.length >= maxLines) break;
  }

  return out;
}

function drawPageChrome(
  ctx: CanvasRenderingContext2D,
  sectionLabel?: string,
) {
  // Deep rose-obsidian radial backdrop
  const bg = ctx.createRadialGradient(
    PAGE_W * 0.5,
    PAGE_H * 0.24,
    80,
    PAGE_W * 0.5,
    PAGE_H * 0.5,
    PAGE_H * 0.72,
  );
  bg.addColorStop(0, '#2a0916');
  bg.addColorStop(0.55, '#16050c');
  bg.addColorStop(1, '#0d0206');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, PAGE_W, PAGE_H);

  // Subtle double antique gold frame
  ctx.strokeStyle = 'rgba(230, 184, 92, 0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, PAGE_W - 68, PAGE_H - 68);
  ctx.strokeStyle = 'rgba(230, 184, 92, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, PAGE_W - 92, PAGE_H - 92);

  if (sectionLabel) {
    ctx.fillStyle = 'rgba(230, 184, 92, 0.85)';
    ctx.font = '500 18px "Lora", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('pa with AI', MARGIN, 92);

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(200, 182, 166, 0.82)';
    ctx.fillText(sectionLabel.toUpperCase(), PAGE_W - MARGIN, 92);

    ctx.strokeStyle = 'rgba(230, 184, 92, 0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(MARGIN, 112);
    ctx.lineTo(PAGE_W - MARGIN, 112);
    ctx.stroke();
  }
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  pageIndex: number,
  totalPages: number,
  isVi: boolean,
) {
  ctx.strokeStyle = 'rgba(230, 184, 92, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(MARGIN, PAGE_H - 94);
  ctx.lineTo(PAGE_W - MARGIN, PAGE_H - 94);
  ctx.stroke();

  ctx.fillStyle = 'rgba(200, 182, 166, 0.72)';
  ctx.font = '400 16px "Lora", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    isVi ? 'pa with AI · Hồ sơ cá nhân & Kỷ vật 3D' : 'pa with AI · Personal Portfolio & 3D Keepsake',
    MARGIN,
    PAGE_H - 64,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(245, 216, 150, 0.9)';
  ctx.font = '500 17px "Lora", Georgia, serif';
  ctx.fillText(
    `${String(pageIndex).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
    PAGE_W - MARGIN,
    PAGE_H - 64,
  );
}

function drawSectionHeading(
  ctx: CanvasRenderingContext2D,
  eyebrow: string,
  title: string,
  subtitle: string,
  y: number,
): number {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e6b85c';
  ctx.font = '600 18px "Lora", Georgia, serif';
  ctx.fillText(eyebrow.toUpperCase(), MARGIN, y);

  ctx.fillStyle = '#fff5ea';
  ctx.font = '500 54px "Dancing Script", "Lora", Georgia, serif';
  ctx.fillText(title, MARGIN, y + 58);

  ctx.fillStyle = '#d3c1b2';
  ctx.font = '400 22px "Lora", Georgia, serif';
  const lines = wrapLines(ctx, subtitle, PAGE_W - MARGIN * 2, 2);
  lines.forEach((line, idx) => {
    ctx.fillText(line, MARGIN, y + 98 + idx * 32);
  });

  return y + 114 + lines.length * 32;
}

function filmFilterCss(filter: FilmFilterId): string {
  switch (filter) {
    case 'warm':
      return 'sepia(0.40) contrast(1.08) brightness(0.92) saturate(0.78)';
    case 'faded':
      return 'sepia(0.26) contrast(0.92) brightness(1.04) saturate(0.70)';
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

    // Load all real saved data from browser storage & IndexedDB
    const savedPosesRaw = readJson<PoseRow[]>(POSES_KEY, DEFAULT_POSES);
    const poses = Array.isArray(savedPosesRaw) && savedPosesRaw.length > 0 ? savedPosesRaw : DEFAULT_POSES;

    const storedFilm = await loadFilmMemories();
    const filmMemories = storedFilm.length > 0 ? storedFilm : DEFAULT_FILM_MEMORIES;

    const [cabinetFiles, cabinetMeta] = await Promise.all([
      loadAllCabinetFiles(),
      loadCabinetMeta(),
    ]);
    const cabinetNotes = readJson<Record<string, CabinetNoteRow[]>>(CABINET_NOTES_KEY, {});
    const contact = readJson<ContactData>(CONTACT_KEY, {
      fullName: '',
      studentId: '',
      email: '',
      phone: '',
      social: '',
      note: '',
    });
    const reviews = readJson<ReviewRow[]>(REVIEWS_KEY, []);

    // Preload images
    const heartImg = await loadImage(heartSnapshotDataUrl ?? null);
    const poseImgs = await Promise.all(poses.map((p) => loadImage(assetUrl(p.image))));
    const filmImgs = await Promise.all(
      filmMemories.map(async (m) => {
        if (m.imageBlob) {
          const url = URL.createObjectURL(m.imageBlob);
          objectUrlsToRevoke.push(url);
          return loadImage(url);
        }
        return loadImage(m.defaultImage ? assetUrl(m.defaultImage) : null);
      }),
    );

    const pages: HTMLCanvasElement[] = [];

    // ---------------------------------------------------------
    // PAGE 1: COVER + TABLE OF CONTENTS
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(ctx);

      // Subtle glowing halo behind hero heart snapshot
      const glow = ctx.createRadialGradient(PAGE_W / 2, 560, 40, PAGE_W / 2, 560, 360);
      glow.addColorStop(0, 'rgba(204, 48, 86, 0.28)');
      glow.addColorStop(0.55, 'rgba(230, 184, 92, 0.12)');
      glow.addColorStop(1, 'rgba(18, 4, 9, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 180, PAGE_W, 760);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#e6b85c';
      ctx.font = '500 20px "Lora", Georgia, serif';
      ctx.fillText(hero.eyebrow.toUpperCase(), PAGE_W / 2, 162);

      ctx.fillStyle = '#fff6eb';
      ctx.font = '600 112px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText('pa with AI', PAGE_W / 2, 268);

      // Decorative rule
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAGE_W / 2 - 140, 298);
      ctx.lineTo(PAGE_W / 2 + 140, 298);
      ctx.stroke();

      // Framed live 3D heart snapshot
      const frameX = 180;
      const frameY = 344;
      const frameW = PAGE_W - 360;
      const frameH = 520;
      roundRectPath(ctx, frameX, frameY, frameW, frameH, 20);
      ctx.fillStyle = '#18050c';
      ctx.fill();
      if (heartImg) {
        drawCoverImage(ctx, heartImg, frameX + 4, frameY + 4, frameW - 8, frameH - 8, 16, 0.45);
      } else {
        ctx.fillStyle = '#e6b85c';
        ctx.font = 'italic 38px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText('♥', PAGE_W / 2, frameY + frameH / 2 + 12);
      }
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.45)';
      ctx.lineWidth = 2;
      roundRectPath(ctx, frameX, frameY, frameW, frameH, 20);
      ctx.stroke();

      // Intro paragraph
      ctx.fillStyle = '#dfd0c2';
      ctx.font = '400 24px "Lora", Georgia, serif';
      const introLines = wrapLines(ctx, hero.body, PAGE_W - 240, 3);
      introLines.forEach((line, i) => {
        ctx.fillText(line, PAGE_W / 2, 932 + i * 38);
      });

      // Logical Table of Contents
      const tocY = 1096;
      roundRectPath(ctx, MARGIN + 60, tocY, PAGE_W - MARGIN * 2 - 120, 462, 16);
      ctx.fillStyle = 'rgba(30, 8, 17, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#e6b85c';
      ctx.font = '600 18px "Lora", Georgia, serif';
      ctx.fillText(isVi ? 'MỤC LỤC TRANG WEB' : 'PORTFOLIO CONTENTS', PAGE_W / 2, tocY + 54);

      const tocItems = isVi
        ? [
            ['01', 'Giới thiệu bản thân', 'Các dáng chân dung & lời tự sự'],
            ['02', 'Trải nghiệm', 'Cuộn phim kỷ niệm 35mm hoài niệm'],
            ['03', 'Bài tập', 'Bảy ngăn tinh hoa & nhận xét từng ngăn'],
            ['04', 'Liên hệ & Bức thư', 'Lời gửi Thầy / Cô & thông tin cá nhân'],
            ['05', 'Trái tim 3D & Nhận xét', 'Thiết kế kỷ vật 3D & tổng hợp đánh giá'],
          ]
        : [
            ['01', 'Introduction', 'Portrait poses & personal reflections'],
            ['02', 'Experience', 'Nostalgic 35mm memory film reel'],
            ['03', 'Exercises', 'Seven quintessential vaults & feedback'],
            ['04', 'Contact & Letter', 'Note to instructor & contact details'],
            ['05', '3D Heart & Reviews', 'Keepsake customization & guest feedback'],
          ];

      tocItems.forEach(([num, label, desc], i) => {
        const rowY = tocY + 116 + i * 64;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e6b85c';
        ctx.font = '600 22px ui-monospace, monospace';
        ctx.fillText(num, MARGIN + 110, rowY);

        ctx.fillStyle = '#fff5ea';
        ctx.font = '500 28px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText(label, MARGIN + 166, rowY);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#bba595';
        ctx.font = '400 18px "Lora", Georgia, serif';
        ctx.fillText(desc, PAGE_W - MARGIN - 110, rowY);

        if (i < tocItems.length - 1) {
          ctx.strokeStyle = 'rgba(230, 184, 92, 0.14)';
          ctx.beginPath();
          ctx.moveTo(MARGIN + 110, rowY + 22);
          ctx.lineTo(PAGE_W - MARGIN - 110, rowY + 22);
          ctx.stroke();
        }
      });

      // Export date line
      const dateStr = new Date().toLocaleDateString(isVi ? 'vi-VN' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200, 182, 166, 0.72)';
      ctx.font = '400 17px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? `Xuất bản PDF ngày ${dateStr}` : `PDF Edition · ${dateStr}`,
        PAGE_W / 2,
        1610,
      );

      pages.push(canvas);
    }

    // ---------------------------------------------------------
    // PAGE 2: 01. INTRODUCTION (PORTRAIT POSES GRID)
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(ctx, isVi ? '01 · Giới thiệu' : '01 · Introduction');
      const startY = drawSectionHeading(
        ctx,
        isVi ? 'Phần 01 · Hồ sơ cá nhân' : 'Section 01 · Personal Profile',
        isVi ? 'Giới Thiệu Bản Thân' : 'Introduction',
        isVi
          ? 'Mỗi dáng hình là một mảnh ghép về tính cách, mục tiêu, điểm mạnh và ước mơ riêng.'
          : 'Each portrait captures a distinct facet of personality, goals, strengths, and dreams.',
        172,
      );

      const cols = 2;
      const gapX = 34;
      const gapY = 26;
      const cardW = (PAGE_W - MARGIN * 2 - gapX) / cols;
      const cardH = 304;
      const itemsToDraw = poses.slice(0, 8);

      itemsToDraw.forEach((pose, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = MARGIN + col * (cardW + gapX);
        const y = startY + 26 + row * (cardH + gapY);

        roundRectPath(ctx, x, y, cardW, cardH, 16);
        ctx.fillStyle = 'rgba(28, 7, 16, 0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(230, 184, 92, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Left portrait image
        const imgW = 192;
        const imgH = cardH - 32;
        const img = poseImgs[idx];
        if (img) {
          drawCoverImage(ctx, img, x + 16, y + 16, imgW, imgH, 12, 0.12);
        } else {
          roundRectPath(ctx, x + 16, y + 16, imgW, imgH, 12);
          ctx.fillStyle = '#240b15';
          ctx.fill();
        }
        ctx.strokeStyle = 'rgba(245, 216, 150, 0.35)';
        ctx.lineWidth = 1;
        roundRectPath(ctx, x + 16, y + 16, imgW, imgH, 12);
        ctx.stroke();

        // Right pose title + story
        const tx = x + 16 + imgW + 22;
        const tw = cardW - imgW - 54;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e6b85c';
        ctx.font = '600 14px ui-monospace, monospace';
        ctx.fillText(`0${idx + 1}`, tx, y + 48);

        ctx.fillStyle = '#fff5ea';
        ctx.font = '600 32px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText(isVi ? pose.titleVi : pose.titleEn, tx, y + 90, tw);

        ctx.fillStyle = '#dccbc0';
        ctx.font = '400 18.5px "Lora", Georgia, serif';
        const lines = wrapLines(ctx, isVi ? pose.contentVi : pose.contentEn, tw, 6);
        lines.forEach((line, li) => {
          ctx.fillText(line, tx, y + 132 + li * 27);
        });
      });

      pages.push(canvas);
    }

    // ---------------------------------------------------------
    // PAGE 3: 02. EXPERIENCE — 35MM MEMORY FILM REEL
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(ctx, isVi ? '02 · Trải nghiệm' : '02 · Experience');
      const startY = drawSectionHeading(
        ctx,
        isVi ? 'Phần 02 · Cuộn phim 35mm' : 'Section 02 · 35mm Reel',
        isVi ? 'Cuộn Phim Kỷ Niệm' : 'Memory Film Reel',
        isVi
          ? 'Những khoảnh khắc mang màu sắc hoài niệm được lưu giữ cùng ngày tháng và lời nhắn riêng.'
          : 'Nostalgic frames preserving special moments with date imprints and stories.',
        172,
      );

      // Dark 35mm contact sheet frame
      const sheetX = MARGIN;
      const sheetY = startY + 28;
      const sheetW = PAGE_W - MARGIN * 2;
      const sheetH = 1220;
      roundRectPath(ctx, sheetX, sheetY, sheetW, sheetH, 18);
      ctx.fillStyle = '#150c09';
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 170, 96, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Sprocket holes top & bottom
      const drawSprockets = (sy: number) => {
        ctx.fillStyle = 'rgba(245, 212, 160, 0.14)';
        for (let sx = sheetX + 26; sx < sheetX + sheetW - 36; sx += 52) {
          roundRectPath(ctx, sx, sy, 22, 14, 3);
          ctx.fill();
        }
      };
      drawSprockets(sheetY + 18);
      drawSprockets(sheetY + sheetH - 32);

      // 2x2 film memory cards
      const fCols = 2;
      const fGapX = 40;
      const fGapY = 44;
      const fW = (sheetW - 84 - fGapX) / fCols;
      const fImgH = Math.round(fW * (2 / 3));
      const fCardH = fImgH + 170;

      filmMemories.slice(0, 6).forEach((mem, idx) => {
        const col = idx % fCols;
        const row = Math.floor(idx / fCols);
        if (row >= 2) return; // keep crisp 2x2 showcase on main film page
        const x = sheetX + 42 + col * (fW + fGapX);
        const y = sheetY + 72 + row * (fCardH + fGapY);

        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(224, 178, 108, 0.85)';
        ctx.font = '500 14px ui-monospace, monospace';
        ctx.fillText(`0${idx + 1}A   ROSE ERA 400`, x, y);
        ctx.textAlign = 'right';
        ctx.fillText(mem.dateStamp, x + fW, y);

        const img = filmImgs[idx];
        const imgY = y + 14;
        if (img) {
          drawCoverImage(ctx, img, x, imgY, fW, fImgH, 6, 0.5, filmFilterCss(mem.filter));
        } else {
          ctx.fillStyle = '#241411';
          ctx.fillRect(x, imgY, fW, fImgH);
        }

        // Subtle warm vignette
        const vig = ctx.createRadialGradient(
          x + fW / 2,
          imgY + fImgH / 2,
          fW * 0.25,
          x + fW / 2,
          imgY + fImgH / 2,
          fW * 0.65,
        );
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(14,5,3,0.48)');
        ctx.fillStyle = vig;
        ctx.fillRect(x, imgY, fW, fImgH);

        ctx.strokeStyle = 'rgba(214, 170, 96, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, imgY, fW, fImgH);

        // Amber quartz date stamp
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(255, 184, 92, 0.94)';
        ctx.font = '600 18px ui-monospace, monospace';
        ctx.fillText(mem.dateStamp, x + fW - 14, imgY + fImgH - 14);

        // Title & caption
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fff0da';
        ctx.font = '600 30px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText(isVi ? mem.titleVi : mem.titleEn, x, imgY + fImgH + 42, fW);

        ctx.fillStyle = '#cbb49d';
        ctx.font = '400 18.5px "Lora", Georgia, serif';
        const capLines = wrapLines(ctx, isVi ? mem.noteVi : mem.noteEn, fW, 3);
        capLines.forEach((line, li) => {
          ctx.fillText(line, x, imgY + fImgH + 78 + li * 26);
        });
      });

      pages.push(canvas);
    }

    // ---------------------------------------------------------
    // PAGE 4: 03. EXERCISES — SEVEN QUINTESSENTIAL VAULTS
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(ctx, isVi ? '03 · Bài tập' : '03 · Exercises');
      let cursorY = drawSectionHeading(
        ctx,
        isVi ? 'Phần 03 · Kho lưu trữ học phần' : 'Section 03 · Keepsake Archive',
        isVi ? 'Bảy Ngăn Tinh Hoa' : 'Seven Quintessential Vaults',
        isVi
          ? 'Tổng hợp 7 ngăn tủ bài tập cùng danh sách tệp đính kèm và nhận xét của Thầy / Cô.'
          : 'Summary of all 7 exercise cabinets, attached files, and instructor feedback.',
        172,
      );

      cursorY += 20;
      const boxW = PAGE_W - MARGIN * 2;

      for (let id = 1; id <= 7; id += 1) {
        const fixedTitle =
          FIXED_CABINET_TITLES[id as 1 | 2 | 3 | 4 | 5 | 6 | 7];
        const resolvedFixedTitle =
          typeof fixedTitle === 'string'
            ? fixedTitle
            : fixedTitle?.[locale];
        const title =
          (resolvedFixedTitle && resolvedFixedTitle.trim()) ||
          cabinetMeta[id] ||
          DEFAULT_CABINET_NAMES[locale][id];
        const fixedFiles = FIXED_CABINET_FILES.filter((f) => f.cabinetId === id);
        const files =
          fixedFiles.length > 0
            ? fixedFiles
            : cabinetFiles.filter((f) => f.cabinetId === id);
        const notes = cabinetNotes[String(id)] ?? [];
        const cardH = 166;

        roundRectPath(ctx, MARGIN, cursorY, boxW, cardH, 14);
        ctx.fillStyle = 'rgba(28, 7, 16, 0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(230, 184, 92, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Vault number badge
        roundRectPath(ctx, MARGIN + 22, cursorY + 22, 62, 62, 12);
        ctx.fillStyle = 'rgba(230, 184, 92, 0.14)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(230, 184, 92, 0.5)';
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fae3a8';
        ctx.font = '600 26px ui-monospace, monospace';
        ctx.fillText(`0${id}`, MARGIN + 53, cursorY + 62);

        // Vault title + summary stats
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fff5ea';
        ctx.font = '600 32px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText(title, MARGIN + 106, cursorY + 52);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#e6b85c';
        ctx.font = '500 16px "Lora", Georgia, serif';
        const statsText = isVi
          ? `${files.length} tệp · ${notes.length} nhận xét`
          : `${files.length} files · ${notes.length} notes`;
        ctx.fillText(statsText, MARGIN + boxW - 26, cursorY + 48);

        // Attached files summary line
        ctx.textAlign = 'left';
        ctx.font = '400 17.5px "Lora", Georgia, serif';
        ctx.fillStyle = files.length > 0 ? '#e6d8ca' : '#9c8678';
        const fileLine =
          files.length > 0
            ? (isVi ? 'Tệp: ' : 'Files: ') +
              files
                .slice(0, 3)
                .map((f) => `${f.name} (${formatFileSize(f.size)})`)
                .join('  ·  ') +
              (files.length > 3 ? ` (+${files.length - 3})` : '')
            : isVi
              ? 'Tệp: Chưa có tệp nào được đính kèm trong ngăn này.'
              : 'Files: No files attached in this vault yet.';
        ctx.fillText(fileLine, MARGIN + 106, cursorY + 94, boxW - 134);

        // Latest feedback preview
        ctx.fillStyle = notes.length > 0 ? '#f5d896' : '#9c8678';
        ctx.font = 'italic 17.5px "Lora", Georgia, serif';
        const latest = notes[0];
        const noteLine = latest
          ? `${isVi ? 'Nhận xét' : 'Note'} (${latest.rating}/5 · ${latest.author}): “${latest.text}”`
          : isVi
            ? 'Nhận xét: Chưa có ghi chú.'
            : 'Feedback: No notes yet.';
        const clippedNote =
          noteLine.length > 105 ? `${noteLine.slice(0, 102)}...` : noteLine;
        ctx.fillText(clippedNote, MARGIN + 106, cursorY + 132, boxW - 134);

        cursorY += cardH + 18;
      }

      pages.push(canvas);
    }

    // ---------------------------------------------------------
    // PAGE 4B: REFLECTIONS, PERSONAL LETTER & 7 LESSONS SUMMARY
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(
        ctx,
        isVi ? 'Bài học & Tâm thư' : 'Lessons & Reflections',
      );
      let cursorY = drawSectionHeading(
        ctx,
        isVi ? 'Tâm thư & Chiêm nghiệm học phần' : 'Course Reflections',
        isVi
          ? 'Rút Kinh Nghiệm & Bài Học Nhận Được'
          : 'Reflections & Lessons Learned',
        isVi
          ? 'Đôi dòng tâm thư cùng tóm tắt bài học sau trọn 7 bài tập.'
          : 'Personal reflection note and summary takeaways across seven assignments.',
        172,
      );

      // Compact parchment reflection letter (crisp black ink)
      const letter = REFLECTION_LETTER[locale];
      const lx = MARGIN;
      const lw = PAGE_W - MARGIN * 2;
      const lh = 355;
      const ly = cursorY + 14;
      const pGrad = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh);
      pGrad.addColorStop(0, '#f6e9d1');
      pGrad.addColorStop(0.5, '#ebd6b4');
      pGrad.addColorStop(1, '#dec296');
      roundRectPath(ctx, lx, ly, lw, lh, 16);
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 110, 48, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#000000';
      ctx.font = 'italic 28px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(letter.salutation, lx + 38, ly + 46);

      ctx.font = '400 17px "Lora", Georgia, serif';
      const bodyText = letter.paragraphs.join('\n\n');
      const wrapped = wrapLines(ctx, bodyText, lw - 76, 8);
      wrapped.forEach((line, idx) => {
        ctx.fillText(line, lx + 38, ly + 82 + idx * 25);
      });

      ctx.textAlign = 'right';
      ctx.font = 'italic 25px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(letter.signOff, lx + lw - 38, ly + lh - 26);

      // 7 Lessons compact summary cards
      cursorY = ly + lh + 34;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#e6b85c';
      ctx.font = '600 17px "Lora", Georgia, serif';
      ctx.fillText(
        isVi
          ? 'TÓM TẮT & BÀI HỌC SAU 7 BÀI'
          : 'SUMMARY & LESSONS AFTER 7 ASSIGNMENTS',
        lx,
        cursorY,
      );
      cursorY += 18;

      SEVEN_LESSONS.forEach((item) => {
        const cardH = 92;
        roundRectPath(ctx, lx, cursorY, lw, cardH, 12);
        ctx.fillStyle = 'rgba(28, 7, 16, 0.86)';
        ctx.fill();
        ctx.strokeStyle =
          item.id === 2
            ? 'rgba(230, 184, 92, 0.65)'
            : 'rgba(230, 184, 92, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#fae3a8';
        ctx.font = '600 19px ui-monospace, monospace';
        ctx.fillText(`0${item.id}`, lx + 20, cursorY + 30);

        ctx.fillStyle = '#fff5ea';
        ctx.font = '600 19px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText(
          `${item.label[locale]} — ${item.title[locale]}`,
          lx + 60,
          cursorY + 30,
          lw - 80,
        );

        ctx.fillStyle = '#dfd0c2';
        ctx.font = '400 14.5px "Lora", Georgia, serif';
        ctx.fillText(item.lesson[locale], lx + 60, cursorY + 55, lw - 80);

        ctx.fillStyle = '#cbb7a6';
        ctx.font = 'italic 13.5px "Lora", Georgia, serif';
        ctx.fillText(
          `${isVi ? 'Rút kinh nghiệm: ' : 'Improve: '}${item.reflection[locale]}`,
          lx + 60,
          cursorY + 77,
          lw - 80,
        );

        cursorY += cardH + 8;
      });

      // Overall 3 pillars footer line
      const pillars = SUMMARY_PILLARS[locale].pillars;
      const py = cursorY + 14;
      const pw = (lw - 24) / 3;
      pillars.forEach((p, i) => {
        const px = lx + i * (pw + 12);
        roundRectPath(ctx, px, py, pw, 98, 12);
        ctx.fillStyle = 'rgba(230, 184, 92, 0.08)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(230, 184, 92, 0.28)';
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#fae3a8';
        ctx.font = '600 14.5px "Lora", Georgia, serif';
        ctx.fillText(`${p.number} · ${p.title}`, px + 14, py + 26, pw - 28);

        ctx.fillStyle = '#dfd0c2';
        ctx.font = '400 13px "Lora", Georgia, serif';
        const pl = wrapLines(ctx, p.body, pw - 28, 3);
        pl.forEach((line, li) => {
          ctx.fillText(line, px + 14, py + 49 + li * 16.5);
        });
      });

      pages.push(canvas);
    }

    // ---------------------------------------------------------
    // PAGE 5: 04. CONTACT & LETTER TO INSTRUCTOR
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(ctx, isVi ? '04 · Liên hệ & Bức thư' : '04 · Contact & Letter');
      const startY = drawSectionHeading(
        ctx,
        isVi ? 'Phần 04 · Lời gửi gắm' : 'Section 04 · Letter & Contact',
        isVi ? 'Bức Thư & Thông Tin Liên Hệ' : 'Letter & Contact Information',
        isVi
          ? 'Đôi dòng tâm tư gửi tới Thầy / Cô cùng thông tin liên hệ cá nhân.'
          : 'A heartfelt note to my instructor alongside personal contact details.',
        172,
      );

      // Parchment Letter Block
      const lx = MARGIN;
      const ly = startY + 26;
      const lw = PAGE_W - MARGIN * 2;
      const lh = 650;
      const pGrad = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh);
      pGrad.addColorStop(0, '#f6e9d1');
      pGrad.addColorStop(0.5, '#ebd6b4');
      pGrad.addColorStop(1, '#dec296');
      roundRectPath(ctx, lx, ly, lw, lh, 18);
      ctx.fillStyle = pGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 110, 48, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(155, 110, 48, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(lx + 20, ly + 20, lw - 40, lh - 40);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.font = '600 16px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'BỨC THƯ NHỎ GỬI THẦY / CÔ' : 'A SMALL NOTE TO MY INSTRUCTOR',
        PAGE_W / 2,
        ly + 82,
      );

      ctx.fillStyle = '#000000';
      ctx.font = 'italic 44px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(isVi ? 'Kính gửi Thầy / Cô,' : 'Dear Instructor,', PAGE_W / 2, ly + 150);

      ctx.fillStyle = '#000000';
      ctx.font = 'italic 30px "Dancing Script", "Lora", Georgia, serif';
      const letterBody = isVi
        ? 'Từng góc nhỏ trong trang web này đều được em gói ghém bằng cả sự chỉn chu, lòng biết ơn và chút mơ mộng của riêng mình.\n\nCảm ơn Thầy / Cô đã dành thời gian lắng nghe, xem qua từng trang kỷ niệm và bài tập của em. Nếu có một điều ước thật khẽ cho bài thi kết thúc học phần này, em chỉ mong công sức nhỏ bé ấy sẽ chạm được tới sự yêu mến của Thầy / Cô — và được ưu ái bằng một con điểm thật tròn trịa, rực rỡ ạ!'
        : 'Every quiet detail across this website was crafted with care, gratitude, and a touch of my own daydreaming.\n\nThank you sincerely for taking the time to explore my work and memories. If I may make one gentle wish for this final course project, I hope the heart poured into it shines through — and earns a warm, bright grade.';

      const pLines = wrapLines(ctx, letterBody, lw - 160, 12);
      pLines.forEach((line, i) => {
        ctx.fillText(line, PAGE_W / 2, ly + 224 + i * 44);
      });

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(PAGE_W / 2 - 120, ly + lh - 120);
      ctx.lineTo(PAGE_W / 2 + 120, ly + lh - 120);
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.font = 'italic 36px "Dancing Script", "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'Thân mến, học trò nhỏ luôn trân quý' : 'With warm gratitude, your student',
        PAGE_W / 2,
        ly + lh - 68,
      );

      // Contact Info Card
      const cy = ly + lh + 48;
      const ch = 490;
      roundRectPath(ctx, lx, cy, lw, ch, 18);
      ctx.fillStyle = 'rgba(28, 7, 16, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e6b85c';
      ctx.font = '600 18px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'THÔNG TIN LIÊN HỆ' : 'CONTACT DETAILS',
        lx + 46,
        cy + 58,
      );

      const fields: [string, string][] = isVi
        ? [
            ['Họ và tên', contact.fullName || '—'],
            ['Mã SV / Lớp', contact.studentId || '—'],
            ['Email', contact.email || '—'],
            ['Số điện thoại', contact.phone || '—'],
            ['Mạng xã hội', contact.social || '—'],
            ['Lời nhắn thêm', contact.note || '—'],
          ]
        : [
            ['Full Name', contact.fullName || '—'],
            ['Student ID / Class', contact.studentId || '—'],
            ['Email', contact.email || '—'],
            ['Phone Number', contact.phone || '—'],
            ['Social Link', contact.social || '—'],
            ['Extra Note', contact.note || '—'],
          ];

      fields.forEach(([label, value], i) => {
        const fy = cy + 118 + i * 58;
        ctx.fillStyle = '#a99383';
        ctx.font = '500 19px "Lora", Georgia, serif';
        ctx.fillText(label, lx + 46, fy);

        ctx.fillStyle = value === '—' ? '#7a6359' : '#fff5ea';
        ctx.font = '400 22px "Lora", Georgia, serif';
        ctx.fillText(value, lx + 270, fy, lw - 316);

        if (i < fields.length - 1) {
          ctx.strokeStyle = 'rgba(230, 184, 92, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lx + 46, fy + 20);
          ctx.lineTo(lx + lw - 46, fy + 20);
          ctx.stroke();
        }
      });

      pages.push(canvas);
    }

    // ---------------------------------------------------------
    // PAGE 6: 05. 3D HEART KEEPSAKE & GLOBAL REVIEWS
    // ---------------------------------------------------------
    {
      const [canvas, ctx] = makePageCanvas();
      drawPageChrome(ctx, isVi ? '05 · Trái tim 3D & Nhận xét' : '05 · 3D Heart & Reviews');
      const startY = drawSectionHeading(
        ctx,
        isVi ? 'Phần 05 · Dấu ấn khép lại' : 'Section 05 · Closing Keepsake',
        isVi ? 'Trái Tim 3D & Nhận Xét' : '3D Heart & Reviews',
        isVi
          ? 'Thiết kế trái tim kỷ vật hiện tại và tổng hợp điểm đánh giá, nhận xét từ người xem.'
          : 'Current 3D heart keepsake specification alongside ratings and guest comments.',
        172,
      );

      // Heart Keepsake card
      const hx = MARGIN;
      const hy = startY + 24;
      const hw = PAGE_W - MARGIN * 2;
      const hh = 420;
      roundRectPath(ctx, hx, hy, hw, hh, 18);
      ctx.fillStyle = 'rgba(28, 7, 16, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (heartImg) {
        drawCoverImage(ctx, heartImg, hx + 24, hy + 24, 420, hh - 48, 14, 0.45);
      } else {
        roundRectPath(ctx, hx + 24, hy + 24, 420, hh - 48, 14);
        ctx.fillStyle = '#240b15';
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.4)';
      roundRectPath(ctx, hx + 24, hy + 24, 420, hh - 48, 14);
      ctx.stroke();

      const sx = hx + 480;
      const sw = hw - 512;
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

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e6b85c';
      ctx.font = '600 16px "Lora", Georgia, serif';
      ctx.fillText(isVi ? 'CẤU HÌNH TRÁI TIM 3D' : '3D HEART SPECIFICATION', sx, hy + 62);

      const specs: [string, string][] = isVi
        ? [
            ['Chất liệu', matLabel],
            ['Màu sắc', colLabel],
            ['Khung viền', frmLabel],
            ['Phụ kiện', chmLabel],
            ['Gửi đến / Từ', `${config.to}  ·  ${config.from}`],
          ]
        : [
            ['Surface', matLabel],
            ['Color', colLabel],
            ['Frame', frmLabel],
            ['Charms', chmLabel],
            ['To / From', `${config.to}  ·  ${config.from}`],
          ];

      specs.forEach(([k, v], i) => {
        const sy = hy + 114 + i * 48;
        ctx.fillStyle = '#a99383';
        ctx.font = '500 18px "Lora", Georgia, serif';
        ctx.fillText(k, sx, sy);

        ctx.fillStyle = '#fff5ea';
        ctx.font = '500 19.5px "Lora", Georgia, serif';
        ctx.fillText(v, sx + 148, sy, sw - 148);
      });

      ctx.fillStyle = '#f5d896';
      ctx.font = 'italic 22px "Dancing Script", "Lora", Georgia, serif';
      const noteLines = wrapLines(ctx, `“${config.note}”`, sw, 2);
      noteLines.forEach((line, i) => {
        ctx.fillText(line, sx, hy + 362 + i * 28);
      });

      // Reviews Summary Block
      const ry = hy + hh + 48;
      const rh = PAGE_H - 134 - ry;
      roundRectPath(ctx, hx, ry, hw, rh, 18);
      ctx.fillStyle = 'rgba(28, 7, 16, 0.88)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const avgScore =
        reviews.length > 0
          ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
          : null;

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e6b85c';
      ctx.font = '600 18px "Lora", Georgia, serif';
      ctx.fillText(
        isVi ? 'CHẤM ĐIỂM & NHẬN XÉT' : 'RATINGS & COMMENTS',
        hx + 40,
        ry + 54,
      );

      if (avgScore) {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fae3a8';
        ctx.font = '600 22px "Lora", Georgia, serif';
        ctx.fillText(
          `${avgScore} / 5 ★  (${reviews.length})`,
          hx + hw - 40,
          ry + 54,
        );
      }

      if (reviews.length === 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#a99383';
        ctx.font = 'italic 24px "Dancing Script", "Lora", Georgia, serif';
        ctx.fillText(
          isVi
            ? 'Chưa có nhận xét nào được lưu. Mời Thầy / Cô và bạn bè chấm điểm ở mục Nhận xét!'
            : 'No reviews saved yet. Leave a score and comment in the header Comment panel!',
          PAGE_W / 2,
          ry + rh / 2 + 12,
        );
      } else {
        let itemY = ry + 102;
        for (const rev of reviews.slice(0, 6)) {
          if (itemY > ry + rh - 100) break;
          roundRectPath(ctx, hx + 36, itemY, hw - 72, 102, 12);
          ctx.fillStyle = 'rgba(18, 5, 11, 0.72)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(230, 184, 92, 0.18)';
          ctx.stroke();

          ctx.textAlign = 'left';
          ctx.fillStyle = '#fff5ea';
          ctx.font = '600 19px "Lora", Georgia, serif';
          ctx.fillText(rev.author || (isVi ? 'Ẩn danh' : 'Guest'), hx + 58, itemY + 34);

          ctx.fillStyle = '#e6b85c';
          ctx.font = '500 18px "Lora", Georgia, serif';
          ctx.textAlign = 'right';
          ctx.fillText(
            `${'★'.repeat(Math.max(1, Math.min(5, rev.rating)))} (${rev.rating}/5)`,
            hx + hw - 58,
            itemY + 34,
          );

          ctx.textAlign = 'left';
          ctx.fillStyle = '#dfd0c2';
          ctx.font = '400 18px "Lora", Georgia, serif';
          const rLines = wrapLines(ctx, rev.comment, hw - 116, 2);
          rLines.forEach((line, li) => {
            ctx.fillText(line, hx + 58, itemY + 66 + li * 24);
          });

          itemY += 118;
        }
      }

      pages.push(canvas);
    }

    // Stamp page numbers & assemble into downloadable A4 PDF
    const total = pages.length;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    pages.forEach((pageCanvas, idx) => {
      const ctx = pageCanvas.getContext('2d')!;
      drawFooter(ctx, idx + 1, total, isVi);
      if (idx > 0) pdf.addPage();
      const jpeg = pageCanvas.toDataURL('image/jpeg', 0.9);
      pdf.addImage(jpeg, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    });

    pdf.save('pa-with-AI-Portfolio.pdf');
    return true;
  } catch {
    return false;
  } finally {
    for (const url of objectUrlsToRevoke) {
      URL.revokeObjectURL(url);
    }
  }
}
