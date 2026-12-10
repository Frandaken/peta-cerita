import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, FastForward, Volume2, VolumeX, Upload, FileText } from 'lucide-react';
import { AudioLine } from '../data/tourData';
import { ambientSoundscape, formatTime, pickIndonesianVoice } from '../utils/audioEngine';

export interface ExternalTrackAudio {
  url: string;
  fileName: string;
  source: 'local' | 'cloud';
}

interface AudioStoryPlayerProps {
  trackId: string;
  title: string;
  subtitle?: string;
  durationSec: number;
  lines: AudioLine[];
  compact?: boolean;
  allowCustomUpload?: boolean;
  externalAudio?: ExternalTrackAudio | null;
  onComplete?: () => void;
}

export const AudioStoryPlayer: React.FC<AudioStoryPlayerProps> = ({
  trackId,
  title,
  subtitle,
  durationSec,
  lines,
  compact = false,
  allowCustomUpload = false,
  externalAudio = null,
  onComplete,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<number>(1);
  const [musicMuted, setMusicMuted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(!compact);
  const [manualAudioUrl, setManualAudioUrl] = useState<string | null>(null);
  const [manualAudioName, setManualAudioName] = useState<string | null>(null);
  const [customDuration, setCustomDuration] = useState<number | null>(null);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastSpokenLineRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const customAudioUrl = manualAudioUrl ?? externalAudio?.url ?? null;
  const customAudioName = manualAudioName ?? externalAudio?.fileName ?? null;
  const effectiveDuration = customDuration ?? durationSec;

  const activeLine =
    lines.find((line) => currentTime >= line.startSec && currentTime < line.endSec) ??
    lines[lines.length - 1];

  useEffect(() => {
    stopAllPlayback();
    setCurrentTime(0);
    setManualAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setManualAudioName(null);
    setCustomDuration(null);
    lastSpokenLineRef.current = null;
    return () => {
      stopAllPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  useEffect(() => {
    if (!manualAudioUrl) {
      stopAllPlayback();
      setCurrentTime(0);
      setCustomDuration(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalAudio?.url]);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const stopAllPlayback = () => {
    setIsPlaying(false);
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    stopSpeech();
    ambientSoundscape.stop();
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
  };

  const speakLine = (line: AudioLine) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(line.text);
    utterance.lang = 'id-ID';
    utterance.rate = speed;
    utterance.pitch = 1.0;
    const voice = pickIndonesianVoice();
    if (voice) {
      utterance.voice = voice;
    }
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (!isPlaying || customAudioUrl) return;

    ambientSoundscape.setMuted(musicMuted);
    ambientSoundscape.start();

    timerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= durationSec) {
          stopAllPlayback();
          onComplete?.();
          return durationSec;
        }
        return next;
      });
    }, 250);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, speed, customAudioUrl, durationSec]);

  useEffect(() => {
    if (!isPlaying || customAudioUrl || !activeLine) return;
    if (lastSpokenLineRef.current !== activeLine.id) {
      lastSpokenLineRef.current = activeLine.id;
      speakLine(activeLine);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLine?.id, isPlaying, customAudioUrl]);

  useEffect(() => {
    ambientSoundscape.setMuted(musicMuted);
  }, [musicMuted]);

  const handleTogglePlay = () => {
    if (customAudioUrl && htmlAudioRef.current) {
      if (isPlaying) {
        htmlAudioRef.current.pause();
        setIsPlaying(false);
      } else {
        htmlAudioRef.current.playbackRate = speed;
        void htmlAudioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    if (isPlaying) {
      stopAllPlayback();
    } else {
      if (currentTime >= durationSec - 0.5) {
        setCurrentTime(0);
      }
      lastSpokenLineRef.current = null;
      setIsPlaying(true);
    }
  };

  const handleSeek = (newTime: number) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, newTime));
    setCurrentTime(clamped);
    lastSpokenLineRef.current = null;
    if (customAudioUrl && htmlAudioRef.current) {
      htmlAudioRef.current.currentTime = clamped;
    } else if (isPlaying) {
      stopSpeech();
    }
  };

  const handleSkip = (delta: number) => {
    handleSeek(currentTime + delta);
  };

  const handleCycleSpeed = () => {
    const speeds = [0.85, 1, 1.15];
    const nextSpeed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(nextSpeed);
    if (htmlAudioRef.current) {
      htmlAudioRef.current.playbackRate = nextSpeed;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopAllPlayback();
    const url = URL.createObjectURL(file);
    setManualAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setManualAudioName(file.name);
    setCurrentTime(0);
  };

  const progressPercent =
    effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;

  return (
    <div className="space-y-6">
      {customAudioUrl && (
        <audio
          ref={htmlAudioRef}
          src={customAudioUrl}
          onLoadedMetadata={(e) => setCustomDuration(e.currentTarget.duration)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setIsPlaying(false);
            onComplete?.();
          }}
        />
      )}

      {/* Signature Bold Element: Mega Mendung Cobalt Audio Stage */}
      <div className="cobalt-stage rounded-2xl bg-[#0E3A7E] text-white p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h3 className="text-xl sm:text-2xl font-semibold text-white leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-sm text-[#BFDBFE]">
                {customAudioName ? `Berkas audio: ${customAudioName}` : subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!customAudioUrl && (
              <button
                type="button"
                onClick={() => setMusicMuted((m) => !m)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-white/12 hover:bg-white/20 transition-colors min-h-[40px] whitespace-nowrap"
                title={musicMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
              >
                {musicMuted ? (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{musicMuted ? 'Musik mati' : 'Musik latar'}</span>
              </button>
            )}

            {allowCustomUpload && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white bg-white/12 hover:bg-white/20 transition-colors min-h-[40px] whitespace-nowrap"
                  title="Muat rekaman MP3 atau WAV lokal untuk uji lapangan"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Muat MP3</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tactile Play Control & Progress Rail */}
        <div className="mt-6 flex items-center gap-4">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="w-14 h-14 rounded-full bg-white hover:bg-[#F1F5F9] text-[#0E3A7E] flex items-center justify-center shrink-0 transition-transform active:scale-95"
            aria-label={isPlaying ? 'Jeda audio' : 'Putar audio'}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-xs font-medium tabular-nums text-[#DBEAFE] mb-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(effectiveDuration)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={effectiveDuration}
              step={0.5}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Garis waktu pemutar audio"
              className="w-full h-2 rounded-full accent-white cursor-pointer bg-white/20"
              style={{
                background: `linear-gradient(to right, #FFFFFF ${progressPercent}%, rgba(255,255,255,0.22) ${progressPercent}%)`,
              }}
            />
          </div>
        </div>

        {/* Live Spoken Story Caption inside the Cobalt Stage */}
        {activeLine && (
          <div className="mt-6 pt-5 border-t border-white/15 space-y-1.5">
            <p className="text-xs font-medium text-[#BFDBFE]">{activeLine.speaker}</p>
            <p className="story-prose text-[15px] sm:text-base text-white/95 max-w-[66ch]">
              {activeLine.text}
            </p>
          </div>
        )}

        {/* Secondary Transport Row */}
        <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSkip(-15)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/18 transition-colors min-h-[40px] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mundur 15 dtk</span>
            </button>
            <button
              type="button"
              onClick={() => handleSkip(15)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/18 transition-colors min-h-[40px] whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Maju 15 dtk</span>
            </button>
            <button
              type="button"
              onClick={handleCycleSpeed}
              className="px-3 py-2 rounded-lg text-xs tabular-nums font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/18 transition-colors min-h-[40px] whitespace-nowrap"
              aria-label="Ubah kecepatan bicara"
            >
              {speed}x
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-white hover:bg-white/15 transition-colors min-h-[40px] whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showTranscript ? 'Tutup naskah' : 'Baca naskah lengkap'}</span>
          </button>
        </div>
      </div>

      {/* Airy Unboxed Story Transcript (Lora serif for effortless reading) */}
      {showTranscript && (
        <div className="pt-2 space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h4 className="text-base font-semibold text-[#101828]">Naskah cerita</h4>
            <p className="text-xs text-[#475569]">Ketuk paragraf untuk melompat ke bagian audio</p>
          </div>
          <div className="space-y-3 max-w-[68ch]">
            {lines.map((line) => {
              const isCurrent = activeLine?.id === line.id;
              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => {
                    handleSeek(line.startSec);
                    if (!isPlaying && !customAudioUrl) {
                      setIsPlaying(true);
                    }
                  }}
                  className={`block w-full text-left p-4 rounded-xl transition-colors ${
                    isCurrent
                      ? 'bg-[#F1F5F9] ring-1 ring-[#0E3A7E]/30'
                      : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-semibold text-[#0E3A7E]">{line.speaker}</span>
                    <span className="text-xs tabular-nums text-[#64748B]">
                      {formatTime(line.startSec)}
                    </span>
                  </div>
                  <p className="story-prose text-[15px] text-[#101828]">{line.text}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
