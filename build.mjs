import { build } from 'esbuild'
import { cpSync as copy, mkdirSync, writeFileSync as write, readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
mkdirSync('dist/lib', { recursive: true })
copy('public', 'dist', { recursive: true })
for (const name of [
  'pyodide.js',
  'pyodide.asm.js',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
])
  copy('node_modules/pyodide/' + name, 'dist/lib/' + name)
for (const name of ['sql-wasm.js', 'sql-wasm.wasm'])
  copy('node_modules/sql.js/dist/' + name, 'dist/lib/' + name)
for (const name of ['react', 'react-dom', 'lucide-react', 'sql.js'])
  copy('node_modules/' + name + '/LICENSE', 'dist/lib/' + name + '.txt')
let css = ''
for (const family of ['inter', 'cairo', 'jetbrains-mono']) {
  for (const weight of family === 'jetbrains-mono' ? [400] : [400, 500, 600, 700]) {
    const file = family + weight + '.woff2'
    copy(
      'node_modules/@fontsource/' +
        family +
        '/files/' +
        family +
        '-' +
        (family === 'cairo' ? 'arabic' : 'latin') +
        '-' +
        weight +
        '-normal.woff2',
      'dist/lib/' + file,
    )
    css +=
      '@font-face{font-family:' +
      family +
      ';font-weight:' +
      weight +
      ';src:url(./lib/' +
      file +
      ');font-display:swap}\n'
  }
  copy('node_modules/@fontsource/' + family + '/LICENSE', 'dist/lib/' + family + '.txt')
}
write('dist/app.css', css + readFileSync('style.css', 'utf8'))
for (let i = 1; i <= 6; i++) {
  const blocks = readFileSync('course/' + i + '.txt', 'utf8')
    .trim()
    .split(/\r?\n\r?\n/)
  if (
    blocks.length !== 5 ||
    blocks.some((b) => b.split('\n').length !== 24 || b.split('\n').some((x) => !x.trim()))
  )
    throw Error('Check module ' + i)
}
import { createRequire } from 'node:module'
import path from 'node:path'
const local = {
  name: 'workspace',
  setup(b) {
    b.onResolve({ filter: /.*/ }, (args) => {
      const base = args.importer || path.resolve('build.mjs')
      const req = createRequire(base)
      let file
      try {
        file = req.resolve(args.path)
      } catch {
        file = req.resolve(args.path + '.jsx')
      }
      return { path: file, namespace: 'local' }
    })
    b.onLoad({ filter: /.*/, namespace: 'local' }, (args) => ({
      contents: readFileSync(args.path, 'utf8'),
      loader: args.path.endsWith('.txt') ? 'text' : 'jsx',
    }))
  },
}
const output = await build({
  entryPoints: ['./app.jsx'],
  bundle: true,
  write: false,
  plugins: [local],
  minify: true,
  legalComments: 'inline',
})
write('dist/app.js', output.outputFiles[0].contents)
const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => (f.parentPath.endsWith('lib') ? 'lib/' : '') + f.name)
let hash = createHash('sha256')
for (const f of files) hash.update(f).update(readFileSync('dist/' + f))
write(
  'dist/sw.js',
  'const VERSION="academy-' +
    hash.digest('hex').slice(0, 12) +
    '", ASSETS=' +
    JSON.stringify(files) +
    ';\n' +
    readFileSync('sw.js', 'utf8'),
)
console.log('Academy built. ' + files.length + ' offline assets.')
