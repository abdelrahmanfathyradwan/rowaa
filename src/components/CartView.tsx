'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/components/CartProvider';
import { formatMoney } from '@/lib/format';
import type { Locale } from '@/lib/i18n';

type CartViewProps = {
  mode: 'drawer' | 'page';
  locale?: Locale;
  onContinueShopping?: () => void;
};

export function CartView({ mode, locale = 'ar', onContinueShopping }: CartViewProps) {
  const isEn = locale === 'en';
  const {
    cart,
    isLoading,
    isMutating,
    error,
    isReservedError,
    refreshCart,
    updateQuantity,
    removeItem,
    resetCart,
    closeDrawer,
  } = useCart();

  if (isLoading && !cart) {
    return (
      <div className="cart-state" aria-busy="true">
        <div className="skeleton-box" style={{ width: '100%', height: 78 }} />
        <div className="skeleton-box" style={{ width: '100%', height: 78 }} />
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="cart-state" role="alert">
        <p className="cart-state__text">{error}</p>
        <button type="button" className="btn btn--primary" onClick={refreshCart}>
          {isEn ? 'Try again' : 'إعادة المحاولة'}
        </button>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-state">
        <p className="cart-state__title">
          {isEn ? 'Your bag is empty' : 'سلة التسوق فارغة'}
        </p>
        <p className="cart-state__text">
          {isEn
            ? 'Explore our catalog to add your favorite fragrance.'
            : 'اختر عطرك المفضل من الكتالوج لإضافته إلى السلة.'}
        </p>
        <Link
          href="/products"
          className="btn btn--primary"
          onClick={mode === 'drawer' ? closeDrawer : undefined}
        >
          {isEn ? 'Browse Catalog' : 'تصفح المنتجات'}
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-content">
      {error ? (
        <div className="cart-alert cart-alert--error" role="alert">
          <p style={{ margin: 0 }}>{error}</p>
          {isReservedError ? (
            <button
              type="button"
              className="btn"
              style={{ marginTop: 10 }}
              disabled={isMutating}
              onClick={() => void resetCart()}
            >
              {isEn ? 'Start a New Bag' : 'بدء سلة جديدة'}
            </button>
          ) : null}
        </div>
      ) : null}

      {cart.warnings.length > 0 ? (
        <div className="cart-alert" role="status">
          {cart.warnings.map((w, idx) => (
            <p key={idx} style={{ margin: 0 }}>
              {w}
            </p>
          ))}
        </div>
      ) : null}

      <ul className="cart-items">
        {cart.items.map((item) => {
          const itemHref = item.handle
            ? `/products/${encodeURIComponent(item.handle)}`
            : '/products';
          const atMax =
            item.maxQuantity !== null && item.quantity >= item.maxQuantity;

          return (
            <li key={item.id} className="cart-item">
              <Link
                href={itemHref}
                className="cart-item__media"
                onClick={mode === 'drawer' ? closeDrawer : undefined}
              >
                {item.image ? (
                  <Image
                    src={item.image.src}
                    alt={item.image.altText || item.title}
                    fill
                    sizes="80px"
                    className="cart-item__img"
                  />
                ) : (
                  <span className="cart-item__placeholder" dir="ltr">
                    ROWAA
                  </span>
                )}
              </Link>

              <div className="cart-item__body">
                <div className="cart-item__top">
                  <div>
                    <Link
                      href={itemHref}
                      className="cart-item__title"
                      onClick={mode === 'drawer' ? closeDrawer : undefined}
                    >
                      {item.title}
                    </Link>
                    {item.variantLabel ? (
                      <p className="cart-item__variant">{item.variantLabel}</p>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    className="cart-item__remove"
                    disabled={isMutating}
                    onClick={() => void removeItem(item.variantId)}
                    aria-label={`${isEn ? 'Remove' : 'حذف'} ${item.title}`}
                  >
                    {isEn ? 'Remove' : 'حذف'}
                  </button>
                </div>

                <div className="cart-item__bottom">
                  <div className="qty-stepper" aria-label="تعديل الكمية">
                    <button
                      type="button"
                      className="qty-stepper__btn"
                      disabled={isMutating}
                      onClick={() =>
                        void updateQuantity(item.variantId, item.quantity - 1)
                      }
                      aria-label="تقليل الكمية"
                    >
                      −
                    </button>
                    <span className="qty-stepper__value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-stepper__btn"
                      disabled={isMutating || atMax}
                      onClick={() =>
                        void updateQuantity(item.variantId, item.quantity + 1)
                      }
                      aria-label="زيادة الكمية"
                    >
                      +
                    </button>
                  </div>

                  <div className="cart-item__prices">
                    <span className="cart-item__total">
                      {formatMoney(item.totalPrice, locale)}
                    </span>
                    {item.quantity > 1 ? (
                      <span className="cart-item__unit">
                        ({formatMoney(item.unitPrice, locale)}{' '}
                        {isEn ? 'each' : 'للوحدة'})
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="cart-summary">
        <div className="cart-summary__row">
          <span>{isEn ? 'Subtotal' : 'المجموع الفرعي'}</span>
          <span>{formatMoney(cart.receipt.subtotal, locale)}</span>
        </div>

        {cart.receipt.discount.amount > 0 ? (
          <div className="cart-summary__row cart-summary__row--discount">
            <span>{isEn ? 'Discount' : 'الخصم'}</span>
            <span>− {formatMoney(cart.receipt.discount, locale)}</span>
          </div>
        ) : null}

        <div className="cart-summary__row cart-summary__row--total">
          <span>{isEn ? 'Total' : 'الإجمالي'}</span>
          <span>{formatMoney(cart.receipt.total, locale)}</span>
        </div>

        <p className="cart-summary__note">
          {isEn
            ? 'Shipping and taxes are calculated securely at Wuilt checkout.'
            : 'يتم حساب الشحن والضرائب النهائية داخل صفحة الدفع الآمنة في Wuilt.'}
        </p>

        <div className="cart-summary__actions">
          {cart.checkoutUrl ? (
            <a
              href={cart.checkoutUrl}
              className="btn btn--primary cart-summary__checkout"
            >
              {isEn ? 'Proceed to Checkout' : 'إتمام الطلب'}
            </a>
          ) : null}

          {mode === 'drawer' ? (
            <div className="cart-summary__secondary">
              <Link
                href="/cart"
                className="btn"
                onClick={closeDrawer}
              >
                {isEn ? 'View Bag' : 'عرض صفحة السلة'}
              </Link>
              <button
                type="button"
                className="btn"
                onClick={onContinueShopping ?? closeDrawer}
              >
                {isEn ? 'Continue Shopping' : 'متابعة التسوق'}
              </button>
            </div>
          ) : (
            <Link href="/products" className="btn">
              {isEn ? 'Continue Shopping' : 'متابعة التسوق'}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
