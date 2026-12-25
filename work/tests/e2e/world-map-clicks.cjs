const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {appURL}=require('../paths.cjs')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.25})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{
   const host=new EventTarget(),stamp=new Date(2026,3,12,11,0).getTime()
   Date.now=()=>stamp
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({
     version:1,settings:{mode:'random',season:'spring'},hero:'ginger'
    })}))
   }
   Object.defineProperty(window.chrome,'webview',{value:host})
  })
  p.setDefaultTimeout(8000)
  await p.goto(appURL())
  await p.waitForFunction(()=>!!window.town)
  const map=p.locator('.world-print')
  const open=async()=>{
   await p.evaluate(()=>town.openMap())
   await p.waitForSelector('.world-print canvas[data-ready]')
  }
  const point=async target=>{
   const tag=typeof target==='string'
   const box=await (tag?p.locator(target):map).boundingBox()
   return {x:box.x+box.width*(tag ? .5 : target[0]/1600),y:box.y+box.height*(tag ? .5 : target[1]/900)}
  }
  const selected=async id=>{
   await p.waitForSelector('.land-'+id+'[aria-pressed=true]')
   assert.equal(await p.evaluate(()=>town.panel),'world')
  }
  const closed=async id=>{
   await map.waitFor({state:'detached'})
   assert.deepEqual(await p.evaluate(()=>[town.region.id,town.world.where('ginger'),town.world.trip()]),[id,'town',null])
  }
  for(const desktop of [false,true]){
   const click=async(target,count=1)=>{
    const {x,y}=await point(target)
    if(desktop)await p.evaluate(({x,y,count})=>{
     for(let i=0;i<count;i++)send({type:'click',x,y})
    },{x,y,count})
    else if(count===2)await p.mouse.dblclick(x,y)
    else await p.mouse.click(x,y)
   }
   if(desktop){
    await p.evaluate(()=>send({type:'mode',desktop:true}))
    await p.waitForSelector('.desktop-paw')
    await click('.desktop-paw')
    await p.waitForSelector('.dock')
   }
   await p.setViewportSize({width:1280,height:720})
   await open()
   if(!desktop){
    await p.locator('.land-isle').press('Enter')
    await p.keyboard.press('Enter')
    await selected('isle')
   }
   // Two clicks a few pixels apart straddle the river on the same canvas.
   await click([340,343]);await selected('valley')
   if(desktop)await click([340,350])
   else{
    const {x,y}=await point([340,350])
    await p.mouse.move(x,y)
    await p.mouse.down({clickCount:2});await p.mouse.up({clickCount:2})
   }
   await selected('town')
   await click([534,285]);await selected('valley')
   await click([1010,310],2);await selected('valley')
   await click([1168,344]);await selected('isle')
   await click([937,719]);await selected('town')
   await click([1370,117]);await selected('isle')
   await click([1490,384]);await selected('isle')
   if(desktop){
    await p.evaluate(()=>send({type:'visibility',hidden:true}))
    await click([220,665],2);await selected('isle')
    await p.evaluate(()=>send({type:'visibility',hidden:false}))
    await p.waitForTimeout(540)
    await click([1490,384]);await selected('isle')
   }
   await click([366,21],2);await closed('valley')
   await p.setViewportSize({width:420,height:760})
   await open()
   const tag=await point('.land-isle')
   await click([1400,321]);await selected('isle')
   assert.deepEqual(await point('.land-isle'),tag,'the ticket moved the map')
   await click('.land-isle',2);await closed('isle')
   await open()
   await click([220,665],2);await closed('town')
   const before=await p.evaluate(()=>{
    town.view={x:740,y:812,zoom:.78}
    return [town.id,town.view]
   })
   await open()
   await p.setViewportSize({width:390,height:360})
   await click('.land-town',2);await closed('town')
   assert.deepEqual(await p.evaluate(()=>[town.id,town.view]),before)
  }
  assert.deepEqual(errors,[])
  console.log('World map single and double clicks passed in window and desktop modes.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
