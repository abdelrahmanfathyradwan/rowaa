import { NextRequest, NextResponse } from 'next/server';
import { queryCatalogProducts } from '@/lib/wuilt-products';
import { WuiltApiError } from '@/lib/wuilt';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get('q')?.trim() || '';
    if (!q) {
      return NextResponse.json({ ok: true, count: 0, products: [] });
    }

    const result = await queryCatalogProducts({
      q,
      page: 1,
      pageSize: 6,
    });

    return NextResponse.json({
      ok: true,
      count: result.totalCount,
      products: result.products.map((p) => ({
        id: p.id,
        title: p.title,
        handle: p.handle,
        price: p.price,
        inStock: p.inStock,
        image: p.images[0] ?? null,
      })),
    });
  } catch (error) {
    const message =
      error instanceof WuiltApiError ? error.message : 'Search failed.';
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
