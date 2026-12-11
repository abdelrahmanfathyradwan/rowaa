import type { Metadata } from 'next';
import { PolicyPageView } from '@/components/PolicyPageView';
import { getServerLocale } from '@/lib/locale-server';
import { BRAND_STORY_DRAFT } from '@/lib/store-content';
import { fetchWuiltStoreInfo } from '@/lib/wuilt-products';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  return {
    title: locale === 'en' ? 'About ROWAA' : 'عن رُواء',
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const [locale, storeInfo] = await Promise.all([
    getServerLocale(),
    fetchWuiltStoreInfo().catch(() => ({ id: '', name: 'رُواء', description: null })),
  ]);

  return (
    <PolicyPageView
      slug="about"
      locale={locale}
      titleAr="عن رُواء"
      titleEn="About ROWAA"
      bodyAr={storeInfo.description || BRAND_STORY_DRAFT.ar.intro}
      bodyEn={BRAND_STORY_DRAFT.en.intro}
      isDraft={!storeInfo.description}
    />
  );
}
