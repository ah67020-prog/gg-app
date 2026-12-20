import { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone } from 'lucide-react';
import type { Lang } from '../data/catalog.ts';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PWAInstallButtonProps {
  lang: Lang;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const isUr = lang === 'ur';
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={isUr ? 'ایپ انسٹال کریں' : 'Install A-H Grass & Silage App'}
        className="flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 sm:px-3 rounded-xl bg-[#0e521b] hover:bg-[#147425] text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147425]"
      >
        <Download className="w-3.5 h-3.5 text-[#ffe05a] shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{isUr ? 'ایپ انسٹال' : 'Install App'}</span>
        <span className="sm:hidden">{isUr ? 'ایپ' : 'App'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white border border-[#cde4c0] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="A-H Grass & Silage"
                  className="w-12 h-12 rounded-2xl border border-[#d5ecc9] shrink-0"
                />
                <div>
                  <h2 id="pwa-install-title" className="text-base font-extrabold text-[#0b3a15]">
                    {isUr ? 'ایپ انسٹال کریں' : 'Install A-H Grass App'}
                  </h2>
                  <p className="text-xs text-[#4b6a51]">ahgrassandsilage.com</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={isUr ? 'بند کریں' : 'Close'}
                className="w-8 h-8 rounded-lg bg-[#ebf7e4] text-[#0b3a15] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-3 text-sm text-[#35573c] leading-relaxed">
                <p className="flex items-start gap-2.5">
                  <Share className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    {isUr
                      ? '1. سفاری کے نیچے Share بٹن پر ٹیپ کریں۔'
                      : '1. Tap the Share button in Safari toolbar.'}
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <PlusSquare className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    {isUr
                      ? '2. نیچے جا کر Add to Home Screen پر ٹیپ کریں۔'
                      : '2. Scroll down and tap Add to Home Screen.'}
                  </span>
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-[#35573c] leading-relaxed">
                <p className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#147425] shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    {isUr
                      ? 'اپنے براؤزر کے مینو (⋮) میں جا کر "Install app" یا "Add to Home screen" منتخب کریں۔ یہ آپ کے فون پر بالکل موبائل ایپ کی طرح کھلے گی۔'
                      : 'Open your browser menu (⋮) and tap "Install app" or "Add to Home screen" to launch A-H Grass & Silage right from your home screen.'}
                  </span>
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="btn-3d-green w-full min-h-[44px] rounded-xl text-white text-sm font-bold cursor-pointer"
            >
              {isUr ? 'ٹھیک ہے' : 'Got It'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
