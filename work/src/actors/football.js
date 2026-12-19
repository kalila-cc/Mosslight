import {pen,clamp,tau} from '../render/pen.js'

// The animation and the path of the ball share a clock from the simulation.
// No partner means keep-ups over the instep. With a partner the ball rolls
// back from their paws. In both cases it starts and finishes in the hand.
export function footwork(a){
 const b=a.ball
 if(!b)return null
 const sign=Math.sign(b.x-a.x)||1
 const partner=!!b.friend,release=.48,finish=.55
 const span=Math.max(1,b.duration-release-finish)
 const cycles=Math.max(2,Math.round(span/(partner?1.64:.88)))
 const phase=clamp((b.time-release)/span)*cycles
 const u=phase%1,arc=4*u*(1-u)
 const ready=clamp(Math.min(b.time/release,(b.duration-b.time)/finish))
 const approach=1-ready*ready, reach=partner?2*Math.min(u,1-u):0
 const pass=reach*(1.38-.38*reach)
 // Load the thigh, then extend the lower leg on the beat. The last
 // contact flicks the ball back up to the hand.
 const beat=(b.time-release)*cycles/span
 const offset=(beat-clamp(Math.round(beat),0,cycles))*span/cycles
 const strike=Math.exp(-((offset-.04)**2)/.012)
 const load=Math.exp(-((offset+.15)**2)/.011)
 const ground=a.y+3+pass*(b.y-a.y)
 const near=sign*(24-6*approach+arc*3*(partner?0:1))
 const dx=near+(b.x-a.x-sign*23-near)*pass
 const rise=partner?Math.abs(Math.sin(reach*6.28))*(1-reach)*6:arc*(35+6*Math.cos(Math.PI*phase))
 const height=10+rise+(partner?0:4*strike)+approach*22
 const receive=partner?Math.exp(-((u-.5)**2)/.006):0
 return {x:a.x+dx,y:ground-height,ground,height,sign,load,strike,approach,receive,
  spin:sign*(phase*(partner?.7:2.1)+pass*6),lift:5*strike+4*load,
  swing:14.3*strike-9.6*load,lean:.06*load-.076*strike}
}
export function football(c,b){
 const {oval,at,path,line}=pen(c),sky=clamp((b.height-10)/42)
 oval(b.x,b.ground,10-sky*3,3-sky,'rgba(125,81,37,'+(.26-sky*.17)+')')
 const edge='#785037',orange='#f0975e',teal='#739d96'
 at(b.x,b.y,()=>{
  oval(0,0,10.4,10.4,'#fff2d8')
  c.save();c.beginPath();c.arc(0,0,10.35,0,tau);c.clip()
  path('M-7 -4 L-2 -5 L1 -1 L-2 3 L-7 2Z',teal,edge,1)
  path('M4 3 L9 1 L12 5 L8 10 L4 8Z M-4 -10 L2 -13 L6 -9 L3 -6 L-1 -7Z',orange,edge,1)
  line('M-7 -4 L-11 -6 M-2 -5 L-1 -7 M1 -1 L4 3 M-2 3 L-1 8 L4 8 M-7 2 L-10 5 M-1 8 L-5 11 M9 1 L8 -5 L3 -6 M8 -5 L11 -7',edge,.8)
  c.restore();oval(0,0,10.4,10.4,null,'#5e402f',1.67)
 },1,b.spin)
 oval(b.x-4,b.y-5,2.6,1.4,'#fffefa9f',null,0,-.6)
}

// The support foot keeps its own lateral side while the other shoe tips
// under the ball. Keep this in rig units, before the figure is scaled.
export function kickingFoot(d,dir,view,ball){
 const swing=d===-ball.sign
 const along=swing?1+ball.swing:-3.2
 const ground=-2.35*d*view.dx+along*.04
 const lift=swing?ball.lift:0
 return {side:d*dir,x:dir*(8.6*d*view.front+along*view.dx),ground,
  y:ground-lift,lift,angle:swing?dir*ball.sign*(ball.load*.42-ball.strike*.26):0}
}
