import {drift,berries} from './seasonalDetails.js'
import {pen,soft} from '../render/pen.js'
import {nib} from '../render/nib.js'

export function drawTrellis(c,season='spring'){
 const fall=season==='autumn',winter=season==='winter'
 const {at,oval}=pen(c),{paint,trace}=nib(c,soft,1.85)
 const bark='#bc8e61',wood='#efd1a5',green=fall||winter?'#865b45':'#566a46'
 const [sage,lime,mint]=fall?['#d98954','#efd281','#db986e']:season==='summer'?['#6e9b76','#adca77','#89b27b']:['#92b07a','#c2cd80','#abc48b']
 const leaf=(x,y,r,k,f)=>at(x,y,()=>{
  paint('M0 0 Q-11 -7 -3 -20 Q9 -15 5 -5 Q4 -2 0 0Z',f,1.38,green)
  trace('M0 0 Q-3 -7 -2 -14',1,green)
  trace('M2 -6 L3 -10',1.1,'#fff6c897')
 },k,r)
 function bells(x,y,k,r,mirror){
  at(x,y,()=>{
   trace('M0 0 Q14 1 15 15 Q16 24 11 31 M10 4 Q4 5 3 10 M15 13 Q22 12 23 17 M15 19 Q8 17 7 23',1.6,green)
   for(const [bx,by,br,size] of [[3,9,.37,.96],[23,16,-.39,1],[7,22,.23,.86],[11,31,.46,.73]])
    at(bx,by,()=>{
     oval(0,10,5,2.5,'#f4dfa3')
     paint('M-7 9 Q-5 7 -5 4 C-4 -2 4 -2 5 4 Q5 7 7 9 Q6 12 3 10 Q1 14 -2 10 Q-5 12 -7 9Z','#fffbed',1.32,'#796045')
     trace('M-3 4 L-4 7',1.35,'#decb9f')
     trace('M-2 1 L0 0 L2 1',1,green)
    },size,br)
  },k*mirror,r,k)
 }
 c.save()
 for(const d of [-1,1])at(94*d,0,()=>{
  oval(0,-1,20,5,'#72513929')
  paint('M-8 0 L-8 -78 L7 -78 Q9 -31 7 0Z',wood)
  paint('M3 -76 L7 -75 L6 -1 L3 -1Z','#d7aa7b',0)
  trace('M-4 -56 Q-6 -49 -4 -45 M0 -32 Q-1 -23 1 -17 M-4 -15 L-4 -7',1.2,bark)
  oval(-2,-38,1.4,2.6,bark)
  paint('M-10 -73 L-10 -81 L10 -81 L10 -73Z','#e4b684')
  oval(0,-77,1.53,1.53,soft)
 },d,0,1)
 const arch='M-102 -81 C-100 -153 94 -158 101 -81 L87 -81 C80 -139 -81 -135 -88 -81Z'
 paint(arch,wood)
 trace('M-89 -94 C-62 -145 76 -134 94 -86',1.42,bark)
 trace('M-67 -115 Q-52 -124 -32 -126 M-11 -129 Q6 -130 13 -129 M39 -124 Q58 -121 66 -115',2,'#fff0c8')
 trace('M-100 -21 C-66 -42 -122 -64 -90 -94 Q-69 -113 -48 -119 C-22 -129 -8 -108 18 -125 Q48 -145 71 -111 C82 -91 110 -96 90 -61 Q76 -41 103 -30',2.2,green)
 if(winter){
  const brush=pen(c)
  trace('M-87 -109 Q-60 -137 1 -137 Q64 -137 86 -110',8,'#98a6ac')
  trace('M-87 -109 Q-60 -137 1 -137 Q64 -137 86 -110',6,'#fffef7')
  for(const d of [-1,1]){
   for(const [x,y] of [[35,-135],[91,-90],[95,-3]])at(d*x,y,()=>drift(brush),x===91?.62:1)
   at(d*75,-111,()=>berries(brush),.97)
   at(d*95,-51,()=>berries(brush),.8)
  }
  c.restore()
  return
 }
 for(const [x,y,r,k,f] of [
  [-94,-26,-1.2,.83,mint],[-90,-40,.98,.78,lime],[-94,-51,-1.05,1,sage],[-99,-64,1,.87,mint],
  [-96,-77,-1.09,1.04,lime],[-89,-91,-.49,1.05,sage],[-85,-95,1.94,.91,mint],
  [-70,-108,-1.25,1.13,mint],[-67,-109,.42,.88,sage],[-55,-116,2.09,.9,lime],
  [-43,-121,-1.16,1.03,lime],[-32,-121,.5,1.04,mint],[-30,-120,-2.26,.91,sage],
  [-7,-119,-.89,1.08,sage],[-6,-119,1.98,.91,lime],[7,-120,.21,1.26,mint],
  [21,-127,1.15,1.14,lime],[33,-128,2.29,1,sage],[56,-125,-.33,.87,mint],
  [65,-116,1.13,1.09,sage],[73,-107,-1.53,1.05,lime],[83,-98,.77,1.16,mint],
  [88,-94,-2.05,1.1,sage],[96,-83,1.26,.91,lime],[94,-69,-.91,.95,mint],
  [88,-55,1.24,.98,sage],[88,-48,-1.22,.82,lime],[95,-36,1.02,.82,mint]
 ])leaf(x,y,r,k,f)
 if(fall){
  for(const [x,y] of [[-89,-95],[-57,-107],[-12,-116],[12,-123],[76,-102],[95,-76]])at(x,y,()=>berries(pen(c)))
  c.restore()
  return
 }
 bells(-89,-87,.79,.28,-1)
 bells(-62,-115,1,.08,1)
 bells(-8,-121,.84,-.18,-1)
 bells(55,-123,1.04,.14,-1)
 bells(83,-94,.95,-.25,-1)
 bells(98,-75,.71,-.14,1)
 for(const [x,y,k] of [[-94,-62,.53],[-76,-104,.68],[-27,-124,.48],[11,-125,.78],[62,-114,.58],[89,-83,.48],[88,-50,.48]])
  at(x,y,()=>{
   paint('M-5 -5 C-8 -14 6 -15 5 -6 C14 -10 15 3 8 3 C12 11 2 15 0 8 C-7 16 -14 8 -8 3 C-16 0 -13 -10 -5 -5Z','#f6bba0',1.8,'#945e45')
   oval(0,0,3,3,'#ffde82',soft,1.3)
  },k,x*.1)
 c.restore()
}
