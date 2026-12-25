// Play the production recordings through the same download and storage path.
// No server, network traffic, persistent profile or audible output.
const {appURL}=require('../paths.cjs')
const catalog=require('../../scripts/music-catalog.cjs').musicCatalog()
const fs=require('node:fs'), {fileURLToPath}=require('node:url'), path=require('node:path')
const {chromium}=require('playwright-core'), assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:720},timezoneId:'UTC',reducedMotion:'reduce',serviceWorkers:'block'})
  p.setDefaultTimeout(12000)
  const errors=[],downloads=[],origin='http://127.0.0.1:8765',dir=path.dirname(fileURLToPath(appURL()))
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',route=>{
   const url=new URL(route.request().url())
   if(url.href.startsWith(catalog.raw)){
    const key=path.basename(url.pathname,'.ogg')
    if(!catalog.tracks[key])return route.abort()
    downloads.push(key)
    return route.fulfill({path:path.resolve(__dirname,'../../src/audio/music',key+'.ogg'),headers:{'Access-Control-Allow-Origin':'*'}})
   }
   if(url.origin!==origin||!/^\/[a-zA-Z0-9_./-]+$/.test(url.pathname)||url.pathname.split('/').includes('..'))return route.abort()
   const file=path.join(dir,url.pathname)
   return route.fulfill(fs.existsSync(file)?{path:file}:{status:404})
  })
  await p.clock.setFixedTime(new Date('2026-04-12T12:00:00Z'))
  await p.addInitScript(names=>{
   window.reads=[]
   const get=IDBObjectStore.prototype.get
   IDBObjectStore.prototype.get=function(id){
    if(this.name==='tracks')reads.push(names[id])
    return get.call(this,id)
   }
   const host=new EventTarget()
   window.chrome=window.chrome||{}
   Object.defineProperty(window.chrome,'webview',{value:host})
   const legacy={version:1,hero:'mochi',settings:{season:'spring',mode:'random'}}
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>host.dispatchEvent(new MessageEvent('message',{
     data:{type:'load',data:sessionStorage.snapshot||JSON.stringify(legacy)}
    })))
    if(m.type==='save')sessionStorage.snapshot=m.data
   }
   // Observe real decoded loops, including any late starts after a cancellation.
   window.loops=[]
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    start.apply(this,args)
    if(this.loop)loops.push(this)
   }
  },Object.fromEntries(Object.entries(catalog.tracks).map(([name,track])=>[track.hash,name])))
  const readCount=()=>p.evaluate(()=>reads.length)
  const toggle=p.getByRole('switch',{name:'背景音乐'})
  const volume=async value=>{
   assert.equal(await p.evaluate(()=>town.settings.music),value)
   assert.equal(await p.locator('.music-controls output').innerText(),value+'%')
  }
  const playing=async(season,period)=>{
   await p.waitForFunction(([s,t])=>town.season===s&&town.musicPeriod===t&&town.musicStatus==='playing',[season,period])
   assert.equal(await p.evaluate(()=>reads.at(-1)),season+'-'+(period==='morning'?'day':period))
   assert(await p.evaluate(()=>loops.at(-1)?.buffer.duration>0))
  }
  await p.goto(origin+'/index.html')
  await p.locator('#clock').waitFor()
  await p.keyboard.press('s')
  await p.locator('.get-music').click()
  assert.equal(await p.evaluate(()=>town.settings.music),0)
  assert.deepEqual(downloads,[])
  await p.getByRole('button',{name:'下载并播放'}).click()
  await playing('spring','day')
  await p.locator('.music-setting').getByText('《麦香小巷》').waitFor()
  await volume(35)
  await p.getByRole('button',{name:'提高音量'}).click()
  await volume(40)
  assert.equal(await readCount(),1)
  await toggle.click()
  await volume(0)
  await p.waitForFunction(()=>town.musicStatus==='off'&&loops[0].context.state==='closed')
  await toggle.click()
  await volume(40)
  await playing('spring','day')

  await p.keyboard.press('Escape')
  await p.keyboard.press('y')
  await p.locator('.season-dial').waitFor()
  const before=await readCount()
  await p.evaluate(()=>town.previewSeason('summer'))
  await p.waitForFunction(()=>town.seasonPreview==='summer')
  await playing('spring','day')
  assert.equal(await readCount(),before)
  await p.keyboard.press('Escape')
  await p.evaluate(()=>town.setSeason('winter'))
  await playing('winter','day')
  const dayRequests=await readCount(),dayLoops=await p.evaluate(()=>loops.length)
  await p.evaluate(()=>town.setHour(7))
  await playing('winter','morning')
  await p.evaluate(()=>town.setHour(12))
  await playing('winter','day')
  assert.equal(await readCount(),dayRequests)
  assert.equal(await p.evaluate(()=>loops.length),dayLoops)
  await p.evaluate(()=>town.setHour(22))
  await playing('winter','night')
  await p.keyboard.press('s')
  await p.locator('.music-setting').getByText('《萤火邮局》').waitFor()
  await p.keyboard.press('Escape')

  const count=await p.evaluate(()=>{
   town.setHour(7)
   town.setSeason('autumn')
   town.setHour(18)
   town.config('music',0)
   return loops.length
  })
  await p.waitForFunction(()=>town.musicStatus==='off'&&loops.at(-1).context.state==='closed')
  assert.equal(await p.evaluate(()=>loops.length),count)
  await p.evaluate(()=>town.config('music',40))
  await playing('autumn','evening')
  await p.keyboard.press('s')
  await p.locator('.music-setting').getByText('《晚风过桥》').waitFor()
  await p.reload()
  await p.locator('#clock').waitFor()
  await p.keyboard.press('s') // Also unlock Web Audio if autoplay is blocked.
  await volume(40)
  await playing('autumn','day')
  await p.keyboard.press('Escape')
  // Desktop input uses the host message channel, not trusted pointer events.
  await p.evaluate(()=>{
   function send(data){window.chrome.webview.dispatchEvent(new MessageEvent('message',{data}))}
   send({type:'mode',desktop:true})
   window.desktopClick=selector=>{
    const rect=document.querySelector(selector).getBoundingClientRect()
    send({type:'click',x:rect.x+rect.width/2,y:rect.y+rect.height/2})
   }
  })
  await p.locator('.desktop-paw').waitFor()
  await p.evaluate(()=>desktopClick('.desktop-paw'))
  const button='.dock [title="背景音乐"]'
  await p.locator(button).waitFor()
  await p.evaluate(s=>desktopClick(s),button)
  await p.waitForFunction(()=>town.musicStatus==='off')
  await p.evaluate(s=>desktopClick(s),button)
  await playing('autumn','day')
  assert.equal(await p.evaluate(()=>town.settings.music),40)
  assert.deepEqual(downloads,Object.keys(catalog.tracks))
  // Listen only through an OfflineAudioContext in this muted browser.
  // The two areas must fade in an unpitched layer without replacing music.
  const loopCount=await p.evaluate(()=>loops.length)
  await p.evaluate(()=>town.observe('isle'))
  await p.waitForFunction(n=>loops.length>n,loopCount)
  await p.evaluate(()=>town.observe('valley'))
  await p.waitForFunction(()=>loops.some(b=>b.buffer?.length===127103))
  assert.equal(await p.evaluate(()=>new Set(loops.slice(-3).map(b=>b.context)).size),1)
  await p.evaluate(()=>{town.config('ambient',false);town.config('music',0)})
  await p.waitForFunction(()=>town.musicStatus==='off'&&loops.at(-1).context.state==='closed')
  const bg=require('esbuild').buildSync({entryPoints:[path.resolve(__dirname,'../../src/audio/landscape.js')],bundle:true,globalName:'acoustic',format:'iife',write:false})
  const offline=await browser.newPage()
  await offline.addScriptTag({content:bg.outputFiles[0].text})
  const rms=await offline.evaluate(async()=>{
   const result={}
   for(const key of ['wash','brook','pines']){
    const ac=new OfflineAudioContext(2,48000*4,48000)
    const fx=acoustic.landscape(ac)
    fx.update(1,{[key]:1})
    const samples=(await ac.startRendering()).getChannelData(0)
    const level=Math.sqrt(samples.reduce((n,s)=>n+s*s,0)/samples.length)
    result[key]=level
    fx.close()
   }
   return result
  })
  for(const [key,level] of Object.entries(rms))assert.ok(level>.00065&&level<.013,key+' environmental level '+level)
  console.log('Ambient beds at full gain (RMS)',rms)
  assert.deepEqual(errors,[])
  console.log('Passed silent legacy save, BGM controls, preview, season, clock, cancellation and restart')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
