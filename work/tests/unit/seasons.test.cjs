const test=require('node:test')
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'../..')
const source=require('esbuild').buildSync({stdin:{resolveDir:root,contents:`
 import './src/simulation/life.js'
 export {blocks,people,places,scenery} from './src/simulation/data.js'
 export {seasonSetting,localSeason} from './src/simulation/seasons.js'
`},bundle:true,format:'iife',globalName:'data',write:false}).outputFiles[0].text
const context={window:{}}
require('node:vm').runInNewContext(source,context)
const {blocks,people,places,scenery,seasonSetting,localSeason}=context.data
const residents=people.filter(p=>p.species==='human')

test('local months follow the hemisphere, with a northern fallback and validated overrides',()=>{
 const north='winter winter spring spring spring summer summer summer autumn autumn autumn winter'.split(' ')
 for(let month=0;month<12;month++){
  const now=new Date(2026,month,1,0,0).getTime()
  assert.equal(localSeason({lat:42},now).season,north[month])
  assert.equal(localSeason({lat:-33},now).season,north[(month+6)%12])
  for(const sky of [undefined,{lat:null},{lat:-91},{lat:NaN}]){
   const {season,source}=localSeason(sky,now)
   assert.equal(season,north[month])
   assert.match(source,/暂按北半球/)
  }
 }
 for(const value of ['auto',...new Set(north)])assert.equal(seasonSetting(value),value)
 for(const value of [undefined,null,'fall','Winter',1])assert.equal(seasonSetting(value),'auto')
})

const start=new Date(2026,11,16,22,30).getTime()
const night={hour:22.5,kind:'rain',daylight:0}
const day={hour:8,kind:'clear',daylight:1}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const walls=blocks.map(({x,y,w,h,rx=5,ry=5})=>[x-rx,y-ry,x+w+rx,y+h+ry])
function create(saved){
 return context.window.TownLife.create({people:residents,places:[...places],blocks,now:start,saved})
}

test('all residents walk around obstacles to their own homes and wake at daylight',()=>{
 const town=create(),actors=town.actors
 assert.equal(actors.length,8)
 for(const a of actors){
  const building=scenery.find(b=>b.resident===a.id)
  assert.equal(building.x,a.home.x)
  assert.equal(building.y,a.home.base)
  assert.ok(a.home.y>building.y)
 }
 const walked=new Set()
 let now=start
 for(let i=0;i<900&&actors.some(a=>a.state!=='sleep');i++){
  const previous=actors.map(({x,y})=>({x,y}))
  town.tick(.1,now+=100,night)
  for(const [index,a] of actors.entries()){
   const step=distance(previous[index],a)
   assert.ok(step<9.5,a.id+' jumped '+step)
   if(a.moving&&step>0)walked.add(a.id)
   assert.ok(!walls.some(([l,t,r,b])=>a.x>l&&a.x<r&&a.y>t&&a.y<b),a.id+' crossed an obstacle')
   if(a.state==='sleep')assert.ok(distance(a,a.home)<76,a.id+' slept away from home')
  }
 }
 assert.equal(walked.size,actors.length)
 for(const a of actors)assert.equal(a.state,'sleep',a.id)
 town.tick(0,now,day)
 for(const a of actors)assert.equal(a.state,'idle',a.id)
})

test('legacy outdoor sleepers start walking home on the first night frame without teleporting',()=>{
 const saved={v:1,at:start,seed:137,residents:residents.map(({id},i)=>({
  id,x:1320+i*145,y:1300,state:'sleep',brain:{wait:3600}
 }))}
 const town=create(saved)
 const before=town.actors.map(({x,y})=>({x,y}))
 town.tick(0,start,night)
 const migrated=town.serialize().residents
 for(const [i,a] of town.actors.entries()){
  assert.ok(distance(a,a.home)>76)
  assert.equal(distance(a,before[i]),0)
  assert.equal(a.state,'walk',a.id)
  const goal=migrated[i].brain.goal
  assert.equal(goal.home,true)
  assert.ok(distance(goal,a.home)<76,a.id+' chose the wrong door')
 }
 town.tick(0,start,day)
 for(const a of town.actors)assert.equal(a.state,'idle',a.id)
})

test('a legacy nap next to the mill becomes indoor sleep without a stale street caption',()=>{
 const {id,home:{x,y}}=residents.find(a=>a.id==='farmer')
 const town=create({v:1,at:start,seed:117,residents:[{
  id,x:x+45,y,state:'sleep',action:'在磨坊门口打盹',bubble:'歇歇脚',brain:{wait:50,speech:2}
 }]})
 town.tick(0,start,night)
 const a=town.actors.find(a=>a.id===id)
 assert.equal(a.state,'sleep')
 assert.equal(a.bubble,'')
 assert.equal(a.action,'在家里睡觉')
})
