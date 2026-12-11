import type { Metadata } from 'next';
import { CartView } from '@/components/CartView';
import { getServerLocale } from '@/lib/locale-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'Shopping Bag' : 'سلة التسوق',
    description:
      locale === 'en'
        ? 'Review your selected items and proceed to checkout.'
        : 'مراجعة المنتجات المختارة في سلة تسوق رُواء والانتقال لإتمام الطلب.',
    robots: { index: false, follow: false },
  };
}

export default async function CartPage() {
  const locale = await getServerLocale();
  const isEn = locale === 'en';

  return (
    <main className="container cart-page">
      <section className="catalog-hero">
        <p className="catalog-hero__eyebrow" dir="ltr">
          ROWAA BAG
        </p>
        <h1 className="catalog-hero__title">
          {isEn ? 'Shopping Bag' : 'سلة التسوق'}
        </h1>
        <p className="catalog-hero__desc">
          {isEn
            ? 'Review your selections and adjust quantities before proceeding to secure checkout.'
            : 'راجع اختياراتك وعدّل الكميات قبل الانتقال إلى صفحة الدفع الآمنة.'}
        </p>
      </section>

      <CartView mode="page" locale={locale} />
    </main>
  );
}
