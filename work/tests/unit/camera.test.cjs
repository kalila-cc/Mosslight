const test=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const lib={}
Function('module',buildSync({
 stdin:{contents:`
  export * from './src/render/camera.js'
  export * from './src/regions/geography.js'
  export * from './src/regions/track.js'
  export {maps} from './src/regions/network.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {containView,viewScale,switchShot,shotLens,landscape,creekStart,creekY,creekBank,trackY,maps}=lib.exports
const view={left:-129.3,top:540.5,right:1039,bottom:1248.2}

test('a visible resident, even partly in frame, gets a pan at exactly the current scale',()=>{
 for(const lens of [.4,.51,.62,.8,1,1.34,2.45]){
  for(const x of [view.left-46,view.left,435,view.right,view.right+46]){
   for(const y of [view.top-48,view.top,880,view.bottom,view.bottom+48]){
    const s=switchShot(view,{x,y,rx:46,ry:48},lens)
    assert.equal(s.pull,0)
    for(let i=0;i<=144;i++)assert.equal(shotLens(s,lens,i/144),lens)
   }
  }
 }
})
test('changing focus from any saved or preview zoom has at most one wide point and no rebound',()=>{
 const values=[.4,.41,.48,.52,.55,.6,.84,1.21,1.52,2,2.45]
 for(const from of values)for(const to of values)for(const x of [1078,1120,1770,2240,3922]){
  const s=switchShot(view,{x,y:1100,rx:38,ry:46},from)
  let previous=shotLens(s,to,0),rising=false
  assert.equal(previous,from)
  for(let i=1;i<=144;i++){
   const z=shotLens(s,to,i/144)
   assert.ok(z>=.4&&z<=Math.max(from,to))
   if(z>previous)rising=true
   if(rising)assert.ok(z>=previous,'second zoom-out at step '+i+' from '+from+' to '+to)
   previous=z
  }
  assert.equal(previous,to)
 }
})
test('the largest camera crop stays inside the valley on tall and ultrawide screens',()=>{
 const {left,right,top,bottom}=landscape.valley
 for(const ratio of [9/21,9/16,1,4/3,16/9,21/9,32/9,48/9]){
  const h=1080,w=h*ratio
  const scale=Math.max(w/1850,h/980,Math.min(w/1210,h/749))
  const fit=viewScale('valley',.4,scale,w,h)
  for(const id of ['valley','town','isle']){
   let z=0
   for(let i=40;i<=245;i++){
    const next=viewScale(id,i/100,scale,w,h)
    assert.ok(next>z,id+' reversed its zoom curve')
    z=next
   }
  }
  const rx=w/(2*fit),ry=h/(2*fit)
  for(const x of [-2000,322,2890,4730,8000])for(const y of [-2000,300,2450,4800]){
   const p=containView('valley',{x,y},rx,ry)
   assert.ok(p.x-rx>=left-.001&&p.x+rx<=right+.001&&p.y-ry>=top-.001&&p.y+ry<=bottom+.001)
  }
 }
 assert.ok(creekStart<left-200,'end cap of the creek must stay out of view')
 assert.ok(trackY(2920)>bottom+50,'tracks must run past the southern crop')
})
test('both rendered banks are covered by the movement barrier except at the footbridge',()=>{
 const {blocks}=maps.valley
 const water=blocks.filter(b=>b.type==='brook')
 for(let x=creekStart;x<2880;x+=5){
  const lo=creekBank(x,-1),hi=creekBank(x,1)
  assert.ok(lo<creekY(x)-34&&hi>creekY(x)+34)
  if(x<320||Math.abs(x-lib.exports.bridge.x)<=lib.exports.bridge.half)continue
  const b=water.find(o=>x>=o.x&&x<=o.x+o.w)
  assert.ok(b&&b.y<=lo&&b.y+b.h>=hi,'gap in bank at '+x)
 }
})
test('the railway right of way is closed to walkers, including the bend after the last pier',()=>{
 const rails=maps.valley.blocks.filter(o=>o.type==='railway')
 for(let x=322;x<2320;x+=8){
  const y=trackY(x)
  for(const foot of [y-56,y,y+56]){
   if(foot>maps.valley.bounds.y1)continue
   assert.ok(rails.some(b=>b.x<=x&&b.x+b.w>=x&&b.y<=foot&&b.y+b.h>=foot),'gap in track at '+x)
  }
 }
})
test('trees and undergrowth stay on the banks and off both platforms and track beds',()=>{
 for(const id of ['town','valley']){
  const town=id==='town',sx=town?2194:744,sy=town?-376:1993
  for(const {type,x,y} of maps[id].scenery){
   if(!['tree','bush','birch','bamboo'].includes(type))continue
   const key=type+' at '+x+', '+y
   assert.ok(x<=sx-610||x>=sx+539||y<=sy-51||y>=sy+69,'on platform: '+key)
   if(!town&&x<2880)assert.ok(y<creekBank(x,-1)-12||y>creekBank(x,1)+13,'in creek: '+key)
   const clearance=57+Math.max(0,x-(town?2880:1316))*.091
   assert.ok(Math.abs(y-trackY(x,town))>=clearance,'on rails: '+key)
  }
 }
})

test('the crossing joins the framed shore view without a first- or last-frame pan',()=>{
 const {followFrame,ferryFrame,terminals}=lib.exports
 for(const id of ['town','isle'])for(const lens of [.4,.65,1,2.4]){
  const width=1920,height=1080,scale=Math.max(width/1850,height/980,Math.min(width/1210,height/749))
  const z=viewScale(id,lens,scale,width,height),close=Math.max(z,scale*1.16)
  const {x,y,berthY}=terminals[id].sea,deck=berthY+19
  const start=followFrame(id,x-44,y-65,scale,z,width,height)
  if(lens===.4)assert.ok(Math.abs(start.x-x)>1200,'overview must be off centre')
  for(let i=0;i<=80;i++){
   const u=i/80,p=ferryFrame(start,x,deck,z,close,u)
   const error=Math.hypot((x-p.x)*p.zoom-(x-start.x)*z*(1-u),(deck-p.y)*p.zoom-(deck-start.y)*z*(1-u))
   assert.ok(error<.00001)
   if(!i)assert.ok(Math.hypot(start.x-p.x,start.y-p.y)<.001&&p.zoom===z)
   if(i===80)assert.ok(p.x===x&&p.y===deck&&Math.abs(p.zoom-close)<.00001)
  }
 }
})
