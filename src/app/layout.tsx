import type { Metadata, Viewport } from 'next';
import { Alexandria } from 'next/font/google';
import { CartProvider } from '@/components/CartProvider';
import { CartDrawer } from '@/components/CartDrawer';
import { PwaManager } from '@/components/PwaManager';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getServerLocale } from '@/lib/locale-server';
import { fetchWuiltCollections } from '@/lib/wuilt-products';
import './globals.css';

const alexandria = Alexandria({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-alexandria',
  display: 'swap',
});

const storeDomain = process.env.WUILT_STORE_DOMAIN?.trim();
const metadataBase = storeDomain
  ? new URL(storeDomain.startsWith('http') ? storeDomain : `https://${storeDomain}`)
  : undefined;

export const viewport: Viewport = {
  themeColor: '#0e0e0e',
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
        ? 'ROWAA | Luxury Fragrance House'
        : 'ROWAA | رُواء — دار عطور فاخرة',
      template: isEn ? '%s | ROWAA' : '%s | ROWAA | رُواء',
    },
    description: isEn
      ? 'Discover ROWAA curated fragrances and signature scents.'
      : 'اكتشف عالم عطور رُواء — تجربة عطرية تُصنع بعناية.',
    icons: {
      icon: '/images/rowaa-logo.webp',
      apple: '/images/rowaa-logo.webp',
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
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
      className={alexandria.variable}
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
