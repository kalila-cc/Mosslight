// node --test tests/unit/farm.test.cjs  (all saves live in memory)
const test=require('node:test')
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {buildSync}=require('esbuild')
const root=path.resolve(__dirname,'../..')
const code=buildSync({stdin:{contents:"export * from './src/simulation/farm.js'; export * from './src/simulation/data.js'",resolveDir:root},
 bundle:true,write:false,format:'cjs',platform:'node'}).outputFiles[0].text
const mod={}
new Function('module',code)(mod)
const {createFarm,localDay,blocks,places,people}=mod.exports
const scope={}
new Function('window',fs.readFileSync(path.join(root,'src/simulation/life.js'),'utf8'))(scope)
const sun={kind:'clear',hour:12,daylight:1}
// Local constructor handles year boundaries and variable-length days.
const day=(n=0,h=12)=>new Date(2026,11,31+n,h).getTime()
const clone=x=>JSON.parse(JSON.stringify(x))
const reload=(f,now)=>createFarm(clone(f.serialize()),now)
const fresh=()=>{
 const f=createFarm(null,day())
 for(const b of f.beds)b.sown=localDay(day())
 return f
}
test('local midnight advances growth once, preview hours and clock rollback never do',()=>{
 const midnight=day(1,0),f=createFarm(null,midnight-1),b=f.find('corn')
 assert.equal(f.age(b),5)
 for(const hour of [0,23,1,12])f.tick(midnight-1,{...sun,hour})
 assert.equal(f.age(b),5)
 assert.equal(localDay(midnight),localDay(midnight-1)+1)
 assert.ok(f.tick(midnight,sun).ripe.includes(b.name))
 assert.ok(f.ready(b))
 for(const ms of [midnight,day(-1),day(1)])assert.deepEqual(f.tick(ms,sun),{picked:[],ripe:[]})
 assert.equal(f.age(b),6)
})
test('six days to ripen and eight days to auto-harvest and replant',()=>{
 const f=fresh(),b=f.find('corn')
 for(let d=0;d<=8;d++){
  const {picked,ripe}=f.tick(day(d),sun)
  assert.equal(f.age(b),d%8)
  assert.equal(f.stage(b),Math.min(6,d%8))
  assert.equal(ripe.length,d===6?f.beds.length:0)
  assert.equal(picked.length,d===8?f.beds.length:0)
  assert.equal(b.stock,d===8?3:0)
 }
})
test('same day watering, rain, storms, reload and manual harvest',()=>{
 let f=fresh(),b=f.find('corn')
 assert.equal(f.harvest(b),0)
 assert.ok(f.water(b))
 assert.equal(f.water(b),false)
 f=reload(f,day()); b=f.find('corn')
 assert.equal(f.water(b),false)
 for(let d=0;d<6;d++){
  for(const kind of ['rain','storm','clear'])f.tick(day(d),{kind})
  assert.equal(b.drinks,d+1)
  assert.ok(f.moist(b))
  assert.equal(f.yieldFor(b),3+Math.min(3,d+1))
 }
 f.tick(day(6),{kind:'rain'})
 assert.ok(!f.moist(b))
 assert.equal(f.water(b),false)
 assert.equal(f.harvest(b),6)
 assert.equal(f.harvest(b),0)
 assert.equal(b.drinks,0)
 assert.equal(f.age(b),0)
 assert.equal(f.stock(),6)
 f.tick(day(8),sun)
 assert.equal(b.stock,6)
 assert.equal(f.age(b),2)
})
test('offline catch-up matches daily ticks, water bonus only once and no duplicate on reopen',()=>{
 const live=createFarm(null,day())
 live.water(live.find('corn'))
 const end=day(25)
 let offline=reload(live,end)
 for(let d=1;d<=25;d++)live.tick(day(d),sun)
 offline.tick(end,sun)
 assert.equal(offline.find('corn').stock,10)
 assert.deepEqual(offline.serialize(),live.serialize())
 for(let i=0;i<4;i++){
  offline=reload(offline,end)
  assert.deepEqual(offline.tick(end,sun),{picked:[],ripe:[]})
  assert.deepEqual(offline.serialize(),live.serialize())
 }
 offline.tick(day(10000),sun)
 assert.ok(offline.beds.every(b=>b.stock===24 && offline.age(b)<8))
})
function walk(){
 const farm=createFarm(null,day())
 assert.equal(farm.serve(),undefined)
 farm.harvest(farm.find('tomato'))
 const stall=places.find(p=>p.kind==='market')
 const cat=people.find(p=>p.id==='mochi')
 const opts={people:[{...cat,x:3100,y:1260}],places,blocks,farm,now:day()}
 const town=scope.TownLife.create(opts)
 assert.ok(town.approach(cat.id,stall.id))
 assert.equal(farm.stock(),3)
 return {town,farm,stall,cat,opts}
}
test('real map walk to market serves exactly once on arrival and records the tasting',()=>{
 const {town,farm,stall,cat,opts}=walk()
 let now=day()
 for(let i=0;i<500&&farm.stock()===3;i++)town.tick(.1,now+=100,sun)
 const a=town.actors[0]
 assert.ok(Math.hypot(a.x-stall.x,a.y-stall.y)<130)
 assert.equal(farm.stock(),2)
 assert.equal(a.state,'eat')
 assert.match(a.action,/番茄/)
 assert.match(town.inspect(cat.id).memory,/番茄/)
 assert.ok(town.journal.some(j=>j.text.includes('番茄')))
 for(let i=0;i<30;i++)town.tick(.1,now+=100,sun)
 const resumed=scope.TownLife.create({...opts,now,saved:town.serialize()})
 resumed.tick(.1,now+100,sun)
 assert.equal(farm.stock(),2)
})
test('offline walks and cancelled visits do not consume produce',()=>{
 const {town,farm,cat,opts}=walk()
 const resumed=scope.TownLife.create({...opts,now:day(2),saved:town.serialize()})
 resumed.tick(0,day(2),sun)
 assert.equal(farm.stock(),3)
 town.act('pet',0,0,cat.id)
 for(let i=1;i<=30;i++)town.tick(.1,day()+i*100,sun)
 assert.equal(farm.stock(),3)
})
test('local days count once through both daylight-saving transitions',()=>{
 const old=process.env.TZ
 try{
  process.env.TZ='America/New_York'
  for(const [month,date,hours] of [[2,7,23],[9,31,25]]){
   const a=new Date(2026,month,date,12).getTime(),b=new Date(2026,month,date+1,12).getTime()
   assert.equal(b-a,hours*3600000)
   const f=createFarm(null,a)
   f.tick(b,sun)
   assert.equal(f.age(f.find('corn')),6)
  }
 }finally{
  if(old===undefined)delete process.env.TZ
  else process.env.TZ=old
 }
})

