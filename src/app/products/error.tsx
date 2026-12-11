'use client';

import Link from 'next/link';

type ProductsErrorProps = {
  error: Error;
  reset: () => void;
};

export default function ProductsError({ reset }: ProductsErrorProps) {
  const isEn =
    typeof document !== 'undefined' && document.documentElement.lang === 'en';

  return (
    <main className="container">
      <section className="state-panel" role="alert">
        <h1 className="state-panel__title">
          {isEn ? 'Unable to load products right now' : 'تعذر تحميل المنتجات حالياً'}
        </h1>
        <p className="state-panel__desc">
          {isEn
            ? 'An error occurred while reaching the store server. Please try again shortly.'
            : 'حدث خطأ أثناء الاتصال بخادم المتجر. يرجى المحاولة مرة أخرى بعد قليل.'}
        </p>
        <div className="home-hero__actions">
          <button type="button" onClick={reset} className="btn btn--primary">
            {isEn ? 'Try Again' : 'إعادة المحاولة'}
          </button>
          <Link href="/" className="btn">
            {isEn ? 'Back to Home' : 'العودة للرئيسية'}
          </Link>
        </div>
      </section>
    </main>
  );
}
