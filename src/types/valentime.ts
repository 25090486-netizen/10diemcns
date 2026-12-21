export type HeartMaterialId =
  | 'velvet'
  | 'gold'
  | 'glass'
  | 'porcelain'
  | 'satin';

export type HeartColorId =
  | 'ruby'
  | 'gold'
  | 'blush'
  | 'plum'
  | 'ivory'
  | 'obsidian';

export type HeartFrameId = 'none' | 'halo' | 'arch' | 'laurel';

export type HeartCharmId =
  | 'seal'
  | 'arrow'
  | 'pearls'
  | 'ribbon'
  | 'wings'
  | 'keyhole';

export interface HeartConfig {
  material: HeartMaterialId;
  color: HeartColorId;
  frame: HeartFrameId;
  charms: HeartCharmId[];
  to: string;
  from: string;
  note: string;
}

export interface MaterialOption {
  id: HeartMaterialId;
  label: string;
  hint: string;
}

export interface ColorOption {
  id: HeartColorId;
  label: string;
  hex: string;
  swatchEdge: string;
}

export interface FrameOption {
  id: HeartFrameId;
  label: string;
}

export interface CharmOption {
  id: HeartCharmId;
  label: string;
}

export interface StoryChapter {
  index: number;
  id: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  body: string;
  accentQuote?: string;
}

export const DEFAULT_HEART_CONFIG: HeartConfig = {
  material: 'velvet',
  color: 'ruby',
  frame: 'arch',
  charms: ['seal', 'pearls'],
  to: 'My Dearest',
  from: 'Your Valentine',
  note: "You don't need a special occasion to say I love you.",
};

export const MATERIAL_OPTIONS: MaterialOption[] = [
  { id: 'velvet', label: 'Velvet', hint: 'Soft crimson pile' },
  { id: 'gold', label: 'Molten Gold', hint: 'Brushed metal sheen' },
  { id: 'glass', label: 'Murano Glass', hint: 'Cut optical crystal' },
  { id: 'porcelain', label: 'Porcelain', hint: 'Glazed lacquer finish' },
  { id: 'satin', label: 'Quilted Satin', hint: 'Tufted silk damask' },
];

export const COLOR_OPTIONS: ColorOption[] = [
  { id: 'ruby', label: 'Ruby', hex: '#9f1734', swatchEdge: '#d84563' },
  { id: 'gold', label: 'Gilded', hex: '#d1a04a', swatchEdge: '#f4d98d' },
  { id: 'blush', label: 'Rose Quartz', hex: '#d67e95', swatchEdge: '#f3c1ce' },
  { id: 'plum', label: 'Velvet Plum', hex: '#581d4c', swatchEdge: '#9b4a8c' },
  { id: 'ivory', label: 'Pearl Ivory', hex: '#eadfd1', swatchEdge: '#fffaf2' },
  { id: 'obsidian', label: 'Obsidian', hex: '#231a24', swatchEdge: '#665267' },
];

export const FRAME_OPTIONS: FrameOption[] = [
  { id: 'arch', label: 'Roman Arch' },
  { id: 'halo', label: 'Gold Halo' },
  { id: 'laurel', label: 'Laurel Wreath' },
  { id: 'none', label: 'Pure Form' },
];

export const CHARM_OPTIONS: CharmOption[] = [
  { id: 'seal', label: 'Wax Seal' },
  { id: 'arrow', label: 'Cupid Arrow' },
  { id: 'pearls', label: 'Pearl Orbit' },
  { id: 'ribbon', label: 'Silk Ribbon' },
  { id: 'wings', label: 'Gold Wings' },
  { id: 'keyhole', label: 'Locket Key' },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    index: 0,
    id: 'prologue',
    navLabel: 'Introduction',
    eyebrow: 'Personal Creative Space · 2026',
    title: 'pa with AI',
    body: 'Half human daydream, half late-night AI teamwork — eight poses, a 35mm memory reel, seven curated vaults, and a 3D heart studio built for maximum style points.',
  },
  {
    index: 1,
    id: 'decree',
    navLabel: 'Experience',
    eyebrow: 'Chapter I · Rome, 270 AD',
    title: 'When Love Was Forbidden',
    body: 'Emperor Claudius II believed single men made fiercer soldiers, so he outlawed marriage across the empire. Yet beneath quiet arches, devotion refused to fade.',
    accentQuote: 'What the law sought to seal away, memory kept alive.',
  },
  {
    index: 2,
    id: 'oath',
    navLabel: 'Exercises',
    eyebrow: 'Chapter II · By Candlelight',
    title: 'A Secret Priest of Promises',
    body: 'In defiance of the decree, Valentine gathered young lovers in hidden stone chapels. With gilded rings and hushed vows, he turned quiet courage into ritual.',
    accentQuote: 'Two names spoken softly echo farther than an empire.',
  },
  {
    index: 3,
    id: 'letter',
    navLabel: 'Contact',
    eyebrow: 'Chapter III · The Final Eve',
    title: 'Signed Forever, Your Valentine',
    body: 'On the evening before his farewell, Valentine penned a single note sealed in warm wax. From that modest parchment grew a century-spanning gesture of care.',
    accentQuote: 'From your Valentine.',
  },
  {
    index: 4,
    id: 'atelier',
    navLabel: 'Atelier',
    eyebrow: 'Chapter IV · Craft & Share',
    title: 'Sculpt Your Own Heart',
    body: 'Choose its surface, hue, portal frame, and charms, then pen a note to send as a living 3D keepsake.',
  },
];

