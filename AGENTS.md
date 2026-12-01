# LatticeWorks project notes

- Storefront is for safe 3D-printed fidgets, desk toys, and everyday accessories only. Do not add projectile-launching products, weapon replicas, or knife-like products.
- Payments are in person only. Do not add online checkout or payment processing.
- `src/data/catalog.ts` contains the starter catalog and shared types. Live catalog data is loaded through `src/lib/liveCatalog.ts`.
- `/admin` uses Supabase Auth, Postgres Row Level Security, and Supabase Storage. Never put a Supabase service-role key in client code.
- Run `pnpm typecheck`, `pnpm test`, and `pnpm build` before deployment.
- See `setup/SUPABASE.md` for one-time backend setup.
