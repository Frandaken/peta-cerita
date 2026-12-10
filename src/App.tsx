import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Headphones,
  BookOpen,
  Check,
  LogIn,
  LogOut,
  Cloud,
  Lock,
  User as UserIcon,
  ChevronDown,
  Moon,
  Sun,
} from 'lucide-react';
import { PITCH_INTRO_AUDIO, ROUTE_SUMMARY, TOUR_STOPS } from './data/tourData';
import { AudioStoryPlayer, ExternalTrackAudio } from './components/AudioStoryPlayer';
import { HeritageRouteMap } from './components/HeritageRouteMap';
import { StopDetailPanel } from './components/StopDetailPanel';
import { FeedbackEntry, MysteryNotebookView } from './components/MysteryNotebookView';
import { AdminPanelView, AdminSection, LocalAudioMeta } from './components/AdminPanelView';
import { ProfilePanelView } from './components/ProfilePanelView';
import { useFirebase } from './contexts/FirebaseContext';
import {
  createTourSession,
  createTrialFeedback,
  deleteStopAudioConfig,
  deleteTourSession,
  deleteTrialFeedback,
  fetchAllStopAudioConfigs,
  saveStopAudioConfig,
  StopAudioConfig,
  subscribeToTourSession,
  subscribeToTrialFeedback,
  TrackId,
  updateTourSession,
} from './services/firestoreTourService';
import {
  deleteLocalAudio as removeLocalAudioBlob,
  getAllLocalAudios,
  saveLocalAudio,
} from './utils/localAudioStore';

type ActiveTab = 'beranda' | 'rute' | 'catatan' | 'profil' | 'admin';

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
const THEME_KEY = 'peta_cerita_theme';

type ThemeMode = 'light' | 'dark';

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

