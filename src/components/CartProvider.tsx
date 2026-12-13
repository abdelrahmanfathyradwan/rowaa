'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { StorefrontCart } from '@/types/wuilt';

type CartApiResponse = {
  ok: boolean;
  cart?: StorefrontCart;
  error?: string;
  code?: string;
};

type CartContextValue = {
  cart: StorefrontCart | null;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  isReservedError: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  refreshCart: () => Promise<void>;
  addItem: (variantId: string, quantity: number) => Promise<boolean>;
  buyNow: (variantId: string, quantity: number) => Promise<string | null>;
  updateQuantity: (variantId: string, quantity: number) => Promise<boolean>;
  removeItem: (variantId: string) => Promise<boolean>;
  resetCart: () => Promise<boolean>;
};

const CartContext = createContext<CartContextValue | null>(null);

function getDefaultCartError(kind: 'load' | 'update'): string {
  const isEn =
    typeof document !== 'undefined' && document.documentElement.lang === 'en';
  if (kind === 'load') {
    return isEn ? 'Could not load your shopping bag.' : 'تعذر تحميل سلة التسوق.';
  }
  return isEn ? 'Could not update your shopping bag.' : 'تعذر تحديث سلة التسوق.';
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<StorefrontCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReservedError, setIsReservedError] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const refreshCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsReservedError(false);
    try {
      const res = await fetch('/api/cart', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
      });
      const data = (await res.json()) as CartApiResponse;
      if (!res.ok || !data.ok || !data.cart) {
        throw new Error(data.error || getDefaultCartError('load'));
      }
      setCart(data.cart);
    } catch (err) {
      setError(err instanceof Error ? err.message : getDefaultCartError('load'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/cart', {
      method: 'GET',
      cache: 'no-store',
      credentials: 'same-origin',
    })
      .then(async (res) => {
        const data = (await res.json()) as CartApiResponse;
        if (!res.ok || !data.ok || !data.cart) {
          throw new Error(data.error || getDefaultCartError('load'));
        }
        if (active) setCart(data.cart);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : getDefaultCartError('load'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const mutateCart = useCallback(
    async (method: 'POST' | 'PATCH' | 'DELETE', payload: Record<string, unknown>) => {
      setIsMutating(true);
      setError(null);
      setIsReservedError(false);
      try {
        const res = await fetch('/api/cart', {
          method,
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(payload),
        });
        const data = (await res.json()) as CartApiResponse;
        if (!res.ok || !data.ok || !data.cart) {
          if (data.code === 'CART_IS_RESERVED' || res.status === 409) {
            setIsReservedError(true);
          }
          throw new Error(data.error || getDefaultCartError('update'));
        }
        setCart(data.cart);
        return data.cart;
      } catch (err) {
        setError(err instanceof Error ? err.message : getDefaultCartError('update'));
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    []
  );

  const addItem = useCallback(
    async (variantId: string, quantity: number) =>
      Boolean(await mutateCart('POST', { variantId, quantity })),
    [mutateCart]
  );

  const buyNow = useCallback(
    async (variantId: string, quantity: number) => {
      const updated = await mutateCart('POST', {
        variantId,
        quantity,
        replace: true,
      });
      return updated?.checkoutUrl ?? null;
    },
    [mutateCart]
  );

  const updateQuantity = useCallback(
    async (variantId: string, quantity: number) =>
      Boolean(await mutateCart('PATCH', { variantId, quantity })),
    [mutateCart]
  );

  const removeItem = useCallback(
    async (variantId: string) =>
      Boolean(await mutateCart('DELETE', { variantId })),
    [mutateCart]
  );

  const resetCart = useCallback(
    async () => Boolean(await mutateCart('DELETE', { reset: true })),
    [mutateCart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        isLoading,
        isMutating,
        error,
        isReservedError,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        refreshCart,
        addItem,
        buyNow,
        updateQuantity,
        removeItem,
        resetCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
