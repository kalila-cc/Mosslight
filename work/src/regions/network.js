import {town} from './town.js'
import {isle} from './isle.js'
import {valley} from './valley.js'
import {localLife} from './daily.js'
import {regionalSky,seaWalls,wet,turtlePass,terminals} from './geography.js'
import {route,serviceAt,tripState,ferryClock,unloading,landingTime} from './timetable.js'
import {gangwayDuration,gateAtBerth} from './fairway.js'

export const maps={town,valley,isle}
const atlas=Object.values(maps)
export const residents=atlas.flatMap(r=>r.people)
const native=new Map(residents.map(a=>[a.id,a]))
const journeys=new Set(['walk','wait','ride'])
function priorRows(saved){
 const rows=Array.isArray(saved?.life?.journal)?saved.life.journal:[]
 return rows.filter(j=>j&&typeof j.text==='string'&&Array.isArray(j.ids)).slice(0,80)
}
export function createNetwork(m,saved,callbacks,now=Date.now()){
 const previous=saved?.world
 const journal=priorRows(saved)
 const keepsakes={shells:0,...previous?.keepsakes,chimes:{...previous?.keepsakes?.chimes}}
 const sites={},tickets=[],visits={...previous?.visits}
 const ferry=ferryClock(previous?.ferry,tickets)
 function service(mode,real,from){
  return mode==='sea'?ferry.schedule(real,from):serviceAt(mode,real,from)
 }
 const address=new Map(),index=new Map()
 const origin=Object.hasOwn(maps,previous?.region)?previous.region:'town'
 let lastLook=now,outing=previous?.outing>now?Math.min(previous.outing,now+1800000):now+360000
 // The home register supplies identities and fresh outfits. A saved visitor
 // belongs to exactly one simulation, including during a transfer.
 for(const {id} of atlas){
  const life=id==='town'?saved?.life:previous?.[id]?.life
  if(life?.v===1&&Array.isArray(life.residents))for(const row of life.residents){
   if(native.has(row?.id)&&!address.has(row.id))address.set(row.id,id)
  }
 }
 for(const person of residents)if(!address.has(person.id))address.set(person.id,person.native)
 function weather(site,raw,when,real){
  const sky=regionalSky(raw,site.id,when)
  if(site.id==='isle')sky.turtle=turtlePass(site.sky?.turtle??previous?.isle?.turtle,sky,real)
  if(wet(sky))site.lastRain=real
  sky.afterRain=!!site.lastRain&&real-site.lastRain>=0&&real-site.lastRain<1200000&&!wet(sky)
  sky.rainbow=site.id==='valley'&&sky.daylight>.58&&sky.kind==='clear'&&sky.afterRain&&real-site.lastRain<300000
  sky.when=when
  if(site.id==='isle' && site.band!==sky.tide.band){
   site.band=sky.tide.band
   site.blocks=[...maps.isle.blocks,...seaWalls(site.band)]
   site.life?.changeGround(site.blocks)
  }
  if(site.sky&&site.life && (wet(sky)!==wet(site.sky)||sky.season!==site.sky.season||sky.beacon!==site.sky.beacon)){
   site.life.reconsiderWeather()
  }
  site.sky=sky
 }
 function updateWeather(raw,timestamp,real){
  for(const site of Object.values(sites))weather(site,raw,timestamp,real)
  if(m.region)m.sky=m.region.sky
 }
 function preview(sky,ms,season){
  return {...regionalSky({...sky,season},m.region.id,ms),when:ms}
 }
 function flowerPoint(site,g){
  return {x:g.x,y:g.y+18,id:g.id,area:site.areaAt(g),kind:'flower',name:(native.get(g.owner)?.name||'你')+'的小花丛'}
 }
 function member(id){return index.get(id)}
 function visitRow(text,ids,ms=Date.now(),region=address.get(ids[0])){
  journal.unshift({time:ms,text,ids,region});if(journal.length>80)journal.length=80
 }
 for(const data of atlas){
  const {id}=data,restore=id==='town'?saved:previous?.[id]
  const people=residents.filter(a=>address.get(a.id)===id)
  const site=sites[id]={...data,people,points:[...data.places],effects:[],keepsakes,last:now,lastRain:previous?.rain?.[id],
   service,member,garden:Array.isArray(restore?.garden)?restore.garden:[],lastHero:previous?.focus?.[id]}
  weather(site,m.sky,m.displayTime(now),now)
  const life=site.life=window.TownLife.create({people,places:site.points,blocks:site.blocks,bounds:data.bounds,local:localLife(site,keepsakes),
   farm:id==='town'?m.farm:null,journal,saved:restore?.life,now,onHarvest:callbacks.onHarvest,onWater:callbacks.onWater,onHomeTrip,
   emit:f=>{if(site===m.region)site.effects.push({...f,start:performance.now()})}})
  for(const a of life.actors)index.set(a.id,a)
  for(const g of site.garden)if(g.bloom)life.addFlower(flowerPoint(site,g),true)
 }
 function roster(){
  m.animals=m.life.actors.filter(a=>a.species!=='human')
  m.residents=m.life.actors.filter(a=>a.species==='human')
 }
 function focus(id,hero,initial=false){
  const site=sites[id]
  if(!site)return false
  const preferred=[hero,site.lastHero,site.host].map(member).find(a=>a&&address.get(a.id)===id)
  const target=preferred||site.life.actors.find(a=>a.state!=='sleep')||site.life.actors[0]
  if(!target)return false
  if(!initial&&m.region!==site)site.lastHero=target.id
  if(m.region&&address.get(m.id)===m.region.id)m.region.lastHero=m.id
  if(m.region!==site){
   m.life?.endScope()
   if(m.region)m.region.effects.length=0
   m.region=site;m.life=site.life;m.garden=site.garden;m.points=site.points;m.sky=site.sky;m.effects=site.effects
  }
  m.id=target.id;m.panel='';m.tool='';m.view=null;m.inviteError='';m.notice='';m.person=null
  roster()
  if(!initial)callbacks.onFocus(site,target)
  return true
 }
 function tickGarden(site,real){
  for(const g of site.garden){
   if(g.bloom||real-g.time<180000)continue
   g.bloom=true
   const point=flowerPoint(site,g)
   site.life.addFlower(point)
   visitRow(site.areaAt(g)+'里，'+point.name+'开花了，路过的居民也闻到了花香。',[g.owner],real,site.id)
   if(site===m.region)site.effects.push({...g,kind:'spark',start:performance.now()})
  }
 }
 function ticketFor(id){return tickets.find(t=>t.ids.includes(id))}
 function restrictions(id,to,partner){
  const from=address.get(id),site=sites[from],a=member(id)
  if(!site||!a||!Object.hasOwn(sites,to))return '没有找到这个目的地'
  if(from===to)return '已经在这里了'
  if(ticketFor(id))return a.name+'已经有一趟行程了'
  if(partner&&(address.get(partner)!==from||partner===id))return '要和身边的伙伴一起出发'
  if(!site.life.actors.some(o=>!o.journey&&o.id!==id&&o.id!==partner))return '等有伙伴回来再出发吧'
  const line=route(from,to)
  if((line.mode==='sea'||to==='isle')&&site.sky.kind==='storm')return '海上有雷雨，渡船暂时停航'
  if(from==='town' && ['farmer','gardener'].includes(id) && !site.life.actors.some(o=>o.id!==id&&o.id!==partner&&['farmer','gardener'].includes(o.id)&&!o.journey))return '要留一位伙伴在家照看菜园'
  return site.life.unavailable(a)
 }
 function book(to,ids,auto=false,real=Date.now()){
  const from=address.get(ids[0]),site=sites[from]
  if(!site||!Object.hasOwn(sites,to)||from===to||ids.length>2||new Set(ids).size!==ids.length)return false
  const line=route(from,to)
  // Check the entire party before cancelling anyone's walk or appointment.
  for(const id of ids){
   const why=restrictions(id,to,ids.find(k=>k!==id))
   if(why){if(!auto)callbacks.tell(why);return false}
  }
  return reserve(line,ids,real,auto,false)
 }
 // Residents decide when they are ready to leave (after getting dressed,
 // packing up a rod, etc.). The journey itself uses the regular timetable.
 function onHomeTrip(a,real){
  const from=address.get(a.id)
  if(!from||!sites[a.native]||from===a.native||ticketFor(a.id))return false
  return reserve(route(from,a.native),[a.id],real,true,true)
 }
 function reserve(line,ids,real,auto,homeward){
  const {from,to}=line,site=sites[from]
  const enrolled=[]
  for(const id of ids){
   if(!site.life.travel(id,line.origin,'walk',homeward,ids.length)){
    for(const passenger of enrolled)site.life.cancelTravel(passenger)
    if(!auto)callbacks.tell('这里有点挤，稍等一下再出发吧')
    return false
   }
   enrolled.push(id)
  }
  tickets.push({ids:enrolled,from,to,stage:'walk',created:real,auto,homeward})
  if(!auto){
   m.panel='';m.tool='';m.view=null
   callbacks.onBook(line)
  }
  return true
 }
 function cancel(id){
  const t=ticketFor(id)
  if(!t||t.stage==='ride'||t.homeward)return false
  for(const key of t.ids)sites[t.from].life.cancelTravel(key)
  tickets.splice(tickets.indexOf(t),1)
  return true
 }
 function depart(t,real,express=false){
  const line=route(t.from,t.to),site=sites[t.from]
  if(line.mode==='sea'&&site.sky.kind==='storm')return false
  if(line.mode==='sea'){
   if(ferry.active())return false
   // Two neighbours already waiting for the same route can share a boat.
   // Do not make either wait for somebody still on the road.
   if(!express&&t.homeward&&t.ids.length===1){
    const other=tickets.find(u=>u!==t&&u.homeward&&u.from===t.from&&u.to===t.to&&u.stage==='wait'&&u.ids.length===1)
    if(other){
     t.ids.push(other.ids[0])
     tickets.splice(tickets.indexOf(other),1)
    }
   }
   if(express){delete sites.town.landing;delete sites.isle.landing}
   if(!express&&t.ids.length===2)t.ids.sort((a,b)=>member(a).x-member(b).x)
   t.gate=express?0:gateAtBerth(service('sea',real,t.from))
   t.castOff=real+(express?0:gangwayDuration(line.origin,t.ids,member))
   // Skipping the walk boards at once, without fast-forwarding the visible crossing.
   t.arrive=t.castOff+line.ride*1000
   ferry.anchor(t)
  }else if(express)t.arrive=real+5800
  else{
   // Two parties boarding the same train may start watching on different
   // frames. Both must get off at the scheduled stop, not 22 s after click.
   const pulse=service('rail',real,t.from)
   const remaining=pulse.here?pulse.left+line.ride:(1-pulse.travel)*line.ride
   t.arrive=Math.round(real+remaining*1000)
  }
  // An explicit skip can start the connecting train while the jetty
  // animation is still playing. Never draw those riders in both places.
  if(site.landing?.ids.some(id=>t.ids.includes(id)))delete site.landing
  t.stage='ride';t.departed=real
  t.express=express
  for(const key of t.ids)site.life.travel(key,line.origin,'ride')
  return true
 }
 function skip(id,real=Date.now()){
  const t=ticketFor(id)
  if(!t)return
  if(t.stage==='ride'){
   t.arrive=real
   if(route(t.from,t.to).mode==='sea')ferry.anchor(t)
  }else if(!depart(t,real,true)){
   callbacks.tell(sites[t.from].sky.kind==='storm'?'风浪太大，等雷雨停下再开船':'船上还有乘客，等它靠岸吧')
  }
 }
 function arrive(t,real){
  const line=route(t.from,t.to),prev=sites[t.from],dest=sites[line.next]
  const riding=t.ids.includes(m.id),names=t.ids.map(k=>member(k).name).join('和')
  const seats=dest.life.landings(line.destination,t.ids.length)
  if(!seats){
   if(line.mode==='sea')t.waitingToLand=true
   return
  }
  if(line.mode==='sea'){
   seats.sort((a,b)=>a.x-b.x)
   if(t.waitingToLand||real<t.departed){
    t.arrive=real
    ferry.anchor(t)
   }
  }
  for(const [i,key] of t.ids.entries()){
   const traveler=prev.life.embark(key)
   dest.life.receive(traveler,seats[i],line.mode==='sea'?'踏上栈桥':'走下火车')
   address.set(key,dest.id)
   if(dest.id===traveler.a.native)delete visits[key]
   else visits[key]={since:real,auto:t.auto}
  }
  if(line.mode==='sea'){
   const landing={ids:t.ids,start:t.arrive,duration:gangwayDuration(line.destination,t.ids,member,true)}
   if(unloading(landing,real))dest.landing=landing
  }
  tickets.splice(tickets.indexOf(t),1)
  const connection=line.next!==line.to
  visitRow(names+'乘'+line.vehicle+'到了'+dest.name+(connection?'，准备换乘。':'。'),t.ids,real)
  if(m.region===prev||m.region===dest)roster()
  let missed=false
  if(connection){
   // A connection is part of the original booking. Do not silently turn a
   // manual trip into a day visit or recheck opening hours halfway there.
   const onward=route(dest.id,t.to)
   const express=t.express&&!(onward.mode==='sea'&&dest.sky.kind==='storm')
   const stage=express?'wait':'walk'
   if(t.ids.every(key=>dest.life.travel(key,onward.origin,stage,true,t.ids.length))){
    const transfer={ids:t.ids,from:dest.id,to:t.to,stage,created:real,auto:t.auto,homeward:t.homeward}
    tickets.push(transfer)
    if(express&&!depart(transfer,real,true)){
     transfer.stage='walk'
     for(const key of t.ids)dest.life.travel(key,onward.origin,'walk',true,t.ids.length)
    }
   }else{
    for(const key of t.ids)dest.life.cancelTravel(key)
    missed=true
   }
  }
  if(riding)focus(dest.id,m.id)
  if(missed&&riding)callbacks.tell('站台有点挤，先在小镇歇一会儿吧')
 }
 function advance(real){
  ferry.weather(real,sites.town.sky.kind==='storm')
  for(const site of [sites.town,sites.isle]){
   if(!site.landing)continue
   if(!unloading(site.landing,real))delete site.landing
   else site.life.clearGangway(terminals[site.id].sea)
  }
  // Queue by arrival at the stop, even when a farther resident set out first.
  for(const t of tickets)if(t.stage==='walk'&&t.ids.every(id=>member(id).journey==='wait')){
   t.stage='wait';t.queuedAt=real
  }
  const queue=[...tickets].sort((a,b)=>(a.queuedAt??a.created)-(b.queuedAt??b.created))
  for(const t of queue){
   if(!tickets.includes(t))continue
   const site=sites[t.from],line=route(t.from,t.to)
   if(t.stage==='ride'){
    if(line.mode==='sea'&&t.arrive-real<8000)sites[line.next].life.clearGangway(line.destination)
    if(real>=t.arrive||real<t.departed)arrive(t,real)
    continue
   }
   if(t.stage==='wait'){
    const pulse=service(line.mode,real,t.from)
    if(line.mode==='sea'){
     if(pulse.here&&!site.landing)depart(t,real)
    }else if(pulse.here&&pulse.left<=1.2||pulse.out&&pulse.travel<.08)depart(t,real)
   }
   if(t.stage==='wait'&&site.sky.kind==='storm'&&line.mode==='sea'){
    // A suspended crossing never cancels the walk home. The same people
    // keep their places in the queue until the ferry can run again.
    if(t.homeward)continue
    const returning=t.ids.some(id=>member(id).home&&member(id).native===t.to)
    if(!t.auto||returning)t.created=real
    if(!returning&&t.ids.some(id=>site.life.wantsHome(member(id)))){
     cancel(t.ids[0])
     if(t.ids.includes(m.id))callbacks.tell('雷雨还没停，今天先不出门了')
     continue
    }
   }
   if(real-t.created>540000&&!t.homeward){
    cancel(t.ids[0])
    if(t.ids.includes(m.id))callbacks.tell('等了好一会儿，这趟改天再去吧')
   }
  }
 }
 function outings(real){
  const sky=sites.town.sky
  const active=a=>a && a.id!==m.id && !a.journey && !a.target && !a.harvest && !a.watering && !a.reaction && !sites[address.get(a.id)].life.invited(a.id)
  for(const [id,visit] of Object.entries(visits)){
   const a=member(id)
   if(!active(a)||!visit.auto||!a)continue
   if(real-visit.since>960000||sky.hour>=18||sky.hour<6)book(a.native,[id],true,real)
  }
  if(real<outing)return
  outing=real+540000+Math.random()*600000
  if(sky.hour<8||sky.hour>=17||wet(sky)||tickets.length>=2)return
  const possible=['ginger','toast','tea','yuki','sugar','honey','artist','book','post','pomelo','lens','plum','xi','frost']
   .map(member).filter(a=>active(a)&&!visits[a.id]&&a.state!=='sleep'&&a.state!=='chat')
  const a=possible[Math.floor(Math.random()*possible.length)]
  if(!a)return
  const site=sites[a.native]
  const friends=site.life.inspect(a.id).friends
  const far=friends.find(f=>address.get(f.id)!==site.id)
  const to=site.id!=='town'?'town':far?address.get(far.id):Math.random()<(sky.season==='summer'?.77:sky.season==='winter'?.22:.5)?'isle':'valley'
  const friend=friends.find(f=>possible.some(o=>o.id===f.id&&o.native===a.native)&&f.score>=16)
  book(to,friend&&Math.random()<.36?[a.id,friend.id]:[a.id],true,real)
 }
 function tick(real,force=false){
  for(const site of Object.values(sites)){
   const elapsed=(real-site.last)/1000
   if(!force&&elapsed>=0&&elapsed<.59&&site!==m.region)continue
   site.life.tick(Math.max(0,elapsed),real,site.sky)
   site.last=real
   tickGarden(site,real)
  }
  advance(real)
  if(real-lastLook>27500){lastLook=real;outings(real)}
 }
 function serialize(){
  m.region.lastHero=m.id
  const world={region:m.region.id,keepsakes,tickets,ferry:ferry.clock,visits,outing,rain:{},focus:{}}
  for(const site of Object.values(sites)){
   if(site.landing)world.landing={...site.landing,port:site.id}
   world.rain[site.id]=site.lastRain;world.focus[site.id]=site.lastHero
   if(site.id==='town')continue
   const life=site.life.serialize()
   delete life.journal
   world[site.id]={life,garden:site.garden}
   if(site.id==='isle')world.isle.turtle=site.sky.turtle
  }
  return {world,life:sites.town.life.serialize(),garden:sites.town.garden}
 }
 focus(origin,m.id,true)
 for(const t of Array.isArray(previous?.tickets)?previous.tickets:[]){
  if(!Object.hasOwn(sites,t?.from)||!Object.hasOwn(sites,t.to)||t.from===t.to||!journeys.has(t.stage))continue
  if(t.stage==='ride'&&(!Number.isFinite(t.departed)||!Number.isFinite(t.arrive)||t.arrive<t.departed))continue
  if(!Number.isFinite(t.created)||!Array.isArray(t.ids)||!t.ids.length||t.ids.length>2||new Set(t.ids).size!==t.ids.length||!t.ids.every(k=>address.get(k)===t.from&&!ticketFor(k)))continue
  const life=sites[t.from].life,line=route(t.from,t.to)
  if(t.ids.every(id=>life.resumeTravel(id,line.origin,t.stage)))tickets.push(t)
  else for(const id of t.ids)life.cancelTravel(id)
 }
 const sailing=ferry.active()
 if(sailing)ferry.anchor(sailing)
 // A crossing ends as soon as the hull touches the berth. Keep the
 // independent, short walk down the plank on a quick restart.
 const landing=previous?.landing
 if(!sailing&&unloading(landing,now)&&['town','isle'].includes(landing.port)
  &&Array.isArray(landing.ids)&&[1,2].includes(landing.ids.length)
  &&new Set(landing.ids).size===landing.ids.length&&landing.ids.every(id=>address.get(id)===landing.port)
  &&service('sea',now,landing.port).here){
  sites[landing.port].landing={ids:landing.ids,start:landing.start,duration:landingTime(landing)}
 }
 return {sites,focus,tick,updateWeather,preview,serialize,member,where:id=>address.get(id),book,cancel,skip,restrictions,keepsakes,
  trip:(id=m.id,real=Date.now())=>tripState(ticketFor(id),real,service),service,tickets,journal}
}
