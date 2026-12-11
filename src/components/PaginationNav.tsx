import Link from 'next/link';
import type { Locale } from '@/lib/i18n';

type PaginationNavProps = {
  currentPage: number;
  totalPages: number;
  basePath?: string;
  queryParams?: Record<string, string | undefined>;
  locale?: Locale;
};

function buildPageHref(
  basePath: string,
  page: number,
  queryParams: Record<string, string | undefined> = {}
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(queryParams)) {
    if (v) params.set(k, v);
  }
  if (page > 1) {
    params.set('page', String(page));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function PaginationNav({
  currentPage,
  totalPages,
  basePath = '/products',
  queryParams = {},
  locale = 'ar',
}: PaginationNavProps) {
  if (totalPages <= 1) return null;

  const isEn = locale === 'en';
  const prevLabel = isEn ? 'Previous' : 'الصفحة السابقة';
  const nextLabel = isEn ? 'Next' : 'الصفحة التالية';

  const pages: number[] = [];
  const start = Math.max(1, currentPage - 2);
  const end = Math.min(totalPages, currentPage + 2);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  return (
    <nav
      className="pagination"
      aria-label={isEn ? 'Pagination' : 'تصفح صفحات المنتجات'}
    >
      <div>
        {currentPage > 1 ? (
          <Link
            href={buildPageHref(basePath, currentPage - 1, queryParams)}
            className="btn"
          >
            {prevLabel}
          </Link>
        ) : (
          <span className="btn" aria-disabled="true">
            {prevLabel}
          </span>
        )}
      </div>

      <div className="pagination__pages">
        {start > 1 ? (
          <>
            <Link
              href={buildPageHref(basePath, 1, queryParams)}
              className="pagination__link"
            >
              1
            </Link>
            {start > 2 ? <span className="pagination__link">…</span> : null}
          </>
        ) : null}

        {pages.map((page) => (
          <Link
            key={page}
            href={buildPageHref(basePath, page, queryParams)}
            aria-current={page === currentPage ? 'page' : undefined}
            className={`pagination__link${
              page === currentPage ? ' pagination__link--active' : ''
            }`}
          >
            {page}
          </Link>
        ))}

        {end < totalPages ? (
          <>
            {end < totalPages - 1 ? <span className="pagination__link">…</span> : null}
            <Link
              href={buildPageHref(basePath, totalPages, queryParams)}
              className="pagination__link"
            >
              {totalPages}
            </Link>
          </>
        ) : null}
      </div>

      <div>
        {currentPage < totalPages ? (
          <Link
            href={buildPageHref(basePath, currentPage + 1, queryParams)}
            className="btn"
          >
            {nextLabel}
          </Link>
        ) : (
          <span className="btn" aria-disabled="true">
            {nextLabel}
          </span>
        )}
      </div>
    </nav>
  );
}
