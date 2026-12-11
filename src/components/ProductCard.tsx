import Image from 'next/image';
import Link from 'next/link';
import { formatMoney, getDiscountPercent } from '@/lib/format';
import type { Locale } from '@/lib/i18n';
import type { StorefrontProduct } from '@/types/wuilt';

type ProductCardProps = {
  product: StorefrontProduct;
  locale?: Locale;
};

export function ProductCard({ product, locale = 'ar' }: ProductCardProps) {
  const primaryImage = product.images[0] ?? null;
  const discountPercent = getDiscountPercent(product.price, product.compareAtPrice);
  const href = `/products/${encodeURIComponent(product.handle)}`;
  const isEn = locale === 'en';

  return (
    <article className="product-card">
      <Link href={href} className="product-card__media" aria-label={product.title}>
        {primaryImage ? (
          <Image
            src={primaryImage.src}
            alt={primaryImage.altText || product.title}
            fill
            sizes="(max-width: 599px) 100vw, (max-width: 959px) 50vw, 25vw"
            className="product-card__img"
          />
        ) : (
          <div className="product-card__placeholder" dir="ltr">
            ROWAA
          </div>
        )}

        {!product.inStock ? (
          <span className="product-card__badge product-card__badge--out">
            {isEn ? 'Out of stock' : 'غير متوفر'}
          </span>
        ) : discountPercent ? (
          <span className="product-card__badge">
            {isEn ? `Save ${discountPercent}%` : `خصم ${discountPercent}%`}
          </span>
        ) : null}
      </Link>

      <div className="product-card__body">
        <h2 className="product-card__title">
          <Link href={href}>{product.title}</Link>
        </h2>

        {product.shortDescription ? (
          <p className="product-card__subtitle">{product.shortDescription}</p>
        ) : null}

        <div className="product-card__footer">
          <div className="price-group">
            <span className="price-current">{formatMoney(product.price, locale)}</span>
            {discountPercent && product.compareAtPrice ? (
              <span className="price-compare">
                {formatMoney(product.compareAtPrice, locale)}
              </span>
            ) : null}
          </div>

          <Link href={href} className="product-card__cta">
            {isEn ? 'Details →' : 'التفاصيل ←'}
          </Link>
        </div>
      </div>
    </article>
  );
}
