import { useMemo, useState, type FormEvent } from 'react';
import { Star, X } from 'lucide-react';

export interface ReviewEntry {
  id: string;
  author: string;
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
    namePlaceholder: 'Your name (optional)',
    commentPlaceholder: 'Share your thoughts about this experience...',
    submit: 'Submit',
    empty: 'No comments yet. Be the first to leave a score and note.',
    anonymous: 'Guest',
    errorRating: 'Please choose a score from 1 to 5.',
    errorComment: 'Please enter a short comment.',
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
    namePlaceholder: 'Tên của bạn (tùy chọn)',
    commentPlaceholder: 'Chia sẻ cảm nhận của bạn về trang web này...',
    submit: 'Gửi',
    empty: 'Chưa có nhận xét nào. Hãy là người đầu tiên chấm điểm và góp ý.',
    anonymous: 'Ẩn danh',
    errorRating: 'Vui lòng chọn điểm từ 1 đến 5.',
    errorComment: 'Vui lòng nhập nội dung nhận xét.',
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
  const [comment, setComment] = useState<string>('');
  const [error, setError] = useState<string>('');

  const t = COPY[locale];

  const average = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  if (!open) return null;

  const displayedRating = hoverRating || rating;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError(t.errorRating);
      return;
    }
    const trimmed = comment.trim();
    if (!trimmed) {
      setError(t.errorComment);
      return;
    }

    const entry: ReviewEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: author.trim() || t.anonymous,
      rating,
      comment: trimmed,
      createdAt: new Date().toLocaleDateString(
        locale === 'vi' ? 'vi-VN' : 'en-US',
        { month: 'short', day: 'numeric', year: 'numeric' },
      ),
    };

    const next = [entry, ...reviews];
    setReviews(next);
    saveReviews(next);
    setAuthor('');
    setComment('');
    setError('');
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
        onSubmit={handleSubmit}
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

          <div className="font-display text-3xl font-medium text-[#f5d896] tabular-nums">
            {t.ratingSelected(displayedRating)}
          </div>
        </div>

        {/* Right: Comment */}
        <div className="sm:col-span-7 flex flex-col gap-2.5">
          <div className="text-[12px] tracking-wide text-[#e6b85c]">
            {t.commentSectionLabel}
          </div>
          <input
            type="text"
            maxLength={40}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={t.namePlaceholder}
            className="w-full px-3 py-2 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
          />
          <textarea
            rows={3}
            maxLength={320}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError('');
            }}
            placeholder={t.commentPlaceholder}
            className="w-full px-3 py-2 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none resize-none"
          />
          {error && (
            <div className="text-[12px] text-[#f29cb0]">{error}</div>
          )}
          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-5 py-2 text-[13px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.submit}
            </button>
          </div>
        </div>
      </form>

      {/* Review list */}
      <div className="max-h-[210px] overflow-y-auto dock-scroll px-5 py-4 space-y-3">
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
