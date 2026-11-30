'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { AppleIcon, PlayStoreIcon } from '@/components/ui/icons';
import { SITE_CONFIG } from '@/data/site';

type PlatformTab = 'ios' | 'android';

interface DownloadModalContextValue {
  openDownloadModal: (platform?: PlatformTab) => void;
  closeDownloadModal: () => void;
}

const DownloadModalContext = createContext<DownloadModalContextValue | null>(null);

export function useDownloadModal() {
  const ctx = useContext(DownloadModalContext);
  if (!ctx) {
    throw new Error('useDownloadModal must be used within DownloadModalProvider');
  }
  return ctx;
}

export function DownloadModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<PlatformTab>('ios');
  const [copiedPlatform, setCopiedPlatform] = useState<PlatformTab | null>(null);

  const openDownloadModal = useCallback((initialPlatform: PlatformTab = 'ios') => {
    setPlatform(initialPlatform);
    setCopiedPlatform(null);
    setOpen(true);
  }, []);

  const closeDownloadModal = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleCopyInstallLink = async (target: PlatformTab) => {
    const url = `${SITE_CONFIG.url}/?platform=${target}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPlatform(target);
      window.setTimeout(() => setCopiedPlatform(null), 2500);
    } catch {
      setCopiedPlatform(target);
    }
  };

  return (
    <DownloadModalContext.Provider value={{ openDownloadModal, closeDownloadModal }}>
      {children}

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDownloadModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="download-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-white/12 bg-surface p-6 shadow-2xl md:rounded-[36px] md:p-9"
            >
              <button
                type="button"
                onClick={closeDownloadModal}
                aria-label="Close download dialog"
                className="absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-brand cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <p className="text-xs font-bold uppercase tracking-[0.12em] text-ink-subtle">
                iOS & Android
              </p>

              <h3
                id="download-modal-title"
                className="mt-2 text-2xl font-bold tracking-tight text-white md:text-3xl"
              >
                Download FinanceFlow
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted md:text-base">
                Trade 350+ cryptocurrencies, track live alerts, and earn daily staking
                rewards with biometric MPC security.
              </p>

              {/* Platform toggle */}
              <div className="mt-6 grid grid-cols-2 gap-2 rounded-full bg-canvas/70 p-1.5">
                <button
                  type="button"
                  onClick={() => setPlatform('ios')}
                  className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    platform === 'ios'
                      ? 'bg-brand text-white shadow-md'
                      : 'text-ink-muted hover:text-white'
                  }`}
                >
                  <AppleIcon className="h-4 w-4" />
                  iOS App
                </button>
                <button
                  type="button"
                  onClick={() => setPlatform('android')}
                  className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    platform === 'android'
                      ? 'bg-brand text-white shadow-md'
                      : 'text-ink-muted hover:text-white'
                  }`}
                >
                  <PlayStoreIcon className="h-4 w-4" />
                  Android
                </button>
              </div>

              {/* Stylized QR Card */}
              <div className="mt-6 flex flex-col items-center gap-5 rounded-3xl border border-white/10 bg-canvas/55 p-6 sm:flex-row">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-white p-2.5 text-canvas shadow-lg">
                  <svg
                    viewBox="0 0 100 100"
                    className="h-full w-full"
                    aria-label={`QR code for FinanceFlow ${platform === 'ios' ? 'iOS' : 'Android'} app`}
                  >
                    <rect width="100" height="100" fill="#ffffff" />
                    {/* Corner finders */}
                    <rect x="6" y="6" width="24" height="24" rx="4" fill="#010725" />
                    <rect x="11" y="11" width="14" height="14" rx="2" fill="#ffffff" />
                    <rect x="15" y="15" width="6" height="6" rx="1" fill="#0328ee" />

                    <rect x="70" y="6" width="24" height="24" rx="4" fill="#010725" />
                    <rect x="75" y="11" width="14" height="14" rx="2" fill="#ffffff" />
                    <rect x="79" y="15" width="6" height="6" rx="1" fill="#0328ee" />

                    <rect x="6" y="70" width="24" height="24" rx="4" fill="#010725" />
                    <rect x="11" y="75" width="14" height="14" rx="2" fill="#ffffff" />
                    <rect x="15" y="79" width="6" height="6" rx="1" fill="#0328ee" />

                    {/* Matrix blocks */}
                    <g fill="#010725">
                      <rect x="38" y="8" width="6" height="6" />
                      <rect x="48" y="8" width="10" height="6" />
                      <rect x="38" y="18" width="12" height="6" />
                      <rect x="56" y="18" width="6" height="6" />
                      <rect x="8" y="38" width="8" height="6" />
                      <rect x="20" y="38" width="6" height="12" />
                      <rect x="34" y="36" width="10" height="10" fill="#0328ee" />
                      <rect x="48" y="36" width="8" height="6" />
                      <rect x="62" y="38" width="12" height="6" />
                      <rect x="80" y="38" width="12" height="6" />
                      <rect x="8" y="52" width="6" height="10" />
                      <rect x="34" y="52" width="14" height="6" />
                      <rect x="54" y="50" width="8" height="12" />
                      <rect x="68" y="52" width="10" height="6" />
                      <rect x="84" y="50" width="8" height="14" />
                      <rect x="38" y="66" width="8" height="8" />
                      <rect x="52" y="68" width="10" height="6" />
                      <rect x="68" y="66" width="6" height="14" />
                      <rect x="80" y="70" width="12" height="6" />
                      <rect x="38" y="82" width="14" height="8" />
                      <rect x="58" y="82" width="6" height="10" />
                      <rect x="74" y="84" width="18" height="8" />
                    </g>
                  </svg>
                </div>

                <div className="text-center sm:text-left">
                  <p className="text-base font-bold text-white">
                    {platform === 'ios'
                      ? 'Scan to install on iPhone & iPad'
                      : 'Scan to install on Android'}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {platform === 'ios'
                      ? 'v3.2 • Requires iOS 17+ • Face ID passkey sign-in'
                      : 'v3.2 • Requires Android 12+ • Biometric passkeys'}
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-300 sm:justify-start">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>SOC 2 Type II • 256-bit MPC custody</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => handleCopyInstallLink(platform)}
                  className="flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-5 text-xs font-bold uppercase tracking-widest text-white transition-all hover:bg-white hover:text-brand cursor-pointer"
                >
                  {copiedPlatform === platform ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Install Link Copied
                    </>
                  ) : platform === 'ios' ? (
                    <>
                      <AppleIcon className="h-4 w-4" />
                      Copy iOS Link
                    </>
                  ) : (
                    <>
                      <PlayStoreIcon className="h-4 w-4" />
                      Copy Android Link
                    </>
                  )}
                </button>
                <Link
                  href="/portfolio"
                  onClick={closeDownloadModal}
                  className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/8 px-5 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:border-white/30 hover:bg-white/14"
                >
                  Web Sandbox
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </DownloadModalContext.Provider>
  );
}
