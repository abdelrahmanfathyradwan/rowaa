import { NextRequest, NextResponse } from 'next/server';
import { fetchWuiltProducts } from '@/lib/wuilt-products';
import { WuiltApiError } from '@/lib/wuilt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function parseIntParam(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const first = Math.min(Math.max(parseIntParam(searchParams.get('first'), 20), 1), 100);
    const offset = Math.max(parseIntParam(searchParams.get('offset'), 0), 0);

    const result = await fetchWuiltProducts({ first, offset });

    return NextResponse.json({
      ok: true,
      store: result.store,
      pagination: {
        first,
        offset,
        count: result.products.length,
        totalCount: result.totalCount,
      },
      products: result.products,
    });
  } catch (error) {
    if (error instanceof WuiltApiError) {
      const status = error.statusCode >= 400 && error.statusCode < 600 ? error.statusCode : 502;
      return NextResponse.json({ ok: false, error: error.message }, { status });
    }

    return NextResponse.json(
      { ok: false, error: 'Unexpected integration error.' },
      { status: 502 }
    );
  }
}
