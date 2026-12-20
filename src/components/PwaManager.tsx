'use client';

import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaManager({ locale = 'ar' }: { locale?: Locale }) {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [scrolledEnough, setScrolledEnough] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const isEn = locale === 'en';

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration failures in unsupported contexts
      });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };

    const onScroll = () => {
      if (window.scrollY > 280) {
        setScrolledEnough(true);
      }
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  if (!installEvent || !scrolledEnough || dismissed) return null;

  async function handleInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallEvent(null);
    }
  }

  return (
    <div
      className="pwa-banner"
      role="region"
      aria-label={isEn ? 'Install App' : 'تثبيت التطبيق'}
    >
      <span className="pwa-banner__text">
        {isEn ? 'Install ROWAA app' : 'تثبيت تطبيق رُواء'}
      </span>
      <div className="pwa-banner__actions">
        <button
          type="button"
          className="btn btn--primary pwa-banner__btn"
          onClick={() => void handleInstall()}
        >
          {isEn ? 'Install' : 'تثبيت'}
        </button>
        <button
          type="button"
          className="pwa-banner__close"
          onClick={() => setDismissed(true)}
          aria-label={isEn ? 'Dismiss' : 'إغلاق'}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
