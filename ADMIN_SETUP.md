# HIR Account and Admin setup

## 1. Public account creation

The public website footer includes an **Account / Login** link. Visitors can create an account, sign in, request a password reset, and set a replacement password from the public `/account` page. Passwords are entered by the user and are never sent by email. Supabase sends an email confirmation link and a secure password-reset link.

The GitHub Pages site uses this production URL:

`https://haroonibnrasheed.github.io/Haroon-Ibn-Rasheed-Full-Stack-Developer/`

Configure Supabase Dashboard → Authentication → URL Configuration:

- **Site URL:** `https://haroonibnrasheed.github.io/Haroon-Ibn-Rasheed-Full-Stack-Developer/`
- **Redirect URLs:** add `https://haroonibnrasheed.github.io/Haroon-Ibn-Rasheed-Full-Stack-Developer/account`
- For local development, also add `http://localhost:5173/Haroon-Ibn-Rasheed-Full-Stack-Developer/account`

In Authentication → Sign In / Providers → Email, keep email/password sign-in enabled and enable **Confirm email**. A confirmation email is sent after signup. The account page passes its own URL as the signup and password-recovery redirect target.

For reliable production email delivery, configure a custom SMTP provider under Supabase Authentication settings. The built-in sender is rate-limited and intended primarily for testing.

## 2. Grant the site owner administrator access

First, create your account from the public website footer → **Account / Login** → **Sign up**. Confirm the email using the link Supabase sends you.

After the owner's email is verified, run this SQL in Supabase Dashboard → SQL Editor, replacing the email with the exact address used for signup:

```sql
insert into public.admin_users (user_id)
select id
from auth.users
where email = 'YOUR_OWNER_EMAIL'
on conflict (user_id) do nothing;
```

Only explicitly approved accounts in `admin_users` can open the private admin workspace. Do not automatically grant admin access to every public signup.

## 3. Open the admin dashboard

After the account is added to `admin_users`, open:

`https://haroonibnrasheed.github.io/Haroon-Ibn-Rasheed-Full-Stack-Developer/admin`

Sign in using the same email and password created on the public account page. The dashboard supports project create/edit/delete, publish/draft controls, contact message management, website settings, footer/content editing, and portfolio-media uploads.

## 4. GitHub Pages

In repository Settings → Pages, select **GitHub Actions** as the build and deployment source.

The GitHub Actions workflow already has this Supabase project's URL and public publishable key. Publishable keys are designed for browser use; database access is restricted by Row Level Security. Never add a service-role or secret key to frontend code.

## 5. Database and security

The Supabase project has `admin_users`, `projects`, `contact_messages`, and `site_settings` tables with RLS enabled. Admin-only actions require a matching row in `admin_users`. Public visitors can only read published projects, submit contact messages, read approved public settings, and view public media.

Public signup creates a normal authenticated account only. It does not give the user permission to manage the portfolio or access private messages.
