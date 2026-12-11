import Link from 'next/link';
import { getDictionary, type Locale } from '@/lib/i18n';
import type { CatalogSortOption, WuiltCollection } from '@/types/wuilt';

type CatalogFilterBarProps = {
  locale: Locale;
  basePath: string;
  collections?: WuiltCollection[];
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  sort?: CatalogSortOption;
  hideCategorySelect?: boolean;
};

export function CatalogFilterBar({
  locale,
  basePath,
  collections = [],
  q = '',
  category = '',
  minPrice = '',
  maxPrice = '',
  inStock = false,
  sort = 'default',
  hideCategorySelect = false,
}: CatalogFilterBarProps) {
  const dict = getDictionary(locale);
  const activeCollections = collections.filter((c) => c.productsCount > 0);
  const hasActiveFilters = Boolean(
    q || category || minPrice || maxPrice || inStock || sort !== 'default'
  );

  return (
    <form method="GET" action={basePath} className="filter-bar">
      <div className="filter-bar__grid">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder={dict.catalog.searchPlaceholder}
          className="filter-bar__input"
          aria-label={dict.catalog.searchPlaceholder}
        />

        {!hideCategorySelect && activeCollections.length > 0 ? (
          <select
            name="category"
            defaultValue={category}
            className="filter-bar__select"
            aria-label={dict.nav.categories}
          >
            <option value="">{dict.catalog.allCategories}</option>
            {activeCollections.map((col) => (
              <option key={col.id} value={col.handle}>
                {col.title} ({col.productsCount})
              </option>
            ))}
          </select>
        ) : null}

        <input
          type="number"
          name="minPrice"
          min={0}
          defaultValue={minPrice}
          placeholder={dict.catalog.minPrice}
          className="filter-bar__input filter-bar__input--num"
          aria-label={dict.catalog.minPrice}
        />

        <input
          type="number"
          name="maxPrice"
          min={0}
          defaultValue={maxPrice}
          placeholder={dict.catalog.maxPrice}
          className="filter-bar__input filter-bar__input--num"
          aria-label={dict.catalog.maxPrice}
        />

        <select
          name="sort"
          defaultValue={sort}
          className="filter-bar__select"
          aria-label={dict.catalog.sortLabel}
        >
          <option value="default">{dict.catalog.sortDefault}</option>
          <option value="newest">{dict.catalog.sortNewest}</option>
          <option value="availability">{dict.catalog.sortAvailability}</option>
          <option value="price_asc">{dict.catalog.sortPriceAsc}</option>
          <option value="price_desc">{dict.catalog.sortPriceDesc}</option>
        </select>

        <label className="filter-bar__check">
          <input
            type="checkbox"
            name="inStock"
            value="1"
            defaultChecked={inStock}
          />
          <span>{dict.catalog.inStockOnly}</span>
        </label>

        <div className="filter-bar__actions">
          <button type="submit" className="btn btn--primary">
            {dict.catalog.applyFilters}
          </button>
          {hasActiveFilters ? (
            <Link href={basePath} className="btn">
              {dict.catalog.resetFilters}
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
