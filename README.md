# HIR — Haroon Ibn Rasheed Portfolio

React + Vite + TypeScript portfolio configured for GitHub Pages.

## Local development

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and publishable/anon key when ready.
4. Run `npm run dev`.

## Deployment

GitHub Actions builds and deploys `main` to GitHub Pages. In repository Settings → Pages, set the source to **GitHub Actions**. The configured project base path is `/Haroon-Ibn-Rasheed-Full-Stack-Developer/`.

## Profile image

Replace `public/images/profile-placeholder.svg` with the owner's approved portrait and update the image filename in `src/App.tsx` if using a different name.

## Backend status

The Supabase project was inspected and currently has no public tables. No database schema or production data was changed. Before enabling admin/contact CRUD, create and review tables, RLS policies, storage policies, and owner authorization. Never put a service-role key in frontend environment variables.

## Current scope

The public portfolio layout and optional Supabase read/contact integration are scaffolded. The secure admin dashboard, verified project CRUD, storage upload, database policies and deployment validation remain to be implemented.