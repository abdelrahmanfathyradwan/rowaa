'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatMoney } from '@/lib/format';
import { getDictionary, type Locale } from '@/lib/i18n';
import type { WuiltMoney, WuiltProductImage } from '@/types/wuilt';

type SearchResultItem = {
  id: string;
  title: string;
  handle: string;
  price: WuiltMoney | null;
  inStock: boolean;
  image: WuiltProductImage | null;
};

export function HeaderSearch({ locale }: { locale: Locale }) {
  const router = useRouter();
  const dict = getDictionary(locale);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || !trimmed) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsSearching(true);
      setError(null);
      fetch(`/api/products/search?q=${encodeURIComponent(trimmed)}`, {
        signal: controller.signal,
        cache: 'no-store',
      })
        .then(async (res) => {
          const data = (await res.json()) as {
            ok: boolean;
            count?: number;
            products?: SearchResultItem[];
            error?: string;
          };
          if (!res.ok || !data.ok) {
            throw new Error(data.error || dict.search.error);
          }
          setResults(data.products ?? []);
          setTotalCount(data.count ?? 0);
        })
        .catch((err) => {
          if (err instanceof Error && err.name === 'AbortError') return;
          setError(dict.search.error);
        })
        .finally(() => {
          setIsSearching(false);
        });
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen, dict.search.error]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    router.push(`/products?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setIsOpen(true)}
        aria-label={dict.nav.search}
      >
        <span>{dict.nav.search}</span>
      </button>

      {isOpen ? (
        <div className="search-backdrop" onClick={() => setIsOpen(false)}>
          <div
            className="search-modal"
            role="dialog"
            aria-modal="true"
            aria-label={dict.search.title}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="search-modal__top">
              <span className="search-modal__title">{dict.search.title}</span>
              <button
                type="button"
                className="drawer__close"
                onClick={() => setIsOpen(false)}
                aria-label={dict.nav.close}
              >
                ✕
              </button>
            </div>

            <form className="search-modal__form" onSubmit={handleSubmit}>
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (!val.trim()) {
                    setResults([]);
                    setTotalCount(0);
                    setError(null);
                  }
                }}
                placeholder={dict.search.placeholder}
                className="search-modal__input"
              />
              <button type="submit" className="btn btn--primary">
                {dict.catalog.searchSubmit}
              </button>
            </form>

            {query.trim() ? (
              <div className="search-modal__results">
                {isSearching ? (
                  <p className="search-modal__status">{dict.search.searching}</p>
                ) : error ? (
                  <p className="search-modal__status search-modal__status--error">
                    {error}
                  </p>
                ) : results.length === 0 ? (
                  <p className="search-modal__status">{dict.search.noResults}</p>
                ) : (
                  <>
                    <ul className="search-results-list">
                      {results.map((item) => (
                        <li key={item.id}>
                          <Link
                            href={`/products/${encodeURIComponent(item.handle)}`}
                            className="search-result-item"
                            onClick={() => setIsOpen(false)}
                          >
                            <div className="search-result-item__media">
                              {item.image ? (
                                <Image
                                  src={item.image.src}
                                  alt={item.image.altText || item.title}
                                  fill
                                  sizes="52px"
                                  className="cart-item__img"
                                />
                              ) : (
                                <span className="cart-item__placeholder" dir="ltr">
                                  ROWAA
                                </span>
                              )}
                            </div>
                            <div className="search-result-item__info">
                              <span className="search-result-item__title">
                                {item.title}
                              </span>
                              <span className="search-result-item__price">
                                {formatMoney(item.price, locale)}
                              </span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>

                    {totalCount > results.length ? (
                      <Link
                        href={`/products?q=${encodeURIComponent(query.trim())}`}
                        className="btn search-modal__all"
                        onClick={() => setIsOpen(false)}
                      >
                        {dict.search.viewAllResults} ({totalCount})
                      </Link>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
