const fs = require('node:fs')
const path = require('node:path')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { pipeline } = require('node:stream/promises')
const { buildSync } = require('esbuild')
const { chromium } = require('playwright-core')

const root = path.resolve(__dirname, '../..')
const media = path.join(root, 'src/media')
const outputDir = path.join(root, 'artifacts/media')
const output = name => path.join(outputDir, name)

function ffmpegPath() {
  const override = process.env.FFMPEG
  if (override) {
    if (path.isAbsolute(override) && fs.statSync(override, { throwIfNoEntry: false })?.isFile()) return override
    throw new Error('Set FFMPEG to the absolute path of the FFmpeg executable.')
  }
  const dir = path.join(root, '.cache/fflib/imageio_ffmpeg/binaries')
  const exe = fs.existsSync(dir) && fs.readdirSync(dir).find(name => /\.exe$/i.test(name))
  if (!exe) throw new Error(`No FFmpeg executable in ${dir}. Set FFMPEG to its absolute path.`)
  return path.join(dir, exe)
}

async function encode(executable, args, frames) {
  const ff = spawn(executable, args, { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] })
  try {
    const [[code, signal]] = await Promise.all([once(ff, 'close'), pipeline(frames, ff.stdin)])
    if (code !== 0) throw new Error(`FFmpeg failed (${signal || code})`)
  } finally {
    if (ff.exitCode === null && !ff.signalCode) ff.kill()
  }
}

async function render({ entry, contents, viewport }, draw) {
  const source = entry ? { entryPoints: [path.join(media, entry)] }
    : { stdin: { contents, resolveDir: media } }
  const code = buildSync({ absWorkingDir: root, ...source, bundle: true, write: false }).outputFiles[0].text
  fs.mkdirSync(outputDir, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({ viewport })
    page.on('pageerror', error => console.error(error))
    await page.setContent(entry ? '<style>body{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>' : '<canvas></canvas>')
    if (entry) await page.addScriptTag({ path: path.join(root, 'src/simulation/life.js') })
    await page.addScriptTag({ content: code })
    await draw(page)
  } finally {
    await browser.close()
  }
}

module.exports = { render, output, ffmpegPath, encode }
