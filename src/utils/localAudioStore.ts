export interface LocalAudioRecord {
  trackId: string;
  fileName: string;
  mimeType: string;
  size: number;
  updatedAt: number;
  blob: Blob;
}

const DB_NAME = 'peta_cerita_audio_db';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';

function openAudioDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'trackId' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Gagal membuka penyimpanan audio.'));
  });
}

export async function saveLocalAudio(trackId: string, file: File): Promise<LocalAudioRecord> {
  const db = await openAudioDb();
  const record: LocalAudioRecord = {
    trackId,
    fileName: file.name,
    mimeType: file.type || 'audio/mpeg',
    size: file.size,
    updatedAt: Date.now(),
    blob: file,
  };
  if (!db) return record;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => {
      db.close();
      resolve(record);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Gagal menyimpan berkas audio ke perangkat.'));
    };
  });
}

export async function getLocalAudio(trackId: string): Promise<LocalAudioRecord | null> {
  const db = await openAudioDb();
  if (!db) return null;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(trackId);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as LocalAudioRecord | undefined) ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Gagal membaca berkas audio lokal.'));
    };
  });
}

export async function getAllLocalAudios(): Promise<LocalAudioRecord[]> {
  const db = await openAudioDb();
  if (!db) return [];

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      db.close();
      resolve(Array.isArray(req.result) ? (req.result as LocalAudioRecord[]) : []);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Gagal memuat daftar berkas audio lokal.'));
    };
  });
}

export async function deleteLocalAudio(trackId: string): Promise<void> {
  const db = await openAudioDb();
  if (!db) return;

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(trackId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Gagal menghapus berkas audio lokal.'));
    };
  });
}