function harvestTown(ids=['farmer']){
 let now=day(),farm=createFarm(null,now),life
 const events=[],cast=ids.map(id=>people.find(p=>p.id===id))
 function load(saved){
  life=scope.TownLife.create({people:cast,blocks,places,farm,saved,now,onHarvest(b,amount,extra,a){
   assert(!life.harvestPending(b))
   assert(!farm.ready(b))
   assert(!a.moving && !a.harvest)
   assert(Math.abs(a.x-b.x)<=118 && a.y>=b.y+17 && a.y<=b.y+40)
   events.push({plot:b.id,amount,extra,id:a.id})
  }})
 }
 load()
 function step(sky=sun){
  const prev=life.actors.map(a=>({x:a.x,y:a.y}))
  life.tick(.1,now+=100,sky)
  for(const [i,a] of life.actors.entries()){
   assert(Math.hypot(a.x-prev[i].x,a.y-prev[i].y)<6,'teleport')
   for(const w of blocks){
    const rx=(w.rx??5)-1e-5,ry=(w.ry??5)-1e-5
    if(a.x>w.x-rx&&a.x<w.x+w.w+rx&&a.y>w.y-ry&&a.y<w.y+w.h+ry)
     assert.fail('entered '+w.type)
   }
  }
 }
 function until(done,sky=sun){
  for(let i=0;i<3000&&!done();i++)step(sky)
  assert(done(),life.actors[0].action)
 }
 function restart(){
  const saved=clone(life.serialize())
  farm=reload(farm,now)
  load(saved)
 }
 return {get farm(){return farm},get life(){return life},get a(){return life.actors[0]},step,until,restart,events}
}

