// Independent Canvas concept. No game entry point or save system is started.
const fs = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {build} = require('esbuild')
const {output} = require('./common.cjs')
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const src = path.resolve(__dirname, '../../src/media/world-map')
const folder = output('atlas-sketch')
const file = path.join(folder, 'Mosslight-Map.html')

async function preview() {
  fs.mkdirSync(folder, {recursive:true})
  const bundle = await build({
    entryPoints:[path.join(src, 'atlas.js')], bundle:true, write:false, minify:true,
    target:'chrome110', legalComments:'inline'
  })
  const js = bundle.outputFiles[0].text.replaceAll('</script','<\\/script')
  const template = fs.readFileSync(path.join(src,'view.html'),'utf8')
  fs.writeFileSync(file, template.replace('/*app*/', () => js))
  console.log('World map:',file)
}

async function check() {
  const b = await chromium.launch({channel:'chrome', headless:true})
  try {
    const errors = []
    const p = await b.newPage({viewport:{width:1600,height:900},reducedMotion:'no-preference'})
    p.setDefaultTimeout(5000)
    p.on('pageerror',e=>errors.push(e.message))
    await p.route('https://**/*',route=>route.abort())
    await p.goto(pathToFileURL(file).href)
    await p.waitForSelector('canvas[data-ready=true]')
    const shot = name => p.screenshot({path:path.join(folder, name+'.png')})
    const click = id => p.locator('[data-id="'+id+'"]').click()
    await p.waitForTimeout(240)
    // Check water independently of the moving train, ferry and windmill.
    // Keep a few opaque landmarks in the same samples to catch overdraw.
    const projected = await build({entryPoints:[path.join(src,'layout.js')],bundle:true,write:false,format:'cjs'})
    const geometry={}
    Function('module',projected.outputFiles[0].text)(geometry)
    const islandRect=(x,y,w,h)=>{
      const {offshore}=geometry.exports
      const [l,t]=offshore([x,y]),[r,b]=offshore([x+w,y+h])
      return [Math.ceil(l),Math.ceil(t),Math.floor(r)-Math.ceil(l),Math.floor(b)-Math.ceil(t)]
    }
    const samples = () => p.locator('canvas').evaluate((el,island)=>{
      const ctx=el.getContext('2d')
      const areas={falls:[529,194,55,79],ripples:[506,279,98,19],tide:[882,628,44,62],
        offshore:[936,133,166,146],pier:[856,717,68,13],...island}
      return Object.fromEntries(Object.entries(areas).map(([id,rect])=>
        [id,Array.from(ctx.getImageData(...rect).data).join(',')]))
    },{stairs:islandRect(1320,321,53,56),palm:islandRect(1219,306,25,32)})
    const first = await samples()
    await p.waitForTimeout(360)
    const next = await samples()
    for(const id of ['falls','ripples','tide','offshore']) assert.ok(first[id] !== next[id],id+' moves')
    for(const id of ['stairs','pier','palm']) assert.ok(first[id] === next[id],id+' stays clear of waves')
    await shot('Mosslight-Map')
    await click('pause')
    await p.mouse.move(1041,30)
    await p.waitForTimeout(230)
    const frame = () => p.locator('canvas').evaluate(el=>el.toDataURL())
    const still = await frame()
    await p.waitForTimeout(120)
    assert.ok(still === await frame(), 'pause freezes the map')
    for(const [i,id] of ['valley','town','isle'].entries()) {
      await click(id)
      await p.waitForTimeout(960)
      assert.equal(await p.locator('[data-id="'+id+'"]').evaluate(el=>el.style.left),'50%')
      await shot('focus-'+(i+1))
      await p.keyboard.press('Escape')
      await p.waitForTimeout(950)
    }
    await p.mouse.move(680,590)
    await p.mouse.wheel(0,-280)
    await p.waitForTimeout(700)
    const zoomed = await frame()
    assert.ok(still !== zoomed, 'wheel zoom')
    await p.mouse.down()
    await p.mouse.move(828,544,{steps:7})
    await p.mouse.up()
    assert.ok(zoomed !== await frame(), 'pan')
    await click('reset')
    await click('pause')
    await p.mouse.move(1200,837)
    await p.waitForTimeout(1000)
    const playing = await frame()
    await p.waitForTimeout(220)
    assert.ok(playing !== await frame(), 'play')
    assert.deepEqual(errors,[])
    console.log('Offline map, waterfall, ripples, tide, ocean, occlusion, three regions, pause, pan, zoom, reset and animation passed.')
  } finally { await b.close() }
}
preview().then(()=>process.argv.includes('--check') && check()).catch(e=>{console.error(e);process.exitCode=1})
