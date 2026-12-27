import { useRef } from 'react';
import { BookOpen, Feather, Sparkles } from 'lucide-react';
import type { UiLocale } from '../types/valentime';
import {
  REFLECTION_LETTER,
  SEVEN_LESSONS,
  SUMMARY_PILLARS,
} from '../data/lessons';

interface LessonsViewProps {
  locale: UiLocale;
}

const COPY = {
  vi: {
    eyebrow: 'Tâm thư & Chiêm nghiệm học phần',
    heading: 'Rút Kinh Nghiệm & Bài Học Nhận Được',
    sub: 'Không chỉ lưu lại hình ảnh hay tệp bài tập, đây là nơi mình ghi lại tâm thư, những bài học đúc kết và điều cần cải thiện sau trọn 7 bài.',
    jumpLetter: 'Tâm thư',
    jumpSeven: '7 bài học',
    jumpSummary: 'Tổng kết',
    sevenEyebrow: 'Nhìn lại từng chặng',
    sevenHeading: 'Tóm Tắt & Bài Học Sau 7 Bài',
    lessonLabel: 'Bài học nhận được',
    reflectionLabel: 'Rút kinh nghiệm',
  },
  en: {
    eyebrow: 'Reflections & Course Takeaways',
    heading: 'Reflections & Lessons Learned',
    sub: 'Beyond images and assignment files, this space gathers my personal note, key takeaways, and honest reflections after all seven assignments.',
    jumpLetter: 'Letter',
    jumpSeven: '7 Lessons',
    jumpSummary: 'Summary',
    sevenEyebrow: 'Milestone by Milestone',
    sevenHeading: 'Summary & Lessons After 7 Assignments',
    lessonLabel: 'Key Lesson',
    reflectionLabel: 'What to Improve',
  },
} as const;

