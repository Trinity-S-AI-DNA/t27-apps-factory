# 2. Shared Pipeline and Three-Tier UI Gates

**Decided:** `t27-apps-factory` does not maintain duplicate UI primitives or particle physics. It consumes the standalone Trinity repositories and evaluates built apps with behavior-first gates modeled after Floor / Reflex / Finish.

- **UI controls & tokens:** [`Trinity-S-AI-DNA/t27-ui-kit`](https://github.com/Trinity-S-AI-DNA/t27-ui-kit)
- **Particle reading engine:** [`Trinity-S-AI-DNA/t27-particle-emitter`](https://github.com/Trinity-S-AI-DNA/t27-particle-emitter)
- **State-machine / ECSM core:** [`Trinity-S-AI-DNA/t27-ecsm-core`](https://github.com/Trinity-S-AI-DNA/t27-ecsm-core)
- **Agent registry & MCP policy:** [`Trinity-S-AI-DNA/t27-agents-harness`](https://github.com/Trinity-S-AI-DNA/t27-agents-harness)
- **Governance pin:** [`Trinity-S-AI-DNA/t27-god-mode`](https://github.com/Trinity-S-AI-DNA/t27-god-mode) (`v2.0.0`)

**Gates:**
1. **Floor (blocking):** forbidden words (`NEVER`), phone widths `[320, 390, 430]`, 44 px touch targets, accessible names, `reduced-motion` plain text fallback, no XSS markup rendering, no fake "Sent" without a receiver, secret/hidden-character scan, mutation tests catching injected faults.
2. **Reflex (blocking unless justified):** raw colors/coordinates outside Kit tokens, client-specific branches in shared frame code, duplicated particle engines.
3. **Finish (non-blocking):** visual inspection of rendered screenshots (`tests/look.mjs`) and polish notes.

**Why:** research on *Design Theater* (`arXiv:2607.22928`), *Prometheon* (`arXiv:2612.35537`), and *Rebuild Dossier* (`arXiv:2608.23616`) shows prose rationales and structural checks fail silently on behavior and motion. One shared pipeline also lets `t27os` become Client #0 instead of a parallel stack.
