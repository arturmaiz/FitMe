# Deploying to production

The web app is a static site on **Vercel**, connected to the GitHub repository: every push to
`main` deploys to production, and every other branch gets a preview URL. Build settings, page
routing and security headers (CSP, HSTS, frame-ancestors…) are in `vercel.json` at the repo root.

The public Supabase settings used by the production build are in `apps/web/.env.production`. They
are safe to commit: the publishable key only allows what row-level security allows. **Never** put
a secret or service-role key there.

> Vercel's free Hobby plan is for non-commercial use. Before charging users (the Premium tier),
> move the project to Vercel Pro or to another host.

## One-time setup

### 1. Import the project

1. <https://vercel.com/new> → under **Import Git Repository**, choose `FitMe` → **Import**.
   (If it is not listed: **Adjust GitHub App Permissions** and give Vercel access to the repo.)
2. **Root Directory:** keep `./` (the repository root, **not** `apps/web`). Everything else is read
   from `vercel.json`, so leave the build settings alone.
3. **Deploy**. The production URL is shown when it finishes, e.g. `https://fitme-xxxx.vercel.app`.

### 2. Supabase auth URLs

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL:** your production URL.
- **Redirect URLs:** keep `http://localhost:5173/**` and add `https://<your-production-url>/**`.

Without this, the link in confirmation emails sends people to the wrong place.

### 3. Email (before inviting real users)

Supabase's built-in sender allows only a few emails per hour. Set up custom SMTP (for example
Resend) in **Authentication → Emails → SMTP Settings**.

## Custom domain (optional)

Vercel → project → **Settings → Domains**. Then add the new domain to the Supabase Site URL and
Redirect URLs. The CSP allows any `*.supabase.co` project, so no header change is needed.

## Rolling back

Vercel → project → **Deployments** → choose an earlier production deployment → **Promote to
Production** (or **Instant Rollback**).

## Google sign-in

In Google Auth Platform, set the consent screen name to FitMe. Create a Web application
client with the authorized redirect URI shown in Supabase Auth → Providers → Google
(`https://<project-ref>.supabase.co/auth/v1/callback`). Enable Google there and save the
client ID and secret in Supabase only.

In Supabase Auth → URL Configuration, allow `https://fit-me-weld.vercel.app/sign-in`
and the equivalent URL for each trusted development or custom origin. Keep the root
redirect for email confirmations. The existing PKCE client handles the code exchange.
Test both auth screens, cancellation, first-time onboarding and returning users.
