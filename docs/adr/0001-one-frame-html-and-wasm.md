# 1. One frame, one HTML file, rules in WebAssembly

**Decided:** all clients share one frame; the result is one HTML file without a server; the rules of `.t27` run as WebAssembly.

**Why:** the clients' bots and sites differ in language and hosting, and every one of them can serve a file. A copy of a rule in the host drifts away from the spec.

**Price:** a new kind of screen is work on the factory and not on a client. T27B draws natively and is not used on the web; the same specs can feed it later.
