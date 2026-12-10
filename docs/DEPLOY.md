# Deploying to production

The web app is a static site hosted on **Cloudflare Pages** (free plan). Every push to `main` runs
CI; when CI passes, `.github/workflows/deploy.yml` builds `apps/web` and deploys it. Security
headers (CSP, HSTS, frame-ancestors…) come from `apps/web/public/_headers`.

The public Supabase settings used by the production build are in `apps/web/.env.production`. They
are safe to commit: the publishable key only allows what row-level security allows. **Never** put
a secret or service-role key there.

## One-time setup

### 1. Cloudflare account and API token

1. Sign up at <https://dash.cloudflare.com/sign-up> (free).
2. Copy your **Account ID**: Cloudflare dashboard → _Workers & Pages_ → it is shown on the right
   side (or in the URL: `dash.cloudflare.com/<account-id>/...`).
3. Create an API token: <https://dash.cloudflare.com/profile/api-tokens> → **Create Token** →
   **Create Custom Token**:
   - Permissions: **Account → Cloudflare Pages → Edit**
   - Account resources: your account
   - Create it and copy the token (shown once).

### 2. GitHub repository secrets

GitHub → the repository → **Settings → Secrets and variables → Actions → New repository secret**:

| Name                    | Value                   |
| ----------------------- | ----------------------- |
| `CLOUDFLARE_API_TOKEN`  | the token from step 1.3 |
| `CLOUDFLARE_ACCOUNT_ID` | the account ID from 1.2 |

### 3. First deploy

GitHub → **Actions → Deploy → Run workflow** (branch `main`). The workflow creates the Pages
project `fitme` on first run. When it finishes, the production URL is shown on the run's summary
page, usually `https://fitme.pages.dev` (Cloudflare adds a suffix if that name is taken).

From then on, every push to `main` that passes CI deploys automatically.

### 4. Supabase auth URLs

Supabase dashboard → **Authentication → URL Configuration**:

- **Site URL:** your production URL, e.g. `https://fitme.pages.dev`
- **Redirect URLs:** keep `http://localhost:5173/**` for development and add
  `https://fitme.pages.dev/**` (use your real URL).

Without this, the link in confirmation emails sends people to the wrong place.

### 5. Email (before inviting real users)

Supabase's built-in sender allows only a few emails per hour. Set up custom SMTP (for example
Resend) in **Authentication → Emails → SMTP Settings**.

## Custom domain (optional)

Cloudflare dashboard → Workers & Pages → `fitme` → **Custom domains**. Then add the new domain to
the Supabase Site URL and Redirect URLs. The CSP in `_headers` allows any `*.supabase.co` project,
so no header change is needed.

## Rolling back

Cloudflare dashboard → Workers & Pages → `fitme` → **Deployments** → pick an earlier deployment →
**Rollback to this deployment**.
