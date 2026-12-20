import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ROWAA | رُواء — دار عطور عربية معاصرة',
    short_name: 'ROWAA | رُواء',
    description: 'اكتشف عالم عطور رُواء — تجربة عطرية تُصنع بعناية.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FAF6EC',
    theme_color: '#0F4C3A',
    dir: 'rtl',
    lang: 'ar',
    icons: [
      {
        src: '/images/rowaa-logo.webp',
        sizes: '512x512',
        type: 'image/webp',
        purpose: 'any',
      },
      {
        src: '/images/rowaa-logo.webp',
        sizes: '192x192',
        type: 'image/webp',
        purpose: 'maskable',
      },
    ],
  };
}
