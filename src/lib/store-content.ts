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

export const ROWAA_PHRASES = [
  'كُنْ كالْعِطْرِ ، لا كالْقِطْرِ',
  'عُطُورُ رُوَاء ، مِسْكُ الْخَتَامِ',
  'نَفَحاتُ العِطرِ ، وبَرَكاتُ الأَجرِ',
  'عُطُورُ رُوَاء ، عُنْوَانُ البَهَاء',
  'كُنْ كَحَامِلِ المِسْكِ لا كَنَافِخِ الكِيرِ',
  'بِفَوْحِ الطيب يَغْشَاكُمْ بَهَاءُ .. وَأَجْمَلُ مَا يُعَطَرُكُمْ (( رُوَاءُ ))',
  'نَفَحَاتُ رُوَاءَ تُذَكِّرَنِي بِعَبِيرِ اللَّيْلِ وريْحَانِ',
] as const;

export const ROWAA_POEM: ReadonlyArray<{ first: string; second: string }> = [
  {
    first: 'نَسِيمُ العِطْرِ يُولَدُ مِنْ ( رُوَاءِ )',
    second: 'كَأنَّ بِطِـيبِهَا عَـبَقُ الْمَـسَاءِ',
  },
  {
    first: 'فَحَامِلُ مِسْكِهَا أَبَدَاً شَرِيفٌ',
    second: 'ويَمْلَأُ ثَوْبَهُ لَوْنُ الْبَهَاءِ',
  },
  {
    first: 'إِذا ما مَرَّ صاحِبُهُ بِقَوْمٍ',
    second: 'تَلَفَّتَتِ الأُنُوفُ بِلا نِداءِ',
  },
  {
    first: 'يَغِيبُ وَلَسْتُ أدْرِي كَيْفَ يَبْدُو',
    second: 'وَيَبقى عِطْرُهُ ذِكْرَى اللِّقَاءِ',
  },
  {
    first: 'رَوَائِــحُ زَاكِــيَــاتٌ خَالِصَاتٌ',
    second: 'وَتَسرِي في المَدَى مِثلَ الضِّياءِ',
  },
  {
    first: 'لَهُ في كُلِّ مُجْتَمَعٍ حُضورٌ',
    second: 'يُضاهي البَدرَ في أُفُقِ السَّماءِ',
  },
  {
    first: 'جَمَالٌ في جَلَالٍ في زُجَاجٍ',
    second: 'فَيَمْتَزِجُ النَّدَى بِالْكِبْرِيَاءِ',
  },
  {
    first: 'فَيا مَن يَبْتَغي عِطْرًا فَرِيدًا',
    second: 'تَمَهَّلْ، قَد وَصَلتَ إِلى «رُواءِ»',
  },
];

export const BRAND_STORY_DRAFT = {
  ar: {
    intro:
      'بِفَوْحِ الطيب يَغْشَاكُمْ بَهَاءُ .. وَأَجْمَلُ مَا يُعَطَرُكُمْ (( رُوَاءُ ))',
    draftNote: 'عُطُورُ رُوَاء ، مِسْكُ الْخَتَامِ',
  },
  en: {
    intro:
      'ROWAA is an Arabic fragrance house focused on thoughtfully curated scents, balancing lasting character with refined presentation.',
    draftNote: 'ROWAA — An Arabic Fragrance House',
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
