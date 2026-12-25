const test=require('node:test')
const assert=require('node:assert/strict')
const bundle=require('esbuild').buildSync({
 entryPoints:[require.resolve('../../src/simulation/surprises.js')],bundle:true,write:false,format:'cjs'
})
const lib={}
Function('module',bundle.outputFiles[0].text)(lib)
const {createSurprises,fireflyGlow}=lib.exports
const night={season:'summer',kind:'clear',daylight:0}
const noon={...night,daylight:1}
const hero={id:'lang',name:'阿浪',species:'human',x:10,y:50}
const site=sky=>({sky,hero:()=>hero,life:{journal:[],actors:[hero]}})

test('clock and season previews hide unsuitable surprises without deleting them',()=>{
 const now=Date.now(),model=site(night)
 const state={next:now+500000,event:{kind:'lights',id:'lang',start:now-5500}}
 const visits=createSurprises(model,state)
 let draws=0
 const depth={paint(){draws++}}
 visits.draw(null,now,depth,noon)
 visits.draw(null,now,depth,{...night,season:'winter'})
 assert.equal(draws,0)
 visits.draw(null,now,depth,night)
 assert.equal(draws,1)
 assert.deepEqual(visits.serialize(),state)
 assert.equal(createSurprises(site(noon),state).serialize().event,null)
 assert.ok(fireflyGlow(night)>fireflyGlow({...night,daylight:.3}))
 assert.equal(fireflyGlow({...night,daylight:.4}),0)
})

test('committed changes retire a visit without replaying it or changing its journal or timer',()=>{
 for(const [from,to,kind] of [[night,noon,'lights'],[noon,night,'petals'],[night,{...night,kind:'rain'},'lights']]){
  const now=Date.now(),model=site(from),visits=createSurprises(model,{next:now})
  visits.tick(now)
  const {next,event}=visits.serialize()
  assert.equal(event.kind,kind)
  model.sky=to;visits.tick(now+1)
  model.sky=from;visits.tick(now+2)
  assert.deepEqual(visits.serialize(),{next,event:null})
  assert.equal(model.life.journal.length,1)
 }
})
