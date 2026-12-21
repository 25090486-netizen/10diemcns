export type FilmFilterId = 'warm' | 'faded' | 'mono' | 'original';

export interface StoredFilmMemory {
  id: string;
  order: number;
  titleVi: string;
  titleEn: string;
  dateStamp: string;
  noteVi: string;
  noteEn: string;
  filter: FilmFilterId;
  defaultImage?: string;
  imageBlob?: Blob | null;
  updatedAt: number;
}

const DB_NAME = 'valentime_film_reel_v2';
const DB_VERSION = 1;
const STORE_NAME = 'memories';

function openFilmDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open film DB'));
  });
}

export async function loadFilmMemories(): Promise<StoredFilmMemory[]> {
  try {
    const db = await openFilmDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = (req.result as StoredFilmMemory[]) ?? [];
        list.sort((a, b) => a.order - b.order);
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveFilmMemory(
  memory: StoredFilmMemory,
): Promise<boolean> {
  try {
    const db = await openFilmDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(memory);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteFilmMemory(id: string): Promise<boolean> {
  try {
    const db = await openFilmDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}
