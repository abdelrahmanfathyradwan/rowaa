'use client';

import Link from 'next/link';

type GlobalErrorProps = {
  error: Error;
  reset: () => void;
};

export default function GlobalError({ reset }: GlobalErrorProps) {
  const isEn =
    typeof document !== 'undefined' && document.documentElement.lang === 'en';

  return (
    <main className="container">
      <section className="state-panel" role="alert">
        <h1 className="state-panel__title">
          {isEn ? 'Something went wrong' : 'حدث خطأ غير متوقع'}
        </h1>
        <p className="state-panel__desc">
          {isEn
            ? 'We encountered an issue loading this page. Please try again.'
            : 'واجهنا مشكلة أثناء تحميل هذه الصفحة. يرجى المحاولة مرة أخرى.'}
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
