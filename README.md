# ROWAA Custom Storefront

A separate Next.js storefront for ROWAA. Wuilt remains the commerce engine. The API key is only read by server-side code and must never be exposed to browser code.

## Requirements

- Node.js 20.9+ (recommended current LTS)
- A newly rotated Wuilt API key (the previously pasted full-permission key should be revoked)
- Wuilt Store ID

## Setup

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` and set `WUILT_API_KEY` to the newly rotated key. Do not commit this file or paste the key into chat.

```bash
npm run dev
```

Open:

- `http://localhost:3000` — initial storefront shell
- `http://localhost:3000/api/health` — local configuration check
- `http://localhost:3000/api/products` — read-only Wuilt products query

## Current integration scope

Milestone 1 starts with a read-only products request. The query uses only the fields shown in Wuilt's official Store ID guide (`id`, `title`, `handle`, `status`). We will expand product details only after confirming the live schema response.

Cart operations are deliberately not enabled yet. Before enabling them, verify session persistence, variant IDs, cart response shape, and the exact checkout URL for ROWAA. No live store settings, products, orders, payment, shipping, or inventory are modified by this starter.

## Security

- `WUILT_API_KEY` is accessed only from `src/lib/wuilt.ts`, which imports `server-only`.
- Never prefix the key with `NEXT_PUBLIC_`.
- Rotate the exposed key in Wuilt before connecting this project.
- Keep `.env.local` out of Git.
