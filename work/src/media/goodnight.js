import {pen,random} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {animal} from '../actors/cast.js'
import {paper} from '../scenery/ground.js'
import {people} from '../simulation/data.js'

// A keepsake print from the sleeping poses. Layout and ink are deterministic.
export function goodnight(){
 const el=document.createElement('canvas')
 el.width=1560;el.height=1056
 const c=el.getContext('2d'),{at,star,oval,glow,line}=pen(c),{paint,trace}=nib(c,'#4f3e30',3.1)
 const r=random(66745)
 let bg=c.createLinearGradient(0,0,350,1056)
 bg.addColorStop(0,'#f7efdb');bg.addColorStop(1,'#efe2c5')
 c.fillStyle=bg;c.fillRect(0,0,1560,1056)
 at(780,109,()=>{
  c.textAlign='center';c.fillStyle='#473833';c.textBaseline='middle'
  c.font='bold 56px "KaiTi","STKaiti","Microsoft YaHei",sans-serif'
  c.fillText('晚安，苔灯日和',0,3)
  at(-269,3,()=>{
   glow(0,2,96,'#ffe798bc')
   paint('M-7 -40 C-66 -27 -42 49 12 34 Q37 29 38 11 Q-11 25 -7 -40Z','#fbd583',3.75)
   trace('M-26 2 q4 5 8 1',3.58)
   star(22,-23,14,'#b78343');star(38,-6,6,'#ca9b51')
  })
  at(266,-1,()=>{
   paint('M-38 7 C-55 2 -47 -21 -29 -18 Q-26 -43 7 -29 Q24 -22 25 -9 C56 -12 55 14 37 13 Q3 18 -38 7Z','#fffbed',3)
   for(let d of [-1,1]){line('M'+(d*19)+' 14 v14','#ab8351',2);star(d*19,34,9,'#cf903b')}
  })
 })
 for(let d of [-1,1])at(d===-1?0:1560,60,()=>{
  trace('M-10 -36 Q175 129 418 23',2.9,'#a78c65')
  for(let i=0;i<7;i++){
   const u=(i+.85)/8,x=-10*(1-u)*(1-u)+350*u*(1-u)+418*u*u,y=-36*(1-u)*(1-u)+258*u*(1-u)+23*u*u
   glow(x,y+10,42,'#ffe180')
   if(i%2)star(x,y+7,15,'#bb8139')
   else oval(x,y+10,7.8,11,'#ffeba5','#805d3d',2.5,.21-i*.07)
  }
 },-d,0,1)
 const order=[0,1,4,2,3,5,6,7,8,9,10,11]
 for(let i=0;i<12;i++){
  const who=people[order[i]],col=i%4,row=Math.floor(i/4)
  const x=253+351*col,y=362+263*row
  c.fillStyle='#604e3d';c.textAlign='center';c.font='600 27px "KaiTi","Microsoft YaHei",sans-serif';c.fillText(who.name,x,y+58)
  const k=({mouse:2.81,duck:2.9,bear:2.18,squirrel:2.55})[who.species]||2.43
  at(x,y,()=>animal(c,{...who,state:'sleep',dir:col<2?1:-1,action:''},1.1),k)
 }
 for(let i=0;i<40;i++){
  const x=r()*1474+43,y=190+r()*811
  if([253,604,955,1306].some(v=>Math.abs(x-v)<145))continue
  star(x,y,5+r()*7,i%2?'#c29b67':'#fffdf0')
 }
 c.fillStyle=c.createPattern(paper(),'repeat');c.fillRect(0,0,1560,1056)
 return el.toDataURL()
}
