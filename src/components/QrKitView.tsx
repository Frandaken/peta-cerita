import React, { useMemo, useState } from 'react';
import { Printer, Copy, Check, QrCode } from 'lucide-react';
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
              fill="#101828"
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
    } catch {
      // Fallback if clipboard API blocked in iframe
    }
    setCopiedId(stopId);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0] no-print">
        <div className="max-w-[60ch]">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#101828]">
            Lima plakat QR siap cetak
          </h1>
          <p className="text-base text-[#475569] mt-2 leading-relaxed">
            Pindai langsung dengan kamera ponsel Android maupun iPhone untuk membuka halaman cerita
            tiap titik. Cetak untuk uji coba lapangan atau coba simulasi pindai saat presentasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          <span>Cetak 5 plakat QR</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stops.map((stop) => {
          const url = getStopUrl(stop.id);
          return (
            <article
              key={stop.id}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 flex flex-col justify-between print-break-avoid"
            >
              <div>
                <p className="text-sm font-semibold text-[#0E3A7E]">Titik {stop.id}</p>
                <h2 className="text-lg font-semibold text-[#101828] mt-1 leading-snug">
                  {stop.siteName}
                </h2>
                <p className="text-sm text-[#475569] mt-0.5">{stop.chapterTitle}</p>

                <div className="my-5 p-4 rounded-xl bg-[#F1F5F9] flex flex-col items-center">
                  <div className="qr-surface p-2 bg-white rounded-lg">
                    <QrSvg value={url} size={172} />
                  </div>
                  <p className="text-xs text-[#475569] mt-3 text-center">
                    Pindai dengan kamera ponsel untuk memutar cerita Titik {stop.id}
                  </p>
                </div>

                <p className="text-xs text-[#64748B] break-all">{url}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => onSimulateScan(stop.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
                >
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                  <span>Coba pindai</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy(stop.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#0E3A7E] text-[#101828] text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
                  aria-label={`Salin tautan Titik ${stop.id}`}
                >
                  {copiedId === stop.id ? (
                    <>
                      <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="rounded-2xl bg-[#F1F5F9] p-6 text-sm text-[#475569] leading-relaxed max-w-[74ch] no-print">
        <p className="font-semibold text-[#101828] mb-1">Catatan pemasangan plakat lapangan</p>
        <p>
          Untuk uji coba 10 sampai 20 pengunjung, cetak tiap plakat di kertas laminasi ukuran A5 dan
          pastikan penempatannya sudah disetujui pengelola Keraton Kasepuhan, Vihara Dewi Welas
          Asih, kawasan Kota Tua, dan Pasar Kanoman.
        </p>
      </div>
    </section>
  );
};
