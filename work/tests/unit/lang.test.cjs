const test=require('node:test')
const assert=require('node:assert/strict')
global.window=global
require('../../src/simulation/life.js')
const bundle=require('esbuild').buildSync({
  entryPoints:[require.resolve('../../src/simulation/data.js')],bundle:true,write:false,format:'cjs'
}).outputFiles[0].text
const data={}
new Function('module',bundle)(data)
const {blocks,places,people}=data.exports
const boy=people.find(p=>p.id==='lang')
const dog={...people.find(p=>p.id==='toast'),x:boy.x-104,y:boy.y+9}
const day={kind:'clear',hour:11,daylight:1}
const noon=new Date(2026,5,10,11).getTime()
function run(cast,saved,walls=blocks){
  let now=saved?.at??noon
  const town=TownLife.create({people:cast,blocks:walls,places,now,saved})
  const lang=town.actors.find(p=>p.id==='lang')
  function tick(sky=day){
    town.tick(.1,now+=100,sky)
  }
  return {town,lang,tick}
}
function checkGround({x,y}){
  assert(x>=4890&&x<=5800&&y>=410&&y<=2160,'left the bay')
  for(const b of blocks){
    const rx=(b.rx??5)-1e-5,ry=(b.ry??5)-1e-5
    if(x>b.x-rx&&x<b.x+b.w+rx&&y>b.y-ry&&y<b.y+b.h+ry)assert.fail('inside '+b.type)
  }
}
test('a pre-Lang save gains a beach neighbour who walks, kicks on dry sand and goes home early',()=>{
  const legacy=TownLife.create({people:[dog],now:noon}).serialize()
  legacy.residents[0].brain.memory='旧日的沙滩'
  const {town,lang,tick}=run([dog,boy],legacy)
  assert.equal(town.inspect(dog.id).memory,'旧日的沙滩')
  let walking=0,kicks=0,prev
  for(let i=0;i<3600;i++){
    const {x,y}=lang
    tick()
    checkGround(lang)
    const moved=Math.hypot(lang.x-x,lang.y-y)
    assert(moved<=3.001 && !lang.running && lang.speed<=30)
    if(moved>1 && lang.action==='沿着海边散步')walking++
    const ball=lang.ball
    if(ball){
      if(prev!==ball)kicks++
      assert(!lang.moving && !lang.running)
      assert(ball.duration>=5 && ball.duration<=9 && ball.time>=0 && ball.time<=ball.duration)
      assert(Math.abs(ball.y-lang.y)*3<Math.abs(ball.x-lang.x))
      for(let t=0;t<=1;t+=.125){
        const p={x:lang.x+t*(ball.x-lang.x),y:lang.y+t*(ball.y-lang.y)}
        checkGround(p)
        assert(p.x>=5040 && p.x<=5340)
      }
    }
    prev=ball
  }
  assert(walking>180 && kicks>=4,'walking frames '+walking+', kicks '+kicks)
  for(let i=0;i<300;i++){
    tick({...day,kind:'rain'})
    assert(!lang.running && !lang.ball)
    if(lang.moving)assert(lang.speed<=28)
  }
  for(let i=0;i<900 && lang.state!=='sleep';i++){
    tick({...day,hour:19})
    checkGround(lang)
  }
  assert.equal(lang.state,'sleep')
  assert(Math.hypot(lang.x-lang.home.x,lang.y-lang.home.y)<76)
  tick({...day,hour:5})
  assert.equal(lang.state,'sleep')
  tick({...day,hour:6})
  assert.equal(lang.state,'idle')
})
test('a friendly pass resumes mid-flight and releases the animal on a player command',()=>{
  const cast=[dog,boy]
  const t=run(cast)
  for(let i=0;i<25;i++)t.tick()
  assert.equal(t.lang.ball?.friend,dog.id)
  assert.equal(t.lang.dir,-1)
  assert.equal(t.town.actors[0].dir,1)
  const r=run(cast,t.town.serialize())
  assert.deepEqual(r.lang.ball,t.lang.ball)
  r.tick()
  assert(r.lang.ball.time>t.lang.ball.time)
  r.town.act('call',5210,1250,dog.id)
  r.tick()
  assert.equal(r.lang.ball,null)
  assert.equal(r.town.actors[0].target.kind,'call')
})

test('a saved sprint becomes a walk with the same cadence along the shore and into the scene',()=>{
  const center={x:5150,y:1455}
  const kid={...boy,...center}
  // Isolate these straight paths from unrelated route changes elsewhere.
  const walls=blocks.filter(b=>b.type==='sea')
  for(const [dx,dy] of [[1,0],[0,-1],[-.6,-.8],[.8,.6]]){
    const saved=run([kid],undefined,walls).town.serialize()
    const resident=saved.residents[0]
    const goal={x:kid.x+dx*85,y:kid.y+dy*85,jog:true}
    Object.assign(resident,{speed:81,action:'迎着海风跑',state:'walk'})
    Object.assign(resident.brain,{pace:43,goal,velocity:80,opening:0})
    const {lang,town,tick}=run([kid],saved,walls)
    assert.equal(lang.action,'沿着海边散步')
    assert(!lang.running && lang.speed<=30)
    const g=town.serialize().residents[0].brain.goal
    assert(g.stroll && g.x===goal.x && g.y===goal.y && !('jog' in g))
    for(let i=0;i<16;i++){
      const {x,y}=lang
      tick()
      const distance=Math.hypot(lang.x-x,(lang.y-y)/.515)
      assert(Math.abs(distance-3)<.01,'unprojected travel '+distance)
    }
  }
})
