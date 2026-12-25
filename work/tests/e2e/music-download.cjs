// The game and IndexedDB, in an isolated browser with transport
// replaced by the original, local audio. Never hit a network in this suite.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {artifact}=require('../paths.cjs')
const catalog=require('../../scripts/music-catalog.cjs').musicCatalog()
const keys=Object.keys(catalog.tracks)
const {fileURLToPath}=require('node:url')
const app=path.dirname(fileURLToPath(require('../paths.cjs').appURL()))
const origin='https://moss.local'
const song=key=>path.resolve(__dirname,'../../src/audio/music',key+'.ogg')
;(async()=>{
 assert(!fs.existsSync(path.join(app,'music')))
 assert.equal(keys.length,12)
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']})
 const pause=Promise.withResolvers()
 try{
  const p=await b.newPage({viewport:{width:960,height:640},timezoneId:'Asia/Shanghai',serviceWorkers:'block'})
  p.setDefaultTimeout(9000)
  const errors=[],requests=[],wrong=[]
  let mode='none'
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',async r=>{
   const req=r.request(),url=new URL(req.url())
   if(url.origin===origin){
    if(url.pathname.includes('.ogg'))wrong.push(url.href)
    const file=path.join(app,url.pathname)
    return fs.existsSync(file)?r.fulfill({path:file}):r.fulfill({status:404})
   }
   if(!url.href.startsWith(catalog.raw)&&!url.href.startsWith(catalog.api))return r.abort()
   const key=path.basename(url.pathname,'.ogg'),api=url.href.startsWith(catalog.api)
   if(!keys.includes(key)||req.method()!=='GET'||req.headers().referer||
      api&&(url.searchParams.get('ref')!==catalog.ref||req.headers().accept!=='application/vnd.github.raw+json')){
    wrong.push(url.href);return r.abort()
   }
   requests.push([key,api])
   if(mode==='none'){wrong.push(key);return r.abort()}
   const headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/octet-stream'}
   if(mode==='pause'&&key===keys[1]){
    await pause.promise
    return r.abort().catch(()=>{})
   }
   if(mode==='bad'&&key===keys[2]){
    // A same-length corrupt track and a truncated fallback must both be rejected.
    const body=fs.readFileSync(song(key))
    body[0]^=255
    return r.fulfill({body:api?body.subarray(0,100):body,headers})
   }
   if(mode==='ok'&&key===keys[3]&&!api)return r.fulfill({status:503,headers})
   return r.fulfill({path:song(key),headers})
  })
  await p.addInitScript(()=>{
   const now=new Date(2026,3,12,12,45).getTime()
   Date.now=()=>now
   const host=new EventTarget()
   Object.defineProperty(window.chrome,'webview',{value:host})
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:sessionStorage.snapshot||
     JSON.stringify({version:1,hero:'mochi',settings:{season:'spring',mode:'random',music:45,ambient:false}})}))
    if(m.type==='save')sessionStorage.snapshot=m.data
   }
   const start=AudioBufferSourceNode.prototype.start
   window.tunes=[]
   AudioBufferSourceNode.prototype.start=function(...args){
    start.apply(this,args)
    if(this.loop&&this.buffer.duration>8)tunes.push(this)
   }
   window.recordings=(badHash)=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('mosslight-music')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
     const db=req.result,tx=db.transaction('tracks',badHash?'readwrite':'readonly')
     const store=tx.objectStore('tracks')
     if(badHash)store.put(new ArrayBuffer(3),badHash)
     const keys=store.getAllKeys()
     tx.oncomplete=()=>{db.close();resolve(keys.result.sort())}
     tx.onabort=()=>reject(tx.error)
    }
   })
  })
  const loc=s=>p.locator(s)
  const btn=name=>p.getByRole('button',{name,exact:true})
  const keysSaved=()=>p.evaluate(()=>recordings())
  const count=()=>p.evaluate(()=>tunes.length)
  const snap=async name=>{
   await p.waitForTimeout(400)
   const sheet=loc('.sheet-music')
   const overflow=await sheet.locator('.scroll').evaluate(el=>el.scrollWidth-el.clientWidth)
   assert(overflow<=1)
   await sheet.screenshot({path:artifact('music-'+name+'.png')})
  }
  const boot=async()=>{await loc('#clock').waitFor();await p.keyboard.press('s');await loc('.sheet-settings').waitFor()}
  const desktop=async s=>{
   await loc(s).waitFor();await p.waitForTimeout(350)
   const {x,y,width,height}=await loc(s).boundingBox()
   await p.evaluate(d=>send(d),{type:'click',x:x+width/2,y:y+height/2})
  }
  await p.goto(origin+'/index.html');await boot()
  await loc('.get-music').click()
  await snap('prompt')
  await btn('暂不下载').click()
  await loc('.get-music').waitFor()
  assert.deepEqual(requests,[])
  assert.equal(await count(),0)
  assert.deepEqual(await keysSaved(),[])
  await p.keyboard.press('Escape')
  await p.evaluate(()=>send({type:'mode',desktop:true}))
  await desktop('.desktop-paw')
  await desktop('.dock [title="背景音乐"]')
  await btn('下载并播放').waitFor()
  assert.deepEqual(requests,[])
  mode='pause'
  await desktop('.sheet-music .primary')
  await p.getByText('已下载 1 / 12 首').waitFor()
  await snap('progress')
  await desktop('.pack-actions button:first-child')
  await btn('继续下载').waitFor()
  pause.resolve()
  assert.deepEqual(await keysSaved(),[catalog.tracks[keys[0]].hash])
  assert.equal(await count(),0)
  console.log('Legacy music setting, decline, desktop consent and pause passed.')
  mode='none'
  await p.reload();await boot()
  await loc('.get-music').click()
  await btn('继续下载').waitFor()
  assert.deepEqual(requests,[[keys[0],false],[keys[1],false]])
  mode='bad'
  await btn('继续下载').click()
  await btn('重试下载').waitFor()
  await snap('retry')
  assert.equal((await keysSaved()).length,2)
  assert.equal(await count(),0)
  mode='ok'
  await btn('重试下载').click()
  await p.waitForFunction(()=>tunes.length===1)
  await loc('.music-storage').waitFor()
  assert.equal(await loc('.music-controls output').innerText(),'45%')
  assert.deepEqual(await keysSaved(),Object.values(catalog.tracks).map(t=>t.hash).sort())
  assert.equal(requests.filter(([key])=>key===keys[0]).length,1)
  assert.deepEqual(requests.filter(([,api])=>api).map(([key])=>key),[keys[2],keys[3]])
  console.log('Partial resume, hash rejection, backup endpoint, retry and automatic playback passed.')
  mode='none'
  const before=requests.length
  await p.reload();await boot()
  await p.waitForFunction(()=>tunes.length===1)
  await p.keyboard.press('t')
  const dial=loc('.time-dial')
  await dial.waitFor()
  const box=await dial.boundingBox(),a=(22-12)*Math.PI/12
  await dial.click({position:{x:box.width*(.5+.45*Math.sin(a)),y:box.height*(.5-.45*Math.cos(a))}})
  await loc('.time-dial[aria-valuenow="22"]').waitFor()
  await loc('.dial-confirm').click()
  await p.waitForFunction(()=>tunes.length===2)
  await p.keyboard.press('s')
  await loc('.music-setting').getByText('《萤火邮局》').waitFor()
  assert.equal(requests.length,before)
  // Simulate damaged storage. Reading it is local-only, including recovery.
  await p.evaluate(hash=>recordings(hash),catalog.tracks['spring-day'].hash)
  await p.reload();await boot()
  await loc('.get-music').click()
  await p.getByText(/有一首配乐不完整/).waitFor()
  assert.equal(requests.length,before)
  assert.equal((await keysSaved()).length,11)
  mode='repair'
  await btn('重试下载').click()
  await p.waitForFunction(()=>tunes.length===1)
  assert.deepEqual(requests.slice(before),[['spring-day',false]])
  mode='none'
  await btn('移除配乐').click()
  await snap('remove')
  await btn('取消').click()
  assert.equal((await keysSaved()).length,12)
  await btn('移除配乐').click()
  await btn('确认移除').click()
  await loc('.get-music').waitFor()
  assert.deepEqual(await keysSaved(),[])
  await p.waitForFunction(()=>tunes[0].context.state==='closed')
  const save=await p.evaluate(()=>JSON.parse(sessionStorage.snapshot))
  assert.equal(save.hero,'mochi')
  assert.equal(save.settings.music,0)
  assert.equal(save.settings.musicLast,45)
  assert.deepEqual(wrong,[])
  assert.deepEqual(errors,[])
  console.log('Offline restart, time change, manual repair and removal without losing game progress passed.')
 }finally{pause.resolve();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
