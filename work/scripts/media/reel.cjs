const fs = require('node:fs')
const { render, output, ffmpegPath, encode } = require('./common.cjs')

async function* frames(page) {
  for (let n = 0; n < 1080; n++) {
    const pic = Buffer.from(await page.evaluate(n => frame(n), n), 'base64')
    if (n % 120 === 70 || n === 300 || n === 42) fs.writeFileSync(output(`reel${n}.jpg`), pic)
    yield pic
    if (n % 120 === 0) console.log(n)
  }
}

render({ entry: 'reel.js', viewport: { width: 1280, height: 720 } }, async page => {
  await encode(ffmpegPath(), [
    '-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '24',
    '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
    '-pix_fmt', 'yuv420p', '-movflags', 'faststart', output('town.mp4')
  ], frames(page))
  console.log('done')
}).catch(error => { console.error(error); process.exitCode = 1 })
