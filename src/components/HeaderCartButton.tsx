'use client';

import { useCart } from '@/components/CartProvider';

export function HeaderCartButton({ label = 'السلة' }: { label?: string }) {
  const { cart, openDrawer } = useCart();
  const count = cart?.totalQuantity ?? 0;

  return (
    <button
      type="button"
      className="header-cart-btn"
      onClick={openDrawer}
      aria-label={`${label} (${count})`}
    >
      <span>{label}</span>
      <span className="header-cart-btn__badge" aria-live="polite">
        {count}
      </span>
    </button>
  );
}
