import type { Metadata } from 'next';
import Link from 'next/link';
import { GeometricStar } from '@/components/GeometricStar';
import { getDictionary } from '@/lib/i18n';
import { getServerLocale } from '@/lib/locale-server';
import {
  BRAND_STORY_DRAFT,
  ROWAA_PHRASES,
  ROWAA_POEM,
} from '@/lib/store-content';
import { fetchWuiltStoreInfo } from '@/lib/wuilt-products';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'About ROWAA' : 'عن رُواء',
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const [locale, storeInfo] = await Promise.all([
    getServerLocale(),
    fetchWuiltStoreInfo().catch(() => ({ id: '', name: 'رُواء', description: null })),
  ]);
  const dict = getDictionary(locale);
  const isEn = locale === 'en';

  return (
    <main className="container policy-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">{dict.nav.home}</Link>
        <span aria-hidden="true">/</span>
        <span>{isEn ? 'About ROWAA' : 'عن رُواء'}</span>
      </nav>

      <article className="poem-card">
        <GeometricStar className="geo-star geo-star--hero" />
        <p className="catalog-hero__eyebrow" dir="ltr">
          ROWAA | رُواء
        </p>
        <h1 className="policy-card__title">
          {isEn ? 'About ROWAA' : 'عن رُواء'}
        </h1>
        <p className="policy-card__body">
          {isEn
            ? BRAND_STORY_DRAFT.en.intro
            : storeInfo.description || BRAND_STORY_DRAFT.ar.intro}
        </p>

        <section className="poem-section" aria-label="قصيدة رُواء" dir="rtl">
          <h2 className="poem-section__heading">قصيدة رُواء</h2>
          <div className="poem-list">
            {ROWAA_POEM.map((verse) => (
              <div key={verse.first} className="poem-verse">
                <span>{verse.first}</span>
                <span>{verse.second}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="phrase-section" aria-label="عبارات رُواء" dir="rtl">
          <div className="phrase-grid">
            {ROWAA_PHRASES.slice(0, 5).map((phrase) => (
              <p key={phrase} className="phrase-pill">
                {phrase}
              </p>
            ))}
          </div>
        </section>

        <div className="policy-card__official">
          <Link href="/products" className="btn btn--primary">
            {dict.home.heroCtaPrimary}
          </Link>
          <Link href="/contact" className="btn">
            {dict.nav.contact}
          </Link>
        </div>
      </article>
    </main>
  );
}
