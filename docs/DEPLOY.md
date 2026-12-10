# Deploying to production

The web app is a static site on **Cloudflare Pages** (free), connected directly to the GitHub
repository: every push to `main` builds and deploys automatically, and every other branch gets a
preview URL. Security headers (CSP, HSTS, frame-ancestors…) come from `apps/web/public/_headers`.

The public Supabase settings used by the production build are in `apps/web/.env.production`. They
are safe to commit: the publishable key only allows what row-level security allows. **Never** put
a secret or service-role key there.

## One-time setup

### 1. Create the Pages project

1. Cloudflare dashboard → **Compute → Workers & Pages** → **Create application**.
2. Choose the **Pages** tab (or the link "Looking to deploy Pages? Get started") →
   **Import an existing Git repository** → **Connect GitHub**, and allow Cloudflare access to the
   `FitMe` repository only.
3. Select `FitMe` → **Begin setup**, and fill in:

   | Setting                | Value                |
   | ---------------------- | -------------------- |
   | Project name           | `fitme`              |
   | Production branch      | `main`               |
   | Framework preset       | None                 |
   | Build command          | `npm run build:prod` |
   | Build output directory | `apps/web/dist`      |
   | Root directory         | _(leave empty)_      |

   Under **Environment variables**, add `NODE_VERSION` = `22`.

4. **Save and Deploy**. When it finishes, the site is at `https://fitme.pages.dev` (Cloudflare adds
   a suffix if that name is taken; the real URL is shown on the project page).

### 2. Supabase auth URLs

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL:** your production URL, e.g. `https://fitme.pages.dev`
- **Redirect URLs:** keep `http://localhost:5173/**` and add `https://fitme.pages.dev/**`
  (use your real URL).

Without this, the link in confirmation emails sends people to the wrong place.

### 3. Email (before inviting real users)

Supabase's built-in sender allows only a few emails per hour. Set up custom SMTP (for example
Resend) in **Authentication → Emails → SMTP Settings**.

## Custom domain (optional)

Workers & Pages → `fitme` → **Custom domains**. Then add the new domain to the Supabase Site URL
and Redirect URLs. The CSP in `_headers` allows any `*.supabase.co` project, so no header change is
needed.

## Rolling back

Workers & Pages → `fitme` → **Deployments** → choose an earlier deployment → **Rollback to this
deployment**.
