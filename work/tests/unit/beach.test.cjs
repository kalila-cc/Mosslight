const test=require('node:test')
const assert=require('node:assert/strict')
global.window=global
require('../../src/simulation/life.js')

const now=new Date(2026,6,22,12).getTime()
const shore=(x,y,end)=>({type:'sea',x,y,w:6200-x,h:end-y,rx:20,ry:12})
const blocks=[shore(5360,0,880),shore(5410,880,1395),shore(5380,1490,2300)]
const places=[
  {id:'s',kind:'shell',name:'贝壳滩',x:5200,y:760},
  {id:'c',kind:'sandcastle',name:'沙堡',x:5200,y:1780},
  {id:'f',kind:'ferry',name:'小船',x:5760,y:1442}
]
const pet={id:'pet',name:'团团',species:'cat',trait:'好奇',x:4750,y:1360}
const human={...pet,id:'visitor',name:'阿云',species:'human'}
function dry({x,y}){
  assert(x>=460 && x<=5800 && y>=410 && y<=2160)
  for(const b of blocks) assert(x<=b.x-b.rx || y<=b.y-b.ry || y>=b.y+b.h+b.ry,'sea '+x+','+y)
}
function run(person=pet,saved){
  let time=saved?.at??now
  const life=TownLife.create({now:time,people:[person],blocks,places,saved})
  const a=life.actors[0]
  dry(a)
  function advance(steps){
    for(let i=0;i<steps;i++){
      life.tick(.1,time+=100,{kind:'clear',daylight:1})
      dry(a)
    }
  }
  function arrive(){
    for(let i=0;i<650&&a.moving;i++)advance(1)
    assert(!a.moving,'stalled at '+a.x+','+a.y)
  }
  return {a,life,advance,arrive}
}

test('eastward calls require a shoreline, snap to dry ground and resume on the pier',()=>{
  const legacy=TownLife.create({now,people:[pet]})
  legacy.act('call',6190,1442,pet.id)
  assert.equal(legacy.actors[0].target.x,4840)
  const t=run()
  for(const kind of ['call','snack','ball']){
    t.life.act(kind,5990,600,pet.id)
    dry(t.a.target)
    assert.equal(t.a.target.x,5340)
  }
  t.life.act('call',6100,1442,pet.id)
  assert.equal(t.a.target.x,5800)
  t.advance(230)
  assert(t.a.x>5450 && t.a.moving)
  const resumed=run(pet,t.life.serialize())
  resumed.arrive()
  assert.equal(resumed.a.x,5800)
  assert.equal(resumed.a.y,1442)
  resumed.life.act('call',5200,600,pet.id)
  resumed.arrive()
  assert.equal(resumed.a.y,600)
})

test('underwater saves repair feet, remembered spots and pending goals for people and animals',()=>{
  for(const person of [pet,human]){
    const saved=run(person).life.serialize(), r=saved.residents[0]
    r.x=5790;r.y=680
    r.brain.spot={x:5710,y:1750,kind:'snack'}
    r.brain.goal={x:5710,y:2000}
    const t=run(person,saved),brain=t.life.serialize().residents[0].brain
    dry(brain.spot);dry(brain.goal)
    t.arrive()
    assert.equal(t.a.y,2000)
    t.advance(1800)
  }
})

test('seaside visits have short distinct actions and face the boat out to sea',()=>{
  for(const [i,p] of places.entries())for(const person of [pet,human]){
    const saved=run(person).life.serialize()
    if(person===human)saved.residents[0].brain.goal={place:p.id,x:p.x,y:p.y}
    const t=run(person,saved)
    if(person===pet)assert(t.life.approach(person.id,p.id))
    t.arrive()
    assert.equal(t.a.action,(person===pet?['闻闻贝壳','刨沙筑小塔','朝小船打招呼']:['弯腰拾贝壳','堆沙堡','向小船挥手'])[i])
    const {wait,lastPlace}=t.life.serialize().residents[0].brain
    assert.equal(lastPlace,p.id)
    assert(wait>=6&&wait<=11)
    if(person===pet)assert(t.a.bubble)
    if(p.kind==='ferry')assert.equal(t.a.dir,1)
  }
})

test('real map: Mochi walks from Bread Hill to the ferry and all the way back',()=>{
  const source=require('esbuild').buildSync({
    entryPoints:[require.resolve('../../src/simulation/data.js')],bundle:true,write:false,format:'cjs'
  }).outputFiles[0].text
  const data={}
  new Function('module',source)(data)
  const {people,places,blocks,areaAt}=data.exports
  const mochi=people.find(p=>p.id==='mochi'),boat=places.find(p=>p.kind==='ferry')
  assert.equal(areaAt(mochi),'面包坡')
  assert(boat && blocks.some(b=>b.type==='sea'))
  const life=TownLife.create({now,people:[mochi],blocks,places})
  const a=life.actors[0]
  let time=now
  function walk(){
    assert(a.moving)
    let crossed=false
    for(let i=0;i<2100 && a.moving;i++){
      const {x,y}=a
      life.tick(.1,time+=100,{kind:'clear',daylight:1})
      assert(Math.hypot(a.x-x,a.y-y)<6,'unexpected jump')
      for(const b of blocks){
        const rx=(b.rx??5)-1e-5,ry=(b.ry??5)-1e-5
        if(a.x>b.x-rx && a.x<b.x+b.w+rx && a.y>b.y-ry && a.y<b.y+b.h+ry)
          assert.fail('crossed '+b.type+' at '+a.x+','+a.y)
      }
      if(a.x>5650){
        assert(a.y>=1407 && a.y<=1478 && a.x<=5800)
        crossed=true
      }
    }
    assert(crossed && !a.moving,'failed to cross pier at '+a.x+','+a.y)
  }
  assert(life.approach(mochi.id,boat.id))
  walk()
  assert.equal(a.action,'朝小船打招呼')
  assert(Math.hypot(a.x-boat.x,a.y-boat.y)<100)
  life.act('call',mochi.x,mochi.y,mochi.id)
  walk()
  assert.equal(a.x,mochi.x)
  assert.equal(a.y,mochi.y)
})
