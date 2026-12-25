const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {appURL}=require('../paths.cjs')

;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1060,height:720},deviceScaleFactor:1.25,reducedMotion:'reduce',offline:true})
  p.setDefaultTimeout(8000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.stack))
  await p.addInitScript(()=>{
   let stamp=new Date(2026,6,20,12).getTime()
   Date.now=()=>stamp
   const host=new EventTarget()
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({
     version:1,settings:{zoom:1.34,season:'winter',music:0},hero:'ginger'
    })}))
   }
   Object.defineProperty(window.chrome,'webview',{value:host})
   window.pass=ms=>{stamp+=ms}
   window.advance=kind=>{window.weather=kind;stamp+=1800}
   // Count actual paints, including ones after the modal has gone away.
   window.paints=0
   const proto=CanvasRenderingContext2D.prototype,original=proto.setTransform
   proto.setTransform=function(...args){
    if(this.canvas.getAttribute('aria-describedby')==='scope-hint')window.paints++
    return original.apply(this,args)
   }
   const small=document.createElement('canvas')
   small.width=small.height=40
   const c=small.getContext('2d',{willReadFrequently:true})
   window.sample=()=>{
    c.drawImage(document.querySelector('.scope-lens canvas'),0,0,40,40)
    const bytes=c.getImageData(0,0,40,40).data
    const values=[]
    for(let i=0;i<bytes.length;i+=4)values.push(bytes[i]+2*bytes[i+1]+bytes[i+2])
    return values
   }
   window.change=base=>sample().reduce((sum,v,i)=>sum+Math.abs(v-base[i]),0)/base.length
  })
  await p.goto(appURL())
  await p.waitForFunction(()=>!!window.town)
  await p.evaluate(()=>{
   const get=town.weather.get
   window.weather='clear'
   town.weather={...town.weather,get:t=>({...get(t),kind:window.weather})}
   window.pose=()=>[town.id,town.region.id,town.view,town.hero().target,town.hero().journey,town.cameraZoom(),town.settings.zoom]
   window.aimAt=(id,season,hour)=>{
    town.world.focus(id,id==='isle'?'keeper':'lens');town.setSeason(season);town.setHour(hour)
    const q=town.points.find(o=>o.type==='scope')
    window.scope=q
    window.place=()=>{
     const {x,y}=scope.scope.adult
     Object.assign(town.hero(),town.life.ground().nearest(x-96,y+7))
    }
    place()
    town.visit(q.baseX,q.baseY-75*q.k)
   }
   window.position=(dx=0,dy=-75)=>{
    const el=document.querySelector('#town'),q=town.points.find(o=>o.type==='scope')
    const u=el.getContext('2d').getTransform().transformPoint({x:q.baseX+dx*q.k,y:q.baseY+dy*q.k})
    return {x:u.x*el.clientWidth/el.width,y:u.y*el.clientHeight/el.height}
   }
  })
  const lens=p.locator('.scope-lens canvas[data-ready]')
  const darkOutside=async()=>{
   const bytes=(await p.screenshot()).toString('base64')
   const leaks=await p.evaluate(async bytes=>{
    const blob=new Blob([Uint8Array.from(atob(bytes),c=>c.charCodeAt(0))],{type:'image/png'})
    const bmp=await createImageBitmap(blob),c=document.createElement('canvas')
    const w=c.width=bmp.width,h=c.height=bmp.height,ctx=c.getContext('2d')
    ctx.drawImage(bmp,0,0);bmp.close()
    const pixels=ctx.getImageData(0,0,w,h).data
    const rect=document.querySelector('.scope-lens').getBoundingClientRect()
    const r=rect.width*w/innerWidth/2+1.5
    let leaks=0
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     if((x+.5-w/2)**2+(y+.5-h/2)**2<=r*r)continue
     const i=4*(y*w+x)
     if(pixels[i]||pixels[i+1]||pixels[i+2])leaks++
    }
    return leaks
   },bytes)
   assert.equal(leaks,0,'the view outside the circle must be pure black')
  }
  const ready=async(name,walk=true)=>{
   await p.waitForFunction(()=>town.life.observation?.actor===town.hero())
   assert.equal(await lens.count(),0)
   if(walk){
    await p.evaluate(()=>pass(700))
    await p.waitForFunction(()=>town.hero().moving&&town.hero().x>scope.scope.adult.x-86)
   }
   assert.equal(await lens.count(),0)
   // Advance the real walk, then the separate turn and lean at the eyepiece.
   for(let i=0;i<28&&await p.evaluate(()=>town.hero().moving);i++){
    await p.evaluate(()=>pass(250))
    await p.waitForFunction(()=>town.region.last===Date.now())
   }
   assert.deepEqual(await p.evaluate(()=>{
    const a=town.hero()
    return [a.activity,a.x===scope.scope.adult.x,a.y===scope.scope.adult.y,town.panel]
   }),['observing',true,true,''])
   await p.evaluate(()=>pass(1050))
   await p.waitForFunction(()=>town.life.activityAge(town.hero())>1)
   assert.equal(await lens.count(),0)
   await p.evaluate(()=>pass(900))
   await lens.waitFor()
   assert.equal(await p.locator('.scope-label h2').textContent(),name)
   assert.equal(await p.locator('.scope-controls output').textContent(),'1.0×')
  }
  const closed=async saved=>{
   await lens.waitFor({state:'detached'})
   assert.equal(await p.evaluate(()=>town.life.observation),null)
   await p.evaluate(()=>pass(1000))
   await p.waitForFunction(()=>town.hero().activity!=='observing')
   assert.deepEqual(await p.evaluate(()=>pose()),saved)
   assert.equal(await p.evaluate(()=>typeof town.scopeInput),'undefined')
  }
  async function aim(id,season,hour){
   await p.evaluate(args=>aimAt(...args),[id,season,hour])
   await p.waitForFunction(()=>{
    const q=town.points.find(o=>o.type==='scope')
    return town.view.x===q.baseX&&town.view.y===q.baseY-75*q.k
   })
   return p.evaluate(()=>[position(),pose()])
  }
  const send=d=>p.evaluate(d=>send(d),d)
  const zoom=z=>p.waitForFunction(z=>document.querySelector('.scope-controls output').textContent===z+'×',z)
  const changes=base=>p.waitForFunction(base=>change(base)>5,base)
  const back=base=>p.waitForFunction(base=>change(base)<2,base)
  // A rollback only becomes visible on the next paint. Wait beyond that
  // frame even when reduced motion would otherwise keep the canvas idle.
  const held=async(base,reason)=>{
   const delta=await p.evaluate(async base=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    return change(base)
   },base)
   assert(delta<2,reason+' moved the view by '+delta)
  }
  const [animal]=await aim('valley','winter',12)
  await p.evaluate(()=>{
   town.follow(town.animals.find(a=>!a.journey).id)
   town.visit(scope.baseX,scope.baseY-75*scope.k)
  })
  await p.waitForFunction(()=>town.view?.x===scope.baseX&&town.view.y===scope.baseY-75*scope.k)
  const before=await p.evaluate(()=>pose())
  await p.mouse.click(animal.x,animal.y)
  assert.match(await p.evaluate(()=>town.notice),/跟随.*居民/)
  assert.deepEqual(await p.evaluate(()=>pose()),before)
  assert.equal(await p.evaluate(()=>town.life.observation),null)
  const [spot,saved]=await aim('valley','winter',12)
  for(const cancel of ['escape','prop','button']){
   await p.mouse.click(spot.x,spot.y)
   const btn=p.getByRole('button',{name:'取消使用望远镜'})
   await btn.waitFor()
   if(cancel==='button')await btn.click()
   else if(cancel==='prop')await p.mouse.click(spot.x,spot.y)
   else await p.keyboard.press('Escape')
   await p.waitForFunction(()=>!town.life.observation)
   assert.equal(await p.evaluate(()=>town.hero().moving),false)
   assert.equal(await lens.count(),0)
  }
  await p.mouse.click(spot.x,spot.y);await ready('云杉山顶')
  await darkOutside()
  const noon=await p.evaluate(()=>sample())
  await p.keyboard.press('ArrowDown');await changes(noon)
  await p.keyboard.press('Home');await back(noon)
  const rect=await lens.boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2
  assert(Math.abs(rect.width-rect.height)<1)
  // A captured pointer can keep reporting coordinates over the taskbar.
  // Losing capture must leave the last view intact and allow a fresh drag.
  await lens.evaluate(el=>el.addEventListener('pointerdown',e=>{window.scopePointer=e.pointerId}))
  for(const loss of ['outside','lostpointercapture','pointercancel','blur']){
   await p.mouse.move(x,y);await p.mouse.down()
   await p.mouse.move(x+124,y+140);await changes(noon)
   const beforeLoss=await p.evaluate(()=>sample())
   if(loss==='outside')await p.mouse.move(x+182,p.viewportSize().height+60)
   if(loss==='lostpointercapture')await lens.evaluate(el=>el.releasePointerCapture(window.scopePointer))
   if(loss==='pointercancel')await lens.dispatchEvent('pointercancel',{pointerId:await p.evaluate(()=>window.scopePointer),isPrimary:true})
   if(loss==='blur')await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await p.mouse.move(x,y);await p.mouse.up()
   await held(beforeLoss,loss)
   await p.mouse.down();await p.mouse.move(x-124,y-140);await p.mouse.up()
   await back(noon)
  }
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+200,y+80,{steps:4});await p.mouse.up()
  await changes(noon)
  await p.mouse.move(x,y);await p.mouse.wheel(0,-900);await zoom('3.0')
  await p.getByRole('button',{name:'重置望远镜'}).click();await back(noon)
  // A live weather update while looking through the glass. In winter,
  // the mountain has snow when the same forecast at sea level has rain.
  await p.evaluate(()=>advance('rain'))
  await p.waitForFunction(()=>document.querySelector('.scope-label').textContent.includes('落雪'))
  await changes(noon)
  await p.keyboard.press('Escape');await closed(saved)

  // Both ends of the slanted tube are usable, including the front
  // lens beyond the old axis-aligned hit rectangle.
  // Try the eyepiece again with the resident still standing beside it.
  for(const edge of [[-49,-58],[54,-94]]){
   const u=await p.evaluate(args=>position(...args),edge)
   await p.mouse.click(u.x,u.y);await ready('云杉山顶',false)
   await p.mouse.click(15,120);await closed(saved)
  }

  await send({type:'mode',desktop:true})
  const [dock,background]=await aim('isle','summer',21)
  await send({type:'click',...dock})
  assert.equal(await p.evaluate(()=>town.panel),'')
  const paw=await p.locator('.desktop-paw').boundingBox()
  await send({type:'click',x:paw.x+paw.width/2,y:paw.y+paw.height/2})
  await p.waitForSelector('.dock')
  await p.evaluate(()=>advance('clear'))
  await p.waitForFunction(()=>town.sky.kind==='clear')
  await send({type:'click',...dock});await ready('灯塔岬')
  await darkOutside()
  await p.evaluate(()=>pass(24000))
  await p.waitForFunction(()=>town.region.last===Date.now())
  assert.equal(await p.evaluate(()=>town.hero().activity),'observing')
  const night=await p.evaluate(()=>sample())
  const total=arr=>arr.reduce((a,b)=>a+b,0)
  assert(total(night)<total(noon)*.68,'night is as bright as day')
  await send({type:'wheel',x:6,y:8,deltaY:-120});await zoom('1.0')
  const drag={type:'drag',startX:x,startY:y,x:x-211,y:y-142}
  await send(drag);await changes(night)
  const firstAim=await p.evaluate(()=>sample())
  await send({...drag,end:true,cancel:true})
  await held(firstAim,'leaving the desktop')
  const next={...drag,x:x+155,y:y+125}
  await send(next);await changes(firstAim)
  await send({...next,end:true,cancel:true,revert:true});await back(firstAim)
  await send({type:'wheel',x,y,deltaY:-420});await zoom('2.0')
  await changes(firstAim)
  const enlarged=await p.evaluate(()=>sample())
  const bottom={...drag,x:x+101,y:695}
  await send(bottom);await changes(enlarged)
  const edge=await p.evaluate(()=>sample())
  await send({...bottom,end:true,cancel:true})
  await held(edge,'taskbar at 2×');await zoom('2.0')
  await send({...drag,x:x-109,y:y-90});await changes(edge)
  const covered=await p.evaluate(()=>sample())
  await send({type:'visibility',hidden:true});await send({type:'visibility',hidden:false})
  await held(covered,'covering the desktop');await zoom('2.0')
  await p.emulateMedia({reducedMotion:'no-preference'})
  const first=await p.evaluate(()=>paints)
  await p.waitForFunction(n=>paints>n+3,first)
  await send({type:'visibility',hidden:true})
  const paused=await p.evaluate(()=>paints)
  await send({type:'wheel',x,y,deltaY:900})
  await send({type:'click',x:2,y:2})
  await p.waitForTimeout(220)
  assert.equal(await p.evaluate(()=>paints),paused)
  await send({type:'visibility',hidden:false})
  await p.waitForFunction(n=>paints>n,paused);await zoom('2.0')
  await send({type:'click',x:3,y:3})
  await closed(background)
  await send({type:'click',...dock});await ready('灯塔岬',false)
  await send({type:'click',x,y})
  const close=await p.locator('.scope-close').boundingBox()
  await send({type:'click',x:close.x+16,y:close.y+16})
  await closed(background)
  const end=await p.evaluate(()=>paints)
  await p.waitForTimeout(170)
  assert.equal(await p.evaluate(()=>paints),end)
  assert.deepEqual(errors,[])
  console.log('Both telescopes passed: resident approach, animal guard, pure black surround, map input, local weather, taskbar and capture loss, zoom, right-click rollback, visibility and camera restoration.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
