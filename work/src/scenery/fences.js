import {pen,random} from '../render/pen.js'
import {drift,maple,berries} from './seasonalDetails.js'
import {vine} from './gardenProps.js'

const ink='#74533e',grain='#b48054',posts=['#eac397','#efc994','#e9ba89','#f2d2a3']
const slats=[
 'M-9 -2 Q-10 -22 -9 -41 Q-8 -47 -2 -49 Q3 -52 9 -45 Q11 -28 9 -3 Q6 1 -9 -2Z',
 'M-9 -2 Q-11 -27 -9 -40 C-9 -53 10 -51 10 -41 L9 -2 Q2 .2 -9 -2Z',
 'M-9 -2 L-10 -39 Q-10 -44 -6 -46 Q3 -49 8 -45 Q11 -43 9 -34 L9 -3 Q4 0 -9 -2Z',
 'M-9 -1 Q-8 -19 -10 -40 Q-10 -46 -3 -48 L2 -49 Q11 -48 9 -40 Q8 -20 10 -3 Q3 1 -9 -1Z'
]

// A lightly bowed rail between two ground contacts. Draw the lower rail
// first so that it falls behind the upper one as the fence turns away.
function beam({line},a,b,height,sag,width=8.4){
 const [x,y]=a,[u,v]=b
 const d='M'+x+' '+(y-height)+' Q'+[(x+u)*.5,(y+v)*.5-height+2*sag,u,v-height]
 line(d,ink,width+3)
 line(d,'#c7986b',width)
 line(d,'#e8bf8c',width*.67)
}

function post(g,x,y,season,r){
 const {path,line,oval,at}=g
 const h=49+r()*7
 at(x,y,()=>{
  oval(.8,-1,15,4,'#845c342b')
  path('M-10 -48 Q-8 -24 -10 -5 Q-10 3 9 -1 Q11 -17 10 -48Z','#d7a978',ink,1.75)
  path('M5 -46 Q6 -24 4 -2 L9 -2 L9 -46Z','#bc8354a1',null)
  line('M-5 -41 Q-4 -36 -5 -24 M-5 -20 v7','#f9dfb2',1.9)
  line('M2 -21 q-2 4 0 10',grain,1.15)
  oval(0,-48,10.3,4.6,'#f8dbac',ink,1.73)
  oval(.4,-48,5.3,2,null,grain,1.2)
  for(const p of [-31,-13])oval(.5,p,1.65,1.5,ink)
  if(season==='winter')at(.4,-49,()=>drift(g),.56,0,.66)
 },1,(r()-.5)*.055,h/52)
}

function picket(g,x,y,h,k,tilt,profile,season,r){
 const {path,line,oval,at}=g
 oval(x+1,y-.3,13,3.1,'#91653b24')
 at(x,y,()=>{
  path(slats[profile],posts[Math.floor(r()*posts.length)],ink,1.55)
  line('M-5 -39 Q-6 -25 -5 -9','#ffedc3',1.76)
  line('M6 -34 Q5 -21 6 -6','#bd835b8f',1.25)
  const mark=r()
  if(mark<.26){
   oval(1.3,-22,1.75,3,null,grain,1.11,.1)
   line('M-1 -30 Q-4 -24 -1 -17',grain,1.03)
  }else if(mark<.58)line('M2 -27 q-1 6 0 10 M0 -25 v3',grain,1.13)
  for(const n of [-30,-12])oval(.5,n/h,1.6,1.54,ink)
  // Consume the same detail seed in all seasons; the wood never moves.
  const snow=random((r()*0xffffffff)>>>0)
  if(season==='winter'&&snow()<.78){
   at(snow()*4-2,profile===2?-45:-47.5,()=>drift(g),.34+snow()*.22,0,.33+snow()*.34)
  }
 },k,tilt,h)
}

