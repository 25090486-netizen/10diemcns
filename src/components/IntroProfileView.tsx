import { useMemo, useState, type CSSProperties } from 'react';
import { Sparkles, X } from 'lucide-react';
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
    rotateDeg: -5,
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
    rotateDeg: -2,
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
    rotateDeg: 3,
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
    rotateDeg: -6,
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
    rotateDeg: 5,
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
    rotateDeg: 2,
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
    rotateDeg: -3,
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
    rotateDeg: 6,
    posture: 'reclining',
  },
];

const SLOT_CLASSES: Record<IntroPoseItem['slot'], string> = {
  'left-top': 'lg:top-[11%] lg:left-[5%]',
  'left-upper': 'lg:top-[30%] lg:left-[18%]',
  'left-lower': 'lg:top-[51%] lg:left-[4%]',
  'left-bottom': 'lg:top-[69%] lg:left-[19%]',
  'right-top': 'lg:top-[10%] lg:right-[5%]',
  'right-upper': 'lg:top-[30%] lg:right-[18%]',
  'right-lower': 'lg:top-[51%] lg:right-[4%]',
  'right-bottom': 'lg:top-[69%] lg:right-[19%]',
};

const POSTURE_SIZE: Record<IntroPoseItem['posture'], string> = {
  standing: 'w-[122px] h-[186px] xl:w-[138px] xl:h-[210px]',
  reclining: 'w-[138px] h-[126px] xl:w-[154px] xl:h-[138px]',
  floating: 'w-[116px] h-[154px] xl:w-[130px] xl:h-[172px]',
};

const COPY = {
  vi: {
    hint: 'Chạm từng dáng để đọc bong bóng giới thiệu',
    badge: 'Góc của mình',
    close: 'Đóng',
  },
  en: {
    hint: 'Tap any pose to read its story bubble',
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

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedId(null);
      }}
      className="fixed inset-x-0 top-[72px] bottom-0 z-10 overflow-y-auto lg:overflow-hidden dock-scroll"
    >
      {/* Ambient soft mist wisps framing the central 3D heart */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-16 top-[20%] w-[36vw] h-[55vh] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240,192,205,0.12) 0%, rgba(230,184,92,0.04) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute -right-16 top-[20%] w-[36vw] h-[55vh] rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(240,192,205,0.12) 0%, rgba(230,184,92,0.04) 45%, transparent 72%)',
          }}
        />
      </div>

      {/* Read-only floating 3D-depth poses arranged left & right beside the 3D heart */}
      <div className="relative w-full h-full min-h-[640px] lg:min-h-0 px-5 pt-4 pb-20 lg:p-0">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-8 justify-items-center lg:block lg:w-full lg:h-full">
          {poses.map((pose, idx) => {
            const isSelected = pose.id === selectedId;
            const title = locale === 'vi' ? pose.titleVi : pose.titleEn;
            const floatClass = idx % 2 === 0 ? 'pose-float-a' : 'pose-float-b';
            const style = {
              '--pose-rot': `${pose.rotateDeg}deg`,
              animationDelay: `${(idx * 0.65).toFixed(2)}s`,
            } as CSSProperties;

            return (
              <div
                key={pose.id}
                style={style}
                className={`group relative lg:absolute flex flex-col items-center ${SLOT_CLASSES[pose.slot]} ${floatClass} transition-transform duration-300 ${
                  isSelected ? 'z-30 scale-[1.08]' : 'z-20 hover:z-30 hover:scale-[1.05]'
                }`}
              >
                {/* Soft luminous aura halo behind silhouette */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-3 rounded-full transition-opacity duration-300 ${
                    isSelected ? 'opacity-100' : 'opacity-65 group-hover:opacity-95'
                  }`}
                  style={{
                    background:
                      'radial-gradient(ellipse at center, rgba(255,218,224,0.34) 0%, rgba(230,184,92,0.18) 44%, transparent 74%)',
                  }}
                />

                {/* Vivid 3D-tilted feathered portrait pose */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(isSelected ? null : pose.id);
                  }}
                  style={{ perspective: '680px' }}
                  className={`relative ${POSTURE_SIZE[pose.posture]} portrait-3d-shadow cursor-pointer focus:outline-none`}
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
                        : pose.slot.startsWith('left')
                          ? 'rotateY(10deg)'
                          : 'rotateY(-10deg)',
                    }}
                    className={`w-full h-full object-cover object-top portrait-feather-mask transition-all duration-300 ${
                      isSelected
                        ? 'brightness-[1.10] contrast-[1.14] saturate-[1.22]'
                        : 'brightness-[1.04] contrast-[1.12] saturate-[1.18] group-hover:brightness-[1.10] group-hover:contrast-[1.16]'
                    }`}
                  />
                </button>

                {/* Richer crisp smoke/bubble caption beneath each pose */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(isSelected ? null : pose.id);
                  }}
                  className={`relative -mt-3 px-4 py-1 text-[12px] font-medium tracking-wide whitespace-nowrap cursor-pointer transition-all smoke-chip-surface rounded-[58%_42%_52%_48%/48%_56%_44%_52%] ${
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
          })}
        </div>

        {/* Read-only smoke/bubble story viewer floating below the 3D heart */}
        {selectedPose && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="fixed left-1/2 -translate-x-1/2 bottom-14 lg:bottom-[9%] z-40 w-[min(360px,90vw)]"
          >
            <div className="smoke-popover-in">
              <div className="smoke-bubble-surface smoke-bubble-drift relative px-8 py-6 text-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 left-10 w-5 h-5 rounded-full smoke-chip-surface opacity-70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 left-16 w-2.5 h-2.5 rounded-full smoke-chip-surface opacity-55"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2.5 right-12 w-4 h-4 rounded-full smoke-chip-surface opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label={t.close}
                  className="absolute top-3.5 right-4 w-6 h-6 rounded-full flex items-center justify-center text-[#f8f1e7]/80 hover:text-[#fff4da] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>

                <div className="inline-flex items-center justify-center gap-1.5 text-[10.5px] tracking-[0.2em] uppercase text-[#f5d896]/95 mb-1.5">
                  <Sparkles className="w-3 h-3" />
                  <span>{t.badge}</span>
                </div>

                <h3
                  className="font-display text-2xl sm:text-[28px] font-medium text-[#fff9f0] leading-tight mb-2"
                  style={{ textShadow: '0 2px 12px rgba(4, 0, 2, 0.9)' }}
                >
                  {locale === 'vi' ? selectedPose.titleVi : selectedPose.titleEn}
                </h3>

                <p
                  className="text-[13.5px] leading-relaxed text-[#f6eadf]"
                  style={{ textShadow: '0 1px 10px rgba(4, 0, 2, 0.95)' }}
                >
                  {locale === 'vi' ? selectedPose.contentVi : selectedPose.contentEn}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quiet bottom viewing hint */}
        <div className="pointer-events-none fixed bottom-4 inset-x-0 z-20 flex items-center justify-center px-4">
          <span
            className="text-[11.5px] text-[#e6d8ca]/85 tracking-wide text-center"
            style={{ textShadow: '0 1px 10px rgba(8, 1, 5, 0.95)' }}
          >
            {t.hint}
          </span>
        </div>
      </div>
    </section>
  );
}
