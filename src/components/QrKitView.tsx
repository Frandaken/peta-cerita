import React, { useMemo, useState } from 'react';
import { Printer, Copy, Check, QrCode, ArrowRight } from 'lucide-react';
import { TourStop } from '../data/tourData';
import { generateQrMatrix } from '../utils/qrGenerator';

interface QrSvgProps {
  value: string;
  size?: number;
}

const QrSvg: React.FC<QrSvgProps> = ({ value, size = 180 }) => {
  const matrix = useMemo(() => generateQrMatrix(value), [value]);
  const n = matrix.length;
  const quietZone = 4;
  const viewSize = n + quietZone * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      className="block bg-white"
      role="img"
      aria-label={`Kode QR untuk ${value}`}
    >
      <rect width={viewSize} height={viewSize} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((cell, c) =>
          cell ? (
            <rect
              key={`${r}-${c}`}
              x={c + quietZone}
              y={r + quietZone}
              width={1}
              height={1}
              fill="#1A1918"
            />
          ) : null
        )
      )}
    </svg>
  );
};

interface QrKitViewProps {
  stops: TourStop[];
  onSimulateScan: (stopId: number) => void;
}

export const QrKitView: React.FC<QrKitViewProps> = ({ stops, onSimulateScan }) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://petacerita.id/';

  const getStopUrl = (stopId: number) => `${baseUrl}?titik=${stopId}`;

  const handleCopy = async (stopId: number) => {
    const url = getStopUrl(stopId);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(stopId);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback if clipboard API blocked in iframe
      setCopiedId(stopId);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  return (
    <section className="space-y-8">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DA] no-print">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#57534E] tracking-wide">
            Kit Uji Coba Lapangan · 5 Plakat QR Siap Cetak
          </p>
          <h2 className="text-2xl sm:text-3xl font-medium text-[#1A1918] mt-1">
            Kode QR Tiap Titik Bersejarah
          </h2>
          <p className="text-sm sm:text-[15px] text-[#57534E] mt-2 leading-relaxed">
            Setiap kode QR di bawah ini dapat dipindai langsung oleh kamera ponsel Android maupun
            iPhone untuk membuka halaman cerita titik terkait. Cetak untuk uji coba lapangan atau
            gunakan simulasi pindai saat presentasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#1D3E6E] hover:bg-[#163056] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>Cetak Semua Plakat QR</span>
        </button>
      </div>

      {/* Printable Grid of 5 QR Placards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stops.map((stop) => {
          const url = getStopUrl(stop.id);
          return (
            <article
              key={stop.id}
              className="border border-[#E5E2DA] bg-white p-6 flex flex-col justify-between print-break-avoid"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] pb-3 border-b border-[#ECEAE4]">
                  <span className="font-mono font-medium text-[#1D3E6E]">TITIK 0{stop.id}</span>
                  <span className="font-mono">{stop.accessionId}</span>
                </div>

                <h3 className="text-lg font-medium text-[#1A1918] mt-3 leading-snug">
                  {stop.siteName}
                </h3>
                <p className="text-xs text-[#57534E] mt-1">{stop.chapterTitle}</p>

                {/* Scannable QR Container */}
                <div className="my-5 p-4 border border-[#E5E2DA] bg-[#FAF9F6] flex flex-col items-center">
                  <QrSvg value={url} size={172} />
                  <p className="text-xs text-[#57534E] mt-3 text-center">
                    Pindai dengan kamera ponsel untuk memutar audio Titik 0{stop.id}
                  </p>
                </div>

                <p className="text-xs font-mono text-[#78716C] break-all bg-[#F8F7F4] px-3 py-2 border border-[#ECEAE4]">
                  {url}
                </p>
              </div>

              {/* Actions (hidden when printing) */}
              <div className="mt-5 pt-4 border-t border-[#ECEAE4] flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => onSimulateScan(stop.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#1D3E6E] hover:bg-[#163056] text-white text-xs font-medium transition-colors min-h-[44px] whitespace-nowrap"
                >
                  <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Simulasi Pindai</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(stop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#D6D3CB] hover:border-[#1A1918] text-[#1A1918] text-xs font-medium transition-colors min-h-[44px] whitespace-nowrap"
                  aria-label={`Salin tautan Titik 0${stop.id}`}
                >
                  {copiedId === stop.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#264F36]" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Field Testing Print Note */}
      <div className="border border-[#E5E2DA] bg-white p-5 text-sm text-[#57534E] leading-relaxed no-print">
        <p className="font-medium text-[#1A1918] mb-1">Catatan Uji Coba Lapangan & Izin Situs</p>
        <p>
          Saat mencetak plakat untuk uji coba 10–20 pengunjung, gunakan kertas tahan air atau
          laminasi ukuran A5, serta pastikan penempatan plakat telah mendapat izin tertulis dari
          pengelola Keraton Kasepuhan, Vihara Dewi Welas Asih, pengelola kawasan Kota Tua, dan
          Pasar Kanoman.
        </p>
      </div>
    </section>
  );
};
