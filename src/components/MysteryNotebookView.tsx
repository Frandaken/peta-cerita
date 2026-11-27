import React, { useState } from 'react';
import { Check, Lock, Copy, RotateCcw, ArrowRight } from 'lucide-react';
import { FINAL_MYSTERY, TourStop } from '../data/tourData';
import { AudioStoryPlayer } from './AudioStoryPlayer';

export interface FeedbackEntry {
  id: string;
  submittedAt: string;
  durationMinutes: number;
  stopsCompleted: number;
  satisfaction: number;
  willingnessToPay: string;
  confusingPart: string;
  visitorType: string;
}

interface MysteryNotebookViewProps {
  stops: TourStop[];
  solvedStopIds: number[];
  startedAt: number | null;
  completedAt: number | null;
  feedbackEntries: FeedbackEntry[];
  onSubmitFeedback: (entry: FeedbackEntry) => void;
  onSelectStop: (stopId: number) => void;
  onResetTour: () => void;
}

const PRICE_OPTIONS = [
  'Belum bersedia bayar (gratis saja)',
  'Di bawah Rp15.000',
  'Rp15.000 per orang',
  'Rp20.000 per orang',
  'Rp25.000 per orang',
  'Di atas Rp25.000 per orang',
];

const VISITOR_TYPES = ['Pelajar / Mahasiswa', 'Wisatawan Domestik', 'Warga Lokal Cirebon', 'Guru / Komunitas'];

