// Exercise the dial in a fresh offline WebView bridge against production bundles too.
const {appURL} = require('../paths.cjs')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1.5,offline:true})
  const errors=[]
  p.setDefaultTimeout(5500)
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   const host=new EventTarget()
   window.chrome=window.chrome||{}
   Object.defineProperty(window.chrome,'webview',{value:host})
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({version:1,hero:'mochi',settings:{mode:'random',zoom:.8}})}))
    if(m.type==='save')window.save=JSON.parse(m.data)
   }
  })
  await p.goto(appURL())
  const dial=p.locator('.time-dial'),btn=p.locator('.dial-confirm'),close=p.locator('.sheet-time [aria-label="关闭"]')
  const selected=h=>p.locator('.time-dial[aria-valuenow="'+h+'"]').waitFor()
  const wait=t=>p.waitForTimeout(t),send=d=>p.evaluate(d=>send(d),d)
  await p.waitForSelector('#clock')
  await p.keyboard.press('t');await dial.waitFor();await wait(360)
  const box=await dial.boundingBox()
  function at(h){
   const a=(h-12)*Math.PI/12
   return {x:box.x+box.width*(.5+.45*Math.sin(a)),y:box.y+box.width*(.5-.45*Math.cos(a))}
  }
  for(let i=0;i<24;i++){
   const {x,y}=at(i)
   await p.mouse.click(x,y);await selected(i)
  }
  await p.mouse.wheel(0,-100);await selected(0)
  await p.mouse.wheel(0,100);await selected(23)
  await p.keyboard.press('ArrowRight');await selected(0)
  await p.keyboard.press('ArrowLeft');await selected(23)
  await p.locator('[aria-label="后一小时"]').click();await selected(0)
  await p.locator('[aria-label="前一小时"]').click();await selected(23)
  const later=(new Date().getHours()+12)%24,dest=at(later)
  await p.mouse.click(dest.x,dest.y);await selected(later)
  await btn.click()
  await p.waitForSelector('.dial-confirm:disabled')
  await wait(220);await close.click()
  await dial.waitFor({state:'detached'})
  await wait(1300)
  assert.doesNotMatch(await p.locator('#clock .date').innerText(),/手动/)
  console.log('Passed all 24 marks, midnight, keyboard, wheel, cancellation during sweep')
  await send({type:'mode',desktop:true})
  await send({type:'command',command:'time'})
  await dial.waitFor();await wait(360)
  await send({type:'click',...at(23)});await selected(23)
  await send({type:'wheel',...at(6),deltaY:-100});await selected(0)
  await send({type:'wheel',...at(6),deltaY:100});await selected(23)
  const origin=at(23),drag={type:'drag',startX:origin.x,startY:origin.y}
  await send({...drag,...at(2)});await selected(2)
  await send({...drag,...at(3),end:true,cancel:true});await selected(23)
  await send({...drag,...at(6),end:true});await selected(6)
  await send({type:'command',command:'save'})
  assert.equal(await p.evaluate(()=>save.settings.zoom),.8)
  const pos=await btn.boundingBox()
  await send({type:'click',x:pos.x+pos.width*.5,y:pos.y+pos.height*.5})
  await dial.waitFor({state:'detached'})
  assert.equal(await p.locator('.follow-back').count(),0)
  await send({type:'mode',desktop:false})
  await p.locator('#clock').waitFor()
  assert.match(await p.locator('#clock .digits').innerText(),/^0?6:00$/)
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.keyboard.press('t');await dial.waitFor()
  await dial.focus();await p.keyboard.press('End');await selected(23)
  await p.keyboard.press('Enter');await dial.waitFor({state:'detached'})
  assert.match(await p.locator('#clock .digits').innerText(),/^23:00$/)
  // Keep the real timer fixed so an ordinary 1 Hz tick cannot hide a
  // missing update on the very frame the dial commits.
  await p.addInitScript(()=>{
   const now=new Date(2026,5,22,20).getTime()
   Date.now=()=>now
   localStorage.setItem('mosslight.play.1',JSON.stringify({
    version:1,life:{at:now},hero:'lang',settings:{season:'summer',mode:'real'},
    surprises:{next:now+500000,event:{kind:'lights',id:'lang',start:now-5000}}
   }))
  })
  await p.reload()
  await p.locator('#clock').waitFor()
  const visit=()=>p.evaluate(()=>{send({type:'command',command:'save'});return save.surprises})
  const {next,event}=await visit()
  assert.equal(event.kind,'lights')
  await p.keyboard.press('t');await dial.waitFor();await dial.focus()
  for(const key of ['Home','PageUp','PageUp'])await p.keyboard.press(key)
  await selected(12);await p.keyboard.press('Enter');await dial.waitFor({state:'detached'})
  assert.deepEqual(await visit(),{next,event:null})
  console.log('Daylight cleared the active fireflies on clock confirmation')
  assert.deepEqual(errors,[])
  console.log('Passed desktop clicks, wheel, cancelled drag, commit, preserved camera and Enter')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
