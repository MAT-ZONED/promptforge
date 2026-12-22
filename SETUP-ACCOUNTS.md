# Turning on accounts and the AI trial

Accounts stay off until the three Supabase values below are set, so the site works normally while you do this.
Treat every key like a password: put it only where a step says, never in chat, email or GitHub.

`YOUR-SITE` below means your live address, e.g. `something.vercel.app`.

## 1. Create the database (Supabase, free)

1. Sign up at https://supabase.com and create a project. Pick the region nearest your visitors.
2. Open **SQL Editor**, paste everything from [`supabase/schema.sql`](supabase/schema.sql) and press **Run**.
3. Open **Authentication → URL Configuration**:
   - **Site URL**: `https://YOUR-SITE`
   - **Redirect URLs**: add `https://YOUR-SITE/auth/callback`

## 2. Allow Google sign-in (Google Cloud, free)

1. In Supabase, open **Authentication → Sign In / Providers → Google** and copy the **Callback URL** shown there.
2. At https://console.cloud.google.com/auth/overview, create a project and fill in the app name and your email. For **Audience**, choose **External**.
3. Open **Clients → Create client → Web application**:
   - **Authorized JavaScript origins**: `https://YOUR-SITE`
   - **Authorized redirect URIs**: the Callback URL from step 1
4. Copy the **Client ID** and **Client secret** into the Supabase Google page, switch Google on and save.
5. Under **Branding**, set the home page to `https://YOUR-SITE`, the privacy policy to `https://YOUR-SITE/privacy`, and save. Skip the logo: adding one means waiting for Google's review.
6. Under **Audience**, press **Publish app**. Until then, only test users you list can sign in.

## 3. Add the values to Vercel

In **Settings → Environment Variables**, for **Production**:

| Name | Where to find it |
| --- | --- |
| `SUPABASE_URL` | Supabase project → **Connect** |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase → **Settings → API Keys**, starts with `sb_publishable_` |
| `SUPABASE_SECRET_KEY` | Same page, starts with `sb_secret_` |
| `ANTHROPIC_API_KEY` | https://platform.claude.com → **API keys** |

Then open **Deployments**, press **⋯** on the newest one and choose **Redeploy**.

## 4. Check it

Sign in on the live site. The header should say **5 AI left**, and drop to 4 after one improvement.

## Good to know

- **Trial size:** `TRIAL_PROMPTS` in `src/config/trial.ts`.
- **Daily cap:** the whole site stops using the AI after 200 prompts a day (UTC). Change it with `AI_DAILY_LIMIT`.
- **Who wants to pay:** the `upgrade_interest` table in Supabase lists everyone who pressed **Get more prompts**.
- **Give someone their trial back:** delete their row in `ai_usage`.
- **Email sign-in** is off. Supabase's built-in email only reaches your own team, so connect an email service under **Authentication → Emails → SMTP** first, then set `EMAIL_SIGN_IN` to `on`.
- **Privacy policy:** `src/app/privacy/page.tsx`, with the contact address in `src/config/site.ts`. Update it if you change what the site collects.
