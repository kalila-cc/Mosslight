const test=require('node:test'),assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const lib={}
Function('module',buildSync({
 stdin:{contents:`
  export * from './src/scenery/breeze.js'
  export {bellPose,withinReach,strikeTime} from './src/regions/bells.js'
  export {netPoint,netDrop,netPose} from './src/regions/art/dryingNet.js'
  export {hammockFrame,sling} from './src/regions/art/furniture.js'
  export {residentRig} from './src/actors/residentRig.js'
  export {soundAt} from './src/audio/landscape.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {breeze,windSide,spin,netPoint,netDrop,netPose,sling,hammockFrame,bellPose,withinReach,
 strikeTime,residentRig,soundAt}=lib.exports
const summer={kind:'clear',season:'summer',daylight:1}
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' differs from '+y)

test('a gust travels in world space, rotors coast forward and the bay gets onshore wind',()=>{
 for(let i=0;i<3600;i++){
  const t=i/30,air=breeze(t,summer,494,117)
  close(air.speed,breeze(t+1,summer,818,117).speed)
  const delta=breeze(t+1/30,summer,494,117).turn-air.turn
  assert.ok(delta>0&&delta<.06)
  assert.ok(breeze(t,{...summer,kind:'fog'},494,117).speed<air.speed)
  const gale=breeze(t,{...summer,kind:'storm'},494,117)
  assert.ok(gale.speed>=air.speed&&gale.speed<=1&&gale.cloth<gale.speed)
 }
 assert.equal(windSide({region:'town'},1773),1)
 assert.equal(windSide({region:'town'},5399),-1)
 assert.equal(windSide({region:'valley'},4580),1)
})

test('switching weather cannot jump or reverse a shaft, and the mill has more inertia',()=>{
 const mill={},cups={},fog={...summer,kind:'fog'},storm={...summer,kind:'storm'}
 const now=12400
 const start=spin(mill,breeze(now,fog),2.19)
 close(spin(mill,breeze(now,storm),2.19),start)
 close(spin(cups,breeze(now,fog),.61),start)
 let prev=start
 for(let j=1;j<=180;j++){
  const air=breeze(now+j/30,storm),rotation=spin(mill,air,2.19)
  assert.ok(rotation>prev&&rotation-prev<.11)
  assert.ok(spin(cups,air,.61)>rotation)
  prev=rotation
 }
 assert.ok(mill.rate>1&&mill.rate<cups.rate)
})

test('the drying rope stays on both posts and a released drop stops following its hem',()=>{
 const rain={...summer,kind:'rain'}
 for(let i=0;i<180;i++){
  const air=breeze(i/20,rain,949,1386)
  assert.deepEqual(netPoint(air,0,0),[-87,-106])
  assert.deepEqual(netPoint(air,1,0),[87,-110])
  for(let j=0;j<5;j++){
   const {x,y,f}=netDrop(air,rain,j),u=.124+j*.184
   if(f<=.43){
    const [a,b]=netPoint(air,u,1);close(x,a);close(y,b)
   }else{
    const release=breeze(air.time-(f-.43)/.65,rain)
    close(x,netPoint(release,u,1)[0])
    if(f>=.72)close(y,0)
   }
  }
 }
})

test('the fisher steadies a real knot, lets it go and never tugs the rack from a distance',()=>{
 const o={x:949,y:1386,k:1}
 for(const side of [-1,1]){
  const a={id:'netter',species:'human',x:o.x+50*side,y:o.y+29,dir:-side,activity:'net',state:'idle'}
  const life={actors:[a],activityAge:()=>1.56,remaining:()=>11}
  for(let i=0;i<36;i++){
   const t=i*.71,air=breeze(t,summer,o.x,o.y)
   const {hand,grip}=netPose(t,summer,o,life)
   const pose=residentRig(a,t,0,{season:'summer',cord:hand},null)
   assert.equal(pose.work,undefined)
   const arm=pose.arms.find(arm=>arm.grasp===1)
   const [x,y]=netPoint(air,grip.u,1,grip)
   close(o.x+x,a.x+arm.hand.x);close(o.y+y,a.y+arm.hand.y)
   assert.ok(Math.abs(arm.hand.x)>32&&Math.abs(arm.hand.x)<43)
   assert.deepEqual(netPoint(air,0,0,grip),[-87,-106])
   assert.deepEqual(netPoint(air,1,0,grip),[87,-110])
  }
  assert.equal(netPose(0,summer,o,{...life,remaining:()=>0}).hand.reach,0)
  assert.equal(netPose(0,summer,o,{...life,activityAge:()=>4}).hand.reach,0)
  assert.equal(netPose(0,{...summer,kind:'rain'},o,life),undefined)
  for(const change of [{moving:true},{reaction:{}},{x:a.x+150},{id:'keeper'}]){
   assert.equal(netPose(0,summer,o,{...life,actors:[{...a,...change}]}),undefined)
  }
  assert.equal(residentRig(a,0,0,{season:'summer'},null).work.kind,'net')
 }
})

test('empty and loaded hammock frames keep both knots fixed and carry the same seat point',()=>{
 const o={x:1191,y:2344,k:.9},frame={}
 for(let i=0;i<180;i++){
  const load=i>48&&i<122?1:0
  hammockFrame(o,i/30,summer,load,frame)
  sling({transform(a,b,c,d,e,f){
   const check=(x,y,u=x,v=y)=>{close(a*x+c*y+e,u);close(b*x+d*y+f,v)}
   check(-124,-106);check(125,-110)
   check(0,-34,frame.dx,-34+frame.dy)
  }},frame)
  if(i===90)assert.ok(frame.dy>4)
  if(i===122)assert.ok(frame.weight>.75)
 }
})

test('one hand reaches the bell knob on either side, releases and never pulls from afar',()=>{
 const o={x:439,y:1846,k:1,v:0}
 for(const dir of [-1,1]){
  const a={id:'master',species:'human',x:o.x-dir*40,y:o.y+29,dir,activity:'bell',state:'idle'}
  const life={actors:[a],activityAge:()=>strikeTime}
  const {rock,clapper,hand}=bellPose(24,summer,o,life)
  const pose=residentRig(a,24,0,{season:'summer',cord:hand},null)
  const arm=pose.arms.find(arm=>arm.grasp===1)
  assert.equal(arm.d,dir)
  close(a.x+arm.hand.x,o.x-20*Math.sin(rock)-60*Math.sin(rock+clapper))
  close(a.y+arm.hand.y,o.y-98+20*Math.cos(rock)+60*Math.cos(rock+clapper))
  assert.equal(bellPose(24,summer,o,{...life,activityAge:()=>2}).hand,null)
  assert.equal(bellPose(24,{...summer,kind:'rain'},o,life).hand,null)
  assert.equal(bellPose(24,summer,o,{...life,actors:[{...a,species:'cat'}]}).hand,null)
  assert.equal(withinReach({...a,id:'book'},o.x,o.y),dir<0)
  a.x+=180
  assert.equal(bellPose(24,summer,o,life).hand,null)
 }
})

test('ambient chimes require a nearby source, its season and a gust. A bell strike follows the visit',()=>{
 const o={type:'tent',x:1773,y:1914,k:1.1,v:0}
 const m={view:{x:1680,y:1780},region:{id:'town',scenery:[o]},sky:summer,world:{trip:()=>null}}
 const peak=()=>Math.max(...Array.from({length:241},(_,i)=>soundAt(m,1000,i/8).chime))
 assert.ok(peak()>.25)
 for(const change of [{kind:'fog'},{kind:'rain'},{season:'winter'}]){
  m.sky={...summer,...change};assert.equal(peak(),0)
 }
 m.sky=summer;m.view.x=100;assert.equal(peak(),0)
 m.view={x:1993,y:-154}
 const a={id:'farmer',x:2033,y:-125,species:'human',activity:'bell',state:'idle'}
 m.region.scenery=[{type:'bell',...m.view,k:.99,v:0}]
 m.region.life={actors:[a],activityAge:()=>strikeTime-.21}
 close(soundAt(m,0,0).strike.delay,.21)
 m.world.trip=()=>({mode:'rail',aboard:true})
 assert.equal(soundAt(m,0,0).strike,undefined)
})
