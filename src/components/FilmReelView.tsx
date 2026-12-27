import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react';
import {
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Loader2,
  Mail,
  MessageSquare,
  Star,
  X,
} from 'lucide-react';
import type { UiLocale } from '../types/valentime';
import { assetUrl } from '../utils/assetUrl';
import { OWNER_EMAIL, sendCommentEmail } from '../utils/emailNotify';
import {
  loadFilmMemories,
  type FilmFilterId,
  type StoredFilmMemory,
} from '../utils/filmStorage';

interface FilmReelViewProps {
  locale: UiLocale;
}

interface FilmComment {
  id: string;
  author: string;
  contact?: string;
  rating: number;
  text: string;
  createdAt: string;
}

const FILM_COMMENTS_KEY = 'valentime_film_comments_v1';

const DEFAULT_MEMORIES: Omit<StoredFilmMemory, 'imageBlob' | 'updatedAt'>[] = [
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
  },
];

const FILTER_CLASS_MAP: Record<FilmFilterId, string> = {
  warm: 'film-filter-warm',
  faded: 'film-filter-faded',
  mono: 'film-filter-mono',
  original: 'film-filter-original',
};

const COPY = {
  vi: {
    eyebrow: 'Trải nghiệm · Cuộn Phim 35mm',
    title: 'Cuộn Phim Kỷ Niệm',
    subtitle:
      'Nhấn vào bất kỳ tấm film nào để lướt xem toàn bộ ảnh bằng nút mũi tên hoặc vuốt ngang, và để lại nhận xét cho từng khoảnh khắc.',
    hint: 'Di chuột nghiêng cuộn phim · Nhấn khung để lướt ảnh & bình luận',
    modalLabel: 'Khung Hình Kỷ Niệm',
    close: 'Đóng',
    prevPhoto: 'Ảnh trước',
    nextPhoto: 'Ảnh tiếp theo',
    commentsHeading: 'Nhận xét ảnh này',
    namePlaceholder: 'Tên của bạn (bắt buộc)',
    contactPlaceholder: 'Email / liên hệ (tùy chọn)',
    commentPlaceholder: 'Để lại cảm nhận về bức ảnh này...',
    submit: 'Gửi nhận xét',
    sending: 'Đang gửi...',
    emptyComments: 'Chưa có bình luận cho khung hình này.',
    errorAuthor: 'Vui lòng nhập tên để chủ trang biết ai bình luận.',
    errorText: 'Vui lòng nhập nội dung bình luận.',
    statusSent: `Đã lưu & gửi về ${OWNER_EMAIL}`,
    statusActivate: `Đã lưu! Kiểm tra ${OWNER_EMAIL} (kể cả Spam) để kích hoạt nhận email lần đầu.`,
    statusFailed: 'Đã lưu trên máy, chưa gửi được email lúc này.',
  },
  en: {
    eyebrow: 'Experience · 35mm Reel',
    title: 'Memory Film Reel',
    subtitle:
      'Click any frame to browse through every photo with arrow keys or swipe gestures, and leave a note on each memory.',
    hint: 'Move cursor to tilt · Click any frame to browse & comment',
    modalLabel: 'Memory Frame',
    close: 'Close',
    prevPhoto: 'Previous photo',
    nextPhoto: 'Next photo',
    commentsHeading: 'Comments on this photo',
    namePlaceholder: 'Your name (required)',
    contactPlaceholder: 'Your email / contact (optional)',
    commentPlaceholder: 'Share a note about this memory...',
    submit: 'Post & Notify',
    sending: 'Sending...',
    emptyComments: 'No comments for this frame yet.',
    errorAuthor: 'Please enter your name so the author knows who commented.',
    errorText: 'Please write a short comment.',
    statusSent: `Saved & emailed to ${OWNER_EMAIL}`,
    statusActivate: `Saved! Check ${OWNER_EMAIL} (including Spam) to activate email delivery once.`,
    statusFailed: 'Saved locally, but email could not be sent right now.',
  },
} as const;

