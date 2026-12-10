import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Upload,
  QrCode,
  MessageSquareText,
  Trash2,
  Check,
  Copy,
  Download,
  Globe,
  HardDrive,
  LogIn,
  LogOut,
  Lock,
  Music,
  User as UserIcon,
} from 'lucide-react';
import { TourStop } from '../data/tourData';
import { QrKitView } from './QrKitView';
import { FeedbackEntry } from './MysteryNotebookView';
import {
  ALLOWED_VISITOR_TYPES,
  AUDIO_URL_MAX_LENGTH,
  StopAudioConfig,
  TrackId,
} from '../services/firestoreTourService';
import { AdminSource } from '../contexts/FirebaseContext';

export interface LocalAudioMeta {
  trackId: TrackId;
  fileName: string;
  size: number;
  updatedAt: number;
  objectUrl: string;
}

export type AdminSection = 'audio' | 'qr' | 'feedback';

interface AdminPanelViewProps {
  stops: TourStop[];
  isSignedIn: boolean;
  isSigningIn: boolean;
  isAdmin: boolean;
  canListAllFeedback: boolean;
  adminSource: AdminSource;
  userEmail: string | null;
  initialSection?: AdminSection;
  localAudios: Partial<Record<TrackId, LocalAudioMeta>>;
  cloudAudioConfigs: Partial<Record<TrackId, StopAudioConfig>>;
  feedbackEntries: FeedbackEntry[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onUploadLocalAudio: (trackId: TrackId, file: File) => Promise<void>;
  onDeleteLocalAudio: (trackId: TrackId) => Promise<void>;
  onSaveCloudAudio: (trackId: TrackId, fileName: string, audioUrl: string) => Promise<void>;
  onDeleteCloudAudio: (trackId: TrackId) => Promise<void>;
  onDeleteFeedback: (feedbackId: string) => Promise<void>;
  onSimulateScan: (stopId: number) => void;
  onBackToProfile?: () => void;
}

interface TrackDescriptor {
  id: TrackId;
  title: string;
  detail: string;
  durationLabel: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function csvCell(value: string | number): string {
  const str = String(value).replace(/"/g, '""');
  return `"${str}"`;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  stops,
  isSignedIn,
  isSigningIn,
  isAdmin,
  canListAllFeedback,
  adminSource,
  userEmail,
  initialSection = 'audio',
  localAudios,
  cloudAudioConfigs,
  feedbackEntries,
  onSignIn,
  onSignOut,
  onUploadLocalAudio,
  onDeleteLocalAudio,
  onSaveCloudAudio,
  onDeleteCloudAudio,
  onDeleteFeedback,
  onSimulateScan,
  onBackToProfile,
}) => {
  const [section, setSection] = useState<AdminSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);
  const [urlDrafts, setUrlDrafts] = useState<Partial<Record<TrackId, string>>>({});
  const [nameDrafts, setNameDrafts] = useState<Partial<Record<TrackId, string>>>({});
  const [busyTrackId, setBusyTrackId] = useState<TrackId | null>(null);
  const [trackNotice, setTrackNotice] = useState<Partial<Record<TrackId, { type: 'ok' | 'err'; text: string }>>>({});

  const [visitorFilter, setVisitorFilter] = useState<string>('Semua');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingFeedbackId, setDeletingFeedbackId] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  const trackList: TrackDescriptor[] = useMemo(
    () => [
      {
        id: 'pitch-intro-30s',
        title: 'Prolog 30 detik',
        detail: 'Cuplikan pembuka di halaman Beranda',
        durationLabel: '0:30',
      },
      ...stops.map((stop) => ({
        id: `stop-${stop.id}` as TrackId,
        title: `Titik ${stop.id}: ${stop.siteName}`,
        detail: stop.chapterTitle,
        durationLabel: stop.audioDurationLabel,
      })),
      {
        id: 'epilogue-final',
        title: 'Epilog penutup',
        detail: 'Pesan dari Bandar Caruban (1924) di Catatan Misteri',
        durationLabel: '0:38',
      },
    ],
    [stops]
  );

