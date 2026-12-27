import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  FileText,
  Film,
  Heart,
  Image as ImageIcon,
  Loader2,
  Mail,
  MessageSquare,
  Music,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { UiLocale } from '../types/valentime';
import {
  deleteCabinetFile,
  formatFileSize,
  loadAllCabinetFiles,
  loadCabinetMeta,
  saveCabinetFile,
  saveCabinetTitle,
  type StoredExerciseFile,
} from '../utils/exerciseStorage';
import {
  FIXED_CABINET_FILES,
  FIXED_CABINET_TITLES,
} from '../data/cabinetFiles';
import { assetUrl } from '../utils/assetUrl';
import { OWNER_EMAIL, sendCommentEmail } from '../utils/emailNotify';

type CabinetDisplayFile =
  | (StoredExerciseFile & { url?: undefined; isFixed?: false })
  | {
      id: string;
      cabinetId: number;
      name: string;
      type: string;
      size: number;
      createdAt: number;
      url: string;
      isFixed: true;
      blob?: undefined;
    };

const isCabinetLocked = (cabinetId: number) =>
  FIXED_CABINET_FILES.some((f) => f.cabinetId === cabinetId);

const CABINET_IDS = [1, 2, 3, 4, 5, 6, 7] as const;
const NOTES_STORAGE_KEY = 'valentime_cabinet_notes_v1';

interface CabinetNote {
  id: string;
  author: string;
  contact?: string;
  rating: number;
  text: string;
  createdAt: string;
}

const DEFAULT_NAMES: Record<UiLocale, Record<number, string>> = {
  vi: {
    1: 'Khởi Nguyên',
    2: 'Mạch Sáng',
    3: 'Đan Tâm',
    4: 'Chiêm Nghiệm',
    5: 'Kết Tinh',
    6: 'Dư Âm',
    7: 'Viễn Vọng',
  },
  en: {
    1: 'Origin',
    2: 'Radiance',
    3: 'Devotion',
    4: 'Reflection',
    5: 'Distillation',
    6: 'Resonance',
    7: 'Horizon',
  },
};

