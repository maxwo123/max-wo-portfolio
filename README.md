# Max Wo

Portfolio for Max Wo: research projects, chiral Feng ligand synthesis, and customer discovery for life sciences. The resume remains available as a PDF download.

## Local development

```bash
npm install
npm run dev
```

The site runs at `http://127.0.0.1:4173`. The resume PDF is served from `/Max_Wo_Resume.pdf`.

Edit Mode is available at `/edit`. Local development still uses `ADMIN_PASSWORD` and `data/content.json`. Production on Vercel uses the serverless routes in `api/` and Supabase.

## Production build

```bash
npm run build
npm run preview
```

## Vercel + Supabase

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
2. Store the same write secret in the database:

```sql
insert into public.portfolio_write_auth (id, secret)
values ('default', 'YOUR_SUPABASE_WRITE_SECRET')
on conflict (id) do update set secret = excluded.secret;
```

3. Set these Vercel environment variables:
   - `ADMIN_PASSWORD`
   - `SUPABASE_URL`
   - `SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_WRITE_SECRET`

Vercel builds with `npm run build` and serves the Vite `dist` output. `/api/*` is handled by the serverless functions. Other app routes rewrite to `index.html`.
