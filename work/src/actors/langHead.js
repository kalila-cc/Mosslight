import {pen,clamp} from '../render/pen.js'

const ink='#593724', brown='#875135', cream='#ffedc7'
const mix=(a,b,t)=>a+(b-a)*t
function ease(t){t=clamp(t);return t*t*(3-2*t)}
function wash(c,hi,lo,y=-49,end=-4){
 const g=c.createLinearGradient(0,y,0,end)
 g.addColorStop(0,hi);g.addColorStop(1,lo)
 return g
}

// Match corresponding curve handles as the silhouette turns. The controls
// are in chin-local coordinates, including the hidden portion of the visor.
function contour(...keys){
 const number=/-?(?:\d*\.)?\d+/g
 const parts=keys[0][1].split(number)
 const frames=keys.map(([a,d])=>[a,d.match(number).map(Number)])
 return angle=>{
  let i=1
  while(i<frames.length-1&&angle>frames[i][0])i++
  const [a,from]=frames[i-1],[b,to]=frames[i],t=clamp((angle-a)/(b-a))
  let s=parts[0]
  for(let j=0;j<from.length;j++)s+=mix(from[j],to[j],t)+parts[j+1]
  return s
 }
}

const bareDome=contour(
 [0,'M-27 -23 C-29 -40 -16 -49 -4 -49 Q-5 -52 -9 -53 Q-4 -55 1 -50 Q8 -53 9 -51 L7 -49 Q27 -45 27 -23'],
 [45,'M-25 -19 C-31 -39 -16 -49 -4 -49 Q-5 -52 -9 -53 Q-4 -55 1 -50 Q8 -53 9 -51 L7 -49 Q26 -45 28 -31'],
 [90,'M-24 -18 C-31 -39 -16 -49 -4 -49 Q-5 -52 -9 -53 Q-4 -55 1 -50 Q8 -53 9 -51 L7 -49 Q21 -45 24 -35'],
 [135,'M-27 -22 C-29 -40 -16 -49 -4 -49 Q-5 -52 -9 -53 Q-4 -55 1 -50 Q8 -53 9 -51 L7 -49 Q24 -45 26 -29'],
 [180,'M-26 -25 C-29 -40 -16 -49 -4 -49 Q-5 -52 -9 -53 Q-4 -55 1 -50 Q8 -53 9 -51 L7 -49 Q26 -45 26 -25'])
const curls=contour(
 [0,'M-27 -23 Q-29 -20 -32 -21 Q-32 -18 -29 -16 Q-31 -15 -27 -12 Q-24 -8 -18 -8 Q-16 -7 -13 -8 Q-11 -5 -7 -6 Q-5 -5 0 -6 Q5 -5 7 -6 Q11 -5 13 -8 Q16 -7 18 -8 Q24 -8 27 -12 Q31 -15 29 -16 Q32 -18 32 -21 Q29 -20 27 -23'],
 [45,'M-25 -19 Q-26 -15 -29 -16 Q-29 -12 -25 -11 Q-25 -8 -20 -7 Q-20 -4 -15 -4 Q-15 -2 -10 -4 Q-9 -2 -5 -4 Q-3 -3 0 -5 Q5 -5 7 -6 Q11 -5 13 -8 Q16 -7 18 -8 Q20 -8 22 -13 Q24 -16 23 -19 Q28 -21 26 -25 Q31 -25 29 -29'],
 [90,'M-24 -18 Q-25 -13 -27 -13 Q-26 -8 -22 -8 Q-22 -5 -18 -5 Q-19 -1 -14 -3 Q-14 0 -10 -2 Q-9 1 -5 -2 Q-3 -1 0 -4 Q5 -6 8 -9 Q10 -9 12 -11 Q15 -11 17 -14 Q20 -16 22 -21 Q26 -23 25 -26 Q31 -28 29 -34 Q27 -32 23 -36'],
 [135,'M-27 -22 Q-29 -19 -31 -20 Q-31 -17 -27 -15 Q-30 -13 -25 -10 Q-23 -6 -18 -7 Q-17 -3 -13 -4 Q-11 0 -7 -2 Q-4 2 0 -1 Q4 1 7 -3 Q12 -2 13 -5 Q17 -4 19 -9 Q23 -10 24 -15 Q28 -17 26 -21 Q31 -23 30 -27 Q29 -26 26 -29'],
 [180,'M-26 -25 Q-29 -22 -31 -24 Q-31 -20 -28 -19 Q-32 -17 -27 -14 Q-23 -9 -18 -8 Q-17 -4 -13 -5 Q-11 -1 -7 -3 Q-4 1 0 -2 Q4 1 7 -3 Q11 -1 13 -5 Q17 -4 18 -8 Q23 -9 27 -14 Q32 -17 28 -19 Q31 -20 31 -24 Q29 -22 26 -25'])
