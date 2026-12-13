import { NextRequest, NextResponse } from 'next/server';
import {
  attachCartSessionCookie,
  resolveCartSession,
} from '@/lib/cart-session';
import { verifySameOriginRequest } from '@/lib/csrf';
import { LOCALE_COOKIE, normalizeLocale } from '@/lib/i18n';
import {
  addWuiltCartItem,
  createFreshWuiltCart,
  fetchWuiltCart,
  replaceWuiltCartItem,
  updateWuiltCartItem,
} from '@/lib/wuilt-cart';
import { WuiltApiError } from '@/lib/wuilt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function handleCartError(error: unknown) {
  if (error instanceof WuiltApiError) {
    const status =
      error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 502;
    const code = error.graphqlErrors?.[0]?.code;
    return NextResponse.json(
      { ok: false, error: error.message, ...(code ? { code } : {}) },
      { status }
    );
  }
  return NextResponse.json(
    { ok: false, error: 'حدث خطأ غير متوقع أثناء معالجة السلة.' },
    { status: 502 }
  );
}

export async function GET(request: NextRequest) {
  try {
    const { sessionId: initialSessionId, isNew } = resolveCartSession(request);
    const locale = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    const { cart, sessionId } = await fetchWuiltCart(initialSessionId, locale);

    const response = NextResponse.json({ ok: true, cart });
    if (isNew || sessionId !== initialSessionId) {
      attachCartSessionCookie(response, sessionId);
    }
    return response;
  } catch (error) {
    return handleCartError(error);
  }
}

export async function POST(request: NextRequest) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      variantId?: unknown;
      quantity?: unknown;
      replace?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json(
        { ok: false, error: 'بيانات الطلب غير صالحة.' },
        { status: 400 }
      );
    }

    const { sessionId: initialSessionId, isNew } = resolveCartSession(request);
    const locale = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    const qty = typeof body.quantity === 'number' ? body.quantity : 1;

    if (body.replace === true) {
      const { cart, sessionId } = await replaceWuiltCartItem(
        initialSessionId,
        String(body.variantId ?? ''),
        qty,
        locale
      );
      const response = NextResponse.json({ ok: true, cart });
      if (isNew || sessionId !== initialSessionId) {
        attachCartSessionCookie(response, sessionId);
      }
      return response;
    }

    const cart = await addWuiltCartItem(
      initialSessionId,
      String(body.variantId ?? ''),
      qty,
      locale
    );

    const response = NextResponse.json({ ok: true, cart });
    if (isNew) {
      attachCartSessionCookie(response, initialSessionId);
    }
    return response;
  } catch (error) {
    return handleCartError(error);
  }
}

export async function PATCH(request: NextRequest) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      variantId?: unknown;
      quantity?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json(
        { ok: false, error: 'بيانات الطلب غير صالحة.' },
        { status: 400 }
      );
    }

    const { sessionId, isNew } = resolveCartSession(request);
    const locale = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value);
    const cart = await updateWuiltCartItem(
      sessionId,
      String(body.variantId ?? ''),
      Number(body.quantity),
      locale
    );

    const response = NextResponse.json({ ok: true, cart });
    if (isNew) {
      attachCartSessionCookie(response, sessionId);
    }
    return response;
  } catch (error) {
    return handleCartError(error);
  }
}

export async function DELETE(request: NextRequest) {
  if (!verifySameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      variantId?: unknown;
      reset?: unknown;
    } | null;
    const locale = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value);

    if (body?.reset === true || request.nextUrl.searchParams.get('reset') === '1') {
      const { cart, sessionId } = await createFreshWuiltCart(locale);
      const response = NextResponse.json({ ok: true, cart });
      attachCartSessionCookie(response, sessionId);
      return response;
    }

    const variantId =
      body?.variantId ?? request.nextUrl.searchParams.get('variantId') ?? '';

    const { sessionId, isNew } = resolveCartSession(request);
    const cart = await updateWuiltCartItem(sessionId, String(variantId), 0, locale);

    const response = NextResponse.json({ ok: true, cart });
    if (isNew) {
      attachCartSessionCookie(response, sessionId);
    }
    return response;
  } catch (error) {
    return handleCartError(error);
  }
}
