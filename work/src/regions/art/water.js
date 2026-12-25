import {pen,random,canvas,clamp,tau} from '../../render/pen.js'
import {islePier,isleRails,portLight} from '../../simulation/piers.js'
import {basins} from './pools.js'
import {shore,wet,waveFoam} from '../geography.js'
import {drawFerry,pierLight} from '../../scenery/jetty.js'
import {openSea} from './channel.js'
import {brush,ink,wood,shade,rope,milk,pine} from './brush.js'

const r=random(76574)
const sparkles=Array.from({length:1860},()=>[r()*8400-2250,r()*6000-1460,r()*tau,r()])
const colors={
 spring:['#83c5c6','#59abb7','#bde7ce'],
 summer:['#73cec6','#51adbc','#b4e6c9'],
 autumn:['#8ac3bc','#66acb6','#caded0'],
 winter:['#9ac5c9','#76aaba','#d4ebe0']
}
function edge(level,t,storm){
 const right=[],p=new Path2D()
 for(let y=214;y<=2870;y+=8){
  const [l,r]=shore(y,level)
  const foam=waveFoam(y,t,storm)
  p.lineTo(l+foam,y)
  right.push([r-foam,y])
 }
 for(let j=right.length-1;j>=0;j--)p.lineTo(...right[j])
 p.closePath()
 return p
}
function shoal(c,x,y,t,k){
 const {at,path,line}=pen(c)
 for(let j=0;j<5;j++){
  const f=j*1.96,phase=t*.31
  const a=phase+Math.sin(t*.68+f)*.21
  const px=x+Math.sin(a)*(59+j*9),py=y+Math.sin(f)*13-Math.cos(a)*36
  at(px,py,()=>{
   path('M-12 0Q-3 -8 9 -3L16 -6L14 -1L16 5L8 2Q-3 8 -12 0Z','#35697477',null)
   line('M-6 -2l5 -1','#d5f5d690',1.48)
  },k*(.68+j*.11),Math.atan2(-Math.sin(a)*.55,-Math.cos(a))+.15*Math.sin(5*t+f))
 }
}
function critters(c,t,sky,view){
 const {at,oval,path,line}=pen(c)
 const {has}=view
 if(wet(sky))return
 // A breathing silhouette becomes a short arc, a splash and two ripples.
 for(let j=0;j<3;j++){
  const u=(t+(2.9*j)+4)%43
  if(u>12)continue
  const f=u/12,x=-120+806*f,y=2352+62*Math.sin(f*3.1)+j*68
  if(!has(x,y,180))continue
  const p=clamp((u-4)/2.1)
  const lift=Math.sin(p*Math.PI)
  oval(x,y,46,8,'#376c7954')
  if(lift>0)at(x,y-lift*83,()=>{
   path('M-61 12Q-45 8 -41 3 Q-25 -20 -6 -20 Q-3 -31 -15 -35 Q3 -41 10 -21 Q30 -21 43 -8 L56 -6 Q58 0 43 2 Q29 17 2 12 Q-20 4 -40 12 L-55 23 L-53 14Z','#779eae',ink,1.97)
   path('M44 -4Q29 12 1 10Q-22 3 -40 12Q-20 -6 11 -3Q29 2 44 -4Z','#f4e7cf',null)
   oval(31,-9,1.96,2.07,ink)
   path('M12 4Q-4 24 -9 14L-1 2','#7ba1ad',ink,1.77)
  },.72+j*.075,(p-.48)*1.99)
  else path('M'+(x-20)+' '+y+'q16 -6 12 -20q14 2 18 20','#728e9a',ink,1.63)
  for(let i=0;i<9;i++){
   const a=i*4+t*1.9
   oval(x-16+27*Math.sin(a),y-(2+9*Math.cos(a*2)),7-4*lift,2.8,'#fffbeab5')
  }
 }
 // Every few minutes a passing whale breaches just beyond the cove.
 const cycle=(t+83)%317
 if(cycle<8 && has(2600,3060,540)){
  const f=clamp(cycle/5.6),jump=Math.sin(f*Math.PI),x=2340+480*f
  const surface=3072
  // Clip at the water line on the way up and the way down. The two
  // splashes stay where the tail lifted and the nose re-entered.
  c.save();c.globalAlpha=clamp(cycle*3)*clamp((8-cycle)*.68)
  oval(x,surface+3,128+51*jump,25+13*jump,'#326f7c52')
  c.save();c.beginPath();c.rect(2050,2500,1080,surface-2500);c.clip()
  if(jump>.001)at(x,3235-347*jump,()=>{
   path('M-136 -29Q-92 -40 -68 -8C-40 -7 -13 -82 67 -69Q133 -57 122 9C103 83 -36 79 -82 10L-115 24L-122 0L-102 -1Z','#7397aa',ink,2.8)
   path('M-51 33 Q-19 29 16 13Q73 -8 118 1Q110 65 34 61Q-12 63 -51 33Z','#f9ecd5',null)
   oval(62,-18,4,5,ink)
   line('M85 -2q17 11 28 3',ink,2.1)
   path('M22 8Q-8 58 -27 39Q-43 29 -9 5','#7097ab',ink,2.3)
   for(let j=0;j<4;j++)line('M'+(38+j*13)+' 14q9 17 8 29','#b9b69d',1.6)
  },1,(f-.5)*1.89)
  c.restore()
  for(const [place,start,scale] of [[2397,.16,.76],[2766,4.23,1]]){
   const elapsed=cycle-start
   if(elapsed<0||elapsed>4.2)continue
   at(place,surface,()=>{
    for(let j=0;j<3;j++){
     const u=(elapsed-.38*j)/3.22
     if(u<0||u>=1)continue
     c.save();c.globalAlpha*=1-u
     oval(0,17+12*u,64+196*u,16+43*u,null,'#e5f6dfcf',3.82-u)
     c.restore()
    }
    for(let j=0;j<37;j++){
     const u=clamp((elapsed-(j%7)*.103)/1.6),sign=j%2?-1:1
     if(u<=0||u>=1)continue
     const dx=sign*(j%9*8+u*(33+j%6*14)),dy=-4*u*(1-u)*(30+j%5*24)+Math.cos(j)*12
     oval(dx,dy,2.9+(j%3),5.1+2*Math.abs(1-2*u),j%3?'#fffde8cb':'#cffaeebf',null,0,sign*(2*u-1))
     if(j%3===2)oval(dx-7,dy-12,2.43,2.94,'#faffea9a')
    }
    c.globalAlpha*=clamp(elapsed*4)*clamp((2.8-elapsed)*.71)
    for(let j=0;j<27;j++){
     const dx=(j-13)*(5+elapsed*3),dy=5+11*Math.sin(t*2+j*13)
     oval(dx,dy,10+j%4*5,4+6*Math.sin(j*3+t)**2,j%4?'#fffce7d4':'#a6d7d2')
    }
   },scale)
  }
  for(let j=0;j<13;j++){
   const q=(cycle*.93+j*.317)%1
   const u=clamp((cycle-q*.81)/5.6)
   const h=3235-347*Math.sin(Math.PI*u)+64+q*q*114
   if(h<surface)oval(2311+480*u+Math.cos(j*7.85)*54,h,2.94,4.35,'#fffde6bc')
  }
  c.restore()
 }
 for(const [x,y,k] of [[3894,1522,1],[3529,2598,.81],[302,784,.74],[1465,2937,1.12]]){
  if(!has(x,y,189))continue
  at(x+40*Math.sin(t*.14+k),y+29*Math.cos(t*.27+y),()=>{
   for(let i=-2;i<=2;i++)line('M'+i*9+' 1 q'+(9*Math.sin(t+i))+' 13 0 24 t'+(-6*Math.sin(t+i))+' 22','#fff3dac4',1.85)
   path('M-30 4C-38 -39 33 -42 30 3Q21 9 13 3Q4 12 -4 4Q-13 9 -20 5Q-26 8 -30 4Z','#f6cecdad','#faf6e2db',2.15)
   line('M-20 -12 q6 -10 15 -10','#fff7e6',2.67)
  },k*(.83+.13*Math.sin(t*2.22+y)),.26*Math.cos(t*.56),k)
 }
}
const ties=isleRails[1].cleats.map(u=>islePier.point(u,-20))
let bridgeImage
function platform(season){
 if(bridgeImage?.season===season)return bridgeImage.image
 const im=canvas(2140,546),c=im.getContext('2d')
 c.scale(2,2);c.translate(40,79);c.transform(...islePier.matrix)
 const {oval,line,path,plank,at,r,frost,winter}=brush(c,season,8837)
 path('M6 24L954 11L949 145Q876 151 791 146Q459 155 258 159Q114 164 0 151Z','#80684e',shade,1.84)
 oval(310,149,321,16,'#49757545')
 // Supports line up with the near row. Draw foam only below low water.
 for(const u of isleRails[0].columns){
  const p=islePier.point(u,171)
  if(p.x>shore(p.y,1)[0])continue
  at(u,136,()=>{
   path('M-11 0H11L10 31Q1 36 -9 31Z',wood,ink,2.14)
   if(p.x+24<shore(p.y,0)[0])line('M-15 35q12 5 22 1m4 -1l9 -1','#f2fff7',2.08)
  })
 }
 for(let i=0;i<31;i++){
  const x=i*30.71+16,w=33.7,y=66+7*Math.sin(x*.003)+3*(r()-.5)
  at(x,y,()=>{
   path('M-17 45 H17L16 83Q0 88 -15 85Z',wood,shade,1.76)
   plank(0,0,162+r()*6,w,1.565+r()*.044,i%3?'#e8b97e':'#dbac77')
   if(winter&&i%6===1)frost(1,-70,.56)
  },1,-.015)
 }
 bridgeImage={image:im,season}
 return im
}
function port(c,t,sky){
 const {line}=pen(c)
 c.drawImage(platform(sky.season),islePier.x-40,islePier.y-79,1070,273)
 pen(c).at(portLight.x,portLight.y,()=>pierLight(c,sky.daylight<.58),.88,islePier.matrix[1])
 const v=sky.ferry
 if(v?.tied)for(const [i,{x:a,y:b}] of ties.entries()){
  const dx=i?106:-106,dy=i?-20:-14
  const x=v.x+dx,y=v.y+dy+Math.sin(t*1.97)*2+.014*dx*Math.sin(1.43*t)
  const d='M'+x+' '+y+'Q'+(x-15)+' '+(b+5)+' '+a+' '+b
  line(d,shade,5.6);line(d,rope,2.83)
 }
}
export function ocean(c,t,sky,view){
 const {left,top,right,bottom,has}=view
 const {at,oval,line,star,path,glow}=pen(c)
 const storm=sky.kind==='storm',rain=wet(sky),level=sky.tide?.level??.5
 const land=edge(level,t,storm)
 const water=new Path2D()
 water.rect(left-5,top-5,right-left+10,bottom-top+10)
 water.addPath(land)
 const [sea,deep,aqua]=colors[sky.season]
 c.save()
 c.lineJoin=c.lineCap='round'
 c.strokeStyle='#c99d622a';c.lineWidth=84;c.stroke(land)
 c.strokeStyle='#c99d6232';c.lineWidth=43;c.stroke(land)
 c.clip(water,'evenodd')
 const gradient=c.createLinearGradient(0,-350,780,3230)
 gradient.addColorStop(0,deep);gradient.addColorStop(.63,sea);gradient.addColorStop(1,deep)
 c.fillStyle=gradient;c.fillRect(left-2,top-2,right-left+4,bottom-top+4)
 for(const [w,color] of [[680,aqua+'1f'],[555,aqua+'22'],[426,aqua+'29'],[356,aqua+'33'],[239,aqua+'43'],[159,aqua+'61'],[108,'#f2f2bc40'],[65,'#f2f2bc3d'],[36,'#ffffe784']]){
  c.strokeStyle=color;c.lineWidth=w;c.stroke(land)
 }
 for(const [x,y,a,k] of sparkles){
  if(!has(x,y,45))continue
  const xx=x+7*Math.sin(a+t*1.14),yy=y+2*Math.cos(t+a)
  const shine=clamp(.55+.5*Math.cos(a+t*1.52))**2
  if(shine<.04)continue
  c.globalAlpha=shine*(rain?.42:.89)
  oval(xx,yy,k*15+6,1.61,'#fffbdf')
  if(k>.7){
   oval(xx-9,yy+5,5,1.13,'#f6efd2')
   if(!rain)star(xx+4,yy,shine*5+1.4,'#f7ffeb')
  }
 }
 c.globalAlpha=1
 for(let i=0;i<9;i++){
  const x=1590+2240*Math.cos(i*1.819+t*.022),y=1530+1640*Math.sin(1.819*i+t*.022)
  if(has(x,y,150))shoal(c,x,y,t+i,.92)
 }
 critters(c,t,sky,view)
 c.setLineDash([38,11,47,18,98,34,12,17,64,18])
 for(const [n,k] of [[82,1.96],[188,1.35]]){
  c.strokeStyle='#fcffedde';c.lineWidth=k;c.lineDashOffset=t*6+n
  const dotted=new Path2D()
  for(const side of [-1,1]){
   for(let y=231;y<2870;y+=6){
    const [l,r]=shore(y,level)
    const x=(side>0?r:l)+side*(n+9*Math.sin(.024*y+t)+16*Math.cos(t*.71+.006*y))
    if(y===231)dotted.moveTo(x,y)
    else dotted.lineTo(x,y)
   }
  }
  c.stroke(dotted)
 }
 c.restore()
 c.lineWidth=4.76;c.strokeStyle='#fffce2f2';c.stroke(land)
 c.save();c.setLineDash([12,21,33,18,19,13]);c.lineDashOffset=t*4
 c.strokeStyle='#ffffebac';c.lineWidth=9.63;c.stroke(land)
 c.restore()
 c.save();c.clip(land)
 for(const {x,y,rx,ry,d,salt} of basins){
  if(!has(x,y,rx+74))continue
  c.save()
  c.translate(x,y);c.scale(rx/100,ry/50);c.clip(new Path2D(d))
  c.scale(100/rx,50/ry)
  for(let j=0;j<(rain?7:3);j++){
   const f=(t*(rain?.93:.27+j*.041)+x*.33+j*.36)%1
   c.globalAlpha=(1-f)*.71
   oval(Math.sin(y+j*34)*rx*.58,Math.cos(j+x)*ry*.37,f*29+3,f*11+2,null,'#fffce1',1.76)
  }
  c.globalAlpha=1
  if(salt&&rx>60&&sky.kind!=='snow')at(0,0,()=>shoal(c,0,0,t+x,.78),Math.min(.73,rx/132))
  c.restore()
 }
 c.restore()
 if(sky.ferry&&has(sky.ferry.x,sky.ferry.y,340)){
  openSea(c,t,sky,view)
  drawFerry(c,t,sky)
 }
 if(has(761,1624,735))port(c,t,sky)
}
export function starWater(c,t,sky,view){
 if(!sky.seaGlow||view.bottom<1980)return
 const {oval,glow,star}=pen(c)
 const spots=[[2040,2704],[2490,2665],[2889,2452],[3100,2291],[2900,2220],[2530,2555]]
 for(let i=0;i<84;i++){
  const [x,y]=spots[i%spots.length],px=x+183*Math.cos(i*14.015)+8*Math.sin(t+i),py=y+87*Math.sin(i*3.87)
  if(!view.has(px,py,32))continue
  const bright=.5+.48*Math.sin(t*(.91+i%3*.45)+i*53)
  if(bright<.12)continue
  c.save();c.globalAlpha=bright*.81
  glow(px,py,15+bright*13,'#59efefb8');oval(px,py,2+bright,1.4,'#b4fff4')
  if(i%4===0)star(px,py,4+bright*4,'#acffed')
  c.restore()
 }
}