  const filteredFeedback = useMemo(() => {
    if (visitorFilter === 'Semua') return feedbackEntries;
    return feedbackEntries.filter((item) => item.visitorType === visitorFilter);
  }, [feedbackEntries, visitorFilter]);

  const feedbackStats = useMemo(() => {
    const total = feedbackEntries.length;
    const completedAll = feedbackEntries.filter((f) => f.stopsCompleted === stops.length).length;
    const willing15kPlus = feedbackEntries.filter((f) =>
      [
        'Rp15.000 per orang',
        'Rp20.000 per orang',
        'Rp25.000 per orang',
        'Di atas Rp25.000 per orang',
      ].includes(f.willingnessToPay)
    ).length;
    const avgScore =
      total > 0
        ? (feedbackEntries.reduce((acc, item) => acc + item.satisfaction, 0) / total).toFixed(1)
        : '0.0';
    return {
      total,
      completedAll,
      completedPct: total > 0 ? Math.round((completedAll / total) * 100) : 0,
      willing15kPlus,
      willingPct: total > 0 ? Math.round((willing15kPlus / total) * 100) : 0,
      avgScore,
    };
  }, [feedbackEntries, stops.length]);

  const handleFileUpload = async (trackId: TrackId, file: File | undefined) => {
    if (!file) return;
    setBusyTrackId(trackId);
    setTrackNotice((prev) => ({ ...prev, [trackId]: undefined }));
    try {
      await onUploadLocalAudio(trackId, file);
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: {
          type: 'ok',
          text: `Berkas ${file.name} tersimpan dan langsung aktif di pemutar.`,
        },
      }));
    } catch {
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: {
          type: 'err',
          text: 'Gagal menyimpan berkas audio. Pastikan format berkas MP3, WAV, atau M4A.',
        },
      }));
    } finally {
      setBusyTrackId(null);
    }
  };

  const handleRemoveLocal = async (trackId: TrackId) => {
    setBusyTrackId(trackId);
    try {
      await onDeleteLocalAudio(trackId);
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: { type: 'ok', text: 'Berkas audio perangkat dihapus.' },
      }));
    } finally {
      setBusyTrackId(null);
    }
  };

  const handleSaveCloudUrl = async (trackId: TrackId, defaultTitle: string) => {
    const rawUrl = (urlDrafts[trackId] ?? cloudAudioConfigs[trackId]?.audioUrl ?? '').trim();
    const rawName = (
      nameDrafts[trackId] ??
      cloudAudioConfigs[trackId]?.fileName ??
      `${defaultTitle}.mp3`
    ).trim();

    if (!rawUrl.startsWith('https://') || rawUrl.length < 10) {
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: {
          type: 'err',
          text: 'Masukkan tautan audio yang diawali https:// agar bisa diputar semua pengunjung.',
        },
      }));
      return;
    }

    setBusyTrackId(trackId);
    setTrackNotice((prev) => ({ ...prev, [trackId]: undefined }));
    try {
      await onSaveCloudAudio(trackId, rawName, rawUrl);
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: {
          type: 'ok',
          text: 'Tautan audio publik tersimpan di Firestore untuk semua pengunjung.',
        },
      }));
    } catch (err) {
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: {
          type: 'err',
          text:
            err instanceof Error
              ? err.message
              : 'Gagal menyimpan tautan audio ke Firestore.',
        },
      }));
    } finally {
      setBusyTrackId(null);
    }
  };

  const handleRemoveCloudUrl = async (trackId: TrackId) => {
    setBusyTrackId(trackId);
    try {
      await onDeleteCloudAudio(trackId);
      setUrlDrafts((prev) => ({ ...prev, [trackId]: '' }));
      setTrackNotice((prev) => ({
        ...prev,
        [trackId]: { type: 'ok', text: 'Tautan audio publik dihapus dari Firestore.' },
      }));
    } finally {
      setBusyTrackId(null);
    }
  };

  const handleCopySummary = async () => {
    const report = [
      'REKAP UMPAN BALIK MVP — PETA CERITA CIREBON',
      `Total Responden: ${feedbackStats.total} orang`,
      `Menuntaskan 5/5 Titik: ${feedbackStats.completedAll}/${feedbackStats.total} (${feedbackStats.completedPct}%)`,
      `Bersedia Bayar >= Rp15.000: ${feedbackStats.willing15kPlus}/${feedbackStats.total} (${feedbackStats.willingPct}%)`,
      `Rata-rata Kepuasan: ${feedbackStats.avgScore} / 5.0`,
      '',
      'Detail Responden:',
      ...filteredFeedback.map(
        (f, i) =>
          `${i + 1}. [${f.visitorType}] ${f.stopsCompleted}/5 titik, ${f.durationMinutes} mnt, Skor ${f.satisfaction}/5, Harga: ${f.willingnessToPay} — "${f.confusingPart}" (${f.submittedAt})`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
    } catch {
      // Ignore clipboard failures
    }
    setCopiedReport(true);
    window.setTimeout(() => setCopiedReport(false), 2000);
  };

  const handleDownloadCsv = () => {
    const headers = [
      'ID',
      'Waktu Kirim',
      'Profil Pengunjung',
      'Titik Selesai',
      'Durasi (menit)',
      'Skor Kepuasan',
      'Kesediaan Bayar',
      'Catatan',
    ];
    const rows = filteredFeedback.map((item) =>
      [
        csvCell(item.id),
        csvCell(item.submittedAt),
        csvCell(item.visitorType),
        csvCell(item.stopsCompleted),
        csvCell(item.durationMinutes),
        csvCell(item.satisfaction),
        csvCell(item.willingnessToPay),
        csvCell(item.confusingPart),
      ].join(',')
    );
    const csv = [headers.map(csvCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `umpan-balik-peta-cerita-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleConfirmDeleteFeedback = async (feedbackId: string) => {
    setDeletingFeedbackId(feedbackId);
    try {
      await onDeleteFeedback(feedbackId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingFeedbackId(null);
    }
  };

  if (!isAdmin) {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <div className="rounded-2xl bg-[#F1F5F9] p-7 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#475569]">
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>Akses khusus admin</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[#101828]">
            Panel Admin Peta Cerita
          </h1>

          {isSignedIn ? (
            <div className="space-y-4">
              <p className="text-base text-[#475569] leading-relaxed">
                Anda masuk sebagai <strong className="text-[#101828]">{userEmail}</strong>, namun
                akun ini belum memiliki atribut admin di Firebase. Menu Admin Panel akan aktif di
                dalam menu profil saat Anda masuk memakai akun dengan atribut admin.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {onBackToProfile && (
                  <button
                    type="button"
                    onClick={onBackToProfile}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px]"
                  >
                    <UserIcon className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali ke Profil</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-sm font-medium text-[#101828] transition-colors min-h-[44px]"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Keluar dan ganti akun</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-base text-[#475569] leading-relaxed">
                Masuk dengan akun Google yang memiliki atribut admin untuk mengunggah audio rute,
                mencetak plakat QR, dan melihat seluruh hasil umpan balik uji coba.
              </p>
              <button
                type="button"
                onClick={() => void onSignIn()}
                disabled={isSigningIn}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] disabled:opacity-60 text-white text-sm font-medium transition-colors min-h-[44px]"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{isSigningIn ? 'Menghubungkan...' : 'Masuk dengan akun Admin'}</span>
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  const uploadedLocalCount = Object.keys(localAudios).length;
  const publishedCloudCount = Object.keys(cloudAudioConfigs).length;

  return (
    <section className="space-y-10">
      {/* Blue Admin Header Band */}
      <div className="cobalt-stage rounded-2xl bg-[#0E3A7E] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 no-print">
        <div className="space-y-2 max-w-[62ch]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-[#BFDBFE]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>
                Masuk sebagai admin ({userEmail}
                {adminSource === 'owner'
                  ? ', pemilik proyek'
                  : adminSource === 'claim'
                    ? ', klaim admin'
                    : ', peran Firestore'}
                )
              </span>
            </div>
            {onBackToProfile && (
              <button
                type="button"
                onClick={onBackToProfile}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/12 hover:bg-white/20 text-xs font-medium text-white transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Profil</span>
              </button>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-white">Panel Admin</h1>
          <p className="text-sm sm:text-base text-[#DBEAFE] leading-relaxed">
            Kelola rekaman audio tiap titik wisata, cetak plakat QR lokasi, dan pantau hasil umpan
            balik pengujian lapangan dari satu tempat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSection('audio')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
              section === 'audio'
                ? 'bg-white text-[#0E3A7E]'
                : 'bg-white/12 text-white hover:bg-white/20'
            }`}
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Unggah Audio</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('qr')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
              section === 'qr'
                ? 'bg-white text-[#0E3A7E]'
                : 'bg-white/12 text-white hover:bg-white/20'
            }`}
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
            <span>Cetak QR</span>
          </button>

          <button
            type="button"
            onClick={() => setSection('feedback')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
              section === 'feedback'
                ? 'bg-white text-[#0E3A7E]'
                : 'bg-white/12 text-white hover:bg-white/20'
            }`}
          >
            <MessageSquareText className="w-4 h-4" aria-hidden="true" />
            <span>Hasil Umpan Balik ({feedbackEntries.length})</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: UNGGAH AUDIO */}
      {section === 'audio' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div className="space-y-1 max-w-[64ch]">
              <h2 className="text-2xl font-semibold text-[#101828]">Kelola audio cerita rute</h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Unggah berkas MP3, WAV, atau M4A untuk langsung diputar di perangkat ini, atau
                simpan tautan audio publik HTTPS ke Firestore agar seluruh pengunjung mendengarkan
                rekaman yang sama.
              </p>
            </div>
            <div className="text-sm text-[#475569] tabular-nums shrink-0">
              {uploadedLocalCount} audio lokal, {publishedCloudCount} tautan publik aktif
            </div>
          </div>

          <div className="space-y-5">
            {trackList.map((track) => {
              const localFile = localAudios[track.id];
              const cloudCfg = cloudAudioConfigs[track.id];
              const isBusy = busyTrackId === track.id;
              const notice = trackNotice[track.id];
              const draftUrl = urlDrafts[track.id] ?? cloudCfg?.audioUrl ?? '';
              const draftName = nameDrafts[track.id] ?? cloudCfg?.fileName ?? '';

              return (
                <article
                  key={track.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <h3 className="text-lg font-semibold text-[#101828]">{track.title}</h3>
                      <p className="text-sm text-[#475569]">
                        {track.detail} (durasi bawaan {track.durationLabel})
                      </p>
                    </div>

                    <div className="text-xs font-medium shrink-0">
                      {localFile ? (
                        <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                          <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                          Aktif dari berkas unggahan
                        </span>
                      ) : cloudCfg ? (
                        <span className="inline-flex items-center gap-1.5 text-[#0E3A7E]">
                          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                          Aktif dari tautan publik Firestore
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#64748B]">
                          <Music className="w-3.5 h-3.5" aria-hidden="true" />
                          Memakai narasi suara bawaan
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Local Audio File Upload (IndexedDB) */}
                    <div className="rounded-xl bg-[#F1F5F9] p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#101828]">
                          Unggah berkas audio (MP3 / WAV / M4A)
                        </p>
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-xs font-medium cursor-pointer transition-colors whitespace-nowrap min-h-[36px]">
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{localFile ? 'Ganti berkas' : 'Pilih berkas'}</span>
                          <input
                            type="file"
                            accept="audio/*"
                            disabled={isBusy}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleFileUpload(track.id, file);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {localFile ? (
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2 text-xs text-[#475569]">
                            <span className="font-medium text-[#101828] truncate">
                              {localFile.fileName}
                            </span>
                            <span className="tabular-nums shrink-0">
                              {formatBytes(localFile.size)}
                            </span>
                          </div>
                          <audio
                            controls
                            src={localFile.objectUrl}
                            className="w-full h-9"
                            preload="metadata"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleRemoveLocal(track.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B43E28] hover:underline"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hapus berkas unggahan</span>
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-[#475569] leading-relaxed">
                          Berkas disimpan di penyimpanan peramban perangkat ini agar siap diputar
                          tanpa batas ukuran 1 MB.
                        </p>
                      )}
                    </div>

                    {/* Public HTTPS Audio URL (Firestore) */}
                    <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-3">
                      <p className="text-sm font-semibold text-[#101828]">
                        Publikasikan tautan audio HTTPS (Firestore)
                      </p>

                      <div className="space-y-2">
                        <input
                          type="url"
                          maxLength={AUDIO_URL_MAX_LENGTH}
                          value={draftUrl}
                          onChange={(e) =>
                            setUrlDrafts((prev) => ({ ...prev, [track.id]: e.target.value }))
                          }
                          placeholder="https://contoh-hosting.com/audio/titik-1.mp3"
                          aria-label={`Tautan audio HTTPS untuk ${track.title}`}
                          className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-xs text-[#101828] focus:border-[#0E3A7E]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            maxLength={160}
                            value={draftName}
                            onChange={(e) =>
                              setNameDrafts((prev) => ({ ...prev, [track.id]: e.target.value }))
                            }
                            placeholder="Label berkas (opsional)"
                            aria-label={`Label berkas untuk ${track.title}`}
                            className="flex-1 min-w-[140px] h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-xs text-[#101828] focus:border-[#0E3A7E]"
                          />
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSaveCloudUrl(track.id, track.id)}
                            className="px-3.5 h-10 rounded-lg bg-[#0E3A7E] hover:bg-[#0A2C61] disabled:opacity-60 text-white text-xs font-medium transition-colors whitespace-nowrap"
                          >
                            Simpan publik
                          </button>
                          {cloudCfg && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleRemoveCloudUrl(track.id)}
                              className="px-3 h-10 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#B43E28] text-xs font-medium text-[#B43E28] transition-colors whitespace-nowrap"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>

                      {cloudCfg && !localFile && (
                        <audio
                          controls
                          src={cloudCfg.audioUrl}
                          className="w-full h-9"
                          preload="none"
                        />
                      )}
                    </div>
                  </div>

                  {notice && (
                    <p
                      role="status"
                      className={`text-xs font-medium ${
                        notice.type === 'ok' ? 'text-[#15803D]' : 'text-[#991B1B]'
                      }`}
                    >
                      {notice.text}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: CETAK QR */}
      {section === 'qr' && <QrKitView stops={stops} onSimulateScan={onSimulateScan} />}

      {/* SECTION 3: HASIL UMPAN BALIK */}
      {section === 'feedback' && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div className="space-y-1 max-w-[62ch]">
              <h2 className="text-2xl font-semibold text-[#101828]">Hasil umpan balik uji coba</h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Rekap langsung dari Cloud Firestore untuk memantau penyelesaian rute, skor
                kepuasan, dan kesediaan bayar responden.
              </p>
            </div>

            {feedbackEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-sm font-medium text-[#101828] transition-colors min-h-[44px] whitespace-nowrap"
                >
                  {copiedReport ? (
                    <>
                      <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                      <span>Ringkasan tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Salin ringkasan</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Unduh CSV</span>
                </button>
              </div>
            )}
          </div>

          {!canListAllFeedback && (
            <div className="p-4 rounded-xl bg-[#F1F5F9] text-sm text-[#475569]">
              Akun admin Firestore Anda saat ini menampilkan catatan milik Anda sendiri. Untuk
              memuat daftar umpan balik dari semua akun pengguna, gunakan akun pemilik proyek atau
              tambahkan klaim khusus <strong className="text-[#101828]">admin: true</strong> di
              Firebase Authentication.
            </div>
          )}

          {/* Validation KPI Summary */}
          <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#F1F5F9] p-5">
              <dt className="text-xs font-medium text-[#475569]">Total responden</dt>
              <dd className="text-3xl font-bold tabular-nums text-[#101828] mt-1">
                {feedbackStats.total}
              </dd>
            </div>
            <div className="rounded-2xl bg-[#F1F5F9] p-5">
              <dt className="text-xs font-medium text-[#475569]">Menuntaskan 5 titik</dt>
              <dd className="text-3xl font-bold tabular-nums text-[#0E3A7E] mt-1">
                {feedbackStats.completedPct}%
              </dd>
              <p className="text-xs text-[#64748B] tabular-nums mt-1">
                {feedbackStats.completedAll} dari {feedbackStats.total} orang (target 70%)
              </p>
            </div>
            <div className="rounded-2xl bg-[#F1F5F9] p-5">
              <dt className="text-xs font-medium text-[#475569]">Bersedia bayar ≥ Rp15.000</dt>
              <dd className="text-3xl font-bold tabular-nums text-[#0E3A7E] mt-1">
                {feedbackStats.willingPct}%
              </dd>
              <p className="text-xs text-[#64748B] tabular-nums mt-1">
                {feedbackStats.willing15kPlus} dari {feedbackStats.total} orang (target 50%)
              </p>
            </div>
            <div className="rounded-2xl bg-[#F1F5F9] p-5">
              <dt className="text-xs font-medium text-[#475569]">Rata-rata kepuasan</dt>
              <dd className="text-3xl font-bold tabular-nums text-[#101828] mt-1">
                {feedbackStats.avgScore}
              </dd>
              <p className="text-xs text-[#64748B] mt-1">Skala 1 sampai 5 (target 4,0)</p>
            </div>
          </dl>

          {/* Visitor Segment Filter */}
          <div className="flex flex-wrap items-center gap-2">
            {['Semua', ...ALLOWED_VISITOR_TYPES].map((segment) => {
              const isSelected = visitorFilter === segment;
              return (
                <button
                  key={segment}
                  type="button"
                  onClick={() => setVisitorFilter(segment)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#0E3A7E] text-white'
                      : 'bg-[#F1F5F9] text-[#475569] hover:text-[#101828]'
                  }`}
                >
                  {segment}
                </button>
              );
            })}
          </div>

          {/* Respondent List */}
          {filteredFeedback.length === 0 ? (
            <div className="rounded-2xl bg-[#F1F5F9] p-8 text-center text-sm text-[#475569]">
              Belum ada umpan balik pada kategori ini. Minta penguji mengisi formulir di halaman
              Catatan Misteri setelah menyelesaikan rute.
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {filteredFeedback.map((item) => (
                <div
                  key={item.id}
                  className="py-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-semibold text-[#101828]">{item.visitorType}</span>
                      <span className="text-[#0E3A7E] font-medium">{item.willingnessToPay}</span>
                      <span className="text-xs tabular-nums text-[#64748B]">
                        {item.submittedAt}
                      </span>
                    </div>
                    <p className="text-sm text-[#475569] leading-relaxed max-w-[68ch]">
                      {item.confusingPart}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 shrink-0">
                    <div className="text-xs tabular-nums text-[#475569] space-x-3">
                      <span>{item.stopsCompleted}/5 titik</span>
                      <span>{item.durationMinutes} mnt</span>
                      <span className="font-semibold text-[#101828]">
                        Skor {item.satisfaction}/5
                      </span>
                    </div>

                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingFeedbackId === item.id}
                          onClick={() => void handleConfirmDeleteFeedback(item.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#B43E28] hover:bg-[#96321F] text-white text-xs font-medium min-h-[34px]"
                        >
                          {deletingFeedbackId === item.id ? 'Menghapus...' : 'Ya, hapus'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-medium text-[#475569] min-h-[34px]"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#B43E28] min-h-[34px]"
                        title="Hapus data umpan balik ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
