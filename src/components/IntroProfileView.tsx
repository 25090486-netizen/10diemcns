import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import {
  BookOpen,
  GraduationCap,
  Hash,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import type { UiLocale } from '../types/valentime';
import { assetUrl } from '../utils/assetUrl';

const POSES_KEY = 'valentime_intro_poses_v2';

export interface IntroPoseItem {
  id: string;
  image: string;
  titleVi: string;
  titleEn: string;
  contentVi: string;
  contentEn: string;
  slot:
    | 'left-top'
    | 'left-upper'
    | 'left-lower'
    | 'left-bottom'
    | 'right-top'
    | 'right-upper'
    | 'right-lower'
    | 'right-bottom';
  rotateDeg: number;
  posture: 'standing' | 'reclining' | 'floating';
}

const DEFAULT_POSES: IntroPoseItem[] = [
  {
    id: 'pose-1',
    image: '/assets/aistudio/intro_pose_1.png',
    titleVi: 'Chân dung',
    titleEn: 'Portrait',
    contentVi:
      'Một phiên bản dịu dàng nhưng kiêu hãnh của chính mình — luôn biết giữ nét riêng giữa ánh đèn rực rỡ.',
    contentEn:
      'A gentle yet poised version of myself — always keeping an unmistakable spark beneath the glow.',
    slot: 'left-top',
    rotateDeg: -3,
    posture: 'floating',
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
    slot: 'left-upper',
    rotateDeg: 2,
    posture: 'standing',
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
    slot: 'left-lower',
    rotateDeg: 2.5,
    posture: 'floating',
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
    slot: 'left-bottom',
    rotateDeg: -3,
    posture: 'reclining',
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
    slot: 'right-top',
    rotateDeg: 3,
    posture: 'floating',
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
    slot: 'right-upper',
    rotateDeg: -2,
    posture: 'standing',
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
    slot: 'right-lower',
    rotateDeg: -2.5,
    posture: 'floating',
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
    slot: 'right-bottom',
    rotateDeg: 3,
    posture: 'reclining',
  },
];

const BASIC_PROFILE = {
  fullName: 'Nguyễn Thị Phương Anh',
  studentId: '25090486',
  major: 'Quản trị thương hiệu',
  className: '25TH2',
  school: 'Khoa học Liên ngành và Nghệ thuật - ĐHQGHN',
} as const;

const COPY = {
  vi: {
    eyebrow: 'Hồ sơ cá nhân',
    sectionTitle: 'Thông tin cơ bản',
    nameLabel: 'Họ và tên',
    studentIdLabel: 'MSV',
    majorLabel: 'Ngành học',
    classLabel: 'Lớp',
    schoolLabel: 'Trường',
    hint: 'Chạm từng chân dung hai bên để khám phá thêm câu chuyện riêng',
    badge: 'Góc của mình',
    close: 'Đóng',
  },
  en: {
    eyebrow: 'Personal Profile',
    sectionTitle: 'Basic Information',
    nameLabel: 'Full Name',
    studentIdLabel: 'Student ID',
    majorLabel: 'Major',
    classLabel: 'Class',
    schoolLabel: 'School',
    hint: 'Select any portrait on either side to read its personal note',
    badge: 'My Story',
    close: 'Close',
  },
} as const;

function loadSavedPoses(): IntroPoseItem[] {
  try {
    const raw = window.localStorage.getItem(POSES_KEY);
    if (!raw) return DEFAULT_POSES;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_POSES;
    return parsed.filter(
      (item): item is IntroPoseItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as IntroPoseItem).id === 'string' &&
        typeof (item as IntroPoseItem).image === 'string',
    );
  } catch {
    return DEFAULT_POSES;
  }
}

interface IntroProfileViewProps {
  locale: UiLocale;
}

