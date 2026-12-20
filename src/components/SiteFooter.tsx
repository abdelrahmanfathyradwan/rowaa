import Image from 'next/image';
import Link from 'next/link';
import { GeometricStar } from '@/components/GeometricStar';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { getDictionary, type Locale } from '@/lib/i18n';
import { STORE_CONTACT } from '@/lib/store-content';
import type { WuiltCollection } from '@/types/wuilt';

type SiteFooterProps = {
  locale: Locale;
  collections: WuiltCollection[];
};

export function SiteFooter({ locale, collections }: SiteFooterProps) {
  const dict = getDictionary(locale);
  const visibleCollections = collections.filter((c) => c.productsCount > 0).slice(0, 5);

  return (
    <footer className="site-footer">
      <GeometricStar className="geo-star geo-star--footer" />
      <div className="container site-footer__grid">
        <div className="site-footer__brand-col">
          <div className="site-footer__brand-lockup">
            <Image
              src="/images/rowaa-logo.webp"
              alt="ROWAA | رُواء"
              width={56}
              height={56}
              className="brand-logo-img brand-logo-img--lg"
            />
            <p className="site-footer__brand">
              <span dir="ltr">{dict.brandEn}</span> | {dict.brandAr}
            </p>
          </div>
          <p className="site-footer__note">{dict.footer.tagline}</p>
          <div className="site-footer__lang">
            <LanguageSwitcher
              locale={locale}
              label={dict.nav.switchLang}
              ariaLabel={dict.nav.switchLangLabel}
            />
          </div>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">{dict.footer.shopHeading}</h3>
          <ul className="site-footer__list">
            <li>
              <Link href="/products">{dict.footer.allProducts}</Link>
            </li>
            <li>
              <Link href="/collections">{dict.footer.collections}</Link>
            </li>
            <li>
              <Link href="/cart">{dict.footer.cart}</Link>
            </li>
            {visibleCollections.map((col) => (
              <li key={col.id}>
                <Link href={`/collections/${encodeURIComponent(col.handle)}`}>
                  {col.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">{dict.footer.policiesHeading}</h3>
          <ul className="site-footer__list">
            <li>
              <Link href="/about">{dict.footer.about}</Link>
            </li>
            <li>
              <Link href="/contact">{dict.footer.contact}</Link>
            </li>
            <li>
              <Link href="/shipping-policy">{dict.footer.shipping}</Link>
            </li>
            <li>
              <Link href="/return-policy">{dict.footer.returns}</Link>
            </li>
            <li>
              <Link href="/privacy-policy">{dict.footer.privacy}</Link>
            </li>
            <li>
              <Link href="/terms">{dict.footer.terms}</Link>
            </li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h3 className="site-footer__heading">{dict.footer.connectHeading}</h3>
          <ul className="site-footer__list">
            <li>
              <a
                href={STORE_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp: <span dir="ltr">{STORE_CONTACT.whatsappDisplay}</span>
              </a>
            </li>
            <li>
              <a
                href={STORE_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href={STORE_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Facebook
              </a>
            </li>
            <li>
              <a
                href={STORE_CONTACT.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
