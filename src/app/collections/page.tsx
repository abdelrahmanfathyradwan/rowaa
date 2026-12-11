import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { getDictionary } from '@/lib/i18n';
import { getServerLocale } from '@/lib/locale-server';
import { fetchWuiltCollections } from '@/lib/wuilt-products';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isEn = locale === 'en';
  return {
    title: isEn ? 'Categories' : 'التصنيفات',
    description: isEn
      ? 'Browse ROWAA fragrance collections and categories.'
      : 'تصفح تصنيفات ومجموعات رُواء العطرية.',
    alternates: { canonical: '/collections' },
  };
}

export default async function CollectionsPage() {
  const [locale, collections] = await Promise.all([
    getServerLocale(),
    fetchWuiltCollections(),
  ]);
  const dict = getDictionary(locale);
  const visible = collections.filter((c) => c.productsCount > 0);

  return (
    <main className="container catalog-page">
      <section className="catalog-hero">
        <p className="catalog-hero__eyebrow" dir="ltr">
          {dict.home.categoriesEyebrow}
        </p>
        <h1 className="catalog-hero__title">{dict.home.categoriesTitle}</h1>
        <p className="catalog-hero__desc">{dict.catalog.desc}</p>
      </section>

      {visible.length === 0 ? (
        <section className="state-panel">
          <h2 className="state-panel__title">{dict.catalog.noResultsTitle}</h2>
          <Link href="/products" className="btn btn--primary">
            {dict.catalog.viewAllProducts}
          </Link>
        </section>
      ) : (
        <section className="category-grid" aria-label={dict.home.categoriesTitle}>
          {visible.map((col) => (
            <Link
              key={col.id}
              href={`/collections/${encodeURIComponent(col.handle)}`}
              className="category-card"
            >
              <div className="category-card__media">
                {col.image?.src ? (
                  <Image
                    src={col.image.src}
                    alt={col.image.altText || col.title}
                    fill
                    sizes="(max-width: 599px) 100vw, (max-width: 959px) 50vw, 33vw"
                    className="category-card__img"
                  />
                ) : (
                  <div className="product-card__placeholder" dir="ltr">
                    ROWAA
                  </div>
                )}
              </div>
              <div className="category-card__overlay">
                <h2 className="category-card__title">{col.title}</h2>
                <span className="category-card__count">
                  {col.productsCount} {dict.catalog.productsCountSuffix}
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}
