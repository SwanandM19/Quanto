# Quantoo
this is a software to cleanup your devices smartly

## Setup

1. Copy `.env.example` to `.env` and fill it in.
2. Run `node scripts/build-config.mjs` to create `website/admin/config.js`.
3. On your web host, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, and use that command as the build step.

To reset an admin password, put `SUPABASE_SECRET_KEY` in your local `.env`, then run
`node scripts/reset-admin-password.mjs` to list admins and
`node scripts/reset-admin-password.mjs you@example.com` to set a new password.
