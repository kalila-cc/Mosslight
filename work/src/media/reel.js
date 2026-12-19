// A short, repeatable in-engine reel. Saved poses and a flower are staged for
// the camera. The physics, gift exchange, gestures and path finding run live.
import {people,places,blocks} from '../simulation/data.js'
import {createWorld} from '../render/world.js'
import {createSurprises} from '../simulation/surprises.js'
const canvas=document.querySelector('canvas')
let town,scene,now
const start=new Date(2026,11,16,9,25,0).getTime()
const plan=[
 ['mochi','clear',1,0,.40,.88,[[48,'call',1898,1230]]],
 ['mochi','clear',1,0,1.43,2.04,[[7,'ball',1972,1200]]],
 ['toast','clear',1,0,1.72,2.05,[]],
 ['pea','clear',1,0,1.26,1.58,[[7,'call',978,1734],[87,'pet']]],
 ['sugar','snow',.76,.46,1.48,1.95,[[8,'snack',2687,1757]]],
 ['berry','clear',.21,.76,1.17,1.38,[[5,'call',1807,1993],[93,'pet']]],
 ['ginger','clear',1,0,.8,1.06,[[16,'call',3830,775]]],
 ['yuki','clear',1,0,.92,1.1,[[21,'call',4140,2000]]],
 ['mochi','clear',0,0,1.05,.4,[[31,'pet']]]
]
const fps=24,len=120
function setup(i,who,sky,zoom){
 const options={now,people,places:[...places],blocks,emit:v=>town.effects.push({...v,start:now-start})}
 const saved=window.TownLife.create(options).serialize()
 const find=id=>saved.residents.find(a=>a.id===id)
 if(i===2){
  const a=find(who),b=find('yuki')
  Object.assign(a,{x:1782,y:1258,dir:1})
  Object.assign(b,{x:1978,y:1255,dir:-1})
  Object.assign(find('mochi'),{x:1444,y:1239})
  for(let x of [a,b])Object.assign(x.brain,{until:0,wait:9,playerAction:false})
  a.brain.keepsake={item:'一朵小野花',place:'p4'}
  a.brain.bonds[b.id]=100;b.brain.bonds[a.id]=100
  saved.nextSocial=.37
 }
 if(i===6||i===7){
  const pos=i===6?[[who,3350,826],['toast',3520,1160],['mochi',4310,784],['pepper',4020,1094]]:
   [[who,3850,2003],['ginger',3490,1690],['sugar',4524,1782],['honey',4155,1432]]
  for(const [id,x,y] of pos){
   const a=find(id)
   Object.assign(a,{x,y,dir:1})
   Object.assign(a.brain,{opening:0,playerAction:true,wait:7})
  }
 }
 const life=window.TownLife.create({...options,saved})
 town={hero:()=>life.actors.find(a=>a.id===who),life,settings:{zoom,marker:false,speech:true},sky,effects:[]}
 if(i===6||i===7)town.view=i===6?{x:3910,y:788}:{x:4010,y:1680}
 if(i===2)life.invite('toast','yuki')
 scene=createWorld(canvas,town)
 if(i===8||i===3)town.surprises=createSurprises(town,{next:now-7600})
 town.surprises?.tick(i===8?now-6900:now)
}
window.frame=n=>{
 const i=Math.floor(n/len),f=n%len
 const [who,kind,daylight,dusk,z0,z1,actions]=plan[i]
 now=start+n*1000/fps
 Date.now=()=>now
 if(!f)setup(i,who,{kind,daylight,dusk},z0)
 town.settings.zoom=z0+(z1-z0)*(.5-.5*Math.cos(Math.PI*f/len))
 for(const [when,what,x,y] of actions)if(when===f){
  town.life.act(what,x,y,who)
  scene.toss(town.hero())
 }
 town.life.tick(f?1/fps:0,now,town.sky)
 scene.draw(f?1/fps:1,now-start)
 return canvas.toDataURL('image/jpeg',.96).split(',')[1]
}