const dome=contour(
 [0,'M-26.5 -22 C-30.5 -62 30.5 -62 26.5 -22 C15.5 -36 -15.5 -36 -26.5 -22Z'],
 [45,'M-26 -17 C-36 -55 19 -66 25 -35 C14 -37 -9 -29 -26 -17Z'],
 [90,'M-25 -15 C-37 -47 8 -65 21 -38 C12 -36 -12 -24 -25 -15Z'],
 [135,'M-26 -22 C-32 -55 16 -65 26 -30 C18 -22 -11 -13 -26 -22Z'],
 [180,'M-26 -25 C-29 -62 29 -62 26 -25 C15 -13 -15 -13 -26 -25Z'])
const visor=contour(
 [0,'M-19 -28 Q-22 -24 -19 -19 C-18 -15 -6 -14 0 -15 Q18 -16 19 -28Z'],
 [28,'M-23 -23 Q-35 -16 -32 -11 C-29 -8 -20 -10 -14 -12 Q-5 -15 1 -27Z'],
 [65,'M-25 -18 Q-37 -9 -33 -4 C-30 -1 -20 -4 -15 -8 Q-8 -13 -2 -24Z'],
 [90,'M-24 -17 Q-36 -8 -32 -1 C-29 2 -16 -3 -13 -9 Q-8 -15 -4 -24Z'],
 [128,'M-24 -24 Q-30 -15 -25 -9 C-22 -3 -10 -2 -3 -6 Q2 -10 9 -27Z'],
 [180,'M-22 -27 Q-23 -13 -17 -9 C-12 -3 10 -2 17 -9 Q23 -13 22 -27Z'])
const edge=contour(
 [0,'M-19 -26 Q-20 -23 -19 -21'],
 [28,'M-23 -22 Q-33 -16 -31 -12'],
 [65,'M-25 -17 Q-35 -9 -32 -5'],
 [90,'M-24 -16 Q-34 -7 -31 -2'],
 [128,'M-24 -23 Q-29 -15 -24 -10'],
 [180,'M-21 -25 Q-22 -15 -16 -10'])
const seam=contour(
 [0,'M-8 -51 Q-22 -42 -20 -27 M8 -51 Q22 -42 20 -27'],
 [45,'M-5 -51 Q-18 -41 -14 -24 M13 -48 Q20 -43 19 -35'],
 [90,'M-4 -50 Q-16 -43 -11 -24 M17 -42 Q18 -40 18 -38'],
 [135,'M-4 -50 Q-22 -41 -19 -20 M3 -51 Q21 -43 22 -26'],
 [180,'M-2 -51 Q-20 -42 -18 -19 M2 -51 Q20 -42 18 -19'])

// The near portion slides across the curls as the bill rotates out
// from behind the ear. Its inner edge begins on the hair silhouette.
const nearBill=contour(
 [90,'M-24 -17 Q-36 -8 -32 -1 C-30 1 -24 0 -18 -3 Q-28 -9 -24 -17Z'],
 [106,'M-25 -20 Q-33 -11 -30 -5 C-27 -1 -21 -3 -14 -5 Q-17 -10 -13 -26Z'],
 [128,'M-24 -24 Q-30 -15 -25 -9 C-22 -3 -10 -2 -3 -6 Q2 -10 9 -27Z'],
 [180,'M-22 -27 Q-23 -13 -17 -9 C-12 -3 10 -2 17 -9 Q23 -13 22 -27Z'])

function cap(c,d,q){
 const {path,line,oval,at}=pen(c)
 const shell=dome(d),panel=new Path2D(shell)
 const button=-4.5*q
 if(d<128)oval(button,-52,3.65,2.48,cream,ink,1.35)
 path(shell,wash(c,'#bbccc0','#98b2aa'),null)
 c.save();c.clip(panel)
 line(seam(d),'#80978c',1.17)
 c.restore()
 line(shell,ink,1.78)
 // The adjustment strap recedes toward the temple in profile.
 if(d<118){
  const k=1-ease((d-90)/28)
  const x=18.5*q+3*ease((d-90)/32)
  const y=-32.4-4.8*q+6*ease((d-90)/28)
  at(x,y,()=>{
   path('M-11.4 .65 Q-11.5 -11 0 -11 Q11.5 -11 11.4 .65 Q0 -.8 -11.4 .65Z',brown,ink,1.45)
   line('M0 -10 L0 -6','#67402a',1.15)
   path('M-11.4 .3 Q-12 -5 -10 -6 Q0 -8 10 -6 Q11.8 -5 11.4 .4 Q0 -1 -11.4 .3Z',cream,ink,1.34)
   for(const i of [-7.2,-2.5,2.5,7.2])oval(i,-3.3+.009*i*i,.86,.84,'#ce9660')
  },(1-.51*q*q)*k,-.36*q,(1-.18*q)*Math.sqrt(k))
 }
 if(d>=128)oval(button,-52,3.65,2.48,cream,ink,1.35)
}

