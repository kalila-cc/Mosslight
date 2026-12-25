import {pen,random,tau} from '../../render/pen.js'
import {nib} from '../../render/nib.js'

export const ink='#594738',wood='#bc8966',oak='#d7a978',shade='#886247',rope='#eed09a',milk='#fff6e0'
export const rust='#d87d5f',lagoon='#74a59d',pine='#618678',leaf='#96ac75',slate='#7794a0',gold='#ecb764'
export const snow='#fffdf2',ice='#849ba0'
export const pink='#f3ac97'
export function brush(c,season,seed=512){
 const g=pen(c),{path,line,oval,at}=g
 const {trace,paint}=nib(c,ink,2.16,1.16),r=random(seed)
 const winter=season==='winter',autumn=season==='autumn',summer=season==='summer'
 const petal=summer?'#efad71':autumn?'#e59576':winter?'#efd2c4':'#fab6a9'
 function bloom(x,y,k=1,color=petal,n=5){
  at(x,y,()=>{
   for(let i=0;i<n;i++)oval(5.4*Math.cos(i*tau/n),5.4*Math.sin(i*tau/n),4.5,4.4,color,'#94664d',.88)
   oval(0,0,5.6,5.1,color)
   oval(0,0,2.58,2.46,gold,'#a26643',.91)
   oval(-.9,-1,1,.82,milk)
  },k,.26+x*.21)
 }
 function blade(x,y,angle=0,k=1,color=leaf){
  at(x,y,()=>{
   path('M0 0 Q-10 -5 -2 -19 Q10 -13 0 0Z',color,'#606c48',1.17)
   line('M0 0 L-1 -11','#68764a',.97)
  },k,angle)
 }
 function frost(x,y,k=1,tilt=0){
  at(x,y,()=>{
   path('M-21 2Q-23 -2 -15 -4 Q-12 -10 -5 -8 Q0 -16 9 -7 Q16 -7 17 -3 Q25 -2 22 2 Q22 5 13 4 Q7 7 1 4 Q-4 6 -12 4 Q-19 6 -21 2Z',snow,ice,1.44)
   line('M-19 1 Q-15 -1 -14 0 M5 3 Q10 5 12 2 M-3 -5 l4 -1','#d3e4e7',1.68)
  },k,tilt)
 }
 function shadow(x,y,w,h){
  oval(x,y,w,h,'#7b573021',null,0,.025)
  oval(x-2,y-2,w*.82,h*.74,'#7c522a1a',null,0,-.038)
 }
 function shell(x,y,k=1,angle=0,color=pink){
  at(x,y,()=>{
   path('M-3 8Q-7 5 -13 1Q-19 -4 -12 -7Q-11 -13 -6 -11 Q0 -18 6 -11Q13 -12 13 -5Q20 -2 13 3L4 9Q0 11 -3 8Z',color,ink,1.8)
   line('M-11 -6 Q-5 -3 -3 5 M-5 -10 Q-2 -8 -1 4 M5 -10 Q2 -6 1 4 M12 -5 L3 5',shade,1.08)
   line('M-7 -6 l2 2M2 -9 L1 -6',milk,1.56)
   path('M-5 7 Q-2 4 4 7 L5 10 Q-1 13 -6 10Z',milk,ink,1.22)
  },k,angle)
 }
 function fish(x,y,k=1,angle=0,color='#97b8b5'){
  at(x,y,()=>{
   path('M-13 -1 Q-1 -13 11 -2 L17 -6 L16 0 L18 6 L10 2 Q-4 12 -13 1Z',color,ink,1.62)
   line('M-4 -5 Q0 -1 -3 5 M3 -4 Q6 -2 5 1',shade,1.2)
   oval(-8,-1,1.27,1.48,ink)
   line('M-9 2 Q-5 6 1 4',milk,1.31)
  },k,angle)
 }
 function plank(x,y,len,w=13,angle=0,color=oak){
  at(x,y,()=>{
   const d=len/2,h=w/2
   path('M'+(-d)+' '+(-h+1)+'Q-11 '+(-h-1)+' '+(d-3)+' '+(-h)+' q5 0 4 3 l-.5 '+(w-6)+' q0 3 -4 3 Q0 '+(h+.8)+' '+(-d+2)+' '+(h-.6)+'q-4 -.2 -3 -4Z',color,ink,1.86)
   line('M'+(-d+6)+' '+(-h+3)+'q'+len*.17+' -1 '+len*.33+' 0',rope,1.5)
   if(len>53){
    oval(len*.21,.8,3.4,1.57,null,shade,1.07)
    line('M-9 1 q9 1 14 0',shade,1.04)
   }
   for(const a of [-d+6,d-6])oval(a,-.8,1.1,1.2,ink)
  },1,angle)
 }
 return {...g,trace,paint,r,winter,autumn,summer,petal,bloom,blade,shadow,frost,shell,fish,plank}
}

export function rock(g,x,y,k=1,flip=1){
 const {at,path,line,winter,frost}=g
 at(x,y,()=>{
  path('M-35 -2Q-39 -17 -24 -18Q-14 -40 4 -35 Q24 -39 29 -16Q42 -11 35 -1 C19 4 -24 5 -35 -2Z','#bfad92','#796452',1.99)
  path('M-34 -3L-23 -18Q-7 -18 9 -32Q28 -24 23 -11L36 -4Z','#a4937e',null)
  line('M-28 -17Q-23 -23 -12 -23 M11 -31L16 -28','#f4dbb2',2.27)
  if(winter)frost(-5,-31,1.07)
 },k*flip,0,k)
}
