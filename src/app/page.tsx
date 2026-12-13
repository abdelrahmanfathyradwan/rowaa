import Image from 'next/image';
import Link from 'next/link';
import { HeroSlider, type HeroSlide } from '@/components/HeroSlider';
import { HorizontalCarousel } from '@/components/HorizontalCarousel';
import { ProductCard } from '@/components/ProductCard';
import { ScrollReveal } from '@/components/ScrollReveal';
import { getDictionary } from '@/lib/i18n';
import { getServerLocale } from '@/lib/locale-server';
import {
  BRAND_STORY_DRAFT,
  PROMO_BANNER_CONFIG,
  STORE_CONTACT,
} from '@/lib/store-content';
import {
  fetchAllCatalogProducts,
  fetchWuiltCollections,
  fetchWuiltStoreInfo,
} from '@/lib/wuilt-products';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [locale, storeInfo, collections, catalog] = await Promise.all([
    getServerLocale(),
    fetchWuiltStoreInfo().catch(() => ({
      id: '',
      name: 'رُواء',
      description: null,
    })),
    fetchWuiltCollections().catch(() => []),
    fetchAllCatalogProducts().catch(() => ({
      store: { id: '', name: 'رُواء' },
      totalCount: 0,
      products: [],
    })),
  ]);

  const dict = getDictionary(locale);
  const activeCollections = collections.filter((c) => c.productsCount > 0);

  // Curated selection: in-stock products with images
  const featuredProducts = catalog.products
    .filter((p) => p.inStock && p.images.length > 0)
    .slice(0, 8);

  // New arrivals: strictly sorted by Wuilt createdAt descending
  const newArrivals = [...catalog.products]
    .filter((p) => Boolean(p.createdAt))
    .sort((a, b) => Date.parse(b.createdAt!) - Date.parse(a.createdAt!))
    .slice(0, 8);

  const heroSlides: HeroSlide[] = [
    ...activeCollections
      .filter((c) => Boolean(c.image?.src))
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        src: c.image!.src,
        alt: c.image!.altText || c.title,
        label: c.title,
        href: `/collections/${encodeURIComponent(c.handle)}`,
      })),
    ...featuredProducts.slice(0, 2).map((p) => ({
      id: p.id,
      src: p.images[0].src,
      alt: p.images[0].altText || p.title,
      label: p.title,
      href: `/products/${encodeURIComponent(p.handle)}`,
    })),
  ];

  const promoCollection = collections.find(
    (c) => c.handle === 'العروض-والخصومات'
  );
  const promoHref =
    promoCollection && promoCollection.productsCount > 0
      ? PROMO_BANNER_CONFIG.href
      : PROMO_BANNER_CONFIG.fallbackHref;

  return (
    <main>
      {/* A. Luxury Hero Section */}
      <section className="editorial-hero">
        <div className="container editorial-hero__grid">
          <div className="editorial-hero__copy">
            <p className="editorial-hero__eyebrow">{dict.home.eyebrow}</p>
            <h1 className="editorial-hero__title">{dict.home.heroTitle}</h1>
            <p className="editorial-hero__lead">
              {locale === 'ar' && storeInfo.description
                ? storeInfo.description
                : BRAND_STORY_DRAFT[locale].intro}
            </p>
            <div className="editorial-hero__actions">
              <Link href="/products" className="btn btn--primary">
                {dict.home.heroCtaPrimary}
              </Link>
              <Link href="/collections" className="btn">
                {dict.home.heroCtaSecondary}
              </Link>
            </div>
          </div>

          <HeroSlider slides={heroSlides} isEn={locale === 'en'} />
        </div>
      </section>

      {/* B. Shop by Categories */}
      {activeCollections.length > 0 ? (
        <ScrollReveal>
          <section className="home-section container">
          <div className="section-head">
            <div>
              <p className="section-head__eyebrow">{dict.home.categoriesEyebrow}</p>
              <h2 className="section-head__title">{dict.home.categoriesTitle}</h2>
            </div>
            <Link href="/collections" className="section-head__link">
              {dict.home.categoriesAll}
            </Link>
          </div>

          <div className="category-grid">
            {activeCollections.map((col) => (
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
                  <h3 className="category-card__title">{col.title}</h3>
                  <span className="category-card__count">
                    {col.productsCount} {dict.catalog.productsCountSuffix}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
        </ScrollReveal>
      ) : null}

      {/* C. Featured / Curated Products */}
      {featuredProducts.length > 0 ? (
        <ScrollReveal delayMs={60}>
          <section className="home-section container">
          <div className="section-head">
            <div>
              <p className="section-head__eyebrow">{dict.home.featuredEyebrow}</p>
              <h2 className="section-head__title">{dict.home.featuredTitle}</h2>
              <p className="section-head__note">{dict.home.featuredNote}</p>
            </div>
            <Link href="/products" className="section-head__link">
              {dict.footer.allProducts}
            </Link>
          </div>

          <HorizontalCarousel ariaLabel={dict.home.featuredTitle} isEn={locale === 'en'}>
            {featuredProducts.map((product) => (
              <div key={product.id} className="carousel__item">
                <ProductCard product={product} locale={locale} />
              </div>
            ))}
          </HorizontalCarousel>
        </section>
        </ScrollReveal>
      ) : null}

      {/* E. Brand Story */}
      <ScrollReveal>
        <section className="story-band">
        <div className="container story-band__inner">
          <Image
            src="/images/rowaa-logo.webp"
            alt="ROWAA | رُواء"
            width={92}
            height={92}
            className="story-band__crest"
          />
          <p className="section-head__eyebrow">{dict.home.storyEyebrow}</p>
          <h2 className="story-band__title">{dict.home.storyTitle}</h2>
          <p className="story-band__quote">
            {locale === 'ar' && storeInfo.description
              ? storeInfo.description
              : BRAND_STORY_DRAFT[locale].intro}
          </p>
          <p className="story-band__body">{BRAND_STORY_DRAFT[locale].intro}</p>
        </div>
      </section>
      </ScrollReveal>

      {/* D. New Arrivals */}
      {newArrivals.length > 0 ? (
        <ScrollReveal delayMs={60}>
          <section className="home-section container">
          <div className="section-head">
            <div>
              <p className="section-head__eyebrow">{dict.home.newArrivalsEyebrow}</p>
              <h2 className="section-head__title">{dict.home.newArrivalsTitle}</h2>
            </div>
            <Link href="/products?sort=newest" className="section-head__link">
              {dict.catalog.sortNewest}
            </Link>
          </div>

          <HorizontalCarousel ariaLabel={dict.home.newArrivalsTitle} isEn={locale === 'en'}>
            {newArrivals.map((product) => (
              <div key={product.id} className="carousel__item">
                <ProductCard product={product} locale={locale} />
              </div>
            ))}
          </HorizontalCarousel>
        </section>
        </ScrollReveal>
      ) : null}

      {/* F. Promotional Banner */}
      {PROMO_BANNER_CONFIG.enabled ? (
        <ScrollReveal>
          <section className="home-section container">
            <div className="promo-banner">
              <div className="promo-banner__copy">
                <p className="section-head__eyebrow">{dict.home.promoEyebrow}</p>
                <h2 className="promo-banner__title">{dict.home.promoTitle}</h2>
                <p className="promo-banner__desc">{dict.home.promoDesc}</p>
              </div>
              <Link href={promoHref} className="btn btn--primary">
                {dict.home.promoCta}
              </Link>
            </div>
          </section>
        </ScrollReveal>
      ) : null}

      {/* G. Why ROWAA */}
      <ScrollReveal>
        <section className="home-section container">
          <div className="section-head">
            <div>
              <p className="section-head__eyebrow">{dict.home.whyEyebrow}</p>
              <h2 className="section-head__title">{dict.home.whyTitle}</h2>
            </div>
          </div>

          <div className="why-grid">
            {dict.home.whyItems.map((item) => (
              <article key={item.title} className="why-card">
                <h3 className="why-card__title">{item.title}</h3>
                <p className="why-card__desc">{item.desc}</p>
              </article>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* H. Direct Contact / Concierge CTA */}
      <ScrollReveal>
        <section className="home-section container">
          <div className="concierge-band">
            <div>
              <p className="section-head__eyebrow">{dict.home.contactEyebrow}</p>
              <h2 className="concierge-band__title">{dict.home.contactTitle}</h2>
              <p className="concierge-band__desc">{dict.home.contactDesc}</p>
            </div>
            <div className="concierge-band__actions">
              <a
                href={STORE_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary"
              >
                {dict.home.contactWhatsapp}
              </a>
              <Link href="/contact" className="btn">
                {dict.home.contactPage}
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>
    </main>
  );
}
