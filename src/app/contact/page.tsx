import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getServerLocale } from '@/lib/locale-server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'Contact Us' : 'تواصل معنا',
    alternates: { canonical: '/contact' },
  };
}

export default async function ContactPage() {
  const locale = await getServerLocale();
  return (
    <PolicyPageView
      slug="contact"
      locale={locale}
      titleAr="تواصل معنا"
      titleEn="Contact ROWAA"
      bodyAr="يمكنك التواصل مع فريق رُواء مباشرة عبر القنوات الرسمية التالية للاستفسار عن العطور أو متابعة الطلبات."
      bodyEn="Reach the ROWAA team directly through our official channels below for fragrance inquiries or order support."
      isDraft={false}
    />
  );
}
