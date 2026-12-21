import { Download, Volume2, VolumeX } from 'lucide-react';
import type { HeartConfig, UiLocale } from '../types/valentime';

interface SharedRevealOverlayProps {
  config: HeartConfig;
  audioEnabled: boolean;
  locale: UiLocale;
  onToggleAudio: () => void;
  onSaveCard: () => void;
  onCreateOwn: () => void;
}

export function SharedRevealOverlay({
  config,
  audioEnabled,
  locale,
  onToggleAudio,
  onSaveCard,
  onCreateOwn,
}: SharedRevealOverlayProps) {
  const isVi = locale === 'vi';

  return (
    <div className="fixed bottom-6 left-1/2 z-20 w-[min(640px,92vw)] -translate-x-1/2 bg-[#16050c]/92 border border-[#e6b85c]/32 px-6 py-5 text-center">
      <div className="text-[12px] tracking-wide text-[#e6b85c] mb-1.5">
        {isVi ? 'Gửi đến' : 'For'} {config.to}
      </div>
      <p
        className="font-display italic text-2xl sm:text-[26px] leading-snug text-[#f8f1e7] mb-2"
        style={{ textWrap: 'balance' }}
      >
        “{config.note}”
      </p>
      <div className="text-[13px] text-[#c8b6a6] mb-4">
        {isVi ? 'Người gửi' : 'Signed'} <span aria-hidden="true">·</span>{' '}
        {config.from}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onCreateOwn}
          className="px-5 py-2 text-[13px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {isVi ? 'Tự tạo trái tim của bạn' : 'Craft Your Own Heart'}
        </button>
        <button
          type="button"
          onClick={onSaveCard}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] text-[#f8f1e7] border border-[#e6b85c]/35 hover:border-[#e6b85c] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isVi ? 'Lưu thiệp' : 'Save Card'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleAudio}
          aria-label={
            audioEnabled
              ? isVi
                ? 'Tắt âm thanh'
                : 'Mute sound'
              : isVi
                ? 'Phát nhạc nền'
                : 'Play ambient music'
          }
          className="p-2 text-[#c8b6a6] hover:text-[#f5d896] border border-[#e6b85c]/25 hover:border-[#e6b85c]/55 transition-colors cursor-pointer"
        >
          {audioEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
}
