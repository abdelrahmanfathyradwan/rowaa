import Link from 'next/link';
import { getServerLocale } from '@/lib/locale-server';

export default async function GlobalNotFound() {
  const locale = await getServerLocale();
  const isEn = locale === 'en';

  return (
    <main className="container">
      <section className="state-panel">
        <p className="catalog-hero__eyebrow" dir="ltr">
          404
        </p>
        <h1 className="state-panel__title">
          {isEn ? 'Page Not Found' : 'الصفحة غير موجودة'}
        </h1>
        <p className="state-panel__desc">
          {isEn
            ? 'The page you are looking for may have been moved or does not exist.'
            : 'قد تكون الصفحة التي تبحث عنها قد نُقلت أو لم تعد متاحة.'}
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
