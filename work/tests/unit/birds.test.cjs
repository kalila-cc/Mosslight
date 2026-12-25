const test=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const lib={}
Function('module',buildSync({stdin:{contents:`
 export {maps} from './src/regions/network.js'
 export {peckPose,barkX,flightPose,perches} from './src/regions/art/birdMotion.js'
 export {wingPose} from './src/scenery/birdWing.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false}).outputFiles[0].text)(lib)
const {maps,peckPose,barkX,flightPose,perches,wingPose}=lib.exports

test('a bird lands, folds both wings, turns on its perch and pushes off without flipping its bill',()=>{
 for(const site of [maps.isle,maps.valley])for(const home of perches(site,false)){
  let prev,folded=0,turns=0,flaps=0
  for(let n=0;n<=home.period*120;n++){
   const bird=flightPose(home,n/120)
   if(!bird){prev=null;continue}
   // The flare is already in front of the perch before the feet touch.
   if(bird.flight>0&&bird.flight<1)assert.equal(bird.y,home.base)
   if(!bird.flight){
    assert.equal(bird.y,home.base)
    assert.equal(bird.fy,home.y)
    assert.equal(bird.x,home.x)
    if(!bird.spread)folded++
   }
   if(prev){
    assert.ok(Math.abs(prev.profile*prev.dir-bird.profile*bird.dir)<.06)
    assert.ok(Math.abs(prev.fy-bird.fy)<4)
    if(bird.dir!==prev.dir){
     assert.ok(!bird.flight&&bird.profile<.06&&!bird.spread)
     turns++
    }
    for(const near of [false,true]){
     const pose=o=>wingPose(near,o.spread,o.beat,o.power)
     const a=pose(prev),b=pose(bird)
     assert.ok(Math.abs(b.a-a.a)<.22&&Math.abs(b.b-a.b)<.19)
     if(near&&b.a>=0&&a.a<0)flaps++
    }
   }
   prev=bird
  }
  assert.equal(turns,1)
  assert.ok(flaps>=5&&folded>1000)
 }
})

test('the pecking stroke touches but never penetrates the slanted birch',()=>{
 let contact=0,prior=false
 for(let n=0;n<7400;n++){
  const {tx,ty,hx,hy}=peckPose(n/1000)
  const gap=barkX(-60+ty*1.1)-barkX(-60)-tx*1.1
  assert.ok(gap>=-1e-8&&gap<12)
  assert.ok(Math.abs(Math.hypot(tx-hx,ty-hy)-20)<1e-6)
  if(gap<.01&&!prior)contact++
  prior=gap<.01
 }
 assert.equal(contact,6)
})
