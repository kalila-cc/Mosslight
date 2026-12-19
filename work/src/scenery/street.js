import {pen,random} from '../render/pen.js'
import {stringLayout} from '../simulation/lighting.js'
import {drift} from './seasonalDetails.js'
import {chime,sprig} from './festoon.js'

const ink='#584439',edge='#7e6049',ivory='#fff4d5',brass='#dca754'
const fabric=['#e88665','#ffe1a5','#82b6ab','#f2bd5d','#e29b83','#a3b87d']

export function flags(c,seed,season){
 const g=pen(c),{at,path,oval,line}=g,r=random(seed+1087)
 const {left,mid,right,ornaments}=stringLayout(seed)
 for(const [x,y] of [[-190,left],[190,right]]){
  const top=y-8,lean=r()*4-2
  oval(x+1,-1,11,3,'#8453342b')
  at(x,0,()=>{
   path('M-5 -1 Q'+(-5+lean)+' -62 -4 '+top+' h8 Q'+(4+lean)+' -73 5 -2 Q1 1 -5 -1Z','#c69567',ink,1.63)
   line('M-1 -125 q-2 38 0 64 M-2 -38 v17','#edc190',1.56)
   line('M-3 -8 l6 1 M-3 -11 l6 1',edge,1.15)
   oval(0,top,7.3,7.5,brass,ink,1.65)
   oval(-2,top-2.3,2.1,1.85,'#ffe3a4')
   if(season==='winter')at(-1,top-5,()=>drift(g),.43,0,.59)
   for(const dy of [0,3,6])line('M-5 '+(y+dy)+' l10 -1','#96613f',2.3)
   line('M-4 '+(y+4)+' l7 -1',ivory,1.53)
  })
 }
 line('M-190 '+left+' Q0 '+mid+' 190 '+right,ink,1.9)
 for(const [i,{x,y,angle,bulb}] of ornaments.entries()){
  at(x,y,()=>{
   if(bulb){
    oval(0,1,3.2,2.2,edge)
    oval(0,6,4.4,5.2,'#ffea9e',edge,1.28);oval(-1.5,5,1.3,1.9,'#fffdeb')
    return
   }
   const tilt=r()*4,cut=r(),fill=fabric[(Math.floor(i/2)+seed)%fabric.length]
   const tail=cut<.31?' Q8 11 9 18 L-1 14 L-10 20 Q-7 8 -10 0':
    cut<.47?' Q10 9 4 14 Q-7 22 -10 0':' Q3 9 '+(tilt-4)+' 22 Q-5 14 -10 0'
   path('M-10 0 Q0 2 10 0'+tail+'Z',fill,edge,1.46)
   line('M-7 2 Q1 4 7 2 M-6 6 l1.6 3','#fff4d2af',1.53)
  },bulb?1:.87+r()*.14,bulb?0:angle,bulb?1:.76+r()*.43)
 }
}

