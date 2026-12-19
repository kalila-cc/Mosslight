const {appURL, artifact} = require('../paths.cjs')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const ctx=await browser.newContext({viewport:{width:1390,height:824},deviceScaleFactor:1,acceptDownloads:true})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 await p.route('https://**/*',r=>r.abort())
 const button=s=>p.locator(s).first().click({timeout:3500})
 const picture=async n=>p.screenshot({path:artifact('verify-'+n+'.png')})
 const wait=async t=>p.waitForTimeout(t),key=async k=>p.keyboard.press(k)
 try{
  await p.goto(appURL())
  await p.waitForSelector('#clock',{timeout:4500})
  assert(await p.evaluate(()=>!('paper' in town.settings)))
  await key('c')
  assert.equal(await p.evaluate(()=>town.settings.zoom),.8,'legacy magnifier shortcut must be retired')
  assert.equal(await p.locator('[title*="靠近看看"],[title*="拉远镜头"]').count(),0)
  await p.mouse.move(700,400);await p.mouse.wheel(0,-820);await wait(920)
  const closeZoom=await p.evaluate(()=>town.settings.zoom)
  assert(closeZoom>2)
  await picture('detail')
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:7000}),key('p')])
  const saved=await download.path()
  const bytes=fs.readFileSync(saved)
  assert.equal(bytes.toString('ascii',1,4),'PNG')
  assert(bytes.readInt32BE(16)>1390)
  assert(bytes.readInt32BE(20)>824)
  fs.writeFileSync(artifact('verify-card.png'),bytes)
  console.log('Card',bytes.length)
  await key('m');await wait(470)
  assert.equal(await p.evaluate(()=>town.settings.paper),undefined)
  await p.reload();await p.waitForSelector('#clock')
  assert.deepEqual(await p.evaluate(()=>[town.settings.zoom,town.settings.paper]),[closeZoom,undefined])
  await p.mouse.wheel(0,820);await wait(350);await key('m');await wait(800)
  assert.deepEqual(await p.evaluate(()=>[+town.settings.zoom.toFixed(3),town.settings.paper]),[.8,undefined])
  await key('a');await wait(450)
  await button('.sketch');await wait(180);await picture('tea')
  for(let i=0;i<4;i++){await button('.sketch');await wait(90)}
  await key('Escape');await wait(280)
  for(const [width,height] of [[600,490],[735,470],[875,500],[1024,650],[1680,1050]]){
   await p.setViewportSize({width,height});await wait(130)
   const fits=await p.evaluate(()=>{
    const boxes=['#clock','.toprow','.identity','.dock','.bottom-right'].map(q=>document.querySelector(q).getBoundingClientRect())
    return boxes.every((a,i)=>a.left>=0&&a.right<=innerWidth&&boxes.every((b,j)=>i===j||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))
   })
   console.log('HUD',width,height,fits)
   if(!fits)await picture('bounds'+width)
   assert(fits)
  }
  const all=await p.evaluate(async()=>{
   const events=[]
   for(const a of town.animals){
    town.follow(a.id)
    await new Promise(resolve=>setTimeout(resolve,180))
    events.push(a.id)
   }
   return events
  })
  assert.equal(all.length,12)
  assert.equal(errors.length,0)
  console.log('Verified camera, album, postcard, single palette and 12 heroes')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
