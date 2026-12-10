import React, { useState } from 'react';
import {
  ShieldCheck,
  User as UserIcon,
  Cloud,
  LogIn,
  LogOut,
  Check,
  Lock,
  BookOpen,
  RotateCcw,
  Upload,
  QrCode,
  MessageSquareText,
  Compass,
  Moon,
  Sun,
} from 'lucide-react';
import { TourStop } from '../data/tourData';
import { FeedbackEntry } from './MysteryNotebookView';
import { AdminSource } from '../contexts/FirebaseContext';
import { AdminSection } from './AdminPanelView';

interface ProfilePanelViewProps {
  stops: TourStop[];
  isSignedIn: boolean;
  isSigningIn: boolean;
  isAdmin: boolean;
  adminSource: AdminSource;
  displayName: string | null;
  userEmail: string | null;
  photoURL: string | null;
  userId: string | null;
  unlockedStopIds: number[];
  solvedStopIds: number[];
  activeStopId: number;
  studentMode: boolean;
  startedAt: number | null;
  completedAt: number | null;
  feedbackEntries: FeedbackEntry[];
  uploadedAudioCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onToggleStudentMode: (enabled: boolean) => void;
  onSelectStop: (stopId: number) => void;
  onOpenNotebook: () => void;
  onOpenAdminPanel: (section?: AdminSection) => void;
  onResetTour: () => void;
}