export function IntroProfileView({ locale }: IntroProfileViewProps) {
  const t = COPY[locale];
  const [poses] = useState<IntroPoseItem[]>(loadSavedPoses);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedPose = useMemo(
    () => poses.find((p) => p.id === selectedId) ?? null,
    [poses, selectedId],
  );

  const leftPoses = useMemo(
    () => poses.filter((p) => p.slot.startsWith('left')).slice(0, 4),
    [poses],
  );
  const rightPoses = useMemo(
    () => poses.filter((p) => p.slot.startsWith('right')).slice(0, 4),
    [poses],
  );

  // Close open story bubble with Escape
  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const renderPoseCard = (
    pose: IntroPoseItem,
    idx: number,
    side: 'left' | 'right',
  ) => {
    const isSelected = pose.id === selectedId;
    const title = locale === 'vi' ? pose.titleVi : pose.titleEn;
    const floatClass = idx % 2 === 0 ? 'pose-float-a' : 'pose-float-b';
    const staggerClass =
      idx % 2 === 1 ? 'lg:translate-y-6' : 'lg:-translate-y-1';
    const style = {
      '--pose-rot': `${pose.rotateDeg}deg`,
      animationDelay: `${(idx * 0.6 + (side === 'right' ? 0.35 : 0)).toFixed(2)}s`,
    } as CSSProperties;

    return (
      <div
        key={pose.id}
        style={style}
        className={`group relative flex flex-col items-center ${staggerClass} ${floatClass} transition-transform duration-300 ${
          isSelected ? 'z-30 scale-[1.07]' : 'z-20 hover:z-30 hover:scale-[1.04]'
        }`}
      >
        {/* Soft luminous aura behind each portrait */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-2.5 rounded-full transition-opacity duration-300 ${
            isSelected ? 'opacity-100' : 'opacity-60 group-hover:opacity-95'
          }`}
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(255,218,224,0.34) 0%, rgba(230,184,92,0.18) 44%, transparent 74%)',
          }}
        />

        {/* Feathered 3D-tilted portrait */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(isSelected ? null : pose.id);
          }}
          style={{ perspective: '680px' }}
          className="relative w-[116px] h-[148px] sm:w-[126px] sm:h-[160px] xl:w-[138px] xl:h-[176px] portrait-3d-shadow cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
          aria-label={title}
          aria-expanded={isSelected}
        >
          <img
            src={assetUrl(pose.image)}
            alt={title}
            draggable={false}
            style={{
              transform: isSelected
                ? 'rotateY(0deg) translateZ(14px)'
                : side === 'left'
                  ? 'rotateY(8deg)'
                  : 'rotateY(-8deg)',
            }}
            className={`w-full h-full object-cover object-top portrait-feather-mask transition-all duration-300 ${
              isSelected
                ? 'brightness-[1.12] contrast-[1.14] saturate-[1.22]'
                : 'brightness-[1.04] contrast-[1.10] saturate-[1.16] group-hover:brightness-[1.10] group-hover:contrast-[1.15]'
            }`}
          />
        </button>

        {/* Caption chip */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(isSelected ? null : pose.id);
          }}
          className={`relative -mt-2.5 px-3.5 py-1 text-[11.5px] font-medium tracking-wide whitespace-nowrap cursor-pointer transition-all smoke-chip-surface rounded-[58%_42%_52%_48%/48%_56%_44%_52%] ${
            isSelected
              ? 'text-[#fff7e2] border-[#f5d896] scale-105'
              : 'text-[#fff3e4] hover:text-[#f5d896]'
          }`}
          style={{ textShadow: '0 1px 6px rgba(4, 0, 2, 0.95)' }}
        >
          {title}
        </button>
      </div>
    );
  };

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="fixed inset-x-0 top-[76px] bottom-0 z-10 overflow-y-auto lg:overflow-hidden dock-scroll"
    >
      {/* Ambient soft mist wisps framing the central 3D heart */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-16 top-[18%] w-[36vw] h-[58vh] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240,192,205,0.12) 0%, rgba(230,184,92,0.04) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute -right-16 top-[18%] w-[36vw] h-[58vh] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240,192,205,0.12) 0%, rgba(230,184,92,0.04) 45%, transparent 72%)',
          }}
        />
      </div>

      {/* Balanced 3-column editorial stage on desktop; stacked card-first layout on mobile/tablet */}
      <div className="relative w-full min-h-full lg:h-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-16 lg:pb-11 flex flex-col lg:grid lg:grid-cols-[minmax(250px,1fr)_minmax(390px,490px)_minmax(250px,1fr)] gap-6 lg:gap-4 items-center">
        {/* LEFT WING (desktop): 2×2 neatly balanced portraits */}
        <div className="hidden lg:grid grid-cols-2 gap-x-5 gap-y-9 justify-items-center items-center self-center w-full max-w-[330px] justify-self-center">
          {leftPoses.map((pose, idx) => renderPoseCard(pose, idx, 'left'))}
        </div>

        {/* CENTER COLUMN: clear sky for 3D heart + always-visible Basic Info Card */}
        <div className="relative z-20 w-full max-w-[490px] lg:h-full flex flex-col items-center justify-end gap-3.5">
          {/* Selected pose story bubble floats right above the Basic Info Card, never hiding it */}
          {selectedPose && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="hidden lg:block w-full max-w-[380px] smoke-popover-in z-30"
            >
              <div className="smoke-bubble-surface relative px-6 py-4 text-center">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label={t.close}
                  className="absolute top-3 right-3.5 w-6 h-6 rounded-full flex items-center justify-center text-[#f8f1e7]/80 hover:text-[#fff4da] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#f5d896]/95 mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{t.badge}</span>
                </div>

                <h3
                  className="font-display text-[26px] font-semibold text-[#fff9f0] leading-tight mb-1"
                  style={{ textShadow: '0 2px 12px rgba(4, 0, 2, 0.9)' }}
                >
                  {locale === 'vi' ? selectedPose.titleVi : selectedPose.titleEn}
                </h3>

                <p
                  className="text-[13px] leading-relaxed text-[#f6eadf]"
                  style={{ textShadow: '0 1px 10px rgba(4, 0, 2, 0.95)' }}
                >
                  {locale === 'vi'
                    ? selectedPose.contentVi
                    : selectedPose.contentEn}
                </p>
              </div>
            </div>
          )}

          {/* Always-visible Student Basic Info Card */}
          <article
            onClick={(e) => e.stopPropagation()}
            className="atelier-board-surface atelier-board-in w-full px-5 sm:px-6 py-4 sm:py-5 relative"
          >
            {/* Subtle corner antique gold hairlines */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-[#e6b85c]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-[#e6b85c]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-[#e6b85c]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-[#e6b85c]/55"
            />

            <header className="text-center pb-3 mb-3 border-b border-[#e6b85c]/22">
              <div className="inline-flex items-center justify-center gap-1.5 text-[10.5px] tracking-[0.22em] uppercase text-[#e6b85c] mb-1">
                <Sparkles className="w-3 h-3" />
                <span>{t.eyebrow}</span>
              </div>
              <h2 className="font-display text-[32px] sm:text-[36px] font-semibold text-[#fff6eb] leading-[1.08]">
                {BASIC_PROFILE.fullName}
              </h2>
            </header>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 text-[13px]">
              {/* Họ và tên */}
              <div className="sm:col-span-2 flex items-start gap-2.5 pb-2 border-b border-[#e6b85c]/12">
                <User className="w-3.5 h-3.5 text-[#e6b85c] mt-0.5 shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-2 min-w-0 flex-1">
                  <dt className="text-[11.5px] tracking-wide text-[#c8b6a6] shrink-0">
                    {t.nameLabel}:
                  </dt>
                  <dd className="font-medium text-[#fff5ea] leading-snug">
                    {BASIC_PROFILE.fullName}
                  </dd>
                </div>
              </div>

              {/* MSV */}
              <div className="flex items-start gap-2.5 pb-2 border-b border-[#e6b85c]/12">
                <Hash className="w-3.5 h-3.5 text-[#e6b85c] mt-0.5 shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-2 min-w-0 flex-1">
                  <dt className="text-[11.5px] tracking-wide text-[#c8b6a6] shrink-0">
                    {t.studentIdLabel}:
                  </dt>
                  <dd className="font-semibold text-[#fae3a8] tabular-nums leading-snug">
                    {BASIC_PROFILE.studentId}
                  </dd>
                </div>
              </div>

              {/* Lớp */}
              <div className="flex items-start gap-2.5 pb-2 border-b border-[#e6b85c]/12">
                <Users className="w-3.5 h-3.5 text-[#e6b85c] mt-0.5 shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-2 min-w-0 flex-1">
                  <dt className="text-[11.5px] tracking-wide text-[#c8b6a6] shrink-0">
                    {t.classLabel}:
                  </dt>
                  <dd className="font-medium text-[#fff5ea] leading-snug">
                    {BASIC_PROFILE.className}
                  </dd>
                </div>
              </div>

              {/* Ngành học */}
              <div className="sm:col-span-2 flex items-start gap-2.5 pb-2 border-b border-[#e6b85c]/12">
                <BookOpen className="w-3.5 h-3.5 text-[#e6b85c] mt-0.5 shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-2 min-w-0 flex-1">
                  <dt className="text-[11.5px] tracking-wide text-[#c8b6a6] shrink-0">
                    {t.majorLabel}:
                  </dt>
                  <dd className="font-medium text-[#fff5ea] leading-snug">
                    {BASIC_PROFILE.major}
                  </dd>
                </div>
              </div>

              {/* Trường */}
              <div className="sm:col-span-2 flex items-start gap-2.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#e6b85c] mt-0.5 shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-2 min-w-0 flex-1">
                  <dt className="text-[11.5px] tracking-wide text-[#c8b6a6] shrink-0">
                    {t.schoolLabel}:
                  </dt>
                  <dd className="font-medium text-[#fff5ea] leading-snug">
                    {BASIC_PROFILE.school}
                  </dd>
                </div>
              </div>
            </dl>
          </article>
        </div>

        {/* RIGHT WING (desktop): 2×2 neatly balanced portraits */}
        <div className="hidden lg:grid grid-cols-2 gap-x-5 gap-y-9 justify-items-center items-center self-center w-full max-w-[330px] justify-self-center">
          {rightPoses.map((pose, idx) => renderPoseCard(pose, idx, 'right'))}
        </div>

        {/* MOBILE & TABLET: Clean grid of all 8 portraits below the Basic Info Card */}
        <div className="grid lg:hidden grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-8 justify-items-center w-full pt-2">
          {poses.map((pose, idx) =>
            renderPoseCard(
              pose,
              idx,
              pose.slot.startsWith('left') ? 'left' : 'right',
            ),
          )}
        </div>
      </div>

      {/* Mobile/tablet story popover */}
      {selectedPose && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="lg:hidden fixed left-1/2 -translate-x-1/2 bottom-10 z-40 w-[min(360px,92vw)] smoke-popover-in"
        >
          <div className="smoke-bubble-surface relative px-6 py-5 text-center">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label={t.close}
              className="absolute top-3 right-3.5 w-6 h-6 rounded-full flex items-center justify-center text-[#f8f1e7]/80 hover:text-[#fff4da] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#f5d896]/95 mb-1">
              <Sparkles className="w-3 h-3" />
              <span>{t.badge}</span>
            </div>
            <h3
              className="font-display text-[26px] font-semibold text-[#fff9f0] leading-tight mb-1.5"
              style={{ textShadow: '0 2px 12px rgba(4, 0, 2, 0.9)' }}
            >
              {locale === 'vi' ? selectedPose.titleVi : selectedPose.titleEn}
            </h3>
            <p
              className="text-[13px] leading-relaxed text-[#f6eadf]"
              style={{ textShadow: '0 1px 10px rgba(4, 0, 2, 0.95)' }}
            >
              {locale === 'vi' ? selectedPose.contentVi : selectedPose.contentEn}
            </p>
          </div>
        </div>
      )}

      {/* Quiet bottom viewing hint */}
      <div className="pointer-events-none fixed bottom-3 inset-x-0 z-20 flex items-center justify-center px-4">
        <span
          className="text-[11.5px] text-[#e6d8ca]/85 tracking-wide text-center"
          style={{ textShadow: '0 1px 10px rgba(8, 1, 5, 0.95)' }}
        >
          {t.hint}
        </span>
      </div>
    </section>
  );
}
