import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Heart,
  RotateCcw,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHARM_LABELS_VI,
  CHARM_OPTIONS,
  COLOR_LABELS_VI,
  COLOR_OPTIONS,
  FRAME_LABELS_VI,
  FRAME_OPTIONS,
  MATERIAL_LABELS_VI,
  MATERIAL_OPTIONS,
  type HeartCharmId,
  type HeartColorId,
  type HeartConfig,
  type HeartFrameId,
  type HeartMaterialId,
  type UiLocale,
} from '../types/valentime';

type DockTab = 'material' | 'color' | 'frame' | 'charms' | 'note';

interface CustomizerDockProps {
  config: HeartConfig;
  collapsed: boolean;
  audioEnabled: boolean;
  locale: UiLocale;
  shareStatus: 'idle' | 'copied';
  exportStatus: 'idle' | 'saving' | 'saved';
  onToggleCollapse: () => void;
  onChangeConfig: (next: HeartConfig) => void;
  onToggleAudio: () => void;
  onResetCamera: () => void;
  onShare: () => void;
  onExportImage: () => void;
}

const TABS: { id: DockTab; en: string; vi: string }[] = [
  { id: 'material', en: 'Surface', vi: 'Chất liệu' },
  { id: 'color', en: 'Color', vi: 'Màu sắc' },
  { id: 'frame', en: 'Frame', vi: 'Khung viền' },
  { id: 'charms', en: 'Charms', vi: 'Phụ kiện' },
  { id: 'note', en: 'Message', vi: 'Lời nhắn' },
];