export const ProfilePanelView: React.FC<ProfilePanelViewProps> = ({
  stops,
  isSignedIn,
  isSigningIn,
  isAdmin,
  adminSource,
  displayName,
  userEmail,
  photoURL,
  userId,
  unlockedStopIds,
  solvedStopIds,
  activeStopId,
  studentMode,
  startedAt,
  completedAt,
  feedbackEntries,
  uploadedAudioCount,
  theme,
  onToggleTheme,
  onSignIn,
  onSignOut,
  onToggleStudentMode,
  onSelectStop,
  onOpenNotebook,
  onOpenAdminPanel,
  onResetTour,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isSignedIn || !userEmail) {
    return (
      <section className="max-w-2xl mx-auto py-8">
        <div className="rounded-2xl bg-[#F1F5F9] p-7 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-[#475569]">
            <UserIcon className="w-4 h-4" aria-hidden="true" />
            <span>Akun Peta Cerita</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold text-[#101828]">
            Masuk untuk membuka profil Anda
          </h1>

          <p className="text-base text-[#475569] leading-relaxed">
            Simpan progres perjalanan 5 titik di Cloud Firestore, akses riwayat umpan balik Anda,
            dan buka Panel Admin jika akun Anda terdaftar sebagai admin.
          </p>

          <button
            type="button"
            onClick={() => void onSignIn()}
            disabled={isSigningIn}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] disabled:opacity-60 text-white text-sm font-medium transition-colors min-h-[44px]"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>{isSigningIn ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
          </button>
        </div>
      </section>
    );
  }

  const nameToShow = displayName?.trim() || userEmail.split('@')[0] || 'Pengguna';
  const initials = nameToShow
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const progressPercent = Math.round((solvedStopIds.length / stops.length) * 100);
  const isCompleted = stops.every((s) => solvedStopIds.includes(s.id));
  const tourStatusLabel = isCompleted
    ? 'Seluruh 5 titik selesai'
    : startedAt !== null || solvedStopIds.length > 0
      ? `Sedang berjalan di Titik ${activeStopId}`
      : 'Belum memulai perjalanan';

  const roleDescription = isAdmin
    ? adminSource === 'owner'
      ? 'Admin (pemilik proyek)'
      : adminSource === 'claim'
        ? 'Admin (klaim Firebase Auth)'
        : 'Admin (peran Firestore)'
    : 'Pengguna terdaftar';

  const elapsedMinutes =
    startedAt !== null
      ? Math.max(1, Math.round(((completedAt ?? Date.now()) - startedAt) / 60000))
      : null;

  const ownFeedback = userId
    ? feedbackEntries.filter((entry) => {
        const remote = entry as FeedbackEntry & { userId?: string };
        return !remote.userId || remote.userId === userId;
      })
    : feedbackEntries;

  return (
    <section className="space-y-10">
      {/* Identity Header Band */}
      <div
        className={`rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 ${
          isAdmin ? 'cobalt-stage bg-[#0E3A7E] text-white' : 'bg-[#F1F5F9] text-[#101828]'
        }`}
      >
        <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
          {photoURL && !avatarFailed ? (
            <img
              src={photoURL}
              alt={nameToShow}
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className={`w-16 h-16 rounded-full object-cover shrink-0 ${
                isAdmin ? 'ring-2 ring-white/30' : 'ring-2 ring-white'
              }`}
            />
          ) : (
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold shrink-0 ${
                isAdmin ? 'bg-white text-[#0E3A7E]' : 'bg-[#0E3A7E] text-white'
              }`}
              aria-hidden="true"
            >
              {initials || 'P'}
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg ${
                  isAdmin
                    ? 'bg-white/15 text-[#DBEAFE]'
                    : 'bg-white text-[#0E3A7E] border border-[#CBD5E1]'
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{roleDescription}</span>
              </span>

              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  isAdmin ? 'text-[#BFDBFE]' : 'text-[#15803D]'
                }`}
              >
                <Cloud className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tersinkronisasi ke Cloud Firestore</span>
              </span>
            </div>

            <h1
              className={`text-2xl sm:text-3xl font-semibold truncate ${
                isAdmin ? 'text-white' : 'text-[#101828]'
              }`}
            >
              {nameToShow}
            </h1>
            <p className={`text-sm truncate ${isAdmin ? 'text-[#DBEAFE]' : 'text-[#475569]'}`}>
              {userEmail}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onOpenAdminPanel('audio')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] text-[#0E3A7E] text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Buka Panel Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void onSignOut()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap ${
              isAdmin
                ? 'bg-white/12 hover:bg-white/20 text-white'
                : 'bg-white border border-[#CBD5E1] hover:border-[#101828] text-[#101828]'
            }`}
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Admin Workspace Shortcuts (Only for logged-in Admins) */}
      {isAdmin && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#101828]">
                Akses cepat Panel Admin
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                Semua alat pengelolaan rute, pencetakan plakat QR, dan rekap umpan balik berada di
                Panel Admin.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => onOpenAdminPanel('audio')}
              className="text-left rounded-2xl border border-[#CBD5E1] hover:border-[#0E3A7E] bg-white p-5 space-y-2 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0E3A7E]/10 text-[#0E3A7E]">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#101828]">Unggah audio rute</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Unggah rekaman lokal atau simpan tautan HTTPS untuk 7 trek cerita (
                {uploadedAudioCount} aktif).
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenAdminPanel('qr')}
              className="text-left rounded-2xl border border-[#CBD5E1] hover:border-[#0E3A7E] bg-white p-5 space-y-2 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0E3A7E]/10 text-[#0E3A7E]">
                <QrCode className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#101828]">Cetak 5 plakat QR</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Cetak plakat QR siap pindai untuk tiap situs atau jalankan simulasi pindai lapangan.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenAdminPanel('feedback')}
              className="text-left rounded-2xl border border-[#CBD5E1] hover:border-[#0E3A7E] bg-white p-5 space-y-2 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0E3A7E]/10 text-[#0E3A7E]">
                <MessageSquareText className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#101828]">Hasil umpan balik</h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Pantau {feedbackEntries.length} catatan responden uji coba, salin ringkasan, dan
                unduh CSV.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* Main Profile Grid: Tour Progress + Account Preferences & Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-2">
        {/* Left: Progress across 5 stops */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#101828]">
                Progres tur saya
              </h2>
              <p className="text-sm text-[#475569] mt-1">
                {tourStatusLabel}
                {elapsedMinutes !== null ? ` (${elapsedMinutes} menit tercatat)` : ''}
              </p>
            </div>
            <span className="text-sm font-semibold tabular-nums text-[#0E3A7E]">
              {solvedStopIds.length} dari {stops.length} titik tuntas ({progressPercent}%)
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0E3A7E] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <ol className="divide-y divide-[#E2E8F0]">
            {stops.map((stop) => {
              const isSolved = solvedStopIds.includes(stop.id);
              const isUnlocked = unlockedStopIds.includes(stop.id);
              return (
                <li key={stop.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.id)}
                    className="w-full text-left flex items-center justify-between gap-4 group"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 ${
                          isSolved
                            ? 'bg-[#15803D] text-white'
                            : isUnlocked
                              ? 'bg-[#0E3A7E] text-white'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {isSolved ? (
                          <Check className="w-4 h-4" aria-hidden="true" />
                        ) : !isUnlocked ? (
                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          stop.id
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-[#101828] group-hover:text-[#0E3A7E] transition-colors truncate">
                          {stop.siteName}
                        </p>
                        <p className="text-sm text-[#475569] truncate">{stop.chapterTitle}</p>
                      </div>
                    </div>

                    <span className="text-xs font-medium whitespace-nowrap shrink-0">
                      {isSolved ? (
                        <span className="text-[#15803D]">Selesai</span>
                      ) : isUnlocked ? (
                        <span className="text-[#0E3A7E]">Terbuka</span>
                      ) : (
                        <span className="text-[#64748B]">Terkunci</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onSelectStop(activeStopId)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Lanjutkan di Titik {activeStopId}</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotebook}
              className="px-5 py-3 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#101828] text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
            >
              Buka catatan misteri
            </button>
          </div>
        </div>

        {/* Right: Preferences & Personal Feedback */}
        <div className="lg:col-span-5 space-y-6">
          {/* Preferences */}
          <div className="rounded-2xl bg-[#F1F5F9] p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#101828]">Preferensi kunjungan</h2>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-sm font-medium text-[#101828]">
                  <BookOpen className="w-4 h-4 text-[#0E3A7E]" aria-hidden="true" />
                  <span>Mode Pelajar</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleStudentMode(!studentMode)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap ${
                    studentMode
                      ? 'bg-[#0E3A7E] text-white'
                      : 'bg-white text-[#475569] border border-[#CBD5E1] hover:text-[#101828]'
                  }`}
                >
                  {studentMode ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Menampilkan fakta sejarah tambahan, pertanyaan eksplorasi, dan lembar kerja di tiap
                titik rute.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-sm font-medium text-[#101828]">
                  {theme === 'dark' ? (
                    <Moon className="w-4 h-4 text-[#0E3A7E]" aria-hidden="true" />
                  ) : (
                    <Sun className="w-4 h-4 text-[#0E3A7E]" aria-hidden="true" />
                  )}
                  <span>Tema gelap</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={theme === 'dark'}
                  onClick={onToggleTheme}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap ${
                    theme === 'dark'
                      ? 'bg-[#0E3A7E] text-white'
                      : 'bg-white text-[#475569] border border-[#CBD5E1] hover:text-[#101828]'
                  }`}
                >
                  {theme === 'dark' ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">
                Gunakan tampilan gelap agar layar lebih nyaman dilihat saat berjalan di malam hari.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
              <p className="text-sm font-medium text-[#101828]">Atur ulang perjalanan</p>
              <p className="text-xs text-[#475569] leading-relaxed">
                Hapus progres kunci dan fragmen surat pada akun ini agar bisa memulai ulang dari
                Titik 1.
              </p>
              {confirmReset ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetTour();
                      setConfirmReset(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#B43E28] hover:bg-[#96321F] text-white text-xs font-medium min-h-[38px]"
                  >
                    Ya, ulangi dari Titik 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#475569] text-xs font-medium min-h-[38px]"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#B43E28] text-xs font-medium text-[#475569] hover:text-[#B43E28] transition-colors min-h-[38px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ulangi progres tur</span>
                </button>
              )}
            </div>
          </div>

          {/* Personal Feedback History */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[#101828]">
                Umpan balik saya ({ownFeedback.length})
              </h2>
              <button
                type="button"
                onClick={onOpenNotebook}
                className="text-xs font-medium text-[#0E3A7E] hover:underline"
              >
                Tulis baru
              </button>
            </div>

            {ownFeedback.length === 0 ? (
              <p className="text-sm text-[#475569] leading-relaxed">
                Anda belum mengirim umpan balik uji coba. Selesaikan rute lalu isi formulir singkat
                di halaman Catatan Misteri.
              </p>
            ) : (
              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {ownFeedback.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl bg-[#F8FAFC] text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[#475569]">
                      <span className="font-semibold text-[#101828]">{item.visitorType}</span>
                      <span className="tabular-nums">
                        Skor {item.satisfaction}/5, {item.stopsCompleted}/5 titik
                      </span>
                    </div>
                    <p className="text-[#0E3A7E] font-medium">{item.willingnessToPay}</p>
                    <p className="text-[#475569]">{item.confusingPart}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
