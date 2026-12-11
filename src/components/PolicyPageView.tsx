import Link from 'next/link';
import { getDictionary, type Locale } from '@/lib/i18n';
import {
  BRAND_STORY_DRAFT,
  OFFICIAL_WUILT_POLICY_URLS,
  STORE_CONTACT,
  type PolicySlug,
} from '@/lib/store-content';

type PolicyPageViewProps = {
  slug: PolicySlug;
  locale: Locale;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  isDraft?: boolean;
};

export function PolicyPageView({
  slug,
  locale,
  titleAr,
  titleEn,
  bodyAr,
  bodyEn,
  isDraft = true,
}: PolicyPageViewProps) {
  const dict = getDictionary(locale);
  const isEn = locale === 'en';
  const title = isEn ? titleEn : titleAr;
  const body = isEn ? bodyEn : bodyAr;
  const officialUrl = OFFICIAL_WUILT_POLICY_URLS[slug];

  return (
    <main className="container policy-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/">{dict.nav.home}</Link>
        <span aria-hidden="true">/</span>
        <span>{title}</span>
      </nav>

      <article className="policy-card">
        <p className="catalog-hero__eyebrow" dir="ltr">
          ROWAA | رُواء
        </p>
        <h1 className="policy-card__title">{title}</h1>

        {isDraft ? (
          <p className="policy-card__draft-badge">
            {isEn
              ? 'Draft placeholder — awaiting final approved policy text.'
              : 'مسودة قابلة للتعديل — بانتظار اعتماد النص الرسمي النهائي.'}
          </p>
        ) : null}

        <p className="policy-card__body">{body}</p>

        {slug === 'about' ? (
          <p className="policy-card__note">{BRAND_STORY_DRAFT[locale].draftNote}</p>
        ) : null}

        {slug === 'contact' ? (
          <div className="policy-card__contacts">
            <a
              href={STORE_CONTACT.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              {dict.home.contactWhatsapp}:{' '}
              <span dir="ltr">{STORE_CONTACT.whatsappDisplay}</span>
            </a>
            <a
              href={STORE_CONTACT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              Instagram
            </a>
            <a
              href={STORE_CONTACT.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              Facebook
            </a>
            <a
              href={STORE_CONTACT.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              TikTok
            </a>
          </div>
        ) : null}

        {officialUrl ? (
          <div className="policy-card__official">
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              {isEn
                ? 'View Official Page on rowaa-fragrances.com'
                : 'عرض الصفحة الرسمية على rowaa-fragrances.com'}
            </a>
          </div>
        ) : null}
      </article>
    </main>
  );
}
