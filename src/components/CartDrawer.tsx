'use client';

import { useEffect } from 'react';
import { useCart } from '@/components/CartProvider';
import { CartView } from '@/components/CartView';
import type { Locale } from '@/lib/i18n';

export function CartDrawer({ locale = 'ar' }: { locale?: Locale }) {
  const { cart, isDrawerOpen, closeDrawer } = useCart();
  const isEn = locale === 'en';

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={closeDrawer}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={isEn ? 'Shopping Bag' : 'سلة التسوق'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer__header">
          <h2 className="drawer__title">
            {isEn ? 'Shopping Bag' : 'سلة التسوق'}
            {cart && cart.totalQuantity > 0 ? ` (${cart.totalQuantity})` : ''}
          </h2>
          <button
            type="button"
            className="drawer__close"
            onClick={closeDrawer}
            aria-label={isEn ? 'Close' : 'إغلاق السلة'}
          >
            ✕
          </button>
        </div>

        <div className="drawer__body">
          <CartView mode="drawer" locale={locale} onContinueShopping={closeDrawer} />
        </div>
      </aside>
    </div>
  );
}
