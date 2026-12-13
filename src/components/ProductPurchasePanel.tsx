'use client';

import { useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { formatMoney, getDiscountPercent } from '@/lib/format';
import type { Locale } from '@/lib/i18n';
import type { StorefrontVariant, WuiltProductOption } from '@/types/wuilt';

type ProductPurchasePanelProps = {
  title: string;
  variants: StorefrontVariant[];
  options: WuiltProductOption[];
  locale?: Locale;
};

export function ProductPurchasePanel({
  title,
  variants,
  options,
  locale = 'ar',
}: ProductPurchasePanelProps) {
  const { addItem, buyNow, isMutating, error, openDrawer } = useCart();
  const isEn = locale === 'en';

  const defaultIndex = Math.max(
    variants.findIndex((v) => v.inStock),
    0
  );
  const [selectedIndex, setSelectedIndex] = useState(defaultIndex);
  const [quantity, setQuantity] = useState(1);
  const [addedSuccess, setAddedSuccess] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  const selectedVariant = variants[selectedIndex] ?? variants[0] ?? null;
  const price = selectedVariant?.price ?? null;
  const compareAtPrice = selectedVariant?.compareAtPrice ?? null;
  const discountPercent = getDiscountPercent(price, compareAtPrice);
  const inStock = selectedVariant ? selectedVariant.inStock : false;
  const maxQuantity =
    selectedVariant?.trackQuantity && typeof selectedVariant.quantity === 'number'
      ? Math.max(selectedVariant.quantity, 1)
      : 99;
  const optionHeading =
    options[0]?.name?.trim() || (isEn ? 'Select option' : 'اختر الخيار');

  async function handleAddToCart() {
    if (!selectedVariant || !inStock || !price) return;
    setAddedSuccess(false);
    const ok = await addItem(selectedVariant.id, quantity);
    if (ok) {
      setAddedSuccess(true);
    }
  }

  async function handleBuyNow() {
    if (!selectedVariant || !inStock || !price) return;
    setBuyingNow(true);
    const checkoutUrl = await buyNow(selectedVariant.id, quantity);
    if (checkoutUrl) {
      window.location.href = checkoutUrl;
      return;
    }
    setBuyingNow(false);
  }

  return (
    <>
      <div className="product-info__price-row">
        <span className="product-info__price">{formatMoney(price, locale)}</span>
        {discountPercent && compareAtPrice ? (
          <span className="product-info__compare">
            {formatMoney(compareAtPrice, locale)}
          </span>
        ) : null}

        <span
          className={`stock-pill ${
            inStock ? 'stock-pill--in' : 'stock-pill--out'
          }`}
        >
          {inStock
            ? selectedVariant?.trackQuantity && selectedVariant.quantity !== null
              ? isEn
                ? `In stock (${selectedVariant.quantity})`
                : `متوفر (${selectedVariant.quantity})`
              : isEn
              ? 'In stock'
              : 'متوفر'
            : isEn
            ? 'Out of stock'
            : 'غير متوفر حالياً'}
        </span>
      </div>

      {variants.length > 1 ? (
        <div className="variant-section">
          <span className="variant-section__label">{optionHeading}:</span>
          <div className="variant-list" role="radiogroup" aria-label={optionHeading}>
            {variants.map((variant, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setSelectedIndex(idx);
                    setQuantity(1);
                    setAddedSuccess(false);
                  }}
                  className={`variant-chip${
                    isSelected ? ' variant-chip--selected' : ''
                  }${!variant.inStock ? ' variant-chip--out' : ''}`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="purchase-box">
        <div className="purchase-box__controls">
          <div
            className="qty-stepper"
            aria-label={isEn ? 'Select quantity' : 'تحديد الكمية'}
          >
            <button
              type="button"
              className="qty-stepper__btn"
              disabled={!inStock || quantity <= 1 || isMutating}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label={isEn ? 'Decrease quantity' : 'تقليل الكمية'}
            >
              −
            </button>
            <span className="qty-stepper__value">{quantity}</span>
            <button
              type="button"
              className="qty-stepper__btn"
              disabled={!inStock || quantity >= maxQuantity || isMutating}
              onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
              aria-label={isEn ? 'Increase quantity' : 'زيادة الكمية'}
            >
              +
            </button>
          </div>

          <div className="purchase-box__buttons">
            <button
              type="button"
              className="btn btn--primary purchase-box__submit"
              disabled={!inStock || !price || !selectedVariant || isMutating || buyingNow}
              onClick={() => void handleAddToCart()}
            >
              {isMutating && !buyingNow
                ? isEn
                  ? 'Adding...'
                  : 'جاري الإضافة...'
                : inStock
                ? isEn
                  ? 'Add to Bag'
                  : 'إضافة إلى السلة'
                : isEn
                ? 'Out of stock'
                : 'غير متوفر حالياً'}
            </button>

            {inStock && price && selectedVariant ? (
              <button
                type="button"
                className="btn purchase-box__buy-now"
                disabled={isMutating || buyingNow}
                onClick={() => void handleBuyNow()}
              >
                {buyingNow
                  ? isEn
                    ? 'Redirecting...'
                    : 'جاري التحويل...'
                  : isEn
                  ? 'Buy Now'
                  : 'اشتري الآن'}
              </button>
            ) : null}
          </div>
        </div>

        {error ? (
          <p className="cart-alert cart-alert--error" role="alert">
            {error}
          </p>
        ) : null}

        {addedSuccess ? (
          <div className="purchase-box__notice" role="status">
            <span>
              {isEn
                ? `Added "${title}" to your bag.`
                : `تمت إضافة «${title}»${
                    selectedVariant && selectedVariant.label !== 'العبوة القياسية'
                      ? ` (${selectedVariant.label})`
                      : ''
                  } إلى السلة.`}
            </span>
            <button
              type="button"
              className="purchase-box__view-cart"
              onClick={openDrawer}
            >
              {isEn ? 'View Bag' : 'عرض السلة'}
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
