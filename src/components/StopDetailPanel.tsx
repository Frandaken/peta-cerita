import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  HelpCircle,
  Lock,
  ArrowRight,
  BookOpen,
  ShieldAlert,
  QrCode,
  Printer,
} from 'lucide-react';
import { TourStop } from '../data/tourData';
import { LandmarkArtwork } from './LandmarkArtwork';
import { AudioStoryPlayer } from './AudioStoryPlayer';

interface StopDetailPanelProps {
  stop: TourStop;
  nextStop: TourStop | null;
  isUnlocked: boolean;
  isSolved: boolean;
  studentMode: boolean;
  arrivedViaQr: boolean;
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
      setErrorMessage('Ketik kata kunci dari cerita audio terlebih dahulu.');
      return;
    }

    const matched = stop.acceptedCodes.some((valid) => normalizeCode(valid) === cleaned);
    if (matched) {
      setErrorMessage(null);
      onSolveStop(stop.id);
    } else {
      setErrorMessage(
        'Kode belum tepat. Dengarkan kembali bagian akhir audio atau buka petunjuk di bawah.'
      );
    }
  };

  if (!isUnlocked) {
    return (
      <div className="border border-[#E5E2DA] bg-white p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-2 text-xs font-mono text-[#78716C]">
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span>TITIK 0{stop.id} TERKUNCI · {stop.siteName}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-medium text-[#1A1918]">
          Pecahkan Titik Sebelumnya atau Pindai QR di Lokasi
        </h2>

        <p className="text-[15px] text-[#57534E] max-w-prose leading-relaxed">
          Untuk menjaga alur misteri <em>Surat yang Hilang dari Kota Udang</em>, selesaikan kode
          rahasia pada Titik 0{stop.id - 1} terlebih dahulu—atau jika Anda sudah berdiri di depan{' '}
          <strong>{stop.siteName}</strong>, pindai kode QR pada plakat lokasi untuk langsung membuka
          babak ini.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onGoToNextStop(stop.id - 1)}
            className="px-5 py-3 bg-[#1D3E6E] hover:bg-[#163056] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
          >
            Kembali ke Titik 0{stop.id - 1}
          </button>
          <button
            type="button"
            onClick={() => onUnlockByQrDemo(stop.id)}
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#D6D3CB] hover:border-[#1A1918] text-sm font-medium text-[#1A1918] transition-colors min-h-[44px] whitespace-nowrap"
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
            <span>Buka Lewat Simulasi QR Lokasi</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <article className="space-y-8">
      {/* QR Arrival Confirmation Strip (if entered via ?titik=N or QR simulator) */}
      {arrivedViaQr && (
        <div className="px-4 py-3 border border-[#1D3E6E]/25 bg-[#1D3E6E]/[0.05] flex items-center justify-between gap-3 text-xs sm:text-sm text-[#1D3E6E]">
          <span>
            QR Titik 0{stop.id} terbaca · Anda berada di <strong>{stop.siteName}</strong>. Pasang
            earphone dan tekan Putar Audio.
          </span>
        </div>
      )}

      {/* Editorial Chapter Header (Zero Pills — clean metadata with · separators) */}
      <header className="pb-6 border-b border-[#E5E2DA] space-y-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
          <span className="font-mono font-medium text-[#1D3E6E]">Titik 0{stop.id} dari 05</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{stop.accessionId}</span>
          <span aria-hidden="true">·</span>
          <span>{stop.era}</span>
          <span aria-hidden="true">·</span>
          <span>{stop.audioDurationLabel} audio</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-medium text-[#1A1918] leading-tight">
          0{stop.id}. {stop.chapterTitle}
        </h1>

        <p className="text-base text-[#57534E] leading-relaxed max-w-2xl">
          {stop.siteName} — {stop.openingHook}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#57534E]">
          <span>{stop.address}</span>
          <span aria-hidden="true">·</span>
          <a
            href={stop.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-[#1D3E6E] hover:underline"
          >
            <span>Lihat Lokasi di Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* Architectural Archival Plate Illustration */}
      <figure>
        <LandmarkArtwork stopId={stop.id} className="w-full aspect-[16/8]" />
        <figcaption className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs font-serif italic text-[#57534E]">
          <span>
            Ilustrasi Arsip 0{stop.id} — {stop.siteName} ({stop.culturalThread})
          </span>
          <span className="font-mono not-italic text-[11px] text-[#78716C] tabular-nums">
            {stop.coordinates.lat.toFixed(4)}° S, {stop.coordinates.lng.toFixed(4)}° E
          </span>
        </figcaption>
      </figure>

      {/* Audio Story Player + Synchronized Transcript */}
      <AudioStoryPlayer
        trackId={`stop-${stop.id}`}
        title={`Babak 0${stop.id}: ${stop.chapterTitle}`}
        subtitle={`${stop.siteName} · ${stop.audioDurationLabel}`}
        durationSec={stop.audioDurationSec}
        lines={stop.audioLines}
        allowCustomUpload
      />

      {/* Secret Code / Mystery Riddle Box */}
      <section className="border border-[#E5E2DA] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#ECEAE4]">
          <div>
            <p className="text-xs font-mono text-[#57534E]">
              {stop.id === 5 ? 'Pemecahan Kunci Akhir Misteri' : `Kode Rahasia Pembuka Titik 0${stop.id + 1}`}
            </p>
            <h2 className="text-xl font-medium text-[#1A1918] mt-0.5">
              {isSolved ? 'Kode Rahasia Terpecahkan' : 'Masukkan Kode Rahasia dari Audio'}
            </h2>
          </div>
          {isSolved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#264F36]">
              <Check className="w-4 h-4" aria-hidden="true" />
              Fragmen 0{stop.id} Tersimpan
            </span>
          )}
        </div>

        {isSolved ? (
          <div className="space-y-5">
            <div className="p-4 bg-[#F4F8F5] border border-[#264F36]/25 space-y-2">
              <p className="text-xs font-mono text-[#264F36]">
                {stop.letterFragmentTitle} · Kode: {stop.canonicalCode}
              </p>
              <p className="text-[15px] font-serif italic text-[#1A1918] leading-relaxed">
                {stop.letterFragmentText}
              </p>
            </div>

            {nextStop ? (
              <div className="p-4 bg-[#F8F7F4] border border-[#E5E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#57534E]">
                    Titik Berikutnya Terbuka · {nextStop.walkFromPrev} (~{nextStop.walkMinutesFromPrev} menit jalan kaki)
                  </p>
                  <p className="text-base font-medium text-[#1A1918] mt-0.5">
                    Titik 0{nextStop.id}: {nextStop.siteName}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={nextStop.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#D6D3CB] bg-white hover:border-[#1A1918] text-xs font-medium text-[#1A1918] min-h-[44px] whitespace-nowrap"
                  >
                    <span>Arah Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onGoToNextStop(nextStop.id)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#1D3E6E] hover:bg-[#163056] text-white text-xs sm:text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
                  >
                    <span>Lanjut ke Titik 0{nextStop.id}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-[#F8F7F4] border border-[#E5E2DA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#264F36] font-medium">Seluruh 5 Titik Selesai</p>
                  <p className="text-base font-medium text-[#1A1918] mt-0.5">
                    Buka Epilog Surat 1924 & Formulir Umpan Balik Uji Coba
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenNotebook}
                  className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#1D3E6E] hover:bg-[#163056] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap shrink-0"
                >
                  <span>Buka Epilog & Umpan Balik</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-[15px] text-[#1A1918] leading-relaxed">{stop.riddleQuestion}</p>

            <form onSubmit={handleSubmitCode} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Ketik kata kunci jawaban di sini..."
                aria-label="Masukkan kode rahasia titik ini"
                className="flex-1 h-12 px-4 border border-[#D6D3CB] bg-[#FAF9F6] text-sm font-mono uppercase tracking-wider text-[#1A1918] placeholder:normal-case placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-[#1D3E6E]"
              />
              <button
                type="submit"
                className="px-6 h-12 bg-[#1D3E6E] hover:bg-[#163056] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {stop.id === 5 ? 'Pecahkan Misteri' : 'Buka Titik Berikutnya'}
              </button>
            </form>

            {errorMessage && (
              <p role="alert" className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5">
                {errorMessage}
              </p>
            )}

            {/* Progressive Hints (ensures testers complete route without staff help) */}
            <div className="pt-2 space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                {hintLevel < 2 && (
                  <button
                    type="button"
                    onClick={() => setHintLevel((prev) => (prev === 0 ? 1 : 2))}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1D3E6E] min-h-[36px]"
                  >
                    <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {hintLevel === 0 ? 'Butuh Petunjuk 1?' : 'Lihat Petunjuk 2 (Bantuan Langsung)'}
                    </span>
                  </button>
                )}
              </div>

              {hintLevel >= 1 && (
                <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E2DA] text-xs sm:text-sm text-[#57534E]">
                  <strong className="text-[#1A1918]">Petunjuk 1:</strong> {stop.hints[0]}
                </div>
              )}
              {hintLevel >= 2 && (
                <div className="p-3.5 bg-[#FAF9F6] border border-[#E5E2DA] text-xs sm:text-sm text-[#57534E]">
                  <strong className="text-[#1A1918]">Petunjuk 2:</strong> {stop.hints[1]}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Student Mode: Extra Historical Facts & Printable Exploration Sheet */}
      {studentMode && (
        <section className="border border-[#1D3E6E]/30 bg-[#F4F6FA] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1D3E6E]/15">
            <div className="flex items-center gap-2 text-xs font-mono text-[#1D3E6E]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Mode Pelajar · Fakta Tambahan & Lembar Eksplorasi</span>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D3E6E] hover:underline min-h-[36px] no-print"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cetak Lembar Kerja</span>
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-medium text-[#1A1918]">{stop.studentMode.extraFactTitle}</h3>
            <p className="text-sm text-[#292524] leading-relaxed max-w-prose">
              {stop.studentMode.extraFact}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-white border border-[#DCE3EE]">
              <p className="text-xs font-medium text-[#1D3E6E] mb-1">Pertanyaan Eksplorasi</p>
              <p className="text-sm text-[#1A1918] leading-relaxed">
                {stop.studentMode.explorationQuestion}
              </p>
            </div>
            <div className="p-4 bg-white border border-[#DCE3EE]">
              <p className="text-xs font-medium text-[#1D3E6E] mb-1">Tugas Pengamatan Lapangan</p>
              <p className="text-sm text-[#1A1918] leading-relaxed">
                {stop.studentMode.discussionPrompt}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Museum Archival Provenance (2 Verified Historical Sources) & Site Etiquette */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="border border-[#E5E2DA] bg-white p-5 space-y-3">
          <p className="text-xs font-mono text-[#57534E]">
            Verifikasi Sejarah · 2 Sumber Rujukan
          </p>
          <dl className="divide-y divide-[#ECEAE4] text-xs sm:text-sm">
            {stop.historicalSources.map((src, idx) => (
              <div key={src.title} className="py-2.5 first:pt-0 last:pb-0">
                <dt className="font-medium text-[#1A1918]">
                  0{idx + 1}. {src.title}
                </dt>
                <dd className="text-xs text-[#57534E] mt-0.5">
                  {src.authorOrInstitution} · {src.yearOrArchive}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="border border-[#E5E2DA] bg-white p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono text-[#854D0E]">
            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
            <span>Etika Lokasi & Keselamatan Jalan Kaki</span>
          </div>
          <p className="text-sm text-[#292524] leading-relaxed">{stop.etiquetteNote}</p>
          <p className="text-xs text-[#57534E] pt-1">
            Disarankan berjalan di trotoar pada siang hari (08.00–16.30 WIB) dan tetap waspada
            terhadap kendaraan saat menyeberang.
          </p>
        </div>
      </section>
    </article>
  );
};
