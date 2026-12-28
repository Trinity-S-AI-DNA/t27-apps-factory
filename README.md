# t27-apps-factory

One declaration in, one application out. A client is described in a `.t27` file: brand, screens, objects, questions,
conditions and what must never be said. The factory checks that it can be built, builds it, and an acceptance derived
from the same declaration presses every button in a real browser.

    client.t27 + words -> can it be built? -> one HTML file -> acceptance

* Reading is drawn by star particles (`kit/dust.js`), touching is the T27 UI Kit (`kit/controls.css`).
* Every word is real text in the page. Particles lie over it; with "reduce motion" or without WebGL the text stands alone.
* The rules are functions in `.t27`, compiled to WebAssembly. The host asks them, it does not repeat them.
* No coordinate, colour or `if` for one client exists outside of its spec. **Edits by hand after generation: 0** is the aim.

## Run

    npm ci
    node factory/build.mjs examples            # dist/teahouse.html
    node tests/accept.mjs examples teahouse    # 33 checks in a browser
    npm test                                   # the door of the factory: 15 ways to spoil a client
    node tests/mutants.mjs                     # can the acceptance say no? 8 breakages

Needs Node 22, Chromium of Playwright, and `t27c` with Zig (`T27C`, `T27_ZIG_DIR`; by default `~/.t27-crew/tools`).

## Where things are

| Folder | What |
| --- | --- |
| `specs/` | the law of the factory: kinds, limits, what may be sent |
| `factory/` | the generator and the check "can it be built" |
| `app/` | the one frame every client shares: page, scenes of particles, behaviour, places |
| `kit/` | the UI Kit, letters, marks and the particle host, copied unchanged from their homes |
| `tests/` | acceptance, breakages, pictures |
| `examples/` | an invented client |
| `docs/` | why the earlier attempt failed, research, decisions, how to add a client |

Specs of real clients never live here: keep them in a private folder and pass it to `build.mjs`.
