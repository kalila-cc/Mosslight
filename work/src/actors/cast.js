import {shoreAnimal} from './marine.js'
import {trot,pupForelegs} from './paws.js'
import {animalHead} from './animalHead.js'
import {animalScale as scale,neckPose} from './animalRig.js'
import {walkingDuck} from './duckRig.js'
import {stridePose,langScale} from './stride.js'
import {pen,hash,clamp} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {neckBand,coat,tail,base,ink,duckCrown} from './coats.js'
import {sleeping} from './dream.js'
import {restChair} from './restChair.js'
import {person} from './person.js'
export const speciesName={cat:'橘白猫',dog:'垂耳犬',bun:'白兔',fox:'赤狐',bear:'棕熊',squirrel:'松鼠',duck:'小鸭',raccoon:'浣熊',tux:'奶牛猫',mouse:'田鼠',pup:'柴犬',snow:'长毛猫',
 otter:'海獭',seal:'小海豹',tabby:'橘猫',hermit:'寄居蟹',panda:'小熊猫',ferret:'雪貂',fawn:'梅花鹿',cub:'棕熊幼崽',collie:'长毛牧羊犬',human:'居民'}
const heights={cat:90,dog:86,bun:104,fox:94,mouse:89,squirrel:87,bear:83,tux:90,duck:87,snow:91,pup:91,raccoon:84,
 otter:82,seal:70,tabby:91,hermit:69,panda:92,ferret:84,fawn:95,cub:82,collie:93,human:134}
