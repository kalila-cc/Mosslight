// Exercise the real desktop message path. A wallpaper behind Explorer has
// neither browser pointer events nor keyboard focus.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {appURL,artifact}=require('../paths.cjs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1.25})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{
   const now=new Date(2026,3,12,12,45).getTime()
   Date.now=()=>now
   const host=new EventTarget()
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   window.changes=[]
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({
     version:1,settings:{mode:'random',season:'spring',zoom:.8},hero:'post'
    })}))
    if(m.type==='save')window.saved=JSON.parse(m.data)
    if(m.type==='interaction')changes.push(m.data)
    if(m.type==='window')queueMicrotask(()=>send({type:'mode',desktop:false}))
   }
   Object.defineProperty(window.chrome,'webview',{value:host})
  })
  p.setDefaultTimeout(5500)
  const send=d=>p.evaluate(d=>send(d),d)
  const loc=s=>typeof s==='string'?p.locator(s):s
  const visible=async selector=>{await loc(selector).waitFor();await p.waitForTimeout(390)}
  const point=async (selector,u=.5)=>{
   const {x,y,width,height}=await loc(selector).boundingBox()
   return {x:x+width*u,y:y+height/2}
  }
  const click=async (selector,u)=>send({type:'click',...await point(selector,u)})
  const close=async()=>{await click('.sheet header button');await visible('#clock')}
  const latest=()=>p.evaluate(()=>saved.settings)
  const checkStatus=async()=>{
   assert.equal(await p.locator('#clock .digits').innerText(),'12:45')
   assert.match(await p.locator('#season').getAttribute('title'),/春天/)
   if(p.viewportSize().width>490)assert.equal(await p.locator('#season').innerText(),'春天')
   assert.equal(await p.locator('.desktop-settings').innerText(),'设置')
   assert.equal(await p.locator('.bottom-right,.toprow .wall,.identity .shuffle').count(),0)
   assert(await p.evaluate(()=>{
    const a=document.querySelector('.sky-row').getBoundingClientRect()
    const b=document.querySelector('.toprow').getBoundingClientRect()
    const controls=[...document.querySelectorAll('.sky-row button,.toprow button')].filter(e=>e.offsetWidth)
    return a.left>=0&&a.right<b.left&&b.right<=innerWidth&&controls.every(e=>{
     const r=e.getBoundingClientRect()
     return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })
   }),'corner controls fit, are unobstructed and do not overlap')
  }
  await p.goto(appURL());await p.waitForSelector('#clock')
  await send({type:'mode',desktop:true});await visible('.desktop-paw')
  assert.equal(await p.locator('.sky-row,.toprow,.identity,.dock').count(),0)
  await click('.desktop-paw');await visible('.desktop-settings')
  for(const [width,height] of [[360,640],[600,420],[960,540],[2560,1440],[1280,720]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(120)
   await checkStatus()
  }
  assert.match(await p.locator('.hero-card').innerText(),/阿远/)
  // The WebView stays active behind a maximised window. The atlas has
  // its own animation loop, separate from the slower simulation timer.
  await p.evaluate(()=>town.openMap())
  const paper=p.locator('.map-ink').first()
  await paper.waitFor()
  await paper.evaluate(el=>{
   const c=el.getContext('2d'),draw=c.drawImage
   window.mapDraws=0
   c.drawImage=function(...args){window.mapDraws++;return draw.apply(this,args)}
  })
  await p.waitForFunction(()=>window.mapDraws>0)
  await send({type:'visibility',hidden:true})
  const paused=await p.evaluate(()=>window.mapDraws)
  await p.waitForTimeout(300)
  assert.equal(await p.evaluate(()=>window.mapDraws),paused,'desktop coverage must stop the atlas')
  await send({type:'visibility',hidden:false})
  await p.waitForFunction(n=>window.mapDraws>n,paused)
  await p.evaluate(()=>town.panelTo(''))
  await visible('#clock')
  const clock=await point('#clock')
  await send({type:'wheel',...clock,deltaY:-120})
  await send({type:'drag',startX:clock.x,startY:clock.y,x:496,y:310,end:true})
  await send({type:'command',command:'save'})
  assert.equal((await latest()).zoom,.8)
  assert.equal(await p.locator('.follow-back').count(),0)
  await click('#clock');await visible('.sheet-weather')
  // The update note belongs to weather mode. Only the gap before location has a rule.
  assert(await p.locator('.weather-mode').evaluate(group=>{
   const note=group.querySelector('.weather-refresh'),position=group.nextElementSibling
   const aligned=[group.querySelector('.seg'),note.querySelector('button'),position.querySelector('.seg')]
    .map(el=>el.getBoundingClientRect().right)
   return getComputedStyle(group).borderBottomWidth==='1px'&&getComputedStyle(note).borderTopWidth==='0px'&&
    getComputedStyle(position).borderTopWidth==='0px'&&Math.max(...aligned)-Math.min(...aligned)<1&&
    group.scrollWidth===group.clientWidth
  }))
  async function pick(value,kind){
   if((await p.locator('.weather-strip h3').innerText())===kind)return
   const xy=await point(p.getByText('再换一次',{exact:true}))
   await p.evaluate(({value,xy})=>{
    const f=Math.random
    try{Math.random=()=>value;send({type:'click',...xy})}finally{Math.random=f}
   },{value,xy})
   await p.waitForFunction(kind=>document.querySelector('.weather-strip h3')?.innerText===kind,kind)
  }
  await pick(.00001,'晴')
  await pick(.99999,'有雾')
  const icon=()=>p.locator('#clock canvas').evaluate(el=>el.toDataURL())
  await close()
  assert.match(await p.locator('#clock strong').innerText(),/随机.*有雾/)
  const fogIcon=await icon()
  await p.screenshot({path:artifact('desktop-fog.png')})
  await click('#clock');await visible('.sheet-weather')
  await pick(.49,'多云');await close()
  assert.match(await p.locator('#clock strong').innerText(),/多云/)
  assert.notEqual(await icon(),fogIcon,'fog has a distinct weather symbol')
  await click('#season');await visible('.season-dial')
  await send({type:'click',x:4,y:4});await visible('#clock')
  await click('.desktop-settings');await visible('.sheet-settings')
  await click('.sheet-settings h2')
  await p.waitForTimeout(235)
  assert(await p.locator('.sheet-settings').isVisible(),'clicking a heading keeps the sheet open')
  const track=p.locator('#zoom')
  await click(track,.5)
  assert(Math.abs((await latest()).zoom-1.43)<=.01)
  const {x:startX,y:startY}=await point(track)
  for(const [x,end] of [[startX+35,false],[startX+105,true]]){
   await send({type:'drag',startX,startY,x,y:startY+40,end})
  }
  assert.equal((await latest()).zoom,2.45)
  await click('[title="恢复默认"]')
  assert.equal((await latest()).zoom,.8)
  const scroll=p.locator('.sheet-settings .scroll')
  await send({type:'wheel',...await point(scroll),deltaY:500})
  await p.waitForFunction(()=>document.querySelector('.sheet-settings .scroll')?.scrollTop>0)
  const button='[aria-label="在桌面右下角显示互动按钮"]'
  await click(button)
  await p.waitForFunction(()=>saved.settings.desktopButton===false)
  assert.equal(await p.evaluate(()=>changes.at(-1)),true,'hiding the shortcut must not drop the active desktop session')
  await click(button)
  await p.waitForFunction(()=>saved.settings.desktopButton===true)
  await close()
  assert.equal(await p.locator('.follow-back').count(),0)
  await click('.desktop-paw');await visible('.desktop-paw[aria-expanded=false]')
  assert.equal(await p.locator('.sky-row,.toprow,.identity,.dock').count(),0)
  assert.deepEqual(await p.evaluate(()=>changes),[true,false])
  await click('.desktop-paw');await visible('#clock')
  await click('#clock');await visible('.sheet-weather')
  await click(p.getByText('手动坐标',{exact:true}))
  const edit=p.getByText('回到窗口填写坐标',{exact:true})
  await edit.waitFor()
  assert.equal(await p.locator('input[name=lat]').count(),0)
  await send({type:'wheel',...await point('.sheet-weather .scroll'),deltaY:500})
  await p.waitForTimeout(200)
  await click(edit)
  await visible('.wash .sheet-weather input[name=lat]')
  assert.equal(await p.evaluate(()=>document.activeElement.name),'lat')
  assert.deepEqual(await p.evaluate(()=>changes),[true,false,true,false])
  assert.deepEqual(errors,[])
  console.log('Desktop status, fog refresh, panel hit tests, settings slider, scrolling, shortcut and window handoff passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
