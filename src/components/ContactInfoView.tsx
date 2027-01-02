import { useState } from 'react';
import {
  ArrowRight,
  Globe,
  Mail,
  Phone,
  ScrollText,
  User,
  X,
} from 'lucide-react';
import type { UiLocale } from '../types/valentime';

const CONTACT_KEY = 'valentime_contact_info_v1';

interface ContactInfo {
  fullName: string;
  studentId: string;
  email: string;
  phone: string;
  social: string;
  note: string;
}

const DEFAULT_CONTACT: ContactInfo = {
  fullName: 'Nguyễn Thị Phương Anh',
  studentId: '25090486 - 25TH2',
  email: '25090486@vnu.edu.vn',
  phone: '',
  social: '',
  note: '',
};

const COPY = {
  vi: {
    eyebrow: 'Liên hệ & Lời nhắn',
    title: 'Thông Tin Liên Hệ',
    readLetter: 'Đọc rõ bức thư',
    createHeart: 'Tạo trái tim',
    fullNameLabel: 'Họ và tên',
    studentIdLabel: 'Mã SV / Lớp',
    emailLabel: 'Email',
    phoneLabel: 'Số điện thoại',
    socialLabel: 'Mạng xã hội',
    noteLabel: 'Lời nhắn thêm',
    emptyFallback: 'Chưa cập nhật thông tin liên hệ.',
    letterTitle: 'Bức Thư Nhỏ Gửi Thầy / Cô',
    letterSalutation: 'Kính gửi Thầy / Cô,',
    letterParagraphs: [
      'Từng góc nhỏ trong trang web này đều được em gói ghém bằng cả sự chỉn chu, lòng biết ơn và chút mơ mộng của riêng mình.',
      'Cảm ơn Thầy / Cô đã dành thời gian lắng nghe, xem qua từng trang kỷ niệm và bài tập của em. Nếu có một điều ước thật khẽ cho bài thi kết thúc học phần này, em chỉ mong công sức nhỏ bé ấy sẽ chạm được tới sự yêu mến của Thầy / Cô — và được ưu ái bằng một con điểm thật tròn trịa, rực rỡ ạ!',
    ],
    letterSign: 'Thân mến, học trò nhỏ luôn trân quý',
    close: 'Đóng',
  },
  en: {
    eyebrow: 'Contact & Letter',
    title: 'Contact Information',
    readLetter: 'Read Full Letter',
    createHeart: 'Create Heart',
    fullNameLabel: 'Full Name',
    studentIdLabel: 'Student ID / Class',
    emailLabel: 'Email',
    phoneLabel: 'Phone Number',
    socialLabel: 'Social / Link',
    noteLabel: 'Extra Note',
    emptyFallback: 'Contact details have not been added yet.',
    letterTitle: 'A Small Note to My Instructor',
    letterSalutation: 'Dear Instructor,',
    letterParagraphs: [
      'Every quiet detail across this website was crafted with care, gratitude, and a touch of my own daydreaming.',
      'Thank you sincerely for taking the time to explore my work and memories. If I may make one gentle wish for this final course project, I hope the heart poured into it shines through — and earns a warm, bright grade.',
    ],
    letterSign: 'With warm gratitude, your student',
    close: 'Close',
  },
} as const;

interface ContactInfoViewProps {
  locale: UiLocale;
  onGoCreateHeart: () => void;
}

