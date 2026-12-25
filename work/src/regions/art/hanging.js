import {brush,ink,oak,shade,milk,rust,lagoon,pine,gold,pink} from './brush.js'
import {pen,tau} from '../../render/pen.js'
import {sway} from '../../scenery/breeze.js'
import {bellPose} from '../bells.js'

export function towerBell(hang,v){
 if(v===2){
  hang(0,-98,[-32,-3,32,77],bridgeChimes,true)
  return
 }
 hang(0,-98,[-30,-3,30,86],(c,air,sky,o,site)=>{
  const {at,oval,path,line}=pen(c)
  const {rock,clapper}=o?.ring||bellPose(air.time,sky,{x:0,y:98,k:1,v})
  at(0,0,()=>{
   line('M0 0V15',ink,3.17)
   oval(0,9,3.7,3.91,gold,ink,1.8)
   at(0,20,()=>{
    line('M0 27V35 Q-7 43 -2 50 Q4 55 0 61',shade,3.33)
    oval(0,32,6.7,7.3,shade,ink,1.73)
    oval(0,60,2.46,2.58,oak,ink,1.3)
   },1,clapper)
   path('M-21 51Q-13 42 -14 26Q-14 12 0 10Q14 12 14 26Q13 42 22 51Q0 57 -21 51Z',gold,ink,2.18)
   path('M6 13 Q13 18 13 29 Q13 40 19 50 L10 51 Q7 32 6 13Z','#d4904e85',null)
   line('M-14 44Q-3 47 15 44',shade,1.83)
   line('M-7 21Q-10 28 -9 34',milk,2.7)
  },1,rock)
 },true)
}

function bridgeChimes(c,air){
 const {at,oval,shell,line}=brush(c)
 for(const [d,len] of [[-1,47],[1,43],[0,62]]){
  const turn=sway(air,2.87,d*.28)*.102+sway(air,3.3,d*1.57)*(d?.011:.091)
  at(d*15,0,()=>{
   line('M0 0V'+len,shade,1.62)
   oval(0,8,2.35,2.51,oak,ink,1.25)
   oval(0,len-11,2.6,2.8,d?milk:gold,ink,1.08)
   shell(0,len,d?.45:.58,d*.18+.27*sway(air,3.44,d),d?pink:'#94cabb')
  },1,-turn)
 }
}

// Each segment is attached to the endpoint of the previous one, with a
// little lag down the line. The upper shells can never slip off the cord.
export function shellString(hang,side){
 hang(145*side,-110,[-25,-5,25,65],(c,air)=>{
  const {oval,line,shell}=brush(c)
  oval(0,0,2.68,2.85,gold,ink,1.47)
  for(let i=0;i<3;i++){
   const len=i?18:14
   const angle=-.217*sway(air,2.56,side*.27-i*.49)
   c.save();c.rotate(angle)
   line('M0 1V'+len,shade,1.43)
   oval(0,len-9,1.78,1.92,milk,ink,.97)
   c.restore()
   c.translate(-len*Math.sin(angle),len*Math.cos(angle))
   shell(0,0,.56,angle-.42+i*.47,i===1?lagoon:pink)
  }
 })
}

export function lantern(hang,x,y,k){
 hang(x,y-31*k,[-22,-5,22,53],(c,air,sky)=>{
  const {line,path,oval}=pen(c)
  const lit=sky.daylight<.44
  c.scale(k,k)
  oval(0,0,2.9,2.7,oak,ink,1.34)
  c.rotate(-.108*sway(air,2.37))
  c.translate(0,31)
  line('M0 -31L0 -19 M-9 -10Q-6 -26 0 -22Q6 -24 10 -9',ink,2.16)
  path('M-12 -7Q-9 -15 11 -8L8 10L-9 10Z',lit?'#ffe9a8':gold,ink,1.98)
  path('M-14 -6Q-1 -19 13 -7L14 -4H-14Z',pine,ink,1.89)
  path('M-9 8L9 8Q16 13 10 15L-9 15Q-14 12 -9 8Z',shade,ink,1.79)
  line('M-5 -2L-4 5',milk,2.19)
  if(lit)oval(2,3,2.3,3.76,milk)
 })
}

// The arrow yaws in the horizontal plane. The cup assembly is split by
// depth at the spindle, so the rear arm passes behind the wooden post.
export function vane(hang){
 hang(-1,-136,[-71,-38,74,37],(c,air)=>{
  const {path,oval,line}=pen(c)
  const yaw=.53*Math.sin(.38*air.time)+.23*Math.sin(air.phase)*air.speed
  c.save()
  c.transform(Math.cos(yaw),.36*Math.sin(yaw),0,1,0,0)
  path('M-60 1L-33 -15L-33 -3L32 -4L51 -18L65 -18L57 -1L67 17L48 17L31 3L-33 2L-33 16Z',rust,ink,2.16)
  line('M-50 0l11 -6 M39 -4L52 -13h7','#f9be83',1.97)
  c.restore()
  oval(0,0,5.8,6.35,gold,ink,1.98)
  oval(-1,-1,1.84,2,milk)
 })
 for(const rear of [true,false])hang(-1,-99,[-32,-16,32,16],(c,air,sky,o)=>{
  const {at,oval,line}=pen(c)
  for(let i=0;i<3;i++){
   const u=(o?.rotation??air.turn)*1.32+i*tau/3,dx=Math.cos(u),dy=Math.sin(u)
   if((dy<0)!==rear)continue
   const x=23*dx,y=7.8*dy
   line('M0 0L'+x+' '+y,shade,3.36)
   at(x,y,()=>{
    oval(0,0,6.8,6.18,gold,ink,1.76)
    oval(-2,-2,2.27,1.43,milk,null,0,-.47)
    // The inside of the cup is visible on the approaching side.
    if(dx>.07)oval(-dy*4.58,-.5,dx*3.4,4.51,'#b77f49',shade,dx)
   },1+dy*.063)
  }
  if(!rear)oval(0,0,4.16,4.83,oak,ink,1.69)
 },rear)
}
