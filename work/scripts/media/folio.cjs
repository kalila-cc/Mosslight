const fs = require('node:fs')
const { render, output, ffmpegPath, encode } = require('./common.cjs')

// Render the same pen strokes at twice the display size for clean looping art.
const contents = `import {folio} from './folio.js'
 const big=document.createElement('canvas'),small=document.createElement('canvas')
 small.width=750;small.height=565
 const c=small.getContext('2d')
 c.imageSmoothingQuality='high'
 window.frame=p=>{
  const t=1.4+1.45*(1-Math.cos(p*Math.PI*2))
  folio(big,t,p)
  c.drawImage(big,0,0,small.width,small.height)
  return small.toDataURL('image/png').split(',')[1]
 }`

async function* frames(page) {
  for (let i = 0; i < 90; i++) {
    yield Buffer.from(await page.evaluate(n => frame(n), i / 90), 'base64')
  }
}

render({ contents }, async page => {
  const gif = output('folio.gif')
  await encode(ffmpegPath(), [
    '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '15', '-c:v', 'png', '-i', '-',
    '-filter_complex', '[0:v]split[x][y];[x]palettegen=max_colors=112:stats_mode=diff[p];[y][p]paletteuse=dither=none:diff_mode=rectangle',
    '-loop', '0', gif
  ], frames(page))
  console.log(fs.statSync(gif).size, 'bytes')
}).catch(error => { console.error(error); process.exitCode = 1 })