export function CustomizerDock({
  config,
  collapsed,
  audioEnabled,
  locale,
  shareStatus,
  exportStatus,
  onToggleCollapse,
  onChangeConfig,
  onToggleAudio,
  onResetCamera,
  onShare,
  onExportImage,
}: CustomizerDockProps) {
  const [activeTab, setActiveTab] = useState<DockTab>('material');
  const isVi = locale === 'vi';

  const setMaterial = (material: HeartMaterialId) =>
    onChangeConfig({ ...config, material });

  const setColor = (color: HeartColorId) =>
    onChangeConfig({ ...config, color });

  const setFrame = (frame: HeartFrameId) =>
    onChangeConfig({ ...config, frame });

  const toggleCharm = (charm: HeartCharmId) => {
    const exists = config.charms.includes(charm);
    const nextCharms = exists
      ? config.charms.filter((c) => c !== charm)
      : [...config.charms, charm];
    onChangeConfig({ ...config, charms: nextCharms });
  };

  return (
    <div className="fixed bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 w-[min(860px,92vw)]">
      {/* Collapsed minimalist handle bar */}
      {collapsed ? (
        <div className="atelier-board-in flex justify-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={false}
            className="atelier-board-surface inline-flex items-center gap-2.5 px-6 py-2.5 rounded-full text-[12.5px] tracking-[0.06em] text-[#f5d896] hover:text-[#fff4da] hover:border-[#f5d896]/55 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
          >
            <Heart className="w-3.5 h-3.5 fill-[#b82040] text-[#e6b85c]" />
            <span className="font-medium">
              {isVi ? 'Mở bảng tạo trái tim' : 'Open Heart Studio'}
            </span>
            <ChevronUp className="w-3.5 h-3.5 opacity-80" />
          </button>
        </div>
      ) : (
        /* Refined floating Heart Atelier board (NO backdrop-filter over WebGL) */
        <div className="atelier-board-in atelier-board-surface rounded-2xl px-5 sm:px-6 pt-3.5 pb-4.5">
          {/* Subtle top header strip inside the board */}
          <div className="flex items-center justify-between gap-3 pb-2.5 mb-3 border-b border-[#e6b85c]/14">
            <div className="inline-flex items-center gap-2 text-[11.5px] tracking-[0.16em] uppercase text-[#f5d896]/90 shrink-0">
              <Heart className="w-3.5 h-3.5 fill-[#b82040] text-[#e6b85c]" />
              <span className="font-medium">
                {isVi ? 'Bảng Tạo Trái Tim' : 'Heart Atelier'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleAudio}
                title={
                  audioEnabled
                    ? isVi
                      ? 'Tắt âm thanh'
                      : 'Mute sound'
                    : isVi
                      ? 'Phát nhạc nền'
                      : 'Play ambient music'
                }
                aria-label={
                  audioEnabled
                    ? isVi
                      ? 'Tắt âm thanh'
                      : 'Mute sound'
                    : isVi
                      ? 'Phát nhạc nền'
                      : 'Play ambient music'
                }
                className="p-1.5 rounded-full text-[#cbb7a6] hover:text-[#f5d896] hover:bg-[#e6b85c]/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
              >
                {audioEnabled ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onResetCamera}
                title={isVi ? 'Đặt lại góc nhìn' : 'Reset view'}
                aria-label={isVi ? 'Đặt lại góc nhìn' : 'Reset camera view'}
                className="p-1.5 rounded-full text-[#cbb7a6] hover:text-[#f5d896] hover:bg-[#e6b85c]/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <span className="w-px h-4 bg-[#e6b85c]/18 mx-0.5" aria-hidden="true" />
              <button
                type="button"
                onClick={onExportImage}
                disabled={exportStatus === 'saving'}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] text-[#f3e7db] border border-[#e6b85c]/26 hover:border-[#e6b85c]/60 hover:text-[#f5d896] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
              >
                {exportStatus === 'saved' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#f5d896]" />
                    <span>{isVi ? 'Đã lưu' : 'Saved'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {isVi ? 'Lưu thiệp' : 'Save Card'}
                    </span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[12px] font-semibold bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f8f1e7]"
              >
                {shareStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Đã chép' : 'Copied'}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Chia sẻ' : 'Share'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-expanded={true}
                title={isVi ? 'Thu gọn bảng' : 'Collapse panel'}
                aria-label={isVi ? 'Thu gọn bảng' : 'Collapse panel'}
                className="ml-0.5 p-1.5 rounded-full text-[#cbb7a6] hover:text-[#f5d896] hover:bg-[#e6b85c]/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Centered refined underline tabs */}
          <div
            role="tablist"
            aria-label={isVi ? 'Danh mục tùy chỉnh' : 'Heart customization categories'}
            className="flex items-center justify-center gap-1 sm:gap-2 mb-3.5 overflow-x-auto dock-scroll"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-3.5 sm:px-4 py-1.5 text-[12.5px] tracking-wide whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                    selected
                      ? 'text-[#f5d896] font-medium'
                      : 'text-[#bba595] hover:text-[#f8f1e7]'
                  }`}
                >
                  <span>{isVi ? tab.vi : tab.en}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-3 right-3 bottom-0 h-[1.5px] rounded-full transition-all duration-200 ${
                      selected
                        ? 'bg-[#e6b85c] opacity-100 scale-x-100'
                        : 'bg-[#e6b85c] opacity-0 scale-x-50'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Active Category Controls */}
          <div className="min-h-[62px] flex items-center">
            {activeTab === 'material' && (
              <div className="flex items-center gap-2 overflow-x-auto dock-scroll w-full">
                {MATERIAL_OPTIONS.map((opt) => {
                  const active = config.material === opt.id;
                  const copy = isVi ? MATERIAL_LABELS_VI[opt.id] : opt;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMaterial(opt.id)}
                      className={`flex-1 min-w-[128px] text-left px-3.5 py-2 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                        active
                          ? 'border-[#e6b85c]/75 bg-[#310d1b]/90 text-[#fff4da] shadow-[inset_0_1px_0_rgba(255,235,200,0.14)]'
                          : 'border-[#e6b85c]/14 bg-[#1c0710]/70 text-[#cbb7a6] hover:border-[#e6b85c]/40 hover:text-[#f8f1e7]'
                      }`}
                    >
                      <div className="text-[12.5px] font-medium whitespace-nowrap">
                        {copy.label}
                      </div>
                      <div className="text-[11px] text-[#a99383] whitespace-nowrap">
                        {copy.hint}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'color' && (
              <div className="flex items-center justify-between gap-2.5 overflow-x-auto dock-scroll w-full">
                {COLOR_OPTIONS.map((opt) => {
                  const active = config.color === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setColor(opt.id)}
                      className={`flex-1 min-w-[112px] flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                        active
                          ? 'border-[#e6b85c]/75 bg-[#310d1b]/90 text-[#fff4da] shadow-[inset_0_1px_0_rgba(255,235,200,0.14)]'
                          : 'border-[#e6b85c]/14 bg-[#1c0710]/70 text-[#cbb7a6] hover:border-[#e6b85c]/40 hover:text-[#f8f1e7]'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border shadow-inner"
                        style={{
                          backgroundColor: opt.hex,
                          borderColor: opt.swatchEdge,
                        }}
                      />
                      <span className="text-[12.5px] font-medium">
                        {isVi ? COLOR_LABELS_VI[opt.id] : opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'frame' && (
              <div className="flex items-center gap-2.5 overflow-x-auto dock-scroll w-full">
                {FRAME_OPTIONS.map((opt) => {
                  const active = config.frame === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFrame(opt.id)}
                      className={`flex-1 min-w-[136px] px-4 py-2.5 rounded-xl text-[12.5px] font-medium border transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                        active
                          ? 'border-[#e6b85c]/75 bg-[#310d1b]/90 text-[#f5d896] shadow-[inset_0_1px_0_rgba(255,235,200,0.14)]'
                          : 'border-[#e6b85c]/14 bg-[#1c0710]/70 text-[#cbb7a6] hover:border-[#e6b85c]/40 hover:text-[#f8f1e7]'
                      }`}
                    >
                      {isVi ? FRAME_LABELS_VI[opt.id] : opt.label}
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'charms' && (
              <div className="flex items-center gap-2 overflow-x-auto dock-scroll w-full">
                {CHARM_OPTIONS.map((opt) => {
                  const active = config.charms.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleCharm(opt.id)}
                      className={`flex-1 min-w-[112px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-[12.5px] font-medium border transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c] ${
                        active
                          ? 'border-[#e6b85c]/75 bg-[#310d1b]/90 text-[#f5d896] shadow-[inset_0_1px_0_rgba(255,235,200,0.14)]'
                          : 'border-[#e6b85c]/14 bg-[#1c0710]/70 text-[#cbb7a6] hover:border-[#e6b85c]/40 hover:text-[#f8f1e7]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{isVi ? CHARM_LABELS_VI[opt.id] : opt.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {activeTab === 'note' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 w-full">
                <label className="md:col-span-3 flex flex-col gap-1">
                  <span className="text-[11px] text-[#c8b6a6] pl-1">
                    {isVi ? 'Gửi đến' : 'To'}
                  </span>
                  <input
                    type="text"
                    maxLength={40}
                    value={config.to}
                    onChange={(e) =>
                      onChangeConfig({ ...config, to: e.target.value })
                    }
                    placeholder={isVi ? 'Người nhận' : 'Recipient'}
                    className="w-full px-3.5 py-2 rounded-xl text-[12.5px] bg-[#1f0710]/85 border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c]/70 focus:outline-none"
                  />
                </label>
                <label className="md:col-span-6 flex flex-col gap-1">
                  <span className="text-[11px] text-[#c8b6a6] pl-1">
                    {isVi ? 'Lời nhắn' : 'Dedication'}
                  </span>
                  <input
                    type="text"
                    maxLength={140}
                    value={config.note}
                    onChange={(e) =>
                      onChangeConfig({ ...config, note: e.target.value })
                    }
                    placeholder={isVi ? 'Viết một lời chúc ngắn...' : 'Write a short note...'}
                    className="w-full px-3.5 py-2 rounded-xl text-[12.5px] bg-[#1f0710]/85 border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c]/70 focus:outline-none"
                  />
                </label>
                <label className="md:col-span-3 flex flex-col gap-1">
                  <span className="text-[11px] text-[#c8b6a6] pl-1">
                    {isVi ? 'Từ' : 'From'}
                  </span>
                  <input
                    type="text"
                    maxLength={40}
                    value={config.from}
                    onChange={(e) =>
                      onChangeConfig({ ...config, from: e.target.value })
                    }
                    placeholder={isVi ? 'Tên của bạn' : 'Your name'}
                    className="w-full px-3.5 py-2 rounded-xl text-[12.5px] bg-[#1f0710]/85 border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c]/70 focus:outline-none"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
