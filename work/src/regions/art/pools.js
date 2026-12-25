import {pools,groveSpring} from '../geography.js'
import {brush} from './brush.js'

// Local coordinates run from -100 to 100 by -50 to 50. The paths are
// tucked inside their collision ellipses, including the overhang of the rim.
const bowls=[
 'M-99 3 C-97 -20 -76 -16 -56 -32 C-41 -46 -8 -52 26 -46 Q44 -44 54 -31 C63 -23 82 -29 94 -12 Q105 10 82 20 Q61 24 41 37 C21 52 -2 50 -18 42 C-32 36 -53 45 -74 27 Q-99 20 -99 3Z',
 'M-95 -5 Q-92 -24 -66 -34 Q-35 -48 -20 -40 C7 -24 4 0 33 -7 C55 -13 78 -22 91 -11 Q106 14 65 30 Q53 46 28 46 Q-6 49 -36 33 Q-75 27 -95 -5Z',
 'M-90 8 C-94 -5 -57 -21 -49 -37 Q-35 -46 -1 -47 C27 -47 20 -31 57 -24 Q111 -21 89 14 Q66 41 45 30 Q27 21 6 36 Q-20 51 -54 33 Q-95 29 -90 8Z',
 'M-98 0 C-91 -22 -64 -18 -36 -34 C-8 -53 58 -35 66 -21 Q98 -13 95 7 C81 40 44 33 10 43 Q-56 49 -98 0Z',
 'M-96 -7 C-91 -31 -54 -17 -32 -39 Q-17 -48 7 -47 Q58 -41 66 -26 C72 -13 101 -17 95 6 C79 34 69 20 40 36 Q20 52 -15 46 Q-54 43 -54 31 Q-61 20 -84 18 Q-100 16 -96 -7Z'
]
export const basins=[...pools,groveSpring].map(([x,y,rx,ry],i)=>({
 x,y,rx,ry,d:bowls[i],salt:i<pools.length,index:i
}))

export function paintBasin(c,b,season){
 const {x,y,rx,ry,d,salt,index}=b
 const {at,line,oval,path,shell,blade,shadow,winter,r}=brush(c,season,x)
 const edge=90/rx
 at(x,y,()=>{
  line(d,salt?'#c8975b49':'#77985d55',17*edge)
  path(d,salt?['#78c3bd','#94cec0','#8ecdc6','#94d5cf'][index]:'#81bcb4',salt?'#ccad76':'#81985c',7.1*edge)
  line(d,salt?'#fff2cf':'#e6efbc',4.6*edge)
  c.save();c.clip(new Path2D(d))
  at(-8,-2,()=>path(d,salt?'#4ba4aa56':'#448f9759',null),.79,-.094,.65)
  for(let j=0;j<7;j++){
   const a=r()*6.28
   oval(76*Math.cos(a),33*Math.sin(a),3+6*r(),2+2*r(),j%2?'#fdf7c774':'#38787f48',null,0,r()-.5)
  }
  for(let i=0;i<(salt?2:4);i++){
   const angle=index*3.12+i*1.91-.6
   const u=78*Math.cos(angle),v=35*Math.sin(angle)
   at(u,v,()=>{
    line('M-15 3 Q-1 -2 12 3 M-5 7l11 -1','#e8fbe0',2.12*edge)
    if(!salt){
     oval(8,1,6.5,3.8,winter?'#d2e6db':'#acbe73','#688570',.95)
     line('M8 -1l2 3','#709269',1)
    }
   },1,angle*.22)
  }
  c.restore()
 },rx/100,0,ry/50)
 const alpha=[3.87,2.07,-.52,4.11,3.67][index],dx=Math.cos(alpha)*rx,dy=Math.sin(alpha)*ry
 const scale=salt?.85:1.14
 at(x+dx,y+dy,()=>{
  for(let i=0;i<(salt?3:6);i++){
   const u=14*i-19,v=8*r(),k=.62+r()*.63
   at(u,v,()=>{
    shadow(0,1,13,4)
    path('M-11 1 Q-10 -9 -5 -9 Q3 -16 8 -7 Q13 -6 12 0Q2 5 -11 1Z',i%2?'#c2af96':'#d9c4a0','#8e7c65',1.53)
    line('M-6 -5l4 -3','#fff2ce',1.68)
   },k,r()-.39)
  }
  if(salt){
   if(index!==3)shell(21,6,.52,.71,index===1?'#fff4c2':'#efb49b')
   if(index===0||index===2)for(let j=-1;j<=1;j++)blade(2+3*j,1,j*.72,.62+r()*.31,'#789f83')
  }else for(let j=-2;j<=2;j++)blade(j*4,-6,j*.41,.92+r()*.75,winter?'#c5ab75':'#749868')
 },scale,.18*Math.sin(alpha*2))
}
