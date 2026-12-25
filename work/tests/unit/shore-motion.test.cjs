const test=require('node:test')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const lib={}
Function('module',esbuild.buildSync({
 stdin:{contents:`
  export {turtlePass,turtlePeriod} from './src/regions/geography.js'
  export {sealFlipper} from './src/actors/marine.js'
  export {hermitPose,crabPhase} from './src/actors/hermit.js'
  export {seaTurtle,turtleLimb} from './src/regions/art/turtle.js'
 `,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {hermitPose,crabPhase,seaTurtle,turtleLimb}=lib.exports
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' ≠ '+b)
const sky={kind:'clear',tide:{level:.38}}
const tau=2*Math.PI

test('six walking tips turn around the same thorax with at least one planted tripod',()=>{
 const k=.81
 for(let deg=-180;deg<=180;deg+=5){
  const x=Math.sin(deg*tau/360),z=Math.cos(deg*tau/360)
  let last
  for(let i=0;i<240;i++){
   const distance=i*k/5,phase=crabPhase(distance,k)
   const p=hermitPose({x,z,phase,sleep:0,weight:1,breath:Math.sin(distance)})
   assert.equal(p.legs.length,6)
   const support=p.legs.filter(o=>o.lift<1e-8)
   assert.ok(support.length>=3)
   const center=p.legs.reduce((sum,l)=>sum+l.toe.x,0)/6
   assert.ok(Math.abs(center-p.shellX)<6)
   assert.ok(Math.max(...support.map(o=>o.toe.x))>p.shellX)
   assert.ok(Math.min(...support.map(o=>o.toe.x))<p.shellX)
   for(const [j,l] of p.legs.entries()){
    if(!last||last.legs[j].lift>1e-8||l.lift>1e-8)continue
    near((l.toe.x-last.legs[j].toe.x)*k,-x*k/5)
    near((l.toe.y-last.legs[j].toe.y)*k,-z*k/5)
   }
   last=p
  }
 }
})

test('turtle comes ashore, rests, pivots through a front view and swims away continuously',()=>{
 for(const level of [0,.5,1]){
  const sky={kind:'clear',tide:{level}}
  let last
  for(let i=0;i<=121*30;i++){
   const t=i/30,p=seaTurtle(t,sky)
   if(last&&p.alpha>0){
    assert.ok(Math.hypot(last.x-p.x,last.y-p.y)<1.1)
    assert.ok(p.yaw>=last.yaw&&p.yaw-last.yaw<.022)
   }
   if(t>=44&&t<=77)near(p.water,0)
   if(t>=45&&t<=54||t>=67&&t<=76)near(p.motion,0)
   if(t===60.5)near(p.yaw,0)
   if(t===11||t===110)near(p.water,1)
   const after=seaTurtle(t+121,sky)
   near(p.x,after.x);near(p.y,after.y);near(p.yaw,after.yaw)
   last=p
  }
  for(const t of [12,28,44,60.5,77,93,109])near(seaTurtle(t,{kind:'rain',tide:{level}}).water,1)
 }
})

test('seal hind flippers trail behind the spine and stay separate from the fore flippers',()=>{
 const {sealFlipper}=lib.exports
 let backs=0
 for(let i=0;i<360;i++)for(let step=0;step<24;step++){
  const yaw=i*Math.PI/180,x=Math.sin(yaw),z=Math.cos(yaw)
  const p={x,z,phase:step*Math.PI/12,weight:1,sleep:0,play:0,chew:0}
  const tail=[-1,1].map(d=>sealFlipper(p,d,true))
  const front=[-1,1].map(d=>sealFlipper(p,d,false))
  for(const f of [...tail,...front]){
   const span=Math.hypot(f.tx-f.ax,f.ty-f.ay)
   assert.ok(span<30&&(f.depth<=.1||span>8))
  }
  if(z>=-.45)continue
  const [l,r]=tail
  assert.ok(l.tx>r.tx&&Math.hypot(l.tx-r.tx,l.ty-r.ty)>13)
  for(const h of tail)for(const a of front)assert.ok(Math.hypot(h.tx-a.tx,h.ty-a.ty)>12)
  if(z<-.77){
   for(const h of tail)assert.ok(h.ty>h.ay)
   backs++
  }
 }
 assert.ok(backs>900)
})

test('while walking or turning, each supporting flipper stays on its spot in the sand',()=>{
 let contacts=0,turns=0,strokes=0
 for(const d of [-1,1])for(const fore of [true,false]){
  let last
  for(let i=0;i<121*60;i++){
   const t=i/60,o=seaTurtle(t,sky),p=turtleLimb(o,d,fore,t)
   const x=o.x+1.11*p.tx,y=o.y+1.11*p.ty
   assert.ok(Math.hypot(p.tx-p.ax,p.ty-p.ay)<69)
   if(o.water||p.lift>1e-7){last=null;continue}
   if(last){
    near(last.x,x);near(last.y,y)
    if(o.motion>0)contacts++
    if(o.yaw>-.9&&o.yaw<.9)turns++
   }else strokes++
   last={x,y}
  }
 }
 assert.ok(contacts>2600&&turns>120&&strokes>24)
})

test('a passing shower changes the next swim, without teleporting a turtle mid-stride',()=>{
 const {turtlePeriod,turtlePass}=lib.exports
 const rain={...sky,kind:'rain'}
 const base=172789*turtlePeriod
 for(const [a,b] of [[sky,rain],[rain,sky]]){
  const turtle=turtlePass(null,a,base*1000)
  const now=base+61
  const before=seaTurtle(now,{...a,turtle})
  const during=turtlePass(turtle,b,now*1000)
  const after=seaTurtle(now,{...b,turtle:during})
  near(before.x,after.x);near(before.y,after.y);near(before.yaw,after.yaw)
  const next=turtlePass(during,b,(now+turtlePeriod)*1000)
  assert.notEqual(next.offshore,turtle.offshore)
  near(seaTurtle(now+turtlePeriod,{...b,turtle:next}).water,b===rain?1:0)
 }
})
