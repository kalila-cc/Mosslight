import {waterline} from '../simulation/coast.js'
import {pen,clamp,random} from '../render/pen.js'
import {shoreLife,waveFront} from './shoreLife.js'
export {flyingGulls} from './shoreLife.js'
import {openSea} from '../regions/art/channel.js'
import {drawJetty,drawFerry} from './jetty.js'

// Three curling wave fronts sharing a tide but out of phase along the
// shore. Sample in world coordinates so dragging the view never moves surf.
const rng=random(774221)
const silk=Array.from({length:510},()=>[rng()*2000,rng()*4230-830,rng()*13,rng()])
function breakers(c,t,top,bottom,night){
 const {oval}=pen(c)
 const a=Math.floor((top-24)/4)*4,b=Math.ceil((bottom+24)/4)*4
 const tint=night>.48?'#d7fff9':'#fffff6'
 const line=(y,shift)=>waveFront(t,y,shift)
 for(const shift of [96,35,-8]){
  const p=new Path2D(),f=new Path2D()
  // Anchor the dashed foam paths so vertical panning never resets a dash.
  for(let y=shift<0?a:Math.min(-900,a);y<=b;y+=4){
   const d=line(y,shift)
   if(y>=a)p.lineTo(d,y)
   f.lineTo(d,y)
  }
  for(let y=b;y>=a;y-=4){
   const d=9+5*Math.cos(y*.087-t)+4*Math.sin(y*.036+t)
   p.lineTo(line(y,shift)+d,y)
  }
  p.closePath()
  c.fillStyle=shift<0?'#fffef4b8':shift<50?'#ffffff57':'#e7fff545'
  c.fill(p)
  c.strokeStyle=shift<0?tint:'#fbffef9f';c.lineWidth=shift<0?2.9:1.65
  c.setLineDash(shift<0?[]:[63,8,14,27,51,53,8,22]);c.lineDashOffset=t*4
  c.stroke(f)
 }
 c.setLineDash([]);c.lineDashOffset=0
 for(let j=Math.floor(a/24);j<=Math.ceil(b/24);j++){
  const k=Math.sin(j*3.573+t*.68)
  const y=j*24+6*k,x=line(y,-8),d=1.68+1.23*k
  oval(x-6,y,d,d*.9,'#fffffff2');oval(x+7,y+3,d*1.15,d,'#fffefac9')
  if(k>.15)oval(x-10,y+5,1.47,1.31,'#fffdfa')
  if(k<-.18)oval(x+21,y+7,2.2,1.73,null,'#fffef8d9',1.3)
 }
}
function shoal(c,t,x,y,angle){
 const {at,path}=pen(c)
 for(let i=0;i<5;i++)at(x+29*(i-2)+11*Math.cos(i*7)+Math.sin(t*1.7+i)*6,y+Math.cos(3.78*i)*18,()=>{
  path('M-9 0 Q-7 -6 4 -2 L9 -5 L8 0 L10 4 L4 2 Q-5 5 -9 0','#226c7a42',null)
 },1+.2*Math.sin(i),angle+.16*Math.cos(t*4+i),1.2)
}
export function surf(c,time,weather,left,top,right,bottom,actors){
 const night=clamp(1-weather.daylight+weather.dusk*.26),wet=['storm','rain'].includes(weather.kind)
 const {oval,line,at,star}=pen(c),t=time*.83
 c.save()
 if(left<5770)breakers(c,t,top,bottom,night)
 for(const [d,y,a,s] of silk){
  if(y<top-15||y>bottom+15)continue
  const x=5530+d+Math.sin(t*.84+a)*8
  if(x<left-30||x>right+30||x<waterline(y)+64)continue
  const shine=clamp(.5+.5*Math.sin(t*1.54+a))**3
  if(shine<.06)continue
  c.globalAlpha=shine*(wet?.42:.9)
  oval(x,y,s*13+4,1.4,'#fffef2')
  oval(x-9,y+4,5,1.12,'#f2fffb')
  if(s>.73&&!wet)star(x+5,y,3+shine*5,night>.6?'#b4fffb':'#fffbe3')
 }
 c.globalAlpha=1
 if(!wet){
  for(let i=0;i<3;i++){
   const k=t*.083+i*2.4,y=833+i*465+Math.sin(k)*70,x=5995+317*Math.cos(k)
   if(x<right+150&&x>left-150&&y>top-50&&y<bottom+50)shoal(c,t,x,y,Math.atan2(-70*Math.cos(k),317*Math.sin(k)))
  }
 }
 const v=weather.ferry
 if(v&&v.x>left-320&&v.x<right+320&&v.y>top-180&&v.y<bottom+200){
  openSea(c,time,weather,{left,top,right,bottom})
  drawFerry(c,time,weather)
 }
 if(top<1590&&bottom>1170&&right>5320&&left<5870)drawJetty(c,time,weather)
 if(actors.some(a=>a.action==='向小船挥手'||a.action==='朝小船打招呼')){
  at(5753,1203,()=>{
   line('M-6 -3 L-8 -9 M1 -4 L5 -12 M7 1 L14 -3','#a0663f',2.1)
   star(19,5,5,'#fff7ad')
  },1+.12*Math.sin(t*6))
 }
 shoreLife(c,time,actors,wet||night>.79,left,top,right,bottom)
 c.restore()
}
