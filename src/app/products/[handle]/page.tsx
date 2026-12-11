import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { fetchWuiltProductByHandle } from '@/lib/wuilt-products';
import { getDictionary } from '@/lib/i18n';
import { getServerLocale } from '@/lib/locale-server';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductPurchasePanel } from '@/components/ProductPurchasePanel';

export const dynamic = 'force-dynamic';

const getCachedProduct = cache(async (handle: string) => {
  return fetchWuiltProductByHandle(handle);
});

type ProductPageProps = {
  params: Promise<{ handle: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = await getCachedProduct(handle);

  if (!product) {
    return {
      title: 'المنتج غير موجود',
      robots: { index: false, follow: false },
    };
  }

  const title = product.seo?.title?.trim() || product.title;
  const description =
    product.seo?.description?.trim() ||
    product.shortDescription ||
    `تسوق ${product.title} من متجر رُواء.`;
  const canonicalPath = `/products/${encodeURIComponent(product.handle)}`;
  const primaryImage = product.images[0]?.src;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonicalPath,
      ...(primaryImage ? { images: [{ url: primaryImage, alt: product.title }] } : {}),
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const [{ handle }, locale] = await Promise.all([params, getServerLocale()]);
  const product = await getCachedProduct(handle);

  if (!product) {
    notFound();
  }

  const dict = getDictionary(locale);
  const isEn = locale === 'en';

  const hasReliableStructuredData = Boolean(
    product.title && product.price && typeof product.price.amount === 'number'
  );

  const jsonLd = hasReliableStructuredData
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        ...(product.shortDescription ? { description: product.shortDescription } : {}),
        ...(product.images.length > 0
          ? { image: product.images.map((img) => img.src) }
          : {}),
        offers: {
          '@type': 'Offer',
          price: product.price!.amount,
          priceCurrency: product.price!.currencyCode || 'EGP',
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      }
    : null;

  return (
    <main className="container product-detail-page">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
      ) : null}

      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">{dict.nav.home}</Link>
        <span aria-hidden="true">/</span>
        <Link href="/products">{dict.nav.shop}</Link>
        <span aria-hidden="true">/</span>
        <span>{product.title}</span>
      </nav>

      <section className="product-detail">
        <ProductGallery title={product.title} images={product.images} />

        <div className="product-info">
          <h1 className="product-info__title">{product.title}</h1>

          {product.shortDescription ? (
            <p className="product-info__short">{product.shortDescription}</p>
          ) : null}

          <ProductPurchasePanel
            title={product.title}
            variants={product.variants}
            options={product.options}
            locale={locale}
          />

          {product.descriptionHtml ? (
            <section
              className="product-description"
              aria-label={isEn ? 'Product description' : 'وصف المنتج'}
            >
              <h2 className="product-description__heading">
                {isEn ? 'Product Details' : 'تفاصيل المنتج'}
              </h2>
              <div
                className="product-description__content"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            </section>
          ) : null}
        </div>
      </section>
    </main>
  );
}
