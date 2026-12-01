# LatticeWorks admin setup (one-time)

The admin uses Supabase Auth, a Postgres JSON catalog row, and Supabase Storage. The browser only receives the Supabase **anon** key; never put a service-role key in the website.

## 1. Create the Supabase project

1. Create a free project at https://supabase.com.
2. Open **SQL Editor** and run all SQL in `setup/supabase.sql`.
3. In **Authentication → Users**, create your admin user. Disable public sign-ups in Authentication settings so visitors cannot create admin accounts.
4. In **Project Settings → API**, copy the Project URL and anon/public key.

## 2. Configure Netlify

In your Netlify site, open **Site configuration → Environment variables** and add:

- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon/public key

Redeploy the site after adding them.

## 3. Use the dashboard

Visit `/admin`, sign in with the admin user, then add and remove products, add and reorder sections, edit section names/descriptions, and upload product images (up to 5 MB). Product and section changes are saved to Supabase and load on the public storefront.

## Notes

- Admin access is enforced by Supabase Auth and database/storage row-level security. Do not expose a service-role key.
- The storefront remains request-only: no online checkout or payment processor is installed.
- Product images are public so shoppers can see them; only signed-in admins can upload them.
