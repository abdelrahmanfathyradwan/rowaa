export const STORE_CONTACT = {
  whatsappUrl: 'https://wa.me/201017798982',
  whatsappDisplay: '01017798982',
  instagramUrl: 'https://www.instagram.com/rowaa_fregrances194',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61576325377494',
  tiktokUrl: 'https://www.tiktok.com/@rowaa.fragrances',
  officialStoreUrl: 'https://rowaa-fragrances.com',
} as const;

export const PROMO_BANNER_CONFIG = {
  enabled: true,
  href: '/collections/%D8%A7%D9%84%D8%B9%D8%B1%D9%88%D8%B6-%D9%88%D8%A7%D9%84%D8%AE%D8%B5%D9%88%D9%85%D8%A7%D8%AA',
  fallbackHref: '/products',
} as const;

export const BRAND_STORY_DRAFT = {
  ar: {
    intro:
      'رُواء دار عطور تهتم بتقديم تركيبات مختارة بعناية، لتجمع بين ثبات الرائحة ونقاء المكونات وتجربة الاقتناء الراقية.',
    draftNote:
      'ملاحظة: يمكن تحديث نص قصة العلامة التجارية من الملف المركزي store-content.ts بمجرد اعتماد النص النهائي.',
  },
  en: {
    intro:
      'ROWAA is a fragrance house focused on thoughtfully curated scents, balancing lasting character with refined presentation.',
    draftNote:
      'Note: Brand story copy is centralized in store-content.ts and ready for final approved copy.',
  },
} as const;

export type PolicySlug =
  | 'about'
  | 'contact'
  | 'shipping-policy'
  | 'return-policy'
  | 'privacy-policy'
  | 'terms';

export const OFFICIAL_WUILT_POLICY_URLS: Partial<Record<PolicySlug, string>> = {
  contact: 'https://rowaa-fragrances.com/ar/contact-us',
  'shipping-policy': 'https://rowaa-fragrances.com/ar/page/shipping-policy-2260',
  'return-policy': 'https://rowaa-fragrances.com/ar/page/refund-policy-4314',
  'privacy-policy': 'https://rowaa-fragrances.com/ar/page/privacy-policy-5196',
  'terms': 'https://rowaa-fragrances.com/ar/page/terms-and-conditions-4424',
};