const COPY = {
  en: {
    eyebrow: 'Exercises · Keepsake Archive',
    heading: 'Seven Quintessential Vaults',
    sub: 'Each cabinet is an open space — instructors can open any box to review work, add files, or leave feedback directly inside.',
    defaultTitle: (id: number) => DEFAULT_NAMES.en[id] ?? `Box 0${id}`,
    fileCount: (n: number) => (n === 1 ? '1 file' : `${n} files`),
    openDoor: 'Open',
    emptyCabinet:
      'This cabinet is empty. Drop files here or choose from your device.',
    uploadButton: 'Upload Files',
    dropHint: 'Drag and drop files here, or switch to Feedback to leave a note.',
    renameLabel: 'Cabinet title',
    close: 'Close door',
    download: 'Download',
    delete: 'Remove',
    prevCabinet: 'Previous cabinet',
    nextCabinet: 'Next cabinet',
    goToCabinet: (id: number) => `Open cabinet 0${id}`,
    textFallback:
      'Preview unavailable for this file format. You can download it to view.',
    tabPreview: 'Preview',
    tabNotes: (n: number) => (n > 0 ? `Feedback (${n})` : 'Feedback'),
    noteAuthorPlaceholder: 'Your name *',
    noteContactPlaceholder: 'Email / contact (optional)',
    notePlaceholder: 'Leave a note or evaluation for this cabinet...',
    noteSubmit: 'Post Note',
    noteSending: 'Sending...',
    noteEmpty: 'No notes in this cabinet yet.',
    noteErrorAuthor: 'Please enter your name so the author knows who commented.',
    noteError: 'Please write a short comment before posting.',
    noteEmailHint: `Feedback is automatically sent to ${OWNER_EMAIL}`,
    noteSent: `Sent & emailed to ${OWNER_EMAIL}.`,
    noteActivation: `Saved. First submission: please check ${OWNER_EMAIL} (including Spam) to activate FormSubmit once.`,
    noteSendFail: 'Saved locally, but email delivery failed. Please try again later.',
  },
  vi: {
    eyebrow: 'Bài tập · Kho lưu trữ tinh hoa',
    heading: 'Bảy Ngăn Tinh Hoa',
    sub: 'Mỗi ngăn tủ là một không gian mở — Thầy/Cô có thể mở từng ô để xem bài, thêm tệp hoặc để lại nhận xét trực tiếp ngay bên trong.',
    defaultTitle: (id: number) => DEFAULT_NAMES.vi[id] ?? `Ô 0${id}`,
    fileCount: (n: number) => `${n} tệp`,
    openDoor: 'Mở ô',
    emptyCabinet:
      'Ô tủ đang trống. Kéo thả tệp vào đây hoặc chọn tệp từ máy.',
    uploadButton: 'Tải tệp lên',
    dropHint: 'Kéo thả tệp vào đây hoặc chuyển sang tab Nhận xét để góp ý.',
    renameLabel: 'Tên ô tủ',
    close: 'Đóng cửa',
    download: 'Tải về',
    delete: 'Xóa',
    prevCabinet: 'Ô trước',
    nextCabinet: 'Ô tiếp theo',
    goToCabinet: (id: number) => `Mở ô 0${id}`,
    textFallback:
      'Không hỗ trợ xem trước trực tiếp định dạng này. Bạn có thể tải về để mở.',
    tabPreview: 'Xem trước',
    tabNotes: (n: number) => (n > 0 ? `Nhận xét (${n})` : 'Nhận xét'),
    noteAuthorPlaceholder: 'Tên của bạn *',
    noteContactPlaceholder: 'Email / liên hệ (không bắt buộc)',
    notePlaceholder: 'Viết nhận xét hoặc góp ý cho ngăn tủ này...',
    noteSubmit: 'Gửi nhận xét',
    noteSending: 'Đang gửi...',
    noteEmpty: 'Ngăn tủ này chưa có nhận xét nào.',
    noteErrorAuthor: 'Vui lòng nhập tên của bạn để biết ai gửi nhận xét.',
    noteError: 'Vui lòng nhập nội dung nhận xét.',
    noteEmailHint: `Nhận xét sẽ tự động gửi về ${OWNER_EMAIL}`,
    noteSent: `Đã lưu và gửi thông báo tới ${OWNER_EMAIL}.`,
    noteActivation: `Đã lưu. Lần gửi đầu tiên: vui lòng mở email ${OWNER_EMAIL} (kể cả hộp Thư rác) để bấm kích hoạt FormSubmit.`,
    noteSendFail: 'Đã lưu trên máy nhưng chưa gửi được email. Vui lòng thử lại sau.',
  },
} as const;

interface ExercisesViewProps {
  locale: UiLocale;
}

function getFileIcon(mime: string) {
  if (mime.startsWith('image/')) return ImageIcon;
  if (mime.startsWith('video/')) return Film;
  if (mime.startsWith('audio/')) return Music;
  return FileText;
}

