/**
 * THE FACTORY. One declaration in, one application out: a single file that needs nothing else.
 *   node factory/build.mjs <folder with specs/ and words/> [name ...]
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { performance } from 'node:perf_hooks'
import { build } from 'esbuild'
import { check, texts } from './check.mjs'
import { compile, load, ROOT, testSpec } from './spec.mjs'
import { bootShell, page } from '../app/page.js'

const read = path => readFileSync(join(ROOT, path), 'utf8')
const safe = text => text.replace(/<\/(script|style)/gi, '<\\/$1')

export function marks() {
  const table = JSON.parse(read('kit/marks.json'))
  return Object.fromEntries(Object.entries(table).map(([name, from]) => [
    name,
    from.startsWith('<') ? from : read(`node_modules/lucide-static/icons/${from}.svg`)
      .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+/g, ' ').trim(),
  ]))
}

export async function make(dir, id, out = join(ROOT, 'dist')) {
  const began = performance.now()
  compile(ROOT, 'factory')
  const { tests } = compile(dir, id)
  const [law, client] = [await load('factory'), await load(id)]
  const wordsDir = join(dir, 'words')
  const langFiles = readdirSync(wordsDir).filter(f => f.startsWith(`${id}.`) && f.endsWith('.json'))
  const langs = {}
  for (const f of langFiles) {
    const lang = f.slice(id.length + 1, -5)
    try { langs[lang] = JSON.parse(readFileSync(join(wordsDir, f), 'utf8')) } catch (e) {}
  }
  const ru = langs.ru || {}
  const kit = marks()
  const own = testSpec(dir, id)
  const bad = check(client, law, ru, kit, tests)
  if (own.fail !== 0 || own.pass !== tests) bad.push(`the spec's own tests: ${own.pass} of ${tests} pass`)
  if (bad.length) throw Object.assign(new Error(`${id} cannot be built:\n- ${bad.join('\n- ')}`), { bad })

  const used = [...new Set([client.MARK, ...client.SCREEN_MARKS, ...client.SLIDE_MARKS, ...(client.FILTER_MARKS ?? []), ...(client.OBJ_MARKS ?? [])])]
  const words = Object.fromEntries(texts(client).map(t => [t, ru[t]]))
  const text = [...new Set(Object.entries({ ...words, [client.NAME]: '', ...(langs.he || {}) }).flat().join(''))]
  const letters = JSON.parse(read('kit/letters.json'))
  const facts = {
    marks: Object.fromEntries(used.map(m => [m, kit[m]])),
    letters: Object.fromEntries(text.filter(ch => letters[ch]).map(ch => [ch, letters[ch]])),
    ...langs,
  }
  const app = await build({
    stdin: { contents: read('app/app.js'), resolveDir: join(ROOT, 'app'), loader: 'js' },
    bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'ascii', logLevel: 'error',
    plugins: [{ name: 'client', setup(b) {
      b.onResolve({ filter: /^t27:/ }, a => ({ path: a.path, namespace: 't27' }))
      b.onLoad({ filter: /.*/, namespace: 't27' }, a => {
        const name = a.path === 't27:law' ? 'factory' : id
        return { contents: `export * from './${name}.gen'; export * from './${name}.logic'`, resolveDir: join(ROOT, '.build'), loader: 'ts' }
      })
    } }],
  })
  const html = `<!doctype html>
<!-- Made by t27-apps-factory from ${id}.t27: do not edit, change the spec. -->
<html lang="en" class="is-booting">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${client.NAME}</title>
<style>${safe(read('kit/controls.css'))}
${safe(read('app/app.css')).replace('OUTFIT', `data:font/woff2;base64,${readFileSync(join(ROOT, 'kit/Outfit-wght.woff2')).toString('base64')}`)}</style>
</head>
<body class="is-still">
${bootShell()}
${page(client, law, facts, 'en')}
<script>window.T27_APP=${safe(JSON.stringify(facts))}</script>
<script>${safe(read('kit/dust.js'))}</script>
<script>${safe(app.outputFiles[0].text)}</script>
</body>
</html>
`
  mkdirSync(out, { recursive: true })
  const file = join(out, `${id}.html`)
  writeFileSync(file, html)
  return { id, file, kb: Math.round(html.length / 1024), ms: Math.round(performance.now() - began), tests: own.pass, lines: readFileSync(join(dir, 'specs', `${id}.t27`), 'utf8').split('\n').length }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir = 'examples', ...names] = process.argv.slice(2)
  const from = resolve(dir)
  const ids = names.length ? names : readdirSync(join(from, 'specs')).filter(f => f.endsWith('.t27')).map(f => f.slice(0, -4))
  for (const id of ids) {
    try {
      const r = await make(from, id)
      console.log(`${r.id}: ${r.file}, ${r.kb} KB, ${r.ms} ms, ${r.tests} tests of the spec pass, ${r.lines} lines of spec`)
    } catch (e) {
      console.error(e.bad ? e.message : e)
      process.exitCode = 1
    }
  }
}
