import { useEffect, useRef, useState } from 'react';
import { Check, Download, Globe, Heart, Loader2 } from 'lucide-react';
import { getStoryChapters, type UiLocale } from '../types/valentime';

export type PdfExportStatus = 'idle' | 'saving' | 'saved';

interface TopNavProps {
  activeChapter: number;
  isSharedMode: boolean;
  showIntro: boolean;
  showLessons: boolean;
  locale: UiLocale;
  commentOpen: boolean;
  pdfStatus: PdfExportStatus;
  onGoHome: () => void;
  onSelectIntro: () => void;
  onSelectLessons: () => void;
  onSelectChapter: (index: number) => void;
  onToggleComment: () => void;
  onSelectLocale: (locale: UiLocale) => void;
  onExportPdf: () => void;
}

const LOCALE_CHOICES: { id: UiLocale; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'vi', label: 'Tiếng Việt', short: 'VI' },
];

export function TopNav({
  activeChapter,
  isSharedMode,
  showIntro,
  showLessons,
  locale,
  commentOpen,
  pdfStatus,
  onGoHome,
  onSelectIntro,
  onSelectLessons,
  onSelectChapter,
  onToggleComment,
  onSelectLocale,
  onExportPdf,
}: TopNavProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const navChapters = getStoryChapters(locale).slice(0, 4);
  const commentLabel = locale === 'vi' ? 'Nhận xét' : 'Comment';
  const lessonsLabel = locale === 'vi' ? 'Bài học' : 'Lessons';
  const lessonsTitle =
    locale === 'vi'
      ? 'Rút kinh nghiệm & Bài học nhận được'
      : 'Reflections & Lessons Learned';
  const pdfLabel =
    pdfStatus === 'saving'
      ? locale === 'vi'
        ? 'Đang tạo...'
        : 'Saving...'
      : pdfStatus === 'saved'
        ? locale === 'vi'
          ? 'Đã tải'
          : 'Saved'
        : 'PDF';
  const isHomeActive =
    !isSharedMode && !showIntro && !showLessons && activeChapter === 0;

  useEffect(() => {
    if (!langMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(e.target as Node)
      ) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [langMenuOpen]);

  return (
    <header className="fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-4 md:gap-8 px-5 md:px-10 py-5 border-b border-[#e6b85c]/15 bg-[#120409]/70">
      {/* Zone 1: Heart Icon + Home */}
      <button
        type="button"
        onClick={onGoHome}
        aria-current={isHomeActive ? 'page' : undefined}
        className={`inline-flex items-center gap-2 font-display text-2xl font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
          isHomeActive
            ? 'text-[#fae3a8]'
            : 'text-[#f8f1e7] hover:text-[#f5d896]'
        }`}
      >
        <Heart
          className="w-5 h-5 fill-[#c22042] text-[#e6b85c] shrink-0"
          strokeWidth={1.6}
        />
        <span>Home</span>
      </button>

      {/* Zone 2: Clean single-line navigation links with clear active highlight */}
      <nav
        aria-label={locale === 'vi' ? 'Điều hướng chính' : 'Primary navigation'}
        className="hidden md:flex items-center gap-1 lg:gap-2 text-[13px] tracking-wide"
      >
        {navChapters.map((chapter) => {
          const isActive =
            !isSharedMode &&
            !showLessons &&
            (chapter.index === 0
              ? showIntro
              : !showIntro && activeChapter === chapter.index);
          const isLessonsActive = !isSharedMode && showLessons;
          return (
            <div key={chapter.id} className="contents">
              <button
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() =>
                  chapter.index === 0
                    ? onSelectIntro()
                    : onSelectChapter(chapter.index)
                }
                className={`relative px-3 lg:px-4 py-1.5 border whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                  isActive
                    ? 'border-[#e6b85c]/70 bg-[#e6b85c]/18 text-[#fae3a8] font-semibold shadow-[0_0_18px_rgba(230,184,92,0.22)]'
                    : 'border-transparent text-[#c8b6a6] hover:text-[#f8f1e7] hover:bg-[#e6b85c]/8'
                }`}
              >
                {chapter.navLabel}
                {isActive && (
                  <span className="absolute left-2 right-2 bottom-0 h-[2px] bg-[#e6b85c]" />
                )}
              </button>

              {chapter.index === 2 && (
                <button
                  type="button"
                  title={lessonsTitle}
                  aria-current={isLessonsActive ? 'page' : undefined}
                  onClick={onSelectLessons}
                  className={`relative px-3 lg:px-4 py-1.5 border whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                    isLessonsActive
                      ? 'border-[#e6b85c]/70 bg-[#e6b85c]/18 text-[#fae3a8] font-semibold shadow-[0_0_18px_rgba(230,184,92,0.22)]'
                      : 'border-transparent text-[#c8b6a6] hover:text-[#f8f1e7] hover:bg-[#e6b85c]/8'
                  }`}
                >
                  {lessonsLabel}
                  {isLessonsActive && (
                    <span className="absolute left-2 right-2 bottom-0 h-[2px] bg-[#e6b85c]" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </nav>

      {/* Zone 3: PDF export + language icon selector + Comment / Nhận xét button */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onExportPdf}
          disabled={pdfStatus === 'saving'}
          title={
            locale === 'vi'
              ? 'Tải toàn bộ trang web dạng PDF'
              : 'Download full portfolio as PDF'
          }
          aria-label={
            locale === 'vi'
              ? 'Tải toàn bộ trang web dạng PDF'
              : 'Download full portfolio as PDF'
          }
          className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-[#d7c6b8] hover:text-[#f5d896] border border-[#e6b85c]/25 hover:border-[#e6b85c]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
        >
          {pdfStatus === 'saving' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e6b85c] shrink-0" />
          ) : pdfStatus === 'saved' ? (
            <Check className="w-3.5 h-3.5 text-[#f5d896] shrink-0" />
          ) : (
            <Download className="w-3.5 h-3.5 shrink-0" />
          )}
          <span className="hidden sm:inline">{pdfLabel}</span>
        </button>

        <div ref={langMenuRef} className="relative">
          <button
            type="button"
            aria-label={locale === 'vi' ? 'Chọn ngôn ngữ' : 'Select language'}
            aria-haspopup="menu"
            aria-expanded={langMenuOpen}
            onClick={() => setLangMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[12px] font-medium text-[#d7c6b8] hover:text-[#f5d896] border border-[#e6b85c]/25 hover:border-[#e6b85c]/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{locale.toUpperCase()}</span>
          </button>

          {langMenuOpen && (
            <div
              role="menu"
              aria-label={locale === 'vi' ? 'Ngôn ngữ' : 'Language'}
              className="absolute right-0 mt-2 w-36 bg-[#16050c]/96 border border-[#e6b85c]/32 py-1 z-40"
            >
              {LOCALE_CHOICES.map((choice) => {
                const selected = locale === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    onClick={() => {
                      onSelectLocale(choice.id);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-[12.5px] transition-colors cursor-pointer whitespace-nowrap ${
                      selected
                        ? 'text-[#f5d896] bg-[#2a0c17] font-medium'
                        : 'text-[#d7c6b8] hover:text-[#f8f1e7] hover:bg-[#220912]'
                    }`}
                  >
                    <span>{choice.label}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-expanded={commentOpen}
          onClick={onToggleComment}
          className={`px-4 sm:px-5 py-2 text-[13px] font-medium tracking-wide border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
            commentOpen
              ? 'border-[#e6b85c] bg-[#e6b85c] text-[#14040a]'
              : 'border-[#e6b85c]/55 text-[#f5d896] hover:bg-[#e6b85c] hover:text-[#14040a]'
          }`}
        >
          {commentLabel}
        </button>
      </div>
    </header>
  );
}
