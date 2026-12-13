import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getServerLocale } from '@/lib/locale-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'Privacy Policy' : 'سياسة الخصوصية',
    alternates: { canonical: '/privacy-policy' },
  };
}

export default async function PrivacyPolicyPage() {
  const locale = await getServerLocale();
  return (
    <PolicyPageView
      slug="privacy-policy"
      locale={locale}
      titleAr="سياسة الخصوصية"
      titleEn="Privacy Policy"
      bodyAr="نحترم خصوصية بيانات العملاء وتُدار بيانات الجلسة عبر ملفات تعريف ارتباط آمنة، مع معالجة بيانات الدفع والطلبات بأعلى معايير الأمان."
      bodyEn="We respect customer privacy. Shopping session cookies are managed securely while order and payment details are processed safely."
      isDraft={false}
    />
  );
}
