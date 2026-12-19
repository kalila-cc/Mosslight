const {test} = require('node:test')
const assert = require('node:assert/strict')
global.window = global
require('../../src/simulation/life.js')

const now = 1765872000000
const sun = {kind:'clear', daylight:1, hour:10}
const cat = {id:'cat', name:'糯米', species:'cat', x:700, y:700}
const dog = {id:'dog', name:'吐司', species:'dog', x:794, y:700}

function revisit(kind, prior) {
  const people = [cat], effects = []
  const saved = prior ?? TownLife.create({people, now}).serialize()
  const a = saved.residents[0]
  a.x = 700
  a.bubble = ''
  a.brain.spot ??= {x:702, y:700, kind}
  a.brain.goal = {x:702, y:700, revisit:true}
  const town = TownLife.create({people, saved, now:saved.at, emit:e=>effects.push(e)})
  town.tick(.5, saved.at+500, sun)
  assert.equal(town.actors[0].state, 'idle')
  assert(effects.some(e=>e.kind==='heart'))
  return town
}

test('calls get one answer; returning quietly still recalls the place', () => {
  const town = TownLife.create({people:[cat], now})
  town.act('call', 716, 700, cat.id)
  assert.equal(town.actors[0].bubble, '来啦')
  town.tick(3, now+3000, sun)
  assert.equal(town.actors[0].bubble, '')
  assert.match(town.inspect(cat.id).memory, /散步路线/)
  assert.equal(revisit('call').actors[0].bubble, '')
})

test('a remembered treat or ball gets a different first reaction, not repeated on reload', () => {
  for (const [kind,word] of [['snack',/一块/],['ball',/球/]]) {
    const first = revisit(kind)
    assert.match(first.actors[0].bubble,word)
    assert.equal(revisit(kind,first.serialize()).actors[0].bubble, '')
  }
})

function meet(people, seed, sky=sun, gift=false, places=[]) {
  const saved = TownLife.create({people, now}).serialize()
  saved.seed = seed
  saved.nextSocial = 0
  for (const [i,a] of saved.residents.entries()) {
    Object.assign(a.brain, {wait:30, until:0, opening:0, playerAction:false,
      bonds:{[people[1-i].id]:100}, trust:100})
  }
  if (gift) saved.residents[1].brain.keepsake = {item:'一朵小野花'}
  const g = TownLife.create({people, saved, now, places})
  g.tick(.1,now+100,sky)
  return g
}

test('answers follow the question, with stable layout across a saved pause', () => {
  const people = [cat, dog]
  const g = meet(people, 5)
  const [a,b] = g.actors
  assert.ok(a.bubble)
  assert.equal(b.bubble,'')
  const reserved = g.meeting(a).partnerChars
  assert(reserved>0 && reserved<=8)
  const loaded = TownLife.create({people,saved:g.serialize(),now:now+100})
  loaded.tick(1.1,now+1200,sun)
  assert.equal(loaded.actors[1].bubble.length,reserved)
  assert.equal(loaded.actors[0].bubble,a.bubble)
  loaded.tick(2.1,now+3300,sun)
  assert.equal(loaded.actors[0].bubble,'')
  assert.equal(loaded.meeting(loaded.actors[1]).partnerChars,a.bubble.length)
  loaded.tick(1,now+4300,sun)
  assert(loaded.actors.every(c=>!c.bubble))
  g.act('pet',0,0,cat.id)
  g.tick(1.2,now+1300,sun)
  assert.equal(b.bubble,'')
  assert.equal(g.meeting(b),null)
})

test('gift thanks wait for the object, regardless of which neighbour gives it', () => {
  const g = meet([cat,dog],2,sun,true)
  const [recipient,giver] = g.actors
  assert.equal(giver.bubble,'这个给你')
  assert.equal(recipient.bubble,'')
  const duration = g.serialize().residents[0].brain.meeting.duration
  g.tick(duration*.55,now+100+duration*550,sun)
  assert.equal(recipient.bubble,'')
  g.tick(duration*.15,now+100+duration*700,sun)
  assert.match(recipient.bubble,/谢/)
  assert.equal(g.inspect(cat.id).lastGift.from,dog.id)
})

test('neighbours react to the actual rain, snow, fog, daylight or night', () => {
  const people = [cat,dog].map(a=>({...a,species:'human'}))
  for (const [kind,daylight,match] of [
    ['rain',1,/路滑/], ['snow',1,/雪/], ['fog',1,/雾/], ['clear',0,/睡/], ['clear',1,/走走/]
  ]) {
    const sky={kind,daylight,hour:daylight?10:21}
    const g=meet(people,5,sky)
    assert.match(g.actors[0].bubble,match)
    g.tick(1.2,now+1300,sky)
    assert.ok(g.actors[1].bubble)
  }
})

test('animals recognise the nearest scent instead of always smelling flowers', () => {
  const bread={kind:'food',name:'出炉的面包篮',id:'bread',x:752,y:620}
  const flowers={kind:'flower',name:'铃兰',id:'flower',x:737,y:737}
  for (const [places,word] of [[[bread],/面包/],[[bread,flowers],/花香/],[[{...bread,x:1500}],/歇/]]) {
    const g=meet([cat,dog],5,sun,false,places)
    g.tick(1.2,now+1300,sun)
    assert.match(g.actors[1].bubble,word)
  }
})
