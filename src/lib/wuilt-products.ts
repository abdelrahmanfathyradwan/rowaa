import 'server-only';
import { unstable_cache } from 'next/cache';
import { getWuiltStoreId, wuiltGraphQL, WuiltApiError } from '@/lib/wuilt';
import { sanitizeProductHtml } from '@/lib/sanitize-html';
import { getVariantDisplayLabel, isVariantInStock } from '@/lib/format';
import type {
  CatalogQueryParams,
  StorefrontProduct,
  StorefrontVariant,
  WuiltCollection,
  WuiltProductImage,
  WuiltProductNode,
  WuiltProductsResult,
  WuiltStoreInfo,
} from '@/types/wuilt';

const STORE_INFO_QUERY = /* GraphQL */ `
  query RowaaStoreInfo($storeId: ID!) {
    store(id: $storeId) {
      id
      name
      description
    }
  }
`;

const PRODUCT_CARD_FIELDS = /* GraphQL */ `
  id
  title
  handle
  status
  isVisible
  createdAt
  shortDescription
  descriptionHtml
  images {
    id
    src
    altText
  }
  collections {
    nodes {
      id
      title
      handle
    }
  }
  variants(first: 20) {
    nodes {
      id
      title
      sku
      price {
        amount
        currencyCode
      }
      compareAtPrice {
        amount
        currencyCode
      }
      quantity
      trackQuantity
      selectedOptions {
        option {
          id
          name
        }
        value {
          id
          name
        }
      }
    }
  }
`;

const STORE_PRODUCTS_QUERY = /* GraphQL */ `
  query RowaaStoreProducts($storeId: ID!, $first: ConnectionLimitInt!, $offset: Int!) {
    store(id: $storeId) {
      id
      name
      products(
        connection: { first: $first, offset: $offset }
        filter: { status: ACTIVE, isVisible: true }
      ) {
        totalCount
        nodes {
          ${PRODUCT_CARD_FIELDS}
        }
      }
    }
  }
`;

const STORE_COLLECTIONS_QUERY = /* GraphQL */ `
  query RowaaStoreCollections($storeId: ID!) {
    store(id: $storeId) {
      collections(connection: { first: 50, offset: 0 }) {
        nodes {
          id
          title
          handle
          description
          productsCount
          image {
            id
            src
            altText
          }
          products(connection: { first: 1, offset: 0 }) {
            nodes {
              images {
                id
                src
                altText
              }
            }
          }
        }
      }
    }
  }
`;

const COLLECTION_BY_HANDLE_QUERY = /* GraphQL */ `
  query RowaaCollectionByHandle($storeId: ID!, $handle: String!) {
    storeCollectionByHandle(storeId: $storeId, handle: $handle) {
      id
      title
      handle
      description
      productsCount
      image {
        id
        src
        altText
      }
      products(connection: { first: 1, offset: 0 }) {
        nodes {
          images {
            id
            src
            altText
          }
        }
      }
    }
  }
`;

const PRODUCT_BY_HANDLE_QUERY = /* GraphQL */ `
  query RowaaProductByHandle($storeId: ID!, $handle: String!, $locale: String) {
    storeProductByHandle(storeId: $storeId, handle: $handle, locale: $locale) {
      id
      title
      handle
      status
      isVisible
      createdAt
      shortDescription
      descriptionHtml
      seo {
        title
        description
      }
      images {
        id
        src
        altText
        width
        height
      }
      collections {
        nodes {
          id
          title
          handle
        }
      }
      options {
        id
        name
        position
        values {
          id
          name
        }
      }
      variants(first: 50) {
        nodes {
          id
          title
          sku
          price {
            amount
            currencyCode
          }
          compareAtPrice {
            amount
            currencyCode
          }
          quantity
          trackQuantity
          selectedOptions {
            option {
              id
              name
            }
            value {
              id
              name
            }
          }
        }
      }
    }
  }
`;

type StoreInfoResponse = {
  store: (WuiltStoreInfo & { description?: string | null }) | null;
};

type StoreProductsResponse = {
  store: {
    id: string;
    name: string;
    products: {
      totalCount: number;
      nodes: WuiltProductNode[];
    };
  } | null;
};

type RawCollectionNode = WuiltCollection & {
  products?: {
    nodes: Array<{ images?: WuiltProductImage[] }>;
  } | null;
};

type StoreCollectionsResponse = {
  store: {
    collections?: {
      nodes: RawCollectionNode[];
    } | null;
  } | null;
};

type CollectionByHandleResponse = {
  storeCollectionByHandle: RawCollectionNode | null;
};

