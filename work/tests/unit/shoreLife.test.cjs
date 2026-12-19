// Exercise the actual animation clocks without a browser or a canvas.
// Expose the per-world state only in this in-memory copy of the module.
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const file=require.resolve('../../src/scenery/shoreLife.js')
const code=require('esbuild').buildSync({
  stdin:{contents:fs.readFileSync(file,'utf8')+'\nexport {scenes}',resolveDir:path.dirname(file)},
  bundle:true,format:'cjs',write:false
}).outputFiles[0].text
const api={}
new Function('module',code)(api)
const {shoreLife,scenes,waveFront}=api.exports

function world(quiet=false){
  const actors=[]
  let time=0
  // An offscreen crop still advances all animals but never draws a pixel.
  function frame(dt,hidden=quiet){
    time+=dt
    shoreLife({},time,actors,hidden,5090,380,5160,600)
    return scenes.get(actors)
  }
  function advance(seconds,hidden=quiet){
    for(let i=0;i<seconds*30;i++)frame(1/30,hidden)
  }
  return {scene:frame(0),actors,frame,advance}
}

test('crabs submerge and return independently of visitors, tracking the moving foam',()=>{
  const {scene,frame}=world()
  const dived=new Set(),returned=new Set()
  for(let i=0;i<1800;i++){
    frame(1/30)
    for(const o of scene.crabs){
      const front=waveFront(scene.time*.83,o.y)
      if(o.x>front+44)assert.equal(o.depth,1)
      if(o.x<front-18)assert.equal(o.depth,0)
      if(o.depth===1)dived.add(o)
      if(dived.has(o) && o.depth===0)returned.add(o)
    }
  }
  assert.equal(returned.size,scene.crabs.length)
})

test('a startled crab takes cover, then returns when the beach clears',()=>{
  const {scene,actors,advance}=world(),crab=scene.crabs[0]
  actors.push({x:crab.x,y:crab.y})
  advance(4)
  assert.equal(crab.depth,1)
  actors.length=0
  advance(7)
  assert.equal(crab.depth,0)
})

// Sample visible motion at 30 fps. An invisible gull may reset its offshore
// position, but neither the fade nor the visible part of a turn may jump.
function step(w,quiet=false){
  const before=w.scene.birds.map(({x,y,h,alpha,offset})=>({x,y:y+offset,h,alpha}))
  w.frame(1/30,quiet)
  w.scene.birds.forEach(({x,y,offset,h,alpha},i)=>{
    const prev=before[i]
    assert(alpha>=0 && alpha<=1 && Math.abs(alpha-prev.alpha)<.13,'abrupt fade')
    if(alpha>0 && prev.alpha>0){
      assert(Math.hypot(x-prev.x,y+offset-prev.y)<20 && Math.abs(h-prev.h)<10,'visible teleport')
    }
  })
}
function until(w,ready,limit=30,quiet=false){
  for(let i=0;i<limit*30;i++){
    step(w,quiet)
    if(ready())return
  }
  assert.fail('timed out waiting for '+ready)
}

test('each gull flies out once, fades offshore, waits unseen, then returns and folds its wings',()=>{
  const w=world()
  const trips=w.scene.birds.map(()=>({out:0,in:0,hidden:0,landed:false}))
  for(let i=0;i<1800 && trips.some(t=>!t.landed);i++){
    const prev=w.scene.birds.map(b=>({x:b.x,alpha:b.alpha}))
    step(w)
    w.scene.birds.forEach((b,j)=>{
      const trip=trips[j],stage=b.flight?.stage
      if(trip.landed)return
      const dx=b.x-prev[j].x
      if(!stage){
        assert(b.dir<0 && dx<=.01,'shore walk')
        if(trip.in){
          assert.equal(b.alpha,1)
          assert.equal(b.h,0)
          assert.equal(b.spread,0)
          trip.landed=true
        }
      }else if(stage==='out'){
        assert.equal(trip.hidden,0)
        if(b.h>25 && b.alpha>0)assert(dx>=-.01 && b.dir>0,'outbound reversal')
        assert(b.alpha<=prev[j].alpha+.0001)
        if(b.alpha>0 && b.alpha<1)trip.out++
      }else if(stage==='away'){
        assert.equal(b.alpha,0)
        if(!trip.hidden)assert(b.x>=5700 && trip.out>=5,'must fade at sea')
        trip.hidden++
      }else{
        assert.equal(stage,'in')
        if(!trip.in)assert(trip.hidden>=3.5*30 && trip.hidden<=11*30,'offshore pause')
        if(b.alpha>0 && prev[j].alpha>0)assert(dx<=.01 && b.dir<0,'inbound reversal')
        assert(b.alpha>=prev[j].alpha-.0001)
        if(b.alpha>0 && b.alpha<1){
          if(!trip.in)assert(b.h>100,'reappear high over the water')
          trip.in++
        }
      }
    })
  }
  assert(trips.every(t=>t.landed && t.in>=5))
})

