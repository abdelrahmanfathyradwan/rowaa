import 'server-only';
import { getWuiltStoreId, wuiltGraphQL, WuiltApiError } from '@/lib/wuilt';
import { createWuiltSessionId } from '@/lib/cart-session';
import { getVariantDisplayLabel } from '@/lib/format';
import type {
  StorefrontCart,
  StorefrontCartItem,
  WuiltCartError,
  WuiltCartNode,
} from '@/types/wuilt';

const CART_FIELDS = /* GraphQL */ `
  id
  sessionId
  status
  cartStep
  items {
    ... on CartSimpleItem {
      id
      quantity
      price {
        amount
        currencyCode
      }
      totalPrice {
        amount
        currencyCode
      }
      product {
        id
        title
        handle
        images {
          id
          src
          altText
        }
      }
      variant {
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
        image {
          id
          src
          altText
        }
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
  receipt {
    subtotal {
      amount
      currencyCode
    }
    discount {
      amount
      currencyCode
    }
    shipping {
      amount
      currencyCode
    }
    tax {
      amount
      currencyCode
    }
    total {
      amount
      currencyCode
    }
  }
  cartErrors {
    code
    params {
      message
      resourceId
      requestedQuantity
      availableQuantity
    }
  }
`;

const GET_CART_QUERY = /* GraphQL */ `
  query RowaaGetCart($storeId: ID!) {
    customerQueries(storeId: $storeId) {
      cart {
        ${CART_FIELDS}
      }
    }
  }
`;

const ADD_TO_CART_MUTATION = /* GraphQL */ `
  mutation RowaaAddToCart($storeId: ID!, $item: SimpleItemInput!) {
    customerActions(storeId: $storeId) {
      cart {
        addSimpleItem(item: $item) {
          ${CART_FIELDS}
        }
      }
    }
  }
`;

const UPDATE_CART_ITEM_MUTATION = /* GraphQL */ `
  mutation RowaaUpdateCartItem($storeId: ID!, $item: SimpleItemInput!) {
    customerActions(storeId: $storeId) {
      cart {
        updateSimpleItem(item: $item) {
          ${CART_FIELDS}
        }
      }
    }
  }
`;

const REPLACE_CART_ITEM_MUTATION = /* GraphQL */ `
  mutation RowaaReplaceCartItem($storeId: ID!, $item: SimpleItemInput!) {
    customerActions(storeId: $storeId) {
      cart {
        replaceCartItemsWithSimpleItem(item: $item) {
          ${CART_FIELDS}
        }
      }
    }
  }
`;

type GetCartResponse = {
  customerQueries?: {
    cart?: WuiltCartNode | null;
  };
};

type AddToCartResponse = {
  customerActions?: {
    cart?: {
      addSimpleItem?: WuiltCartNode | null;
    };
  };
};

type UpdateCartResponse = {
  customerActions?: {
    cart?: {
      updateSimpleItem?: WuiltCartNode | null;
    };
  };
};

type ReplaceCartResponse = {
  customerActions?: {
    cart?: {
      replaceCartItemsWithSimpleItem?: WuiltCartNode | null;
    };
  };
};

function buildCheckoutUrl(
  cartId: string,
  itemCount: number,
  locale?: 'ar' | 'en'
): string | null {
  if (!cartId || itemCount === 0) return null;
  const domain = process.env.WUILT_STORE_DOMAIN?.trim();
  if (!domain) return null;

  const cleanDomain = domain.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const resolvedLocale = locale || process.env.WUILT_DEFAULT_LOCALE?.trim() || 'ar';
  return `https://${cleanDomain}/${resolvedLocale}/checkout/${encodeURIComponent(cartId)}`;
}

function formatCartWarnings(errors: WuiltCartError[] | undefined): string[] {
  if (!errors?.length) return [];
  return errors
    .filter((err) => err.code !== 'INVALID_SHIPPING_RATE')
    .map((err) => {
      if (err.params?.message) return err.params.message;
      if (
        typeof err.params?.availableQuantity === 'number' &&
        typeof err.params?.requestedQuantity === 'number'
      ) {
        return `الكمية المتوفرة حالياً هي ${err.params.availableQuantity} بدلاً من ${err.params.requestedQuantity}.`;
      }
      return `تنبيه السلة: ${err.code}`;
    });
}

