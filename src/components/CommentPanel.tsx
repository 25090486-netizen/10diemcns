import { useMemo, useState, type FormEvent } from 'react';
import { Check, Loader2, Mail, Star, X } from 'lucide-react';
import { OWNER_EMAIL, sendCommentEmail } from '../utils/emailNotify';

export interface ReviewEntry {
  id: string;
  author: string;
  contact?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const STORAGE_KEY = 'valentime_reviews_v1';

const COPY = {
  en: {
    panelTitle: 'Ratings & Comments',
    closeAria: 'Close comment panel',
    ratingLabel: 'Score',
    ratingHint: 'Select 1 to 5 stars',
    ratingSelected: (n: number) => `${n} / 5`,
    averageLabel: (avg: string, count: number) =>
      `${avg} / 5 · ${count} ${count === 1 ? 'review' : 'reviews'}`,
    commentSectionLabel: 'Comment',
    namePlaceholder: 'Your name (required)',
    contactPlaceholder: 'Your email / contact (optional)',
    commentPlaceholder: 'Share your thoughts about this experience...',
    submit: 'Submit & Notify',
    sending: 'Sending...',
    empty: 'No comments yet. Be the first to leave a score and note.',
    errorRating: 'Please choose a score from 1 to 5.',
    errorAuthor: 'Please enter your name so the author knows who commented.',
    errorComment: 'Please enter a short comment.',
    statusSent: `Saved & sent to ${OWNER_EMAIL}`,
    statusActivate: `Saved! Check ${OWNER_EMAIL} (including Spam) to activate email delivery once.`,
    statusFailed: 'Saved locally, but email notification could not be sent right now.',
    langToggle: 'VI',
  },
  vi: {
    panelTitle: 'Chấm điểm & Nhận xét',
    closeAria: 'Đóng bảng nhận xét',
    ratingLabel: 'Điểm số',
    ratingHint: 'Chọn từ 1 đến 5 sao',
    ratingSelected: (n: number) => `${n} / 5`,
    averageLabel: (avg: string, count: number) =>
      `${avg} / 5 · ${count} nhận xét`,
    commentSectionLabel: 'Nhận xét',
    namePlaceholder: 'Tên của bạn (bắt buộc)',
    contactPlaceholder: 'Email / liên hệ của bạn (tùy chọn)',
    commentPlaceholder: 'Chia sẻ cảm nhận của bạn về trang web này...',
    submit: 'Gửi nhận xét',
    sending: 'Đang gửi...',
    empty: 'Chưa có nhận xét nào. Hãy là người đầu tiên chấm điểm và góp ý.',
    errorRating: 'Vui lòng chọn điểm từ 1 đến 5.',
    errorAuthor: 'Vui lòng nhập tên để chủ trang biết ai nhận xét.',
    errorComment: 'Vui lòng nhập nội dung nhận xét.',
    statusSent: `Đã lưu & gửi thông báo về ${OWNER_EMAIL}`,
    statusActivate: `Đã lưu! Kiểm tra hộp thư ${OWNER_EMAIL} (kể cả Spam) để kích hoạt nhận email lần đầu.`,
    statusFailed: 'Đã lưu trên máy, nhưng chưa gửi được email lúc này.',
    langToggle: 'EN',
  },
} as const;

export type UiLocale = 'en' | 'vi';

function loadReviews(): ReviewEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveReviews(entries: ReviewEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota issues
  }
}

interface CommentPanelProps {
  open: boolean;
  locale: UiLocale;
  onToggleLocale: () => void;
  onClose: () => void;
}