function resolveCollectionImage(col: RawCollectionNode): WuiltProductImage | null {
  const src = col.image?.src;
  if (src && !src.includes('default-placeholder-image')) {
    return col.image;
  }
  const fallback = col.products?.nodes?.[0]?.images?.find((img) => Boolean(img?.src));
  return fallback ?? null;
}

type ProductByHandleResponse = {
  storeProductByHandle: WuiltProductNode | null;
};

function normalizeProduct(node: WuiltProductNode): StorefrontProduct {
  const rawVariants = node.variants?.nodes ?? [];
  const variants: StorefrontVariant[] = rawVariants.map((variant, index) => ({
    ...variant,
    label: getVariantDisplayLabel(variant, index, 'ar'),
    inStock: isVariantInStock(variant),
  }));

  const primaryVariant = variants.find((v) => v.inStock) ?? variants[0] ?? null;

  const trackedVariants = variants.filter((v) => v.trackQuantity);
  const totalQuantity =
    trackedVariants.length > 0
      ? trackedVariants.reduce((sum, v) => sum + (v.quantity ?? 0), 0)
      : null;

  const inStock = variants.length > 0 && variants.some((v) => v.inStock);

  return {
    id: node.id,
    title: node.title,
    handle: node.handle,
    status: node.status,
    isVisible: node.isVisible,
    createdAt: node.createdAt ?? null,
    shortDescription: node.shortDescription?.trim() || null,
    descriptionHtml: sanitizeProductHtml(node.descriptionHtml),
    images: (node.images ?? []).filter((img) => Boolean(img?.src)),
    price: primaryVariant?.price ?? null,
    compareAtPrice: primaryVariant?.compareAtPrice ?? null,
    inStock,
    totalQuantity,
    variants,
    collections: node.collections?.nodes ?? [],
    options: node.options ?? [],
    seo: node.seo ?? null,
  };
}

function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F]/g, '')
    .trim();
}

export async function fetchWuiltStoreInfo(): Promise<
  WuiltStoreInfo & { description: string | null }
> {
  const data = await wuiltGraphQL<StoreInfoResponse>(
    STORE_INFO_QUERY,
    { storeId: getWuiltStoreId() },
    { revalidate: 120 }
  );

  if (!data.store) {
    throw new WuiltApiError('Wuilt store was not found for the configured WUILT_STORE_ID.', 404);
  }

  return {
    id: data.store.id,
    name: data.store.name,
    description: data.store.description?.trim() || null,
  };
}

export async function fetchWuiltProducts(options?: {
  first?: number;
  offset?: number;
  revalidate?: number;
}): Promise<WuiltProductsResult> {
  const first = Math.min(Math.max(options?.first ?? 20, 1), 100);
  const offset = Math.max(options?.offset ?? 0, 0);

  const data = await wuiltGraphQL<StoreProductsResponse>(
    STORE_PRODUCTS_QUERY,
    {
      storeId: getWuiltStoreId(),
      first,
      offset,
    },
    typeof options?.revalidate === 'number'
      ? { revalidate: options.revalidate }
      : undefined
  );

  if (!data.store) {
    throw new WuiltApiError('Wuilt store was not found for the configured WUILT_STORE_ID.', 404);
  }

  const visibleNodes = (data.store.products?.nodes ?? []).filter(
    (node) => node.status === 'ACTIVE' && node.isVisible === true
  );

  return {
    store: {
      id: data.store.id,
      name: data.store.name,
    },
    totalCount: data.store.products?.totalCount ?? visibleNodes.length,
    products: visibleNodes.map(normalizeProduct),
  };
}

export const fetchWuiltCollections = unstable_cache(
  async (): Promise<WuiltCollection[]> => {
    const data = await wuiltGraphQL<StoreCollectionsResponse>(
      STORE_COLLECTIONS_QUERY,
      { storeId: getWuiltStoreId() },
      { revalidate: 120 }
    );

    return (data.store?.collections?.nodes ?? []).map((col) => ({
      id: col.id,
      title: col.title.trim(),
      handle: col.handle,
      description: sanitizeProductHtml(col.description),
      productsCount: col.productsCount,
      image: resolveCollectionImage(col),
    }));
  },
  ['wuilt-store-collections'],
  { revalidate: 120 }
);

export async function fetchWuiltCollectionByHandle(
  handle: string
): Promise<WuiltCollection | null> {
  const decodedHandle = decodeURIComponent(handle).trim();
  if (!decodedHandle) return null;

  const data = await wuiltGraphQL<CollectionByHandleResponse>(
    COLLECTION_BY_HANDLE_QUERY,
    {
      storeId: getWuiltStoreId(),
      handle: decodedHandle,
    },
    { revalidate: 120 }
  );

  const col = data.storeCollectionByHandle;
  if (!col) return null;

  return {
    id: col.id,
    title: col.title.trim(),
    handle: col.handle,
    description: sanitizeProductHtml(col.description),
    productsCount: col.productsCount,
    image: resolveCollectionImage(col),
  };
}

