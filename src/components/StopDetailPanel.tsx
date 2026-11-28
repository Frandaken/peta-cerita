import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  HelpCircle,
  Lock,
  BookOpen,
  ShieldAlert,
  QrCode,
  Printer,
} from 'lucide-react';
import { TourStop } from '../data/tourData';
import { LandmarkArtwork } from './LandmarkArtwork';
import { AudioStoryPlayer, ExternalTrackAudio } from './AudioStoryPlayer';

interface StopDetailPanelProps {
  stop: TourStop;
  nextStop: TourStop | null;
  isUnlocked: boolean;
  isSolved: boolean;
  studentMode: boolean;
  arrivedViaQr: boolean;
  externalAudio?: ExternalTrackAudio | null;
  onUnlockByQrDemo: (stopId: number) => void;
  onSolveStop: (stopId: number) => void;
  onGoToNextStop: (nextStopId: number) => void;
  onOpenNotebook: () => void;
}

function normalizeCode(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

export const StopDetailPanel: React.FC<StopDetailPanelProps> = ({
  stop,
  nextStop,
  isUnlocked,
  isSolved,
  studentMode,
  arrivedViaQr,
  externalAudio = null,
  onUnlockByQrDemo,
  onSolveStop,
  onGoToNextStop,
  onOpenNotebook,
}) => {
  const [codeInput, setCodeInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setCodeInput('');
    setErrorMessage(null);
    setHintLevel(0);
  }, [stop.id]);

  const handleSubmitCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeCode(codeInput);
    if (!cleaned) {
      setErrorMessage('Ketik kata kunci jawaban yang disebut di bagian akhir cerita.');
      return;
    }

    const matched = stop.acceptedCodes.some((valid) => normalizeCode(valid) === cleaned);
    if (matched) {
      setErrorMessage(null);
      onSolveStop(stop.id);
    } else {
      setErrorMessage(
        'Kode belum cocok. Dengarkan kembali bagian akhir audio atau buka petunjuk di bawah.'
      );
    }
  };

  if (!isUnlocked) {
    return (
      <div className="rounded-2xl bg-[#F1F5F9] p-7 sm:p-10 space-y-5">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-[#475569]">
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span>Titik {stop.id} belum terbuka</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-semibold text-[#101828]">
          {stop.siteName}
        </h1>

        <p className="text-base text-[#475569] max-w-[60ch] leading-relaxed">
          Pecahkan kode rahasia pada Titik {stop.id - 1} untuk membuka babak ini secara berurutan.
          Jika Anda sudah berdiri langsung di lokasi, pindai kode QR pada plakat untuk membukanya
          sekarang.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onGoToNextStop(stop.id - 1)}
            className="px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
          >
            Kembali ke Titik {stop.id - 1}
          </button>
          <button
            type="button"
            onClick={() => onUnlockByQrDemo(stop.id)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-sm font-medium text-[#101828] transition-colors min-h-[44px] whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
            <span>Buka lewat simulasi QR</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <article className="space-y-9">
      {/* QR Arrival Notice */}
      {arrivedViaQr && (
        <div className="px-4 py-3 rounded-xl bg-[#0E3A7E]/8 text-sm text-[#0E3A7E]">
          QR Titik {stop.id} terbaca di <strong>{stop.siteName}</strong>. Pasang earphone lalu tekan
          Putar.
        </div>
      )}

      {/* Direct Title Header — no eyebrows, no middle-dot strings */}
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#101828] leading-tight">
          {stop.id}. {stop.chapterTitle}
        </h1>

        <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-[64ch]">
          {stop.siteName}. {stop.openingHook}
        </p>

        <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#475569]">
          <span>{stop.address}</span>
          <a
            href={`https://www.openstreetmap.org/?mlat=${stop.coordinates.lat}&mlon=${stop.coordinates.lng}#map=17/${stop.coordinates.lat}/${stop.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#0E3A7E] hover:underline"
          >
            <span>Lihat di OpenStreetMap</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Architectural Illustration */}
      <figure className="space-y-2">
        <LandmarkArtwork stopId={stop.id} className="w-full aspect-[16/7]" />
        <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
          <span>
            {stop.siteName}, {stop.culturalThread.toLowerCase()}
          </span>
          <span className="tabular-nums text-[#64748B]">
            {stop.coordinates.lat.toFixed(4)}° S, {stop.coordinates.lng.toFixed(4)}° E
          </span>
        </figcaption>
      </figure>

      {/* Cobalt Audio Stage + Unboxed Lora Transcript */}
      <AudioStoryPlayer
        trackId={`stop-${stop.id}`}
        title={`Babak ${stop.id}: ${stop.chapterTitle}`}
        subtitle={`${stop.siteName}, durasi ${stop.audioDurationLabel}`}
        durationSec={stop.audioDurationSec}
        lines={stop.audioLines}
        externalAudio={externalAudio}
        allowCustomUpload
      />

      {/* Secret Code / Mystery Riddle */}
      <section className="rounded-2xl bg-[#F1F5F9] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#101828]">
            {isSolved
              ? 'Kode rahasia terpecahkan'
              : stop.id === 5
                ? 'Pecahkan kunci akhir misteri'
                : `Buka Titik ${stop.id + 1} dengan kode rahasia`}
          </h2>
          {isSolved && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D]">
              <Check className="w-4 h-4" aria-hidden="true" />
              Fragmen {stop.id} tersimpan
            </span>
          )}
        </div>

        {isSolved ? (
          <div className="space-y-5">
            <div className="p-5 rounded-xl bg-white space-y-2">
              <p className="text-xs font-semibold text-[#15803D]">
                {stop.letterFragmentTitle} (kata kunci: {stop.canonicalCode})
              </p>
              <p className="story-prose italic text-base text-[#101828]">
                {stop.letterFragmentText}
              </p>
            </div>

            {nextStop ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div>
                  <p className="text-base font-semibold text-[#101828]">
                    Berikutnya: {nextStop.siteName}
                  </p>
                  <p className="text-sm text-[#475569]">
                    {nextStop.walkFromPrev}, sekitar {nextStop.walkMinutesFromPrev} menit jalan kaki
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${stop.coordinates.lat}%2C${stop.coordinates.lng}%3B${nextStop.coordinates.lat}%2C${nextStop.coordinates.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-sm font-medium text-[#101828] min-h-[44px] whitespace-nowrap"
                  >
                    <span>Arah jalan kaki</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onGoToNextStop(nextStop.id)}
                    className="px-5 py-2.5 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
                  >
                    Buka Titik {nextStop.id}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div>
                  <p className="text-base font-semibold text-[#101828]">
                    Seluruh 5 titik selesai
                  </p>
                  <p className="text-sm text-[#475569]">
                    Dengarkan epilog surat 1924 dan isi formulir umpan balik uji coba.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenNotebook}
                  className="px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0"
                >
                  Buka epilog dan umpan balik
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-[15px] text-[#101828] leading-relaxed max-w-[62ch]">
              {stop.riddleQuestion}
            </p>

            <form onSubmit={handleSubmitCode} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Ketik kata kunci jawaban..."
                aria-label="Masukkan kode rahasia titik ini"
                className="flex-1 h-12 px-4 rounded-xl border border-[#CBD5E1] bg-white text-sm font-medium text-[#101828] placeholder:font-normal placeholder:text-[#64748B] focus:border-[#0E3A7E]"
              />
              <button
                type="submit"
                className="px-6 h-12 rounded-xl bg-[#B43E28] hover:bg-[#96321F] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {stop.id === 5 ? 'Pecahkan misteri' : 'Periksa kode'}
              </button>
            </form>

            {errorMessage && (
              <p role="alert" className="text-sm text-[#991B1B] bg-[#FEF2F2] rounded-xl px-4 py-3">
                {errorMessage}
              </p>
            )}

            <div className="pt-1 space-y-2.5">
              {hintLevel < 2 && (
                <button
                  type="button"
                  onClick={() => setHintLevel((prev) => (prev === 0 ? 1 : 2))}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E3A7E] hover:underline min-h-[36px]"
                >
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{hintLevel === 0 ? 'Buka petunjuk pertama' : 'Buka petunjuk lanjutan'}</span>
                </button>
              )}

              {hintLevel >= 1 && (
                <p className="p-4 rounded-xl bg-white text-sm text-[#475569] leading-relaxed">
                  <strong className="text-[#101828]">Petunjuk 1:</strong> {stop.hints[0]}
                </p>
              )}
              {hintLevel >= 2 && (
                <p className="p-4 rounded-xl bg-white text-sm text-[#475569] leading-relaxed">
                  <strong className="text-[#101828]">Petunjuk 2:</strong> {stop.hints[1]}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Student Mode: Extra Historical Facts & Exploration Sheet */}
      {studentMode && (
        <section className="pt-6 border-t border-[#E2E8F0] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E3A7E]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Mode Pelajar</span>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0E3A7E] hover:underline min-h-[36px] no-print"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Cetak lembar kerja</span>
            </button>
          </div>

          <div className="space-y-2 max-w-[66ch]">
            <h3 className="text-lg font-semibold text-[#101828]">
              {stop.studentMode.extraFactTitle}
            </h3>
            <p className="text-sm sm:text-[15px] text-[#475569] leading-relaxed">
              {stop.studentMode.extraFact}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="p-5 rounded-xl bg-[#F1F5F9]">
              <p className="text-xs font-semibold text-[#0E3A7E] mb-1.5">Pertanyaan eksplorasi</p>
              <p className="text-sm text-[#101828] leading-relaxed">
                {stop.studentMode.explorationQuestion}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-[#F1F5F9]">
              <p className="text-xs font-semibold text-[#0E3A7E] mb-1.5">Pengamatan lapangan</p>
              <p className="text-sm text-[#101828] leading-relaxed">
                {stop.studentMode.discussionPrompt}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Historical Verification & Site Etiquette (unboxed editorial columns, no arbitrary numbers) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-[#E2E8F0]">
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#101828]">Sumber sejarah terverifikasi</h3>
          <ul className="space-y-3 text-sm">
            {stop.historicalSources.map((src) => (
              <li key={src.title}>
                <p className="font-medium text-[#101828]">{src.title}</p>
                <p className="text-xs text-[#475569] mt-0.5">
                  {src.authorOrInstitution} ({src.yearOrArchive})
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-[#B43E28] inline-flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>Etika dan keselamatan di lokasi</span>
          </h3>
          <p className="text-sm text-[#475569] leading-relaxed">{stop.etiquetteNote}</p>
          <p className="text-xs text-[#64748B]">
            Berjalan di trotoar pada siang hari (08.00 sampai 16.30 WIB) dan tetap perhatikan arus
            kendaraan saat menyeberang.
          </p>
        </div>
      </section>
    </article>
  );
};
