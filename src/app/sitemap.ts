import type { MetadataRoute } from 'next';
import { getStorefrontOrigin } from '@/lib/site-url';
import {
  fetchAllCatalogProducts,
  fetchWuiltCollections,
} from '@/lib/wuilt-products';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getStorefrontOrigin();
  const staticRoutes = [
    '',
    '/products',
    '/collections',
    '/about',
    '/contact',
    '/shipping-policy',
    '/return-policy',
    '/privacy-policy',
    '/terms',
  ].map((path) => ({
    url: `${origin}${path}`,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.7,
  }));

  const [collections, catalog] = await Promise.all([
    fetchWuiltCollections().catch(() => []),
    fetchAllCatalogProducts().catch(() => ({
      store: { id: '', name: '' },
      totalCount: 0,
      products: [],
    })),
  ]);

  const collectionRoutes = collections
    .filter((c) => c.productsCount > 0)
    .map((c) => ({
      url: `${origin}/collections/${encodeURIComponent(c.handle)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  const productRoutes = catalog.products.map((p) => ({
    url: `${origin}/products/${encodeURIComponent(p.handle)}`,
    lastModified: p.createdAt ? new Date(p.createdAt) : undefined,
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
