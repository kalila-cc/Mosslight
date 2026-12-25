// Acceptance test on a local browser profile. The clock advances only
// inside the preview page, the host bridge uses in-memory snapshots.
const {appURL, artifact} = require('../paths.cjs')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const dest=process.argv[3]||artifact('east-checks')
 fs.mkdirSync(dest,{recursive:true})
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1,timezoneId:'Asia/Shanghai'})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{
   const date=Date.now,at=new Date(2026,11,17,10,15).getTime()-date()
   let days=0
   Date.now=()=>date()+at+days*86400000
   window.nextDay=n=>days+=n
   if(sessionStorage.pasture){
    const {life}=JSON.parse(sessionStorage.pasture)
    Date.now=()=>life.at
    localStorage.setItem('mosslight.play.1',sessionStorage.pasture)
   }
   const before=CanvasRenderingContext2D.prototype.setTransform
   CanvasRenderingContext2D.prototype.setTransform=function(...a){
    if(this.canvas.id==='town'&&a.length===6&&a[0]>0&&a[4]!==0){
     const k=this.canvas.width/innerWidth
     window.geo={z:a[0]/k,x:a[4]/k,y:a[5]/k}
    }
    return before.apply(this,a)
   }
   const host=new EventTarget()
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({version:1,settings:{mode:'random',zoom:.8},hero:'ginger'})}))
    if(m.type==='save'){
     window.saved=JSON.parse(m.data)
     // Keep the exact stock and serving count from the same save, including
     // pagehide. The next page reads this observation, never as game input.
     if(window.served!==undefined)sessionStorage.tomatoes=JSON.stringify({
      stock:saved.farm.beds.tomato.stock,served:window.served
     })
    }
   }
   window.chrome=window.chrome||{}
   Object.defineProperty(window.chrome,'webview',{value:host})
  })
  p.setDefaultTimeout(8000)
  const wait=t=>p.waitForTimeout(t)
  const click=async s=>{await p.locator(s).click();await wait(390)}
  const snap=async n=>p.screenshot({path:path.join(dest,n+'.png')})
  const save=()=>p.evaluate(()=>saved)
  const bridge=async s=>{
   const q=await p.locator(s).boundingBox()
   assert(q,s)
   const viewport=p.viewportSize()
   assert(q.y>=0 && q.y+q.height<=viewport.height && q.x>=0 && q.x+q.width<=viewport.width,'outside window '+s+JSON.stringify(q))
   await p.evaluate(data=>send(data),{type:'click',x:q.x+q.width/2,y:q.y+q.height/2});await wait(410)
  }
  const ground=async(x,y,desktop=false)=>{
   const pt=await p.evaluate(([x,y])=>[geo.x+geo.z*x,geo.y+geo.z*y],[x,y])
   assert(pt[0]>0&&pt[0]<1366&&pt[1]>0&&pt[1]<768)
   if(desktop)await p.evaluate(data=>send(data),{type:'click',x:pt[0],y:pt[1]})
   else await p.mouse.click(...pt)
   await wait(420)
  }
  await p.goto(appURL())
  await p.waitForSelector('#clock')
  await wait(600)
  const old=await save()
  assert.equal(old.life.residents.length,20)
  assert(old.life.residents.some(a=>a.id==='lang'))
  assert.equal(Object.keys(old.farm.beds).length,6)
  await p.keyboard.press('m');await wait(500);await snap('atlas')
  assert.equal(await p.locator('.atlas-map button').count(),9)
  assert.equal(await p.locator('.atlas-footer .pick-link').innerText(),'菜园手册 · 番茄熟了')
  await click('.atlas-map [aria-label="看看贝壳湾"]')
  await wait(1360);await snap('bay-live')
  const bayX=await p.evaluate(()=>(innerWidth/2-geo.x)/geo.z)
  assert(Math.abs(bayX-5260)<3,'bay frame '+bayX)
  await ground(5700,1290)
  await p.waitForSelector('.world-page [data-region="isle"][aria-pressed="true"]')
  assert.match(await p.locator('.ticket').innerText(),/贝壳港/)
  await click('.world-close')
  await p.keyboard.press('m');await wait(500)
  await click('.atlas-map [aria-label="看看风车菜园"]')
  await wait(1360);await snap('field-live')
  const x=await p.evaluate(()=>(innerWidth/2-geo.x)/geo.z)
  assert(Math.abs(x-3975)<3,'map frame '+x)
  await ground(4160,646)
  await p.waitForSelector('.seed-body')
  await snap('tomato')
  assert.match(await p.locator('.seed-info h3').innerText(),/番茄/)
  assert.equal(await p.getByRole('button',{name:'看看菜地',exact:true}).count(),1)
  await click('.seed-info .pick-link')
  const queued=await save()
  assert.deepEqual(queued.farm.beds.tomato,old.farm.beds.tomato,'request alone cannot remove or credit a crop')
  assert(await p.locator('.seed-info .pick-link').isDisabled())
  assert.match(await p.locator('.atlas-footer').innerText(),/跟随阿葵/)
  await snap('commission')
  await click('.sheet-fields .atlas-footer button:first-child')
  assert.equal(await p.locator('.sheet-map .atlas-footer .pick-link').innerText(),'菜园手册','a pending crop no longer needs a reminder')
  await p.reload();await p.waitForSelector('#clock')
  assert.equal(await p.evaluate(()=>town.life.harvestPending(town.farm.find('tomato'))),true)
  // Advance the test clock in small steps to observe a real approach and pickup.
  const batch=await p.evaluate(()=>{
   const real=Date.now,epoch=real();Date.now=()=>epoch+6*(real()-epoch)
   // A real visitor can eat a tomato loaf while the gardener is watering.
   // Count only a successful delivery from the real market.
   const farm=town.farm,serve=farm.serve,b=farm.find('tomato')
   window.served=0
   farm.serve=()=>{
    const food=serve()
    if(food===b.name)window.served++
    return food
   }
   return farm.yieldFor(b)
  })
  const receipt=()=>p.evaluate(()=>JSON.parse(sessionStorage.tomatoes))
  await p.waitForFunction(()=>town.byId('farmer').harvest?.plot==='tomato',null,{timeout:30000})
  assert(await p.evaluate(()=>town.farm.ready(town.farm.find('tomato'))))
  await p.waitForFunction(()=>saved.farm.beds.tomato.sown===saved.farm.day)
  const picked=await save()
  assert.equal(picked.life.journal.filter(j=>j.text.includes('份番茄')).length,1)
  assert.equal(picked.farm.beds.tomato.sown,picked.farm.day)
  const first=await receipt()
  assert(batch>=3)
  assert.equal(first.stock+first.served,batch,'the full tomato harvest must be accounted for')
  const clearWeather=()=>{
   const sky=town.weather.get
   town.weather={...town.weather,get:ms=>({...sky(ms),kind:'clear'})}
  }
  await p.evaluate(clearWeather)
  await p.evaluate(()=>{
   town.setHour(13)
   // This preview starts with random weather. Use a dry row for the trip.
   const b=town.farm.find('carrot')
   b.watered=-1;b.drinks=0
   town.showFarm('tomato')
  });await wait(420)
  await click('.seed-tabs button:nth-child(4)')
  assert.match(await p.locator('.seed-info .pick-link').innerText(),/请阿葵浇水/)
  await click('.seed-info .pick-link')
  assert.equal((await save()).farm.beds.carrot.watered,-1,'requesting water must not wet the soil')
  assert(await p.locator('.seed-info .pick-link').isDisabled())
  assert.match(await p.locator('.atlas-footer').innerText(),/跟随阿葵/)
  await p.waitForFunction(()=>town.byId('farmer').watering?.stage==='pour',null,{timeout:25000})
  assert.equal(await p.evaluate(()=>town.byId('farmer').watering.plot),'carrot')
  await p.waitForFunction(()=>saved.farm.beds.carrot.watered===saved.farm.day)
  await p.getByRole('button',{name:'已浇水',exact:true}).waitFor()
  const water=await save()
  assert.equal(water.farm.beds.carrot.watered,water.farm.day)
  assert(await p.locator('.seed-info .pick-link').isDisabled())
  await p.reload();await p.waitForSelector('#clock')
  const reload=await save()
  assert.equal(reload.farm.beds.tomato.sown,picked.farm.day)
  const last=await receipt()
  assert.equal(last.stock+last.served,batch,'only an actual sale may use harvested produce')
  assert.equal(reload.farm.beds.tomato.stock,last.stock,'reload must restore the final saved stock')
  console.log('Tomato harvest, served, restored',batch,last.served,last.stock)
  assert.equal(reload.farm.beds.carrot.watered,picked.farm.day)
  // Reload restores random weather. The uncovered pasture bench closes
  // in the rain, so restore the dry fixture before testing its click.
  await p.evaluate(clearWeather)
  await p.evaluate(()=>nextDay(1));await wait(1900)
  assert.equal(await p.evaluate(()=>town.sky.kind),'clear')
  const tomorrow=await save()
  assert.equal(tomorrow.farm.day,picked.farm.day+1)
  assert.equal(tomorrow.farm.beds.tomato.sown,picked.farm.day)
  // An overnight visitor may already be walking to the apparently empty
  // bench. Keep the next day's real farm, but stage the desktop checks
  // with a fresh roster and a fixed clock so neither reservation expires.
  await p.evaluate(()=>{
   const {hero,settings,farm,life:{at}}=saved
   sessionStorage.pasture=JSON.stringify({version:1,hero,settings,farm,life:{at}})
  })
  await p.reload();await p.waitForSelector('#clock')
  await p.evaluate(clearWeather)
  const bench=await p.evaluate(()=>{
   town.setHour(10)
   const q=town.points.find(p=>p.kind==='watch')
   town.life.approach('fisher',q.id,-1)
   town.life.approach('tea',q.id,1)
   return q.id
  })
  const goal=id=>p.evaluate(id=>town.life.serialize().residents.find(a=>a.id===id).brain.goal,id)
  assert.equal((await goal('fisher'))?.slot,-1)
  assert.equal((await goal('tea'))?.slot,1)
  await p.evaluate(()=>send({type:'mode',desktop:true}));await wait(330)
  await bridge('.desktop-paw')
  await bridge('.dock [title="小镇地图"]')
  assert.equal(await p.locator('.sheet-map .atlas-footer .pick-link').innerText(),'菜园手册 · 2 种菜熟了')
  await bridge('.atlas-map [aria-label="看看铃兰牧场"]')
  await wait(1350);await snap('garden-live')
  const before=await goal('ginger')
  await ground(4010,1720,true)
  assert.match(await p.evaluate(()=>town.notice),/坐满/)
  assert.deepEqual(await goal('ginger'),before,'a full bench must not change an existing plan')
  assert.equal(await p.evaluate(bench=>town.life.approach('tea',bench),bench),true)
  await ground(4010,1720,true)
  const following=(await save()).life.residents.find(a=>a.id==='ginger')
  assert.equal(following.action,'去牧场长椅')
  assert.equal(following.brain.goal.place,bench)
  assert.equal(following.brain.goal.slot,1)
  assert.equal((await goal('fisher')).slot,-1)
  await bridge('.dock [title="小镇地图"]')
  await bridge('.atlas-footer .pick-link')
  await p.setViewportSize({width:625,height:475})
  await wait(440);await snap('small')
  await bridge('.atlas-footer button:first-child')
  await snap('small-atlas')
  await bridge('.atlas-map [aria-label="看看贝壳湾"]')
  await wait(1350)
  await snap('small-bay')
  assert.equal(await p.evaluate(()=>document.elementFromPoint(geo.x+5295*geo.z,geo.y+1576*geo.z)?.id),'town','toolbar covers the sandcastle')
  await ground(5295,1576,true)
  assert.equal((await save()).life.residents.find(a=>a.id==='ginger').action,'去小沙堡')
  await bridge('.dock [title="小镇地图"]')
  await bridge('.sheet-map header button')
  await bridge('.desktop-paw')
  assert.equal(await p.locator('.sheet').count(),0)
  assert.equal((await save()).hero,'ginger')
  assert.deepEqual(errors,[])
  console.log('Passed map travel, crop click, harvest, water, reload, midnight, full and available pasture bench, beach, ferry and desktop controls.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