export const scaleFor=a=>a.id==='lang'?langScale:scale[a.species]||1
export const heightOf=a=>a.id==='lang'?120*langScale:a.id==='baker'?143:(a.state==='sleep'&&a.species!=='human'?51:(heights[a.species]||90))*scaleFor(a)
const isCat=s=>['cat','snow','tux','tabby'].includes(s)
function duckFace(c,mood,t,blink,look,portrait){
 const {at,oval}=pen(c),{trace,paint}=nib(c,ink)
 const smile=mood==='joy'||mood==='chat'
 at(look,-56,()=>{
  for(const d of [-1,1])at(d*13,d<0?0:.35,()=>{
   oval(d*7.2,4.2,smile?4.4:3.4,1.8,smile?'#eca69c93':'#edafa364')
   if(blink||mood==='purr')trace('M-3.1 .5 Q-.1 2.8 3.3 .2',1.94)
   else if(smile)trace('M-3 1 Q-.5 -3.7 3.2 1',2.02)
   else oval(.05,0,portrait?2.15:1.98,2.2,ink)
  })
  paint('M-7 5 Q-6 3.6 -3 3 Q0 -.7 3 2.5 Q7 3 7.5 5 Q7 8 0 8 Q-6 8 -7 5Z','#e8ac67',1.7)
  trace('M-4 5.1 Q0 5.6 4.6 5.2',1.15)
 })
}
function smooth(q){q=clamp(q);return q*q*(3-2*q)}
function paws(c,a,mode,t,hold=1,play=1){
 const {at,oval,line,path}=pen(c),{trace,paint}=nib(c,ink),s=a.species,body=s==='raccoon'?'#76695e':s==='panda'?'#6b4941':s==='collie'?base.snow:base[s],dog=s==='dog'||s==='pup'||s==='collie'
 if(s==='duck'&&mode!=='eat'&&mode!=='tea'){
  for(let d of [-1,1])at(d*24,-33,()=>paint('M-4 1 C-16 7 -6 22 4 15 Q10 11 4 3',body,1.95),d,d*(mode==='play'?.03-1.23*play:.03),1)
  return
 }
 if(mode==='tea'||mode==='eat'){
  const lift=Math.sin(t*(mode==='eat'?8:2.6))*1.65
  const reach=.65+.35*hold
  at(1,-10-(22-lift)*hold,()=>{
   c.save()
   c.scale(hold,hold)
   if(a.activity==='chew'&&s==='panda'){
    trace('M-14 4 Q4 2 24 -8',3.2,'#52643b')
    path('M-2 0 Q5 -10 29 -12 Q23 -4 -2 0 M6 -3 Q17 -6 33 2 Q21 5 6 -3 M-10 2 Q-19 -3 -30 -1 Q-21 6 -10 2','#91b065','#56633a',1.3)
   }else if(s==='otter'){
    paint('M-10 0 Q-9 -6 -4 -4 Q-1 -9 4 -5 Q11 -6 11 0 L4 7 L-4 7Z','#e98f72',1.84)
    trace('M-5 -2 L-1 5 M2 -3 L2 4 M7 -2 L4 4',1.22,'#ffdbab')
   }else if(mode==='tea'){
    paint('M11 -4 Q22 -8 20 .5 Q18 6 11 5','#fdf9ee',1.9)
    paint('M-14 -7 C-13 0 -15 13 -1 13 Q13 14 13 -7Z','#fcf5df',1.96)
    oval(-.5,-7,13.6,4.5,'#fdf5e2',ink,1.8);oval(-.5,-5.8,10.8,2.25,'#997357')
    trace('M-11 5 Q-2 9 10 5',1.24,'#b79063')
    at(-17,-13,()=>trace('M1 0 C-4 -5 4 -6 .2 -10',1.35,'#8b7864'),1,Math.sin(t)*.16)
   }else{
    paint('M-14 0 Q-11 -12 -1 -9 C7 -13 18 -1 13 5 Q10 9 -5 8 Q-14 7 -14 0Z','#edc98c',1.9)
    trace('M-6 -6 Q-2 -3 -2 0 M1 -7 Q5 -4 5 -.5',2.18,'#fff0cb')
    for(let j=0;j<3;j++){const f=(t*1.07+j*.33)%1;oval(8+j*3,6+f*18,1.18,1.1,'#ae7740')}
   }
   c.restore()
   for(let d of [-1,1])at(19*d*reach,0,()=>paint('M4 -2 C0 -8 -9 -7 -9 0 Q-9 7 4 6',body,2),d,0,1)
  })
  return
 }
 if(mode==='wipe'){
  at(-13,-30,()=>paint('M-2 2 Q-1 11 5 11 Q12 9 7 3',body,1.9))
  at(18,-30,()=>paint('M-6 1 Q-13 -10 -9 -19 Q-6 -25 -1 -23 Q4 -22 4 -15 L6 -4',body,2.12),1,Math.sin(t*6.5)*.2-.2)
  return
 }
 if(mode==='play'){
  for(let d of [-1,1])at(19*d,-29,()=>paint('M-4 0 C-6 12 -4 16 1 16 C7 16 8 9 6 3',body,1.92),d,d*(-.12+play*(-.98+Math.sin(t*6)*.24)),1)
  return
 }
 if(s==='bun'){trace('M-6 -10 Q-8 -2 -3 -2 M7 -10 Q8 -4 5 -2',1.65);return}
 if(isCat(s)&&s!=='tux'){
  trace('M-13 -16 Q-12 -6 -8 -2 Q-4 .7 -1 -3 L-2 -13 M1 -11 Q1 -3 3 -2 Q9 3 13 -14',1.99)
  trace('M-30 -22 l2 -3 M-32 -20 l2 -2 M26 -25 l1.5 2 M29 -26 l1.3 1.2',1.37)
  return
 }
 if(dog){
  if(s==='dog'||s==='collie'){
   paint('M-6 -21 Q-9 -11 -7 -5 Q-5 1 1 -1 Q5 -1 5 -7 L5 -19',body,1.98)
   paint('M5 -17 Q3 -6 7 -2 Q11 1 14 -2 Q17 -5 17 -18',body,1.96)
   trace('M-11 -23 l1 1 M-8 -25 l.8 2.4 M19 -45 l2 -.3 M-27 -37 l-2 1.7',1.44)
   return
  }
  pupForelegs(c)
  return
 }
 if(s==='squirrel'||s==='mouse'){
  at(1,-27,()=>{
   if(s==='squirrel'){
    paint('M-6 -1 Q-6 7 0 11 Q7 8 7 -1','#c28c54',1.8)
    paint('M-8 0 Q-7 -9 1 -6 Q8 -6 8 0 Q0 3 -8 0Z','#997558',1.6);trace('M0 -6 l2 -4',1.67)
   }
   for(let d of [-1,1])at(d*11,0,()=>paint('M4 -5 Q-2 -8 -8 -2 Q-9 3 -4 5 L4 4',body,1.93),d,0,1)
  })
 }else{
  for(let d of [-1,1])at(d*15,-26,()=>paint('M-5 0 Q-9 15 0 15 Q7 14 6 5',s==='raccoon'?'#756b60':body,2),d,-d*.23,1)
 }
}
export function animal(c,a,t,options={}){
 const s=a.species,k=scaleFor(a),id=hash(a.id),pose=options.pose,portrait=!!options.portrait
 const {at,oval}=pen(c),{trace,paint}=nib(c,ink)
 const stride=portrait?null:options.stride,human=s==='human',duck=s==='duck'
 const stand=stride?.standing
 const walk=!portrait&&(human||stand==null?a.moving||stride?.weight>.01:stand>.015)
 const curl=!portrait&&!human?Math.max(smooth((options.perch-.47)/.51)||0,smooth(stride?.curl??(a.state==='sleep'?1:0))):0
 const sleep=human?a.state==='sleep':curl>.76
 const dir=(!human&&!walk?stride?.restFacing:null)??stride?.facing??a.dir??1
 const g=walk&&(human||duck)?stridePose(s,k,dir,id,t,stride):null
 const v=t+(id%113)*.127,breath=portrait?0:Math.sin(v*2.32)
 const blink=!portrait&&(curl>.26||v%5.43>5.28||(v%16.29>10.27&&v%16.29<10.39))
 const bounce=smooth(stride?.play??(a.state==='play'?1:0)),play=bounce>.01
 const volley=options.receive, push=volley??0
 const dy=g?g.bob+breath*.21:breath*.84-(volley==null?Math.max(0,Math.sin(t*5.6))*5*bounce:0)
 if(s==='hermit'||s==='seal')return shoreAnimal(c,a,t,k,{...options,stride,portrait,sleep:curl,blink,play:bounce,breath})
 if(human&&sleep&&!portrait)return restChair(c,a,options,breath)
 if(!portrait&&!options.bath&&!options.noShadow){oval(.8,0,(31+8*curl)*k,7.8*k,'#60492c26');oval(0,1,21*k,4.4*k,'#64451d17')}
 if(human){
  if(a.id==='lang'){
   const palm=options.onGiftHand,cord=options.cord
   const child={...options,cord:cord?{...cord,x:cord.x/k,y:cord.y/k}:null,onGiftHand:palm?p=>palm({x:p.x*k,y:p.y*k}):null}
   at(0,0,()=>person(c,a,t,a.ball?breath*.3:dy,sleep||blink,child,g),k)
  }else person(c,a,t,dy,sleep||blink,options,g)
  return
 }
 if(curl>.01){
  if(options.perch>.02)at(0,-1,()=>oval(0,0,30,5,'#46362927'),options.perch)
  at(0,0,()=>sleeping(c,a,t,breath,curl,options.season,dir),k*dir,0,k)
  return
 }
 if(walk){
  if(duck)return walkingDuck(c,a,t,k,v,g,stride,blink,options.onRig)
  return trot(c,a,t,k,v,stride||{dx:dir,dy:0,distance:t*35},blink,amount=>{
   at(0,0,()=>paws(c,a,'idle',t),dir,0,amount)
  },options.season)
 }
 const eating=stride?.eat??(a.state==='eat'?1:0),tea=stride?.tea??(a.action?.includes('歇')?1:0)
 const mode=pose||(eating>.01?'eat':play?'play':a.action?.includes('眯起')?'purr':
   a.state==='chat'?'chat':portrait?'idle':tea>.01&&!duck?'tea':
   isCat(s)&&v%28>25.4?'wipe':s==='cat'&&v%17.3<2.2?'hello':'idle')
 const mood=mode==='purr'||mode==='wipe'?'purr':options.happy||mode==='play'?'joy':mode
 const age=stride?.age??0,free=!portrait&&mode==='idle'
 const sniff=free&&a.action==='闻闻花香'?smooth((age-.4)/.43)*(.7+.3*Math.cos(age*4.8)):0
 const stretch=free&&a.action?.includes('懒腰')?Math.sin(Math.PI*clamp((age-.19)/1.12))**2:0
 const drinking=free&&(a.action?.includes('水纹')||a.activity==='drink'||a.activity==='spring')?smooth((age-.42)/.68)*(.81+.19*Math.cos(v*2.2)):0
 const watch=free&&a.activity==='watch-fish'?smooth(age/.64)*(.44+.19*Math.sin(v*1.75)):0
 const dip=sniff+drinking+watch+push*.88
 const wipe=mode==='wipe'&&!pose?smooth(Math.min(v%28-25.4,28-v%28)/.35):1
 const hold=smooth(mode==='eat'?eating:mode==='tea'?tea:1)
 const bite=mode==='eat'?hold*(.54+.46*Math.sin(t*8-.52)):mode==='tea'?hold*(.54+.46*Math.sin(t*2.6-.52)):0
 const attention=stride?(stride.look??dir)*dir-1:0
 const glimpse=(options.look?.x||0)*dir*(a.dir||1)+attention*.56,chin=(options.look?.y||0)+bite*.77
 const tilt=glimpse*.085+.085*dip-.09*stretch+(portrait?0:mode==='purr'?.12:s==='dog'?.078+Math.sin(v*1.17)*.058:mode==='chat'?.048*Math.sin(v*3):Math.sin(v*1.44)*.017+(v%15>11?Math.sin((v%15-11)*Math.PI/4)*.115:0))
 at(0,0,()=>{
  if(!portrait)tail(c,s,v,mood==='purr'||mood==='joy')
  if(!portrait&&(mode==='hello'||mode==='purr'||mode==='chat'&&v%4<1.1)){
   const wob=.68+.088*Math.sin(5*v)
   at(-41,-60+breath,()=>trace('M1 2 Q-4 -4 -9 -3 M3 -5 Q-2 -11 -9 -12 M3 -12 Q0 -17 -5 -19',2.24),wob,-.1)
  }
  if((play&&s!=='pup')||s==='duck'){
   for(let d of [-1,1]){
    at(d*12+(d===1?push*6:0),-6.2+dy-(d===1?push*2:0),()=>{
     if(s==='duck')paint('M-6 -5 L-7 3 Q-7 7 2 6 Q13 5 7 1 L4 -4','#e5ac6d',1.97)
     else paint('M-6 -7 Q-11 6 0 6 Q11 6 6 -7',base[s],2.08)
    })
   }
  }
  at(0,dy,()=>{
   coat(c,s,{dir})
   const pitch=chin*2.3+dip*2.3
   // Aim the whole head from the base of the neck. Both ears and the
   // markings turn with the muzzle, even when watching the pointer.
   const yaw=(portrait?0:glimpse*.59+.045*Math.sin(v*1.29))*(1-.8*hold*(mode==='eat'||mode==='tea'))
   const hx=dip*2+3.1*Math.sin(yaw),hy=-43+breath*.37+bite*3.85+dip*6
   if(options.season&&!duck)neckBand(c,s,options.season,neckPose({x:hx,y:hy-14,tilt},{x:0,y:-25}))
   at(hx,hy,()=>{
    if(duck)at(0,43,()=>{
     duckCrown(c)
     at(0,pitch,()=>duckFace(c,mood,t,blink,1.3+glimpse*4,portrait))
    })
    else at(0,-14,()=>animalHead(c,s,yaw*dir,mood,blink,t,{
     portrait,pitch,join:Math.max(s==='otter'||s==='ferret'||s==='fawn'?.35:0,Math.abs(Math.sin(yaw))*.72),
     swing:.14*Math.sin(v*2.53),twitch:portrait?0:Math.sin(v*12)*.12*smooth((Math.cos(v*1.86)-.92)/.08)
    }),dir,0,1)
   },1,tilt,1)
   if(mode==='wipe'&&wipe<1){
    at(0,0,()=>paws(c,a,'wipe',t),1,0,Math.max(.01,wipe))
   }else paws(c,a,mode,t,hold,volley==null?bounce:bounce*(.36+.64*push))
  },1,0,1+breath*.007+.073*stretch-.038*dip)
 },k*dir,0,k)
}
