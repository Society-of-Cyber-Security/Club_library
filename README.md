# Club Library

Dark-mode docs library (Next.js 14, MongoDB, Vercel Blob). Content is Markdown.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Configure a Google OAuth client with `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI. Set its client ID and secret in `.env.local`.
4. Set `ADMIN_EMAIL` to the initial administrator's Google account and generate a random `NEXTAUTH_SECRET` (for example, `openssl rand -base64 32`).
5. Run `npm run dev` and open `/login`. Sign in with the configured admin email, then use **Manage members** to add allowlisted email addresses.
6. Go to **Manage paths** and add a path (e.g. "React"), then **New doc**.

Only allowlisted Google accounts can access the library. Administrators can grant member or admin access from **Manage members**; the configured bootstrap admin cannot be removed or demoted.

## Deploy
Push to GitHub, import in Vercel, add the same environment variables, set
`NEXTAUTH_URL` to the deployed site URL, and register
`https://<your-domain>/api/auth/callback/google` as an authorized Google OAuth
redirect URI. Create a Blob store (Storage tab) so `BLOB_READ_WRITE_TOKEN` is
set. Allow your Atlas cluster's network access from anywhere (0.0.0.0/0) since
Vercel IPs change.

## Notes
- Images are uploaded to Vercel Blob; the URL is inserted into the markdown.
- Raw HTML in markdown is not rendered (safe by default).
- Admin changes revalidate the library immediately after saving.