export const MysteryNotebookView: React.FC<MysteryNotebookViewProps> = ({
  stops,
  solvedStopIds,
  startedAt,
  completedAt,
  feedbackEntries,
  onSubmitFeedback,
  onSelectStop,
  onResetTour,
}) => {
  const allSolved = stops.every((s) => solvedStopIds.includes(s.id));

  const computedMinutes =
    startedAt !== null
      ? Math.max(1, Math.round(((completedAt ?? Date.now()) - startedAt) / 60000))
      : 45;

  const [satisfaction, setSatisfaction] = useState<number>(5);
  const [willingnessToPay, setWillingnessToPay] = useState<string>('Rp20.000 per orang');
  const [visitorType, setVisitorType] = useState<string>(VISITOR_TYPES[0]);
  const [durationMinutes, setDurationMinutes] = useState<number>(computedMinutes);
  const [confusingPart, setConfusingPart] = useState<string>('');
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: FeedbackEntry = {
      id: `fb-${Date.now()}`,
      submittedAt: new Date().toLocaleString('id-ID'),
      durationMinutes: Number(durationMinutes) || computedMinutes,
      stopsCompleted: solvedStopIds.length,
      satisfaction,
      willingnessToPay,
      confusingPart: confusingPart.trim() || 'Tidak ada kendala berarti',
      visitorType,
    };
    onSubmitFeedback(entry);
    setJustSubmitted(true);
    setConfusingPart('');
  };

  const handleCopyValidationSummary = async () => {
    const total = feedbackEntries.length;
    const completedAll = feedbackEntries.filter((f) => f.stopsCompleted === stops.length).length;
    const willing15kPlus = feedbackEntries.filter((f) =>
      ['Rp15.000 per orang', 'Rp20.000 per orang', 'Rp25.000 per orang', 'Di atas Rp25.000 per orang'].includes(
        f.willingnessToPay
      )
    ).length;
    const avgScore =
      total > 0
        ? (feedbackEntries.reduce((acc, item) => acc + item.satisfaction, 0) / total).toFixed(1)
        : '0.0';

    const reportText = [
      'RINGKASAN UJI COBA MVP — PETA CERITA CIREBON',
      `Total Penguji: ${total} orang`,
      `Menyelesaikan 5/5 Titik: ${completedAll}/${total} (${total ? Math.round((completedAll / total) * 100) : 0}%)`,
      `Bersedia Bayar >= Rp15.000: ${willing15kPlus}/${total} (${total ? Math.round((willing15kPlus / total) * 100) : 0}%)`,
      `Rata-rata Kepuasan: ${avgScore} / 5`,
      '',
      'Catatan Penguji:',
      ...feedbackEntries.map(
        (f, i) =>
          `${i + 1}. [${f.visitorType}] ${f.stopsCompleted}/5 titik, ${f.durationMinutes} mnt, Skor ${f.satisfaction}/5, Harga: ${f.willingnessToPay} — "${f.confusingPart}"`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(reportText);
    } catch {
      // ignore
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2000);
  };

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E2DA]">
        <div className="max-w-2xl">
          <p className="text-xs font-mono text-[#57534E]">
            Arsip Detektif · {solvedStopIds.length} dari {stops.length} Fragmen Terkumpul
          </p>
          <h2 className="text-2xl sm:text-3xl font-medium text-[#1A1918] mt-1">
            Catatan Misteri: Surat yang Hilang (1924)
          </h2>
          <p className="text-sm sm:text-[15px] text-[#57534E] mt-2 leading-relaxed">
            Setiap kode rahasia yang berhasil dipecahkan membuka satu potongan dari surat bersejarah
            tahun 1924. Kumpulkan seluruh potongan untuk membuka epilog di Pelabuhan Lama.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetTour}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#D6D3CB] hover:border-[#1A1918] text-xs font-medium text-[#57534E] hover:text-[#1A1918] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Ulangi Progres Tur</span>
        </button>
      </div>

      {/* Epilogue Unlocked Banner if All 5 Solved */}
      {allSolved && (
        <div className="border border-[#264F36]/35 bg-[#F4F8F5] p-6 space-y-5">
          <div>
            <p className="text-xs font-mono text-[#264F36]">
              Misteri Terpecahkan · Seluruh 5 Titik Tuntas · Durasi Tercatat {computedMinutes} Menit
            </p>
            <h3 className="text-2xl font-medium text-[#1A1918] mt-1">
              Surat yang Hilang dari Kota Udang Berhasil Disatukan
            </h3>
            <p className="text-sm text-[#57534E] mt-2 max-w-prose leading-relaxed">
              Anda telah menuntaskan seluruh perjalanan lintas budaya dari Keraton Kasepuhan hingga
              Pelabuhan Lama Cirebon dengan kata kunci penutup <strong className="font-mono text-[#1A1918]">{FINAL_MYSTERY.canonicalAnswer}</strong>.
              Dengarkan epilog penutup di bawah ini, lalu bantu kami memvalidasi MVP lewat formulir umpan balik singkat.
            </p>
          </div>

          <AudioStoryPlayer
            trackId="epilogue-final"
            title="Epilog Penutup: Pesan dari Bandar Caruban (1924)"
            subtitle="Rekaman penutup setelah kelima titik berhasil dipecahkan"
            durationSec={38}
            lines={FINAL_MYSTERY.epilogueLines}
            compact
          />
        </div>
      )}

      {/* Collected Letter Fragments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {stops.map((stop) => {
          const isSolved = solvedStopIds.includes(stop.id);
          return (
            <article
              key={stop.id}
              className={`border p-6 transition-colors ${
                isSolved ? 'border-[#E5E2DA] bg-white' : 'border-[#E5E2DA] bg-[#F4F2EC]/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs mb-3">
                <span className="font-mono text-[#57534E]">
                  TITIK 0{stop.id} · {stop.shortName}
                </span>
                {isSolved ? (
                  <span className="inline-flex items-center gap-1 font-medium text-[#264F36]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Terbuka
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#78716C]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    Belum Terbuka
                  </span>
                )}
              </div>

              <h3 className="text-lg font-medium text-[#1A1918]">{stop.letterFragmentTitle}</h3>

              {isSolved ? (
                <>
                  <blockquote className="mt-3 text-[15px] font-serif italic leading-relaxed text-[#292524] py-3 border-y border-[#ECEAE4]">
                    {stop.letterFragmentText}
                  </blockquote>
                  <p className="mt-3 text-xs text-[#57534E]">
                    Kode terpecahkan: <span className="font-mono font-medium text-[#1D3E6E]">{stop.canonicalCode}</span>
                  </p>
                </>
              ) : (
                <div className="mt-3 space-y-3">
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    Dengarkan audio cerita di {stop.siteName} dan masukkan kode rahasianya untuk
                    membuka potongan surat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D3E6E] hover:underline min-h-[36px]"
                  >
                    <span>Buka Halaman Titik 0{stop.id}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* MVP Hypothesis Validation & Willingness-to-Pay Feedback Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#E5E2DA]">
        <div className="lg:col-span-7 border border-[#E5E2DA] bg-white p-6 sm:p-8">
          <p className="text-xs font-mono text-[#57534E]">
            Validasi Uji Coba MVP · Durasi, Kepuasan & Kesediaan Bayar
          </p>
          <h3 className="text-2xl font-medium text-[#1A1918] mt-1">
            Umpan Balik Penguji Peta Cerita
          </h3>
          <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
            Bantu kami menyempurnakan naskah misteri, petunjuk rute, serta menentukan harga tiket
            digital yang wajar untuk wisatawan dan pelajar.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="visitor-type" className="block text-xs font-medium text-[#1A1918] mb-1.5">
                  Profil Penguji
                </label>
                <select
                  id="visitor-type"
                  value={visitorType}
                  onChange={(e) => setVisitorType(e.target.value)}
                  className="w-full h-11 px-3 border border-[#D6D3CB] bg-[#FAF9F6] text-sm text-[#1A1918] focus:outline-none focus:border-[#1D3E6E]"
                >
                  {VISITOR_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="duration-min" className="block text-xs font-medium text-[#1A1918] mb-1.5">
                  Durasi Total Perjalanan (menit)
                </label>
                <input
                  id="duration-min"
                  type="number"
                  min={5}
                  max={240}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full h-11 px-3 border border-[#D6D3CB] bg-[#FAF9F6] text-sm font-mono tabular-nums text-[#1A1918] focus:outline-none focus:border-[#1D3E6E]"
                />
              </div>
            </div>

            {/* Satisfaction Rating 1-5 */}
            <div>
              <span className="block text-xs font-medium text-[#1A1918] mb-2">
                Skor Kepuasan Pengalaman Tur (1 = Kurang, 5 = Sangat Menarik)
              </span>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setSatisfaction(score)}
                    className={`h-11 text-sm font-mono tabular-nums font-medium border transition-colors ${
                      satisfaction === score
                        ? 'bg-[#1D3E6E] text-white border-[#1D3E6E]'
                        : 'bg-[#FAF9F6] text-[#1A1918] border-[#D6D3CB] hover:border-[#1D3E6E]'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>

            {/* Willingness to Pay */}
            <div>
              <span className="block text-xs font-medium text-[#1A1918] mb-2">
                Jika rute lengkap ini dirilis, berapa harga tiket yang bersedia Anda bayar?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRICE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setWillingnessToPay(option)}
                    className={`text-left px-3.5 py-2.5 text-xs sm:text-sm border transition-colors min-h-[44px] ${
                      willingnessToPay === option
                        ? 'bg-[#1D3E6E]/[0.08] border-[#1D3E6E] text-[#1D3E6E] font-medium'
                        : 'bg-[#FAF9F6] border-[#E5E2DA] text-[#1A1918] hover:border-[#A8A29E]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Confusing part / Notes */}
            <div>
              <label htmlFor="confusing-notes" className="block text-xs font-medium text-[#1A1918] mb-1.5">
                Bagian mana yang membingungkan, atau saran untuk naskah & petunjuk?
              </label>
              <textarea
                id="confusing-notes"
                rows={3}
                value={confusingPart}
                onChange={(e) => setConfusingPart(e.target.value)}
                placeholder="Contoh: Petunjuk menuju Pasar Kanoman jelas, tapi audio di dekat jalan raya perlu volume sedikit lebih tinggi."
                className="w-full p-3 border border-[#D6D3CB] bg-[#FAF9F6] text-sm text-[#1A1918] focus:outline-none focus:border-[#1D3E6E]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                className="px-6 py-3 bg-[#1D3E6E] hover:bg-[#163056] text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
              >
                Simpan Umpan Balik
              </button>
              {justSubmitted && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#264F36]">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Terima kasih! Data uji coba tersimpan di perangkat ini.
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Recorded Trial Summary (For Pitching Evidence) */}
        <div className="lg:col-span-5 border border-[#E5E2DA] bg-white p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-mono text-[#57534E]">Rekap Uji Coba Lokal</p>
            <h3 className="text-xl font-medium text-[#1A1918] mt-1">
              Data Validasi Hipotesis ({feedbackEntries.length} Responden)
            </h3>
            <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
              Target MVP: minimal 70% penguji menyelesaikan 5 titik, minimal 50% bersedia membayar
              Rp15.000–Rp25.000, dan skor kepuasan minimal 4 dari 5.
            </p>

            {feedbackEntries.length === 0 ? (
              <div className="mt-6 p-5 border border-dashed border-[#D6D3CB] bg-[#FAF9F6] text-sm text-[#57534E]">
                Belum ada catatan umpan balik yang tersimpan. Isi formulir di samping setelah
                menyelesaikan uji coba rute untuk melihat ringkasan validasi.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {/* Clean definition list metrics */}
                <dl className="divide-y divide-[#ECEAE4] border-y border-[#ECEAE4] text-sm">
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[#57534E]">Tuntas 5/5 Titik</dt>
                    <dd className="font-mono tabular-nums font-medium text-[#1A1918]">
                      {feedbackEntries.filter((f) => f.stopsCompleted === stops.length).length} / {feedbackEntries.length}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[#57534E]">Bersedia Bayar ≥ Rp15.000</dt>
                    <dd className="font-mono tabular-nums font-medium text-[#1A1918]">
                      {
                        feedbackEntries.filter((f) =>
                          [
                            'Rp15.000 per orang',
                            'Rp20.000 per orang',
                            'Rp25.000 per orang',
                            'Di atas Rp25.000 per orang',
                          ].includes(f.willingnessToPay)
                        ).length
                      }{' '}
                      / {feedbackEntries.length}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[#57534E]">Rata-rata Kepuasan</dt>
                    <dd className="font-mono tabular-nums font-medium text-[#1A1918]">
                      {(
                        feedbackEntries.reduce((acc, item) => acc + item.satisfaction, 0) /
                        feedbackEntries.length
                      ).toFixed(1)}{' '}
                      / 5.0
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                  {feedbackEntries.map((item) => (
                    <div key={item.id} className="p-3 bg-[#F8F7F4] border border-[#ECEAE4] text-xs space-y-1">
                      <div className="flex items-center justify-between text-[#57534E]">
                        <span className="font-medium text-[#1A1918]">{item.visitorType}</span>
                        <span className="font-mono tabular-nums">
                          Skor {item.satisfaction}/5 · {item.durationMinutes} mnt
                        </span>
                      </div>
                      <p className="text-[#1D3E6E] font-medium">{item.willingnessToPay}</p>
                      <p className="text-[#57534E]">{item.confusingPart}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {feedbackEntries.length > 0 && (
            <button
              type="button"
              onClick={handleCopyValidationSummary}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#1D3E6E] text-[#1D3E6E] hover:bg-[#1D3E6E] hover:text-white text-xs font-medium transition-colors min-h-[44px]"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Ringkasan Disalin untuk Pitching</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Salin Ringkasan Data Uji Coba</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