function normalizeCart(raw: WuiltCartNode, locale?: 'ar' | 'en'): StorefrontCart {
  const items: StorefrontCartItem[] = (raw.items ?? [])
    .filter((item) => Boolean(item?.id && item?.variant?.id))
    .map((item, idx) => {
      const variant = item.variant!;
      const label = getVariantDisplayLabel(
        {
          id: variant.id,
          title: variant.title ?? '',
          sku: variant.sku ?? null,
          price: variant.price ?? item.price,
          compareAtPrice: variant.compareAtPrice ?? null,
          quantity: variant.quantity ?? null,
          trackQuantity: Boolean(variant.trackQuantity),
          selectedOptions: variant.selectedOptions,
        },
        idx,
        'ar'
      );

      const image = variant.image?.src
        ? variant.image
        : item.product?.images?.[0] ?? null;

      return {
        id: item.id,
        variantId: variant.id,
        productId: item.product?.id ?? null,
        title: item.product?.title ?? 'منتج',
        handle: item.product?.handle ?? null,
        variantLabel: label === 'العبوة القياسية' ? null : label,
        image,
        quantity: item.quantity,
        unitPrice: item.price,
        totalPrice: item.totalPrice,
        maxQuantity:
          variant.trackQuantity && typeof variant.quantity === 'number'
            ? variant.quantity
            : null,
      };
    });

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: raw.id,
    status: raw.status,
    cartStep: raw.cartStep,
    totalQuantity,
    items,
    receipt: raw.receipt,
    warnings: formatCartWarnings(raw.cartErrors),
    checkoutUrl: buildCheckoutUrl(raw.id, items.length, locale),
  };
}

export function validateVariantId(variantId: unknown): string {
  if (typeof variantId !== 'string' || !/^ProductVariant_[a-zA-Z0-9_-]+$/.test(variantId.trim())) {
    throw new WuiltApiError('معرّف الخيار (Variant ID) غير صالح.', 400);
  }
  return variantId.trim();
}

export function validateQuantity(quantity: unknown, min = 1, max = 99): number {
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < min || quantity > max) {
    throw new WuiltApiError(`الكمية يجب أن تكون رقماً صحيحاً بين ${min} و ${max}.`, 400);
  }
  return quantity;
}

export async function fetchWuiltCart(
  sessionId: string,
  locale?: 'ar' | 'en'
): Promise<{
  cart: StorefrontCart;
  sessionId: string;
}> {
  const storeId = getWuiltStoreId();
  const data = await wuiltGraphQL<GetCartResponse>(
    GET_CART_QUERY,
    { storeId },
    { headers: { sessionid: sessionId } }
  );

  const rawCart = data.customerQueries?.cart;
  if (!rawCart || (rawCart.status && rawCart.status !== 'ACTIVE')) {
    // Session expired or cart already checked out; issue a fresh session
    const freshSessionId = createWuiltSessionId();
    const freshData = await wuiltGraphQL<GetCartResponse>(
      GET_CART_QUERY,
      { storeId },
      { headers: { sessionid: freshSessionId } }
    );
    const freshCart = freshData.customerQueries?.cart;
    if (!freshCart) {
      throw new WuiltApiError('تعذر تهيئة سلة التسوق.', 502);
    }
    return { cart: normalizeCart(freshCart, locale), sessionId: freshSessionId };
  }

  return { cart: normalizeCart(rawCart, locale), sessionId };
}

function isCartReservedError(error: unknown): boolean {
  if (!(error instanceof WuiltApiError)) return false;
  if (error.message.includes('CART_IS_RESERVED')) return true;
  return Boolean(
    error.graphqlErrors?.some(
      (e) => e.message?.includes('CART_IS_RESERVED') || e.code === 'CART_IS_RESERVED'
    )
  );
}

function makeReservedCartError(locale?: 'ar' | 'en'): WuiltApiError {
  const message =
    locale === 'en'
      ? 'This bag is currently reserved for an active checkout. Complete the current order or start a new bag.'
      : 'هذه السلة محجوزة حالياً لأنك بدأت إتمام الطلب في صفحة الدفع. يمكنك إكمال الطلب الحالي أو بدء سلة جديدة.';
  return new WuiltApiError(message, 409, [{ message, code: 'CART_IS_RESERVED' }]);
}

