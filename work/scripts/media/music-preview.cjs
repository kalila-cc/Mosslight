const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../..')
const read = name => fs.readFileSync(path.join(root, 'src/media/music-preview.' + name), 'utf8')
const template = read('html')
const js = read('js')
const tracks = ['spring','summer','autumn','winter'].flatMap(s => ['day','evening','night'].map(t => s + '-' + t))

function write(file, folder, ext) {
  const out = path.join(root, 'artifacts', file)
  const missing = tracks.filter(t => !fs.existsSync(path.resolve(path.dirname(out), folder, t + ext)))
  if (missing.length) {
    if (ext === '.mp3') return // A clean source package contains only the game tracks.
    throw new Error('Missing tracks: ' + missing.join(', '))
  }
  fs.mkdirSync(path.dirname(out), {recursive:true})
  const script = `<script data-folder="${folder}" data-ext="${ext}">\n${js}</script>`
  fs.writeFileSync(out, template.replace('<script src="music-preview.js"></script>', () => script))
  console.log('Built ' + file)
}

write('media/music.html', '../../src/audio/music/', '.ogg')
write('music/四季小镇.html', 'seasons/', '.mp3')
