import {shellFan} from '../scenery/strand.js'
import {pen,clamp,INK} from './pen.js'
import {flower} from '../scenery/scenery.js'

export function keepsake(c,item){
 const {at,path,line,oval,box}=pen(c)
 if(item==='一枚粉贝壳'){
  at(0,0,()=>shellFan(c),1.14,-.15)
 }else if(item==='一粒海玻璃'){
  path('M-11 -5 Q-9 -11 -1 -10 Q11 -7 11 1 Q9 12 -5 9 Q-13 6 -11 -5Z','#8ad6c5','#467b76',1.85)
  path('M-8 -3 Q-6 -10 1 -7 L5 -3 L-5 0Z','#b9eee0',null)
  line('M-7 -4 Q-5 -7 -2 -7 M3 6 L6 4','#fffbea',1.9)
 }else if(item==='一片浮木'){
  path('M-14 0 L-7 -1 L-9 -7 Q-8 -11 -4 -8 L1 -4 L11 -9 Q16 -8 13 -3 L4 4 L-10 9Z','#dfb481',INK,1.8)
  line('M-9 4 Q2 0 7 -5 M-7 -5 L-5 -2','#a07451',1.25)
 }else if(item==='一朵小野花'){
  at(-2,18,()=>flower(c,0,4,2,1.21),1,.28)
 }else if(item==='一枚麦穗'){
  line('M-7 16 Q-2 -2 6 -21',INK,1.78)
  for(let k=0;k<3;k++)for(let d of [-1,1])oval((k-1)*2+5*d,3-k*7,3.8,7,'#f3ca79',INK,1.6,d*.88)
  oval(5,-19,3.5,6,'#f3ca79',INK,1.6,.32)
 }else if(item==='一颗彩珠'){
  oval(0,0,10,10,'#79bda8',INK,2.1)
  line('M-7 6 Q-2 -6 9 -2','#f9e5b5',3)
  oval(-4,-4.5,2.8,1.8,'#fff8e9')
 }else if(item==='一片心形叶'){
  path('M0 9 C-30 -6 -6 -21 0 -9 C11 -25 27 -6 0 9Z','#a7bd79',INK,1.9)
  line('M1 -4 Q-3 7 -2 15 M-6 -2 L0 3 L7 -3',INK,1.4)
 }else if(item==='一颗小石子'){
  path('M-12 3 Q-11 -10 -2 -9 C7 -12 14 -3 12 5 Q9 10 -6 9 Q-14 9 -12 3Z','#c3c0ad',INK,1.79)
  line('M-8 0 q2 -6 7 -6','#fff6dd',2)
 }else{
  box(-12,-15,24,30,2,'#fff7d7',INK,2.2)
  c.setLineDash([1.1,3.5]);box(-9,-12,18,24,1,null,'#a27a60',1.2);c.setLineDash([])
  path('M-1 6 Q-13 -2 -5 -6 Q-2 -7 0 -4 Q4 -9 7 -4 Q10 0 -1 6Z','#db937c',INK,1.4)
 }
}

export function gesture(c,a,t,meeting,draw){
 const {at}=pen(c)
 if(!meeting){draw({});return}
 const u=meeting.phase, amount=Math.sin(u*Math.PI),pulse=(Math.sin(u*11.5)+1)*.5
 let angle=.037*amount,dy=0,dx=0,pose=null
 if(a.species!=='human'){
  if(['蹭蹭伙伴','靠近伙伴','试着亲近','眯眼享受'].includes(a.action)){
   angle=.12*amount;dx=10*amount;pose='purr'
  }else if(['认真闻一闻','听风吹树叶','竖起耳朵','探头张望'].includes(a.action)){
   angle=.1*amount;dy=2.8*pulse*amount;pose='startle'
  }else if(a.action==='轻轻点头')dy=5*pulse*amount
  else if(a.action==='开心地转圈'||a.action==='招呼玩伴'){
   dy=-9*pulse*amount;angle=.11*amount*Math.sin(u*13);pose='play'
  }
 }
 at(dx*a.dir,dy,()=>draw({pose,gesture:amount,lean:angle*a.dir}),1,angle*a.dir,1)
}

export function passGift(c,a,t,meeting,depth,freeHand,hands){
 const {phase,partner:b,item}=meeting
 const v=clamp((phase-.24)/.44),u=v*v*(3-2*v)
 const arc=Math.sin(Math.PI*u)
 const start=hands?.get(a),end=hands?.get(b)
 const x0=a.x+(start?.x??24*freeHand(a)),x1=b.x+(end?.x??24*freeHand(b))
 const y0=a.y+(start?.y??(a.species==='human'?-53:-31)),y1=b.y+(end?.y??(b.species==='human'?-53:-31))
 const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u-arc*(38-Math.sin(t*5)*1.2)
 depth.paint(c,a.y+(b.y-a.y)*u,x,y,36,36,c=>{
  const {at,star,glow}=pen(c)
  at(x,y,()=>{
   glow(0,0,24,'#fff5be9e')
   keepsake(c,item)
   if(v>.91&&phase<.94){
    const size=5*(1+Math.sin(t*7)*.3)
    star(-17,-15,size,'#fff7d5');star(18,4,size*.75,'#fff7d5')
   }
  },Math.min(1,phase*11,(1-phase)*12),a.dir*(u-.5)*.7)
 })
}
