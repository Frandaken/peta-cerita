import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Terjadi kesalahan saat memproses data.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      const isQuotaError = this.state.message.toLowerCase().includes('quota exceeded');
      return (
        <div className="min-h-screen bg-white text-[#101828] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-2xl bg-[#F1F5F9] p-8 space-y-4">
            <h1 className="text-2xl font-semibold text-[#101828]">
              {isQuotaError
                ? 'Batas harian database tercapai'
                : 'Gagal memuat data perjalanan'}
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              {isQuotaError
                ? 'Kuota harian gratis Firestore telah tercapai dan akan kembali normal besok. Progres lokal Anda tetap aman di perangkat ini.'
                : 'Progres lokal Anda tetap aman di perangkat ini. Muat ulang halaman untuk melanjutkan tur Peta Cerita.'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0E3A7E] hover:bg-[#0A2C61] text-white text-sm font-medium transition-colors min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Muat ulang halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
