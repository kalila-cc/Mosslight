const test=require('node:test')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const lib={}
Function('module',esbuild.buildSync({
 stdin:{contents:`export {maps} from './src/regions/network.js'
 export * from './src/regions/art/woodlandMotion.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {maps,grazerPose,grazerLeg,forage}=lib.exports
const feet=o=>[-1,1].flatMap(side=>[false,true].map(fore=>{
 const h=grazerLeg(o,side,fore)
 return {x:o.x+h.tx*o.k,y:o.y+h.ground*o.k,stance:h.stance,lift:h.lift}
}))
for(const [kind,seconds] of [['moose',94],['boar',72],['piglet',72]]){
 test(kind+' turns continuously with planted hooves, including the loop boundary',()=>{
  const {blocks}=maps.valley
  let last,prev,heading,planted=0,turns=0,graze=false
  for(let frame=0;frame<=(seconds+1)*30;frame++){
   const o=grazerPose(kind,frame/30),legs=feet(o)
   if(last){
    assert.ok(Math.abs(last.face-o.face)<.05,'jump in head direction')
    assert.ok(Math.abs(last.yaw-o.yaw)<.065,'jump in body direction')
    if(heading*o.yaw<0)turns++
    assert.ok(Math.hypot(o.x-last.x,o.y-last.y)<1.33)
   }
   let count=0
   for(const [i,h] of legs.entries()){
    assert.ok(h.lift>=0&&h.lift<=1)
    if(h.stance){
     count++
     if(prev?.[i].stance){
      assert.ok(Math.hypot(h.x-prev[i].x,h.y-prev[i].y)<1e-6,'sliding hoof')
      if(o.motion>.8)planted++
     }
    }
    assert.ok(!blocks.some(b=>h.x+6>b.x&&h.x-6<b.x+b.w&&h.y+5>b.y&&h.y-5<b.y+b.h),'hoof inside scenery')
   }
   assert.ok(count>=2)
   if(o.dip>.94){
    graze=true
    assert.equal(count,4)
    assert.ok(grazerPose(kind,frame/30,1).dip<.05,'raise the head for passers-by')
    const x=o.x+o.k*(kind==='moose'?90:62)*Math.sin(o.yaw)
    assert.ok(forage.some(p=>p.kind===kind&&Math.hypot(x-p.x,o.y-p.y)<20))
   }
   if(o.yaw)heading=o.yaw
   prev=legs;last=o
  }
  assert.ok(graze&&turns===2&&planted>1200)
 })
}
test('the adult moose keeps its smaller silhouette and a matching stride',()=>{
 const moose=grazerPose('moose',6),boar=grazerPose('boar',6)
 const bodyHeight=o=>-o.center*o.k
 const ratio=bodyHeight(moose)/bodyHeight(boar)
 assert.ok(ratio>1.25&&ratio<1.52,'body height relative to the sow')
 const next=grazerPose('moose',7)
 assert.ok(moose.motion>.9&&next.motion>.9)
 const stride=Math.abs((next.x-moose.x)/(next.q-moose.q))
 assert.ok(stride>bodyHeight(moose)*.45&&stride<bodyHeight(moose)*.59,'stride relative to body size')
})
test('piglet follows the sow, with time to stop, look up and catch up',()=>{
 let still=0,catchUp=0
 for(let i=0;i<2160;i++){
  const a=grazerPose('boar',i/30),b=grazerPose('piglet',i/30)
  const gap=Math.hypot(a.x-b.x,1.44*(a.y-b.y))
  assert.ok(gap>58&&gap<103)
  if(a.motion>.8&&b.motion<.1)still++
  if(a.motion<.1&&b.motion>.8)catchUp++
 }
 assert.ok(still>12&&catchUp>12)
})