export function ContactInfoView({
  locale,
  onGoCreateHeart,
}: ContactInfoViewProps) {
  const t = COPY[locale];
  const [info] = useState<ContactInfo>(() => {
    try {
      const raw = window.localStorage.getItem(CONTACT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ContactInfo>;
        return {
          fullName: parsed.fullName?.trim() || DEFAULT_CONTACT.fullName,
          studentId: parsed.studentId?.trim() || DEFAULT_CONTACT.studentId,
          email: parsed.email?.trim() || DEFAULT_CONTACT.email,
          phone: parsed.phone ?? DEFAULT_CONTACT.phone,
          social: parsed.social ?? DEFAULT_CONTACT.social,
          note: parsed.note ?? DEFAULT_CONTACT.note,
        };
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_CONTACT;
  });
  const [letterOpen, setLetterOpen] = useState(false);

  const hasAnyDetail = Boolean(
    info.fullName.trim() ||
      info.studentId.trim() ||
      info.email.trim() ||
      info.phone.trim() ||
      info.social.trim() ||
      info.note.trim(),
  );

  const safeHref = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (trimmed.includes('.') && !trimmed.includes(' ')) {
      return `https://${trimmed}`;
    }
    return null;
  };

  const socialLink = safeHref(info.social);

  return (
    <section
      onWheel={(e) => e.stopPropagation()}
      className="pointer-events-none fixed inset-x-0 top-[74px] bottom-[56px] z-10 flex items-center justify-end px-6 md:px-14 overflow-y-auto dock-scroll"
    >
      <div className="pointer-events-auto w-full max-w-[420px] rounded-2xl bg-[#16050c]/92 border border-[#e6b85c]/30 px-6 py-6 shadow-[0_20px_54px_rgba(4,0,3,0.62)]">
        <span className="text-[11.5px] tracking-[0.16em] uppercase text-[#e6b85c] block mb-1.5">
          {t.eyebrow}
        </span>

        <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#f8f1e7] leading-tight mb-4">
          {t.title}
        </h2>

        {!hasAnyDetail ? (
          <p className="text-[13.5px] text-[#cbb7a6] py-4 border-y border-[#e6b85c]/14">
            {t.emptyFallback}
          </p>
        ) : (
          <dl className="space-y-3 border-y border-[#e6b85c]/16 py-4">
            {info.fullName.trim() && (
              <div className="flex items-start gap-3">
                <User className="w-4 h-4 text-[#e6b85c] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-[#a99383]">
                    {t.fullNameLabel}
                  </dt>
                  <dd className="text-[14.5px] font-medium text-[#fff4e4]">
                    {info.fullName}
                  </dd>
                </div>
              </div>
            )}

            {info.studentId.trim() && (
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="w-4 h-4 text-[11px] font-mono text-[#e6b85c] shrink-0 mt-0.5 text-center"
                >
                  #
                </span>
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-[#a99383]">
                    {t.studentIdLabel}
                  </dt>
                  <dd className="text-[14px] text-[#f3e7db] font-mono">
                    {info.studentId}
                  </dd>
                </div>
              </div>
            )}

            {info.email.trim() && (
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#e6b85c] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <dt className="text-[10.5px] uppercase tracking-wider text-[#a99383]">
                    {t.emailLabel}
                  </dt>
                  <dd className="text-[14px] text-[#f3e7db] break-all">
                    <a
                      href={`mailto:${info.email.trim()}`}
                      className="hover:text-[#f5d896] transition-colors"
                    >
                      {info.email}
                    </a>
                  </dd>
                </div>
              </div>
            )}

            {info.phone.trim() && (
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#e6b85c] shrink-0 mt-0.5" />
                <div>
                  <dt className="text-[10.5px] uppercase tracking-wider text-[#a99383]">
                    {t.phoneLabel}
                  </dt>
                  <dd className="text-[14px] text-[#f3e7db] tabular-nums">
                    <a
                      href={`tel:${info.phone.trim()}`}
                      className="hover:text-[#f5d896] transition-colors"
                    >
                      {info.phone}
                    </a>
                  </dd>
                </div>
              </div>
            )}

            {info.social.trim() && (
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-[#e6b85c] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <dt className="text-[10.5px] uppercase tracking-wider text-[#a99383]">
                    {t.socialLabel}
                  </dt>
                  <dd className="text-[14px] text-[#f3e7db] break-all">
                    {socialLink ? (
                      <a
                        href={socialLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#f5d896] underline underline-offset-4 hover:text-[#fff4da] transition-colors"
                      >
                        {info.social}
                      </a>
                    ) : (
                      info.social
                    )}
                  </dd>
                </div>
              </div>
            )}

            {info.note.trim() && (
              <div className="pt-2 border-t border-[#e6b85c]/12">
                <dt className="text-[10.5px] uppercase tracking-wider text-[#a99383] mb-1">
                  {t.noteLabel}
                </dt>
                <dd className="text-[13.5px] leading-relaxed text-[#e6d8ca] italic">
                  “{info.note}”
                </dd>
              </div>
            )}
          </dl>
        )}

        <div className="flex flex-wrap items-center gap-2.5 mt-4">
          <button
            type="button"
            onClick={() => setLetterOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] text-[#f5d896] border border-[#e6b85c]/40 hover:border-[#e6b85c] hover:bg-[#e6b85c]/12 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ScrollText className="w-3.5 h-3.5" />
            <span>{t.readLetter}</span>
          </button>

          <button
            type="button"
            onClick={onGoCreateHeart}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer whitespace-nowrap ml-auto"
          >
            <span>{t.createHeart}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Crisp parchment letter reader modal */}
      {letterOpen && (
        <div
          onClick={() => setLetterOpen(false)}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0c0407]/82 p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[500px] rounded-xl px-8 py-9 text-center shadow-[0_28px_80px_rgba(0,0,0,0.75)]"
            style={{
              background:
                'linear-gradient(155deg, #f6e9d1 0%, #ebd6b4 54%, #ddc195 100%)',
              border: '2px solid rgba(155, 110, 48, 0.5)',
            }}
          >
            <button
              type="button"
              onClick={() => setLetterOpen(false)}
              aria-label={t.close}
              className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full flex items-center justify-center text-black hover:bg-black/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-[11px] tracking-[0.2em] uppercase text-black mb-3">
              {t.letterTitle}
            </div>
            <h3 className="font-display italic text-3xl text-black mb-4">
              {t.letterSalutation}
            </h3>
            <div className="space-y-3 font-display italic text-[20px] leading-relaxed text-black">
              {t.letterParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <div className="w-36 h-px bg-black/35 mx-auto my-5" />
            <p className="font-display italic text-2xl text-black">
              {t.letterSign}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
