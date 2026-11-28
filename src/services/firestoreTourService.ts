import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export const ROUTE_ID = 'cirebon-kota-udang' as const;
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const CONFUSING_PART_MAX_LENGTH = 500;
export const AUDIO_URL_MAX_LENGTH = 1000;
export const AUDIO_FILENAME_MAX_LENGTH = 160;

export const FIXED_TRACK_IDS = [
  'pitch-intro-30s',
  'stop-1',
  'stop-2',
  'stop-3',
  'stop-4',
  'stop-5',
  'epilogue-final',
] as const;

export type TrackId = (typeof FIXED_TRACK_IDS)[number];

export interface StopAudioConfig {
  trackId: TrackId;
  fileName: string;
  audioUrl: string;
  updatedBy: string;
  updatedAtMs: number | null;
}

export const ALLOWED_VISITOR_TYPES = [
  'Pelajar / Mahasiswa',
  'Wisatawan Domestik',
  'Warga Lokal Cirebon',
  'Guru / Komunitas',
] as const;

export const ALLOWED_PRICE_OPTIONS = [
  'Belum bersedia bayar (gratis saja)',
  'Di bawah Rp15.000',
  'Rp15.000 per orang',
  'Rp20.000 per orang',
  'Rp25.000 per orang',
  'Di atas Rp25.000 per orang',
] as const;

export interface RemoteTourSession {
  userId: string;
  routeId: typeof ROUTE_ID;
  unlockedStopIds: number[];
  solvedStopIds: number[];
  activeStopId: number;
  studentMode: boolean;
  status: 'in_progress' | 'completed';
  startedAtMs: number | null;
  completedAtMs: number | null;
}

export interface RemoteFeedbackEntry {
  id: string;
  userId: string;
  submittedAt: string;
  durationMinutes: number;
  stopsCompleted: number;
  satisfaction: number;
  willingnessToPay: string;
  confusingPart: string;
  visitorType: string;
}

function sanitizeStopList(ids: number[], ensureNonEmpty: boolean): number[] {
  const unique = Array.from(
    new Set(ids.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))
  ).slice(0, 5);
  if (ensureNonEmpty && unique.length === 0) {
    return [1];
  }
  return unique;
}

function clampInt(value: number, min: number, max: number): number {
  const rounded = Math.round(Number.isFinite(value) ? value : min);
  return Math.max(min, Math.min(max, rounded));
}

function assertValidId(id: string): string {
  const trimmed = id.trim();
  if (!trimmed || trimmed.length > 128 || !ID_PATTERN.test(trimmed)) {
    throw new Error('Invalid document identifier format.');
  }
  return trimmed;
}

function assertValidTrackId(trackId: string): TrackId {
  if (!(FIXED_TRACK_IDS as readonly string[]).includes(trackId)) {
    throw new Error('Invalid audio track identifier.');
  }
  return trackId as TrackId;
}