function accent(g,x,y,side,season,r){
 const petals=r()<.5?'#f3a384':'#fff9df'
 const {at,line,oval}=g
 at(x,y,()=>{
  if(season==='winter'){
   line('M-6 -3 Q0 11 17 6 L23 10',ink,1.46)
   at(17,7,()=>berries(g),.75,.29)
   oval(6,4,5.7,2.65,'#8b9e78','#626e53',1.06,.53)
  }else if(season==='autumn'){
   line('M-6 -5 Q-3 9 16 9',ink,1.44)
   at(3,1,()=>maple(g,'#efbb62'),.77,-.62)
   at(16,8,()=>maple(g),.61,1.6)
  }else vine(g,petals)
 },side,0,1)
}

// Keep the gate closed over the animal enclosure. The two halves meet
// beneath the arch, each with its own diagonal brace.
function gate(g,a,b,side,season,r){
 const [outer,inner]=side<0?[a,b]:[b,a]
 const [x,y]=outer,[u,v]=inner
 beam(g,[x,y+18],[u,v-2],32,0,6)
 for(let i=1;i<=3;i++){
  const t=i===3?.88:i*.30
  picket(g,x+(u-x)*t,y+(v-y)*t,.76+.13*t,1.01,0,1,season,r)
 }
 // The left half is nearer the camera and paints the latch last.
 if(side<0)g.at(u,v-26,()=>{
  g.oval(0,0,13.4,12.4,'#efc080',ink,1.68)
  g.oval(0,0,10.2,9,'#fff1c7',grain,1.25)
  g.path('M0 4 Q-8 4 -7 -4 Q-1 -4 0 1 Q2 -5 7 -5 Q8 3 0 4Z','#98b07c','#637854',1.25)
 },1,-.055)
}

export function fence(c,type,v,seed,season,span){
 const g=pen(c),{at,oval}=g,r=random(seed)
 const half=v*18,kink=3.4+r()*1.55
 const {a,b}=span||{a:[-half+5,kink],b:[half-5,-kink]}
 const [x,y]=a,[u,z]=b,side=type==='sideRail',sag=1.3+r()*2.1
 const tx=t=>x+(u-x)*t,ty=t=>y+(z-y)*t+sag*4*t*(1-t)
 for(const h of [12,30])beam(g,a,span?.abut?[u-9,z]:b,h,sag,side?7.6:8.4)
 if(span?.gate)return gate(g,a,b,span.gate,season,r)
 if(side){
  if(span.start)post(g,x,y,season,r)
  if(Math.abs(u-x)>46)picket(g,tx(.49),ty(.49),.88+r()*.08,.84,(r()-.5)*.09,1,season,r)
  post(g,u,z,season,r)
  if(seed%4===0)accent(g,u,z-31,-v,season,r)
  if(season==='winter'&&span.end)at(u,z-1,()=>drift(g),.93,0,.55)
  return
 }
 // Long paddock runs share their corner posts with the side rails.
 const count=span?Math.max(2,Math.round((u-x)/34)-1):v
 const profile=Math.floor(r()*slats.length)
 for(let i=0;i<count;i++){
  const t=(i+(span?1:.5)+(r()-.5)*.19)/(count+(span?1:0))
  const x=tx(t),y=ty(t)+(r()-.5)*2.7
  const h=.86+.12*r()+.09*Math.cos(t*Math.PI*2)
  const k=.91+r()*.21,tilt=(r()-.5)*.164
  const shape=r()<.74?profile:(profile+1)%slats.length
  picket(g,x,y,h,k,tilt,shape,season,r)
  if(i===0&&seed%3===0)accent(g,x,y-33,1,season,r)
 }
 if(span?.post)post(g,x,y,season,r)
 if(season==='winter'){
  const t=.32+r()*.4
  if(r()<.72)at(tx(t),ty(t)-1,()=>drift(g),.59+r()*.46,0,.48)
 }else if(seed%3===1)for(const dx of [-4,3,7])oval(tx(.65)+dx,ty(.65)-3,2,5,'#8a9d70',null,0,dx*.15)
}