function loadInitialState(): StoredTourState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredTourState>;
      return {
        unlockedStopIds:
          Array.isArray(parsed.unlockedStopIds) && parsed.unlockedStopIds.length > 0
            ? parsed.unlockedStopIds
            : [1],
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
  const {
    user,
    authReady,
    isSigningIn,
    authError,
    isAdmin,
    canListAllFeedback,
    adminSource,
    signInWithGoogle,
    signOutUser,
  } = useFirebase();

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

  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialQrStop !== null ? 'rute' : 'beranda');
  const [adminInitialSection, setAdminInitialSection] = useState<AdminSection>('audio');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [headerAvatarFailed, setHeaderAvatarFailed] = useState(false);
  const [arrivedViaQrStopId, setArrivedViaQrStopId] = useState<number | null>(initialQrStop);
  const [localFeedbackEntries, setLocalFeedbackEntries] =
    useState<FeedbackEntry[]>(loadFeedbackEntries);
  const [remoteFeedbackEntries, setRemoteFeedbackEntries] = useState<FeedbackEntry[]>([]);
  const [remoteSessionStatus, setRemoteSessionStatus] = useState<
    'none' | 'in_progress' | 'completed'
  >('none');

  const [localAudios, setLocalAudios] = useState<Partial<Record<TrackId, LocalAudioMeta>>>({});
  const [cloudAudioConfigs, setCloudAudioConfigs] = useState<
    Partial<Record<TrackId, StopAudioConfig>>
  >({});

  const profileMenuRef = useRef<HTMLDivElement | null>(null);
  const localAudioUrlsRef = useRef<string[]>([]);
  const remoteLoadedRef = useRef(false);
  const isVerifiedSignedIn = Boolean(authReady && user && user.emailVerified);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#0B1220' : '#0E3A7E');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    setHeaderAvatarFailed(false);
    if (!isVerifiedSignedIn) {
      setProfileMenuOpen(false);
    }
  }, [user?.uid, isVerifiedSignedIn]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileMenuOpen]);

  const refreshLocalAudios = useCallback(async () => {
    try {
      const records = await getAllLocalAudios();
      localAudioUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      const createdUrls: string[] = [];
      const nextMap: Partial<Record<TrackId, LocalAudioMeta>> = {};
      for (const rec of records) {
        const objectUrl = URL.createObjectURL(rec.blob);
        createdUrls.push(objectUrl);
        nextMap[rec.trackId as TrackId] = {
          trackId: rec.trackId as TrackId,
          fileName: rec.fileName,
          size: rec.size,
          updatedAt: rec.updatedAt,
          objectUrl,
        };
      }
      localAudioUrlsRef.current = createdUrls;
      setLocalAudios(nextMap);
    } catch {
      // Ignore IndexedDB errors on unsupported browsers
    }
  }, []);

  const refreshCloudAudios = useCallback(async () => {
    try {
      const configs = await fetchAllStopAudioConfigs();
      setCloudAudioConfigs(configs);
    } catch {
      // Ignore transient network failures when loading optional custom audio
    }
  }, []);

  useEffect(() => {
    void refreshLocalAudios();
    void refreshCloudAudios();
    return () => {
      localAudioUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      localAudioUrlsRef.current = [];
    };
  }, [refreshLocalAudios, refreshCloudAudios]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tourState));
    } catch {
      // Ignore storage write errors
    }
  }, [tourState]);

  useEffect(() => {
    try {
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify(localFeedbackEntries));
    } catch {
      // Ignore
    }
  }, [localFeedbackEntries]);

  useEffect(() => {
    if (!isVerifiedSignedIn || !user) {
      remoteLoadedRef.current = false;
      setRemoteSessionStatus('none');
      setRemoteFeedbackEntries([]);
      return;
    }

    const unsubSession = subscribeToTourSession(user.uid, (session) => {
      remoteLoadedRef.current = true;
      if (!session) {
        setRemoteSessionStatus('none');
        return;
      }
      setRemoteSessionStatus(session.status);
      setTourState((prev) => ({
        unlockedStopIds: Array.from(new Set([...prev.unlockedStopIds, ...session.unlockedStopIds])),
        solvedStopIds: Array.from(new Set([...prev.solvedStopIds, ...session.solvedStopIds])),
        activeStopId: initialQrStop ?? session.activeStopId,
        studentMode: session.studentMode,
        startedAt: session.startedAtMs ?? prev.startedAt,
        completedAt: session.completedAtMs ?? prev.completedAt,
      }));
    });

    const unsubFeedback = subscribeToTrialFeedback(user.uid, canListAllFeedback, (entries) => {
      setRemoteFeedbackEntries(entries);
    });

    return () => {
      unsubSession();
      unsubFeedback();
    };
  }, [isVerifiedSignedIn, user, canListAllFeedback, initialQrStop]);

  const syncStateToCloud = (nextState: StoredTourState) => {
    if (!isVerifiedSignedIn || !user || !remoteLoadedRef.current) return;
    if (remoteSessionStatus === 'completed') {
      return;
    }
    const payload = {
      unlockedStopIds: nextState.unlockedStopIds,
      solvedStopIds: nextState.solvedStopIds,
      activeStopId: nextState.activeStopId,
      studentMode: nextState.studentMode,
    };
    if (remoteSessionStatus === 'none') {
      void createTourSession(user.uid, payload);
    } else {
      void updateTourSession(user.uid, payload);
    }
  };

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
    setTourState((prev) => {
      const next: StoredTourState = {
        ...prev,
        startedAt: prev.startedAt ?? Date.now(),
      };
      syncStateToCloud(next);
      return next;
    });
    setActiveTab('rute');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStop = (stopId: number) => {
    setTourState((prev) => {
      const next: StoredTourState = {
        ...prev,
        activeStopId: stopId,
        startedAt: prev.startedAt ?? Date.now(),
      };
      syncStateToCloud(next);
      return next;
    });
    setArrivedViaQrStopId(null);
    updateUrlParam(stopId);
    setActiveTab('rute');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSimulateQrScan = (stopId: number) => {
    setTourState((prev) => {
      const next: StoredTourState = {
        ...prev,
        activeStopId: stopId,
        unlockedStopIds: Array.from(new Set([...prev.unlockedStopIds, stopId])),
        startedAt: prev.startedAt ?? Date.now(),
      };
      syncStateToCloud(next);
      return next;
    });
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
      const next: StoredTourState = {
        ...prev,
        solvedStopIds: nextSolved,
        unlockedStopIds: nextUnlocked,
        startedAt: prev.startedAt ?? Date.now(),
        completedAt: isNowComplete ? prev.completedAt ?? Date.now() : prev.completedAt,
      };
      syncStateToCloud(next);
      return next;
    });
  };

  const handleResetTour = () => {
    if (isVerifiedSignedIn && user && remoteSessionStatus !== 'none') {
      void deleteTourSession(user.uid);
    }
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
    setTourState((prev) => {
      const next: StoredTourState = { ...prev, studentMode: enabled };
      syncStateToCloud(next);
      return next;
    });
  };

  const handleSubmitFeedback = async (entry: FeedbackEntry) => {
    if (isVerifiedSignedIn && user) {
      await createTrialFeedback(user.uid, {
        visitorType: entry.visitorType,
        durationMinutes: entry.durationMinutes,
        stopsCompleted: entry.stopsCompleted,
        satisfaction: entry.satisfaction,
        willingnessToPay: entry.willingnessToPay,
        confusingPart: entry.confusingPart,
      });
    } else {
      setLocalFeedbackEntries((prev) => [entry, ...prev]);
    }
  };

  const handleUploadLocalAudio = async (trackId: TrackId, file: File) => {
    await saveLocalAudio(trackId, file);
    await refreshLocalAudios();
  };

  const handleDeleteLocalAudio = async (trackId: TrackId) => {
    await removeLocalAudioBlob(trackId);
    await refreshLocalAudios();
  };

  const handleSaveCloudAudio = async (trackId: TrackId, fileName: string, audioUrl: string) => {
    if (!user) return;
    await saveStopAudioConfig(trackId, user.uid, { fileName, audioUrl });
    await refreshCloudAudios();
  };

  const handleDeleteCloudAudio = async (trackId: TrackId) => {
    await deleteStopAudioConfig(trackId);
    await refreshCloudAudios();
  };

  const handleDeleteFeedback = async (feedbackId: string) => {
    if (isVerifiedSignedIn && user) {
      await deleteTrialFeedback(feedbackId);
    } else {
      setLocalFeedbackEntries((prev) => prev.filter((item) => item.id !== feedbackId));
    }
  };

  const resolvedAudioMap = useMemo(() => {
    const map: Partial<Record<TrackId, ExternalTrackAudio>> = {};
    for (const [id, cfg] of Object.entries(cloudAudioConfigs)) {
      if (cfg) {
        map[id as TrackId] = {
          url: cfg.audioUrl,
          fileName: cfg.fileName,
          source: 'cloud',
        };
      }
    }
    for (const [id, local] of Object.entries(localAudios)) {
      if (local) {
        map[id as TrackId] = {
          url: local.objectUrl,
          fileName: local.fileName,
          source: 'local',
        };
      }
    }
    return map;
  }, [cloudAudioConfigs, localAudios]);

  const displayedFeedbackEntries = isVerifiedSignedIn
    ? remoteFeedbackEntries
    : localFeedbackEntries;

  const progressPercent = Math.round((tourState.solvedStopIds.length / TOUR_STOPS.length) * 100);
  const hasProgress = tourState.solvedStopIds.length > 0 || tourState.startedAt !== null;

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'rute', label: 'Peta Rute' },
    { id: 'catatan', label: 'Catatan Misteri' },
  ];

  const handleOpenProfile = () => {
    setProfileMenuOpen(false);
    setActiveTab('profil');
    updateUrlParam(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdminPanel = (section: AdminSection = 'audio') => {
    setProfileMenuOpen(false);
    setAdminInitialSection(section);
    setActiveTab('admin');
    updateUrlParam(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    await signOutUser();
    if (activeTab === 'profil' || activeTab === 'admin') {
      setActiveTab('beranda');
      updateUrlParam(null);
    }
  };

  const userFirstName =
    user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Akun';
  const userInitial = (userFirstName[0] || 'A').toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B1220] text-[#101828]">
      {/* Sunlit Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => {
              setActiveTab('beranda');
              updateUrlParam(null);
            }}
            className="text-xl font-bold tracking-tight text-[#0E3A7E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Peta Cerita
          </button>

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
                      ? 'text-[#0E3A7E] font-semibold border-[#0E3A7E]'
                      : 'text-[#475569] border-transparent hover:text-[#101828]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
              title={theme === 'dark' ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#CBD5E1] bg-white hover:border-[#0E3A7E] text-[#475569] hover:text-[#0E3A7E] transition-colors shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {isVerifiedSignedIn && user ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    isAdmin
                      ? `bg-[#1D4ED8] hover:bg-[#1E40AF] text-white ${
                          activeTab === 'profil' || activeTab === 'admin'
                            ? 'ring-2 ring-[#93C5FD] ring-offset-1'
                            : ''
                        }`
                      : activeTab === 'profil'
                        ? 'border border-[#0E3A7E] bg-[#F1F5F9] text-[#0E3A7E]'
                        : 'border border-[#CBD5E1] bg-white hover:border-[#0E3A7E] text-[#101828]'
                  }`}
                >
                  {user.photoURL && !headerAvatarFailed ? (
                    <img
                      src={user.photoURL}
                      alt={userFirstName}
                      referrerPolicy="no-referrer"
                      onError={() => setHeaderAvatarFailed(true)}
                      className="w-6 h-6 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                        isAdmin ? 'bg-white text-[#1D4ED8]' : 'bg-[#0E3A7E] text-white'
                      }`}
                      aria-hidden="true"
                    >
                      {userInitial}
                    </span>
                  )}
                  <span className="max-w-[100px] truncate">{userFirstName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                      profileMenuOpen ? 'rotate-180' : ''
                    } ${isAdmin ? 'text-[#DBEAFE]' : 'text-[#64748B]'}`}
                    aria-hidden="true"
                  />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Menu profil"
                    className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#E2E8F0] shadow-lg py-2 z-50"
                  >
                    <div className="px-4 py-3 border-b border-[#E2E8F0]">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#101828] truncate">
                          {user.displayName || userFirstName}
                        </p>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                            isAdmin
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          {isAdmin ? 'Admin' : 'Pengguna'}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] truncate mt-0.5">{user.email}</p>
                    </div>

                    <div className="p-1.5 space-y-1">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleOpenProfile}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                          activeTab === 'profil'
                            ? 'bg-[#F1F5F9] text-[#0E3A7E]'
                            : 'text-[#101828] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <UserIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Profil saya</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleOpenAdminPanel('audio')}
                          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-left ${
                            activeTab === 'admin'
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]'
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Admin Panel</span>
                        </button>
                      )}

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleToggleTheme}
                        className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#101828] hover:bg-[#F8FAFC] transition-colors text-left"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          {theme === 'dark' ? (
                            <Sun className="w-4 h-4 shrink-0 text-[#0E3A7E]" aria-hidden="true" />
                          ) : (
                            <Moon className="w-4 h-4 shrink-0 text-[#475569]" aria-hidden="true" />
                          )}
                          <span>Tema gelap</span>
                        </span>
                        <span className="text-xs font-medium text-[#64748B]">
                          {theme === 'dark' ? 'Aktif' : 'Mati'}
                        </span>
                      </button>
                    </div>

                    <div className="p-1.5 pt-1 border-t border-[#E2E8F0]">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleSignOut()}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#B43E28] hover:bg-[#FEF2F2] transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Keluar</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                disabled={isSigningIn}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:border-[#0E3A7E] text-xs sm:text-sm font-medium text-[#101828] hover:text-[#0E3A7E] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{isSigningIn ? 'Masuk...' : 'Masuk'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleStartOrContinueTour}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {hasProgress ? 'Lanjutkan tur' : 'Mulai tur'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation strip (non-sticky so sticky chrome stays minimal) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden border-b border-[#E2E8F0] bg-[#F8FAFC] overflow-x-auto no-print"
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
                    ? 'text-[#0E3A7E] border-[#0E3A7E]'
                    : 'text-[#475569] border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-9 sm:py-14">
        {activeTab === 'beranda' && (
          <div className="space-y-16">
            {/* Hero: Opens directly with the Cobalt Audio Stage + Clear Walk Invitation */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-6 space-y-6">
                <div className="space-y-4">
                  <h1 className="text-4xl sm:text-[3.25rem] font-bold text-[#101828] leading-[1.08]">
                    {ROUTE_SUMMARY.routeTitle}
                  </h1>
                  <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-[54ch]">
                    Tur audio misteri berbasis QR melintasi 5 situs bersejarah Cirebon. Berjalan
                    sekitar 2,4 km selama 50 menit dari Keraton Kasepuhan hingga Pelabuhan Lama,
                    kumpulkan kode rahasia di tiap lokasi, dan satukan surat tahun 1924.
                  </p>
                </div>

                {/* Primary Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSelectStop(tourState.activeStopId)}
                    className="px-6 py-3.5 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[48px] whitespace-nowrap"
                  >
                    {hasProgress
                      ? `Lanjutkan di Titik ${tourState.activeStopId}`
                      : 'Mulai dari Titik 1'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('catatan')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#101828] text-sm font-medium transition-colors min-h-[48px] whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4" aria-hidden="true" />
                    <span>Buka catatan misteri</span>
                  </button>
                </div>

                {/* Mode selector */}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <span className="text-sm text-[#475569]">Mode kunjungan:</span>
                  <div className="inline-flex rounded-xl bg-[#F1F5F9] p-1">
                    <button
                      type="button"
                      onClick={() => handleToggleStudentMode(false)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                        !tourState.studentMode
                          ? 'bg-white text-[#101828] shadow-xs'
                          : 'text-[#475569] hover:text-[#101828]'
                      }`}
                    >
                      Umum dan keluarga
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStudentMode(true)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                        tourState.studentMode
                          ? 'bg-white text-[#0E3A7E] shadow-xs'
                          : 'text-[#475569] hover:text-[#101828]'
                      }`}
                    >
                      Pelajar (fakta tambahan)
                    </button>
                  </div>
                </div>

                {authError && (
                  <p role="alert" className="text-sm text-[#991B1B]">
                    {authError}
                  </p>
                )}
              </div>

              {/* Right Column: The Bold Cobalt 30-Second Audio Stage */}
              <div className="lg:col-span-6">
                <AudioStoryPlayer
                  trackId="pitch-intro-30s"
                  title={PITCH_INTRO_AUDIO.title}
                  subtitle="Dengarkan cuplikan pembuka sebelum berjalan"
                  durationSec={PITCH_INTRO_AUDIO.durationSec}
                  lines={PITCH_INTRO_AUDIO.lines}
                  externalAudio={resolvedAudioMap['pitch-intro-30s'] ?? null}
                  compact
                />
              </div>
            </section>

            {/* Live OpenStreetMap + 5-Stop Sequential Walk */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-4">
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
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-semibold text-[#101828]">
                    Urutan 5 titik perjalanan
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Tiap titik menyimpan satu potongan cerita lintas budaya dan satu kata kunci
                    pembuka lokasi berikutnya.
                  </p>
                </div>

                <ol className="divide-y divide-[#E2E8F0]">
                  {TOUR_STOPS.map((stop) => {
                    const isSolved = tourState.solvedStopIds.includes(stop.id);
                    const isUnlocked = tourState.unlockedStopIds.includes(stop.id);
                    return (
                      <li key={stop.id} className="py-3.5">
                        <button
                          type="button"
                          onClick={() => handleSelectStop(stop.id)}
                          className="w-full text-left flex items-start justify-between gap-4 group"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <span
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold tabular-nums shrink-0 mt-0.5 ${
                                isSolved
                                  ? 'bg-[#15803D] text-white'
                                  : isUnlocked
                                    ? 'bg-[#0E3A7E] text-white'
                                    : 'bg-[#F1F5F9] text-[#475569]'
                              }`}
                            >
                              {isSolved ? (
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                stop.id
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-base font-semibold text-[#101828] group-hover:text-[#0E3A7E] transition-colors">
                                {stop.siteName}
                              </p>
                              <p className="text-sm text-[#475569] mt-0.5">{stop.chapterTitle}</p>
                            </div>
                          </div>
                          <span className="text-xs tabular-nums text-[#64748B] whitespace-nowrap shrink-0 pt-1">
                            {isSolved ? (
                              <span className="text-[#15803D] font-medium">Selesai</span>
                            ) : (
                              stop.audioDurationLabel
                            )}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {/* Quiet Safety & Etiquette Strip on Opening Page (unboxed, unnumbered) */}
            <section
              aria-labelledby="safety-heading"
              className="pt-10 border-t border-[#E2E8F0] space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-[60ch]">
                  <h2
                    id="safety-heading"
                    className="text-xl sm:text-2xl font-semibold text-[#101828] inline-flex items-center gap-2"
                  >
                    <ShieldAlert className="w-5 h-5 text-[#B43E28] shrink-0" aria-hidden="true" />
                    <span>Sebelum mulai berjalan kaki</span>
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Rute ini melewati kawasan bersejarah aktif, rumah ibadah, dan pasar tradisional.
                    Ikuti panduan singkat ini agar perjalanan tetap nyaman.
                  </p>
                </div>
                <p className="text-xs text-[#64748B] shrink-0">
                  Disarankan pukul 08.00 sampai 16.30 WIB, fakta diverifikasi dari 2 sumber per titik.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
                <div>
                  <p className="font-semibold text-[#101828]">Pilih trotoar di siang hari</p>
                  <p className="text-[#475569] mt-1 leading-relaxed">
                    Gunakan jalur pejalan kaki dan berhenti sejenak di sisi jalan saat melihat peta
                    atau memasukkan kode.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#101828]">Atur volume earphone wajar</p>
                  <p className="text-[#475569] mt-1 leading-relaxed">
                    Pasang satu sisi earphone saat menyeberang agar Anda tetap mendengar lalu lintas
                    di sekitar.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#101828]">Hormati keraton dan tempat ibadah</p>
                  <p className="text-[#475569] mt-1 leading-relaxed">
                    Berpakaian sopan, jaga ketenangan di Keraton Kasepuhan dan Vihara Dewi Welas
                    Asih, serta patuhi arahan pengelola.
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#101828]">Pindai, dengar, lalu pecahkan</p>
                  <p className="text-[#475569] mt-1 leading-relaxed">
                    Pindai plakat QR di lokasi, putar audio berdurasi 3 menit, dan masukkan kata
                    kuncinya untuk lanjut ke titik berikutnya.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'rute' && (
          <div className="space-y-8">
            {/* Earned Sequential 1-to-5 Stop Stepper */}
            <nav
              aria-label="Urutan 5 titik rute"
              className="flex items-center gap-2 overflow-x-auto pb-2 no-print"
            >
              {TOUR_STOPS.map((stop) => {
                const isActive = stop.id === activeStop.id;
                const isSolved = tourState.solvedStopIds.includes(stop.id);
                const isUnlocked = tourState.unlockedStopIds.includes(stop.id);
                return (
                  <button
                    key={stop.id}
                    type="button"
                    onClick={() => handleSelectStop(stop.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 min-h-[42px] transition-colors ${
                      isActive
                        ? 'bg-[#0E3A7E] text-white'
                        : isSolved
                          ? 'bg-[#15803D]/10 text-[#15803D] hover:bg-[#15803D]/18'
                          : isUnlocked
                            ? 'bg-[#F1F5F9] text-[#101828] hover:bg-[#E2E8F0]'
                            : 'bg-[#F8FAFC] text-[#64748B] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    <span className="tabular-nums font-semibold">
                      {isSolved ? (
                        <Check className="w-3.5 h-3.5 inline" aria-hidden="true" />
                      ) : !isUnlocked ? (
                        <Lock className="w-3 h-3 inline" aria-hidden="true" />
                      ) : (
                        `${stop.id}.`
                      )}
                    </span>
                    <span>{stop.shortName}</span>
                  </button>
                );
              })}
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Primary Reading & Audio Column */}
              <div className="lg:col-span-8">
                <StopDetailPanel
                  stop={activeStop}
                  nextStop={nextStop}
                  isUnlocked={tourState.unlockedStopIds.includes(activeStop.id)}
                  isSolved={tourState.solvedStopIds.includes(activeStop.id)}
                  studentMode={tourState.studentMode}
                  arrivedViaQr={arrivedViaQrStopId === activeStop.id}
                  externalAudio={resolvedAudioMap[`stop-${activeStop.id}` as TrackId] ?? null}
                  onUnlockByQrDemo={handleSimulateQrScan}
                  onSolveStop={handleSolveStop}
                  onGoToNextStop={handleSelectStop}
                  onOpenNotebook={() => {
                    setActiveTab('catatan');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </div>

              {/* Sticky Map & Route Tools Sidebar */}
              <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 no-print">
                <HeritageRouteMap
                  stops={TOUR_STOPS}
                  activeStopId={tourState.activeStopId}
                  unlockedStopIds={tourState.unlockedStopIds}
                  solvedStopIds={tourState.solvedStopIds}
                  onSelectStop={handleSelectStop}
                  compact
                />

                {/* Quiet Progress & Student Mode Controls */}
                <div className="rounded-2xl bg-[#F1F5F9] p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-[#101828]">Progres misteri</span>
                    <span className="tabular-nums font-semibold text-[#0E3A7E]">
                      {tourState.solvedStopIds.length} dari {TOUR_STOPS.length}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0E3A7E] transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
                    <span className="text-sm text-[#475569] inline-flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      Mode Pelajar
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleStudentMode(!tourState.studentMode)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors min-h-[36px] whitespace-nowrap ${
                        tourState.studentMode
                          ? 'bg-[#0E3A7E] text-white'
                          : 'bg-white text-[#475569] border border-[#CBD5E1] hover:text-[#101828]'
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
                    className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-sm font-medium text-[#101828] transition-colors min-h-[42px]"
                  >
                    Buka catatan misteri ({tourState.solvedStopIds.length} fragmen)
                  </button>

                  {isVerifiedSignedIn && user && (
                    <p className="text-xs text-[#15803D] inline-flex items-center gap-1.5">
                      <Cloud className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">Tersinkronisasi ke {user.email}</span>
                    </p>
                  )}
                </div>

                <p className="text-xs text-[#64748B] leading-relaxed flex items-start gap-2 px-1">
                  <Headphones className="w-4 h-4 text-[#0E3A7E] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Progres tersimpan otomatis di perangkat Anda meskipun sinyal melemah. Gunakan
                    tombol Muat MP3 pada pemutar untuk menguji rekaman lokal.
                  </span>
                </p>
              </aside>
            </div>
          </div>
        )}

        {activeTab === 'catatan' && (
          <MysteryNotebookView
            stops={TOUR_STOPS}
            solvedStopIds={tourState.solvedStopIds}
            startedAt={tourState.startedAt}
            completedAt={tourState.completedAt}
            feedbackEntries={displayedFeedbackEntries}
            isSignedIn={isVerifiedSignedIn}
            isAdmin={isAdmin}
            isSigningIn={isSigningIn}
            userEmail={user?.email ?? null}
            epilogueAudio={resolvedAudioMap['epilogue-final'] ?? null}
            onSignIn={signInWithGoogle}
            onSubmitFeedback={handleSubmitFeedback}
            onSelectStop={handleSelectStop}
            onResetTour={handleResetTour}
          />
        )}

        {activeTab === 'profil' && (
          <ProfilePanelView
            stops={TOUR_STOPS}
            isSignedIn={isVerifiedSignedIn}
            isSigningIn={isSigningIn}
            isAdmin={isAdmin}
            adminSource={adminSource}
            displayName={user?.displayName ?? null}
            userEmail={user?.email ?? null}
            photoURL={user?.photoURL ?? null}
            userId={user?.uid ?? null}
            unlockedStopIds={tourState.unlockedStopIds}
            solvedStopIds={tourState.solvedStopIds}
            activeStopId={tourState.activeStopId}
            studentMode={tourState.studentMode}
            startedAt={tourState.startedAt}
            completedAt={tourState.completedAt}
            feedbackEntries={displayedFeedbackEntries}
            uploadedAudioCount={Object.keys(resolvedAudioMap).length}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onSignIn={signInWithGoogle}
            onSignOut={handleSignOut}
            onToggleStudentMode={handleToggleStudentMode}
            onSelectStop={handleSelectStop}
            onOpenNotebook={() => {
              setActiveTab('catatan');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAdminPanel={handleOpenAdminPanel}
            onResetTour={handleResetTour}
          />
        )}

        {activeTab === 'admin' && (
          <AdminPanelView
            stops={TOUR_STOPS}
            isSignedIn={isVerifiedSignedIn}
            isSigningIn={isSigningIn}
            isAdmin={isAdmin}
            canListAllFeedback={canListAllFeedback}
            adminSource={adminSource}
            userEmail={user?.email ?? null}
            initialSection={adminInitialSection}
            localAudios={localAudios}
            cloudAudioConfigs={cloudAudioConfigs}
            feedbackEntries={displayedFeedbackEntries}
            onSignIn={signInWithGoogle}
            onSignOut={handleSignOut}
            onUploadLocalAudio={handleUploadLocalAudio}
            onDeleteLocalAudio={handleDeleteLocalAudio}
            onSaveCloudAudio={handleSaveCloudAudio}
            onDeleteCloudAudio={handleDeleteCloudAudio}
            onDeleteFeedback={handleDeleteFeedback}
            onSimulateScan={handleSimulateQrScan}
            onBackToProfile={isVerifiedSignedIn ? handleOpenProfile : undefined}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E8F0] bg-[#F8FAFC] mt-16 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#475569]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-bold text-[#0E3A7E]">Peta Cerita</span>
            <span>Tur audio misteri lintas budaya di Cirebon</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveTab('rute')}
              className="hover:text-[#101828] transition-colors"
            >
              Peta rute
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('catatan')}
              className="hover:text-[#101828] transition-colors"
            >
              Umpan balik uji coba
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
