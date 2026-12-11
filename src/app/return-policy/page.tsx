import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getServerLocale } from '@/lib/locale-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'Return & Refund Policy' : 'سياسة الاستبدال والاسترجاع',
    alternates: { canonical: '/return-policy' },
  };
}

export default async function ReturnPolicyPage() {
  const locale = await getServerLocale();
  return (
    <PolicyPageView
      slug="return-policy"
      locale={locale}
      titleAr="سياسة الاستبدال والاسترجاع"
      titleEn="Return & Refund Policy"
      bodyAr="تخضع طلبات الاستبدال والاسترجاع للسياسة الرسمية المنشورة على متجر رُواء."
      bodyEn="Returns and refunds are governed by the official policy published on the ROWAA store."
      isDraft={false}
    />
  );
}
