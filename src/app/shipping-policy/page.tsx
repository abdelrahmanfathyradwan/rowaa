import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getServerLocale } from '@/lib/locale-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'Shipping Policy' : 'سياسة الشحن',
    alternates: { canonical: '/shipping-policy' },
  };
}

export default async function ShippingPolicyPage() {
  const locale = await getServerLocale();
  return (
    <PolicyPageView
      slug="shipping-policy"
      locale={locale}
      titleAr="سياسة الشحن"
      titleEn="Shipping Policy"
      bodyAr="تخضع تفاصيل الشحن والتوصيل ورسومه للشروط المعتمدة في متجر رُواء الرسمي أثناء إتمام الطلب عبر Wuilt."
      bodyEn="Shipping timelines, coverage, and fees are governed by ROWAA's official policy during checkout on Wuilt."
      isDraft={false}
    />
  );
}