test('harvest orders require arrival and a complete picking animation, survive saves and settle once',()=>{
 const t=harvestTown(),b=t.farm.find('tomato')
 b.stock=23
 assert.equal(t.life.harvestStatus(b),null)
 assert(!t.life.requestHarvest(t.farm.find('radish')))
 assert(t.life.requestHarvest(b))
 assert(!t.life.requestHarvest(b))
 assert.equal(t.life.harvester(b),t.a)
 assert.deepEqual(t.life.harvestStatus(b),{worker:t.a,position:1,phase:'waiting'})
 t.step()
 assert(t.a.moving && !t.a.harvest)
 assert.equal(t.life.harvestStatus(b).phase,'walking')
 t.restart()
 t.until(()=>t.a.harvest)
 assert.equal(t.a.bubble,'该收菜了')
 t.until(()=>t.a.harvest?.progress>.4)
 const {time,dir}=t.a.harvest
 assert.equal(dir,t.a.dir)
 assert.equal(t.farm.stock(),23)
 assert(!t.a.moving)
 t.restart()
 assert.equal(t.a.harvest.time,time)
 assert.equal(t.life.harvestStatus(t.farm.find('tomato')).phase,'picking')
 assert(!t.life.requestHarvest(t.farm.find('tomato')))
 t.until(()=>t.a.harvest?.progress>.93)
 assert.equal(t.farm.stock(),23)
 assert.equal(t.events.length,0)
 t.until(()=>t.events.length>0)
 assert.equal(t.a.bubble,'收好了')
 assert.equal(t.farm.stock(),24)
 t.restart()
 for(let i=0;i<120;i++)t.step()
 assert.equal(t.life.harvester(t.farm.find('tomato')),null)
 assert.deepEqual(t.events,[{plot:'tomato',amount:3,extra:2,id:'farmer'}])
})

test('a sleeping worker leaves even overdue crops standing, then processes all six in order',()=>{
 const t=harvestTown(),night={kind:'clear',hour:23,daylight:0}
 t.until(()=>t.a.state==='sleep',night)
 const tomato=t.farm.find('tomato')
 assert(t.life.requestHarvest(tomato))
 const report=t.farm.tick(day(12),night)
 assert.deepEqual(report.picked,[])
 assert.deepEqual(report.ripe,[])
 assert.deepEqual(t.life.harvestStatus(t.farm.find('corn')),{worker:t.a,position:2,phase:'night'})
 assert.equal(report.queued.length,5)
 assert.equal(t.farm.tick(day(12),night).queued,undefined)
 t.restart()
 for(let i=0;i<100;i++)t.step(night)
 assert.equal(t.a.state,'sleep')
 assert.equal(t.farm.stock(),0)
 for(const b of t.farm.beds)assert.equal(t.life.harvester(b),t.a)
 t.until(()=>t.events.length===6)
 assert.deepEqual(t.events.map(e=>e.plot),['tomato','corn','pumpkin','carrot','cabbage','radish'])
 assert(t.farm.beds.every(b=>t.farm.age(b)===0&&b.stock===3))
})

test('gardener can cover an absent farmer, leaving the crop for morning if interrupted at night',()=>{
 const t=harvestTown(['gardener']),b=t.farm.find('tomato')
 assert(t.life.requestHarvest(b))
 t.until(()=>t.a.harvest?.time>1)
 t.until(()=>t.a.state==='sleep',{kind:'rain',hour:23,daylight:0})
 assert(!t.a.harvest && t.life.harvestPending(b))
 assert.equal(t.farm.stock(),0)
 t.until(()=>t.events.length===1)
 assert.equal(t.events[0].id,'gardener')
})