export function subscribeToTourSession(
  userId: string,
  onData: (session: RemoteTourSession | null) => void
): Unsubscribe {
  const safeUid = assertValidId(userId);
  const path = `tourSessions/${safeUid}`;
  const ref = doc(db, 'tourSessions', safeUid);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      const data = snap.data();
      const startedTs = data.startedAt instanceof Timestamp ? data.startedAt.toMillis() : null;
      const completedTs = data.completedAt instanceof Timestamp ? data.completedAt.toMillis() : null;
      onData({
        userId: safeUid,
        routeId: ROUTE_ID,
        unlockedStopIds: sanitizeStopList(
          Array.isArray(data.unlockedStopIds) ? data.unlockedStopIds : [1],
          true
        ),
        solvedStopIds: sanitizeStopList(
          Array.isArray(data.solvedStopIds) ? data.solvedStopIds : [],
          false
        ),
        activeStopId: clampInt(Number(data.activeStopId ?? 1), 1, 5),
        studentMode: Boolean(data.studentMode),
        status: data.status === 'completed' ? 'completed' : 'in_progress',
        startedAtMs: startedTs,
        completedAtMs: completedTs,
      });
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function createTourSession(
  userId: string,
  state: {
    unlockedStopIds: number[];
    solvedStopIds: number[];
    activeStopId: number;
    studentMode: boolean;
  }
): Promise<void> {
  const safeUid = assertValidId(userId);
  const path = `tourSessions/${safeUid}`;
  const unlocked = sanitizeStopList(state.unlockedStopIds, true);
  const solved = sanitizeStopList(state.solvedStopIds, false);
  const isCompleted = solved.length === 5;

  const payload: Record<string, unknown> = {
    userId: safeUid,
    routeId: ROUTE_ID,
    unlockedStopIds: unlocked,
    solvedStopIds: solved,
    activeStopId: clampInt(state.activeStopId, 1, 5),
    studentMode: Boolean(state.studentMode),
    status: isCompleted ? 'completed' : 'in_progress',
    startedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (isCompleted) {
    payload.completedAt = serverTimestamp();
  }

  try {
    await setDoc(doc(db, 'tourSessions', safeUid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTourSession(
  userId: string,
  state: {
    unlockedStopIds: number[];
    solvedStopIds: number[];
    activeStopId: number;
    studentMode: boolean;
  }
): Promise<void> {
  const safeUid = assertValidId(userId);
  const path = `tourSessions/${safeUid}`;
  const unlocked = sanitizeStopList(state.unlockedStopIds, true);
  const solved = sanitizeStopList(state.solvedStopIds, false);
  const isCompleted = solved.length === 5;

  const updates: Record<string, unknown> = {
    unlockedStopIds: unlocked,
    solvedStopIds: solved,
    activeStopId: clampInt(state.activeStopId, 1, 5),
    studentMode: Boolean(state.studentMode),
    updatedAt: serverTimestamp(),
  };

  if (isCompleted) {
    updates.status = 'completed';
    updates.completedAt = serverTimestamp();
  }

  try {
    await updateDoc(doc(db, 'tourSessions', safeUid), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTourSession(userId: string): Promise<void> {
  const safeUid = assertValidId(userId);
  const path = `tourSessions/${safeUid}`;
  try {
    await deleteDoc(doc(db, 'tourSessions', safeUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToTrialFeedback(
  userId: string,
  canListAll: boolean,
  onData: (entries: RemoteFeedbackEntry[]) => void
): Unsubscribe {
  const safeUid = assertValidId(userId);
  const path = 'trialFeedback';
  const colRef = collection(db, 'trialFeedback');

  const q = canListAll
    ? query(colRef, orderBy('createdAt', 'desc'), limit(50))
    : query(colRef, where('userId', '==', safeUid), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const entries: RemoteFeedbackEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date();
        return {
          id: docSnap.id,
          userId: String(d.userId ?? ''),
          submittedAt: ts.toLocaleString('id-ID'),
          durationMinutes: clampInt(Number(d.durationMinutes ?? 45), 1, 300),
          stopsCompleted: clampInt(Number(d.stopsCompleted ?? 0), 0, 5),
          satisfaction: clampInt(Number(d.satisfaction ?? 5), 1, 5),
          willingnessToPay: String(d.willingnessToPay ?? ALLOWED_PRICE_OPTIONS[3]),
          confusingPart: String(d.confusingPart ?? ''),
          visitorType: String(d.visitorType ?? ALLOWED_VISITOR_TYPES[0]),
        };
      });
      entries.sort((a, b) => (a.id < b.id ? 1 : -1));
      onData(entries);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createTrialFeedback(
  userId: string,
  input: {
    visitorType: string;
    durationMinutes: number;
    stopsCompleted: number;
    satisfaction: number;
    willingnessToPay: string;
    confusingPart: string;
  }
): Promise<string> {
  const safeUid = assertValidId(userId);
  const feedbackId = assertValidId(
    `fb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );
  const path = `trialFeedback/${feedbackId}`;

  const safeVisitorType = (ALLOWED_VISITOR_TYPES as readonly string[]).includes(input.visitorType)
    ? input.visitorType
    : ALLOWED_VISITOR_TYPES[0];
  const safePrice = (ALLOWED_PRICE_OPTIONS as readonly string[]).includes(input.willingnessToPay)
    ? input.willingnessToPay
    : ALLOWED_PRICE_OPTIONS[3];
  const safeNotes = (input.confusingPart.trim() || 'Tidak ada kendala berarti').slice(
    0,
    CONFUSING_PART_MAX_LENGTH
  );

  const payload = {
    userId: safeUid,
    visitorType: safeVisitorType,
    durationMinutes: clampInt(input.durationMinutes, 1, 300),
    stopsCompleted: clampInt(input.stopsCompleted, 0, 5),
    satisfaction: clampInt(input.satisfaction, 1, 5),
    willingnessToPay: safePrice,
    confusingPart: safeNotes,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'trialFeedback', feedbackId), payload);
    return feedbackId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteTrialFeedback(feedbackId: string): Promise<void> {
  const safeId = assertValidId(feedbackId);
  const path = `trialFeedback/${safeId}`;
  try {
    await deleteDoc(doc(db, 'trialFeedback', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllStopAudioConfigs(): Promise<Partial<Record<TrackId, StopAudioConfig>>> {
  const results: Partial<Record<TrackId, StopAudioConfig>> = {};
  await Promise.all(
    FIXED_TRACK_IDS.map(async (trackId) => {
      const path = `stopAudioConfigs/${trackId}`;
      try {
        const snap = await getDoc(doc(db, 'stopAudioConfigs', trackId));
        if (!snap.exists()) return;
        const data = snap.data();
        const updatedTs = data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : null;
        if (typeof data.audioUrl === 'string' && data.audioUrl.startsWith('https://')) {
          results[trackId] = {
            trackId,
            fileName: String(data.fileName ?? `${trackId}.mp3`).slice(0, AUDIO_FILENAME_MAX_LENGTH),
            audioUrl: data.audioUrl.slice(0, AUDIO_URL_MAX_LENGTH),
            updatedBy: String(data.updatedBy ?? ''),
            updatedAtMs: updatedTs,
          };
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    })
  );
  return results;
}

export async function saveStopAudioConfig(
  trackId: string,
  adminUid: string,
  input: { fileName: string; audioUrl: string }
): Promise<void> {
  const safeTrackId = assertValidTrackId(trackId);
  const safeUid = assertValidId(adminUid);
  const trimmedUrl = input.audioUrl.trim();
  if (
    trimmedUrl.length < 10 ||
    trimmedUrl.length > AUDIO_URL_MAX_LENGTH ||
    !trimmedUrl.startsWith('https://')
  ) {
    throw new Error('Tautan audio harus diawali https:// dan maksimal 1.000 karakter.');
  }

  const safeFileName = (input.fileName.trim() || `${safeTrackId}.mp3`).slice(
    0,
    AUDIO_FILENAME_MAX_LENGTH
  );
  const path = `stopAudioConfigs/${safeTrackId}`;
  const ref = doc(db, 'stopAudioConfigs', safeTrackId);

  let exists = false;
  try {
    const existingSnap = await getDoc(ref);
    exists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (exists) {
    try {
      await updateDoc(ref, {
        fileName: safeFileName,
        audioUrl: trimmedUrl,
        updatedBy: safeUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(ref, {
        trackId: safeTrackId,
        fileName: safeFileName,
        audioUrl: trimmedUrl,
        updatedBy: safeUid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function deleteStopAudioConfig(trackId: string): Promise<void> {
  const safeTrackId = assertValidTrackId(trackId);
  const path = `stopAudioConfigs/${safeTrackId}`;
  try {
    await deleteDoc(doc(db, 'stopAudioConfigs', safeTrackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
