import React, { useState } from 'react';
import { Check, Lock, Copy, RotateCcw, LogIn, Cloud } from 'lucide-react';
import { FINAL_MYSTERY, TourStop } from '../data/tourData';
import { AudioStoryPlayer, ExternalTrackAudio } from './AudioStoryPlayer';
import {
  ALLOWED_PRICE_OPTIONS,
  ALLOWED_VISITOR_TYPES,
  CONFUSING_PART_MAX_LENGTH,
} from '../services/firestoreTourService';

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
  isSignedIn: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  userEmail: string | null;
  epilogueAudio?: ExternalTrackAudio | null;
  onSignIn: () => Promise<void>;
  onSubmitFeedback: (entry: FeedbackEntry) => Promise<void> | void;
  onSelectStop: (stopId: number) => void;
  onResetTour: () => void;
}

const PRICE_OPTIONS = [...ALLOWED_PRICE_OPTIONS];
const VISITOR_TYPES = [...ALLOWED_VISITOR_TYPES];

export const MysteryNotebookView: React.FC<MysteryNotebookViewProps> = ({
  stops,
  solvedStopIds,
  startedAt,
  completedAt,
  feedbackEntries,
  isSignedIn,
  isAdmin,
  isSigningIn,
  userEmail,
  epilogueAudio = null,
  onSignIn,
  onSubmitFeedback,
  onSelectStop,
  onResetTour,
}) => {
  const allSolved = stops.every((s) => solvedStopIds.includes(s.id));

  const computedMinutes =
    startedAt !== null
      ? Math.max(1, Math.min(300, Math.round(((completedAt ?? Date.now()) - startedAt) / 60000)))
      : 45;

  const [satisfaction, setSatisfaction] = useState<number>(5);
  const [willingnessToPay, setWillingnessToPay] = useState<string>('Rp20.000 per orang');
  const [visitorType, setVisitorType] = useState<string>(VISITOR_TYPES[0]);
  const [durationMinutes, setDurationMinutes] = useState<number>(computedMinutes);
  const [confusingPart, setConfusingPart] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const safeDuration = Math.max(
      1,
      Math.min(300, Math.round(Number(durationMinutes) || computedMinutes))
    );
    const entry: FeedbackEntry = {
      id: `fb_${Date.now()}`,
      submittedAt: new Date().toLocaleString('id-ID'),
      durationMinutes: safeDuration,
      stopsCompleted: solvedStopIds.length,
      satisfaction,
      willingnessToPay,
      confusingPart: (confusingPart.trim() || 'Tidak ada kendala berarti').slice(
        0,
        CONFUSING_PART_MAX_LENGTH
      ),
      visitorType,
    };
    try {
      await onSubmitFeedback(entry);
      setJustSubmitted(true);
      setConfusingPart('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyValidationSummary = async () => {
    const total = feedbackEntries.length;
    const completedAll = feedbackEntries.filter((f) => f.stopsCompleted === stops.length).length;
    const willing15kPlus = feedbackEntries.filter((f) =>
      [
        'Rp15.000 per orang',
        'Rp20.000 per orang',
        'Rp25.000 per orang',
        'Di atas Rp25.000 per orang',
      ].includes(f.willingnessToPay)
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
    <section className="space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div className="max-w-[60ch]">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#101828]">
            Catatan misteri surat 1924
          </h1>
          <p className="text-base text-[#475569] mt-2 leading-relaxed">
            {solvedStopIds.length} dari {stops.length} potongan surat sudah terkumpul. Pecahkan kode
            rahasia di tiap titik untuk menyatukan isi surat lengkap di Pelabuhan Lama.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetTour}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#CBD5E1] hover:border-[#101828] text-sm font-medium text-[#475569] hover:text-[#101828] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Ulangi progres tur</span>
        </button>
      </div>

      {/* Epilogue Unlocked Banner */}
      {allSolved && (
        <div className="space-y-6">
          <div className="max-w-[64ch] space-y-2">
            <p className="text-sm font-semibold text-[#15803D]">
              Misteri tuntas dalam {computedMinutes} menit dengan kata kunci{' '}
              {FINAL_MYSTERY.canonicalAnswer}
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#101828]">
              Surat yang Hilang dari Kota Udang berhasil disatukan
            </h2>
            <p className="text-base text-[#475569] leading-relaxed">
              Dengarkan epilog penutup di bawah ini, lalu catat pengalaman perjalanan Anda pada
              formulir umpan balik uji coba.
            </p>
          </div>

          <AudioStoryPlayer
            trackId="epilogue-final"
            title="Epilog: Pesan dari Bandar Caruban (1924)"
            subtitle="Rekaman penutup setelah seluruh 5 titik terpecahkan"
            durationSec={38}
            lines={FINAL_MYSTERY.epilogueLines}
            externalAudio={epilogueAudio}
            compact
          />
        </div>
      )}

      {/* Collected Letter Fragments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stops.map((stop) => {
          const isSolved = solvedStopIds.includes(stop.id);
          return (
            <article
              key={stop.id}
              className={`rounded-2xl p-6 transition-colors ${
                isSolved ? 'bg-[#F1F5F9]' : 'border border-[#E2E8F0] bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-sm mb-2">
                <span className="font-semibold text-[#0E3A7E]">
                  Titik {stop.id}, {stop.shortName}
                </span>
                {isSolved ? (
                  <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Terbuka
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#64748B]">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    Belum terbuka
                  </span>
                )}
              </div>

              <h3 className="text-lg font-semibold text-[#101828]">{stop.letterFragmentTitle}</h3>

              {isSolved ? (
                <>
                  <blockquote className="mt-3 story-prose italic text-[15px] text-[#101828]">
                    {stop.letterFragmentText}
                  </blockquote>
                  <p className="mt-3 text-xs font-medium text-[#475569]">
                    Kata kunci: <span className="text-[#0E3A7E]">{stop.canonicalCode}</span>
                  </p>
                </>
              ) : (
                <div className="mt-3 space-y-3">
                  <p className="text-sm text-[#475569] leading-relaxed">
                    Dengarkan cerita di {stop.siteName} lalu masukkan kode rahasianya untuk membuka
                    potongan surat ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.id)}
                    className="text-sm font-medium text-[#0E3A7E] hover:underline min-h-[36px]"
                  >
                    Buka halaman Titik {stop.id}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* MVP Validation & Willingness-to-Pay Feedback Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 border-t border-[#E2E8F0]">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-[#101828]">Umpan balik uji coba</h2>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-[58ch]">
              Bantu kami menyempurnakan alur cerita, kejelasan petunjuk, dan menentukan harga tiket
              yang wajar untuk pengunjung.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F1F5F9] flex flex-wrap items-center justify-between gap-3 text-sm">
            {isSignedIn ? (
              <span className="inline-flex items-center gap-2 text-[#15803D] font-medium">
                <Cloud className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Tersambung ke Firebase sebagai {userEmail}
                  {isAdmin ? ' (akses semua responden)' : ''}
                </span>
              </span>
            ) : (
              <>
                <span className="text-[#475569]">
                  Masuk dengan Google agar umpan balik tersimpan ke database uji coba.
                </span>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  disabled={isSigningIn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-[#101828] hover:text-[#0E3A7E] text-xs font-medium transition-colors whitespace-nowrap min-h-[36px]"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isSigningIn ? 'Menghubungkan...' : 'Masuk dengan Google'}</span>
                </button>
              </>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="visitor-type"
                  className="block text-sm font-medium text-[#101828] mb-1.5"
                >
                  Profil pengunjung
                </label>
                <select
                  id="visitor-type"
                  value={visitorType}
                  onChange={(e) => setVisitorType(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#101828] focus:border-[#0E3A7E]"
                >
                  {VISITOR_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="duration-min"
                  className="block text-sm font-medium text-[#101828] mb-1.5"
                >
                  Durasi perjalanan (menit)
                </label>
                <input
                  id="duration-min"
                  type="number"
                  min={1}
                  max={300}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full h-11 px-3 rounded-xl border border-[#CBD5E1] bg-white text-sm tabular-nums text-[#101828] focus:border-[#0E3A7E]"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#101828] mb-2">
                Nilai pengalaman tur (1 kurang sampai 5 sangat menarik)
              </span>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setSatisfaction(score)}
                    className={`h-11 rounded-xl text-sm tabular-nums font-semibold border transition-colors ${
                      satisfaction === score
                        ? 'bg-[#0E3A7E] text-white border-[#0E3A7E]'
                        : 'bg-white text-[#101828] border-[#CBD5E1] hover:border-[#0E3A7E]'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-[#101828] mb-2">
                Berapa harga tiket yang bersedia Anda bayar untuk rute lengkap ini?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PRICE_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setWillingnessToPay(option)}
                    className={`text-left px-3.5 py-2.5 rounded-xl text-sm border transition-colors min-h-[44px] ${
                      willingnessToPay === option
                        ? 'bg-[#0E3A7E]/8 border-[#0E3A7E] text-[#0E3A7E] font-medium'
                        : 'bg-white border-[#E2E8F0] text-[#101828] hover:border-[#94A3B8]'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="confusing-notes"
                  className="block text-sm font-medium text-[#101828]"
                >
                  Bagian yang membingungkan atau saran perbaikan
                </label>
                <span className="text-xs tabular-nums text-[#64748B]">
                  {confusingPart.length}/{CONFUSING_PART_MAX_LENGTH}
                </span>
              </div>
              <textarea
                id="confusing-notes"
                rows={3}
                maxLength={CONFUSING_PART_MAX_LENGTH}
                value={confusingPart}
                onChange={(e) => setConfusingPart(e.target.value)}
                placeholder="Contoh: Arah menuju Pasar Kanoman jelas, tapi audio di dekat jalan raya perlu suara lebih lantang."
                className="w-full p-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#101828] focus:border-[#0E3A7E]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] disabled:opacity-60 text-white text-sm font-medium transition-colors min-h-[44px] whitespace-nowrap"
              >
                {isSubmitting ? 'Menyimpan umpan balik...' : 'Simpan umpan balik'}
              </button>
              {justSubmitted && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#15803D]">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  {isSignedIn ? 'Umpan balik tersimpan di Firestore.' : 'Umpan balik tersimpan.'}
                </span>
              )}
            </div>
          </form>
        </div>

        {/* Recorded Trial Summary */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F1F5F9] p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[#101828]">
              Rekap hasil uji coba ({feedbackEntries.length} responden)
            </h3>
            <p className="text-sm text-[#475569] mt-1.5 leading-relaxed">
              {isSignedIn
                ? isAdmin
                  ? 'Menampilkan seluruh catatan penguji dari Cloud Firestore.'
                  : 'Menampilkan catatan uji coba dari akun Anda di Cloud Firestore.'
                : 'Target MVP: minimal 70% menuntaskan 5 titik, 50% bersedia bayar Rp15.000 sampai Rp25.000, dan skor kepuasan minimal 4.'}
            </p>

            {feedbackEntries.length === 0 ? (
              <div className="mt-6 p-5 rounded-xl bg-white text-sm text-[#475569]">
                Belum ada umpan balik tercatat. Selesaikan rute lalu isi formulir di samping untuk
                merekam hasil uji coba pertama.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <dl className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] text-sm">
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[#475569]">Menuntaskan 5 titik</dt>
                    <dd className="tabular-nums font-semibold text-[#101828]">
                      {feedbackEntries.filter((f) => f.stopsCompleted === stops.length).length} dari{' '}
                      {feedbackEntries.length}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[#475569]">Bersedia bayar ≥ Rp15.000</dt>
                    <dd className="tabular-nums font-semibold text-[#101828]">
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
                      dari {feedbackEntries.length}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-[#475569]">Rata-rata kepuasan</dt>
                    <dd className="tabular-nums font-semibold text-[#101828]">
                      {(
                        feedbackEntries.reduce((acc, item) => acc + item.satisfaction, 0) /
                        feedbackEntries.length
                      ).toFixed(1)}{' '}
                      / 5.0
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                  {feedbackEntries.map((item) => (
                    <div key={item.id} className="p-3.5 rounded-xl bg-white text-xs space-y-1">
                      <div className="flex items-center justify-between text-[#475569]">
                        <span className="font-semibold text-[#101828]">{item.visitorType}</span>
                        <span className="tabular-nums">
                          Skor {item.satisfaction}/5, {item.durationMinutes} mnt
                        </span>
                      </div>
                      <p className="text-[#0E3A7E] font-medium">{item.willingnessToPay}</p>
                      <p className="text-[#475569]">{item.confusingPart}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {feedbackEntries.length > 0 && (
            <button
              type="button"
              onClick={() => void handleCopyValidationSummary()}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-[#CBD5E1] hover:border-[#0E3A7E] text-[#101828] hover:text-[#0E3A7E] text-sm font-medium transition-colors min-h-[44px]"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Ringkasan tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Salin ringkasan data uji coba</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
