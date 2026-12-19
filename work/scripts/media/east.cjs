const {render, output, ffmpegPath, encode} = require('./common.cjs')

async function* growth(page) {
  await page.setViewportSize({width: 1260, height: 720})
  for (let age = 0; age <= 6; age++) {
    await page.evaluate(age => landscape({x: 4160, y: 763, zoom: 1.08, age}), age)
    yield await page.screenshot()
  }
}

render({entry: 'landscapes.js', viewport: {width: 1440, height: 830}}, async page => {
  for (const [name, pose] of Object.entries({
    farm: {x: 3970, y: 778, zoom: .79},
    ranch: {x: 4010, y: 1690, zoom: 1},
    overview: {overview: true, zoom: .4},
    evening: {overview: true, zoom: .4, daylight: .02}
  })) {
    if (pose.overview) await page.setViewportSize({width: 2560, height: 1280})
    await page.evaluate(options => landscape(options), pose)
    await page.screenshot({path: output(name + '.png')})
  }
  await encode(ffmpegPath(), [
    '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '1', '-c:v', 'png', '-i', '-',
    '-vf', 'scale=920:-2,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer',
    '-loop', '0', output('growing.gif')
  ], growth(page))
}).catch(error => { console.error(error); process.exitCode = 1 })
