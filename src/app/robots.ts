import type { MetadataRoute } from 'next';
import { getStorefrontOrigin } from '@/lib/site-url';

export default function robots(): MetadataRoute.Robots {
  const origin = getStorefrontOrigin();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/cart'],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
