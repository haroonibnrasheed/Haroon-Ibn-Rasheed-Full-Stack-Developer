# HIR — Haroon Ibn Rasheed Portfolio

Responsive React + Vite + TypeScript portfolio with a private Supabase-backed admin workspace.

## Local development

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` plus `VITE_SUPABASE_PUBLISHABLE_KEY` (or the legacy anon key).
4. Run `npm run dev`.

## Deployment

GitHub Actions builds and deploys `main` to GitHub Pages. In repository Settings → Pages, set the source to **GitHub Actions**. The configured base path is `/Haroon-Ibn-Rasheed-Full-Stack-Developer/`. The build creates a 404 fallback so the `/admin` route works on GitHub Pages.

Configure Actions repository variable `VITE_SUPABASE_URL` and Actions secret `VITE_SUPABASE_PUBLISHABLE_KEY`. Never expose a service-role key to frontend code.

## Admin workspace

The dashboard is available at `/admin`. It supports secure sign-in, project create/edit/delete, publish/draft status, contact inbox, and image uploads. Admin membership is allow-listed in `public.admin_users`; there is no public admin registration. Follow [ADMIN_SETUP.md](./ADMIN_SETUP.md) to configure the first owner account and deployment.

## Profile photo

The uploaded studio portrait is displayed in the homepage hero by default.

A placeholder exists at `public/images/profile-placeholder.svg`. The admin Media Library can upload a JPG, PNG, or WEBP portrait and set it as the public profile image.

## Supabase

Schema and RLS migration source: `supabase/migrations/202612280001_hir_portfolio_core.sql`. The connected Supabase project has the `admin_users`, `projects`, `contact_messages`, and `site_settings` tables, RLS policies, and a public `portfolio-media` bucket. Admin CRUD and media upload require an explicitly authorized Auth user.

## Content accuracy

Only confirmed personal details should be added to the portfolio. Project cards remain empty until real projects are entered; the journey timeline is a placeholder until milestones are supplied.
