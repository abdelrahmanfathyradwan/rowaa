import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  const configured = Boolean(process.env.WUILT_API_KEY && process.env.WUILT_STORE_ID);
  return NextResponse.json({
    app: 'rowaa-storefront',
    status: 'ok',
    wuiltCredentialsConfigured: configured,
    note: configured ? 'Credentials are present; use /api/products to test a read-only request.' : 'Add a newly rotated API key to .env.local before testing Wuilt.',
  });
}
