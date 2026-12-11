export type WuiltMoney = {
  amount: number;
  currencyCode: string;
};

export type WuiltProductImage = {
  id: string;
  src: string;
  altText: string | null;
  width?: number | null;
  height?: number | null;
};

export type WuiltSelectedOption = {
  option: {
    id: string;
    name: string;
  };
  value: {
    id: string;
    name: string;
  };
};

export type WuiltProductOption = {
  id: string;
  name: string;
  position: number;
  values: Array<{
    id: string;
    name: string;
  }>;
};

export type WuiltProductVariant = {
  id: string;
  title: string;
  sku: string | null;
  price: WuiltMoney | null;
  compareAtPrice: WuiltMoney | null;
  quantity: number | null;
  trackQuantity: boolean;
  selectedOptions?: WuiltSelectedOption[];
};

export type WuiltProductSeo = {
  title: string | null;
  description: string | null;
};

export type WuiltCollectionRef = {
  id: string;
  title: string;
  handle: string;
};

export type WuiltCollection = {
  id: string;
  title: string;
  handle: string;
  description: string | null;
  productsCount: number;
  image: WuiltProductImage | null;
};

export type WuiltProductNode = {
  id: string;
  title: string;
  handle: string;
  status: string;
  isVisible: boolean;
  createdAt?: string | null;
  shortDescription: string | null;
  descriptionHtml: string | null;
  images: WuiltProductImage[];
  variants: {
    nodes: WuiltProductVariant[];
  };
  collections?: {
    nodes: WuiltCollectionRef[];
  } | null;
  options?: WuiltProductOption[];
  seo?: WuiltProductSeo | null;
};

export type WuiltStoreInfo = {
  id: string;
  name: string;
};

export type StorefrontVariant = WuiltProductVariant & {
  label: string;
  inStock: boolean;
};

export type StorefrontProduct = {
  id: string;
  title: string;
  handle: string;
  status: string;
  isVisible: boolean;
  createdAt: string | null;
  shortDescription: string | null;
  descriptionHtml: string | null;
  images: WuiltProductImage[];
  price: WuiltMoney | null;
  compareAtPrice: WuiltMoney | null;
  inStock: boolean;
  totalQuantity: number | null;
  variants: StorefrontVariant[];
  collections: WuiltCollectionRef[];
  options: WuiltProductOption[];
  seo: WuiltProductSeo | null;
};

export type CatalogSortOption =
  | 'default'
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'availability';

export type CatalogQueryParams = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: CatalogSortOption;
  page?: number;
  pageSize?: number;
};

export type WuiltProductsResult = {
  store: WuiltStoreInfo;
  totalCount: number;
  products: StorefrontProduct[];
};

export type WuiltCartError = {
  code: string;
  params?: {
    message?: string | null;
    resourceId?: string | null;
    requestedQuantity?: number | null;
    availableQuantity?: number | null;
  } | null;
};

export type WuiltCartReceipt = {
  subtotal: WuiltMoney;
  discount: WuiltMoney;
  shipping: WuiltMoney;
  tax: WuiltMoney;
  total: WuiltMoney;
};

export type WuiltCartItemNode = {
  id: string;
  quantity: number;
  price: WuiltMoney;
  totalPrice: WuiltMoney;
  product?: {
    id: string;
    title: string;
    handle: string;
    images?: WuiltProductImage[];
  } | null;
  variant?: {
    id: string;
    title?: string | null;
    sku?: string | null;
    price?: WuiltMoney | null;
    compareAtPrice?: WuiltMoney | null;
    quantity?: number | null;
    trackQuantity?: boolean;
    image?: WuiltProductImage | null;
    selectedOptions?: WuiltSelectedOption[];
  } | null;
};

export type WuiltCartNode = {
  id: string;
  sessionId: string;
  status: string;
  cartStep: string;
  items: WuiltCartItemNode[];
  receipt: WuiltCartReceipt;
  cartErrors?: WuiltCartError[];
};

export type StorefrontCartItem = {
  id: string;
  variantId: string;
  productId: string | null;
  title: string;
  handle: string | null;
  variantLabel: string | null;
  image: WuiltProductImage | null;
  quantity: number;
  unitPrice: WuiltMoney;
  totalPrice: WuiltMoney;
  maxQuantity: number | null;
};

export type StorefrontCart = {
  id: string;
  status: string;
  cartStep: string;
  totalQuantity: number;
  items: StorefrontCartItem[];
  receipt: WuiltCartReceipt;
  warnings: string[];
  checkoutUrl: string | null;
};
