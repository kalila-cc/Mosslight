const path = require('node:path')
const {spawnSync} = require('node:child_process')

const root = path.resolve(__dirname, '..')
const suites = {
  visual: ['measure-test', 'motion-test', 'art-test', 'breeze', 'occlusion-test', 'pond-proof', 'season-proof', 'mist-test', 'region-sightlines'],
  e2e: ['smoke-test', 'acceptance', 'check', 'render-test', 'clock-test', 'season-test', 'pan-test', 'desktop-weather', 'follow-camera', 'east-test', 'world-map-clicks', 'telescope-test', 'regions-test', 'seating-test', 'residents-test', 'music-test', 'music-download'],
  online: ['city']
}
const group = process.argv[2]
if (!Object.hasOwn(suites, group)) throw new Error('Choose visual, e2e or online')

function run(args) {
  console.log('\n> node ' + args.join(' '))
  const result = spawnSync(process.execPath, args, {cwd: root, stdio: 'inherit'})
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

if (group === 'online') {
  process.env.LIVE_WEATHER = '1'
  run(['--test', '--test-name-pattern=live Open-Meteo', 'tests/unit/weather.test.cjs'])
}
for (const name of suites[group]) {
  run(['tests/' + (group === 'online' ? 'e2e' : group) + '/' + name + '.cjs'])
}
