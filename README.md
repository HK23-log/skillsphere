# SkillSphere — Supabase + GitHub Pages

This version preserves the original HTML/CSS/JavaScript project and replaces browser-only enrollment storage with Supabase Auth and PostgreSQL.

## Project files

- `index.html` — website and account forms
- `style.css` — original styles plus account styles
- `script.js` — Supabase authentication, courses, enrollments and contact form
- `supabase-config.js` — Supabase project URL and publishable key (fill this in)
- `supabase/schema.sql` — database tables, sample courses, grants and RLS policies

## 1. Create and configure Supabase

1. Create a project at https://supabase.com/dashboard.
2. Open **SQL Editor → New query**.
3. Copy all of `supabase/schema.sql` into the editor and click **Run**.
4. Open **Project Settings → API** (or the project's Connect/API details panel).
5. Copy the **Project URL** and the **publishable key**. A legacy `anon` key is also a client-safe key if your project still displays it. Never use a `service_role` or secret key in browser code.
6. Paste the values into `supabase-config.js`:

```js
window.SUPABASE_URL = 'https://YOUR-PROJECT-REF.supabase.co';
window.SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_...';
```

## 2. Configure authentication URLs

In Supabase **Authentication → URL Configuration**:

- For local development, add your local Live Server URL, commonly `http://127.0.0.1:5500`.
- After publishing, set the Site URL to your exact GitHub Pages URL, for example `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/`.
- Add that exact URL to the Redirect URLs allow list as well.

If you enable email confirmations, a student must click the confirmation link before signing in. For a classroom demo, you can choose the email-confirmation setting in Supabase Auth, but understand the security/usability trade-off before changing it.

## 3. Run locally

Do not open `index.html` using a `file://` URL. Open the project folder in VS Code and use the Live Server extension, or run any static local HTTP server. Visit the URL shown by the server. Test sign-up, email confirmation (if enabled), sign-in, enrollment, removal and contact form submission.

## 4. Deploy to GitHub Pages

1. Create a GitHub repository, e.g. `skillsphere`.
2. Upload/commit the contents of this folder to the repository root (the `index.html` file must be at the root).
3. In GitHub, open **Settings → Pages**.
4. Under Build and deployment, select **Deploy from a branch**, choose branch `main` and folder `/ (root)`, then Save.
5. Wait for the Pages deployment to finish. The URL will look like `https://YOUR-GITHUB-USERNAME.github.io/skillsphere/`.
6. Add that exact URL to Supabase Authentication → URL Configuration as described above.

## Security notes

- The Supabase URL and publishable/anon key are intended to be used in browser applications. They are not passwords.
- Never commit a `service_role` key, secret key, database password or personal access token.
- RLS is enabled for all three tables. Students can only access their own enrollment rows. Contact messages can be inserted but cannot be selected by public browser clients.
- For a real public production site, add CAPTCHA/anti-spam and rate limiting to the contact form (for example via an Edge Function) because a public insert policy alone cannot prevent automated spam.

## Troubleshooting

- `Invalid API key`: check the publishable/anon key in `supabase-config.js`.
- `Failed to fetch`: verify the Project URL and internet connection; use Live Server rather than `file://`.
- `relation does not exist`: run `supabase/schema.sql` in the correct Supabase project.
- `row-level security` error: check that the SQL policies were created and that you are signed in for enrollment actions.
- Sign-up works but sign-in does not: check your email confirmation inbox and Supabase Auth settings.
