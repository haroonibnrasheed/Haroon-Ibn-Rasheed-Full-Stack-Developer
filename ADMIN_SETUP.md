# HIR Admin setup

## 1. Configure the public site build

In GitHub → repository Settings → Secrets and variables → Actions:

- Add repository **Variable** `VITE_SUPABASE_URL` = the Supabase project URL.
- Add repository **Secret** `VITE_SUPABASE_PUBLISHABLE_KEY` = the project's publishable key (legacy anon key also works).
- Never add a service-role or secret key to GitHub Actions build variables or frontend code.

The deployment workflow uses these values at build time. After adding them, open Actions and rerun the latest deployment, or push a new commit.

## 2. Create the first administrator

In Supabase Dashboard → Authentication → Users, create the owner's account with the intended email and a strong password. Disable public signups if they are not needed.

Copy that user's UUID, then run this SQL in the Supabase SQL Editor:

```sql
insert into public.admin_users (user_id)
select id from auth.users
where email = 'YOUR_OWNER_EMAIL'
on conflict (user_id) do nothing;
```

Replace the email with the exact owner email. Only accounts explicitly added to `admin_users` can use the admin workspace. Do not insert arbitrary user IDs.

## 3. Open the admin dashboard

After the GitHub Pages deployment succeeds, open:

`https://haroonibnrasheed.github.io/Haroon-Ibn-Rasheed-Full-Stack-Developer/admin`

Sign in with the administrator account created above. The dashboard supports project create/edit/delete, publish/draft controls, contact message status management, and secure portfolio-media upload. Use **Set as profile image** after uploading your portrait.

## 4. GitHub Pages

In repository Settings → Pages, select **GitHub Actions** as the build and deployment source.

## 5. Database and security

The Supabase project has `admin_users`, `projects`, `contact_messages`, and `site_settings` tables with RLS enabled. Admin-only actions require a matching row in `admin_users`. Public visitors can only read published projects, submit contact messages, read the public profile image setting, and view public media.

No admin account has been pre-created. This is intentional: the owner must decide which email account receives administrative access.