function loadNotesMap(): Record<number, CabinetNote[]> {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveNotesMap(map: Record<number, CabinetNote[]>): void {
  try {
    window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function ExercisesView({ locale }: ExercisesViewProps) {
  const t = COPY[locale];
  const [files, setFiles] = useState<StoredExerciseFile[]>([]);
  const [customTitles, setCustomTitles] = useState<Record<number, string>>({});
  const [notesMap, setNotesMap] = useState<Record<number, CabinetNote[]>>(() =>
    loadNotesMap(),
  );
  const [selectedCabinetId, setSelectedCabinetId] = useState<number>(1);
  const [openCabinetId, setOpenCabinetId] = useState<number | null>(null);
  const [modalTab, setModalTab] = useState<'preview' | 'notes'>('preview');
  const [dragOverCabinet, setDragOverCabinet] = useState<number | null>(null);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);

  // Per-cabinet feedback form state
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteContact, setNoteContact] = useState('');
  const [noteRating, setNoteRating] = useState(5);
  const [noteText, setNoteText] = useState('');
  const [noteError, setNoteError] = useState('');
  const [noteSending, setNoteSending] = useState(false);
  const [noteStatus, setNoteStatus] = useState<{
    type: 'sent' | 'activation' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([loadAllCabinetFiles(), loadCabinetMeta()]).then(
      ([loadedFiles, loadedMeta]) => {
        if (!active) return;
        setFiles(loadedFiles);
        setCustomTitles(loadedMeta);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const filesByCabinet = useMemo(() => {
    const grouped: Record<number, CabinetDisplayFile[]> = {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
      7: [],
    };
    FIXED_CABINET_FILES.forEach((f, idx) => {
      if (grouped[f.cabinetId]) {
        grouped[f.cabinetId].push({
          ...f,
          createdAt: idx,
          isFixed: true,
        });
      }
    });
    for (const f of files) {
      if (grouped[f.cabinetId] && !isCabinetLocked(f.cabinetId)) {
        grouped[f.cabinetId].push(f);
      }
    }
    return grouped;
  }, [files]);

  const activeFiles = openCabinetId ? filesByCabinet[openCabinetId] ?? [] : [];
  const activeNotes = openCabinetId ? notesMap[openCabinetId] ?? [] : [];
  const previewFile = activeFiles.find((f) => f.id === previewFileId) ?? null;

  // Create/revoke object URL safely for live preview
  useEffect(() => {
    if (!previewFile) {
      setPreviewUrl(null);
      setPreviewText(null);
      return;
    }

    const mime = previewFile.type || '';
    const isText =
      mime.startsWith('text/') ||
      /\.(txt|md|json|csv|js|ts|tsx|html|css)$/i.test(previewFile.name);

    if (previewFile.isFixed) {
      const resolved = assetUrl(previewFile.url);
      if (isText) {
        let cancelled = false;
        void fetch(resolved)
          .then((res) => (res.ok ? res.text() : ''))
          .then((txt) => {
            if (!cancelled) setPreviewText(txt.slice(0, 12000));
          })
          .catch(() => {
            if (!cancelled) setPreviewText('');
          });
        setPreviewUrl(null);
        return () => {
          cancelled = true;
        };
      }
      setPreviewUrl(resolved);
      setPreviewText(null);
      return;
    }

    if (isText) {
      let cancelled = false;
      void previewFile.blob.text().then((txt) => {
        if (!cancelled) setPreviewText(txt.slice(0, 12000));
      });
      setPreviewUrl(null);
      return () => {
        cancelled = true;
      };
    }

    const url = URL.createObjectURL(previewFile.blob);
    setPreviewUrl(url);
    setPreviewText(null);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [previewFile]);

  const openCabinet = (id: number) => {
    const firstFile = filesByCabinet[id]?.[0] ?? null;
    setSelectedCabinetId(id);
    setOpenCabinetId(id);
    setPreviewFileId(firstFile ? firstFile.id : null);
    setModalTab('preview');
    setNoteError('');
    setNoteStatus(null);
  };

  const stepCabinet = (delta: number) => {
    const next = Math.max(1, Math.min(7, selectedCabinetId + delta));
    const firstFile = filesByCabinet[next]?.[0] ?? null;
    setSelectedCabinetId(next);
    if (openCabinetId !== null) {
      setOpenCabinetId(next);
      setPreviewFileId(firstFile ? firstFile.id : null);
      setNoteError('');
      setNoteStatus(null);
    }
  };

  const handleAddFiles = async (cabinetId: number, fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: StoredExerciseFile[] = [];

    for (let i = 0; i < fileList.length; i += 1) {
      const f = fileList[i];
      const record: StoredExerciseFile = {
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        cabinetId,
        name: f.name,
        type: f.type || 'application/octet-stream',
        size: f.size,
        createdAt: Date.now() + i,
        blob: f,
      };
      await saveCabinetFile(record);
      added.push(record);
    }

    setFiles((prev) => [...added.reverse(), ...prev]);
    if (added.length > 0 && openCabinetId === cabinetId) {
      setPreviewFileId(added[0].id);
      setModalTab('preview');
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (openCabinetId !== null) {
      void handleAddFiles(openCabinetId, e.target.files);
    }
    e.target.value = '';
  };

  const handleDropOnDoor = (cabinetId: number, e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCabinet(null);
    if (!isCabinetLocked(cabinetId)) {
      void handleAddFiles(cabinetId, e.dataTransfer.files);
    }
    setSelectedCabinetId(cabinetId);
    setOpenCabinetId(cabinetId);
    setModalTab('preview');
  };

  const handleDropInDrawer = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCabinet(null);
    if (openCabinetId !== null && !isCabinetLocked(openCabinetId)) {
      void handleAddFiles(openCabinetId, e.dataTransfer.files);
    }
  };

  const handleDelete = async (fileId: string) => {
    await deleteCabinetFile(fileId);
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    if (previewFileId === fileId) {
      setPreviewFileId(null);
    }
  };

  const handleDownload = (file: CabinetDisplayFile) => {
    if (file.isFixed) {
      const a = document.createElement('a');
      a.href = assetUrl(file.url);
      a.download = file.name;
      a.click();
      return;
    }
    const url = URL.createObjectURL(file.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleTitleChange = (cabinetId: number, value: string) => {
    setCustomTitles((prev) => ({ ...prev, [cabinetId]: value }));
    void saveCabinetTitle(cabinetId, value);
  };

  const handlePostNote = async (e: FormEvent) => {
    e.preventDefault();
    if (openCabinetId === null || noteSending) return;

    const cleanAuthor = noteAuthor.trim();
    const cleanContact = noteContact.trim();
    const trimmed = noteText.trim();

    if (!cleanAuthor) {
      setNoteError(t.noteErrorAuthor);
      return;
    }
    if (!trimmed) {
      setNoteError(t.noteError);
      return;
    }

    const cabinetId = openCabinetId;
    const cabinetLabel = getTitle(cabinetId);
    const createdAt = new Date().toLocaleDateString(
      locale === 'vi' ? 'vi-VN' : 'en-US',
      { month: 'short', day: 'numeric', year: 'numeric' },
    );

    const entry: CabinetNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: cleanAuthor,
      contact: cleanContact || undefined,
      rating: noteRating,
      text: trimmed,
      createdAt,
    };

    const next = {
      ...notesMap,
      [cabinetId]: [entry, ...(notesMap[cabinetId] ?? [])],
    };
    setNotesMap(next);
    saveNotesMap(next);
    setNoteText('');
    setNoteError('');
    setNoteStatus(null);
    setNoteSending(true);

    const result = await sendCommentEmail({
      section: `Bài tập · Ngăn 0${cabinetId} (${cabinetLabel})`,
      author: cleanAuthor,
      senderContact: cleanContact || undefined,
      rating: entry.rating,
      comment: trimmed,
      createdAt,
    });

    setNoteSending(false);
    if (result.needsActivation) {
      setNoteStatus({ type: 'activation', message: t.noteActivation });
    } else if (result.ok) {
      setNoteStatus({ type: 'sent', message: t.noteSent });
    } else {
      setNoteStatus({ type: 'error', message: t.noteSendFail });
    }
  };

  const handleDeleteNote = (noteId: string) => {
    if (openCabinetId === null) return;
    const next = {
      ...notesMap,
      [openCabinetId]: (notesMap[openCabinetId] ?? []).filter(
        (n) => n.id !== noteId,
      ),
    };
    setNotesMap(next);
    saveNotesMap(next);
  };

  const getTitle = (id: number) => {
    const fixed = FIXED_CABINET_TITLES[id as 1 | 2 | 3 | 4 | 5 | 6 | 7];
    if (typeof fixed === 'string' && fixed.trim().length > 0) return fixed;
    if (fixed && typeof fixed === 'object') {
      const localized = fixed[locale];
      if (localized && localized.trim().length > 0) return localized;
    }
    const val = customTitles[id];
    return val && val.trim().length > 0 ? val : t.defaultTitle(id);
  };

  return (
    <>
      <section
        onWheel={(e) => e.stopPropagation()}
        className="fixed inset-x-0 top-[76px] bottom-[62px] z-10 flex flex-col items-center justify-center px-5 md:px-10 py-4 overflow-y-auto dock-scroll"
      >
        {/* Header text */}
        <div className="text-center max-w-2xl mb-6">
          <div className="text-[12px] tracking-[0.18em] text-[#e6b85c] mb-1.5">
            {t.eyebrow}
          </div>
          <h2
            className="font-display text-4xl sm:text-5xl font-medium text-[#f8f1e7] leading-[1.04] mb-2"
            style={{ textWrap: 'balance' }}
          >
            {t.heading}
          </h2>
          <p
            className="text-[14px] leading-relaxed text-[#d7c6b8] max-w-xl mx-auto"
            style={{ textWrap: 'balance' }}
          >
            {t.sub}
          </p>
        </div>

        {/* 7 Compact Heart Cabinet Doors */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 md:gap-3.5 w-full max-w-[1120px]">
          {CABINET_IDS.map((id) => {
            const isOpen = openCabinetId === id;
            const isSelected = selectedCabinetId === id;
            const isDragOver = dragOverCabinet === id;
            const count = filesByCabinet[id]?.length ?? 0;
            const noteCount = notesMap[id]?.length ?? 0;

            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => openCabinet(id)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCabinet(id);
                }}
                onDragLeave={() => setDragOverCabinet(null)}
                onDrop={(e) => handleDropOnDoor(id, e)}
                className="group relative h-[154px] sm:h-[164px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e6b85c]"
                style={{ perspective: '900px' }}
              >
                {/* Recessed velvet interior cavity revealed when door swings */}
                <div className="absolute inset-0 bg-[#0f0308]/95 border border-[#e6b85c]/30 flex flex-col items-center justify-center p-2 text-center">
                  <div className="text-[11px] text-[#e6b85c] tabular-nums mb-0.5">
                    0{id}
                  </div>
                  <div className="text-[11px] font-medium text-[#f8f1e7]">
                    {t.fileCount(count)}
                  </div>
                </div>

                {/* Compact Swinging Cabinet Door */}
                <div
                  className={`absolute inset-0 border transition-all duration-500 ease-out flex flex-col items-center justify-between p-2.5 ${
                    isDragOver
                      ? 'border-[#fae3a8] bg-[#300d1a]'
                      : isOpen
                        ? 'border-[#e6b85c] bg-[#290c17]'
                        : isSelected
                          ? 'border-[#e6b85c]/90 bg-[#250914]/96 shadow-[0_0_20px_rgba(230,184,92,0.2)]'
                          : 'border-[#e6b85c]/32 bg-[#1a060e]/92 group-hover:border-[#e6b85c]/75 group-hover:bg-[#230813]'
                  }`}
                  style={{
                    transformOrigin: 'left center',
                    transform: isOpen ? 'rotateY(-68deg)' : 'rotateY(0deg)',
                  }}
                >
                  {/* Tiny brass hinges on left edge */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-5 w-[3px] h-3.5 bg-[#d9a84e]/85"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-0 bottom-5 w-[3px] h-3.5 bg-[#d9a84e]/85"
                  />

                  {/* Top index & file/note counts */}
                  <div className="w-full flex items-center justify-between text-[10.5px] tabular-nums">
                    <span
                      className={
                        isSelected
                          ? 'text-[#fae3a8] font-semibold'
                          : 'text-[#d9a84e]'
                      }
                    >
                      0{id}
                    </span>
                    <span className="text-[#b9a396]">
                      {count}
                      {noteCount > 0 ? ` · ${noteCount}` : ''}
                    </span>
                  </div>

                  {/* Delicate Heart Clasp */}
                  <div
                    className={`relative flex items-center justify-center w-12 h-12 border transition-transform duration-300 group-hover:scale-105 ${
                      isSelected
                        ? 'border-[#e6b85c]/65 bg-[#1a050c]'
                        : 'border-[#e6b85c]/25 bg-[#13040a]/75'
                    }`}
                  >
                    <Heart
                      className={`w-6 h-6 transition-colors ${
                        count > 0 || noteCount > 0
                          ? 'fill-[#b82040] text-[#f5d896]'
                          : isSelected
                            ? 'fill-[#7c162e]/85 text-[#fae3a8]'
                            : 'fill-[#611124]/60 text-[#e6b85c]'
                      }`}
                      strokeWidth={1.35}
                    />
                  </div>

                  {/* Poetic Title & Action Hint */}
                  <div className="w-full text-center">
                    <div className="font-display text-[16px] leading-tight font-medium text-[#f8f1e7] truncate">
                      {getTitle(id)}
                    </div>
                    <div className="text-[10.5px] text-[#b9a396] group-hover:text-[#f5d896] transition-colors">
                      {t.openDoor}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Opened Cabinet Modal / Drawer */}
        {openCabinetId !== null && (
          <div
            className="fixed inset-0 z-40 flex items-center justify-center bg-[#0c0206]/78 p-4 md:p-8"
            onClick={() => setOpenCabinetId(null)}
          >
            <div
              role="dialog"
              aria-label={getTitle(openCabinetId)}
              onClick={(e) => e.stopPropagation()}
              onWheel={(e) => e.stopPropagation()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCabinet(openCabinetId);
              }}
              onDragLeave={() => setDragOverCabinet(null)}
              onDrop={handleDropInDrawer}
              className={`w-full max-w-[860px] max-h-[82vh] flex flex-col bg-[#16050c] border transition-colors ${
                dragOverCabinet === openCabinetId
                  ? 'border-[#fae3a8]'
                  : 'border-[#e6b85c]/38'
              }`}
            >
              {/* Dialog Header */}
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#e6b85c]/18">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <Heart
                    className="w-5 h-5 fill-[#b82040] text-[#e6b85c] shrink-0"
                    strokeWidth={1.5}
                  />
                  {isCabinetLocked(openCabinetId) ? (
                    <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#f8f1e7] truncate flex-1">
                      {getTitle(openCabinetId)}
                    </h3>
                  ) : (
                    <input
                      type="text"
                      maxLength={32}
                      aria-label={t.renameLabel}
                      value={customTitles[openCabinetId] ?? ''}
                      placeholder={t.defaultTitle(openCabinetId)}
                      onChange={(e) =>
                        handleTitleChange(openCabinetId, e.target.value)
                      }
                      className="font-display text-2xl sm:text-3xl font-medium bg-transparent text-[#f8f1e7] placeholder:text-[#f8f1e7]/80 border-b border-transparent focus:border-[#e6b85c]/60 focus:outline-none min-w-0 flex-1"
                    />
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {!isCabinetLocked(openCabinetId) && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t.uploadButton}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={t.close}
                    onClick={() => setOpenCabinetId(null)}
                    className="p-2 text-[#c8b6a6] hover:text-[#f8f1e7] border border-[#e6b85c]/20 hover:border-[#e6b85c]/60 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {!isCabinetLocked(openCabinetId) && (
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleInputChange}
                    className="hidden"
                  />
                )}
              </div>

              {/* Body: Split file list & preview / per-cabinet feedback */}
              <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
                {/* Left: File List */}
                <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#e6b85c]/15 overflow-y-auto dock-scroll p-4 space-y-2">
                  {activeFiles.length === 0 ? (
                    isCabinetLocked(openCabinetId) ? (
                      <div className="w-full h-full min-h-[180px] flex flex-col items-center justify-center gap-2.5 p-6 text-center border border-[#e6b85c]/20 text-[#c8b6a6]">
                        <FileText className="w-6 h-6 text-[#e6b85c]/60" />
                        <span className="text-[13px] leading-relaxed">
                          {locale === 'vi'
                            ? 'Ngăn này chưa có tệp.'
                            : 'No files in this cabinet.'}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full h-full min-h-[180px] flex flex-col items-center justify-center gap-2.5 p-6 text-center border border-dashed border-[#e6b85c]/30 text-[#c8b6a6] hover:border-[#e6b85c]/70 hover:text-[#f8f1e7] transition-colors cursor-pointer"
                      >
                        <Upload className="w-6 h-6 text-[#e6b85c]" />
                        <span className="text-[13px] leading-relaxed">
                          {t.emptyCabinet}
                        </span>
                      </button>
                    )
                  ) : (
                    activeFiles.map((file) => {
                      const Icon = getFileIcon(file.type);
                      const selected =
                        modalTab === 'preview' && previewFileId === file.id;
                      return (
                        <div
                          key={file.id}
                          className={`flex items-center gap-3 p-3 border transition-colors ${
                            selected
                              ? 'border-[#e6b85c] bg-[#2a0c17]'
                              : 'border-[#e6b85c]/15 bg-[#1b060e] hover:border-[#e6b85c]/45'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewFileId(file.id);
                              setModalTab('preview');
                            }}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <Icon className="w-4 h-4 text-[#e6b85c] shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div className="text-[13px] font-medium text-[#f8f1e7] truncate">
                                {file.name}
                              </div>
                              <div className="text-[11px] text-[#a99383] tabular-nums">
                                {formatFileSize(file.size)}
                              </div>
                            </div>
                          </button>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleDownload(file)}
                              aria-label={t.download}
                              title={t.download}
                              className="p-1.5 text-[#c8b6a6] hover:text-[#f5d896] cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            {!file.isFixed && (
                              <button
                                type="button"
                                onClick={() => void handleDelete(file.id)}
                                aria-label={t.delete}
                                title={t.delete}
                                className="p-1.5 text-[#c8b6a6] hover:text-[#f29cb0] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Right: Tabbed Preview / Feedback Area */}
                <div className="md:col-span-7 flex flex-col min-h-[260px] bg-[#12040a]/70 overflow-hidden">
                  {/* Tabs */}
                  <div className="flex items-center gap-1 px-4 pt-3 pb-2 border-b border-[#e6b85c]/15">
                    <button
                      type="button"
                      onClick={() => setModalTab('preview')}
                      className={`px-3 py-1.5 text-[12px] tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        modalTab === 'preview'
                          ? 'bg-[#e6b85c] text-[#14040a] font-semibold'
                          : 'text-[#c8b6a6] hover:text-[#f8f1e7] hover:bg-[#2a0a16]'
                      }`}
                    >
                      {t.tabPreview}
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('notes')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        modalTab === 'notes'
                          ? 'bg-[#e6b85c] text-[#14040a] font-semibold'
                          : 'text-[#c8b6a6] hover:text-[#f8f1e7] hover:bg-[#2a0a16]'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t.tabNotes(activeNotes.length)}</span>
                    </button>
                  </div>

                  {modalTab === 'preview' ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-5 overflow-y-auto dock-scroll">
                      {!previewFile ? (
                        <div className="text-center text-[13px] text-[#a99383] max-w-xs leading-relaxed">
                          {t.dropHint}
                        </div>
                      ) : previewFile.type.startsWith('image/') && previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={previewFile.name}
                          className="max-h-[300px] max-w-full object-contain border border-[#e6b85c]/25"
                        />
                      ) : previewFile.type === 'application/pdf' &&
                        previewUrl ? (
                        <iframe
                          src={previewUrl}
                          title={previewFile.name}
                          className="w-full h-[300px] border border-[#e6b85c]/25 bg-white"
                        />
                      ) : previewFile.type.startsWith('video/') && previewUrl ? (
                        <video
                          src={previewUrl}
                          controls
                          className="max-h-[300px] max-w-full border border-[#e6b85c]/25"
                        />
                      ) : previewFile.type.startsWith('audio/') && previewUrl ? (
                        <div className="w-full max-w-md text-center space-y-4">
                          <Music className="w-10 h-10 text-[#e6b85c] mx-auto" />
                          <div className="text-[14px] text-[#f8f1e7] truncate">
                            {previewFile.name}
                          </div>
                          <audio src={previewUrl} controls className="w-full" />
                        </div>
                      ) : previewText !== null ? (
                        <pre className="w-full h-[300px] overflow-auto p-4 text-[12px] leading-relaxed font-mono bg-[#1b060e] text-[#eadfd1] border border-[#e6b85c]/20 whitespace-pre-wrap break-words">
                          {previewText}
                        </pre>
                      ) : (
                        <div className="text-center max-w-sm space-y-4">
                          <FileText className="w-10 h-10 text-[#e6b85c] mx-auto" />
                          <div className="text-[14px] font-medium text-[#f8f1e7] break-all">
                            {previewFile.name}
                          </div>
                          <p className="text-[12.5px] text-[#b9a396]">
                            {t.textFallback}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleDownload(previewFile)}
                            className="inline-flex items-center gap-2 px-5 py-2 text-[13px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            <span>{t.download}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col min-h-0 p-4 gap-3 overflow-hidden">
                      <form onSubmit={(e) => void handlePostNote(e)} className="space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#c8b6a6]">
                          <Mail className="w-3.5 h-3.5 text-[#e6b85c] shrink-0" />
                          <span className="truncate">{t.noteEmailHint}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            maxLength={40}
                            value={noteAuthor}
                            onChange={(e) => {
                              setNoteAuthor(e.target.value);
                              if (noteError) setNoteError('');
                            }}
                            placeholder={t.noteAuthorPlaceholder}
                            className="w-full px-3 py-1.5 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
                          />
                          <input
                            type="text"
                            maxLength={80}
                            value={noteContact}
                            onChange={(e) => setNoteContact(e.target.value)}
                            placeholder={t.noteContactPlaceholder}
                            className="w-full px-3 py-1.5 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-0.5 shrink-0">
                            {[1, 2, 3, 4, 5].map((v) => (
                              <button
                                key={v}
                                type="button"
                                aria-label={`${v} / 5`}
                                onClick={() => setNoteRating(v)}
                                className="p-0.5 cursor-pointer"
                              >
                                <Star
                                  className={`w-4 h-4 ${
                                    v <= noteRating
                                      ? 'fill-[#e6b85c] text-[#e6b85c]'
                                      : 'text-[#6c5256]'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <span className="text-[11px] text-[#a99383] tabular-nums">
                            {noteRating} / 5
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          maxLength={320}
                          value={noteText}
                          onChange={(e) => {
                            setNoteText(e.target.value);
                            if (noteError) setNoteError('');
                          }}
                          placeholder={t.notePlaceholder}
                          className="w-full px-3 py-2 text-[13px] bg-[#1f0710] border border-[#e6b85c]/22 text-[#f8f1e7] placeholder:text-[#866e64] focus:border-[#e6b85c] focus:outline-none resize-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11.5px] leading-snug ${
                              noteError
                                ? 'text-[#f29cb0]'
                                : noteStatus?.type === 'sent'
                                  ? 'text-[#9ee0b8]'
                                  : noteStatus?.type === 'activation'
                                    ? 'text-[#fae3a8]'
                                    : noteStatus?.type === 'error'
                                      ? 'text-[#f29cb0]'
                                      : 'text-transparent'
                            }`}
                          >
                            {noteError || noteStatus?.message || '.'}
                          </span>
                          <button
                            type="submit"
                            disabled={noteSending}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-[12.5px] font-medium bg-[#e6b85c] text-[#14040a] hover:bg-[#f5d896] disabled:opacity-65 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {noteSending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : noteStatus?.type === 'sent' ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : null}
                            <span>{noteSending ? t.noteSending : t.noteSubmit}</span>
                          </button>
                        </div>
                      </form>

                      <div className="flex-1 overflow-y-auto dock-scroll space-y-2.5 pt-2 border-t border-[#e6b85c]/15">
                        {activeNotes.length === 0 ? (
                          <p className="text-[12.5px] text-[#9b8577] text-center py-4">
                            {t.noteEmpty}
                          </p>
                        ) : (
                          activeNotes.map((n) => (
                            <div
                              key={n.id}
                              className="p-3 bg-[#1b060e] border border-[#e6b85c]/15"
                            >
                              <div className="flex items-center justify-between gap-2 text-[11.5px] mb-1">
                                <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                  <span className="font-medium text-[#f8f1e7] truncate">
                                    {n.author}
                                  </span>
                                  {n.contact && (
                                    <span className="text-[#a99383] truncate max-w-[160px]">
                                      ({n.contact})
                                    </span>
                                  )}
                                  <span
                                    aria-hidden="true"
                                    className="text-[#8e786d]"
                                  >
                                    ·
                                  </span>
                                  <span className="text-[#e6b85c] tabular-nums shrink-0">
                                    {n.rating} / 5
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[#9b8577] tabular-nums">
                                    {n.createdAt}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={t.delete}
                                    onClick={() => handleDeleteNote(n.id)}
                                    className="text-[#a99383] hover:text-[#f29cb0] cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                              <p className="text-[13px] leading-relaxed text-[#e6d8ca] break-words">
                                {n.text}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Bottom 01–07 Stepper synced directly to the 7 heart cabinets */}
      <div className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 pointer-events-auto">
        <button
          type="button"
          disabled={selectedCabinetId === 1}
          onClick={() => stepCabinet(-1)}
          aria-label={t.prevCabinet}
          className="p-1.5 text-[#c8b6a6] hover:text-[#f5d896] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-default"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1.5 text-[12px] tabular-nums">
          {CABINET_IDS.map((id) => {
            const active = selectedCabinetId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => openCabinet(id)}
                aria-label={t.goToCabinet(id)}
                aria-current={active ? 'true' : undefined}
                className={`px-2 py-0.5 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#fae3a8] font-semibold border-b-2 border-[#e6b85c]'
                    : 'text-[#9b8479] hover:text-[#f8f1e7]'
                }`}
              >
                0{id}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          disabled={selectedCabinetId === 7}
          onClick={() => stepCabinet(1)}
          aria-label={t.nextCabinet}
          className="p-1.5 text-[#c8b6a6] hover:text-[#f5d896] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-default"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </>
  );
}
