'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Locale } from '@/lib/i18n';

type LanguageSwitcherProps = {
  locale: Locale;
  label: string;
  ariaLabel: string;
};

export function LanguageSwitcher({
  locale,
  label,
  ariaLabel,
}: LanguageSwitcherProps) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const targetLocale: Locale = locale === 'ar' ? 'en' : 'ar';

  async function handleSwitch() {
    setSwitching(true);
    try {
      await fetch('/api/locale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ locale: targetLocale }),
      });
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <button
      type="button"
      className="lang-btn"
      onClick={() => void handleSwitch()}
      disabled={switching}
      aria-label={ariaLabel}
    >
      {label}
    </button>
  );
}
