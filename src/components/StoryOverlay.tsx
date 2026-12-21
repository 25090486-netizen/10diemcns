import {
  ArrowRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getStoryChapters, type UiLocale } from '../types/valentime';
import { ContactInfoView } from './ContactInfoView';
import { ExercisesView } from './ExercisesView';
import { FilmReelView } from './FilmReelView';

interface StoryOverlayProps {
  activeChapter: number;
  audioEnabled: boolean;
  locale: UiLocale;
  onSelectChapter: (index: number) => void;
  onToggleAudio: () => void;
}

export function StoryOverlay({
  activeChapter,
  audioEnabled,
  locale,
  onSelectChapter,
  onToggleAudio,
}: StoryOverlayProps) {
  const chapters = getStoryChapters(locale);
  const chapter = chapters[activeChapter];
  if (!chapter || activeChapter === 4) return null;

  const isHero = activeChapter === 0;
  const isExperience = activeChapter === 1;
  const isExercises = activeChapter === 2;
  const isContact = activeChapter === 3;
  const isVi = locale === 'vi';

  return (
    <>
      {/* Main Content Area */}
      {isExercises ? (
        <ExercisesView locale={locale} />
      ) : isExperience ? (
        <FilmReelView locale={locale} />
      ) : isContact ? (
        <ContactInfoView
          locale={locale}
          onGoCreateHeart={() => onSelectChapter(4)}
        />
      ) : isHero ? (
        <section className="pointer-events-none fixed inset-x-0 bottom-20 z-10 flex flex-col items-center px-6 text-center">
          <div className="pointer-events-auto max-w-xl bg-gradient-to-t from-[#120409]/85 via-[#120409]/55 to-transparent px-6 py-4">
            <div className="text-[12px] tracking-[0.2em] text-[#e6b85c] mb-2">
              {chapter.eyebrow}
            </div>
            <h1
              className="font-sans text-4xl sm:text-6xl md:text-[68px] font-light tracking-[0.06em] text-[#fff6eb] leading-[1.04] mb-3.5"
              style={{
                textWrap: 'balance',
                textShadow: '0 6px 32px rgba(8, 1, 5, 0.72)',
              }}
            >
              {chapter.title}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#dfd0c2] max-w-md mx-auto mb-6">
              {chapter.body}
            </p>
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => onSelectChapter(4)}
                className="inline-flex items-center gap-2 px-7 py-2.5 text-[13.5px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f8f1e7]"
              >
                <span>{isVi ? 'Tạo trái tim' : 'Create Heart'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {/* Quiet bottom bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-between px-6 md:px-10 py-4 bg-gradient-to-t from-[#120409]/92 to-transparent pointer-events-none">
        <button
          type="button"
          onClick={onToggleAudio}
          className="pointer-events-auto inline-flex items-center gap-2 text-[12px] tracking-wide text-[#c8b6a6] hover:text-[#f5d896] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {audioEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#e6b85c]" />
              <span>{isVi ? 'Bật âm thanh' : 'Sound On'}</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4" />
              <span>{isVi ? 'Tắt âm thanh' : 'Sound Off'}</span>
            </>
          )}
        </button>

        <div className="hidden sm:block text-[12px] text-[#a58f80] whitespace-nowrap">
          {isExercises
            ? isVi
              ? 'Chọn ô 01–07'
              : 'Select box 01–07'
            : isExperience
              ? isVi
                ? 'Di chuột để nghiêng nhẹ · Nhấn từng khung để xem kỷ niệm'
                : 'Move cursor to tilt · Click any frame to view'
              : isVi
                ? 'Cuộn hoặc dùng phím mũi tên'
                : 'Scroll or use arrow keys'}
        </div>
      </footer>
    </>
  );
}
