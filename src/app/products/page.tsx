import type { Metadata } from 'next';
import Link from 'next/link';
import { CatalogFilterBar } from '@/components/CatalogFilterBar';
import { PaginationNav } from '@/components/PaginationNav';
import { ProductCard } from '@/components/ProductCard';
import { getDictionary } from '@/lib/i18n';
import { getServerLocale } from '@/lib/locale-server';
import {
  fetchWuiltCollections,
  queryCatalogProducts,
} from '@/lib/wuilt-products';
import type { CatalogSortOption } from '@/types/wuilt';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 24;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isEn = locale === 'en';
  return {
    title: isEn ? 'Catalog' : 'الكتالوج',
    description: isEn
      ? 'Explore ROWAA curated fragrances and essentials synced directly from our store.'
      : 'استكشف تشكيلة منتجات رُواء المتوفرة — عطور مختارة بعناية وجودة عالية.',
    alternates: { canonical: '/products' },
    openGraph: {
      title: isEn ? 'ROWAA Catalog' : 'كتالوج رُواء | ROWAA',
      description: isEn
        ? 'Explore ROWAA curated fragrances.'
        : 'استكشف تشكيلة منتجات رُواء المتوفرة.',
    },
  };
}

type ProductsPageProps = {
  searchParams: Promise<{
    page?: string;
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    inStock?: string;
    sort?: string;
  }>;
};

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : fallback;
}

function parseOptionalNumber(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseSort(raw: string | undefined): CatalogSortOption {
  if (
    raw === 'newest' ||
    raw === 'price_asc' ||
    raw === 'price_desc' ||
    raw === 'availability'
  ) {
    return raw;
  }
  return 'default';
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [locale, sp, collections] = await Promise.all([
    getServerLocale(),
    searchParams,
    fetchWuiltCollections().catch(() => []),
  ]);

  const dict = getDictionary(locale);
  const currentPage = parsePositiveInt(sp.page, 1);
  const q = sp.q?.trim() || '';
  const category = sp.category?.trim() || '';
  const minPrice = parseOptionalNumber(sp.minPrice);
  const maxPrice = parseOptionalNumber(sp.maxPrice);
  const inStock = sp.inStock === '1';
  const sort = parseSort(sp.sort);

  const result = await queryCatalogProducts({
    q,
    category,
    minPrice,
    maxPrice,
    inStock,
    sort,
    page: currentPage,
    pageSize: PAGE_SIZE,
  });

  const startItem =
    result.products.length > 0 ? (currentPage - 1) * PAGE_SIZE + 1 : 0;
  const endItem = (currentPage - 1) * PAGE_SIZE + result.products.length;

  const preservedParams: Record<string, string | undefined> = {
    q: q || undefined,
    category: category || undefined,
    minPrice: sp.minPrice || undefined,
    maxPrice: sp.maxPrice || undefined,
    inStock: inStock ? '1' : undefined,
    sort: sort !== 'default' ? sort : undefined,
  };

  return (
    <main className="container catalog-page">
      <section className="catalog-hero">
        <p className="catalog-hero__eyebrow" dir="ltr">
          {dict.catalog.eyebrow}
        </p>
        <h1 className="catalog-hero__title">
          {locale === 'en' ? dict.catalog.title : `${dict.catalog.title} ${result.store.name}`}
        </h1>
        <p className="catalog-hero__desc">{dict.catalog.desc}</p>
      </section>

      <CatalogFilterBar
        locale={locale}
        basePath="/products"
        collections={collections}
        q={q}
        category={category}
        minPrice={sp.minPrice || ''}
        maxPrice={sp.maxPrice || ''}
        inStock={inStock}
        sort={sort}
      />

      <div className="catalog-meta">
        <span>
          {dict.catalog.totalAvailable} <strong>{result.totalCount}</strong>
        </span>
        {result.products.length > 0 ? (
          <span>
            {locale === 'en'
              ? `Showing ${startItem}–${endItem} (Page ${currentPage} of ${result.totalPages})`
              : `عرض ${startItem} – ${endItem} (صفحة ${currentPage} من ${result.totalPages})`}
          </span>
        ) : null}
      </div>

      {result.products.length === 0 ? (
        <section className="state-panel">
          <h2 className="state-panel__title">{dict.catalog.noResultsTitle}</h2>
          <p className="state-panel__desc">{dict.catalog.noResultsDesc}</p>
          <Link href="/products" className="btn btn--primary">
            {dict.catalog.viewAllProducts}
          </Link>
        </section>
      ) : (
        <>
          <section className="product-grid" aria-label={dict.catalog.title}>
            {result.products.map((product) => (
              <ProductCard key={product.id} product={product} locale={locale} />
            ))}
          </section>

          <PaginationNav
            currentPage={currentPage}
            totalPages={result.totalPages}
            basePath="/products"
            queryParams={preservedParams}
            locale={locale}
          />
        </>
      )}
    </main>
  );
}
