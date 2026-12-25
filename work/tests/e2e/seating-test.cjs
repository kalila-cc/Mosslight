// Click real Canvas props in window mode and through the wallpaper host.
// Use a private clock and an ephemeral save, never the player's desktop.
const {appURL,artifact}=require('../paths.cjs')
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const out=artifact('seating'),errors=[]
 fs.mkdirSync(out,{recursive:true})
 try{
  const page=await browser.newPage({viewport:{width:1152,height:784},timezoneId:'Asia/Shanghai'})
  await page.route('https://**/*',r=>r.abort())
  page.on('pageerror',e=>errors.push(e.stack))
  await page.addInitScript(()=>{
   let clock=new Date(2026,6,4,12).getTime()
   Date.now=()=>clock
   window.advance=seconds=>{
    for(let i=0;i<seconds*10;i++)town.world.tick(clock+=100,true)
   }
   const host=new EventTarget()
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=msg=>{
    if(msg.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({
     version:1,hero:'master',settings:{mode:'random',season:'spring',zoom:1.5}
    })}))
   }
   Object.defineProperty(window.chrome,'webview',{value:host})
  })
  await page.goto(appURL())
  await page.waitForFunction(()=>!!window.town)
  await page.evaluate(()=>{
   const get=town.weather.get
   town.weather={...town.weather,get:t=>({...get(t),kind:'clear'})}
   town.setHour(12)
   advance(2)
  })
  await page.waitForFunction(()=>town.sky.kind==='clear')
  const focus=async(region,hero,id,dx=0,dy=-28)=>{
   await page.evaluate(([r,a,id,dx,dy])=>{
    town.world.focus(r,a)
    const p=town.points.find(o=>o.id===id)
    town.view={x:p.baseX+dx,y:p.baseY+dy}
   },[region,hero,id,dx,dy])
   await page.waitForTimeout(340)
  }
  const click=async()=>{await page.mouse.click(576,392);await page.waitForTimeout(160)}
  const hostClick=async()=>{await page.evaluate(()=>send({type:'click',x:576,y:392}));await page.waitForTimeout(140)}
  const goal=()=>page.evaluate(()=>town.life.serialize().residents.find(p=>p.id===town.id).brain.goal)
  const arrive=async()=>{
   const seat=await page.evaluate(()=>{
    for(let i=0;i<520&&town.hero().moving;i++)advance(.2)
    advance(1.5)
    return town.hero().seat
   })
   await page.waitForTimeout(400)
   return seat
  }
  const snap=async filename=>{
   await page.mouse.move(2,2)
   await page.waitForTimeout(120)
   await page.screenshot({path:path.join(out,filename+'.png')})
  }
  await focus('valley','master','tea-seat',-45)
  await click()
  assert.equal((await goal())?.slot,-1)
  await click()
  assert.ok(!(await goal()))
  await click()
  assert.deepEqual(await arrive(),{place:'tea-seat',slot:-1})
  await focus('valley','plum','tea-seat',44)
  await click()
  assert.equal((await goal())?.slot,1)
  assert.deepEqual(await arrive(),{place:'tea-seat',slot:1})
  assert.equal(await page.evaluate(()=>town.byId('master').seat?.slot),-1)
  await snap('station')
  await focus('valley','lens','tea-seat',0,-15)
  await click()
  assert.match(await page.evaluate(()=>town.notice),/坐满/)
  assert.equal(await page.evaluate(()=>town.hero().target),null)
  await focus('isle','xi','swing',0,-41)
  await page.evaluate(()=>{send({type:'mode',desktop:true});town.hideUI()})
  await hostClick()
  assert.equal((await goal())?.place,'swing')
  assert.deepEqual(await arrive(),{place:'swing',slot:0})
  await snap('swing')
  await hostClick()
  await page.evaluate(()=>advance(1))
  assert.ok(!await page.evaluate(()=>town.hero().seat))
  assert.deepEqual(errors,[])
  console.log('Window clicks, two distinct seats, full bench, cancellation and wallpaper swing passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
