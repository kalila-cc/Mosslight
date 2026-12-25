const fs = require('node:fs')
const path = require('node:path')
const {buildSync} = require('esbuild')
const {compileRoutes} = require('./routes.cjs')
const postcss = require('postcss')
const tailwind = require('tailwindcss')

const root = path.resolve(__dirname, '..')
const dev = process.argv.includes('--dev')
const album = require('./music-catalog.cjs').musicCatalog()
const out = path.join(root, 'dist', dev ? 'dev' : 'Mosslight', 'app')
const source = file => path.join(root, 'src', file)

// Keep the notices next to the bundle. Never rewrite package metadata on build.
function notices() {
  const packages = ['react', 'react-dom', 'scheduler', '@phosphor-icons/react',
    'framer-motion', 'motion-dom', 'motion-utils', 'tailwindcss']
  return packages.map(name => {
    const dir = path.join(root, 'node_modules', name)
    const file = fs.readdirSync(dir).find(n => /^license/i.test(n))
    if (!file) throw new Error('Missing license for ' + name)
    return '\n=== ' + name + ' ===\n' + fs.readFileSync(path.join(dir, file), 'utf8') + '\n'
  }).join('') + '\n' + fs.readFileSync(source('audio/CREDITS.txt'), 'utf8')
}

async function build() {
  fs.mkdirSync(out, {recursive: true})
  buildSync({
    absWorkingDir: root,
    entryPoints: ['src/ui/ui.jsx'],
    outfile: path.join(out, 'town.js'),
    bundle: true, minify: !dev, legalComments: 'external', target: 'chrome115',
    define: {'import.meta.env': JSON.stringify({DEV: dev, MUSIC: album}), 'process.env.NODE_ENV': '"production"'}
  })
  const from = source('ui/styles.css')
  const to = path.join(out, 'town.css')
  const sourceCss = [from, source('ui/season.css'), source('ui/journeys.css'), source('ui/telescope.css'), source('ui/music.css')].map(file => fs.readFileSync(file, 'utf8')).join('\n')
  const css = await postcss([tailwind({
    content: [source('ui/**/*.jsx').replaceAll('\\', '/')]
  })]).process(sourceCss, {from, to})
  fs.writeFileSync(to, css.css)
  const revision = require('../package.json').version
  const index = fs.readFileSync(source('ui/index.html'), 'utf8')
    .replace("connect-src 'self'", "connect-src 'self' " + album.raw + ' ' + album.api)
    .replace(/(src|href)="([^"]+\.(?:js|css))"/g, `$1="$2?v=${revision}"`)
  fs.writeFileSync(path.join(out, 'index.html'), index)
  const simulation = fs.readFileSync(source('simulation/life.js'), 'utf8')
  fs.writeFileSync(path.join(out, 'life.js'), compileRoutes(simulation))
  fs.copyFileSync(source('simulation/weather.js'), path.join(out, 'weather.js'))
  fs.writeFileSync(path.join(out, 'ThirdParty.txt'), notices())
  console.log('Built ' + path.relative(root, out))
}

build().catch(error => {console.error(error); process.exitCode = 1})