// A leftward turn starts on the same hair part as a rightward turn.
// Reverse the handles of the front fringe before mirroring the context.
const brow=contour(
 [-45,'M-7 -14 Q-10 -16 -10 -21 Q-3 -19 7 -31 Q6 -26 3 -24 Q12 -24 15 -35 Q19 -29 21 -27 Q21 -27 21 -27 Q21 -27 21 -27 Q22 -26 23 -25 Q25 -21 24 -16'],
 [-.001,'M-17 -13 Q-19 -14 -19 -19 Q-15 -22 -14 -24 Q-10 -25 -6 -33 Q-2 -21 8 -22 Q5 -24 4 -29 Q4 -29 4 -29 Q4 -29 4 -29 Q11 -18 19 -19 Q19 -14 17 -13'],
 [0,'M-17 -13 Q-19 -14 -19 -19 Q-11 -18 -4 -29 Q-4 -29 -4 -29 Q-4 -29 -4 -29 Q-5 -24 -8 -22 Q2 -21 6 -33 Q10 -25 14 -24 Q15 -22 19 -19 Q19 -14 17 -13'],
 [45,'M-7 -14 Q-10 -16 -10 -21 Q-3 -19 7 -31 Q7 -31 7 -31 Q7 -31 7 -31 Q6 -26 3 -24 Q12 -24 15 -35 Q19 -29 21 -27 Q22 -26 23 -25 Q25 -21 24 -16'],
 [90,'M4 -13 Q1 -14 1 -19 Q7 -19 10 -25 Q8 -24 6 -24 Q11 -24 14 -28 Q14 -25 11 -23 Q18 -23 20 -30 Q21 -28 22 -26 Q22 -25 23 -24 Q24 -21 24 -16'],
 [132,'M20 -14 Q19 -15 19 -17 Q20 -17 21 -19 Q20 -18 20 -18 Q21 -18 22 -20 Q22 -18 22 -18 Q23 -18 23 -20 Q23 -19 23 -19 Q23 -18 23 -18 Q23 -17 23 -16'])
const jaw=contour(
 [0,'M17 -13 C23 -21 32 -11 24 -6 Q21 -4 17 -6 C13 2 -13 2 -17 -6 Q-21 -4 -24 -6 C-32 -11 -23 -21 -17 -13'],
 [45,'M24 -16 C24 -15 25 -14 25 -12 Q25 -8 22 -5 C17 1 2 2 -7 -5 Q-11 -3 -16 -6 C-23 -13 -13 -20 -7 -14'],
 [90,'M24 -16 C24 -14 26 -16 25 -12 Q25 -8 22 -5 C19 0 10 1 4 -4 Q-1 -2 -4 -6 C-11 -13 -1 -20 4 -13'],
 [132,'M23 -16 C24 -15 25 -14 25 -12 Q25 -8 23 -7 C22 -6 21 -6 20 -6 Q16 -4 13 -7 C8 -14 15 -18 20 -14'])

