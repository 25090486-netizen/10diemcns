import { useCallback, useEffect, useRef, useState } from 'react';
import { CommentPanel } from './components/CommentPanel';
import { CustomizerDock } from './components/CustomizerDock';
import { IntroProfileView } from './components/IntroProfileView';
import { LessonsView } from './components/LessonsView';
import { SharedRevealOverlay } from './components/SharedRevealOverlay';
import { StoryOverlay } from './components/StoryOverlay';
import { TopNav, type PdfExportStatus } from './components/TopNav';
import { AmbientAudioEngine } from './three/audio';
import {
  mountValenTimeScene,
  type ValenTimeSceneController,
} from './three/sceneController';
import {
  DEFAULT_HEART_CONFIG,
  STORY_CHAPTERS,
  type HeartConfig,
  type UiLocale,
} from './types/valentime';
import { exportWebsitePdf } from './utils/exportPdf';
import { downloadPostcardPng } from './utils/postcard';
import { buildShareUrl, readSharedConfigFromUrl } from './utils/share';

export default function App() {
  const initialSharedRef = useRef<HeartConfig | null | undefined>(undefined);
  if (initialSharedRef.current === undefined) {
    initialSharedRef.current = readSharedConfigFromUrl();
  }
  const initialShared = initialSharedRef.current;

  const [config, setConfig] = useState<HeartConfig>(
    initialShared ?? DEFAULT_HEART_CONFIG,
  );
  const [activeChapter, setActiveChapter] = useState<number>(
    initialShared ? 4 : 0,
  );
  const [isSharedMode, setIsSharedMode] = useState<boolean>(
    Boolean(initialShared),
  );
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied'>('idle');
  const [exportStatus, setExportStatus] = useState<
    'idle' | 'saving' | 'saved'
  >('idle');
  const [pdfStatus, setPdfStatus] = useState<PdfExportStatus>('idle');
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [commentOpen, setCommentOpen] = useState<boolean>(false);
  const [showIntro, setShowIntro] = useState<boolean>(false);
  const [showLessons, setShowLessons] = useState<boolean>(false);
  const [locale, setLocale] = useState<UiLocale>(() => {
    try {
      const saved = window.localStorage.getItem('valentime_locale');
      if (saved === 'en' || saved === 'vi') return saved;
    } catch {
      // Ignore storage access errors
    }
    if (typeof navigator !== 'undefined') {
      const lang = (navigator.language || '').toLowerCase();
      if (lang.startsWith('vi')) return 'vi';
    }
    return 'en';
  });

  const handleSelectLocale = useCallback((nextLocale: UiLocale) => {
    setLocale(nextLocale);
    try {
      window.localStorage.setItem('valentime_locale', nextLocale);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<ValenTimeSceneController | null>(null);
  const audioRef = useRef<AmbientAudioEngine | null>(null);
  const wheelLockRef = useRef<number>(0);

  const activeChapterRef = useRef(activeChapter);
  activeChapterRef.current = activeChapter;
  const isSharedRef = useRef(isSharedMode);
  isSharedRef.current = isSharedMode;
  const showIntroRef = useRef(showIntro);
  showIntroRef.current = showIntro;
  const showLessonsRef = useRef(showLessons);
  showLessonsRef.current = showLessons;

  // Mount Three.js WebGL scene once inside dedicated isolated container
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const audio = new AmbientAudioEngine();
    audioRef.current = audio;

    const controller = mountValenTimeScene(
      mount,
      config,
      activeChapter,
      () => setContextLost(true),
      () => setContextLost(false),
    );
    controller.setSharedMode(isSharedMode);
    sceneRef.current = controller;

    return () => {
      controller.dispose();
      sceneRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
    // Intentionally mounted once so UI updates never tear down WebGL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push config changes to 3D heart rig without recreating canvas
  useEffect(() => {
    sceneRef.current?.setConfig(config);
  }, [config]);

  // Push chapter transitions to 3D camera choreography
  useEffect(() => {
    sceneRef.current?.setChapter(activeChapter);
  }, [activeChapter]);

  // Sync shared reveal mode
  useEffect(() => {
    sceneRef.current?.setSharedMode(isSharedMode);
  }, [isSharedMode]);

  const handleSelectChapter = useCallback((nextIndex: number) => {
    const clamped = Math.max(
      0,
      Math.min(STORY_CHAPTERS.length - 1, nextIndex),
    );
    setShowIntro(false);
    setShowLessons(false);
    setIsSharedMode(false);
    if (clamped === 4) {
      setDockCollapsed(false);
    }
    setActiveChapter(clamped);
    audioRef.current?.playChime(0.92 + clamped * 0.06);
  }, []);

  const handleGoHome = useCallback(() => {
    setShowIntro(false);
    setShowLessons(false);
    setIsSharedMode(false);
    setActiveChapter(0);
    audioRef.current?.playChime(0.92);
  }, []);

  const handleSelectIntro = useCallback(() => {
    setIsSharedMode(false);
    setShowLessons(false);
    setShowIntro(true);
    setActiveChapter(0);
    audioRef.current?.playChime(1.0);
  }, []);

  const handleSelectLessons = useCallback(() => {
    setIsSharedMode(false);
    setShowIntro(false);
    setShowLessons(true);
    setActiveChapter(0);
    audioRef.current?.playChime(1.06);
  }, []);

  const handleChangeConfig = useCallback((next: HeartConfig) => {
    setConfig(next);
    audioRef.current?.playChime(1.12);
  }, []);

  const handleToggleAudio = useCallback(() => {
    const engine = audioRef.current;
    if (!engine) return;
    setAudioEnabled(engine.toggle());
  }, []);

  const handleResetCamera = useCallback(() => {
    sceneRef.current?.resetCamera();
  }, []);

  const handleShare = useCallback(async () => {
    const url = buildShareUrl(config);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback copy via temporary input if clipboard API is restricted
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    window.history.replaceState({}, '', url);
    setShareStatus('copied');
    audioRef.current?.playChime(1.25);
    window.setTimeout(() => setShareStatus('idle'), 2400);
  }, [config]);

  const handleExportImage = useCallback(async () => {
    const snapshot = sceneRef.current?.captureSnapshot();
    if (!snapshot) return;
    setExportStatus('saving');
    const ok = await downloadPostcardPng(snapshot, config);
    setExportStatus(ok ? 'saved' : 'idle');
    if (ok) {
      audioRef.current?.playChime(1.3);
      window.setTimeout(() => setExportStatus('idle'), 2200);
    }
  }, [config]);

  const handleExportPdf = useCallback(async () => {
    if (pdfStatus === 'saving') return;
    setPdfStatus('saving');
    const snapshot = sceneRef.current?.captureSnapshot() ?? null;
    const ok = await exportWebsitePdf(locale, config, snapshot);
    setPdfStatus(ok ? 'saved' : 'idle');
    if (ok) {
      audioRef.current?.playChime(1.35);
      window.setTimeout(() => setPdfStatus('idle'), 2400);
    }
  }, [config, locale, pdfStatus]);

  const handleExitSharedMode = useCallback(() => {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.search = '';
    window.history.replaceState({}, '', cleanUrl.toString());
    setIsSharedMode(false);
    setActiveChapter(4);
    audioRef.current?.playChime(1.0);
  }, []);

  // Keyboard navigation (arrows for chapters, H to hide/show customizer dock)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        if (!isSharedRef.current && activeChapterRef.current === 4) {
          setDockCollapsed((prev) => !prev);
        }
        return;
      }
      if (isSharedRef.current || showIntroRef.current || showLessonsRef.current)
        return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        if (activeChapterRef.current < STORY_CHAPTERS.length - 1) {
          handleSelectChapter(activeChapterRef.current + 1);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        if (activeChapterRef.current > 0) {
          handleSelectChapter(activeChapterRef.current - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSelectChapter]);

  // Smooth scroll-wheel chapter stepping in Story chapters (disabled in Atelier/Orbit/Intro/Lessons mode)
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (
        isSharedRef.current ||
        showIntroRef.current ||
        showLessonsRef.current ||
        activeChapterRef.current === 4
      ) {
        return;
      }
      const now = performance.now();
      if (now - wheelLockRef.current < 750) return;
      if (Math.abs(e.deltaY) < 28) return;

      wheelLockRef.current = now;
      if (e.deltaY > 0 && activeChapterRef.current < STORY_CHAPTERS.length - 1) {
        handleSelectChapter(activeChapterRef.current + 1);
      } else if (e.deltaY < 0 && activeChapterRef.current > 0) {
        handleSelectChapter(activeChapterRef.current - 1);
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [handleSelectChapter]);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#120409] select-none">
      {/* Isolated WebGL Canvas Host */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 z-0"
        aria-label="Interactive 3D ValenTime scene"
      />

      {/* Graceful fallback if WebGL context is unavailable */}
      {contextLost && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#14040a] px-6 text-center">
          <h2 className="font-display text-4xl text-[#f8f1e7] mb-3">
            3D Scene Paused
          </h2>
          <p className="text-[15px] text-[#c8b6a6] max-w-md mb-6">
            The graphics context was temporarily interrupted. Refresh the page
            to return to the ValenTime studio.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 text-[13px] font-medium bg-[#e6b85c] text-[#14040a] cursor-pointer"
          >
            Reload Scene
          </button>
        </div>
      )}

      {/* Subtle header navigation */}
      <TopNav
        activeChapter={activeChapter}
        isSharedMode={isSharedMode}
        showIntro={showIntro}
        showLessons={showLessons}
        locale={locale}
        commentOpen={commentOpen}
        pdfStatus={pdfStatus}
        onGoHome={handleGoHome}
        onSelectIntro={handleSelectIntro}
        onSelectLessons={handleSelectLessons}
        onSelectChapter={handleSelectChapter}
        onToggleComment={() => setCommentOpen((prev) => !prev)}
        onSelectLocale={handleSelectLocale}
        onExportPdf={() => void handleExportPdf()}
      />

      {/* Side-by-side Rating & Comment panel */}
      <CommentPanel
        open={commentOpen}
        locale={locale}
        onToggleLocale={() =>
          handleSelectLocale(locale === 'en' ? 'vi' : 'en')
        }
        onClose={() => setCommentOpen(false)}
      />

      {/* Personal Photo & Bio Introduction view */}
      {!isSharedMode && showIntro && <IntroProfileView locale={locale} />}

      {/* Reflections, Personal Letter & 7 Lessons Summary view */}
      {!isSharedMode && showLessons && <LessonsView locale={locale} />}

      {/* Storytelling Chapters / Home / Exercises (0..3) */}
      {!isSharedMode && !showIntro && !showLessons && activeChapter < 4 && (
        <StoryOverlay
          activeChapter={activeChapter}
          audioEnabled={audioEnabled}
          locale={locale}
          onSelectChapter={handleSelectChapter}
          onToggleAudio={handleToggleAudio}
        />
      )}

      {/* Interactive 3D Heart Customizer (Chapter 4) */}
      {!isSharedMode && !showIntro && !showLessons && activeChapter === 4 && (
        <>
          <div className="pointer-events-none fixed top-24 left-1/2 -translate-x-1/2 z-10 text-center px-6">
            <div className="text-[12px] tracking-wide text-[#e6b85c]">
              {locale === 'vi' ? 'Kéo để xoay' : 'Drag to orbit'}{' '}
              <span aria-hidden="true">·</span>{' '}
              {locale === 'vi' ? 'Cuộn để thu phóng' : 'Scroll to zoom'}
              <span aria-hidden="true"> · </span>
              {locale === 'vi' ? 'Gửi đến' : 'For'} {config.to}
            </div>
          </div>
          <CustomizerDock
            config={config}
            collapsed={dockCollapsed}
            audioEnabled={audioEnabled}
            locale={locale}
            shareStatus={shareStatus}
            exportStatus={exportStatus}
            onToggleCollapse={() => setDockCollapsed((c) => !c)}
            onChangeConfig={handleChangeConfig}
            onToggleAudio={handleToggleAudio}
            onResetCamera={handleResetCamera}
            onShare={handleShare}
            onExportImage={handleExportImage}
          />
        </>
      )}

      {/* Shared Valentine Gift Reveal View */}
      {isSharedMode && (
        <SharedRevealOverlay
          config={config}
          audioEnabled={audioEnabled}
          locale={locale}
          onToggleAudio={handleToggleAudio}
          onSaveCard={handleExportImage}
          onCreateOwn={handleExitSharedMode}
        />
      )}
    </main>
  );
}