export function lamp(c,n,season){
 const g=pen(c),{at,path,oval,line}=g
 const shape=n%3
 const body=['#79988a','#849da1','#77968f','#88a491'][n%4]
 const trim=['#627974','#647b83','#688280','#5e7973'][n%4]
 path('M-5 -111 Q-7 -94 -5 -63 L-6 -12 L6 -12 Q4 -68 6 -111Z',body,ink,1.86)
 line('M-2 -88 Q-3 -51 -2 -25','#bbcaab',1.86)
 path('M-12 -5 Q-12 -8 -9 -10 L-8 -15 Q-7 -19 0 -18 Q10 -19 10 -14 L13 -5Z',body,ink,1.8)
 path('M-16 -3 Q-17 -8 -11 -8 Q2 -9 12 -8 Q17 -7 16 -2 Q15 3 0 2 Q-17 4 -16 -3Z',trim,ink,1.86)
 line('M-11 -5 Q-7 -6 0 -5','#a8b59b',1.65)
 if(n%2)for(const y of [-86,-22])at(0,y,()=>path('M-6 1 Q0 2 6 1 L7 -3 Q0 -2 -7 -3Z',brass,ink,1.28))
 for(const d of [-1,1])at(0,0,()=>{
  const hook=shape===1?'M4 -95 Q18 -90 23 -100 Q28 -110 20 -107':'M5 -95 Q28 -92 24 -108'
  line(hook,ink,2.35)
  oval(23,-106,2.6,2.8,n%2?brass:trim,ink,1.2)
 },d,0,1)
 // All designs keep the light source at the centre of the glass.
 const glass=shape===2?'M-16 -144 Q-24 -115 -10 -106 L11 -106 Q23 -117 16 -144Z':
   'M-19 -144 Q-18 -126 -12 -107 L13 -107 Q18 -123 20 -144Z'
 path(glass,shape===1?'#ffe1a4':'#ffe9b4',ink,2)
 path('M-15 -141 L14 -141 Q14 -131 7 -119 L-11 -112Z','#fff7cf8f',null)
 if(shape===2)line('M-7 -143 Q-12 -122 -5 -107 M7 -143 Q12 -122 5 -107',edge,1.5)
 else line('M-9 -143 L-6 -107 M10 -143 L6 -107',edge,1.5)
 line('M-2 -136 l-2 5 M3 -137 l-6 13',ivory,2.1)
 path('M-16 -109 Q-2 -107 16 -109 Q19 -104 14 -102 Q-1 -100 -15 -102 Q-19 -104 -16 -109Z',trim,ink,1.86)
 const top=[
  'M-25 -144 Q-24 -152 -6 -156 Q-10 -166 0 -166 Q10 -165 6 -156 Q25 -151 25 -144 Q5 -142 -25 -144Z',
  'M-23 -145 Q-7 -153 -4 -159 Q-6 -166 0 -167 Q7 -166 4 -159 Q9 -153 23 -146 Q25 -140 -2 -142 Q-27 -141 -23 -145Z',
  'M-23 -145 Q-21 -157 -4 -157 L-4 -161 Q0 -169 4 -161 L4 -157 Q19 -156 22 -145 Q19 -140 11 -144 Q7 -140 0 -144 Q-7 -140 -12 -144 Q-17 -141 -23 -145Z'
 ]
 path(top[shape],body,ink,1.97)
 line('M-14 -148 q3 -3 7 -4','#c8d6bc',1.83)
 if(shape===1)oval(0,-164,3.3,3.4,brass,ink,1.14)
 if(season==='winter')return
 const side=n%2?1:-1
 if(n===1||n===4||n===6)at(side*23,-105,()=>{
  if(season==='summer')chime(g,shape?'#efac78':'#94c8b5')
  else sprig(g,season)
 },-side*.76,0,.76)
 if(n===0||n===3||n===5){
  at(-side*13,-5,()=>{
   line('M-2 0 Q8 -6 5 -18','#738453',1.49)
   for(const [x,y,b] of [[4,-8,.44],[10,-13,-.58],[2,-15,1.06]])
    oval(x,y,5.4,2.8,season==='autumn'?'#eeb564':'#a1b877','#71825a',1.1,b)
  },-side,0,1)
 }
}

export function mailbox(c,seed){
 const {path,line,oval,at}=pen(c),loaded=seed%2===1
 path('M-8 -50 Q-9 -21 -7 -3 Q-2 0 8 -3 L7 -51Z','#bd8a61',ink,1.8)
 line('M-4 -41 Q-2 -28 -4 -16 M2 -31 v5','#e3bb8c',1.65)
 path('M-16 -6 Q-17 -11 -11 -11 L12 -11 Q19 -9 16 0 Q0 4 -15 1Z','#e1bd93',ink,1.87)
 path('M-28 -46 L-29 -72 Q-28 -93 -9 -94 Q5 -97 18 -95 Q33 -92 33 -72 L32 -49 Q12 -45 -28 -46Z','#bd715d',ink,2.2)
 path('M-29 -46 L-29 -73 Q-29 -94 -10 -94 Q9 -94 8 -73 L9 -45Z','#dd876d',ink,2.05)
 line('M-23 -81 q3 -8 10 -8 M-6 -88 l4 1','#ffbf8b',1.99)
 path('M-22 -73 Q-13 -74 1 -73 L1 -68 L-22 -68Z',ink,ink,1)
 if(loaded)at(-8,-70,()=>{
  path('M-10 1 L-12 -12 L8 -12 L9 1Z','#fff3cc',ink,1.33)
  line('M-11 -12 L-2 -5 L8 -12',edge,1.32)
 },1,.17)
 path('M-19 -62 L-2 -62 L-1 -51 L-19 -50Z',ivory,edge,1.22)
 line('M-18 -62 l8 6 l7 -6',edge,1.13)
 line('M13 -50 L28 -52','#a45746',1.66)
 for(let i=0;i<3;i++)line('M'+(15+i*4)+' -59 v3',edge,1.12)
 at(18,-65,()=>{
  line('M0 0 V-40',ink,3.6)
  path('M0 -41 Q8 -39 20 -42 L16 -35 L21 -29 Q9 -25 0 -28Z',loaded?'#f1bd5b':'#e6ab52',ink,1.64)
  oval(0,0,4.3,4.3,'#efcea1',ink,1.64)
 },1,loaded?.13:-.13)
}
