import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, FastForward, Volume2, VolumeX, Upload, FileText } from 'lucide-react';
import { AudioLine } from '../data/tourData';
import { ambientSoundscape, formatTime, pickIndonesianVoice } from '../utils/audioEngine';

interface AudioStoryPlayerProps {
  trackId: string;
  title: string;
  subtitle?: string;
  durationSec: number;
  lines: AudioLine[];
  compact?: boolean;
  allowCustomUpload?: boolean;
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
  onComplete,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<number>(1);
  const [musicMuted, setMusicMuted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(!compact);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [customDuration, setCustomDuration] = useState<number | null>(null);

  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const lastSpokenLineRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const effectiveDuration = customDuration ?? durationSec;

  const activeLine =
    lines.find((line) => currentTime >= line.startSec && currentTime < line.endSec) ??
    lines[lines.length - 1];

  // Reset player cleanly when switching tracks
  useEffect(() => {
    stopAllPlayback();
    setCurrentTime(0);
    setCustomAudioUrl(null);
    setCustomAudioName(null);
    setCustomDuration(null);
    lastSpokenLineRef.current = null;
    return () => {
      stopAllPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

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

  // Drive simulated/TTS timeline when playing built-in narration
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

  // Trigger voice narration whenever active line changes while playing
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
    setCustomAudioUrl(url);
    setCustomAudioName(file.name);
    setCurrentTime(0);
  };

  const progressPercent = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;

  return (
    <div className="border border-[#E5E2DA] bg-white">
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

      {/* Player Header */}
      <div className="px-5 py-4 border-b border-[#ECEAE4] flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-[#57534E]">
            Audio Narasi {customAudioName ? `· Berkas: ${customAudioName}` : '· Suara Narasi + Musik Latar Pesisir'}
          </p>
          <h3 className="text-lg font-medium text-[#1A1918] mt-0.5 leading-snug">{title}</h3>
          {subtitle && <p className="text-sm text-[#57534E] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!customAudioUrl && (
            <button
              type="button"
              onClick={() => setMusicMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1A1918] border border-[#E5E2DA] bg-[#FAF9F6] transition-colors min-h-[40px] whitespace-nowrap"
              title={musicMuted ? 'Nyalakan musik latar' : 'Matikan musik latar'}
            >
              {musicMuted ? <VolumeX className="w-3.5 h-3.5" aria-hidden="true" /> : <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{musicMuted ? 'Musik Mati' : 'Musik Latar'}</span>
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
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1A1918] border border-[#E5E2DA] bg-[#FAF9F6] transition-colors min-h-[40px] whitespace-nowrap"
                title="Muat rekaman audio MP3/WAV hasil rekaman tim untuk uji lapangan"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Muat MP3</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Controls + Progress Scrubber */}
      <div className="px-5 py-5">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="w-12 h-12 bg-[#1D3E6E] hover:bg-[#163056] text-white flex items-center justify-center shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3E6E]"
            aria-label={isPlaying ? 'Jeda audio' : 'Putar audio'}
          >
            {isPlaying ? <Pause className="w-5 h-5" aria-hidden="true" /> : <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#57534E] mb-2">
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
              className="w-full h-2 accent-[#1D3E6E] cursor-pointer bg-[#E7E5E0]"
              style={{
                background: `linear-gradient(to right, #1D3E6E ${progressPercent}%, #E7E5E0 ${progressPercent}%)`,
              }}
            />
          </div>
        </div>

        {/* Secondary Transport Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#F0EEE8]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSkip(-15)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1A1918] border border-[#E5E2DA] min-h-[40px] whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>-15 dtk</span>
            </button>
            <button
              type="button"
              onClick={() => handleSkip(15)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#1A1918] border border-[#E5E2DA] min-h-[40px] whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>+15 dtk</span>
            </button>
            <button
              type="button"
              onClick={handleCycleSpeed}
              className="px-3 py-2 text-xs font-mono tabular-nums font-medium text-[#57534E] hover:text-[#1A1918] border border-[#E5E2DA] min-h-[40px] whitespace-nowrap"
            >
              {speed}x
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1D3E6E] hover:underline min-h-[40px] whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showTranscript ? 'Sembunyikan Naskah' : 'Baca Naskah Cerita'}</span>
          </button>
        </div>

        {/* Live Subtitle Strip */}
        {activeLine && (
          <div className="mt-4 p-4 bg-[#F8F7F4] border border-[#ECEAE4]">
            <p className="text-xs font-medium text-[#1D3E6E] mb-1">
              {activeLine.speaker} · {formatTime(activeLine.startSec)}
            </p>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#1A1918]">{activeLine.text}</p>
          </div>
        )}
      </div>

      {/* Full Synchronized Story Transcript */}
      {showTranscript && (
        <div className="px-5 pb-6 pt-4 border-t border-[#ECEAE4] bg-[#FCFBF9]">
          <p className="text-xs text-[#57534E] mb-4">
            Naskah Cerita Lengkap · Ketuk paragraf mana saja untuk melompat ke bagian audio tersebut
          </p>
          <div className="space-y-4 max-w-prose">
            {lines.map((line, index) => {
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
                  className={`block w-full text-left p-3 transition-colors border ${
                    isCurrent
                      ? 'bg-[#1D3E6E]/[0.05] border-[#1D3E6E]/35'
                      : 'bg-transparent border-transparent hover:bg-[#F3F1EC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-medium text-[#57534E]">{line.speaker}</span>
                    <span className="text-xs font-mono tabular-nums text-[#78716C]">
                      {formatTime(line.startSec)}
                    </span>
                  </div>
                  <p
                    className={`text-[15px] leading-relaxed text-[#1A1918] ${
                      index === 0 && !compact ? 'drop-cap' : ''
                    }`}
                  >
                    {line.text}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
