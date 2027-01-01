# Supabase migrations

Schema changes happen only through SQL files in `migrations/` (AD-13): never through the dashboard. They are applied to `dev` (`excel-practice-dev`, `krfkxropldheqhbqtkfo`) first, then to `prod` (`excel-practice-prod`, `njkftlwsfpggrciyrwim`).

## Writing a migration

1. Name it `<YYYYMMDDHHMMSS>_<snake_case>.sql` with a version later than every existing file.
2. End it by setting the schema version to its own version, so `/health` shows it:

   ```sql
   update public.app_meta
     set value = '<version>', updated_at = now()
     where key = 'schema_version';
   ```

   `src/adapters/supabase/migrations.test.ts` fails if a file does not mention its own version and `schema_version`.
3. Every new table: RLS on, owner-only policies, no grants beyond what the policies need (AD-9).

## Applying it

- **Supabase CLI** (2.121.x, from a machine that reaches `*.supabase.co`): `supabase link --project-ref <ref>` then `supabase db push`, for `dev` and then `prod`.
- **Supabase MCP** (agent sessions, which cannot reach the database directly): `apply_migration` with the file's SQL and its snake_case name, on `dev` and then `prod`. `apply_migration` records its own timestamp as the version, so on each project rename it to the file's version afterwards:

  ```sql
  update supabase_migrations.schema_migrations
    set version = '<file version>'
    where version = '<recorded version>' and name = '<name>';
  ```

Afterwards `list_migrations` (MCP) or `supabase migration list` must show the same versions on both projects as the files here, and `/health` on Preview (`dev`) and Production (`prod`) shows the newest version.

## Contract tests

`tests/contract.db.test.ts` applies `tests/supabase-stub.sql` and then every file in `migrations/` as it is, in name order, to a scratch database `contract_<random>` (dropped afterwards), and checks the grants, RLS policies, the in-progress unique index and the `received_at` trigger as the `authenticated`, `anon` and `service_role` roles. CI runs it in the `db-contract` job against a `postgres:16` service.

It runs only when `DATABASE_URL` is set (a superuser on a local or CI Postgres 16; never the `dev` or `prod` projects). `npm run test` excludes `supabase/tests`; `npm run test:db` runs only it and fails at once when `DATABASE_URL` is missing. Locally, in the dev container:

```sh
pg_ctlcluster 16 main start
su postgres -c "psql -c \"alter user postgres password 'postgres'\""
DATABASE_URL=postgres://postgres:postgres@localhost:5432/postgres npm run test:db
```

The stub is not a full Supabase: it creates only the API roles (`anon`, `authenticated`, `service_role` with `bypassrls`, `supabase_auth_admin`), `auth.users`, `auth.uid()` (from `request.jwt.claims` ->> `sub`), `storage.buckets`/`storage.objects` with `storage.foldername`, and Supabase's default privileges on `public`. There is no PostgREST, Auth or Storage server, so the tests run SQL as PostgREST would (`set local role` + claims per transaction), not through `supabase-js`. A migration that needs more of Supabase needs the stub extended.

## Auth (email and Google)

Anyone Supabase Auth accepts may have an account (epic 11): with an email address, a password and a 6-digit code from the mail, or with Google. Rows are owner-only through RLS, so each account has its own progress and streak.

- **Opening and closing sign-up.** The hook `public.hook_before_user_created` (migration `20261029000003`) rejects every new user whose email is not in `private.auth_allowlist`; the Login page then says sign-up is closed. While the hook is on under Authentication → Hooks, sign-up is closed; turning it off opens it to everyone. Existing accounts are not affected either way.
- **`ALLOWED_EMAIL`** (Vercel env; `.env.local` for local dev) no longer decides who signs in. It names the owner's address, whose account is shown as El Zavier and cannot be deleted in the app. Without it no account can be deleted there.
- **`CONTACT_EMAIL`** (Vercel env): the address on the Privacy page. Unset, that section is left out. Redeploy after changing it.
- **`NEXT_PUBLIC_TURNSTILE_SITE_KEY`**: the Cloudflare Turnstile site key. Unset, the forms send no captcha token, which works only while captcha protection is off in Supabase. It is read at build time: redeploy after setting it.

