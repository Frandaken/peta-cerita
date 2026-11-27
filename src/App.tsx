import React, { useEffect, useState } from 'react';
import { ArrowRight, ShieldAlert, Headphones, MapPin, BookOpen, QrCode, Check } from 'lucide-react';
import { PITCH_INTRO_AUDIO, ROUTE_SUMMARY, TOUR_STOPS } from './data/tourData';
import { AudioStoryPlayer } from './components/AudioStoryPlayer';
import { HeritageRouteMap } from './components/HeritageRouteMap';
import { StopDetailPanel } from './components/StopDetailPanel';
import { FeedbackEntry, MysteryNotebookView } from './components/MysteryNotebookView';
import { QrKitView } from './components/QrKitView';

type ActiveTab = 'beranda' | 'rute' | 'catatan' | 'qr';

interface StoredTourState {
  unlockedStopIds: number[];
  solvedStopIds: number[];
  activeStopId: number;
  studentMode: boolean;
  startedAt: number | null;
  completedAt: number | null;
}

const STORAGE_KEY = 'peta_cerita_cirebon_mvp_v1';
const FEEDBACK_KEY = 'peta_cerita_cirebon_feedback_v1';

function loadInitialState(): StoredTourState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredTourState>;
      return {
        unlockedStopIds: Array.isArray(parsed.unlockedStopIds) && parsed.unlockedStopIds.length > 0 ? parsed.unlockedStopIds : [1],
        solvedStopIds: Array.isArray(parsed.solvedStopIds) ? parsed.solvedStopIds : [],
        activeStopId: typeof parsed.activeStopId === 'number' ? parsed.activeStopId : 1,
        studentMode: Boolean(parsed.studentMode),
        startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : null,
        completedAt: typeof parsed.completedAt === 'number' ? parsed.completedAt : null,
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    unlockedStopIds: [1],
    solvedStopIds: [],
    activeStopId: 1,
    studentMode: false,
    startedAt: null,
    completedAt: null,
  };
}

function loadFeedbackEntries(): FeedbackEntry[] {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

function getQueryStopId(): number | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('titik');
  if (!raw) return null;
  const num = Number(raw);
  if (Number.isInteger(num) && num >= 1 && num <= TOUR_STOPS.length) {
    return num;
  }
  return null;
}

