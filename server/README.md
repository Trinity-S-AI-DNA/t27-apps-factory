# T27 builder API and Caddy (sanitized)

Production reproducibility files for GOOD TIME and other client apps.

## Admin login (Telegram)
- Endpoint `/admin/tg` accepts `initData` from a Telegram Mini App.
- Server verifies HMAC with bot tokens from `/opt/goodtime-bot/.env` and `/opt/999-multibots/.env`.
- Extra bot tokens can be added in `/root/.t27-admin-bots` (one token per line, chmod 600).
- Allowed admin IDs: `/root/.t27-admin-ids` plus optional `/root/.t27-admin-ids-<app>`.
- Session: HttpOnly Secure cookie `t27admin`, 12 hours.
- Client opens admin with `?admin=1`; without a valid Telegram session it shows a gate.

## Static hosting (t27.ai / GitHub Pages)
- Export the built `index.html`.
- Inject `<script>window.T27_CMS=<cms json>;</script>` before the app script.
- Media URLs stay absolute to `https://app.t27.ai/goodtime-media/...`.

## Secrets
- Never commit bot tokens, bcrypt hashes, or API keys.
- Replace the Caddy `basic_auth` hash with `{$T27_BASIC_AUTH_HASH}`.