function face(c,d,closed,smile,sleep,sign){
 const {at,line,path,oval}=pen(c)
 const q=Math.sin(Math.min(d,90)*Math.PI/180)
 const profile=ease((d-48)/42),turn=ease((d-90)/42)
 const skin=wash(c,'#ffdfb9','#ffeacd',-29,0)
 const ear=(x,y,k)=>at(x,y,()=>{
  path('M-3 .2 Q-.8 -3.2 2.6 1 Q-.4 -.5 -3 .2Z','#f4ac81',null)
 },k,0,Math.abs(k))
 if(d>132)return
 const shape=brow(sign<0&&d<45?Math.min(-.001,-d):d)+jaw(d).replace('M','L')+'Z'
 path(shape,skin,ink,1.65)
 ear(d<45?mix(-21,-13,d/45):d<90?mix(-13,-1,(d-45)/45):mix(-1,16,(d-90)/42),-10.8,1)
 if(d<28)ear(21,-10.8,-(1-d/28))
 c.save();c.clip(new Path2D(shape))
 const eye=(x,k)=>{
  if(k<=0)return
  at(x,-14-.85*q,()=>{
   if(sleep||closed||smile&&smile!=='run')line('M-1.9 0 Q0 '+(sleep||!smile?2:-2.7)+' 1.9 0',ink,1.22)
   else oval(0,0,1.19,2.18,'#50311e')
  },k,0,Math.sqrt(k))
 }
 const freckles=(x,k)=>{
  if(k<=0)return
  at(x,-9.5-.86*q,()=>{
   oval(0,0,3.05,2.86,'#ffc19a')
   for(const [u,v] of [[-1.3,-.4],[.3,-1.2],[1.4,.2],[-.3,.86]])oval(u,v,.39,.44,'#e38357')
  },k,0,Math.sqrt(k))
 }
 const near=-8.35+19*q+8.35*profile+5*turn,far=8.35+16.7*q
 freckles(near-4.45,1-ease((d-101)/24))
 freckles(Math.min(21.7,far+4.3-3*q),1-ease((d-36)/24))
 eye(near,(1-.15*profile)*(1-ease((d-97)/17)))
 eye(far,1-ease((d-48)/24))
 const nose=20.7*q+2.6*profile
 if(d<84)oval(nose,-12,.88*(1-ease((d-56)/28)),.62,'#f6a175')
 if(d<110)at(nose-1.38*profile+2*turn,-8.3-.62*q,()=>{
  if(sleep)oval(0,.3,1.04,1.3,ink)
  else if(smile){
   path('M-3 -.9 Q0 -.35 3 -.9 C2.6 3.9 -2.7 4.4 -3 -.9Z','#af5942',ink,1.12)
   path('M-2 .2 Q0 .1 1.1 1.56 Q-.8 3.45 -2 .2Z','#ffa677',null)
  }else line('M-3 0 C-2.4 1.75 2.1 2 3 0',ink,1.09)
 },(1-.42*profile)*(1-ease((d-95)/15)),.16*profile,1)
 c.restore()
}

export function langHead(c,pose,closed,smile,sleeping,bareHead=false){
 const {deg:d,sign,dx}=pose.view
 c.save();c.scale(sign,1)
 const q=Math.abs(dx),{path,line,oval,at}=pen(c)
 function brim(){
  path(visor(d),wash(c,'#e38a4d','#ffb16e',-24,0),ink,1.74)
  line(edge(d),cream,1.6)
 }
 if(!bareHead&&d<=90)brim()
 if(d>107)for(const side of [-1,1]){
  const k=ease((d-(side<0?114:107))/29)
  if(k)at(side*(21-2*(1-k)),-10,()=>{
   oval(0,0,6.1,5.5,'#ffe5c6',ink,1.59)
   line('M0 0 q1 -1 2 -.6','#f3b18c',1.14)
  },k*side,0,k)
 }
 const top=' Q0 -54 -27 -23Z'
 path(curls(d)+top,wash(c,'#b87b54','#905939'),ink,1.73)
 if(bareHead){
  const crown=bareDome(d)
  path(crown,wash(c,'#b87b54','#905939'),ink,1.68)
  line('M-17 -40 Q-14 -44 -10 -44 M-7 -45 l2 -.4','#cd8e62',1.5)
 }
 // Let the nape sweep over the cheek. The ear stays full size
 // until it passes behind the last curl.
 if(d<=132){
  face(c,d,closed,smile,sleeping,sign)
  if(d>110){
   const x=mix(-1,30,ease((d-110)/22))
   c.save()
   c.clip(new Path2D(`M-40 -38 H${x+4} Q${x-5} -27 ${x} -13 Q${x+3} -7 ${x-3} 3 H-40Z`))
   path(curls(d)+top,wash(c,'#b87b54','#905939'),ink,1.73)
   if(bareHead)path(bareDome(d),wash(c,'#b87b54','#905939'),ink,1.68)
   c.restore()
  }
 }
 if(!bareHead){
  if(d>90){
   path(nearBill(d),wash(c,'#e38a4d','#ffb16e',-24,0),ink,1.74)
   line(edge(d),cream,1.6*(1-ease((d-128)/34)))
  }
  cap(c,d,q)
 }
 const far=sign<0&&d<24
 const tuft=(1-.19*q)*(1-ease((d-90)/21))*(sign>0?1:ease(Math.abs(d-24)/22))
 if(tuft)at(far?17+.16*d:-17+11*Math.sin(Math.min(90,d)*Math.PI/180)+9*ease((d-48)/42),-32+2.9*q+6*ease((d-90)/21),()=>{
  path('M0 -2 Q-3 2 1 5 Q4 7 7 5 Q3 5 0 -2','#a96f4c',null)
  line('M0 -2 Q-3 2 1 5 Q4 7 7 5',ink,1.42)
  path('M0 -2 Q2 1 7 .4 L3 3 L0 1Z','#a96f4c',null);line('M0 -2 Q2 1 7 .4',ink,1.47)
 },far?-tuft:tuft,0,tuft)
 c.restore()
}
