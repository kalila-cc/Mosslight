const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const {appURL}=require('../paths.cjs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1210,height:749},deviceScaleFactor:1.25,timezoneId:'Asia/Shanghai'})
  p.setDefaultTimeout(6100)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{
   // Measure the rendered world transform, including temporary zoom and fractional DPI.
   const proto=CanvasRenderingContext2D.prototype,transform=proto.setTransform
   window.framesSeen=[]
   proto.setTransform=function(...a){
    if(this.canvas.id==='town'&&a.length===6&&a[0]>0&&a[4]!==0){
     const scale=a[0]/(this.canvas.width/innerWidth),x=-a[4]/a[0],y=-a[5]/a[0]
     window.current={scale,x,y}
     framesSeen.push({scale,cx:x+innerWidth/(2*scale),cy:y+innerHeight/(2*scale)})
    }
    return transform.apply(this,a)
   }
   const host=new EventTarget()
   window.send=data=>host.dispatchEvent(new MessageEvent('message',{data}))
   host.postMessage=m=>{
    if(m.type==='ready')queueMicrotask(()=>send({type:'load',data:JSON.stringify({version:1,settings:{mode:'random',season:'spring',zoom:1.1},hero:'ginger'})}))
   }
   window.chrome=window.chrome||{}
   Object.defineProperty(window.chrome,'webview',{value:host})
   Date.now=()=>new Date(2026,6,25,12).getTime()
  })
  await p.goto(appURL())
  await p.waitForSelector('#clock')
  const setup=await p.evaluate(()=>{
   const m=window.town
   m.world.focus('valley','master')
   const actor=(id,x,y)=>Object.assign(m.byId(id),{x,y,state:'idle',action:'',moving:false,activity:null,dir:1})
   actor('master',700,1900)
   actor('plum',1026,1868)
   actor('herbal',545,1886)
   actor('maple',4110,1786)
   m.world.tick=()=>{}
   m.world.focus('valley','master')
   window.fix=actor
   return m.id
  })
  assert.equal(setup,'master')
  const wait=t=>p.waitForTimeout(t)
  await wait(840)
  const snap=async(label,fn,duration,flat=true)=>{
   await p.evaluate(()=>framesSeen.splice(0,framesSeen.length-1))
   await fn()
   await wait(duration)
   const [frames,id,z,settings]=await p.evaluate(()=>[framesSeen,town.id,town.cameraZoom(),town.settings.zoom])
   const scales=frames.map(f=>f.scale)
   const min=Math.min(...scales),max=Math.max(...scales),index=scales.indexOf(min)
   assert.ok(frames.length>6,label+' had too few animation frames')
   console.log(label,id,frames.length,'frames',min.toFixed(5),max.toFixed(5),'pan',Math.round(frames.at(-1).cx-frames[0].cx))
   if(flat){
    assert(max-min<.0001,label+' changed zoom')
    const distance=frames.at(-1).cx-frames[0].cx
    assert.ok(Math.abs(distance)>50,label+' never panned')
    for(let i=1;i<frames.length;i++){
     assert.ok((frames[i].cx-frames[i-1].cx)*Math.sign(distance)>-.01,label+' reversed direction')
    }
   }
   else{
    assert(max-min>.13)
    for(let i=1;i<scales.length;i++){
     if(i<=index)assert(scales[i]<=scales[i-1]+.00001)
     else assert(scales[i]>=scales[i-1]-.00001)
    }
    assert(Math.abs(scales[0]-scales.at(-1))<.001)
   }
   return {id,z,settings,frames}
  }
  const coords=async id=>p.evaluate(id=>{const a=town.byId(id);return [(a.x-current.x)*current.scale,(a.y-current.y-37)*current.scale]},id)
  const dog=await snap('click',async()=>p.mouse.click(...await coords('plum')),930)
  assert.equal(dog.id,'plum')
  const person=await snap('roster',async()=>{
   await p.keyboard.press('a')
   await p.locator('.picker-head').getByText('人物',{exact:true}).click()
   await p.getByRole('button',{name:'跟随姜婆婆',exact:true}).click()
  },1040)
  assert.equal(person.id,'herbal')
  assert.equal((await snap('random',()=>p.evaluate(()=>town.random(true,[town.byId('master')])),835)).id,'master')
  await p.mouse.move(730,401)
  await p.mouse.down()
  await p.mouse.move(616,401,{steps:8})
  await p.mouse.up()
  assert.ok(await p.evaluate(()=>town.view))
  assert.equal((await snap('after drag',()=>p.evaluate(()=>town.follow('plum')),920)).id,'plum')
  await snap('far',()=>p.evaluate(()=>town.follow('maple')),1840,false)
  await p.evaluate(()=>town.visit(1034,1873,.6))
  await wait(2090)
  const peek=await snap('landmark',()=>p.evaluate(()=>town.follow('master')),980)
  assert.equal(peek.z,.6);assert.equal(peek.settings,1.1)
  await p.keyboard.press('Home')
  await wait(1980)
  assert.equal(await p.evaluate(()=>town.cameraZoom()),1.1)
  await p.evaluate(()=>{send({type:'mode',desktop:true});town.deck=true})
  const d=await snap('desktop',async()=>{const [x,y]=await coords('plum');await p.evaluate(([x,y])=>send({type:'click',x,y}),[x,y])},910)
  assert.equal(d.id,'plum')
  // Interrupt a long shot while it is still widening. Place the next
  // resident relative to the live view, then switch in that same tick.
  await p.evaluate(()=>town.follow('maple'))
  await p.waitForFunction(()=>current.scale<.98)
  const mid=await snap('interrupt',()=>p.evaluate(()=>{
   framesSeen.splice(0,framesSeen.length-1)
   fix('frost',current.x+innerWidth*.72/current.scale,current.y+innerHeight*.53/current.scale)
   town.follow('frost')
  }),1140)
  assert.equal(mid.id,'frost')
  assert.ok(mid.z<1.1)
  assert.equal(mid.settings,1.1)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
