// Offline browser context with a disposable WebView bridge. Preserve only the
// test page's in-memory host snapshot across restarts, including on release builds.
const {appURL,artifact}=require('../paths.cjs')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1080,height:660},timezoneId:'Australia/Sydney',offline:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(8000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.clock.setFixedTime(new Date('2026-06-16T12:15:00+10:00'))
  await p.addInitScript(()=>{
   const bridge=new EventTarget()
   window.chrome=window.chrome||{}
   Object.defineProperty(window.chrome,'webview',{value:bridge})
   window.send=data=>bridge.dispatchEvent(new MessageEvent('message',{data}))
   // A legacy save with coordinates but no season should follow the southern calendar.
   const first={version:1,hero:'mochi',settings:{mode:'real',coords:{lat:-33.87,lon:151.21},zoom:.8}}
   bridge.postMessage=message=>{
    if(message.type==='ready')queueMicrotask(()=>send({type:'load',data:sessionStorage.snapshot||JSON.stringify(first)}))
    if(message.type==='save')sessionStorage.snapshot=message.data
   }
  })
  const send=data=>p.evaluate(d=>send(d),data)
  const save=async()=>{
   await send({type:'command',command:'save'})
   return p.evaluate(()=>JSON.parse(sessionStorage.snapshot).settings)
  }
  const dial=p.locator('.season-dial'),tab=p.locator('#season')
  const closed=()=>dial.waitFor({state:'detached'})
  const selected=name=>p.locator('.season-dial[aria-valuetext="'+name+'"]').waitFor()
  const hud=async name=>{
   await tab.waitFor()
   assert.equal((await tab.innerText()).trim(),name)
  }
  const mark=async i=>{
   const r=await dial.boundingBox(),a=i*Math.PI/2
   return {x:r.x+r.width*(.5+.4*Math.sin(a)),y:r.y+r.height*(.5-.4*Math.cos(a))}
  }
  await p.goto(appURL())
  await hud('冬天')
  assert.equal((await save()).season,'auto')
  await p.keyboard.press('y')
  await selected('冬天')
  assert.match(await p.locator('.sheet-season .dial-now').innerText(),/南半球/)
  // Sample only the town canvas. The dial and modal backdrop must not
  // contribute to the change when moving between summer and winter.
  await p.evaluate(()=>{
   const sample=document.createElement('canvas')
   sample.width=96;sample.height=54
   const c=sample.getContext('2d'),town=document.querySelector('#town')
   function pixels(){
    c.drawImage(town,0,0,96,54)
    return c.getImageData(0,0,96,54).data
   }
   const winter=pixels()
   window.seasonDelta=()=>pixels().reduce((sum,v,i)=>sum+Math.abs(v-winter[i]),0)/winter.length
  })
  const spring=await mark(0),summer=await mark(1)
  await p.mouse.click(spring.x,spring.y)
  await selected('春天')
  await p.mouse.down()
  await p.mouse.move(summer.x,summer.y,{steps:6})
  await selected('夏天')
  await p.mouse.up()
  assert.equal((await save()).season,'auto','preview was committed by a background save')
  await p.waitForFunction(()=>{
   const spin=document.querySelector('.season-dial .dial-spin')
   return new DOMMatrix(getComputedStyle(spin).transform).b>.9999
  })
  await p.waitForFunction(()=>seasonDelta()>3)
  await p.screenshot({path:artifact('season-preview.png')})
  const change=await p.evaluate(()=>seasonDelta())
  assert(change>3,'summer preview did not change winter scenery: '+change)
  await p.keyboard.press('Escape')
  await closed();await hud('冬天')
  assert.equal((await save()).season,'auto')
  // The modal can close a frame before the town is repainted.
  await p.waitForFunction(change=>seasonDelta()<change*.5,change)
  console.log('Passed southern calendar, Y, click, drag, preview and cancellation',{change})

  await tab.click();await selected('冬天')
  await dial.focus()
  await p.keyboard.press('ArrowRight');await selected('春天')
  await p.mouse.move(summer.x,summer.y)
  await p.mouse.wheel(0,-100);await selected('夏天')
  await p.keyboard.press('Enter');await closed();await hud('夏天')
  assert.equal((await save()).season,'summer')
  await p.keyboard.press('t')
  const clock=p.locator('.sheet-time:not(.sheet-season) .time-dial')
  await clock.focus()
  await p.keyboard.press('End')
  await p.keyboard.press('Enter')
  await clock.waitFor({state:'detached'})
  await hud('夏天')
  assert.equal(await p.locator('#clock .digits').innerText(),'23:00')
  await tab.click();await selected('夏天')
  await p.locator('.sheet-season [aria-label="下一季"]').click();await selected('秋天')
  await p.getByRole('button',{name:'确认换季'}).click()
  await closed();await hud('秋天')
  assert.equal(await p.locator('#clock .digits').innerText(),'23:00')
  assert.match(await p.locator('#clock .date').innerText(),/手动/)
  assert.equal((await save()).season,'autumn')
  await p.reload()
  await hud('秋天')
  assert.equal(await p.locator('#clock .digits').innerText(),'12:15')
  assert.doesNotMatch(await p.locator('#clock .date').innerText(),/手动/)
  await tab.click();await selected('秋天')
  await p.getByRole('button',{name:'跟随定位'}).click()
  await closed();await hud('冬天')
  assert.equal((await save()).season,'auto')
  console.log('Passed wheel, arrows, Enter, confirmation, restart, independent clock and automatic mode')

  await send({type:'mode',desktop:true})
  await send({type:'command',command:'season'})
  await selected('冬天')
  await send({type:'click',...spring});await selected('春天')
  await send({type:'wheel',...spring,deltaY:100});await selected('冬天')
  const start=await mark(3),drag={type:'drag',startX:start.x,startY:start.y}
  await send({...drag,...summer});await selected('夏天')
  await send({...drag,...summer,cancel:true,end:true});await selected('冬天')
  await send({...drag,...spring,end:true});await selected('春天')
  const confirm=p.locator('.sheet-season .dial-confirm')
  await confirm.click({trial:true})
  const button=await confirm.boundingBox()
  await send({type:'click',x:button.x+button.width/2,y:button.y+button.height/2})
  await closed()
  const settings=await save()
  assert.equal(settings.season,'spring');assert.equal(settings.zoom,.8)
  await send({type:'mode',desktop:false})
  await hud('春天')
  assert.deepEqual(errors,[])
  console.log('Passed desktop command, click, wheel, drag rollback, confirmation and unchanged zoom')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
