import {pen,random,clamp,INK,soft} from '../../render/pen.js'
import {paintBird} from '../../scenery/gull.js'
import {smooth,seaSpan} from '../fairway.js'

const colors={
 spring:['#67aebb','#81c6c6','#75bdc1'],summer:['#54adbb','#76cccb','#65bac4'],
 autumn:['#6aaeb9','#89c7be','#72b5bd'],winter:['#78aabb','#99c5cc','#81b4c5']
}
const r=random(8293)
const swells=Array.from({length:975},()=>[r()*seaSpan,-815+r()*1130,.4+r()*1.4,r()*19])
const foam=Array.from({length:1620},()=>[r()*seaSpan,-825+r()*1110,r()*40,r()])
function buoy(c,t,night,green){
 const {at,oval,line,path,glow}=pen(c)
 const color=green?'#60a596':'#e08162',light=green?'#cefe8f':'#ffe17f'
 oval(0,0,39,8,'#42727855')
 for(let j=0;j<2;j++){
  const u=(t*.44+j*.5)%1
  c.save();c.globalAlpha*=1-u
  oval(0,0,26+u*26,6+u*6,null,'#f5fff0',2)
  c.restore()
 }
 at(0,-3+Math.sin(t*2.3)*2,()=>{
  path('M-13 -5L-7 -40L7 -40L13 -5Z','#fbefd9',soft,1.9)
  path('M-12 -13L-10 -22H10L12 -12Z',color,soft,1.6)
  path('M-11 -40Q-1 -45 10 -40L10 -36H-10Z',color)
  path('M-22 -7Q-1 -13 20 -8 L23 -3 Q21 5 12 5Q-2 8 -21 3Z',color,INK,2)
  oval(0,-47,5,6,light,INK,2)
  line('M-17 -4Q-9 -6 -1 -5 M-8 -17l1 -1','#fff7cd',2.4)
  if(night)glow(0,-47,33+13*Math.sin(t*2.45),light+'ce')
 },1,.084*Math.sin(t*1.72))
 line('M-27 1 Q-12 7 -3 5M2 5Q18 6 23 1','#fff9dc',2.23)
}
function school(c,t,x,y,dir){
 const {path,line,at}=pen(c)
 for(let i=0;i<9;i++){
  const u=t*.78+i*.71
  const v=dir*(i%3*53+Math.sin(u)*21-84)
  at(x+v+47*Math.sin(t*.66),y+Math.sin(i*5.44)*42+21*Math.cos(u),()=>{
   path('M-11 -1Q-6 -8 8 -2 L15 -6L14 0 L16 6L8 2Q-7 8 -11 -1Z','#3578827e',null)
   line('M-6 -2l5 -1','#dbf4d9ac',1.4)
  },-dir*(1+i%3*.14),.32*Math.sin(u*4.2)+.12,.77)
 }
}
// One continuous strip in crossing coordinates, shared by both coastal
// projections. Colours ease in only after the real shoreline has receded.
export function openSea(c,t,sky,view){
 const v=sky.ferry
 if(!v?.following||v.gap<575)return
 const {x,y,along,gap,dir,port}=v
 const {left,top,right,bottom}=view
 const {line,star,at,oval,glow,path}=pen(c)
 const night=sky.daylight<.37,rain=sky.kind==='storm'||sky.kind==='rain'
 const [deep,sea,aqua]=colors[sky.season]
 const origin=x-along,lo=left-origin,hi=right-origin
 const ceiling=top-port.berthY,floor=bottom-port.berthY
 const canSee=(a,b,k)=>a>lo-k&&a<hi+k&&b>ceiling-k*.55&&b<floor+k*.55
 const fade=smooth((gap-575)/765)
 // The night glow belongs to the island shallows. Let it grow towards
 // that coast without revealing the switch between the two local maps.
 const phosphor=night&&sky.seaGlow?smooth((along/seaSpan-.5)/.23):0
 c.save()
 c.translate(origin,port.berthY)
 const grad=c.createLinearGradient(0,-631,0,180)
 grad.addColorStop(0,deep);grad.addColorStop(.66,sea);grad.addColorStop(1,aqua)
 c.globalAlpha=fade
 c.fillStyle=grad;c.fillRect(lo-3,ceiling-3,hi-lo+6,floor-ceiling+6)
 for(const [a,b,k,u] of swells){
  if(!canSee(a,b,148))continue
  const roll=Math.cos(t*.84+u),s=.78+.16*roll
  at(a+roll*5,b+3*Math.sin(u+t*.69),()=>{
   if(u<7){
    path('M-75 -1Q-51 -11 -25 -8Q-2 -4 17 -9Q42 -13 66 -6Q83 -3 60 1Q32 8 19 5Q1 6 -21 10Q-45 13 -75 -1Z',u<3?'#e8ffdc17':'#256e8714',null)
   }
   if(u>=5&&u<13)line('M-29 0 Q-15 -3 -7 -1 T18 -1M25 -2l8 1',u<10?'#f1ffeb81':'#3f889d60',1.7)
   if(u>=13)line('M-14 .3Q-2 3 10 -1',u>15?'#e1fcec73':'#356f8b42',1.22)
  },k*s,.063*Math.cos(u*.58),s)
 }
 for(const [a,b,phase,k] of foam){
  if(!canSee(a,b,27))continue
  const gleam=Math.max(0,Math.sin(t*(1+k)+phase))**4
  if(gleam<.1)continue
  c.globalAlpha=gleam*fade*(rain?.34:.78)
  oval(a,b,2+k*11,1.16,'#ffffec')
  if(phosphor>0){
   c.save()
   c.globalAlpha*=phosphor
   glow(a,b,17,'#76e7f9db')
   oval(a,b,2+k*11,1.16,'#b6fff2')
   c.restore()
  }
  if(!rain&&k>.76)star(a+4,b-2,k*6,night?'#a4fffe':'#fffddd')
 }
 c.globalAlpha=fade
 for(const [x,y,k] of [[1425,-136,0],[2568,-465,1],[5103,-92,0],[6004,-441,1]]){
  if(canSee(x,y,120))at(x,y,()=>buoy(c,t+x,night,k))
 }
 for(const [i,a] of [1914,3549,4520,5531].entries()){
  const b=i%2?-79:-517
  if(canSee(a,b,250))school(c,t+13*i,a,b,i%2?-1:1)
 }
 // A pair of gulls keeps pace for a little while before gliding away.
 if(!night&&!rain&&sky.kind!=='snow'){
  const u=dir>0?along:seaSpan-along
  for(let i=0;i<2;i++){
   const f=clamp((u-1630-391*i)/3860)
   if(f<=0||f>=1)continue
   const a=along+dir*(397*Math.sin(4.7*f-2.41)+53-68*i)
   const b=y-port.berthY-156-32*i-202*(1-Math.sin(Math.PI*f))+11*Math.sin(t*1.07+i)
   const power=.54+.46*Math.sin(2.47*t+i)
   const alpha=smooth(f*6)*smooth((1-f)*6)
   oval(a,b+140,18,5,'#32647820')
   paintBird(c,{x:a,y:b+112,h:112,k:1.06-i*.15,dir,alpha,phase:t,offset:0,spread:1,step:0,crouch:0,
    pitch:-.075+.037*Math.sin(t*1.26+i),beat:t*10.5+i*2.3,power,flight:{stage:'glide'}})
  }
 }
 c.restore()
}