function checkLanding(w,b){
  assert(!b.flight && b.h===0 && b.alpha===1,'must settle on the sand')
  const distance=o=>Math.hypot(b.x-o.x,b.y-o.y)
  for(const person of w.actors)assert(distance(person)>=130,'too close to a visitor')
  for(const other of w.scene.birds){
    if(other!==b && !other.flight)assert(distance(other)>=42,'crowded landing')
  }
  assert(waveFront(w.scene.time*.83,b.y)-b.x>=40,'landed in the surf')
}

test('a visitor staying at the original spot leaves room for a nearby landing',()=>{
  const w=world(),b=w.scene.birds[0]
  const original={x:b.x,y:b.y}
  w.actors.push(original)
  until(w,()=>b.flight?.stage==='out')
  until(w,()=>b.flight?.stage==='away')
  until(w,()=>!b.flight,60)
  checkLanding(w,b)
  assert(Math.hypot(b.x-original.x,b.y-original.y)<500,'left the local stretch of sand')
})

test('an early change of landing place does not require a second approach',()=>{
  const w=world(),b=w.scene.birds[0]
  until(w,()=>b.flight?.stage==='in' && b.h<90 && b.h>20)
  const target={x:b.flight.land,y:b.flight.landY}
  assert(Number.isFinite(target.x) && Number.isFinite(target.y))
  w.actors.push(target)
  step(w)
  assert.equal(b.flight?.stage,'in')
  assert(Math.hypot(target.x-b.flight.land,target.y-b.flight.landY)>=130)
  until(w,()=>!b.flight || b.flight.stage!=='in')
  checkLanding(w,b)
})

test('too low to divert: climb clear before attempting a different patch',()=>{
  const w=world(),b=w.scene.birds[0]
  until(w,()=>b.flight?.stage==='in' && b.h<12 && b.h>0)
  w.actors.push({x:b.flight.land,y:b.flight.landY})
  until(w,()=>b.flight?.stage==='abort',1)
  until(w,()=>b.flight?.stage==='away',5)
  assert.equal(b.alpha,0)
  until(w,()=>!b.flight)
  checkLanding(w,b)
})

test('a fully occupied strand delays the flock until there are separate safe landing spots',()=>{
  const w=world(),{birds}=w.scene
  for(let y=360;y<=2280;y+=120){
    for(let x=4840;x<=5680;x+=120)w.actors.push({x,y})
  }
  until(w,()=>birds.every(b=>b.flight?.stage==='away'))
  // Observe for longer than a normal offshore pause, without fixing its duration.
  for(let i=0;i<15*30;i++){
    step(w)
    assert(birds.every(b=>b.flight && b.alpha===0),'attempted to return to a full beach')
  }
  w.actors.length=0
  const landed=new Set()
  until(w,()=>{
    for(const b of birds){
      if(b.flight || landed.has(b))continue
      checkLanding(w,b)
      landed.add(b)
    }
    return landed.size===birds.length
  },60)
})

test('a camera gap limits movement, rain and night keep the beach empty until daylight',()=>{
  for(const startQuiet of [false,true]){
    const w=world(startQuiet)
    w.advance(2)
    const {x,alpha}=w.scene.birds[0]
    const {birds,crabs}=w.frame(120,true)
    if(alpha && birds[0].alpha)assert(Math.abs(birds[0].x-x)<100)
    w.advance(18,true)
    for(let i=0;i<15*30;i++){
      step(w,true)
      assert(birds.every(b=>b.alpha===0))
      assert(crabs.every(o=>o.depth===1))
    }
    const seen=new Set(),dry=new Set()
    until(w,()=>{
      for(const b of birds)if(!b.flight && b.alpha===1)seen.add(b)
      for(const o of crabs)if(o.depth===0)dry.add(o)
      return seen.size===birds.length && dry.size===crabs.length
    },40)
  }
})
