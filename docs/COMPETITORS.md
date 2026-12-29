# Competitors and Ecosystem

How `t27-apps-factory` compares with Generative UI protocols, prompt-to-app builders, and agent UI skill systems (checked December 2026).

## 1. Runtime Declarative Generative UI Protocols & Frameworks

These systems let an AI agent emit a structured specification at runtime instead of raw HTML/JS, mapped onto a bounded component catalog.

| System | Approach | Benchmark / Reliability (published) | Key trade-off vs. `t27-apps-factory` |
| --- | --- | --- | --- |
| [**OpenUI**](https://www.openui.com/) (Thesys) | Compact line-based DSL (*OpenUI Lang*: `name = Component(...)`) for streaming GenUI | [OpenUI Reliability Benchmark](https://www.openui.com/) (1,104 runs, 6 frontier models, 46 briefs): **96.9%** structural validity, **1** blank screen (`99.9%` render rate), ~52–58% fewer output tokens than JSON formats | Designed for LLM runtime streaming inside React hosts. `t27-apps-factory` compiles `.t27` specs **deterministically** (0 LLM tokens at build time) into WebAssembly rules + a single offline HTML file. |
| [**Google A2UI**](https://a2ui.org/) | Declarative JSON protocol (plus *A2UI Express* compact syntax) for multi-platform native rendering (Web, Flutter, SwiftUI, Jetpack Compose) | Same OpenUI benchmark: **95.6%** structural validity, **37** blank screens in raw JSON mode (higher parser rejection under strict schemas) | Strongest cross-platform runtime agent protocol. Our factory shares the *bounded catalog* idea, but targets compile-time single-file delivery and native `.t27` business-rule proofs. |
| [**Vercel json-render**](https://json-render.dev/) | Zod-typed component catalog with streaming JSON patches for React | Same OpenUI benchmark: **82.8%** structural validity, **4** blank screens | Tight React/Next.js coupling and higher schema drift in complex nested trees. Our host does not depend on React or a bundler at runtime. |
| **CopilotKit / AG-UI** | Two-way event transport protocol (AG-UI) connecting agent backends to embedded frontend UI blocks (interoperable with A2UI) | Infrastructure/transport layer rather than a standalone app compiler | Complementary: an AG-UI or MCP host can embed or serve factory-built mini-apps. |
| **MCP Apps (SEP-1865)** | Model Context Protocol extension returning `ui://` self-contained HTML/JS/CSS rendered in sandboxed host iframes | Transport standard supported by MCP-compatible hosts | **Direct distribution fit**: `t27-apps-factory` already outputs a single self-contained HTML file (~210–225 KB) with no external runtime dependencies. |

## 2. Prompt-to-App Builders ("Vibe Coding" IDEs)

| System | Strengths | Gaps `t27-apps-factory` addresses |
| --- | --- | --- |
| **Vercel v0** | Fast React + Tailwind + `shadcn/ui` component scaffolding | Optimized for isolated UI pieces; no product-line invariant compiler or mutation-tested acceptance |
| **Bolt.new** (StackBlitz) | In-browser full-stack sandbox IDE with dependencies and file tree | Each client app is still a separate generated codebase that drifts when edited |
| **Lovable** | Smooth prompt-to-full-stack React/TS app loop with integrated backend | Vulnerable to *Design Theater* (`arXiv:2607.22928`): plausible code and rationales with unverified behavior |
| **Replit Agent** | Autonomous cloud agent provisioning, coding, debugging, hosting | Cloud-coupled, non-deterministic per generation, no bit-exact WASM spec compilation |

## 3. Agent UI Skill Repositories (Patterns to Reference, Never Blindly Install)

Per `t27-god-mode` supply-chain rules, never run `npx skills add ...@latest` directly into agents; read and pin by commit SHA if adapting any rule.

| Repository | Useful pattern | Not a fit as-is |
| --- | --- | --- |
| [`emilkowalski/skills`](https://github.com/emilkowalski/skills) | Micro-interaction discipline, motion curves (ease-out enter, faster exit, interruptibility), worst-case data stress (`break-ui`), `learn-taste` design log | Examples assume CSS/React rather than `.t27` motion tokens and particle morph laws |
| [`Nutlope/hallmark`](https://github.com/Nutlope/hallmark) | Three-tier gates: **Floor** (contrast, focus, reduced motion, mobile width, fabricated data — never ships), **Reflex** (model habits — override only with recorded reason), **Finish** (advisory); real-browser `sloplint` and "nothing lost" migration check | Theme-catalog page generator; adopt the gate structure, not its themes |
| [`benjitaylor/skills`](https://github.com/benjitaylor/skills) | `stageshow` faux product demos plus capture/film loop so the agent inspects rendered motion | Marketing demos rather than core app-factory architecture |

## 4. Where `t27-apps-factory` Is Distinct

1. **Zero LLM at build time:** once a `.t27` client declaration is authored, every build is deterministic (~3–4 s per app) and produces identical rules compiled to WebAssembly.
2. **Stardust reading + Kit interaction:** reading surfaces are drawn by star-dust particles (`t27-particle-emitter`) over real, accessible DOM text; controls (`button`, `input`, `tabs`, `form`) come from `t27-ui-kit` tokens with monochrome metal styling and zero hand-written client coordinates.
3. **Executable invariants + mutation testing:** negative requirements (`NEVER`), spec tests (`t27c test-report`), headless Chromium behavioral checks (`tests/accept.mjs`), 4× CPU-throttled FPS checks, and fault-injection mutants (`tests/mutants.mjs`) prevent silent regressions and *Design Theater*.
4. **Shared Trinity pipeline:** one constellation — `t27-ui-kit` (controls & tokens), `t27-particle-emitter` (stardust law), `t27-ecsm-core` (state machines), `t27-agents-harness` (registry & MCP policies), `t27-apps-factory` (compiler & single-file frame), with `t27os` as Client #0.
