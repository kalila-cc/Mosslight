const test=require('node:test')
const assert=require('node:assert/strict')
const esbuild=require('esbuild')
global.window=global
require('../../src/simulation/life.js')
const lib={}
Function('module',esbuild.buildSync({
 stdin:{contents:`export {residentRig} from './src/actors/residentRig.js'
   export {scaleFor} from './src/actors/cast.js'
   export {tilt,eyepiece} from './src/regions/telescope.js'
   export {createFarm,workerName} from './src/simulation/farm.js'
   export * from './src/regions/geography.js'
   export * from './src/regions/network.js'
   export * from './src/regions/timetable.js'
   export * from './src/regions/fairway.js'
   export * from './src/regions/track.js'
   export {mapCars,railSpot} from './src/media/world-map/railMap.js'
   export {bathPose,restPose} from './src/regions/art/rest.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {createNetwork,terminals,serviceAt,regionalSky,shore,tideAt}=lib.exports
const noon=new Date(2026,6,25,12).getTime()
const sailingTime=lib.exports.services.sea.ride
const clear={hour:12,kind:'clear',season:'summer',daylight:1,dusk:0}
const callbacks={tell:()=>{},onBook(){},onFocus(){},onHarvest(){}}
function start(saved,ms=noon,sky=clear){
 const m={id:saved?.hero||'mochi',displayTime:t=>t,sky,farm:lib.exports.createFarm(saved?.farm,ms)}
 const world=createNetwork(m,saved,callbacks,ms)
 m.byId=world.member;m.hero=()=>world.member(m.id)
 world.tick(ms,true)
 function run(seconds,sky=clear){
  world.updateWeather(sky,ms,ms)
  for(let i=0;i<Math.round(seconds*4);i++)world.tick(ms+=250)
 }
 const save=()=>JSON.parse(JSON.stringify({hero:m.id,...world.serialize(),farm:m.farm.serialize()}))
 return {m,world,save,run,now:()=>ms}
}
function unique(world){
 const actors=Object.values(world.sites).flatMap(s=>s.life.actors)
 assert.equal(actors.length,37)
 assert.equal(new Set(actors.map(a=>a.id)).size,37)
 for(const a of actors)assert.strictEqual(world.member(a.id),a)
}
test('a saved visitor heads to the moved basket and keeps the new stopping point',()=>{
 const saved=start().save()
 const ranger=s=>s.world.valley.life.residents.find(a=>a.id==='ranger')
 ranger(saved).brain.goal={place:'mushroom-bag',x:1279,y:1459}
 const resumed=start(saved)
 const p=resumed.world.sites.valley.points.find(o=>o.id==='mushroom-bag')
 const next=resumed.save(),goal=ranger(next).brain.goal
 assert.equal(goal.place,p.id)
 assert(p.spots.some(([dx,dy])=>Math.hypot(goal.x-p.x-dx,goal.y-p.y-dy)<1))
 assert.deepEqual(ranger(start(next).save()).brain.goal,goal)
})

test('the resident eye follows the optical axis and the free hand holds the focus knob',()=>{
 const {maps,residentRig,scaleFor,tilt,eyepiece}=lib.exports
 for(const site of [maps.isle,maps.valley]){
  const p=site.places.find(p=>p.scope),{knob}=p.scope
  // Profile pupils are measured in head coordinates, before the neck tilt.
  for(const [id,x,y] of [['keeper',15.4,-12.6],['lang',19,-14.85],['book',14.75,-12.95]]){
   const a={id,activity:'observing',state:'idle',species:'human',dir:1}
   const foot=id==='lang'?p.scope.child:p.scope.adult,k=scaleFor(a)
   const scope={x:(knob.x-foot.x)/k,y:(knob.y-foot.y)/k,age:1.8}
   const {arms,legs,head,work}=residentRig(a,2,.7,{scope,season:'spring',remaining:2,umbrellaSide:1})
   assert(!work,'do not draw a second instrument')
   const hand=arms.find(arm=>arm.d===-1).hand
   assert(Math.hypot(hand.x-scope.x,hand.y-scope.y)<.01)
   assert(Math.abs(legs[0].shoe.x-legs[1].shoe.x)>7)
   const c=Math.cos(head.angle),s=Math.sin(head.angle)
   const dx=p.baseX+eyepiece.x*p.k-foot.x-k*(head.x+head.scale*(x*c-y*s))
   const dy=p.baseY+eyepiece.y*p.k-foot.y-k*(head.y+head.scale*(x*s+y*c))
   assert(dx>3&&dx<13&&Math.abs(dx*Math.sin(tilt)-dy*Math.cos(tilt))<1.3,id+' misses the eyepiece')
  }
 }
})

test('only residents can request the telescope and only one walk reserves the eyepiece',()=>{
 const {world,m,run}=start()
 world.focus('isle','keeper')
 const {life}=m,q=m.points.find(p=>p.scope),a=m.hero(),pet=m.animals[0]
 assert.equal(life.approach(pet.id,q.id),false)
 assert.equal(life.observation,null)
 assert.equal(life.approach(a.id,q.id),true)
 assert.equal(life.approach('xi',q.id),false)
 assert.equal(life.enterScope(),false)
 const from=[a.x,a.y]
 run(.5)
 const step=Math.hypot(a.x-from[0],a.y-from[1])
 assert(step>0&&step<=a.speed*.5+1,'the walk must not snap to the stand')
 assert.equal(life.approach(a.id,q.id),true)
 assert(!a.moving&&!life.observation)
 assert.equal(life.approach('xi',q.id),true)
 world.focus('valley','lens')
 assert.equal(life.observation,null)
 assert.equal(world.member('xi').moving,false)
})

test('both tripods require an exact stance and a settled pose, then release after viewing',()=>{
 for(const [region,hero] of [['isle','keeper'],['valley','lens']]){
  const {world,m,run,save,now}=start()
  world.focus(region,hero)
  const {life}=m,q=m.points.find(p=>p.scope),a=m.hero()
  for(const foot of [q.scope.adult,q.scope.child])assert(life.ground().inside(foot.x,foot.y))
  Object.assign(a,life.ground().nearest(q.scope.adult.x-90,q.scope.adult.y))
  assert(life.approach(hero,q.id))
  const enRoute=start(save(),now())
  enRoute.run(7)
  assert.equal(enRoute.m.life.observation,null)
  for(let i=0;i<36&&a.moving;i++)run(.25)
  assert.equal(a.activity,'observing')
  assert.deepEqual({x:a.x,y:a.y},q.scope.adult)
  run(1)
  assert.equal(life.enterScope(),false)
  run(1)
  assert(life.enterScope())
  assert.equal(life.enterScope(),false)
  life.reconsiderWeather()
  run(12,{...clear,kind:'rain'})
  assert.equal(a.activity,'observing')
  assert(life.observation.open)
  const resumed=start(save(),now())
  assert.equal(resumed.m.life.observation,null)
  resumed.run(7)
  assert.notEqual(resumed.m.hero().activity,'observing')
  life.endScope()
  assert(life.remaining(a)>0&&life.remaining(a)<1)
  run(1)
  assert.notEqual(a.activity,'observing')
  assert.equal(life.observation,null)
 }
})

test('a resting or interrupted resident cannot open the telescope later',()=>{
 const {world,m,run}=start()
 world.focus('valley','lens')
 const {life}=m,q=m.points.find(p=>p.scope),a=m.hero()
 assert(life.approach(a.id,q.id))
 life.act('call',a.x-53,a.y,a.id)
 assert.equal(life.observation,null)
 assert(life.approach(a.id,q.id))
 run(2,{...clear,hour:23,daylight:0})
 assert.equal(life.observation,null)
 assert.equal(life.approach(a.id,q.id),false)
 assert.equal(life.enterScope(),false)
})

test('the station path stays open while diagonal walks round the owl branch',()=>{
 const sim=start(),{life,owlTree:tree}=sim.world.sites.valley,nav=life.ground()
 const {owlBough}=lib.exports,y=tree.y,x=tree.x+owlBough.x*tree.k
 const tip=tree.x+owlBough.tip*tree.k
 // The brim must pass the leaves before changing depth, including the
 // one-unit interval between the birch and the perched owl.
 for(const dx of [tip-42,tip,x,tree.x-20]){
  for(const dy of [-18,0,.5,18])assert.equal(nav.inside(dx,y+dy),false)
 }
 for(const lane of [1060,1090,1120]){
  const a={x:lane,y:1380},b={x:lane,y:1720}
  for(const [from,to] of [[a,b],[b,a]])assert.deepEqual(nav.path(from,to),[to])
 }
 for(const dir of [-1,1]){
  const a={x:1090,y:y-62*dir},b={x:1365,y:y+62*dir}
  for(const [from,to] of [[a,b],[b,a]]){
   assert.equal(nav.clear(from,to),false)
   let prev=from
   for(const next of nav.path(from,to)){
    assert.ok(nav.clear(prev,next))
    if((prev.y<y)!==(next.y<y)){
     const cross=prev.x+(next.x-prev.x)*(y-prev.y)/(next.y-prev.y)
     assert.ok(cross<=tip-42||cross>=tree.x+42)
    }
    prev=next
   }
   assert.deepEqual(prev,to)
  }
 }
 const saved=sim.save(),ranger=saved.world.valley.life.residents.find(a=>a.id==='ranger')
 Object.assign(ranger,{x,y})
 ranger.brain.goal={x,y:y-75,command:'walk'}
 const resumed=start(saved),restored=resumed.world.member('ranger')
 assert.ok(nav.inside(restored.x,restored.y))
 assert.ok(Math.hypot(restored.x-x,restored.y-y)<32)
 assert.ok(restored.moving)
 for(let i=0;i<80&&restored.moving;i++){
  const prevY=restored.y
  resumed.run(.25)
  assert.ok(nav.inside(restored.x,restored.y))
  if(prevY>=y&&restored.y<y)assert.ok(restored.x<=tip-42||restored.x>=tree.x+42)
 }
 assert.ok(Math.hypot(restored.x-x,restored.y-(y-75))<2)
})
test('both directions cross the projected footbridge between the wood posts',()=>{
 const {bridge,bridgePoint}=lib.exports
 const {life,scenery}=start().world.sites.valley,nav=life.ground()
 const rails=scenery.filter(o=>o.type==='ropeBridge')
 assert.equal(rails.length,bridge.posts.length*2)
 for(const {x,y,v} of rails){
  const q=bridgePoint(bridge.posts[Math.abs(v)-1],Math.sign(v))
  assert.equal(x,q.x);assert.equal(y,q.y)
  assert.equal(nav.inside(x,y),false)
 }
 for(let i=0;i<=40;i++){
  const p=bridgePoint(i/40)
  for(const d of [-1,1]){
   const edge=bridgePoint(i/40,d)
   assert.equal(nav.inside(edge.x,edge.y),false)
   assert.ok(nav.inside(p.x+38*d,p.y))
  }
 }
 for(const d of [-1,1]){
  let from=bridgePoint(.5-.61*d),to=bridgePoint(.5+.61*d)
  const path=nav.path(from,to)
  assert.ok(path&&path.length)
  for(const p of path){
   assert.ok(nav.clear(from,p))
   from=p
  }
  assert.ok(Math.hypot(from.x-to.x,from.y-to.y)<.5)
 }
})
test('each native doorway and landmark is reachable at both tide extremes',()=>{
 const {world}=start()
 for(const site of Object.values(world.sites)){
  const entry=Object.values(terminals[site.id])[0]
  for(const time of site.id==='isle'?[0,6*3600000]:[noon]){
   world.updateWeather(clear,time,noon)
   const nav=site.life.ground()
   const endpoints=[...site.points,...site.people,...site.people.map(a=>a.home).filter(Boolean),...Object.values(terminals[site.id])]
   for(const p of endpoints){
    const dest=nav.nearest(p.x,p.y)
    assert.ok(nav.inside(p.x,p.y),'blocked '+site.id+' '+(p.name||p.x))
    let from=entry
    const path=nav.path(entry,dest)
    assert.ok(path,'unreachable '+site.id+' '+p.name)
    for(const q of path){assert.ok(nav.inside(q.x,q.y)&&nav.clear(from,q),'blocked path to '+p.name);from=q}
   }
  }
 }
})
test('the same service moves between both endpoints and weather affects local ground',()=>{
 for(const [mode,remote] of [['sea','isle'],['rail','valley']]){
  for(let t=0;t<240000;t+=1000){
   const a=serviceAt(mode,t,'town'),b=serviceAt(mode,t,remote)
   assert.ok(Math.abs(a.travel+b.travel-1)<.000001)
   assert.ok(!(a.here&&b.here))
  }
 }
 assert.ok(shore(2185,0)[1]-shore(2185,1)[1]>315)
 assert.ok(tideAt(0).high && tideAt(6*3600000).low)
 assert.equal(regionalSky({...clear,season:'winter',kind:'rain'},'valley',noon).kind,'snow')
 assert.equal(regionalSky({...clear,kind:'fog'},'isle',noon).beacon,true)
 const {world}=start(),life=world.sites.isle.life
 world.updateWeather(clear,6*3600000,noon)
 const a=world.member('button')
 life.act('call',3780,2180,a.id)
 const low={x:a.target.x,y:a.target.y}
 assert.ok(life.ground().inside(low.x,low.y))
 world.updateWeather(clear,0,noon)
 assert.ok(!life.ground().inside(low.x,low.y))
 // A curved shoreline also displaces the landing along the north-south axis.
 assert.ok(a.target.x<low.x && Math.hypot(low.x-a.target.x,low.y-a.target.y)>185)
 assert.ok(life.ground().inside(a.target.x,a.target.y))
})
test('observing has no transport side effects and cross-region gifts persist',()=>{
 const {world,m,save}=start()
 world.focus('valley')
 assert.equal(m.id,'maple')
 assert.equal(world.where('mochi'),'town')
 const a=world.member('xi'),b=world.member('netter')
 world.focus('isle',a.id)
 assert.equal(m.id,'xi')
 const from=save()
 const row=from.world.isle.life.residents.find(o=>o.id===a.id)
 row.brain.keepsake={item:'一串贝壳风铃',place:'chimes'}
 const trip=start(from)
 assert.equal(trip.m.life.invite(a.id,b.id).ok,true)
 trip.run(60)
 assert.equal(trip.world.keepsakes.chimes[b.id],a.id)
 const next=start(trip.save(),trip.now())
 assert.equal(next.world.keepsakes.chimes[b.id],a.id)
 assert.equal(next.m.life.inspect(b.id).lastGift?.from,a.id)
 unique(next.world)
})
test('walk, wait, boat, re-open mid-ride and keep both crew and friendships when connecting',()=>{
 let sim=start()
 assert.equal(sim.world.book('isle',['mochi','toast'],false,noon),true)
 sim.run(4)
 assert.equal(sim.world.trip().stage,'walk')
 sim=start(sim.save(),sim.now())
 assert.equal(sim.world.trip().stage,'walk')
 for(let i=0;i<130 && sim.world.trip()?.stage!=='ride';i++)sim.run(2)
 assert.equal(sim.world.trip().stage,'ride')
 sim=start(sim.save(),sim.now())
 sim.run(Math.ceil((sim.world.trip().arrive-sim.now())/250)/4)
 assert.equal(sim.world.where('mochi'),'isle')
 assert.equal(sim.m.region.id,'isle')
 assert.equal(sim.world.where('toast'),'isle')
 assert.equal(sim.world.book('valley',['mochi','toast'],false,sim.now()),true)
 sim.world.skip('mochi',sim.now())
 sim.run(sailingTime+1)
 assert.equal(sim.m.region.id,'town')
 assert.equal(sim.world.trip().mode,'rail')
 sim.run(7)
 assert.equal(sim.m.region.id,'valley')
 assert.equal(sim.world.where('toast'),'valley')
 const back=start(sim.save(),sim.now())
 assert.equal(back.m.id,'mochi')
 assert.equal(back.m.region.id,'valley')
 unique(back.world)
})
test('ferry suspension, cancelled routes and autonomous homecoming',()=>{
 const sim=start()
 const {world,m}=sim
 sim.run(1,{...clear,kind:'storm'})
 assert.equal(world.book('isle',['mochi'],false,sim.now()),false)
 assert.equal(world.book('valley',['mochi'],false,sim.now()),true)
 assert.equal(world.cancel('mochi'),true)
 assert.equal(m.hero().journey,undefined)
 sim.run(1)
 assert.equal(world.book('isle',['artist'],false,sim.now()),true)
 world.skip('artist',sim.now());sim.run(sailingTime+.25)
 assert.equal(world.where('artist'),'isle')
 const night={hour:23,daylight:0,season:'winter',kind:'rain'}
 sim.run(175,night)
 for(let i=0;i<95&&world.member('artist').state!=='sleep';i++)sim.run(4,night)
 for(const s of Object.values(world.sites)){
  for(const a of s.life.actors.filter(p=>p.species==='human')){
   assert.equal(s.id,a.native)
   assert.equal(a.state,'sleep',a.id+' '+a.action+' '+[a.x,a.y])
   assert.ok(a.home && Math.hypot(a.x-a.home.x,a.y-a.home.y)<76)
  }
 }
 unique(world)
})
test('a visiting rider keeps the swing on reload and releases it for the journey home',()=>{
 let sim=start()
 sim.world.focus('town','lang')
 assert.ok(sim.world.book('isle',['lang'],false,sim.now()))
 sim.world.skip('lang',sim.now())
 sim.run(sailingTime+1)
 assert.equal(sim.world.where('lang'),'isle')
 assert.ok(sim.m.life.approach('lang','swing'))
 for(let i=0;i<120&&sim.m.hero().moving;i++)sim.run(1)
 sim.run(2)
 assert.equal(sim.m.hero().seat?.place,'swing')
 sim=start(sim.save(),sim.now())
 assert.deepEqual(sim.m.hero().seat,{place:'swing',slot:0})
 const night={...clear,hour:20,daylight:.03}
 sim.run(2,night)
 assert.ok(!sim.m.hero().seat)
 assert.equal(sim.world.trip('lang',sim.now())?.homeward,true)
 assert.equal(sim.world.trip('lang',sim.now()).to,'town')
 unique(sim.world)
})

test('night starts a real walk home even when the visitor is followed or was sent by hand',()=>{
 let sim=start()
 sim.world.focus('town','lang')
 const home=sim.m.hero().home
 assert.ok(sim.world.book('isle',['lang'],false,sim.now()))
 sim.world.skip('lang',sim.now());sim.run(sailingTime+1)
 assert.equal(sim.world.where('lang'),'isle')
 assert.deepEqual(sim.m.hero().home,home)
 const night={...clear,hour:20,daylight:.04}
 const save=sim.save(),old=save.world.isle.life.residents.find(o=>o.id==='lang')
 const lighthouse=sim.world.member('keeper').home
 // Simulate the previous release, both asleep at a foreign address and
 // already walking towards it. Neither position nor a stale goal is a home.
 Object.assign(old,{x:lighthouse.x,y:lighthouse.y,state:'sleep',action:'在灯塔借宿'})
 Object.assign(old.brain,{goal:null,wait:3600})
 sim=start(save,sim.now(),night)
 const lang=()=>sim.m.hero()
 assert.equal(lang().x,lighthouse.x)
 assert.equal(lang().y,lighthouse.y)
 assert.equal(lang().state,'walk')
 assert.equal(sim.world.trip('lang',sim.now()).homeward,true)
 assert.equal(sim.world.trip('lang',sim.now()).to,'town')
 assert.equal(sim.world.cancel('lang'),false)
 const stages=new Set()
 for(let i=0;i<640&&lang().state!=='sleep';i++){
  const {x,y}=lang(),before=sim.m.region.id
  const stage=lang().journey||'land'
  if(!stages.has(stage)){
   stages.add(stage)
   sim=start(sim.save(),sim.now(),night)
   assert.equal(sim.world.where('lang'),before)
   assert.deepEqual(lang().home,home)
  }
  sim.run(.5,night)
  assert.equal(lang().id,'lang')
  if(before===sim.m.region.id)assert.ok(Math.hypot(lang().x-x,lang().y-y)<32,'walked too far in half a second')
  if(sim.m.region.id==='isle'||lang().journey)assert.notEqual(lang().state,'sleep')
 }
 assert.ok(stages.has('walk')&&stages.has('ride')&&stages.has('land'))
 assert.equal(sim.world.where('lang'),'town')
 assert.equal(lang().action,'在家里睡觉')
 assert.ok(Math.hypot(lang().x-home.x,lang().y-home.y)<76)
 assert.equal(sim.save().world.visits.lang,undefined)
 unique(sim.world)
 Object.assign(old,{state:'walk',x:1700,y:1420,action:'去灯塔借宿'})
 old.brain.goal={x:lighthouse.x,y:lighthouse.y,home:true}
 const again=start(save,save.life.at,night)
 assert.equal(again.world.trip('lang',again.now()).origin.point,'shell-port')
 assert.equal(again.save().world.isle.life.residents.find(o=>o.id==='lang').brain.goal.departure,'shell-port')
 const day=start(save,save.life.at,clear)
 assert.equal(day.world.trip('lang',day.now()),null)
 assert.equal(day.m.hero().state,'idle')
})
test('returning neighbours wait through storms, share a crossing and change trains on foot',()=>{
 let sim=start()
 const ids=['herbal','master']
 sim.world.focus('valley',ids[0])
 assert.ok(sim.world.book('isle',ids,false,sim.now()))
 sim.world.skip(ids[0],sim.now());sim.run(7+sailingTime)
 assert.equal(sim.m.region.id,'isle')
 const night={...clear,hour:23,daylight:0},storm={...night,kind:'storm'}
 sim.run(9,storm)
 const trip=id=>sim.world.trip(id,sim.now())
 // Resume beyond the timeout for an ordinary outing. Neither person must
 // lose their place or go to sleep because the ferry has stopped.
 sim=start(sim.save(),sim.now()+640000,storm)
 for(const id of ids){
  assert.equal(trip(id).stage,'wait')
  assert.equal(trip(id).homeward,true)
  assert.equal(sim.world.member(id).state,'idle')
 }
 sim.world.skip(ids[0],sim.now());sim.run(2,storm)
 assert.equal(trip(ids[0]).stage,'wait')
 for(let i=0;i<2*(sailingTime+lib.exports.services.sea.dwell)+2&&!trip(ids[0]).aboard;i++)sim.run(1,night)
 const boat=trip(ids[0])
 assert.ok(boat.aboard)
 assert.deepEqual([...boat.ids].sort(),ids)
 sim=start(sim.save(),sim.now(),night)
 // Boarding can start on the far side of the queue. Use the saved
 // sailing clock, and check the last simulation step on both shores.
 assert.equal(boat.arrive-boat.castOff,sailingTime*1000)
 assert.equal(trip(ids[0]).arrive,boat.arrive)
 sim.run((Math.ceil((boat.arrive-sim.now())/250)-1)/4,night)
 assert.equal(sim.m.region.id,'isle')
 assert.deepEqual(trip(ids[1]).ids,boat.ids)
 sim.run(.25,night)
 assert.equal(sim.m.region.id,'town')
 assert.deepEqual(sim.m.region.landing.ids,boat.ids)
 assert.equal(trip(ids[0]).mode,'rail')
 assert.equal(trip(ids[0]).stage,'walk')
 assert.equal(trip(ids[0]).homeward,true)
 for(let i=0;i<180&&ids.some(id=>sim.world.member(id).state!=='sleep');i++){
  sim.run(3,night)
  for(const id of ids){
   const a=sim.world.member(id)
   if(a.state==='sleep'){
    assert.equal(sim.world.where(id),'valley')
    assert.ok(Math.hypot(a.x-a.home.x,a.y-a.home.y)<76)
   }
  }
 }
 assert.equal(sim.m.region.id,'valley')
 for(const id of ids)assert.equal(sim.world.member(id).state,'sleep')
 unique(sim.world)
})
test('a shared ticket keeps the early arrival at the stop when reloaded',()=>{
 let sim=start()
 const ids=['lang','fisher']
 assert.ok(sim.world.book('isle',ids,false,sim.now()))
 for(let i=0;i<65&&sim.world.member('lang').journey==='walk';i++)sim.run(1)
 const child=sim.world.member('lang')
 assert.equal(child.journey,'wait')
 assert.equal(sim.world.member('fisher').journey,'walk')
 const seat=[child.x,child.y]
 sim=start(sim.save(),sim.now())
 sim.run(2)
 const restored=sim.world.member('lang')
 assert.equal(restored.journey,'wait')
 assert.deepEqual([restored.x,restored.y],seat)
 assert.equal(sim.world.trip('lang',sim.now()).stage,'walk')
})
test('a return the player booked before a storm keeps its place and companion at bedtime',()=>{
 const sim=start(),ids=['lang','toast']
 assert.ok(sim.world.book('isle',ids,false,sim.now()))
 sim.world.skip('lang',sim.now());sim.run(sailingTime+1)
 assert.ok(sim.world.book('town',ids,false,sim.now()))
 sim.run(25,{...clear,hour:23,daylight:0,kind:'storm'})
 const t=sim.world.trip('lang',sim.now())
 assert.equal(t.stage,'wait')
 assert.equal(t.auto,false)
 assert.deepEqual(t.ids,ids)
 assert.equal(sim.world.member('lang').state,'idle')
 assert.equal(sim.world.where('lang'),'isle')
})
test('a spare farmer can return and a manually booked connection stays manual',()=>{
 const sim=start(),{world,m}=sim
 const direct=(id,to)=>{
  assert.equal(world.book(to,[id],false,sim.now()),true,id+' -> '+to)
  world.skip(id,sim.now())
  sim.run(6.25)
  assert.equal(world.where(id),to)
 }
 direct('farmer','valley')
 assert.match(world.restrictions('gardener','isle'),/菜园/)
 direct('farmer','town')
 assert.equal(world.restrictions('gardener','isle'),'')
 world.focus('valley','maple')
 assert.equal(world.book('isle',[m.id,'plum'],false,sim.now()),true)
 // Arrive on time at the first station and continue overland on foot.
 for(let i=0;i<140&&m.region.id==='valley';i++)sim.run(2)
 assert.equal(m.region.id,'town')
 assert.equal(world.trip().auto,false)
 assert.equal(world.trip().to,'isle')
 assert.equal(world.trip().stage,'walk')
 for(let i=0;i<170&&world.trip();i++)sim.run(2)
 assert.equal(m.region.id,'isle')
 assert.equal(sim.save().world.visits.maple.auto,false)
 assert.equal(sim.save().world.visits.plum.auto,false)
 unique(world)
})
test('a storm beginning in transit preserves the onward reservation and prevents a false embarkation',()=>{
 const sim=start(),{world,m}=sim
 world.focus('valley','frost')
 assert.equal(world.book('isle',[m.id],false,sim.now()),true)
 world.skip(m.id,sim.now())
 const storm={...clear,kind:'storm'}
 sim.run(6,storm)
 assert.equal(m.region.id,'town')
 assert.equal(world.trip().stage,'walk')
 assert.equal(world.trip().mode,'sea')
 world.skip(m.id,sim.now())
 assert.equal(world.trip().stage,'walk')
 for(let i=0;i<130&&world.trip()?.stage==='walk';i++)sim.run(2,storm)
 assert.equal(world.trip().stage,'wait')
 const resume=start(sim.save(),sim.now())
 assert.equal(resume.world.trip().stage,'wait')
 resume.world.skip(m.id,resume.now());resume.run(sailingTime+.25)
 assert.equal(resume.m.region.id,'isle')
 unique(resume.world)
})
test('a real return after a saved day visit never duplicates a resident',()=>{
 const sim=start(),{world}=sim
 assert.ok(world.book('valley',['tea'],true,sim.now()))
 world.skip('tea',sim.now());sim.run(7)
 const save=sim.save()
 save.world.visits.tea.since-=980000
 const back=start(save,sim.now())
 back.run(29)
 assert.equal(back.world.trip('tea')?.to,'town')
 back.world.skip('tea',back.now())
 back.run(7)
 assert.equal(back.world.where('tea'),'town')
 assert.equal(back.save().world.visits.tea,undefined)
 unique(back.world)
})
test('island visitors use the furniture, vacate a seat when interrupted and come down when it rains',()=>{
 const sim=start(),{world}=sim
 world.focus('isle','foam')
 const life=world.sites.isle.life
 function use(id,spot,pose){
  const animal=world.member(id)
  assert.ok(life.approach(id,spot),animal.name+' could not start '+spot)
  for(let j=0;j<112&&animal.moving;j++)sim.run(1)
  assert.equal(animal.activity,pose,animal.name+' '+animal.action)
 }
 use('foam','swing','swing-seat')
 sim.run(2)
 const age=life.activityAge(world.member('foam'))
 assert.ok(age>=2)
 world.focus('valley');sim.run(1)
 world.focus('isle','foam')
 assert.ok(life.activityAge(world.member('foam'))>age+.45)
 const next=start(sim.save(),sim.now())
 assert.equal(next.world.member('foam').activity,'swing-seat')
 // The sleeping site may be up to one background tick behind the save clock.
 const resumed=life.activityAge(world.member('foam'))+(sim.now()-life.serialize().at)/1000
 assert.ok(Math.abs(next.m.life.activityAge(next.m.hero())-resumed)<1e-6)
 next.run(1,{...clear,kind:'rain'})
 assert.notEqual(next.world.member('foam').activity,'swing-seat')
 life.act('call',2310,2345,'foam')
 assert.equal(world.member('foam').activity,undefined)
 use('pomelo','sun-bed','hammock-seat')
 use('chef','patio','terrace')
 assert.match(world.member('chef').action,/碗碟/)
})
test('red panda settles in its own tree, chews bamboo, then visits the foot bath',()=>{
 const sim=start(),{world}=sim
 const life=world.sites.valley.life
 world.focus('valley')
 const a=world.member('maple')
 for(const [spot,pose] of [['panda-nest','perch'],['bamboo-breakfast','chew'],['warm-stone','bath']]){
  assert.ok(life.approach(a.id,spot),'could not start '+spot)
  // The bank is a real stop. A queued visitor still has to walk to its assigned side.
  for(let j=0;j<220&&(a.moving||pose==='bath'&&a.activity==='bath-wait');j++){
   if(a.activity==='bath-wait')assert.ok(Math.hypot(a.x-696,a.y-1057)>65)
   sim.run(1)
  }
  assert.ok(life.ground().inside(a.x,a.y))
  assert.equal(a.activity,pose,a.action+' at '+[a.x,a.y])
  if(pose==='bath'){
   const {restPose,spring}=lib.exports
   assert.equal(a.y,spring.bank+spring.foot.approach)
   assert.equal(Math.abs(a.x-spring.x),spring.paw)
   const pos=t=>restPose(a,{},8-t,.033,null,t)
   assert.equal(pos(0).y,a.y)
   assert.equal(pos(2).bath,1)
   assert.ok(Math.abs(pos(2).x-spring.x)<spring.foot.half&&Math.abs(pos(2).y-spring.bank)<10)
   assert.equal(pos(8).y,a.y)
  }
 }
 unique(world)
})
test('an occupied foot bath restores the same side and remaining time when the bank moves',()=>{
 const sim=start(),{world}=sim,{spring}=lib.exports
 world.focus('valley','maple')
 const life=world.sites.valley.life,a=world.member('maple')
 Object.assign(a,{x:750,y:1150})
 assert.ok(life.approach(a.id,'warm-stone'))
 const pending=sim.save()
 sim.run(5)
 assert.equal(a.activity,'bath')
 const seated=sim.save()
 for(const snapshot of [pending,seated]){
  const saved=snapshot.world.valley.life
  const animal=saved.residents.find(r=>r.id===a.id)
  Object.assign(animal.brain.goal||animal,{x:spring.x+43,y:spring.bank})
  const next=start(snapshot,saved.at)
  const walker=next.world.member(a.id)
  if(snapshot===pending){
   assert.ok(walker.moving)
   next.run(5)
  }else assert.equal(next.m.life.remaining(walker),life.remaining(a))
  assert.equal(walker.activity,'bath')
  assert.equal(walker.x,spring.x+spring.paw)
  assert.equal(walker.y,spring.bank+spring.foot.approach)
  assert.ok(next.m.life.ground().inside(walker.x,walker.y))
  unique(next.world)
 }
})
test('the foot bath blocks through traffic and ordinary calls, leaving two dry changing spots',()=>{
 const {life,party,run}=bySpring(),nav=life.ground()
 const {x,bank:y,entry,foot}=lib.exports.spring
 for(const dx of [-58,0,58]){
  assert.equal(nav.inside(x+dx,y),false)
  assert.equal(nav.inside(x+dx,y+foot.front-2),false)
  assert.equal(nav.inside(x+dx,y+foot.approach),true)
 }
 const left={x:x-entry,y},right={x:x+entry,y}
 assert.equal(nav.clear(left,right),false)
 let last=left
 const path=nav.path(left,right)
 assert.ok(path?.length>1)
 for(const p of path){
  assert.ok(nav.inside(p.x,p.y)&&nav.clear(last,p))
  last=p
 }
 assert.ok(path.some(p=>p.y>y+foot.front))
 const walker=party[0]
 life.act('call',x+58,y,walker.id)
 assert.ok(walker.moving)
 for(let n=0;n<70&&walker.moving;n++){
  // The walk and the final idle position are both on land.
  run(.25)
  assert.ok(nav.inside(walker.x,walker.y))
 }
 assert.ok(!walker.moving&&walker.activity!=='bath')
})
function bySpring(){
 const sim=start(),{world}=sim
 world.focus('valley','herbal')
 const life=world.sites.valley.life
 const party=['herbal','master','lens','ranger'].map((id,i)=>{
  const a=world.member(id)
  ;[a.x,a.y]=[[560,1130],[805,1152],[940,1133],[428,1156]][i]
  assert.ok(life.ground().inside(a.x,a.y))
  return a
 })
 return {...sim,life,party,visit:a=>life.approach(a.id,'warm-stone')}
}
test('two independent hot spring lanes survive a save, with extra guests waiting on dry land',()=>{
 const first=bySpring()
 for(const a of first.party)assert.ok(first.visit(a))
 first.run(12)
 const pair=first.party.filter(a=>a.activity==='bath'),waiting=first.party.filter(a=>a.activity==='bath-wait')
 assert.equal(pair.length,2)
 assert.equal(waiting.length,2)
 const {world,run,m}=start(first.save(),first.now())
 const life=world.sites.valley.life
 assert.equal(m.region.id,'valley')
 for(const old of pair){
  const a=world.member(old.id)
  assert.equal(a.activity,'bath')
  assert.equal(Math.abs(a.x-696),99)
  assert.equal(a.y,1057)
  assert.ok(Math.abs(first.life.activityAge(old)-life.activityAge(a))<.001)
  assert.match(life.act('call',890,1302,a.id),/上岸/)
  assert.equal(a.activity,'bath')
 }
 assert.equal(world.book('town',[pair[0].id]),false)
 assert.ok(life.journal.some(j=>j.text.includes('一起泡了温泉')&&pair.every(a=>j.ids.includes(a.id))))
 const seen=new Set()
 for(let i=0;i<260;i++){
  run(.25)
  const inside=life.actors.filter(a=>a.activity==='bath')
  assert.ok(inside.length<=2)
  assert.equal(new Set(inside.map(a=>Math.sign(a.x-696))).size,inside.length)
  for(const a of inside)seen.add(a.id)
  if(seen.size===4)break
 }
 for(const a of first.party)assert.ok(seen.has(a.id),'no turn for '+a.name)
 unique(world)
})
test('a visitor at the near waiting spot does not divert the next guest across the spring',()=>{
 const sim=bySpring(),[herbal,master,visitor,ranger]=sim.party
 assert(sim.visit(herbal)&&sim.visit(master))
 sim.run(10)
 assert(herbal.activity==='bath'&&master.activity==='bath')
 for(const [a,x,y] of [[visitor,873,1125],[ranger,925,1147]]){
  assert(sim.life.ground().inside(x,y))
  sim.life.act('snack',a.x,a.y,a.id)
  Object.assign(a,{x,y})
 }
 assert(sim.visit(ranger))
 sim.run(7)
 assert.equal(ranger.activity,'bath-wait')
 assert(ranger.x>696)
 assert.equal(sim.life.actors.filter(a=>a.activity==='bath').length,2)
})

test('spring entry and exit meet at the same step and a storm clears the pool',()=>{
 const {life,party:[a,b],visit,run}=bySpring()
 assert.ok(visit(a))
 run(6)
 const pose=()=>lib.exports.bathPose(a,life.activityAge(a),life.remaining(a))
 const before=pose()
 assert.ok(before.soak.changed&&before.soak.walk>0&&before.soak.walk<1)
 assert.ok(visit(a))
 assert.equal(before.y,pose().y)
 assert.equal(before.soak.depth,pose().soak.depth)
 run(5)
 assert.notEqual(a.activity,'bath')
 assert.ok(visit(a))
 assert.ok(visit(b))
 run(20)
 assert.equal(a.activity,'bath')
 assert.equal(b.activity,'bath')
 const settled=pose()
 assert.ok(settled.y<975&&settled.soak.settle===1)
 run(1,{...clear,kind:'rain'})
 assert.equal(a.activity,'bath')
 const storm={...clear,kind:'storm'}
 run(.5,storm)
 assert.ok(life.remaining(a)<6)
 run(8,storm)
 assert.ok(!life.actors.some(o=>o.activity==='bath'))
 assert.equal(visit(b),false)
})
test('each station sees one through train, braking and starting in the same direction',()=>{
 const {stationRun,trainFrames,services,landscape,halfRun}=lib.exports
 const {dwell,ride,offset}=services.rail
 for(const id of ['town','valley']){
  const town=id==='town',box=landscape[id]
  const sample=t=>stationRun(serviceAt('rail',(t-offset+(town?0:dwell+ride))*1000,id))
  const anchor=trainFrames(0,town)
  assert.equal(sample(-ride*.5-.01),null)
  assert.equal(sample(dwell+ride*.5+.01),null)
  let prev
  for(let i=-ride*15;i<=(dwell+ride*.5)*30;i++){
   const t=i/30,run=sample(t)
   const cars=trainFrames(run.distance,town)
   assert.ok(run.speed>=0&&run.speed<=1)
   assert.ok(cars[0].s>cars[1].s&&cars[1].s>cars[2].s)
   for(const car of cars){
    assert.ok(car.point(100).x>car.point(-100).x)
    if(t>=0&&t<=dwell){
     assert.equal(run.speed,0)
     assert.equal(car.s,anchor[car.j].s)
    }
    // No car, including its roof and overhang, may pop into the
    // largest supported viewport as the other region takes over.
    if(Math.abs(run.distance)>=halfRun-1){
     for(const x of [-120,120])for(const z of [-48,48]){
      const p=car.point(x,0,z),top=car.point(x,180,z)
      assert.ok(p.x<box.left||p.y<box.top||top.y>box.bottom)
     }
    }
   }
   if(prev){
    const ds=run.distance-prev.distance
    assert.ok(ds>=0&&ds<=4*halfRun/ride/30+.0001)
    if(t===0||i===30*dwell+1)assert.ok(ds<.001)
   }
   prev=run
  }
 }
})
test('the paper train rolls through the same stops without a flip or wheel reset',()=>{
 const {railSpot,mapCars,services}=lib.exports
 const {dwell,ride}=services.rail
 const dot=(a,b)=>a.tx*b.tx+a.tz*b.tz
 let prev
 for(let i=0;i<=(dwell+ride)*120;i++){
  const pulse=serviceAt('rail',i*1000/60,'town')
  const spot=railSpot(pulse),cars=mapCars(spot.s)
  if(pulse.here||pulse.away)assert.equal(spot.speed,0)
  for(const [j,car] of cars.entries()){
   if(j)assert.ok(dot(car.pose,cars[j-1].pose)>.69,'too sharp for the couplings')
   if(!prev)continue
   const a=prev[j].pose,b=car.pose
   const dx=b.x-a.x,dz=b.z-a.z
   assert.ok(dot(a,b)>.998,'sudden turn')
   assert.ok(dx*a.tx+dz*a.tz>=-1e-7,'backing up')
   assert.ok(Math.hypot(dx,dz)<12,'position jumped')
   for(const radius of [16,17,26]){
    const spin=car.phase(radius)-prev[j].phase(radius)
    const angle=Math.atan2(Math.sin(spin),Math.cos(spin))
    assert.ok(angle>=-1e-7&&angle<.7,'wheel reversing or resetting')
   }
  }
  prev=cars
 }
})
test('early boarders and late ticks follow one timetable on both sides of a saved train ride',()=>{
 const {dwell,ride,offset}=lib.exports.services.rail
 const half=(dwell+ride)*1000,base=Math.floor(noon/(2*half))*2*half+(dwell-offset)*1000
 for(const [from,to,id,delta] of [['town','valley','mochi',-1000],['valley','town','maple',750]]){
  const departure=base+(from==='town'?0:half)
  const sim=start(null,departure+delta),{world,m}=sim,station=terminals[from].rail
  world.focus(from,id)
  assert.ok(world.book(to,[id],false,sim.now()))
  Object.assign(world.member(id),{x:station.x,y:station.y})
  assert.ok(m.life.travel(id,station,'wait',true))
  world.tick(sim.now(),true)
  const trip=world.trip(id,sim.now())
  assert.equal(trip.stage,'ride')
  assert.equal(trip.boarding,delta<0)
  assert.equal(trip.arrive,departure+ride*1000)
  assert.equal(trip.progress,Math.max(0,delta/(ride*1000)))
  const resume=start(sim.save(),departure+ride*500)
  assert.equal(resume.world.trip(id,resume.now()).progress,.5)
  assert.equal(resume.world.service('rail',resume.now(),from).travel,.5)
  resume.run(ride/2)
  assert.equal(resume.world.where(id),to)
  assert.ok(resume.world.service('rail',resume.now(),to).here)
 }
})
test('rail spacing, ties and wheel contacts agree in the ground plane on both lines',()=>{
 const {trackFrame,projectRail,groundPoint,distanceAt,halfGauge,trainFrames,halfRun}=lib.exports
 for(const town of [true,false]){
  const undo=p=>groundPoint(p.x,p.y,town)
  for(let s=-160;s<3950;s+=7.4){
   const f=trackFrame(s,town),p=projectRail(f)
   assert.ok(Math.abs(distanceAt(p.x,town)-s)<1e-7)
   for(const d of [1,214,224]){
    const b=trackFrame(s+d,town)
    const chord=Math.hypot(b.x-f.x,b.z-f.z)
    const slack=d===1?.00036:.008
    assert.ok(Math.abs(chord/d-1)<slack,[s,d,chord])
   }
   const a=undo(projectRail(f,0,-halfGauge)),b=undo(projectRail(f,0,halfGauge))
   assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-2*halfGauge)<1e-7)
   assert.ok(Math.abs((b.x-a.x)*f.tx+(b.z-a.z)*f.tz)<1e-7)
   const roof=projectRail(f,0,0,137)
   assert.ok(roof.x===p.x&&roof.y<p.y)
  }
  for(let i=0;i<=200;i++){
   const cars=trainFrames((i/100-1)*halfRun,town)
   assert.ok(Math.abs(cars[0].s-cars[1].s-224)<1e-7)
   assert.ok(Math.abs(cars[1].s-cars[2].s-214)<1e-7)
   for(const {axles,point,j} of cars){
    for(const axle of axles){
     const a=undo(projectRail(axle,0,halfGauge))
     assert.ok(Math.abs(Math.hypot(a.x-axle.x,a.z-axle.z)-halfGauge)<1e-7)
    }
    for(const [offset,axle] of [[j?-62:-64,axles[0]],[j?62:77,axles.at(-1)]]){
     const b=undo(point(offset))
     assert.ok(Math.hypot(b.x-axle.x,b.z-axle.z)<.34)
    }
   }
  }
 }
})
test('refusing a party leaves the first passenger’s current destination intact',()=>{
 const sim=start(),{world}=sim,life=world.sites.town.life
 const farmer=world.member('farmer')
 life.act('call',3915,710,farmer.id)
 assert.ok(farmer.target)
 const point={...farmer.target}
 assert.match(world.restrictions('gardener','valley','farmer'),/菜园/)
 assert.equal(world.book('valley',['farmer','gardener'],false,sim.now()),false)
 assert.deepEqual(farmer.target,point)
 assert.ok(!world.trip('farmer'))
 assert.equal(world.book('isle',['farmer','maple'],false,sim.now()),false)
 assert.deepEqual(farmer.target,point)
})
test('a harvest entrusted to the gardener stays with her through travel, return and reload',()=>{
 let sim=start()
 const town=()=>sim.world.sites.town.life
 const plot=sim.m.farm.beds.find(b=>sim.m.farm.ready(b))
 assert.ok(plot)
 const stock=plot.stock
 function send(to){
  assert.ok(sim.world.book(to,['farmer'],false,sim.now()))
  sim.world.skip('farmer',sim.now())
  sim.world.skip('farmer',sim.now());sim.run(1)
  assert.equal(sim.world.where('farmer'),to)
 }
 send('isle')
 assert.equal(lib.exports.workerName(town().fieldWorker()),'花农阿婆')
 assert.ok(town().requestHarvest(plot))
 assert.equal(town().harvester(plot).id,'gardener')
 assert.ok(!sim.world.book('valley',['gardener'],false,sim.now()))
 send('town')
 assert.equal(town().harvester(plot).id,'gardener')
 sim.world.focus('valley')
 sim=start(sim.save(),sim.now())
 const bed=sim.m.farm.find(plot.id)
 assert.equal(town().fieldStatus(bed).worker.id,'gardener')
 assert.equal(bed.stock,stock)
 for(let i=0;i<165&&town().harvestPending(bed);i++)sim.run(1)
 assert.ok(bed.stock>stock)
 assert.equal(sim.m.region.id,'valley')
 assert.equal(town().fieldWorker().id,'farmer')
 assert.equal(lib.exports.workerName(town().fieldWorker()),'阿葵')
})

function waitAtPier(sim,from,ids,to=from==='town'?'isle':'town'){
 const {world,m}=sim
 world.focus(from,ids[0])
 assert.ok(world.book(to,ids,false,sim.now()))
 for(const [j,id] of ids.entries()){
  const pier=terminals[from].sea
  Object.assign(world.member(id),{x:pier.x+(ids.length===1?0:j?44:-44),y:pier.y})
  assert.ok(m.life.travel(id,pier,'wait',true))
 }
 world.tick(sim.now(),true)
}
test('a ferry ramps up and slows symmetrically with a wake matched to its speed',()=>{
 const {passageFraction:at,passageSpeed:speed,seaSpan}=lib.exports
 const rate=u=>(at(u+.00001)-at(u-.00001))*seaSpan/(.00002*sailingTime)
 assert.equal(at(-.01),0)
 assert.equal(at(1.01),1)
 assert.equal(speed(0),0)
 assert.equal(speed(1),0)
 const cruise=rate(.5)
 assert(cruise>145&&cruise<175)
 for(let i=0;i<=1000;i++){
  const u=i/1000
  assert(Math.abs(at(u)+at(1-u)-1)<1e-9)
  assert(Math.abs(rate(u)-speed(u)*cruise)<.0001)
  if(i>0)assert(at(u)>at(u-.001))
  if(i<500)assert(speed(u)<=speed(u+.001))
 }
})

test('skipping the walk still sails a full crossing from either port',()=>{
 for(const [from,to,who] of [['town','isle','ginger'],['isle','town','keeper']]){
  const sim=start(),{world}=sim
  world.focus(from,who)
  assert(world.book(to,[who],false,sim.now()))
  world.skip(who,sim.now())
  const trip=world.trip(who,sim.now())
  assert.equal(trip.stage,'ride')
  assert.equal(trip.arrive-trip.castOff,sailingTime*1000)
  assert.equal(trip.seconds,sailingTime)
  const mid=trip.castOff+500*sailingTime
  assert(Math.abs(world.service('sea',mid,from).travel-.5)<1e-9)
  world.tick(trip.arrive,true)
  assert.equal(world.where(who),to)
  unique(world)
 }
})

test('the ferry countdown ends on arrival, includes the empty crossing and never counts through dwell',()=>{
 const {services,ferryPose,seaSpan}=lib.exports
 const duration=services.sea.dwell+services.sea.ride
 const town=Math.floor(noon/(2000*duration))*2000*duration
 for(const [from,ids] of [['town',['ginger','toast']],['isle',['keeper','xi']]]){
  const next=from==='town'?'isle':'town'
  const eta=town+(from==='town'?0:1000*duration)
  for(const delta of [0,10,1000,services.sea.dwell*1000-1])assert.equal(serviceAt('sea',eta+delta,from).eta,0)
  const sim=start(null,eta-5500),{world}=sim
  waitAtPier(sim,from,ids)
  for(let j=0;j<22;j++){
   const now=sim.now(),trip=world.trip(ids[0],now)
   assert.equal(trip.stage,'wait')
   assert.equal(trip.seconds,Math.ceil((eta-now)/1000))
   assert.ok(!world.service('sea',now,from).here)
   sim.run(.25)
  }
  const trip=world.trip(ids[0],sim.now())
  assert.equal(trip.stage,'ride')
  assert.equal(trip.departed,eta)
  assert.ok(trip.boarding)
  assert.equal(trip.arrive-trip.castOff,services.sea.ride*1000)
  for(let t=eta;t<trip.arrive;t+=97){
   const positions=[from,next].map(k=>ferryPose(world.sites[k],world.service('sea',t,k),t))
   assert.ok(Math.abs(positions[0].along-positions[1].along)<.00001)
   assert.ok(Math.abs(positions[0].x-positions[0].port.x)+Math.abs(positions[1].x-positions[1].port.x)>seaSpan-.1)
   assert.deepEqual(positions[0].passengers.map(p=>p.a.id),ids)
   assert.equal(world.trip(ids[0],t).seconds,Math.ceil((trip.arrive-t)/1000))
  }
  world.tick(trip.arrive,true)
  const pier=terminals[next].sea
  const v=ferryPose(world.sites[next],world.service('sea',trip.arrive,next),trip.arrive)
  assert.ok(v.tied&&v.landing)
  assert.equal(v.x,pier.x)
  assert.equal(v.y,pier.berthY)
  assert.equal(world.trip(),null)
  for(const key of ids){
   const a=world.member(key)
   assert.ok(Math.abs(a.x-v.x)<75&&a.y>v.y&&a.y-v.y<140)
   assert.equal(world.where(key),next)
  }
  const {duration:walk}=world.sites[next].landing
  const arrival=trip.arrive+Math.floor(walk/2)
  const resumed=start(sim.save(),arrival)
  assert.equal(resumed.world.sites[next].landing.duration,walk)
  const dock=resumed.world.service('sea',arrival,next)
  assert.ok(dock.here)
  const ramp=ferryPose(resumed.world.sites[next],dock,arrival)
  assert.ok(ramp.landing&&ramp.plank>0)
  assert.deepEqual(ramp.passengers.map(p=>p.a.id),ids)
  assert.ok(ramp.passengers.every(p=>p.seated>0&&p.seated<1))
  resumed.world.tick(trip.arrive+walk-1,true)
  assert.ok(resumed.world.sites[next].landing)
  resumed.world.tick(trip.arrive+walk,true)
  assert.ok(!resumed.world.sites[next].landing)
  unique(resumed.world)
 }
})
test('a solo rider boards a moored ferry immediately and keeps the same seat across a reload',()=>{
 const {services,boardingMs,ferryPose}=lib.exports
 const half=1000*(services.sea.ride+services.sea.dwell)
 const now=Math.floor(noon/(2*half))*2*half+half+7500
 const pose=(world,t)=>ferryPose(world.sites.isle,world.service('sea',t,'isle'),t)
 let sim=start(null,now)
 assert.ok(sim.world.service('sea',now,'isle').here)
 waitAtPier(sim,'isle',['button'])
 const ride=sim.world.trip('button',now)
 assert.ok(ride.aboard&&ride.boarding)
 assert.equal(ride.departed,now)
 assert.equal(ride.castOff,now+boardingMs)
 sim.run(1)
 const mid=pose(sim.world,sim.now())
 assert.equal(mid.passengers.length,1)
 assert.equal(mid.passengers[0].seat,-9)
 assert.ok(mid.passengers[0].seated>0&&mid.passengers[0].seated<1)
 sim=start(sim.save(),sim.now())
 const again=pose(sim.world,sim.now())
 assert.equal(again.passengers[0].a.id,'button')
 assert.equal(mid.passengers[0].seated,again.passengers[0].seated)
 assert.equal(again.x,terminals.isle.sea.x)
 assert.equal(again.y,terminals.isle.sea.berthY)
 assert.equal(sim.world.trip('button',sim.now()).arrive,ride.arrive)
 sim.world.tick(ride.castOff-1,true)
 assert.ok(sim.world.trip('button',ride.castOff-1).boarding)
 sim.world.tick(ride.castOff,true)
 assert.ok(!sim.world.trip('button',ride.castOff).boarding)
 assert.equal(pose(sim.world,ride.castOff).passengers[0].seated,1)
 sim.world.tick(ride.arrive,true)
 const rider=sim.world.member('button')
 assert.equal(sim.world.where('button'),'town')
 assert.equal(rider.x,terminals.town.sea.x)
 assert.equal(rider.y,terminals.town.sea.y)
 unique(sim.world)
})
test('a return party waits for both arriving passengers to leave the gangway',()=>{
 const {services,disembarkMs,ferryPose,gangwayPose}=lib.exports
 const period=2000*(services.sea.ride+services.sea.dwell)
 const sim=start(null,Math.floor(noon/period)*period),{world}=sim
 waitAtPier(sim,'town',['baker','ginger'])
 const {arrive}=world.trip('ginger',sim.now())
 waitAtPier(sim,'isle',['xi','keeper'])
 const view=t=>ferryPose(world.sites.isle,world.service('sea',t,'isle'),t)
 assert.equal(world.trip('xi',sim.now()).stage,'wait')
 assert.equal(world.trip('xi',sim.now()).seconds,Math.ceil((arrive-sim.now())/1000))
 const port=terminals.isle.sea
 const waiting=['xi','keeper'].map(world.member)
 const startX=waiting.map(a=>a.x)
 world.tick(arrive-7300,true)
 world.tick(arrive-6950,true)
 assert.ok(waiting.every((a,i)=>Math.abs(a.x-startX[i])>0&&Math.abs(a.x-startX[i])<20),'walk aside without teleporting')
 world.tick(arrive,true)
 assert.ok(waiting.every((a,i)=>Math.abs(a.x-port.x-port.queue[i])<.01))
 const shore=world.sites.isle
 const {duration}=shore.landing
 const both=['baker','ginger'].map(world.member)
 const spots=both.map(a=>[a.x,a.y])
 assert.ok(duration>disembarkMs&&duration<services.sea.dwell*1000)
 for(const t of [arrive,arrive+disembarkMs-1,arrive+duration-1]){
  world.tick(t,true)
  const v=view(t)
  assert.ok(v.landing&&v.tied)
  assert.deepEqual(v.passengers.map(p=>p.a.id),['baker','ginger'])
  assert.equal(world.trip('keeper',t).stage,'wait')
  assert.equal(world.trip('keeper',t).seconds,0)
  assert.deepEqual(both.map(a=>[a.x,a.y]),spots,'a greeting moved the landing marks')
  for(const a of both){
   assert.equal(a.state,'idle')
   assert.match(shore.life.act('pet',0,0,a.id),/正在下船/)
  }
 }
 const turn=arrive+duration
 for(let t=arrive;t<turn;t+=32){
  const boat=view(t)
  for(const p of boat.passengers){
   const r=gangwayPose(boat,p)
   assert.ok(waiting.every(a=>Math.hypot(a.x-r.x,1.44*(a.y-r.y))>=68),'walked through a waiting resident')
  }
 }
 assert.equal(view(turn-1).plank,1)
 world.tick(turn,true)
 assert.deepEqual(view(turn).passengers.map(p=>p.a.id),['xi','keeper'])
 assert.ok(world.trip('keeper',turn).boarding)
 assert.ok(!view(turn).landing)
 assert.equal(view(turn).plank,1,'do not lift the ramp between the two parties')
 for(const a of both)assert.equal(shore.life.actionBlocked(a),'')
 unique(world)
})
test('a party transferring to the train walks off the ferry before leaving the pier',()=>{
 const {services,disembarkMs}=lib.exports
 const half=1000*(services.sea.ride+services.sea.dwell)
 const sim=start(null,Math.floor(noon/(2*half))*2*half+half),{world}=sim
 waitAtPier(sim,'isle',['keeper','xi'],'valley')
 const {arrive}=world.trip('xi',sim.now())
 world.tick(arrive,true)
 const xy=()=>['keeper','xi'].map(id=>{const {x,y}=world.member(id);return [x,y]})
 const spots=xy()
 assert.equal(world.trip('keeper',arrive).mode,'rail')
 assert.equal(world.trip('xi',arrive).stage,'walk')
 for(let t=arrive+100;t<arrive+disembarkMs;t+=100){
  world.tick(t,true)
  assert.deepEqual(xy(),spots)
 }
 for(let i=0;i<=20;i++)world.tick(arrive+disembarkMs+i*100,true)
 assert.notDeepEqual(xy(),spots)
 unique(world)
})
test('a full jetty holds the boat, both passengers and their onward timetable at the real berth',()=>{
 const {services,ferryPose}=lib.exports
 const period=2000*(services.sea.ride+services.sea.dwell)
 const sim=start(null,Math.floor(noon/period)*period),{world}=sim
 waitAtPier(sim,'town',['baker','ginger'])
 const {arrive}=world.trip('ginger',sim.now()),port=world.sites.isle
 const spaces=port.life.landings
 port.life.landings=()=>null
 const clears=arrive+1000*(services.sea.dwell+3)
 for(const t of [arrive,clears-100]){
  world.tick(t,true)
  const live=world.service('sea',t,'isle')
  const v=ferryPose(port,live,t)
  assert.ok(live.here&&v.tied&&!v.landing)
  assert.equal(live.eta,0)
  assert.equal(v.x,terminals.isle.sea.x)
  assert.equal(v.y,terminals.isle.sea.berthY)
  assert.deepEqual(v.passengers.map(p=>p.seated),[1,1])
  assert.ok(world.trip('ginger',t).waitingToLand)
 }
 port.life.landings=spaces
 world.tick(clears,true)
 assert.equal(world.where('baker'),'isle')
 assert.equal(world.where('ginger'),'isle')
 assert.equal(port.landing.start,clears)
 assert.ok(world.service('sea',clears,'isle').here)
 assert.equal(world.service('sea',clears,'town').eta,services.sea.dwell+services.sea.ride)
 unique(world)
})
test('instant travel resets the actual berth and a storm holds only after docking',()=>{
 const sim=start(),{world}=sim
 assert.ok(world.book('isle',['ginger'],false,sim.now()))
 world.skip('ginger',sim.now())
 sim.run(2)
 const rain={...clear,kind:'storm'}
 sim.run(.5,rain)
 const t=world.trip('ginger',sim.now())
 assert.equal(t.stage,'ride')
 assert.ok(world.service('sea',sim.now(),'town').travel>0)
 sim.run(sailingTime+12,rain)
 assert.equal(world.where('ginger'),'isle')
 assert.ok(world.service('sea',sim.now(),'isle').here)
 sim.run(1)
 assert.ok(world.service('sea',sim.now(),'isle').here)
 world.focus('isle','ginger')
 assert.ok(world.book('town',['ginger'],false,sim.now()))
 world.skip('ginger',sim.now());sim.run(2)
 world.skip('ginger',sim.now());sim.run(.25)
 assert.equal(world.where('ginger'),'town')
 assert.equal(world.service('sea',sim.now(),'town').eta,0)
 assert.equal(world.service('sea',sim.now(),'isle').travel,1)
 unique(world)
})
