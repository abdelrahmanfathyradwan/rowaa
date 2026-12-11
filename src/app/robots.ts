import type { MetadataRoute } from 'next';

function getSiteOrigin(): string {
  const domain = process.env.WUILT_STORE_DOMAIN?.trim();
  if (!domain) return 'http://localhost:3000';
  return domain.startsWith('http') ? domain.replace(/\/+$/, '') : `https://${domain}`;
}

export default function robots(): MetadataRoute.Robots {
  const origin = getSiteOrigin();
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/cart'],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