export type UiLocale = 'en' | 'vi';

export const STORY_CHAPTERS_VI: StoryChapter[] = [
  {
    index: 0,
    id: 'prologue',
    navLabel: 'Giới thiệu',
    eyebrow: 'Không gian sáng tạo cá nhân · 2026',
    title: 'pa with AI',
    body: 'Nửa chất xám của tớ, nửa phép thuật của AI thức khuya chạy deadline — gói gọn đủ 8 dáng chân dung, cuộn phim 35mm, bảy ngăn tinh hoa bài tập và xưởng trái tim 3D xịn sò hết nấc.',
  },
  {
    index: 1,
    id: 'decree',
    navLabel: 'Trải nghiệm',
    eyebrow: 'Chương I · La Mã, năm 270',
    title: 'Khi tình yêu bị cấm đoán',
    body: 'Hoàng đế Claudius II tin rằng những người lính độc thân sẽ chiến đấu kiên cường hơn, nên đã cấm kết hôn trên khắp đế chế. Thế nhưng dưới những vòm đá lặng lẽ, sự gắn bó chưa bao giờ phai nhạt.',
    accentQuote: 'Điều luật pháp tìm cách niêm phong, ký ức vẫn giữ trọn.',
  },
  {
    index: 2,
    id: 'oath',
    navLabel: 'Bài tập',
    eyebrow: 'Chương II · Dưới ánh nến',
    title: 'Vị linh mục của những lời hứa',
    body: 'Bất chấp sắc lệnh, Valentine âm thầm tụ họp các đôi trẻ trong những nhà nguyện đá ẩn khuất. Bằng nhẫn vàng và lời thề khẽ khàng, ông biến sự dũng cảm thầm lặng thành nghi thức thiêng liêng.',
    accentQuote: 'Hai cái tên gọi khẽ còn vang xa hơn cả một đế chế.',
  },
  {
    index: 3,
    id: 'letter',
    navLabel: 'Liên hệ',
    eyebrow: 'Chương III · Đêm cuối cùng',
    title: 'Ký tên mãi mãi, Valentine của em',
    body: 'Vào buổi tối trước giờ từ biệt, Valentine viết một mẩu giấy nhỏ niêm phong bằng sáp ấm. Từ trang giấy giản dị ấy đã nảy mầm truyền thống trao gửi yêu thương qua nhiều thế kỷ.',
    accentQuote: 'Từ Valentine của bạn.',
  },
  {
    index: 4,
    id: 'atelier',
    navLabel: 'Xưởng chế tác',
    eyebrow: 'Chương IV · Sáng tạo & Chia sẻ',
    title: 'Tự tạo trái tim của riêng bạn',
    body: 'Chọn chất liệu, sắc màu, khung vòm và phụ kiện, rồi viết lời nhắn gửi tặng như một kỷ vật 3D sống động.',
  },
];

export const MATERIAL_LABELS_VI: Record<
  HeartMaterialId,
  { label: string; hint: string }
> = {
  velvet: { label: 'Nhung', hint: 'Lớp nhung đỏ mềm' },
  gold: { label: 'Vàng nung', hint: 'Ánh kim loại chải xước' },
  glass: { label: 'Thủy tinh Murano', hint: 'Pha lê quang học cắt' },
  porcelain: { label: 'Sứ men', hint: 'Bề mặt tráng men bóng' },
  satin: { label: 'Lụa chần bông', hint: 'Họa tiết quả trám' },
};

export const COLOR_LABELS_VI: Record<HeartColorId, string> = {
  ruby: 'Đỏ Ruby',
  gold: 'Vàng kim',
  blush: 'Hồng thạch anh',
  plum: 'Tím mận',
  ivory: 'Trắng ngọc trai',
  obsidian: 'Đen huyền',
};

export const FRAME_LABELS_VI: Record<HeartFrameId, string> = {
  arch: 'Cổng vòm La Mã',
  halo: 'Hào quang vàng',
  laurel: 'Vòng nguyệt quế',
  none: 'Nguyên bản',
};

export const CHARM_LABELS_VI: Record<HeartCharmId, string> = {
  seal: 'Con dấu sáp',
  arrow: 'Mũi tên Cupid',
  pearls: 'Vòng ngọc trai',
  ribbon: 'Ruy băng lụa',
  wings: 'Đôi cánh vàng',
  keyhole: 'Ổ khóa mề đay',
};

export function getStoryChapters(locale: UiLocale): StoryChapter[] {
  return locale === 'vi' ? STORY_CHAPTERS_VI : STORY_CHAPTERS;
}

export function getColorHex(id: HeartColorId): string {
  return COLOR_OPTIONS.find((c) => c.id === id)?.hex ?? '#9f1734';
}
