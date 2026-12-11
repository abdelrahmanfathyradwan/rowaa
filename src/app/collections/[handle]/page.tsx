import { cache } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CatalogFilterBar } from '@/components/CatalogFilterBar';
import { PaginationNav } from '@/components/PaginationNav';
import { ProductCard } from '@/components/ProductCard';
import { getDictionary } from '@/lib/i18n';
import { getServerLocale } from '@/lib/locale-server';
import {
  fetchWuiltCollectionByHandle,
  queryCatalogProducts,
} from '@/lib/wuilt-products';
import type { CatalogSortOption } from '@/types/wuilt';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 24;

const getCachedCollection = cache(async (handle: string) => {
  return fetchWuiltCollectionByHandle(handle);
});

type CollectionPageProps = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{
    page?: string;
    q?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    sort?: string;
  }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const [{ handle }, locale] = await Promise.all([params, getServerLocale()]);
  const collection = await getCachedCollection(handle);
  if (!collection) {
    return {
      title: locale === 'en' ? 'Category Not Found' : 'التصنيف غير موجود',
      robots: { index: false, follow: false },
    };
  }

  const canonical = `/collections/${encodeURIComponent(collection.handle)}`;
  return {
    title: collection.title,
    description:
      locale === 'en'
        ? `Browse ${collection.title} at ROWAA.`
        : `تصفح منتجات ${collection.title} في متجر رُواء.`,
    alternates: { canonical },
    openGraph: {
      title: collection.title,
      url: canonical,
      ...(collection.image?.src
        ? { images: [{ url: collection.image.src, alt: collection.title }] }
        : {}),
    },
  };
}

export default async function CollectionDetailPage({
  params,
  searchParams,
}: CollectionPageProps) {
  const [{ handle }, sp, locale] = await Promise.all([
    params,
    searchParams,
    getServerLocale(),
  ]);

  const collection = await getCachedCollection(handle);
  if (!collection) {
    notFound();
  }

  const dict = getDictionary(locale);
  const currentPage = Math.max(Number.parseInt(sp.page || '1', 10) || 1, 1);
  const q = sp.q?.trim() || '';
  const minPrice = sp.minPrice ? Number.parseFloat(sp.minPrice) : undefined;
  const maxPrice = sp.maxPrice ? Number.parseFloat(sp.maxPrice) : undefined;
  const inStock = sp.inStock === '1';
  const sort: CatalogSortOption =
    sp.sort === 'newest' ||
    sp.sort === 'price_asc' ||
    sp.sort === 'price_desc' ||
    sp.sort === 'availability'
      ? sp.sort
      : 'default';

  const result = await queryCatalogProducts({
    category: collection.handle,
    q,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    inStock,
    sort,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const basePath = `/collections/${encodeURIComponent(collection.handle)}`;
  const preservedParams: Record<string, string | undefined> = {
    q: q || undefined,
    minPrice: sp.minPrice || undefined,
    maxPrice: sp.maxPrice || undefined,
    inStock: inStock ? '1' : undefined,
    sort: sort !== 'default' ? sort : undefined,
  };

  return (
    <main className="container catalog-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">{dict.nav.home}</Link>
        <span aria-hidden="true">/</span>
        <Link href="/collections">{dict.nav.categories}</Link>
        <span aria-hidden="true">/</span>
        <span>{collection.title}</span>
      </nav>

      <section className="collection-banner">
        <div className="collection-banner__copy">
          <p className="catalog-hero__eyebrow" dir="ltr">
            {dict.home.categoriesEyebrow}
          </p>
          <h1 className="catalog-hero__title">{collection.title}</h1>
          {collection.description ? (
            <div
              className="product-description__content"
              dangerouslySetInnerHTML={{ __html: collection.description }}
            />
          ) : null}
        </div>
        {collection.image?.src ? (
          <div className="collection-banner__media">
            <Image
              src={collection.image.src}
              alt={collection.image.altText || collection.title}
              fill
              sizes="(max-width: 768px) 100vw, 280px"
              className="category-card__img"
            />
          </div>
        ) : null}
      </section>

      <CatalogFilterBar
        locale={locale}
        basePath={basePath}
        q={q}
        minPrice={sp.minPrice || ''}
        maxPrice={sp.maxPrice || ''}
        inStock={inStock}
        sort={sort}
        hideCategorySelect
      />

      <div className="catalog-meta">
        <span>
          {dict.catalog.totalAvailable} <strong>{result.totalCount}</strong>
        </span>
      </div>

      {result.products.length === 0 ? (
        <section className="state-panel">
          <h2 className="state-panel__title">{dict.catalog.noResultsTitle}</h2>
          <p className="state-panel__desc">{dict.catalog.noResultsDesc}</p>
          <Link href={basePath} className="btn btn--primary">
            {dict.catalog.resetFilters}
          </Link>
        </section>
      ) : (
        <>
          <section className="product-grid">
            {result.products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </section>

          <PaginationNav
            currentPage={currentPage}
            totalPages={result.totalPages}
            basePath={basePath}
            queryParams={preservedParams}
            locale={locale}
          />
        </>
      )}
    </main>
  );
}