export async function createFreshWuiltCart(locale?: 'ar' | 'en'): Promise<{
  cart: StorefrontCart;
  sessionId: string;
}> {
  const storeId = getWuiltStoreId();
  const freshSessionId = createWuiltSessionId();
  const freshData = await wuiltGraphQL<GetCartResponse>(
    GET_CART_QUERY,
    { storeId },
    { headers: { sessionid: freshSessionId } }
  );
  const freshCart = freshData.customerQueries?.cart;
  if (!freshCart) {
    throw new WuiltApiError('تعذر تهيئة سلة التسوق.', 502);
  }
  return { cart: normalizeCart(freshCart, locale), sessionId: freshSessionId };
}

export async function addWuiltCartItem(
  sessionId: string,
  variantId: string,
  quantity: number,
  locale?: 'ar' | 'en'
): Promise<StorefrontCart> {
  const validVariantId = validateVariantId(variantId);
  const validQuantity = validateQuantity(quantity, 1, 99);

  let data: AddToCartResponse;
  try {
    data = await wuiltGraphQL<AddToCartResponse>(
      ADD_TO_CART_MUTATION,
      {
        storeId: getWuiltStoreId(),
        item: { variantId: validVariantId, quantity: validQuantity },
      },
      { headers: { sessionid: sessionId } }
    );
  } catch (error) {
    if (isCartReservedError(error)) throw makeReservedCartError(locale);
    throw error;
  }

  const rawCart = data.customerActions?.cart?.addSimpleItem;
  if (!rawCart) {
    throw new WuiltApiError('تعذر إضافة المنتج إلى السلة.', 502);
  }

  return normalizeCart(rawCart, locale);
}

export async function updateWuiltCartItem(
  sessionId: string,
  variantId: string,
  quantity: number,
  locale?: 'ar' | 'en'
): Promise<StorefrontCart> {
  const validVariantId = validateVariantId(variantId);
  const validQuantity = validateQuantity(quantity, 0, 99);

  let data: UpdateCartResponse;
  try {
    data = await wuiltGraphQL<UpdateCartResponse>(
      UPDATE_CART_ITEM_MUTATION,
      {
        storeId: getWuiltStoreId(),
        item: { variantId: validVariantId, quantity: validQuantity },
      },
      { headers: { sessionid: sessionId } }
    );
  } catch (error) {
    if (isCartReservedError(error)) throw makeReservedCartError(locale);
    throw error;
  }

  const rawCart = data.customerActions?.cart?.updateSimpleItem;
  if (!rawCart) {
    throw new WuiltApiError('تعذر تحديث السلة.', 502);
  }

  return normalizeCart(rawCart, locale);
}

export async function replaceWuiltCartItem(
  sessionId: string,
  variantId: string,
  quantity: number,
  locale?: 'ar' | 'en'
): Promise<{ cart: StorefrontCart; sessionId: string }> {
  const validVariantId = validateVariantId(variantId);
  const validQuantity = validateQuantity(quantity, 1, 99);
  const storeId = getWuiltStoreId();

  let activeSessionId = sessionId;
  let data: ReplaceCartResponse;
  try {
    data = await wuiltGraphQL<ReplaceCartResponse>(
      REPLACE_CART_ITEM_MUTATION,
      {
        storeId,
        item: { variantId: validVariantId, quantity: validQuantity },
      },
      { headers: { sessionid: activeSessionId } }
    );
  } catch (error) {
    if (!isCartReservedError(error)) throw error;
    // Rotate to a fresh session automatically for Buy Now if previous cart was reserved
    activeSessionId = createWuiltSessionId();
    data = await wuiltGraphQL<ReplaceCartResponse>(
      REPLACE_CART_ITEM_MUTATION,
      {
        storeId,
        item: { variantId: validVariantId, quantity: validQuantity },
      },
      { headers: { sessionid: activeSessionId } }
    );
  }

  const rawCart = data.customerActions?.cart?.replaceCartItemsWithSimpleItem;
  if (!rawCart) {
    throw new WuiltApiError('تعذر تجهيز الطلب المباشر.', 502);
  }

  return {
    cart: normalizeCart(rawCart, locale),
    sessionId: activeSessionId,
  };
}