export function CommentPanel({
  open,
  locale,
  onToggleLocale,
  onClose,
}: CommentPanelProps) {
  const [reviews, setReviews] = useState<ReviewEntry[]>(() => loadReviews());
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [author, setAuthor] = useState<string>('');
  const [contact, setContact] = useState<string>('');
  const [comment, setComment] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'ok' | 'warn';
    text: string;
  } | null>(null);

  const t = COPY[locale];

  const average = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  if (!open) return null;

  const displayedRating = hoverRating || rating;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;

    if (rating < 1 || rating > 5) {
      setError(t.errorRating);
      return;
    }
    const trimmedAuthor = author.trim();
    if (!trimmedAuthor) {
      setError(t.errorAuthor);
      return;
    }
    const trimmed = comment.trim();
    if (!trimmed) {
      setError(t.errorComment);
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

    const entry: ReviewEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: trimmedAuthor,
      contact: contact.trim() || undefined,
      rating,
      comment: trimmed,
      createdAt: timestamp,
    };

    const next = [entry, ...reviews];
    setReviews(next);
    saveReviews(next);
    setError('');
    setStatusMsg(null);
    setSending(true);

    const result = await sendCommentEmail({
      section: 'Nhận xét chung (Thanh trên)',
      author: entry.author,
      senderContact: entry.contact,
      rating: entry.rating,
      comment: entry.comment,
      createdAt: entry.createdAt,
    });

    setSending(false);
    setAuthor('');
    setContact('');
    setComment('');

    if (result.needsActivation) {
      setStatusMsg({ tone: 'ok', text: t.statusActivate });
    } else if (result.ok) {
      setStatusMsg({ tone: 'ok', text: t.statusSent });
    } else {
      setStatusMsg({ tone: 'warn', text: t.statusFailed });
    }
  };

  return (
    <aside
      role="dialog"
      aria-label={t.panelTitle}
      onWheel={(e) => e.stopPropagation()}
      className="fixed top-[78px] right-4 md:right-10 z-30 w-[min(680px,calc(100vw-2rem))] bg-[#16050c]/95 border border-[#e6b85c]/32 text-[#f8f1e7]"
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#e6b85c]/18">
        <div className="flex items-baseline gap-3 min-w-0">
          <h3 className="font-display text-2xl font-medium text-[#f8f1e7] truncate">
            {t.panelTitle}
          </h3>
          {average && (
            <span className="text-[12px] text-[#e6b85c] tabular-nums whitespace-nowrap shrink-0">
              {t.averageLabel(average, reviews.length)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLocale}
            className="px-2.5 py-1 text-[11px] font-medium tracking-wide border border-[#e6b85c]/30 text-[#f5d896] hover:border-[#e6b85c] hover:bg-[#2a0c17] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.langToggle}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="p-1.5 text-[#c8b6a6] hover:text-[#f8f1e7] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Side-by-side Score & Comment form */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="grid grid-cols-1 sm:grid-cols-12 gap-5 p-5 border-b border-[#e6b85c]/15"
      >
        {/* Left: Rating / Score */}
        <div className="sm:col-span-5 flex flex-col justify-between gap-3 sm:pr-4 sm:border-r sm:border-[#e6b85c]/15">
          <div>
            <div className="text-[12px] tracking-wide text-[#e6b85c] mb-1">
              {t.ratingLabel}
            </div>
            <div className="text-[12px] text-[#b9a396] mb-3">{t.ratingHint}</div>
            <div
              className="flex items-center gap-1.5"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const filled = value <= displayedRating;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} / 5`}
                    aria-pressed={rating === value}
                    onMouseEnter={() => setHoverRating(value)}
                    onClick={() => {
                      setRating(value);
                      if (error) setError('');
                    }}
                    className="p-1 transition-transform hover:scale-110 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        filled
                          ? 'fill-[#e6b85c] text-[#e6b85c]'
                          : 'text-[#6c5256]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-display text-3xl font-medium text-[#f5d896] tabular-nums">
              {t.ratingSelected(displayedRating)}
            </div>
            <div className="inline-flex items-center gap-1.5 text-[10.5px] text-[#b9a396]">
              <Mail className="w-3 h-3 text-[#e6b85c]" />
              <span className="truncate">{OWNER_EMAIL}</span>
            </div>
          </div>
        </div>

        {/* Right: Comment */}
        <div className="sm:col-span-7 flex flex-col gap-2.5">
          <div className="text-[12px] tracking-wide text-[#e6b85c]">
            {t.commentSectionLabel}
          </div>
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
              className="w-full px-3 py-2 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
            />
            <input
              type="text"
              maxLength={80}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder={t.contactPlaceholder}
              className="w-full px-3 py-2 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
            />
          </div>
          <textarea
            rows={3}
            maxLength={400}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError('');
            }}
            placeholder={t.commentPlaceholder}
            className="w-full px-3 py-2 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none resize-none"
          />
          {error && <div className="text-[12px] text-[#f29cb0]">{error}</div>}
          {statusMsg && (
            <div
              className={`inline-flex items-start gap-1.5 text-[11.5px] leading-snug ${
                statusMsg.tone === 'ok' ? 'text-[#f5d896]' : 'text-[#f29cb0]'
              }`}
            >
              <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{statusMsg.text}</span>
            </div>
          )}
          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-[13px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {sending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{sending ? t.sending : t.submit}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Review list */}
      <div className="max-h-[200px] overflow-y-auto dock-scroll px-5 py-4 space-y-3">
        {reviews.length === 0 ? (
          <p className="text-[13px] text-[#a99383] text-center py-2">
            {t.empty}
          </p>
        ) : (
          reviews.map((item) => (
            <div
              key={item.id}
              className="pb-3 border-b border-[#e6b85c]/12 last:border-b-0 last:pb-0"
            >
              <div className="flex items-center justify-between gap-2 text-[12px] mb-1">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-[#f8f1e7] truncate">
                    {item.author}
                  </span>
                  {item.contact && (
                    <span className="text-[11px] text-[#b9a396] truncate">
                      ({item.contact})
                    </span>
                  )}
                  <span aria-hidden="true" className="text-[#8e786d]">
                    ·
                  </span>
                  <span className="text-[#e6b85c] tabular-nums whitespace-nowrap shrink-0">
                    {item.rating} / 5
                  </span>
                </div>
                <span className="text-[#9b8577] whitespace-nowrap shrink-0 tabular-nums">
                  {item.createdAt}
                </span>
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#dfd0c2] break-words">
                {item.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
