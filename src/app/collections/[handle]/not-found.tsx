import Link from 'next/link';
import { getServerLocale } from '@/lib/locale-server';

export default async function CollectionNotFound() {
  const locale = await getServerLocale();
  const isEn = locale === 'en';

  return (
    <main className="container">
      <section className="state-panel">
        <h1 className="state-panel__title">
          {isEn ? 'Category Not Found' : 'التصنيف غير موجود'}
        </h1>
        <p className="state-panel__desc">
          {isEn
            ? 'This category may no longer be available or its URL has changed.'
            : 'قد يكون هذا التصنيف غير متاح حالياً أو تم تغيير رابطه في المتجر.'}
        </p>
        <div className="home-hero__actions">
          <Link href="/collections" className="btn btn--primary">
            {isEn ? 'View All Categories' : 'عرض كل التصنيفات'}
          </Link>
          <Link href="/products" className="btn">
            {isEn ? 'Browse Catalog' : 'تصفح الكتالوج'}
          </Link>
        </div>
      </section>
    </main>
  );
}
