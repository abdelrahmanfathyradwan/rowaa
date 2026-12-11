import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getServerLocale } from '@/lib/locale-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'Terms & Conditions' : 'الشروط والأحكام',
    alternates: { canonical: '/terms' },
  };
}

export default async function TermsPage() {
  const locale = await getServerLocale();
  return (
    <PolicyPageView
      slug="terms"
      locale={locale}
      titleAr="الشروط والأحكام"
      titleEn="Terms & Conditions"
      bodyAr="يخضع استخدام هذا المتجر وإتمام الطلبات للشروط والأحكام المعتمدة في متجر رُواء الرسمي."
      bodyEn="Use of this storefront and order placement are subject to the official terms and conditions of ROWAA."
      isDraft={false}
    />
  );
}
