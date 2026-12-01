# LatticeWorks

A small-batch 3D-printed fidget, desk-toy, and everyday-accessory storefront. Customers submit an order request and arrange **in-person pickup and payment**. There is no online checkout or payment processor.

## Features

- Responsive storefront with product cards and individual product detail pages.
- Cart, quantity controls, order estimate, and Netlify Forms order requests.
- Secure `/admin` dashboard using Supabase Auth.
- Admin tools to add/remove products, edit product details, upload product images, add/remove sections, and reorder sections.
- Supabase-backed catalog shared with all storefront visitors.

## Setup

1. Install dependencies with `pnpm install`.
2. Follow [`setup/SUPABASE.md`](setup/SUPABASE.md) and run [`setup/supabase.sql`](setup/supabase.sql).
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify environment variables.
4. Deploy. Open `/admin` and sign in with the admin account created in Supabase.

## Local development

```bash
pnpm install
pnpm dev
```

Use `netlify dev` to test Netlify Forms and Netlify Image CDN locally.

## Catalog

The starter catalog is in `src/data/catalog.ts`. Once Supabase is configured, the live catalog is loaded from the `store_content` row and managed through `/admin`. Product images uploaded from the dashboard are stored in the public `product-images` bucket; uploads are restricted to authenticated admins.