export function LessonsView({ locale }: LessonsViewProps) {
  const t = COPY[locale];
  const letter = REFLECTION_LETTER[locale];
  const synthesis = SUMMARY_PILLARS[locale];

  const letterRef = useRef<HTMLDivElement | null>(null);
  const sevenRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);

  const scrollToSection = (ref: { current: HTMLDivElement | null }) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-x-0 top-[76px] bottom-[52px] z-10 overflow-y-auto dock-scroll px-5 sm:px-8 md:px-12 py-8"
    >
      <div className="max-w-[1040px] mx-auto space-y-12 pb-10">
        {/* Page Header + quick jump anchors */}
        <header className="text-center max-w-2xl mx-auto">
          <div className="text-[12px] tracking-[0.2em] uppercase text-[#e6b85c] mb-2">
            {t.eyebrow}
          </div>
          <h2
            className="font-display text-4xl sm:text-5xl font-medium text-[#fff5ea] leading-[1.06] mb-3"
            style={{ textWrap: 'balance' }}
          >
            {t.heading}
          </h2>
          <p
            className="text-[14.5px] leading-relaxed text-[#d7c6b8] mb-5"
            style={{ textWrap: 'balance' }}
          >
            {t.sub}
          </p>

          <div className="inline-flex items-center gap-2 border border-[#e6b85c]/25 bg-[#16050c]/85 p-1">
            <button
              type="button"
              onClick={() => scrollToSection(letterRef)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] text-[#e6d8ca] hover:text-[#fae3a8] hover:bg-[#e6b85c]/12 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Feather className="w-3.5 h-3.5 text-[#e6b85c]" />
              <span>{t.jumpLetter}</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(sevenRef)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] text-[#e6d8ca] hover:text-[#fae3a8] hover:bg-[#e6b85c]/12 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#e6b85c]" />
              <span>{t.jumpSeven}</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(summaryRef)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] text-[#e6d8ca] hover:text-[#fae3a8] hover:bg-[#e6b85c]/12 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#e6b85c]" />
              <span>{t.jumpSummary}</span>
            </button>
          </div>
        </header>

        {/* Section 1: Heartfelt Reflection Letter (warm parchment with crisp black ink) */}
        <div
          ref={letterRef}
          className="scroll-mt-4 max-w-[780px] mx-auto px-7 sm:px-12 py-9 sm:py-11 shadow-[0_24px_70px_rgba(4,0,3,0.62)]"
          style={{
            background:
              'linear-gradient(155deg, #f6e9d1 0%, #ebd6b4 54%, #ddc195 100%)',
            border: '2px solid rgba(155, 110, 48, 0.5)',
          }}
        >
          <div className="border border-black/15 px-5 sm:px-9 py-7 text-center">
            <div className="text-[11px] tracking-[0.22em] uppercase text-black/80 font-medium mb-2.5">
              {letter.eyebrow}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-black mb-5 leading-snug">
              {letter.heading}
            </h3>

            <p className="font-display italic text-[24px] text-black mb-4 text-left">
              {letter.salutation}
            </p>
            <div className="space-y-3.5 text-[16px] sm:text-[17px] leading-[1.75] text-black text-left font-normal">
              {letter.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="w-40 h-px bg-black/30 mx-auto my-6" />
            <p className="font-display italic text-[24px] text-black text-right">
              {letter.signOff}
            </p>
          </div>
        </div>

        {/* Section 2: Summary & Lessons After 7 Assignments */}
        <div ref={sevenRef} className="scroll-mt-4 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-[11.5px] tracking-[0.18em] uppercase text-[#e6b85c] mb-1.5">
              {t.sevenEyebrow}
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-medium text-[#fff5ea]">
              {t.sevenHeading}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SEVEN_LESSONS.map((item) => {
              const isHighlighted = item.id === 2;
              return (
                <article
                  key={item.id}
                  className={`p-5 sm:p-6 bg-[#16050c]/92 border transition-colors ${
                    item.id === 7 ? 'md:col-span-2' : ''
                  } ${
                    isHighlighted
                      ? 'border-[#e6b85c]/60 shadow-[0_0_24px_rgba(230,184,92,0.12)]'
                      : 'border-[#e6b85c]/24 hover:border-[#e6b85c]/48'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex items-center justify-center w-9 h-9 border border-[#e6b85c]/50 bg-[#e6b85c]/12 text-[13px] font-mono font-semibold text-[#fae3a8] shrink-0">
                        0{item.id}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-[0.14em] text-[#e6b85c]">
                          {item.label[locale]}
                        </div>
                        <h4 className="font-display text-[21px] sm:text-[22px] font-medium text-[#fff5ea] leading-tight">
                          {item.title[locale]}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-[#dfd0c2] mb-4">
                    {item.summary[locale]}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#e6b85c]/15">
                    <div>
                      <div className="text-[10.5px] uppercase tracking-[0.14em] text-[#f5d896] mb-1">
                        {t.lessonLabel}
                      </div>
                      <p className="text-[13px] leading-relaxed text-[#f6ede3]">
                        {item.lesson[locale]}
                      </p>
                    </div>
                    <div>
                      <div className="text-[10.5px] uppercase tracking-[0.14em] text-[#cbb7a6] mb-1">
                        {t.reflectionLabel}
                      </div>
                      <p className="text-[13px] leading-relaxed text-[#d7c6b8] italic">
                        {item.reflection[locale]}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Section 3: Overall Synthesis Pillars */}
        <div
          ref={summaryRef}
          className="scroll-mt-4 border border-[#e6b85c]/32 bg-[#16050c]/92 p-6 sm:p-8"
        >
          <div className="text-center max-w-xl mx-auto mb-7">
            <h3 className="font-display text-3xl sm:text-[34px] font-medium text-[#fae3a8] mb-2">
              {synthesis.heading}
            </h3>
            <p className="text-[13.5px] leading-relaxed text-[#d7c6b8]">
              {synthesis.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {synthesis.pillars.map((pillar) => (
              <div
                key={pillar.number}
                className="border-t border-[#e6b85c]/30 pt-4"
              >
                <div className="text-[12px] font-mono text-[#e6b85c] mb-1.5">
                  {pillar.number}
                </div>
                <h4 className="font-display text-[22px] font-medium text-[#fff5ea] mb-1.5 leading-snug">
                  {pillar.title}
                </h4>
                <p className="text-[13.5px] leading-relaxed text-[#dfd0c2]">
                  {pillar.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