test('overdue orders announced once and completed during offline catch-up stay completed after another load',()=>{
 const farm=createFarm(null,day()),events=[]
 const opts={people:people.filter(p=>p.id==='farmer'),places,blocks,onHarvest:b=>events.push(b.id)}
 const town=scope.TownLife.create({...opts,farm,now:day()})
 const report=farm.tick(day(2),sun)
 assert.deepEqual(report.queued,['番茄'])
 assert(report.ripe.length>0 && !report.ripe.includes('番茄'))
 assert.deepEqual(farm.tick(day(2),sun),{ripe:[],picked:[]})
 const resumed=reload(farm,day(2))
 const next=scope.TownLife.create({...opts,farm:resumed,now:day(2),saved:town.serialize()})
 assert.deepEqual(resumed.tick(day(2),sun),{ripe:[],picked:[]})
 next.tick(0,day(2),sun)
 assert.deepEqual(events,['tomato'])
 const again=scope.TownLife.create({...opts,farm:reload(resumed,day(2)),now:day(2),saved:next.serialize()})
 again.tick(0,day(2),sun)
 assert.deepEqual(events,['tomato'])
})

test('field work releases a requested conversation and rejects either direction until the farmer finishes',()=>{
 const farm=createFarm(null,day()),b=farm.find('tomato')
 const worker=people.find(a=>a.id==='farmer')
 const friend={...people.find(a=>a.id==='toast'),x:worker.x+94,y:worker.y}
 const town=scope.TownLife.create({people:[worker,friend],places,blocks,farm,now:day()})
 let now=day()
 town.tick(0,now,sun)
 assert(town.invite(friend.id,worker.id).ok)
 for(let i=0;i<100&&!town.meeting(town.actors[0]);i++)town.tick(.1,now+=100,sun)
 assert(town.meeting(town.actors[0]))
 assert(town.requestHarvest(b))
 town.tick(.1,now+=100,sun)
 for(const a of town.actors){
  assert.equal(town.invited(a.id),null)
  assert(!town.meeting(a))
 }
 assert(!town.invite(friend.id,worker.id).ok)
 assert(!town.invite(worker.id,friend.id).ok)
 for(let i=0;i<600&&town.harvestPending(b);i++)town.tick(.1,now+=100,sun)
 assert.equal(b.stock,3)
 assert(town.invite(worker.id,friend.id).ok)
})

test('a full picking edge defers one bed without moving its visitors or blocking the next order',()=>{
 const farm=createFarm(null,day()),tomato=farm.find('tomato'),corn=farm.find('corn')
 corn.sown--
 const ids=['farmer','toast','mochi','pea']
 const cast=ids.map(id=>people.find(p=>p.id===id))
 const saved={v:1,at:day(),residents:cast.slice(1).map(({id},i)=>({
  id,x:tomato.x+96*(i-1),y:tomato.y+26,state:'idle',brain:{wait:120,playerAction:true}
 }))}
 let now=day()
 const events=[]
 const town=scope.TownLife.create({people:cast,places,blocks,farm,now,saved,onHarvest:b=>events.push(b.id)})
 assert(town.requestHarvest(tomato))
 assert(town.requestHarvest(corn))
 assert.equal(town.harvestStatus(corn).phase,'waiting')
 for(let i=0;i<900&&!events.length;i++)town.tick(.1,now+=100,sun)
 assert.deepEqual(events,['corn'])
 assert(town.harvestPending(tomato))
 for(const p of saved.residents){
  const a=town.actors.find(a=>a.id===p.id)
  assert.equal(a.x,p.x)
  assert.equal(a.y,p.y)
  town.act('call',p.x,p.y+70,p.id)
 }
 for(let i=0;i<900&&events.length<2;i++)town.tick(.1,now+=100,sun)
 assert.deepEqual(events,['corn','tomato'])
})
