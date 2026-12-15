# Frontend — Next.js Storefront

Next.js 14 App Router (plain JavaScript), React Context cart persisted in
localStorage, hand-written responsive CSS.

```bash
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                     # http://localhost:3000
npm run build && npm start      # production
```

Pages: `/` home (featured products), `/products` (search + category filter),
`/products/[slug]` detail, `/cart`, `/checkout`, `/login`, `/register`,
`/orders` order history. If the Django API is offline the catalogue falls
back to sample data with a notice; auth/checkout/orders require the backend.
See the top-level README for the full demo flow.
