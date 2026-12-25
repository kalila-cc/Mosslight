// Run all three simulations against the same accelerated test clock. No
// browser save, weather service, or live machine clock is touched.
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
global.window=global
require('../../src/simulation/life.js')
const lib={}
Function('module',buildSync({stdin:{
 contents:"export {createNetwork} from './src/regions/network.js'; export {createFarm} from './src/simulation/farm.js';export {random} from './src/render/pen.js'",
 resolveDir:process.cwd()},bundle:true,write:false,format:'cjs'}).outputFiles[0].text)(lib)
const {createNetwork,createFarm,random}=lib.exports
const seed=Number(process.env.MOSS_SEED)||20947
Math.random=random(seed)
let real=new Date(2026,6,1,9).getTime(),when=real
let sky={hour:9,kind:'clear',season:'spring',daylight:1,dusk:0}
let m,world,checks=0,entries=0,restores=0,tripCount=0
const districts=['town','valley','isle'],buckets=new Set(),observed=new Set()
function create(saved){
 m={id:saved?.hero||'mochi',displayTime:()=>when,sky,farm:createFarm(saved?.farm,real)}
 world=m.world=createNetwork(m,saved,{tell(){},onBook(){},onFocus(){},onHarvest(){}},real)
 m.byId=world.member;m.hero=()=>m.byId(m.id)
 world.tick(real,true)
}
function save(){
 const saved=JSON.parse(JSON.stringify({hero:m.id,...world.serialize(),farm:m.farm.serialize()}))
 assert.ok(JSON.stringify(saved).length<500000)
 const prior=world
 create(saved)
 for(const id of districts){
  for(const a of prior.sites[id].life.actors)assert.equal(world.where(a.id),id,'changed location '+a.id)
 }
 restores++
}
function check(){
 const ids=new Set()
 for(const id of districts){
  const site=world.sites[id],life=site.life,ground=life.ground()
  assert.ok(life.actors.length)
  for(const a of life.actors){
   assert.equal(world.member(a.id),a)
   assert.equal(world.where(a.id),id)
   assert.ok(!ids.has(a.id))
   ids.add(a.id)
   assert.equal(!!world.trip(a.id,real),!!a.journey,'travel desync '+a.id)
   assert.ok(Number.isFinite(a.x+a.y)&&ground.inside(a.x,a.y),'wet or blocked feet '+id+' '+a.id+' '+[a.x,a.y,a.action,site.band,sky.hour])
   assert.doesNotMatch(String(a.action),/undefined|NaN|null/)
   if(a.species==='human'&&a.state==='sleep'){
    assert.equal(id,a.native,'slept away from home: '+a.id)
    assert.ok(!a.journey&&a.home&&Math.hypot(a.x-a.home.x,a.y-a.home.y)<76,a.id+' asleep outside')
   }
   if(a.activity)observed.add(a.activity)
   checks++
  }
  for(const j of life.journal){
   assert.doesNotMatch(j.text,/undefined|NaN|null/)
   for(const key of j.ids)assert.ok(world.member(key),'unknown speaker '+key)
  }
  if(id==='isle')buckets.add(site.band)
 }
 assert.equal(ids.size,37)
 assert.ok(m.life.actors.includes(m.hero()))
 assert.equal(world.where(m.id),m.region.id)
 for(const ticket of world.tickets)for(const id of ticket.ids)assert.equal(world.where(id),ticket.from)
}
function advance(seconds){
 for(let i=0;i<seconds;i++){
  real+=1000;when+=1000
  if(!(i%18)){
   world.updateWeather(sky,when,real)
   m.farm.tick(real,world.sites.town.sky)
  }
  world.tick(real)
  if(!(i%9))check()
 }
 check()
}
function move(to,ids){
 if(!world.book(to,ids,false,real))return
 tripCount++
 for(let j=0;j<2&&world.trip(ids[0],real);j++){
  if(!world.trip(ids[0],real).aboard)world.skip(ids[0],real)
  world.skip(ids[0],real);advance(7)
 }
 for(const id of ids)assert.equal(world.where(id),to)
}
function night(){
 // A resident leaving the island may need the next boat, a walk right
 // across town, and a connecting train before starting the final walk.
 // Check for real arrivals, including anyone who is still in transit.
 const out=()=>Object.values(world.sites).flatMap(site=>site.life.actors
  .filter(a=>a.species==='human'&&(a.state!=='sleep'||a.journey||site.id!==a.native))
  .map(a=>[a.id,site.id,a.action,a.journey,Math.round(a.x),Math.round(a.y)]))
 for(let i=0;i<72&&out().length;i++)advance(10)
 assert.deepEqual(out(),[],'failed to return home '+JSON.stringify(out()))
}
const schedule=[[7,'fog'],[9,'clear'],[11,'rain'],[13,'clear'],[15,'storm'],[17,'cloud'],[19,'snow'],[23,'clear']]
create()
const groups=[
 [['isle',['baker','book']],['isle',['ranger','herbal']],['valley',['xi','netter']],['valley',['lang','post']]],
 [['town',['xi','netter']],['town',['ranger','herbal']],['valley',['ricecake','button']],['isle',['plum','maple']]],
 [['town',['lang','baker']],['valley',['book','ranger']],['isle',['xi','netter']],['town',['plum','maple']]],
 [['valley',['herbal']],['town',['post','book']],['isle',['button','ricecake']],['valley',['maple','plum']]]
]
for(const [s,season] of ['spring','summer','autumn','winter'].entries()){
 for(const [i,[hour,kind]] of schedule.entries()){
  sky={season,kind,hour,daylight:hour>18?.02:hour===17?.62:1,dusk:hour===17?.42:0}
  when=new Date(2026,2+3*s,10+s,hour).getTime()
  world.updateWeather(sky,when,real)
  world.focus(districts[(i+s)%3])
  advance(8)
  if(i===1)for(const [to,ids] of groups[s])move(to,ids)
  advance(i===7?330:100)
  if(i===7)night()
  if(i%2===1)save()
  entries++
 }
 console.log('Passed',season,'seed',seed,'trips',tripCount,'checks',checks,'activities',observed.size)
}
assert.ok(tripCount>=8)
assert.ok(buckets.size>=6)
console.log({entries,checks,restores,tripCount,activities:[...observed],bands:[...buckets]})
