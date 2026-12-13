export function getStorefrontOrigin(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) {
    return explicit.startsWith('http')
      ? explicit.replace(/\/+$/, '')
      : `https://${explicit.replace(/\/+$/, '')}`;
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/\/+$/, '')}`;
  }

  const fallback = process.env.WUILT_STORE_DOMAIN?.trim();
  if (fallback) {
    return fallback.startsWith('http')
      ? fallback.replace(/\/+$/, '')
      : `https://${fallback.replace(/\/+$/, '')}`;
  }

  return 'http://localhost:3000';
}
