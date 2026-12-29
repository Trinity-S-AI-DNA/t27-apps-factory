# t27-apps-factory

One declaration in, one application out. A client is described in a `.t27` file: brand, screens, objects, questions,
conditions and what must never be said. The factory checks that it can be built, builds it, and an acceptance derived
from the same declaration presses every button in a real browser.

    client.t27 + words -> can it be built? -> one HTML file -> acceptance

* Reading is drawn by star particles (`kit/dust.js`, law in [`t27-particle-emitter`](https://github.com/Trinity-S-AI-DNA/t27-particle-emitter)), touching is the T27 UI Kit (`kit/controls.css`, SSOT in [`t27-ui-kit`](https://github.com/Trinity-S-AI-DNA/t27-ui-kit)).
* Every word is real text in the page. Particles lie over it; with "reduce motion" or without WebGL the text stands alone.
* The rules are functions in `.t27`, compiled to WebAssembly. The host asks them, it does not repeat them.
* No coordinate, colour or `if` for one client exists outside of its spec. **Edits by hand after generation: 0** is the aim.
* Self-contained HTML output (~210-225 KB) fits bots, static hosting, and MCP Apps (`ui://` / SEP-1865).

## Run

    npm ci
    node factory/new.mjs examples teahouse     # graph run + OPEN TRACE -> dist/teahouse.html (~5.9 s)
    node factory/new.mjs examples bakery       # second invented client (~5.8 s)
    node factory/graph.mjs --check             # docs/GRAPH.md matches specs/factory_graph.t27
    node tests/accept.mjs examples teahouse    # 33 checks in a browser
    npm test                                   # all .t27 specs, graph drift, builder gate, redaction
    node tests/mutants.mjs                     # can the acceptance say no? 8 breakages

Needs Node 22, Chromium of Playwright, and `t27c` with Zig (`T27C`, `T27_ZIG_DIR`; by default `~/.t27-crew/tools`).

## Where things are

| Folder | What |
| --- | --- |
| `specs/` | the law of the factory: kinds, limits, what may be sent |
| `factory/` | the generator and the check "can it be built" |
| `app/` | the one frame every client shares: page, scenes of particles, behaviour, places |
| `kit/` | the UI Kit, letters, marks and the particle host, copied unchanged from their homes |
| `tests/` | acceptance, breakages, pictures, secret/hidden-char scan |
| `examples/` | an invented client |
| `docs/` | [graph](docs/GRAPH.md), [why the earlier attempt failed](docs/WHY-IT-FAILED.md), [research](docs/RESEARCH.md), [competitors](docs/COMPETITORS.md), [ADRs](docs/adr/), [how to add a client](docs/NEW-CLIENT.md) |

## Ecosystem (Core Factory Constellation)

Declared and tested in [`specs/factory_core.t27`](specs/factory_core.t27) (ECSM fail-closed lifecycle mirroring `ecsm_door.t27`, `27 + 27 * 36 == 999` agent-harness invariant, free-model + public-code ladder policy).

| Repository | Role |
| --- | --- |
| [`Trinity-S-AI-DNA/t27`](https://github.com/Trinity-S-AI-DNA/t27) | `.t27` compiler (`t27c 0.5.2`) & language law (SSOT) |
| [`Trinity-S-AI-DNA/t27-ecsm-core`](https://github.com/Trinity-S-AI-DNA/t27-ecsm-core) | ECSM fail-closed state machines & M5 door law (`decide_m5`) |
| [`Trinity-S-AI-DNA/t27-agents-harness`](https://github.com/Trinity-S-AI-DNA/t27-agents-harness) | 999-agent registry, MCP catalog, runtime policy specs & `TOOLCHAIN` pin |
| [`Trinity-S-AI-DNA/t27os-ladder`](https://github.com/Trinity-S-AI-DNA/t27os-ladder) | Free-model ladder & operations evidence record |
| [`Trinity-S-AI-DNA/t27-ui-kit`](https://github.com/Trinity-S-AI-DNA/t27-ui-kit) | Design system SSOT, tokens, generated widgets, story viewer |
| [`Trinity-S-AI-DNA/t27-particle-emitter`](https://github.com/Trinity-S-AI-DNA/t27-particle-emitter) | Spec-first star-dust reading engine (`bake`, `cloud`, `morph`, `kit`, ECSM lifecycle) |
| [`Trinity-S-AI-DNA/t27-god-mode`](https://github.com/Trinity-S-AI-DNA/t27-god-mode) | Pinned agent governance & invariants (`v2.0.0`) |
| [`Trinity-S-AI-DNA/t27-apps-factory`](https://github.com/Trinity-S-AI-DNA/t27-apps-factory) | `.t27` client spec -> WASM rules -> single-file app + behavioral acceptance |
| [`Trinity-S-AI-DNA/t27os`](https://github.com/Trinity-S-AI-DNA/t27os) | T27 OS home screen (target Client #0 of the shared pipeline) |
| [`gHashTag/t27-chat`](https://github.com/gHashTag/t27-chat) | Chat surface consuming T27 UI components |

Specs of real clients never live here: keep them in a private folder and pass it to `build.mjs`.
