// Four sketches using exactly the same animal poses as the world renderer.
import {animal} from '../actors/cast.js'
import {people} from '../simulation/data.js'
import {pen} from '../render/pen.js'
import {paper} from '../scenery/ground.js'
import {nib} from '../render/nib.js'
export function folio(el,t=1.4,loop=0){
 el.width=1200;el.height=904
 const c=el.getContext('2d'),{at,oval}=pen(c),{trace}=nib(c,'#3a2a23')
 const grain=c.createPattern(paper(),'repeat')
 function frame(col,row,i,dir,pose,scale,fill){
  const dx=col*600,dy=row*452
  c.save();c.translate(dx,dy)
  c.fillStyle=fill;c.fillRect(0,0,600,452)
  const a={...people[i],state:'idle',dir,action:''}
  const angle=loop*Math.PI*2,turn=Math.sin(angle),wave=1-Math.cos(angle)
  const look={x:(i===2?-1:1)*turn*.8,y:Math.sin(2*angle)*.4}
  if(i===0&&loop>.24&&loop<.48)pose='wipe'
  if(i===1&&loop>.47&&loop<.71)pose='purr'
  if(i===2&&loop>.63&&loop<.91)pose='startle'
  const hop=i===2&&loop>.65&&loop<.9?Math.abs(Math.sin((loop-.65)*8*Math.PI))*17:0
  at(i===0?291:i===1?282:297,382-hop,()=>animal(c,a,t,{pose,look}),scale)
  if(i===2&&hop>1)at(408,235,()=>trace('M-1 2 l14 -12 M7 12 l15 -3',5.2),hop*.065)
  if(i===4&&loop>0){
   for(let s=0;s<2;s++){
    let z=(loop*3+s*.47)%1
    c.globalAlpha=Math.sin(Math.PI*z)*.45
    oval(349+12*Math.sin(z*4+s),201-74*z,5-2*z,5-2*z,null,'#9d7954',2)
   }
   c.globalAlpha=1
  }
  if(i===1)at(123,125,()=>trace('M-18 1 C-33 -29 -8 -38 -3 -16 C6 -33 29 -17 3 2 L-7 10 L-18 1',4.6),1+wave*.077,-.16+Math.sin(t*3)*.08)
  if(i===4)at(151,97,()=>trace('M-21 5 L16 -24 M-9 17 L24 -7 M-17 -11 L8 14 M-3 -26 L21 2',5.4),.92,Math.sin(t*1.8)*.09)
  c.restore()
 }
 frame(0,0,0,-1,'hello',3.16,'#eee5d0')
 frame(1,0,1,-1,'idle',3.32,'#f5ecd8')
 frame(0,1,4,-1,'tea',3.46,'#f4ead8')
 frame(1,1,2,1,'idle',3.27,'#ece2ca')
 c.fillStyle=grain;c.fillRect(0,0,1200,904)
 return el
}