export const fetchAllCatalogProducts = unstable_cache(
  async (): Promise<WuiltProductsResult> => {
    const firstBatch = await fetchWuiltProducts({
      first: 100,
      offset: 0,
      revalidate: 120,
    });

    if (firstBatch.totalCount <= 100) {
      return firstBatch;
    }

    const allProducts = [...firstBatch.products];
    let offset = 100;
    while (offset < firstBatch.totalCount && offset < 500) {
      const nextBatch = await fetchWuiltProducts({
        first: 100,
        offset,
        revalidate: 120,
      });
      if (nextBatch.products.length === 0) break;
      allProducts.push(...nextBatch.products);
      offset += 100;
    }

    return {
      store: firstBatch.store,
      totalCount: firstBatch.totalCount,
      products: allProducts,
    };
  },
  ['wuilt-all-catalog-products'],
  { revalidate: 120 }
);

export async function queryCatalogProducts(params: CatalogQueryParams): Promise<{
  store: WuiltStoreInfo;
  totalCount: number;
  products: StorefrontProduct[];
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const pageSize = Math.min(Math.max(params.pageSize ?? 24, 1), 100);
  const page = Math.max(params.page ?? 1, 1);

  const catalog = await fetchAllCatalogProducts();
  let filtered = catalog.products;

  if (params.category) {
    const catTarget = decodeURIComponent(params.category).trim().toLowerCase();
    filtered = filtered.filter((p) =>
      p.collections.some(
        (c) =>
          c.handle.trim().toLowerCase() === catTarget ||
          c.id === params.category
      )
    );
  }

  if (params.q?.trim()) {
    const needle = normalizeSearchText(params.q);
    filtered = filtered.filter((p) => {
      const haystack = normalizeSearchText(
        `${p.title} ${p.handle} ${p.shortDescription ?? ''}`
      );
      return haystack.includes(needle);
    });
  }

  if (typeof params.minPrice === 'number' && Number.isFinite(params.minPrice)) {
    filtered = filtered.filter(
      (p) => p.price !== null && p.price.amount >= params.minPrice!
    );
  }

  if (typeof params.maxPrice === 'number' && Number.isFinite(params.maxPrice)) {
    filtered = filtered.filter(
      (p) => p.price !== null && p.price.amount <= params.maxPrice!
    );
  }

  if (params.inStock) {
    filtered = filtered.filter((p) => p.inStock);
  }

  const sort = params.sort ?? 'default';
  if (sort === 'availability') {
    filtered = [...filtered].sort((a, b) => Number(b.inStock) - Number(a.inStock));
  } else if (sort === 'newest') {
    filtered = [...filtered].sort((a, b) => {
      const ta = a.createdAt ? Date.parse(a.createdAt) : 0;
      const tb = b.createdAt ? Date.parse(b.createdAt) : 0;
      return tb - ta;
    });
  } else if (sort === 'price_asc') {
    filtered = [...filtered].sort((a, b) => {
      const pa = a.price?.amount ?? Number.MAX_SAFE_INTEGER;
      const pb = b.price?.amount ?? Number.MAX_SAFE_INTEGER;
      return pa - pb;
    });
  } else if (sort === 'price_desc') {
    filtered = [...filtered].sort((a, b) => {
      const pa = a.price?.amount ?? -1;
      const pb = b.price?.amount ?? -1;
      return pb - pa;
    });
  }

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const offset = (page - 1) * pageSize;
  const paged = filtered.slice(offset, offset + pageSize);

  return {
    store: catalog.store,
    totalCount,
    products: paged,
    page,
    pageSize,
    totalPages,
  };
}

export async function fetchWuiltProductByHandle(
  handle: string
): Promise<StorefrontProduct | null> {
  const decodedHandle = decodeURIComponent(handle).trim();
  if (!decodedHandle) return null;

  const locale = process.env.WUILT_DEFAULT_LOCALE?.trim() || 'ar';
  const data = await wuiltGraphQL<ProductByHandleResponse>(
    PRODUCT_BY_HANDLE_QUERY,
    {
      storeId: getWuiltStoreId(),
      handle: decodedHandle,
      locale,
    }
  );

  const product = data.storeProductByHandle;
  if (!product || product.status !== 'ACTIVE' || !product.isVisible) {
    return null;
  }

  return normalizeProduct(product);
}