function loadFilmComments(): Record<string, FilmComment[]> {
  try {
    const raw = window.localStorage.getItem(FILM_COMMENTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveFilmComments(map: Record<string, FilmComment[]>): void {
  try {
    window.localStorage.setItem(FILM_COMMENTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues
  }
}

export function FilmReelView({ locale }: FilmReelViewProps) {
  const t = COPY[locale];
  const isVi = locale === 'vi';

  const [memories, setMemories] = useState<StoredFilmMemory[]>(() =>
    DEFAULT_MEMORIES.map((m) => ({ ...m, imageBlob: null, updatedAt: Date.now() })),
  );
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, FilmComment[]>>(
    () => loadFilmComments(),
  );

  // Per-photo comment form state
  const [author, setAuthor] = useState('');
  const [contact, setContact] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  const stripRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  // Hydrate persisted memories from IndexedDB (falling back to the 4 curated defaults)
  useEffect(() => {
    let active = true;
    loadFilmMemories().then((rows) => {
      if (!active || rows.length === 0) return;
      setMemories(rows);
    });
    return () => {
      active = false;
    };
  }, []);

  // Build and clean up object URLs for stored image Blobs
  useEffect(() => {
    const nextUrls: Record<string, string> = {};
    for (const mem of memories) {
      if (mem.imageBlob) {
        nextUrls[mem.id] = URL.createObjectURL(mem.imageBlob);
      }
    }
    setBlobUrls(nextUrls);
    return () => {
      for (const url of Object.values(nextUrls)) {
        URL.revokeObjectURL(url);
      }
    };
  }, [memories]);

  const getMemoryImageSrc = useCallback(
    (mem: StoredFilmMemory): string | null =>
      blobUrls[mem.id] ?? (mem.defaultImage ? assetUrl(mem.defaultImage) : null),
    [blobUrls],
  );

  const selectedIndex = useMemo(
    () => memories.findIndex((m) => m.id === selectedId),
    [memories, selectedId],
  );
  const selectedMemory =
    selectedIndex >= 0 ? memories[selectedIndex] : null;
  const activeComments = selectedMemory
    ? commentsMap[selectedMemory.id] ?? []
    : [];

  const goToIndex = useCallback(
    (idx: number) => {
      if (memories.length === 0) return;
      const wrapped = (idx + memories.length) % memories.length;
      setSelectedId(memories[wrapped].id);
      setError('');
      setStatusMsg(null);
    },
    [memories],
  );

  // Keyboard arrow browsing while modal is open (stop propagation so App chapter doesn't change)
  useEffect(() => {
    if (!selectedMemory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.stopPropagation();
        goToIndex(selectedIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.stopPropagation();
        goToIndex(selectedIndex - 1);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [goToIndex, selectedIndex, selectedMemory]);

  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) goToIndex(selectedIndex + 1);
      else goToIndex(selectedIndex - 1);
    }
  };

  const handleStripMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = stripRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.transform = `perspective(1200px) rotateX(${(-ny * 2.2).toFixed(2)}deg) rotateY(${(nx * 2.6).toFixed(2)}deg)`;
  };

  const handleStripMouseLeave = () => {
    const el = stripRef.current;
    if (!el) return;
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
  };

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedMemory || sending) return;

    const trimmedAuthor = author.trim();
    if (!trimmedAuthor) {
      setError(t.errorAuthor);
      return;
    }
    const trimmedText = text.trim();
    if (!trimmedText) {
      setError(t.errorText);
      return;
    }

    const timestamp = new Date().toLocaleString(
      locale === 'vi' ? 'vi-VN' : 'en-US',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      },
    );

    const entry: FilmComment = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: trimmedAuthor,
      contact: contact.trim() || undefined,
      rating,
      text: trimmedText,
      createdAt: timestamp,
    };

    const nextMap = {
      ...commentsMap,
      [selectedMemory.id]: [entry, ...(commentsMap[selectedMemory.id] ?? [])],
    };
    setCommentsMap(nextMap);
    saveFilmComments(nextMap);
    setError('');
    setStatusMsg(null);
    setSending(true);

    const frameTitle = isVi ? selectedMemory.titleVi : selectedMemory.titleEn;
    const frameNo = String(selectedIndex + 1).padStart(2, '0');
    const result = await sendCommentEmail({
      section: `Trải nghiệm · Ảnh ${frameNo} (${frameTitle})`,
      author: entry.author,
      senderContact: entry.contact,
      rating: entry.rating,
      comment: entry.text,
      createdAt: entry.createdAt,
    });

    setSending(false);
    setText('');
    setAuthor('');
    setContact('');

    if (result.needsActivation) {
      setStatusMsg({ tone: 'ok', text: t.statusActivate });
    } else if (result.ok) {
      setStatusMsg({ tone: 'ok', text: t.statusSent });
    } else {
      setStatusMsg({ tone: 'warn', text: t.statusFailed });
    }
  };

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-x-0 top-[74px] bottom-[56px] z-10 flex flex-col items-center justify-center px-4 sm:px-8 overflow-y-auto dock-scroll"
    >
      {/* Poetic Header */}
      <div className="text-center px-4 mb-5 max-w-2xl">
        <div className="inline-flex items-center gap-2 text-[11.5px] tracking-[0.22em] uppercase text-[#e6b85c]/92 mb-1.5">
          <Film className="w-3.5 h-3.5" />
          <span>{t.eyebrow}</span>
        </div>
        <h2
          className="font-display text-4xl sm:text-5xl font-medium text-[#f8f1e7] leading-tight mb-2"
          style={{ textShadow: '0 4px 24px rgba(8, 1, 5, 0.88)' }}
        >
          {t.title}
        </h2>
        <p
          className="text-[13.5px] leading-relaxed text-[#dfd0c2]/90"
          style={{ textShadow: '0 2px 12px rgba(8, 1, 5, 0.9)' }}
        >
          {t.subtitle}
        </p>
      </div>

      {/* 35mm Vintage Film Strip */}
      <div
        ref={stripRef}
        onMouseMove={handleStripMouseMove}
        onMouseLeave={handleStripMouseLeave}
        className="w-full max-w-[1160px] rounded-xl overflow-hidden film-strip-body transition-transform duration-300 ease-out will-change-transform"
        style={{
          borderLeft: '1px solid rgba(214, 170, 96, 0.24)',
          borderRight: '1px solid rgba(214, 170, 96, 0.24)',
        }}
      >
        <div className="h-[22px] w-full film-sprocket-rail border-b border-[#d6aa60]/16" />

        <div className="px-4 sm:px-6 py-4 overflow-x-auto dock-scroll">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 min-w-0">
            {memories.map((mem, idx) => {
              const imgUrl = getMemoryImageSrc(mem);
              const frameNo = String(idx + 1).padStart(2, '0');
              const title = isVi ? mem.titleVi : mem.titleEn;
              const note = isVi ? mem.noteVi : mem.noteEn;
              const filterClass =
                FILTER_CLASS_MAP[mem.filter] ?? 'film-filter-warm';
              const cCount = commentsMap[mem.id]?.length ?? 0;

              return (
                <article key={mem.id} className="flex flex-col min-w-0">
                  <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-[#e0b26c]/80 mb-1.5 px-0.5">
                    <span>{frameNo}A</span>
                    <span>ROSE ERA 400</span>
                    <span className="tabular-nums">
                      {mem.dateStamp.slice(0, 4)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(mem.id);
                      setError('');
                      setStatusMsg(null);
                    }}
                    className="group relative w-full aspect-[3/2] bg-[#1e1210] border border-[#d6aa60]/28 hover:border-[#f5d896]/70 overflow-hidden text-left transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
                  >
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={title}
                        draggable={false}
                        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.06] ${filterClass}`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#cbb394]/60 bg-gradient-to-br from-[#2a1714] via-[#1c0f0e] to-[#12080a]">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 film-grain-overlay"
                    />

                    {cCount > 0 && (
                      <span className="pointer-events-none absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#120409]/80 border border-[#e6b85c]/45 text-[10.5px] text-[#fae3a8]">
                        <MessageSquare className="w-3 h-3" />
                        <span>{cCount}</span>
                      </span>
                    )}

                    <span className="film-date-imprint pointer-events-none absolute bottom-2 right-2.5 text-[11px] tracking-[0.12em]">
                      {mem.dateStamp}
                    </span>
                  </button>

                  <div className="mt-2.5 px-0.5 flex flex-col gap-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-[21px] font-medium text-[#f8ead6] truncate">
                        {title}
                      </span>
                      <span className="text-[10px] font-mono text-[#d6a965]/75 shrink-0 tabular-nums">
                        {mem.dateStamp.replace(/\s/g, '')}
                      </span>
                    </div>
                    <p className="text-[12px] leading-snug text-[#cbb49d]/90 line-clamp-2">
                      {note}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="h-[22px] w-full film-sprocket-rail border-t border-[#d6aa60]/16" />
      </div>

      {/* Quiet hint */}
      <div className="mt-4 text-center px-4">
        <span
          className="text-[12px] text-[#cbb7a6]/85 tracking-wide"
          style={{ textShadow: '0 1px 10px rgba(8, 1, 5, 0.95)' }}
        >
          {t.hint}
        </span>
      </div>

      {/* Full Carousel Light-Table Viewer + Per-Photo Comment Panel */}
      {selectedMemory && (
        <div
          onClick={() => setSelectedId(null)}
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0407]/88 p-3 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[1040px] max-h-[90vh] flex flex-col rounded-2xl bg-[#1a0d0d] border border-[#d6aa60]/36 shadow-[0_28px_80px_rgba(0,0,0,0.82)] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#d6aa60]/18 shrink-0">
              <div className="inline-flex items-center gap-2.5 text-[11.5px] font-mono tracking-[0.16em] uppercase text-[#e6b85c]">
                <Film className="w-3.5 h-3.5" />
                <span>{t.modalLabel}</span>
                <span className="text-[#cbb7a6]">
                  · {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                  {String(memories.length).padStart(2, '0')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={t.close}
                className="p-1.5 rounded-full text-[#cbb7a6] hover:text-[#fff4da] hover:bg-[#d6aa60]/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: Left Photo Carousel / Right Comments */}
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
              {/* Left: Photo viewer + prev/next + thumbnails */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="lg:col-span-7 p-4 sm:p-5 flex flex-col gap-3 lg:border-r border-[#d6aa60]/16"
              >
                <div className="relative aspect-[3/2] w-full bg-[#1e1210] border border-[#d6aa60]/28 overflow-hidden">
                  {getMemoryImageSrc(selectedMemory) && (
                    <img
                      src={getMemoryImageSrc(selectedMemory)!}
                      alt={
                        isVi ? selectedMemory.titleVi : selectedMemory.titleEn
                      }
                      className={`w-full h-full object-cover ${
                        FILTER_CLASS_MAP[selectedMemory.filter] ??
                        'film-filter-warm'
                      }`}
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 film-grain-overlay"
                  />

                  <button
                    type="button"
                    aria-label={t.prevPhoto}
                    onClick={() => goToIndex(selectedIndex - 1)}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center bg-[#120409]/72 border border-[#e6b85c]/45 text-[#fae3a8] hover:bg-[#e6b85c] hover:text-[#14040a] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label={t.nextPhoto}
                    onClick={() => goToIndex(selectedIndex + 1)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center bg-[#120409]/72 border border-[#e6b85c]/45 text-[#fae3a8] hover:bg-[#e6b85c] hover:text-[#14040a] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <span className="film-date-imprint pointer-events-none absolute bottom-2.5 right-3 text-[12px] tracking-[0.14em]">
                    {selectedMemory.dateStamp}
                  </span>
                </div>

                {/* Story text */}
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 px-0.5">
                  <h3 className="font-display text-3xl font-medium text-[#fff4e2]">
                    {isVi ? selectedMemory.titleVi : selectedMemory.titleEn}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-mono text-[#ffb85c]/90">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{selectedMemory.dateStamp}</span>
                  </span>
                </div>
                <p className="text-[13.5px] leading-relaxed text-[#e6d8ca] px-0.5">
                  {isVi ? selectedMemory.noteVi : selectedMemory.noteEn}
                </p>

                {/* Thumbnail strip for effortless jumping */}
                <div className="flex items-center gap-2 overflow-x-auto dock-scroll pt-1">
                  {memories.map((mem, idx) => {
                    const active = mem.id === selectedMemory.id;
                    const thumb = getMemoryImageSrc(mem);
                    return (
                      <button
                        key={mem.id}
                        type="button"
                        onClick={() => goToIndex(idx)}
                        className={`relative w-16 aspect-[3/2] shrink-0 overflow-hidden border transition-all cursor-pointer ${
                          active
                            ? 'border-[#e6b85c] scale-[1.04] shadow-[0_0_12px_rgba(230,184,92,0.35)]'
                            : 'border-[#d6aa60]/25 opacity-60 hover:opacity-100'
                        }`}
                      >
                        {thumb && (
                          <img
                            src={thumb}
                            alt={isVi ? mem.titleVi : mem.titleEn}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Per-Photo Comments & Email Notify */}
              <div className="lg:col-span-5 flex flex-col min-h-[260px] bg-[#14070a]/75 p-4 sm:p-5 gap-3 lg:overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[12.5px] tracking-wide text-[#e6b85c]">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>
                      {t.commentsHeading} ({activeComments.length})
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-[#a99383]">
                    <Mail className="w-3 h-3 text-[#e6b85c]" />
                    <span className="hidden sm:inline">{OWNER_EMAIL}</span>
                  </span>
                </div>

                <form
                  onSubmit={(e) => void handlePostComment(e)}
                  className="space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      maxLength={50}
                      value={author}
                      onChange={(e) => {
                        setAuthor(e.target.value);
                        if (error) setError('');
                      }}
                      placeholder={t.namePlaceholder}
                      className="w-full px-3 py-1.5 text-[12.5px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
                    />
                    <input
                      type="text"
                      maxLength={80}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder={t.contactPlaceholder}
                      className="w-full px-3 py-1.5 text-[12.5px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((v) => (
                      <button
                        key={v}
                        type="button"
                        aria-label={`${v} / 5`}
                        onClick={() => setRating(v)}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            v <= rating
                              ? 'fill-[#e6b85c] text-[#e6b85c]'
                              : 'text-[#6c5256]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={2}
                    maxLength={360}
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={t.commentPlaceholder}
                    className="w-full px-3 py-2 text-[12.5px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none resize-none"
                  />

                  {error && (
                    <div className="text-[11.5px] text-[#f29cb0]">{error}</div>
                  )}
                  {statusMsg && (
                    <div
                      className={`inline-flex items-start gap-1.5 text-[11px] leading-snug ${
                        statusMsg.tone === 'ok'
                          ? 'text-[#f5d896]'
                          : 'text-[#f29cb0]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{statusMsg.text}</span>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-[12px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                    >
                      {sending && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>{sending ? t.sending : t.submit}</span>
                    </button>
                  </div>
                </form>

                {/* Comment list */}
                <div className="flex-1 overflow-y-auto dock-scroll space-y-2.5 pt-2 border-t border-[#e6b85c]/16 max-h-[240px] lg:max-h-none">
                  {activeComments.length === 0 ? (
                    <p className="text-[12.5px] text-[#9b8577] text-center py-4">
                      {t.emptyComments}
                    </p>
                  ) : (
                    activeComments.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 bg-[#1b060e] border border-[#e6b85c]/16"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11.5px] mb-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-medium text-[#f8f1e7] truncate">
                              {c.author}
                            </span>
                            {c.contact && (
                              <span className="text-[10.5px] text-[#b9a396] truncate">
                                ({c.contact})
                              </span>
                            )}
                            <span className="text-[#e6b85c] shrink-0">
                              · {c.rating}/5
                            </span>
                          </div>
                          <span className="text-[10.5px] text-[#9b8577] shrink-0 tabular-nums">
                            {c.createdAt}
                          </span>
                        </div>
                        <p className="text-[12.5px] leading-relaxed text-[#e6d8ca] break-words">
                          {c.text}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