The app's flow: `/login` opens `/auth/google` in a popup → Google → Supabase (`/auth/v1/callback`) → `/auth/callback` exchanges the code (PKCE, `@supabase/ssr` cookies), creates `profiles` (with the browser's time zone) on first sign-in, reports to the Login page and closes. `POST /auth/signout` is Log out.

### Dashboard setup (once per project)

**Google Cloud Console** (APIs & Services):

1. OAuth consent screen: External, app name, the user's email as support and developer contact; scopes `openid`, `email`, `profile`. While the app is in *Testing*, add the allowed account as a test user (or publish it; the basic scopes need no verification).
2. Credentials → Create credentials → OAuth client ID → *Web application*. Authorized redirect URIs, one per Supabase project:
   - `https://krfkxropldheqhbqtkfo.supabase.co/auth/v1/callback` (`dev`)
   - `https://njkftlwsfpggrciyrwim.supabase.co/auth/v1/callback` (`prod`)

   Keep the client secret out of the repo and out of Vercel; it goes only into Supabase.

**Supabase dashboard**, on `dev` and on `prod`:

1. Authentication → Sign In / Providers → **Google**: enabled, client ID and secret from above.
2. Authentication → Sign In / Providers → **Allow new users to sign up**: on (the hook is the gate). Email: see below; other providers stay off.
3. Authentication → URL Configuration:
   - `prod`: Site URL `https://excel-practice-omega.vercel.app`; Redirect URLs `https://excel-practice-omega.vercel.app/auth/callback**`.
   - `dev`: Site URL `http://localhost:3000`; Redirect URLs `http://localhost:3000/auth/callback**` and `https://excel-practice-*-fatahillahams-projects.vercel.app/auth/callback**` (Preview).
4. Authentication → Hooks → **Before User Created** → Postgres function `public.hook_before_user_created`.
5. Sessions: leave *Time-box user sessions* and *Inactivity timeout* unset, so the refresh token keeps the session for ~30 days and longer per device.

### Before opening sign-up to everyone (once, on `prod`)

Secrets go only into the Supabase dashboard, never in the repo or a chat.

1. Authentication → Emails → SMTP: the sending account. Without custom SMTP, Supabase mails only the project's own team.
2. Authentication → Emails → Templates: *Confirm signup* and *Reset password* show the code `{{ .Token }}` and no link.
3. Authentication → Sign In / Providers → **Email**: enabled, **Confirm email on**, OTP length **6**, minimum password length 8. With *Confirm email* off the app refuses the session (`auth.confirm_email_is_off` in the logs).
4. Turnstile: set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` on Vercel (Production) and redeploy first, then enable Authentication → Attack Protection → captcha with the secret key.
5. Authentication → Rate Limits: the app calls Auth from its server, so all visitors share the per-IP limits; raise sign-in and verification limits accordingly. On `prod`: 20 emails an hour (a Gmail account sends about 500 a day); per 5 minutes 300 token refreshes, 60 verifications, 60 sign-ups and sign-ins.
6. Google Cloud → OAuth consent screen (Audience): *In production*.
7. Last: Authentication → Hooks → turn off **Before User Created**. Turning it on again closes sign-up; existing accounts keep signing in.

An account is deleted in the app under Settings → Delete account, files included. Deleting the user under Authentication → Users removes their rows but leaves their files in `attempt-files`.

### Checking it

- An account signs in from Login and `public.profiles` gets one row with its time zone.
- While the hook is on, a new address or Google account sees "Pendaftaran akun baru sedang ditutup…" and `auth.users` gets no row for it.
- After Log out, `/` redirects to `/login`; `POST /api/submissions/macro` still answers without a session.
