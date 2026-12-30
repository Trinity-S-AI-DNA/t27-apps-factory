# For agents

1. Rules of work: [t27-god-mode](https://github.com/Trinity-S-AI-DNA/t27-god-mode), release v2.0.0 (commit e327e3c3d6731541260116d727c04e4c2ddf321f), with the BAZAAR LAW. Read the installed release, never a branch.
2. The spec first. A number, limit or rule is a line of `.t27`; the host imports it.
3. Never edit `dist/` or `kit/`. `kit/` is copied from its homes ([`t27-ui-kit`](https://github.com/Trinity-S-AI-DNA/t27-ui-kit), [`t27-particle-emitter`](https://github.com/Trinity-S-AI-DNA/t27-particle-emitter)): change it there.
4. No name, word or picture of a real client in this repository.
5. Done means: `npm test`, `accept.mjs` for each client you touched, and `mutants.mjs` when you touched the acceptance. Show the output. Whoever built it does not accept it.
6. No push to `main`, no `--force`, no `--no-verify`. Merge and deploy pass the Golden Sieve and ship without asking the owner.
7. Never install external agent skills from `@latest`; read and pin by commit SHA before adapting any pattern.
3. All app content and behaviour come from `.t27`. The host generator (`app/page.js`) is host
   code, not app logic: never add app-specific tabs, filters or JS there. If the spec cannot
   express something, change the spec or the law — not the template.
