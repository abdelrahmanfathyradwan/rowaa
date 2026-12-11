import Link from 'next/link';
import { getServerLocale } from '@/lib/locale-server';

export default async function ProductNotFound() {
  const locale = await getServerLocale();
  const isEn = locale === 'en';

  return (
    <main className="container">
      <section className="state-panel">
        <h1 className="state-panel__title">
          {isEn ? 'Product Not Found' : 'المنتج غير موجود'}
        </h1>
        <p className="state-panel__desc">
          {isEn
            ? 'This product may be unavailable or its URL has changed.'
            : 'قد يكون هذا المنتج غير متاح حالياً أو تم تغيير رابطه في المتجر.'}
        </p>
        <div className="home-hero__actions">
          <Link href="/products" className="btn btn--primary">
            {isEn ? 'Browse Catalog' : 'تصفح الكتالوج'}
          </Link>
          <Link href="/" className="btn">
            {isEn ? 'Back to Home' : 'العودة للرئيسية'}
          </Link>
        </div>
      </section>
    </main>
  );
}
