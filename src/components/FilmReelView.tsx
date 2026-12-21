import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { Calendar, Camera, Film, X } from 'lucide-react';
import type { UiLocale } from '../types/valentime';
import { assetUrl } from '../utils/assetUrl';
import {
  loadFilmMemories,
  type FilmFilterId,
  type StoredFilmMemory,
} from '../utils/filmStorage';

interface FilmReelViewProps {
  locale: UiLocale;
}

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
      'Những khung hình riêng biệt mang sắc màu hoài niệm — nhấn vào từng tấm film để xem trọn vẹn khoảnh khắc và lời nhắn.',
    hint: 'Di chuột để nghiêng nhẹ cuộn phim · Nhấn từng khung để phóng to',
    modalLabel: 'Khung Hình Kỷ Niệm',
    close: 'Đóng',
  },
  en: {
    eyebrow: 'Experience · 35mm Reel',
    title: 'Memory Film Reel',
    subtitle:
      'Distinct nostalgic frames capturing timeless moments — click any frame to view the full memory and story.',
    hint: 'Move cursor for gentle tilt · Click any frame to view',
    modalLabel: 'Memory Frame',
    close: 'Close',
  },
} as const;

export function FilmReelView({ locale }: FilmReelViewProps) {
  const t = COPY[locale];
  const isVi = locale === 'vi';

  const [memories, setMemories] = useState<StoredFilmMemory[]>(() =>
    DEFAULT_MEMORIES.map((m) => ({ ...m, imageBlob: null, updatedAt: Date.now() })),
  );
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const stripRef = useRef<HTMLDivElement | null>(null);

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

  const selectedMemory = useMemo(
    () => memories.find((m) => m.id === selectedId) ?? null,
    [memories, selectedId],
  );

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

      {/* Read-only 35mm Vintage Film Strip */}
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
              const filterClass = FILTER_CLASS_MAP[mem.filter] ?? 'film-filter-warm';

              return (
                <article key={mem.id} className="flex flex-col min-w-0">
                  <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.18em] text-[#e0b26c]/80 mb-1.5 px-0.5">
                    <span>{frameNo}A</span>
                    <span>ROSE ERA 400</span>
                    <span className="tabular-nums">{mem.dateStamp.slice(0, 4)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedId(mem.id)}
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

                    <span className="film-date-imprint pointer-events-none absolute bottom-2 right-2.5 text-[11px] tracking-[0.12em]">
                      {mem.dateStamp}
                    </span>
                  </button>

                  <div className="mt-2.5 px-0.5 flex flex-col gap-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-[19px] font-medium text-[#f8ead6] truncate">
                        {title}
                      </span>
                      <span className="text-[10px] font-mono text-[#d6a965]/75 shrink-0 tabular-nums">
                        {mem.dateStamp.replace(/\s/g, '')}
                      </span>
                    </div>
                    <p className="text-[11.5px] leading-snug text-[#cbb49d]/90 line-clamp-2">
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
          className="text-[11.5px] text-[#cbb7a6]/85 tracking-wide"
          style={{ textShadow: '0 1px 10px rgba(8, 1, 5, 0.95)' }}
        >
          {t.hint}
        </span>
      </div>

      {/* Read-only Memory Light-Table Viewer Modal */}
      {selectedMemory && (
        <div
          onClick={() => setSelectedId(null)}
          onWheel={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0407]/84 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[680px] rounded-2xl bg-[#1a0d0d] border border-[#d6aa60]/36 shadow-[0_28px_80px_rgba(0,0,0,0.78)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#d6aa60]/18">
              <div className="inline-flex items-center gap-2 text-[11.5px] font-mono tracking-[0.16em] uppercase text-[#e6b85c]">
                <Film className="w-3.5 h-3.5" />
                <span>{t.modalLabel}</span>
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

            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="relative aspect-[3/2] w-full bg-[#1e1210] border border-[#d6aa60]/28 overflow-hidden">
                {getMemoryImageSrc(selectedMemory) && (
                  <img
                    src={getMemoryImageSrc(selectedMemory)!}
                    alt={isVi ? selectedMemory.titleVi : selectedMemory.titleEn}
                    className={`w-full h-full object-cover ${
                      FILTER_CLASS_MAP[selectedMemory.filter] ?? 'film-filter-warm'
                    }`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 film-grain-overlay"
                />
                <span className="film-date-imprint pointer-events-none absolute bottom-2.5 right-3 text-[13px] tracking-[0.14em]">
                  {selectedMemory.dateStamp}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 px-0.5">
                <h3 className="font-display text-3xl font-medium text-[#fff4e2]">
                  {isVi ? selectedMemory.titleVi : selectedMemory.titleEn}
                </h3>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-mono text-[#ffb85c]/90">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{selectedMemory.dateStamp}</span>
                </span>
              </div>

              <p className="text-[14px] leading-relaxed text-[#e6d8ca] px-0.5">
                {isVi ? selectedMemory.noteVi : selectedMemory.noteEn}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
