# A new client

1. Copy `examples/specs/teahouse.t27` and `examples/words/teahouse.ru.json` into your private folder and rename them.
2. Write what the client offers, asks and forbids. Say only what the client says already. ASCII, English; Russian goes into the words.
3. `node factory/build.mjs <folder> <name>`: everything missing is named at once.
4. `node tests/accept.mjs <folder> <name>`, then look at it: `node tests/look.mjs dist/<name>.html ru`.
5. Something looks wrong? Change the spec or the factory, never the file in `dist/`. If you had to edit it by hand, open an issue "hand edit": that number is what we count.

An application sends nothing until its page sets `window.T27_RECEIVER = async request => true`. Until then it says that nobody received the request.
