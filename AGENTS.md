# For agents

1. Rules of work: [t27-god-mode](https://github.com/Trinity-S-AI-DNA/t27-god-mode), release v2.0.0 (commit e327e3c3d6731541260116d727c04e4c2ddf321f), with the BAZAAR LAW. Read the installed release, never a branch.
2. **PURE `.t27` ONLY.** A number, limit, screen, tour, event, quest, tab, filter or rule is a line of `.t27`; the host imports it. Russian text lives in `words/<id>.ru.json`. `.t27` files are strictly ASCII (use `-`, never em-dash `—`).
3. Never edit `dist/` or `kit/`. `kit/` is copied from its homes ([`t27-ui-kit`](https://github.com/Trinity-S-AI-DNA/t27-ui-kit), [`t27-particle-emitter`](https://github.com/Trinity-S-AI-DNA/t27-particle-emitter)): change it there.
4. No name, word or picture of a real client in public repos. Private client specs live in `/var/lib/t27-builder/apps/` on `t27-vps`.
5. Done means: `npm test`, `t27c test-report`, and `accept.mjs` for each client you touched. Show the output.
6. No push to `main`, no `--force`, no `--no-verify`.
7. Never install external agent skills from `@latest`; read and pin by commit SHA.
8. All app content and behaviour come from `.t27`. The host generator (`app/page.js`) is host code, not app logic. If the spec cannot express something, change the spec or the law — not the template.

## Fast Build & Deploy (`t27-vps` = `130.17.9.230`)

Live stack (verified 2026-12-30):
- Builder Studio (split-screen chat + live right-side preview + 1-click deploy): `https://app.t27.ai/builder/`
- Tab `999` (dogfooded T27 v999): `https://app.t27.ai/999/`
- Good Time Agency preview + lead receiver: `https://331257.fornex.cloud/p/2937c66ed0486dc8d409d34d42b5c8b1/`
- Good Time Agency permanent: `https://app.t27.ai/apps/goodtime/`
- Builder API service: `t27-builder-api.service` on `127.0.0.1:3048` (Caddy `/builder-api/*`)
- Factory dir on VPS: `/opt/t27-apps-factory`
- Apps specs dir on VPS: `/var/lib/t27-builder/apps/{specs,words}`
- Linux compiler: `/usr/local/bin/t27c` (0.5.2), Zig: `/usr/local/bin/zig`
- Required systemd/shell env on VPS: `HOME=/root T27C=/usr/local/bin/t27c T27_ZIG_DIR=/usr/local/bin ZIG_GLOBAL_CACHE_DIR=/var/cache/zig ZIG_LOCAL_CACHE_DIR=/tmp/zig-local`

### One-command local build (~4-5 s)
```bash
T27C=~/.t27os/bin/t27c T27_ZIG_DIR=/opt/homebrew/bin node factory/new.mjs examples goodtime
```

### One-command rebuild + atomic deploy on `t27-vps`
```bash
# Rebuild from .t27 (fail-closed rollback on t27c error):
curl -s -X POST http://127.0.0.1:3048/comment \
  -H 'Content-Type: application/json' \
  -d '{"app":"goodtime","author":"Agent","text":"Пересобрать .t27","rebuild":true}'

# Atomic deploy (symlink current + VERSION.json + open-trace.jsonl):
curl -s -X POST http://127.0.0.1:3048/deploy \
  -H 'Content-Type: application/json' \
  -d '{"app":"goodtime"}'
```

### Smoke checks after every deploy
```bash
for u in \
  https://app.t27.ai/builder/ \
  https://app.t27.ai/999/ \
  https://app.t27.ai/apps/goodtime/ \
  https://app.t27.ai/builder-api/health \
  https://331257.fornex.cloud/p/2937c66ed0486dc8d409d34d42b5c8b1/; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' -m 8 "$u")  $u"
done
```
