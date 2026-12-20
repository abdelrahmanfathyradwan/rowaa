import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, Reem_Kufi } from 'next/font/google';
import { CartProvider } from '@/components/CartProvider';
import { CartDrawer } from '@/components/CartDrawer';
import { PwaManager } from '@/components/PwaManager';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getServerLocale } from '@/lib/locale-server';
import { getStorefrontOrigin } from '@/lib/site-url';
import { fetchWuiltCollections } from '@/lib/wuilt-products';
import './globals.css';

const reemKufi = Reem_Kufi({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const metadataBase = new URL(getStorefrontOrigin());

export const viewport: Viewport = {
  themeColor: '#0F4C3A',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const isEn = locale === 'en';

  return {
    metadataBase,
    title: {
      default: isEn
        ? 'ROWAA | An Arabic Fragrance House'
        : 'ROWAA | رُواء — دار عطور عربية معاصرة',
      template: isEn ? '%s | ROWAA' : '%s | ROWAA | رُواء',
    },
    description: isEn
      ? 'Thoughtfully crafted Arabic fragrances with lasting presence.'
      : 'عطور تُصنع بعناية، وثبات يدوم طول اليوم.',
    icons: {
      icon: '/images/rowaa-logo.webp',
      apple: '/images/rowaa-logo.webp',
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'default',
      title: 'ROWAA | رُواء',
    },
    openGraph: {
      type: 'website',
      locale: isEn ? 'en_US' : 'ar_EG',
      siteName: 'ROWAA | رُواء',
      images: [{ url: '/images/rowaa-logo.webp', alt: 'ROWAA | رُواء' }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [locale, collections] = await Promise.all([
    getServerLocale(),
    fetchWuiltCollections().catch(() => []),
  ]);

  return (
    <html
      lang={locale}
      dir={locale === 'en' ? 'ltr' : 'rtl'}
      className={`${reemKufi.variable} ${ibmPlexArabic.variable}`}
    >
      <body>
        <CartProvider>
          <SiteHeader locale={locale} />
          {children}
          <SiteFooter locale={locale} collections={collections} />
          <CartDrawer locale={locale} />
          <PwaManager locale={locale} />
        </CartProvider>
      </body>
    </html>
  );
}