export default function App() {
  const initialQrStop = getQueryStopId();
  const [tourState, setTourState] = useState<StoredTourState>(() => {
    const saved = loadInitialState();
    if (initialQrStop !== null) {
      return {
        ...saved,
        activeStopId: initialQrStop,
        unlockedStopIds: Array.from(new Set([...saved.unlockedStopIds, initialQrStop])),
        startedAt: saved.startedAt ?? Date.now(),
      };
    }
    return saved;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>(initialQrStop !== null ? 'rute' : 'beranda');
  const [arrivedViaQrStopId, setArrivedViaQrStopId] = useState<number | null>(initialQrStop);
  const [feedbackEntries, setFeedbackEntries] = useState<FeedbackEntry[]>(loadFeedbackEntries);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tourState));
    } catch {
      // Ignore storage write errors
    }
  }, [tourState]);

  useEffect(() => {
    try {
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedbackEntries));
    } catch {
      // Ignore
    }
  }, [feedbackEntries]);

  const activeStop = TOUR_STOPS.find((s) => s.id === tourState.activeStopId) ?? TOUR_STOPS[0];
  const nextStop = TOUR_STOPS.find((s) => s.id === activeStop.id + 1) ?? null;

  const updateUrlParam = (stopId: number | null) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (stopId === null) {
      url.searchParams.delete('titik');
    } else {
      url.searchParams.set('titik', String(stopId));
    }
    window.history.replaceState({}, '', url.toString());
  };

  const handleStartOrContinueTour = () => {
    setTourState((prev) => ({
      ...prev,
      startedAt: prev.startedAt ?? Date.now(),
    }));
    setActiveTab('rute');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStop = (stopId: number) => {
    setTourState((prev) => ({
      ...prev,
      activeStopId: stopId,
      startedAt: prev.startedAt ?? Date.now(),
    }));
    setArrivedViaQrStopId(null);
    updateUrlParam(stopId);
    setActiveTab('rute');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulateQrScan = (stopId: number) => {
    setTourState((prev) => ({
      ...prev,
      activeStopId: stopId,
      unlockedStopIds: Array.from(new Set([...prev.unlockedStopIds, stopId])),
      startedAt: prev.startedAt ?? Date.now(),
    }));
    setArrivedViaQrStopId(stopId);
    updateUrlParam(stopId);
    setActiveTab('rute');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSolveStop = (stopId: number) => {
    setTourState((prev) => {
      const nextSolved = Array.from(new Set([...prev.solvedStopIds, stopId]));
      const nextUnlocked =
        stopId < TOUR_STOPS.length
          ? Array.from(new Set([...prev.unlockedStopIds, stopId + 1]))
          : prev.unlockedStopIds;
      const isNowComplete = TOUR_STOPS.every((s) => nextSolved.includes(s.id));
      return {
        ...prev,
        solvedStopIds: nextSolved,
        unlockedStopIds: nextUnlocked,
        startedAt: prev.startedAt ?? Date.now(),
        completedAt: isNowComplete ? prev.completedAt ?? Date.now() : prev.completedAt,
      };
    });
  };

  const handleResetTour = () => {
    setTourState({
      unlockedStopIds: [1],
      solvedStopIds: [],
      activeStopId: 1,
      studentMode: tourState.studentMode,
      startedAt: null,
      completedAt: null,
    });
    setArrivedViaQrStopId(null);
    updateUrlParam(null);
  };

  const handleToggleStudentMode = (enabled: boolean) => {
    setTourState((prev) => ({ ...prev, studentMode: enabled }));
  };

  const handleSubmitFeedback = (entry: FeedbackEntry) => {
    setFeedbackEntries((prev) => [entry, ...prev]);
  };

  const progressPercent = Math.round((tourState.solvedStopIds.length / TOUR_STOPS.length) * 100);
  const hasProgress = tourState.solvedStopIds.length > 0 || tourState.startedAt !== null;

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'rute', label: 'Peta Rute' },
    { id: 'catatan', label: 'Catatan Misteri' },
    { id: 'qr', label: 'Kit QR' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1A1918]">
      {/* Top Bar Contract: Single row, 3 distinct zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E5E2DA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element display wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('beranda');
              updateUrlParam(null);
            }}
            className="font-serif text-xl font-semibold tracking-tight text-[#1A1918] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Peta Cerita
          </button>

          {/* Zone 2: 4 concise single-line text nav links (desktop) */}
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isCurrent
                      ? 'text-[#1D3E6E] font-medium border-[#1D3E6E]'
                      : 'text-[#57534E] border-transparent hover:text-[#1A1918] hover:border-[#D6D3CB]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleStartOrContinueTour}
              className="px-4 py-2 bg-[#1D3E6E] hover:bg-[#163056] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {hasProgress ? 'Lanjutkan Tur' : 'Mulai Tur'}
            </button>
          </div>
        </div>
      </header>

      {/* Non-sticky mobile navigation bar (keeps total sticky height <= 8% of mobile viewport) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden border-b border-[#E5E2DA] bg-white overflow-x-auto no-print"
      >
        <div className="flex items-center px-4 gap-1 min-w-max">
          {navItems.map((item) => {
            const isCurrent = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-3 text-xs font-medium whitespace-nowrap shrink-0 min-h-[44px] border-b-2 transition-colors ${
                  isCurrent
                    ? 'text-[#1D3E6E] border-[#1D3E6E]'
                    : 'text-[#57534E] border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Thin reading / route progress hairline when inside active tour */}
      {activeTab === 'rute' && (
        <div className="w-full h-1 bg-[#E7E5E0] no-print" aria-hidden="true">
          <div
            className="h-full bg-[#1D3E6E] transition-all duration-300"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>
      )}

      {/* Main Content Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {activeTab === 'beranda' && (
          <div className="space-y-12 sm:space-y-16">
            {/* Editorial Asymmetric Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="text-xs text-[#57534E]">
                    Tur Audio Misteri Berbasis QR · {ROUTE_SUMMARY.city} · Tanpa Instal Aplikasi
                  </p>
                  <h1 className="text-4xl sm:text-5xl font-medium text-[#1A1918] leading-[1.12] tracking-tight">
                    {ROUTE_SUMMARY.routeTitle}
                  </h1>
                  <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl">
                    Rasakan sejarah Cirebon bukan sebagai papan informasi yang dibaca, melainkan
                    misteri tahun 1924 yang Anda pecahkan sambil berjalan kaki melintasi lima situs
                    lintas budaya.
                  </p>
                </div>

                {/* Mode selector + Primary Actions */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-medium text-[#57534E]">Pilih Mode Kunjungan:</span>
                    <div className="inline-flex border border-[#D6D3CB] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStudentMode(false)}
                        className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                          !tourState.studentMode
                            ? 'bg-[#1D3E6E] text-white'
                            : 'text-[#57534E] hover:text-[#1A1918]'
                        }`}
                      >
                        Mode Umum / Keluarga
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStudentMode(true)}
                        className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                          tourState.studentMode
                            ? 'bg-[#1D3E6E] text-white'
                            : 'text-[#57534E] hover:text-[#1A1918]'
                        }`}
                      >
                        Mode Pelajar (+Fakta & Kuis)
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectStop(tourState.activeStopId)}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1D3E6E] hover:bg-[#163056] text-white text-sm font-medium transition-colors min-h-[48px] whitespace-nowrap"
                    >
                      <span>
                        {hasProgress
                          ? `Lanjutkan di Titik 0${tourState.activeStopId}`
                          : 'Mulai Rute dari Titik 01'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('qr')}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#D6D3CB] bg-white hover:border-[#1A1918] text-[#1A1918] text-sm font-medium transition-colors min-h-[48px] whitespace-nowrap"
                    >
                      <QrCode className="w-4 h-4" aria-hidden="true" />
                      <span>Lihat 5 QR Siap Cetak</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Column: 30-Second Pitch Opening Audio Player */}
              <div className="lg:col-span-5 flex flex-col justify-between">
                <AudioStoryPlayer
                  trackId="pitch-intro-30s"
                  title={PITCH_INTRO_AUDIO.title}
                  subtitle={PITCH_INTRO_AUDIO.subtitle}
                  durationSec={PITCH_INTRO_AUDIO.durationSec}
                  lines={PITCH_INTRO_AUDIO.lines}
                  compact
                />
              </div>
            </section>

            {/* Full-Width Operational Utility Strip */}
            <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5E2DA] divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DA] bg-white">
              <div className="p-5">
                <p className="text-xs text-[#57534E]">Cakupan Rute</p>
                <p className="text-lg font-serif font-medium text-[#1A1918] mt-1 tabular-nums">
                  5 Titik Lintas Budaya
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#57534E]">Jarak Jalan Kaki</p>
                <p className="text-lg font-serif font-medium text-[#1A1918] mt-1 tabular-nums">
                  {ROUTE_SUMMARY.totalDistanceLabel}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#57534E]">Estimasi Durasi</p>
                <p className="text-lg font-serif font-medium text-[#1A1918] mt-1 tabular-nums">
                  {ROUTE_SUMMARY.estimatedDurationLabel}
                </p>
              </div>
              <div className="p-5">
                <p className="text-xs text-[#57534E]">Waktu Disarankan</p>
                <p className="text-lg font-serif font-medium text-[#1A1918] mt-1">
                  {ROUTE_SUMMARY.recommendedHours}
                </p>
              </div>
            </section>

            {/* Mandatory Safety & Site Etiquette Notice on Opening Page */}
            <section
              aria-labelledby="safety-heading"
              className="border border-[#D6D3CB] bg-white p-6 sm:p-8"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#854D0E]">
                    <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                    <span>Peringatan Keselamatan & Etika Kunjungan Situs</span>
                  </div>
                  <h2 id="safety-heading" className="text-xl sm:text-2xl font-medium text-[#1A1918]">
                    Sebelum Memulai Perjalanan Berjalan Kaki
                  </h2>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Rute ini melintasi kawasan bersejarah aktif, tempat ibadah, dan pasar
                    tradisional di Kota Cirebon. Mohon perhatikan empat panduan keselamatan berikut:
                  </p>
                </div>

                <p className="text-xs text-[#57534E] md:text-right shrink-0">
                  Verifikasi sejarah: minimal 2 sumber rujukan per titik · Koordinasi izin pengelola situs
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-5 border-t border-[#ECEAE4] text-sm">
                <div>
                  <p className="font-medium text-[#1A1918]">01. Trotoar & Siang Hari</p>
                  <p className="text-[#57534E] mt-1 leading-relaxed">
                    Berjalan di jalur trotoar yang aman pada siang hari (08.00–16.30 WIB) dan tetap
                    waspada saat menyeberang jalan.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[#1A1918]">02. Gunakan Earphone Aman</p>
                  <p className="text-[#57534E] mt-1 leading-relaxed">
                    Gunakan earphone dengan volume wajar (atau satu sisi saja) agar Anda tetap
                    peka terhadap lalu lintas sekitar.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[#1A1918]">03. Hormati Keraton & Ibadah</p>
                  <p className="text-[#57534E] mt-1 leading-relaxed">
                    Berpakaian sopan, jaga ketenangan di Keraton Kasepuhan dan Vihara Dewi Welas
                    Asih, serta patuhi aturan pengelola setempat.
                  </p>
                </div>
                <div>
                  <p className="font-medium text-[#1A1918]">04. Cara Bermain 3 Langkah</p>
                  <p className="text-[#57534E] mt-1 leading-relaxed">
                    Pindai QR di lokasi, dengarkan cerita 2–3 menit, lalu masukkan kode rahasia
                    untuk membuka titik berikutnya.
                  </p>
                </div>
              </div>
            </section>

            {/* Interactive Route Map + 5 Chapters Overview */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <HeritageRouteMap
                  stops={TOUR_STOPS}
                  activeStopId={tourState.activeStopId}
                  unlockedStopIds={tourState.unlockedStopIds}
                  solvedStopIds={tourState.solvedStopIds}
                  onSelectStop={handleSelectStop}
                />
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div>
                  <p className="text-xs font-mono text-[#57534E]">Alur Cerita Bersambung</p>
                  <h2 className="text-2xl font-medium text-[#1A1918] mt-1">
                    Lima Babak, Empat Budaya, Satu Misteri
                  </h2>
                  <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
                    Berbeda dari panduan audio biasa, setiap titik menyimpan satu kata kunci dan
                    satu potongan surat tahun 1924.
                  </p>
                </div>

                <ol className="divide-y divide-[#E5E2DA] border-y border-[#E5E2DA]">
                  {TOUR_STOPS.map((stop) => {
                    const isSolved = tourState.solvedStopIds.includes(stop.id);
                    return (
                      <li key={stop.id} className="py-4 flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-xs font-mono text-[#57534E]">
                            0{stop.id} · {stop.culturalThread}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleSelectStop(stop.id)}
                            className="text-left text-base font-medium text-[#1A1918] hover:text-[#1D3E6E] transition-colors"
                          >
                            {stop.siteName}
                          </button>
                          <p className="text-xs text-[#57534E]">{stop.chapterTitle}</p>
                        </div>
                        <span className="text-xs font-mono text-[#57534E] whitespace-nowrap shrink-0 pt-1">
                          {isSolved ? (
                            <span className="inline-flex items-center gap-1 text-[#264F36] font-medium">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Selesai
                            </span>
                          ) : (
                            stop.audioDurationLabel
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'rute' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main Editorial Story Column (70% desktop) */}
            <div className="lg:col-span-8">
              <StopDetailPanel
                stop={activeStop}
                nextStop={nextStop}
                isUnlocked={tourState.unlockedStopIds.includes(activeStop.id)}
                isSolved={tourState.solvedStopIds.includes(activeStop.id)}
                studentMode={tourState.studentMode}
                arrivedViaQr={arrivedViaQrStopId === activeStop.id}
                onUnlockByQrDemo={handleSimulateQrScan}
                onSolveStop={handleSolveStop}
                onGoToNextStop={handleSelectStop}
                onOpenNotebook={() => {
                  setActiveTab('catatan');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </div>

            {/* Right Margin Sidebar: Route Progress, Map & Mode Switch (30% desktop) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 no-print">
              {/* Progress Summary Box */}
              <div className="border border-[#E5E2DA] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#57534E]">Progres Misteri</span>
                  <span className="text-xs font-mono tabular-nums font-medium text-[#1D3E6E]">
                    {tourState.solvedStopIds.length} / {TOUR_STOPS.length} Titik
                  </span>
                </div>

                <div className="w-full h-1.5 bg-[#ECEAE4]">
                  <div
                    className="h-full bg-[#1D3E6E] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#ECEAE4]">
                  <span className="text-xs text-[#57534E] inline-flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    Mode Pelajar
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleStudentMode(!tourState.studentMode)}
                    className={`px-3 py-1.5 text-xs font-medium border transition-colors min-h-[36px] whitespace-nowrap ${
                      tourState.studentMode
                        ? 'bg-[#1D3E6E] text-white border-[#1D3E6E]'
                        : 'bg-[#FAF9F6] text-[#57534E] border-[#D6D3CB] hover:text-[#1A1918]'
                    }`}
                  >
                    {tourState.studentMode ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('catatan');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 px-4 border border-[#D6D3CB] hover:border-[#1A1918] text-xs font-medium text-[#1A1918] transition-colors min-h-[42px]"
                >
                  Buka Catatan Misteri ({tourState.solvedStopIds.length} Fragmen)
                </button>
              </div>

              {/* Compact Interactive Heritage Map */}
              <HeritageRouteMap
                stops={TOUR_STOPS}
                activeStopId={tourState.activeStopId}
                unlockedStopIds={tourState.unlockedStopIds}
                solvedStopIds={tourState.solvedStopIds}
                onSelectStop={handleSelectStop}
                compact
              />

              {/* Quick Audio & QR Tip */}
              <div className="border border-[#E5E2DA] bg-white p-4 text-xs text-[#57534E] space-y-2 leading-relaxed">
                <p className="font-medium text-[#1A1918] inline-flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-[#1D3E6E]" aria-hidden="true" />
                  Tip Uji Lapangan
                </p>
                <p>
                  Progres kode rahasia tersimpan otomatis di ponsel Anda meskipun sinyal melemah di
                  kawasan padat. Gunakan tombol <strong>Muat MP3</strong> pada pemutar jika ingin
                  menguji rekaman suara studio lokal.
                </p>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'catatan' && (
          <MysteryNotebookView
            stops={TOUR_STOPS}
            solvedStopIds={tourState.solvedStopIds}
            startedAt={tourState.startedAt}
            completedAt={tourState.completedAt}
            feedbackEntries={feedbackEntries}
            onSubmitFeedback={handleSubmitFeedback}
            onSelectStop={handleSelectStop}
            onResetTour={handleResetTour}
          />
        )}

        {activeTab === 'qr' && (
          <QrKitView stops={TOUR_STOPS} onSimulateScan={handleSimulateQrScan} />
        )}
      </main>

      {/* Quiet Museum Editorial Footer */}
      <footer className="border-t border-[#E5E2DA] bg-white mt-12 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-serif text-sm font-medium text-[#1A1918]">Peta Cerita</span>
            <span aria-hidden="true">·</span>
            <span>Tur Audio Misteri Lintas Budaya Cirebon</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              Kawasan Keraton & Kota Tua
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('qr')}
              className="hover:text-[#1A1918] transition-colors"
            >
              Cetak Plakat QR
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catatan')}
              className="hover:text-[#1A1918] transition-colors"
            >
              Umpan Balik Uji Coba
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
