// Real canvas and WebView message bridge, with the save and both clocks
// confined to this test's temporary browser context.
const {appURL,artifact}=require('../paths.cjs')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {chromium}=require('playwright-core')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const out=artifact('regions')
 fs.mkdirSync(out,{recursive:true})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},timezoneId:'Asia/Shanghai'})
  p.on('pageerror',e=>{errors.push(e.stack);console.error(e)})
  p.setDefaultTimeout(15000)
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{
   let stamp=Number(sessionStorage.getItem('stamp'))||new Date(2026,3,10,10,30,0).getTime()
   window.advance=seconds=>{stamp+=1000*seconds;sessionStorage.setItem('stamp',String(stamp))}
   Date.now=()=>stamp
   const host=new EventTarget()
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:sessionStorage.getItem('save')||
      JSON.stringify({version:1,settings:{mode:'random',season:'spring',zoom:.86},hero:'ginger'})}))
    if(m.type==='save')sessionStorage.setItem('save',m.data)
   }
   window.chrome=window.chrome||{}
   Object.defineProperty(window.chrome,'webview',{value:host})
  })
  const setup=async()=>{
   await p.waitForFunction(()=>!!window.town)
   await p.evaluate(()=>{
    const weather=town.weather.get
    window.conditions='clear'
    town.weather={...town.weather,get:t=>({...weather(t),kind:window.conditions})}
    town.setHour(11)
    advance(2)
   })
  }
  const wait=t=>p.waitForTimeout(t)
  const click=async s=>{await p.locator(s).first().click();await wait(330)}
  const region=async id=>p.waitForFunction(id=>town.region.id===id,id)
  const press=async k=>{await p.keyboard.press(k);await wait(380)}
  const tick=async seconds=>{await p.evaluate(n=>advance(n),seconds);await wait(310)}
  const snap=async name=>{await wait(170);await p.screenshot({path:path.join(out,name+'.png')})}
  const bridge=async s=>{
   const box=await p.locator(s).first().boundingBox()
   assert.ok(box,'missing '+s)
   const {width,height}=p.viewportSize()
   const data={type:'click',x:box.x+box.width/2,y:box.y+box.height/2}
   assert.ok(data.x>=0&&data.y>=0&&data.x<width&&data.y<height,'offscreen '+s)
   await p.evaluate(m=>send(m),data);await wait(390)
  }
  await p.goto(appURL())
  await setup()
  await click('.open-atlas')
  await p.waitForSelector('.world-print canvas[data-ready]')
  // The little train rounds the eastern loop at x=575 on a 1600-unit
  // sheet. Leave room for the smokestack and the tag's border as well.
  for(const [width,height] of [[420,760],[1280,720]]){
   await p.setViewportSize({width,height})
   const left=await p.locator('.land-town .region-tag').evaluate(el=>{
    const map=el.closest('.world-print').getBoundingClientRect()
    return (el.getBoundingClientRect().left-map.left)*1600/map.width
   })
   assert.ok(left>594,'town label covers the track at '+width)
  }
  await click('[data-region="isle"]')
  await snap('island-ticket')
  await click('.look-around');await region('isle')
  assert.equal(await p.evaluate(()=>town.world.where('ginger')),'town')
  await press('m')
  assert.equal(await p.locator('.atlas-map button').count(),6)
  await click('[aria-label="看看灯塔岬"]')
  await wait(1100)
  assert.ok(await p.evaluate(()=>Math.abs(town.view.x-2010)<2))
  await press('w');await click('[data-region="town"]')
  await click('.look-around');await region('town')
  assert.equal(await p.evaluate(()=>town.id),'ginger')
  await p.evaluate(()=>{window.conditions='storm';advance(2)})
  await p.waitForFunction(()=>town.sky.kind==='storm')
  await press('w');await click('[data-region="isle"]')
  assert.ok(await p.locator('.ticket .pick-link').isDisabled())
  assert.match(await p.locator('.ticket').innerText(),/停航/)
  await p.evaluate(()=>{window.conditions='clear';advance(2)})
  await p.waitForFunction(()=>town.sky.kind==='clear')
  await click('.pair')
  await click('[aria-label="和吐司同行"]')
  await click('.ticket .pick-link')
  assert.deepEqual(await p.evaluate(()=>town.world.trip().ids),['ginger','toast'])
  await click('.journey-cancel')
  assert.equal(await p.evaluate(()=>town.world.trip()),null)

  await press('w');await click('[data-region="isle"]')
  await click('.pair');await click('[aria-label="和吐司同行"]')
  await click('.ticket .pick-link')
  await click('.journey button.row')
  const voyageTime=await p.evaluate(()=>town.world.trip().ride)
  assert.equal(await p.evaluate(()=>town.world.trip().arrive-town.world.trip().castOff),voyageTime*1000)
  await tick(voyageTime*.35);await p.waitForSelector('canvas#town[data-voyage~=ginger]')
  await snap('sailing')
  // On board the two upper corners stay available, but the dock and
  // protagonist switcher must not take the player out of the crossing.
  await p.evaluate(()=>{window.conditions='fog';town.setHour(11);send({type:'mode',desktop:true})})
  await p.waitForSelector('.desktop-paw')
  await bridge('.desktop-paw')
  assert.match(await p.locator('#clock strong').innerText(),/有雾/)
  assert.equal(await p.locator('.desktop .identity,.dock').count(),0)
  await snap('sailing-fog')
  await bridge('.desktop-settings')
  await bridge('.sheet-settings header button')
  assert.deepEqual(await p.evaluate(()=>town.world.trip().ids),['ginger','toast'])
  await p.reload();await setup()
  await p.waitForSelector('.journey.riding')
  assert.equal(await p.evaluate(()=>town.world.trip().stage),'ride')
  await tick(await p.evaluate(()=>(town.world.trip().arrive-Date.now())/1000+.25));await region('isle')
  assert.equal(await p.evaluate(()=>town.world.where('toast')),'isle')
  assert.ok(await p.evaluate(()=>Math.abs(town.hero().x-town.byId('toast').x)>79))
  await snap('together')
  await press('w');await click('[data-region="valley"]')
  assert.match(await p.locator('.route-line').innerText(),/换乘/)
  await click('.ticket .pick-link')
  await click('.journey button.row')
  await tick(voyageTime+.25);await region('town')
  assert.equal(await p.evaluate(()=>town.world.trip().mode),'rail')
  await tick(2);await snap('by-train')
  await click('.journey button.row');await region('valley')
  assert.equal(await p.evaluate(()=>town.world.where('toast')),'isle')
  await press('m')
  assert.equal(await p.locator('.atlas-map button').count(),7)
  const bottom=await p.locator('[aria-label="看看松果车站"] span').evaluate(el=>{
   const map=el.closest('.atlas-map').getBoundingClientRect()
   return (el.getBoundingClientRect().bottom-map.top)*380/map.height+8
  })
  assert.ok(bottom<284,'the station tag covers the parked train')
  // Looking at a whole landmark never writes over the follow lens.
  await click('[aria-label="看看鹿鸣湖"]')
  await wait(1150)
  assert.deepEqual(await p.evaluate(()=>[town.view.y,town.cameraZoom(),town.settings.zoom]),[1374,.6,.86])
  await snap('lake-overlook')
  await press('Home')
  assert.equal(await p.evaluate(()=>town.cameraZoom()),.86)
  await press('m')
  await click('[aria-label="看看鹿鸣湖"]')
  await p.mouse.move(425,285)
  await p.mouse.wheel(0,-100);await wait(310)
  const manual=await p.evaluate(()=>town.cameraZoom())
  assert(manual>.6&&manual<.72,'wheel jumped to the old follow zoom')
  await press('Home')
  assert.equal(await p.evaluate(()=>town.cameraZoom()),manual)
  await p.evaluate(()=>town.config('zoom',.86))
  await press('m')
  await click('[aria-label="看看竹隐溪谷"]')
  await press('a')
  await click('[aria-label="跟随枫糖"]')
  await tick(3);await wait(725);await snap('bamboo')
  assert.equal(await p.evaluate(()=>town.id),'maple')
  // The portrait book filters by actual location, including visitors.
  // Looking through it should not send the previous hero on a trip.
  await press('a')
  await click('.cast-areas button:has-text("潮汐岛")')
  assert.equal(await p.locator('[aria-label="跟随吐司"]').count(),1)
  assert.equal(await p.locator('[aria-label="跟随姜饼"]').count(),0)
  await click('.picker .seg button:has-text("人物")')
  assert.ok(await p.locator('.animal-grid b').evaluateAll(rows=>rows.every(b=>b.offsetHeight<=1.6*parseFloat(getComputedStyle(b).fontSize))))
  await snap('island-residents')
  await click('[aria-label="跟随手作师小汐"]')
  await region('isle')
  assert.deepEqual(await p.evaluate(()=>[town.id,town.world.where('maple'),town.world.trip()]),['xi','valley',null])
  await press('f')
  assert.equal(await p.locator('[aria-label="邀请吐司"]').count(),1)
  assert.equal(await p.locator('[aria-label="邀请姜饼"]').count(),0)
  await press('Escape')
  await press('a')
  await click('.cast-areas button:has-text("雾松山谷")')
  await click('.picker .seg button:has-text("动物")')
  await click('[aria-label="跟随姜饼"]')
  await region('valley')
  assert.equal(await p.evaluate(()=>town.id),'ginger')
  await p.evaluate(()=>{town.setSeason('winter');window.conditions='rain';advance(3)})
  await p.waitForFunction(()=>town.sky.kind==='snow')
  await p.evaluate(()=>send({type:'mode',desktop:true}))
  await p.setViewportSize({width:800,height:520})
  await bridge('.desktop-paw')
  await bridge('.dock [title="本地地图"]')
  await bridge('.travel-link')
  await bridge('[data-region="town"]')
  await snap('desktop-ticket')
  await bridge('.look-around')
  await region('town')
  assert.equal(await p.evaluate(()=>town.sky.kind),'rain')
  await bridge('.desktop-paw')
  await p.reload();await setup()
  assert.deepEqual(await p.evaluate(()=>[town.region.id,town.season,town.world.where('ginger'),town.world.where('toast')]),['town','winter','valley','isle'])
  // The lower half of the pool is not a generic call target. Exercise a
  // real pointer and then the desktop bridge against the same saved party.
  await p.setViewportSize({width:1280,height:720})
  await p.evaluate(()=>{
   const m=town
   m.world.focus('valley','herbal')
   window.positionGuest=(id,x)=>{
    const a=m.byId(id)
    m.life.act('pet',a.x,a.y,id)
    Object.assign(a,{x,y:1147})
   }
   positionGuest('herbal',561)
   m.view={x:696,y:978,zoom:1.52}
   m.settings.speech=false
  })
  await wait(650)
  await p.mouse.click(640,360)
  await tick(12)
  assert.equal(await p.evaluate(()=>town.hero().activity),'bath')
  await p.evaluate(()=>{
   send({type:'mode',desktop:true})
   town.world.focus('valley','master');positionGuest('master',821)
   town.view={x:696,y:968,zoom:1.52}
  })
  await wait(480)
  await bridge('.desktop-paw')
  const water=()=>p.evaluate(()=>send({type:'click',x:640,y:360}))
  await water();await tick(12)
  const bathing=()=>p.evaluate(()=>town.life.actors.filter(a=>a.activity==='bath').map(a=>a.id).sort())
  assert.deepEqual(await bathing(),['herbal','master'])
  await snap('spring-bathers')
  await p.evaluate(()=>{town.world.focus('valley','ranger');positionGuest('ranger',925);town.view={x:696,y:965,zoom:1.52}})
  await wait(410);await water();await tick(7)
  assert.deepEqual(await bathing(),['herbal','master'])
  assert.equal(await p.evaluate(()=>town.hero().activity),'bath-wait')
  await p.evaluate(()=>{town.world.focus('valley','herbal');town.view={x:696,y:966,zoom:1.52}})
  await wait(340);await water();await tick(7)
  assert.deepEqual(await bathing(),['master'])
  // Both a window click and a desktop click reach the same wooden planks.
  // The old south landing is open water. A visit must end on the east pier.
  await p.evaluate(()=>{
   send({type:'mode',desktop:false})
   town.world.focus('town','fisher')
   const a=town.hero()
   town.life.act('pet',a.x,a.y,a.id)
   Object.assign(a,{x:1152,y:1597})
   town.view={x:1062,y:1598,zoom:1.5}
  })
  await wait(600)
  await p.mouse.move(640,360)
  await wait(240)
  await p.mouse.click(640,360)
  await wait(100)
  await tick(7)
  assert.equal(await p.evaluate(()=>town.hero().activity),'fishing')
  const foot=await p.evaluate(()=>{
   const a=town.hero(),o=town.points.find(p=>p.kind==='angling')
   return Math.hypot(a.x-o.x,a.y-o.y)
  })
  assert.ok(foot<1,'the angler reached the reserved seat on the pier')
  await snap('lily-fishing')
  await p.evaluate(()=>send({type:'mode',desktop:true}))
  await wait(280)
  await bridge('.desktop-paw')
  await p.evaluate(()=>send({type:'click',x:640,y:360}))
  await tick(2.6)
  assert.equal(await p.evaluate(()=>town.life.fishing(town.hero())),undefined)
  // Follow the child all the way back from the lighthouse without using
  // the fast-forward buttons on the return leg.
  await p.evaluate(()=>{
   send({type:'mode',desktop:false})
   window.conditions='clear'
   town.setSeason('spring');town.setHour(17)
   town.world.focus('town','lang')
   town.config('zoom',1.12)
   town.journey('isle')
   town.skipRide()
  })
  await tick(voyageTime+3);await region('isle')
  // A ticket is complete at the berth, before the child has reached
  // dry ground. Do not relocate him while his feet are on the ramp.
  const landing=await p.evaluate(()=>{
   const a=town.hero(),leg=town.region.landing
   return {id:a.id,walk:(leg.start+leg.duration-Date.now())/1000,
    busy:town.life.actionBlocked(a)}
  })
  assert.equal(landing.id,'lang')
  assert.ok(landing.walk>0)
  assert.match(landing.busy,/正在下船/)
  await tick(landing.walk+.1)
  await p.waitForFunction(()=>!town.region.landing)
  await p.evaluate(()=>{
   const a=town.hero(),door=town.byId('keeper').home
   town.life.act('pet',a.x,a.y,a.id)
   Object.assign(a,{x:door.x,y:door.y+12})
   town.setHour(20)
  })
  await tick(1.5)
  await p.waitForSelector('.journey')
  assert.match(await p.locator('.journey').innerText(),/回家路上/)
  assert.equal(await p.locator('.journey-cancel').count(),0)
  assert.equal(await p.evaluate(()=>town.world.trip().origin.name),'贝壳港')
  await snap('heading-home')
  const until=async phase=>{
   const result=await p.evaluate(phase=>{
    for(let i=0;i<500;i++){
     const a=town.hero(),trip=town.world.trip(),now=Date.now()
     if(a.id!=='lang'||(town.region.id!=='town'&&a.state==='sleep'))throw Error('wrong address or hero')
     if(phase==='boat'&&trip?.aboard&&trip.progress>.45||
        phase==='quay'&&town.region.id==='town'&&a.moving&&a.y>1100||
        phase==='door'&&a.state==='sleep')return [town.region.id,a.action,a.x,a.y]
     advance(.5)
     town.world.tick(now+500,true)
    }
    throw Error(phase+' missed: '+town.region.id+' '+town.hero().action)
   },phase)
   await wait(960);await snap('home-'+phase)
   return result
  }
  assert.equal((await until('boat'))[0],'isle')
  assert.equal((await until('quay'))[0],'town')
  const last=await until('door')
  assert.equal(last[1],'在家里睡觉')
  assert.ok(await p.evaluate(()=>Math.hypot(town.hero().x-town.hero().home.x,town.hero().y-town.hero().home.y)<76))
  assert.deepEqual(errors,[])
  console.log('World map, local maps, schedules, companion, cancel, storm, save during sailing, transfer, landing, winter, spring bathing, fishing, homecoming and desktop controls passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
