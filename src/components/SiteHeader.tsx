'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HeaderCartButton } from '@/components/HeaderCartButton';
import { HeaderSearch } from '@/components/HeaderSearch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { getDictionary, type Locale } from '@/lib/i18n';

export function SiteHeader({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="top-blessing-bar" dir="rtl">
        <span className="top-blessing-bar__ornament" aria-hidden="true" />
        <p className="top-blessing-bar__text">صلِّ على حبيبك يا طيب</p>
        <span className="top-blessing-bar__ornament" aria-hidden="true" />
      </div>

      <div className="container site-header__inner">
        <div className="site-header__start">
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={dict.nav.menu}
          >
            <span aria-hidden="true">{mobileOpen ? '✕' : '☰'}</span>
          </button>

          <Link href="/" className="brand-mark" aria-label="ROWAA | رُواء">
            <Image
              src="/images/rowaa-logo.webp"
              alt="ROWAA | رُواء"
              width={40}
              height={40}
              className="brand-logo-img"
              priority
            />
            <span className="brand-mark__en" dir="ltr">
              {dict.brandEn}
            </span>
            <span className="brand-mark__sep" aria-hidden="true">
              |
            </span>
            <span className="brand-mark__ar">{dict.brandAr}</span>
          </Link>
        </div>

        <nav className="site-nav site-nav--desktop" aria-label="Main navigation">
          <Link href="/" className="site-nav__link">
            {dict.nav.home}
          </Link>
          <Link href="/products" className="site-nav__link">
            {dict.nav.shop}
          </Link>
          <Link href="/collections" className="site-nav__link">
            {dict.nav.categories}
          </Link>
          <Link href="/about" className="site-nav__link">
            {dict.nav.about}
          </Link>
          <Link href="/contact" className="site-nav__link">
            {dict.nav.contact}
          </Link>
        </nav>

        <div className="site-header__actions">
          <HeaderSearch locale={locale} />
          <LanguageSwitcher
            locale={locale}
            label={dict.nav.switchLang}
            ariaLabel={dict.nav.switchLangLabel}
          />
          <HeaderCartButton label={dict.nav.cart} />
        </div>
      </div>

      {mobileOpen ? (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <Link
            href="/"
            className="mobile-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            {dict.nav.home}
          </Link>
          <Link
            href="/products"
            className="mobile-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            {dict.nav.shop}
          </Link>
          <Link
            href="/collections"
            className="mobile-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            {dict.nav.categories}
          </Link>
          <Link
            href="/about"
            className="mobile-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            {dict.nav.about}
          </Link>
          <Link
            href="/contact"
            className="mobile-nav__link"
            onClick={() => setMobileOpen(false)}
          >
            {dict.nav.contact}
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
