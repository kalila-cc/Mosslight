// Only the original mixes in this project's published tree are offered.
// Point to an immutable commit containing the tracks when changing the recordings.
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')

function musicCatalog() {
  const ref = '0338980378d4eca95b4ce7c003f26f9d119c93d6'
  const repo = 'kalila-cc/Mosslight'
  const folder = 'work/src/audio/music/'
  const tracks = {}
  for (const season of ['spring','summer','autumn','winter']) {
    for (const period of ['day','evening','night']) {
      const key = season + '-' + period
      const audio = fs.readFileSync(path.resolve(__dirname, '../src/audio/music', key + '.ogg'))
      tracks[key] = {size: audio.length, hash: createHash('sha256').update(audio).digest('hex')}
    }
  }
  return {
    tracks, ref,
    raw: 'https://raw.githubusercontent.com/' + repo + '/' + ref + '/' + folder,
    api: 'https://api.github.com/repos/' + repo + '/contents/' + folder
  }
}
module.exports = {musicCatalog}
