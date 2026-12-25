import {panorama,skyline} from './summit.js'
import {paths,ridgePaths} from '../../scenery/roads.js'
import {trailSamples,paintRoads,scatter,approaches} from '../../scenery/trails.js'
import {basins,paintBasin} from './pools.js'
import {bridgeDeck} from './footbridge.js'
import {headwaters} from './cascade.js'
import {forage} from './woodlandMotion.js'
import {springBank} from './spring.js'
import {pen,random,hash,canvas,clamp,tau} from '../../render/pen.js'
import {steps,ledgeY,banks,lake,bridge,creekY,creekStart,creekBank,spring,landscape} from '../geography.js'
import {maple,drift} from '../../scenery/seasonalDetails.js'
import {brush,rock,ink,wood,oak,shade,rope,milk,snow,ice} from './brush.js'

// Ground is an opaque tile wash. Moving water is composed over it from
// the same boundary curves so a new tide never invalidates the whole coast.
const seasonColors={
 spring:['#d3dca9','#c5d29e','#a8c79f','#e9efbb','#ffecc7','#87a387'],
 summer:['#c5d8a0','#bcd39b','#96c49b','#efebae','#f8e3b7','#679772'],
 autumn:['#e4d59d','#dcc690','#c1bc87','#f6df9d','#ffebc6','#aa8956'],
 winter:['#edf2e9','#dceae5','#c0d5dc','#fcf9ee','#efe5d1','#99a9a2']
}
const lawns='M774 1267Q799 1159 1055 1167L2944 1092Q3125 1129 3183 1280Q3233 1408 3141 1490C3113 1541 3213 1642 3156 1713Q3043 1802 2925 1845C2761 1933 2720 2065 2586 2148 Q2335 2268 2075 2192 Q1901 2166 1767 2284 Q1572 2444 1291 2453 C907 2466 781 2209 927 1996 Q1042 1829 998 1668 Q973 1520 857 1468Q716 1415 774 1267Z'
const lanes=new Map()
function trail(c,id,left,top,size,season,ridge=false){
 const key=ridge?id+'High':id
 if(!lanes.has(key))lanes.set(key,trailSamples((ridge?ridgePaths:paths)[id]))
 const winter=season==='winter'
 const dots=lanes.get(key).filter(([x,y])=>x>left-120&&x<left+size+120&&y>top-120&&y<top+size+120)
 if(!dots.length){approaches(c,key,left,top,size,season);return}
 paintRoads(c,dots,[[6,'#896b430e'],[3,winter?'#c7d6d7':'#be9d6b46'],[1,winter?'#fffdf1':'#ecd6aa'],
  [-1,winter?'#ece4d7':id==='valley'?'#efe0bd':'#f5e4bb'],[-9,winter?'#eee4d6':'#f7e9c8']])
 scatter(c,dots)
 const {oval,at,path,line}=pen(c)
 for(const [x,y,rad,,alpha] of dots){
  if(alpha<.36)continue
  const r=random((x*1119+y*3171)|0)
  if(r()<(ridge?.78:.68))continue
  for(let i=0;i<2;i++){
   const dx=x+rad*(r()-.5)*1.57,dy=y+rad*(r()-.5)*1.59
   if(winter&&r()>.73)at(dx,dy,()=>drift({line,path}),.36+r()*.46,-.2+r()*.34,.35+r()*.18)
   else if(r()<.35)oval(dx,dy,3+r()*7,2+r()*4,'#d0ad7866','#a8875a54',1,r()-.5)
   else oval(dx,dy,1+r()*4,.94+r()*1.62,'#ffffe79f')
  }
 }
 approaches(c,key,left,top,size,season)
}
function birchFloor(c,season,id,x,y,size,seed){
 const g=pen(c),{at,line,oval,path}=g
 const [a,b,d,e,f,stem]=seasonColors[season],winter=season==='winter'
 const isle=id==='isle',start=seed
 // Sample adjacent cells too. Strokes crossing a canvas tile edge keep
 // the same seed, including their angle and colour variation.
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
  const r=random(hash([start,i*size+x,j*size+y,15]))
  for(let p=0;p<64;p++){
   const px=x+i*size+r()*size,py=y+j*size+r()*size
   const rx=60+r()*131,ry=21+r()*84,k=r()*.7-.35
   if(px<x-205||px>x+size+205||py<y-206||py>y+size+206)continue
   const colors=isle?['#ecbd771b','#ffffe224','#fee7a620','#dca66412']:[b+'36',e+'3a',d+'30','#ffffef28']
   oval(px,py,rx,ry,colors[p%4],null,0,k)
  }
 }
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
  const baseX=i*size+x,baseY=j*size+y
  const r=random(hash([start,baseX,baseY,3]))
  for(let n=0;n<104;n++){
   const px=baseX+r()*size,py=baseY+r()*size,rot=(r()-.52)*.78,k=.42+r()*.79,z=r(),h=r()
   if(px<x-42||px>x+size+42||py<y-42||py>y+size+42)continue
   if(isle){
    at(px,py,()=>{
     if(z>.91){
      path('M-9 0 Q-4 -7 3 -4Q14 -2 9 3 Q3 6 -8 3Z',h>.5?'#dfb8868f':'#e9b5776f','#bb88596f',1.15)
      line('M-5 -1l5 -1',milk,1.74)
     }else if(z>.87){
      for(let i=0;i<5;i++)at(0,0,()=>path('M-2 0Q-1 -12 1 -11L3 0','#d88c6479',null),1,tau*i/5)
      oval(-.4,1,2,1.68,milk)
     }else{
      line('M-5 1q8 4 17 0',h>.54?'#fffbe0ba':'#dfbb7c7a',1.66)
      oval(-8,3,1.63,1.14,'#b98e5787')
     }
    },k,rot)
   }else if(winter){
    at(px,py,()=>{
     if(z>.68){
      path('M-16 4Q-16 0 -10 -1 Q-7 -6 -3 -4 Q4 -12 11 -2Q18 -2 16 4Q1 8 -16 4Z','#fffff4','#bdcecc',1.18)
      line('M-10 4q5 -1 9 0 M4 4l5 -1','#d3e4e5',1.72)
     }else{
      oval(1,0,17,4,'#80a8ba33')
      line('M-13 -3 Q-6 1 11 -2',snow,3.17)
      if(z<.23)line('M-5 -2l-6 -5 M-1 -2V-11 M3 -2l6 -6',shade+'97',1.83)
     }
    },k,rot*.5)
   }else at(px,py,()=>{
    if(z>.92&&season==='autumn'){maple(g,h>.42?'#e89962':'#efb45c');return}
    if(z>.65){
     line('M-6 0Q-7 -5 -12 -6 M-1 0Q-3 -9 1 -11 M3 1Q5 -6 12 -7',stem+'c0',1.55)
     if(z>.89){
      for(const s of [-1,1])oval(9*s,-8,3.45,2.64,h>.4?'#ffffeb':'#f4c46c',null,0,s*.34)
     }
    }else if(z>.43){
     oval(-7,-1,8.17,4.81,stem+'63',null,0,.61)
     oval(5,-4,9,4,stem+'71',null,0,-.79)
    }else{
     oval(2,1,6,3,'#fffece87');oval(-5,3,2.68,1.72,'#ffffedb3')
    }
   },k,rot)
  }
 }
}
function buttress(g,x,y,dir,h){
 const {at,path,line,frost,blade,winter}=g
 at(x,y,()=>{
  path('M-36 0 Q-46 -43 -33 -76 Q-34 -107 -11 -151 Q0 -177 23 -151 L36 -94 Q59 -54 52 -29 L59 3 Q15 12 -36 0Z','#b69f7d','#866f51',2.4)
  path('M-21 -5 Q1 -44 -9 -83L11 -137L24 -108 L29 -53L50 -22L44 -1Z','#92795a77',null)
  line('M-21 -115Q-25 -126 -9 -144 M8 -85l10 21M-29 -50l4 -14','#ead2a6',3.42)
  path('M-4 -1 Q-14 -39 12 -64 Q18 -93 49 -87 Q73 -81 73 -37 Q106 -14 89 4 Q39 9 -4 -1Z','#c4b195','#867253',2.45)
  line('M17 -67Q33 -84 44 -78 M72 -36l-17 -10 M3 -13l7 -14',rope,3.1)
  if(winter){frost(1,-152,.97,-.12);frost(37,-81,1.32)}
  else for(let j=-1;j<=1;j++)blade(36+j*6,-82,.93*j,.91)
 },dir,0,h/164)
 rock(g,x-21*dir,y+7,1.17,-dir)
 rock(g,x+77*dir,y+10,.72,dir)
}
function ledge(c,id,season,tx,ty,size){
 const g=brush(c,season,1723),{oval,line,path,at,winter,r,plank,frost}=g
 const st=steps[id],isle=id==='isle'
 const {left,right,x:cx,y:cy,half,rise}=st
 const base=x=>ledgeY(st,x)+rise
 let ridge='',lower=''
 for(let x=left;x<=right;x+=16){
  const y=ledgeY(st,x)
  ridge+='L'+x+' '+(y+3*Math.sin(x*.07))
  lower='L'+x+' '+(y+rise+3*Math.sin(x*.057))+lower
 }
 const topShape=isle?'M904 959 Q894 663 1224 584 Q1421 489 1754 438Q2031 332 2343 424Q2786 482 2941 759L2960 901':'M1504 870 Q1464 556 1519 313 Q1767 249 2010 302 Q2528 381 2915 322Q3444 238 3625 304 L3640 882'
 const turf=topShape+ridge.split('L').reverse().filter(Boolean).map(p=>'L'+p).join('')+'Z'
 const brink='M'+left+' '+ledgeY(st,left)+ridge+lower+'Z'
 path(brink,'#b59574','#927553',2.55)
 c.save();c.clip(new Path2D(brink))
 for(let x=left-14;x<=right;x+=39+r()*79){
  const y=ledgeY(st,x),h=rise*(.35+r()*.61)
  path('M'+x+' '+(y-8)+'q-13 64 3 '+h+'q19 -52 21 -71l15 -114Z',r()<.5?'#f1dbac38':'#86664c27',null)
  line('M'+(x+17)+' '+(y+rise*.41)+'q-6 16 -3 38','#805d496f',1.89)
  if(r()>.71)line('M'+(x+28)+' '+(y+rise*.53)+'l-3 13',rope,2.3)
 }
 c.restore()
 line('M'+right+' '+(base(right)+4)+lower,'#68533b55',6.3)
 path(turf,isle?seasonColors[season][0]:winter?'#e5efeb':season==='autumn'?'#dbc993':'#cad6af',isle?'#9b8966':null,2.64)
 if(!isle)line('M'+left+' '+ledgeY(st,left)+ridge,'#887453',2.5)
 c.save();c.clip(new Path2D(turf))
 for(let i=0;i<350;i++){
  const x=left+r()*(right-left),y=245+r()*800
  oval(x,y,13+r()*79,6+r()*28,i%2?'#ffffff31':'#69968619',null,0,r()-.5)
  if(i%4)line('M'+x+' '+y+'l5 -6 m-11 6l-2 -5',winter?'#cadae6':'#89a572',1.49)
 }
 trail(c,id,tx,ty,size,season,true)
 c.restore()
 for(let x=left;x<right;x+=55+r()*83){
  if(Math.abs(x-cx)<half+41)continue
  const y=ledgeY(st,x)
  if(r()>.6){
   const sprig=r()>.56?'#86a37b':'#b1bd80'
   for(let n=0;n<4;n++)at(x+n*11,y-3,()=>{
    line('M0 -6q-4 19 4 41','#74825c',1.62)
    for(let j=0;j<5;j++)oval(j%2?2:-6,4+j*7,7,3.7,sprig,'#69825b',1.23,j%2?-.71:.76)
    if(winter)frost(0,1,.51)
   },.62+r()*.89,-.2+r()*.32)
  }
  if(r()>.39)rock(g,x,base(x)+6,.62+r()*.95,r()<.5?-1:1)
  if(winter)frost(x,y,1.62+r())
  else{
   line('M'+x+' '+(y-8)+'l-4 -7m8 7l3 -8','#7b995e',1.86)
   line('M'+(x-30)+' '+(y-8)+'q19 2 36 0','#fff2b2c4',2.34)
  }
 }
 for(const edge of [left,right])buttress(g,edge,base(edge)+11,edge===left?-1:1,rise)
 // Each step has its own tread and front riser. The two side walls
 // follow the change in depth, wider towards the bottom of the picture.
 const depth=rise/11
 for(let i=0;i<12;i++){
  const y=cy-11+i*depth,w=half+1+i*1.97,dx=(i-4)*1.4
  at(cx+dx,y,()=>{
   path('M'+(-w)+' 1L'+w+' 0 L'+(w+2)+' '+depth+'L'+(-w-1)+' '+(depth+1)+'Z','#bd9269',ink,2.1)
   path('M'+(-w)+' 0L'+w+' 0L'+(w+1)+' 10L'+(-w-1)+' 11Z','#e4c99c',shade,1.53)
   line('M'+(-w+6)+' 8 Q-13 6 '+(w-8)+' 7','#fff0c1',1.81)
   if(winter){frost(i%3?-w+24:w-26,3,1.16,.027)}
   if(i%3!==2)line('M'+(r()*90-48)+' 2l31 -1','#c2a27b',1.41)
   line('M'+(-w+6)+' 18l9 -1 M'+(w-30)+' 15l12 -1','#9466408c',1.46)
  },1,(r()-.5)*.023)
 }
 for(const d of [-1,1]){
  const X=cx+half*d
  const dx=16+d*27
  line('M'+X+' '+(cy-29)+'l'+dx+' '+(rise+40),shade,16)
  line('M'+X+' '+(cy-29)+'l'+dx+' '+(rise+40),oak,10)
  for(let j=0;j<3;j++)at(X+dx*j/2,cy+j*(rise+13)/2,()=>{
   plank(0,-34,69,15,Math.PI/2,wood)
   oval(0,-70,9.24,5.26,rope,ink,1.92)
   if(winter)frost(0,-72,.62)
  })
  for(let i=0;i<2;i++){
   const q='M'+(X+i*dx/2)+' '+(cy-52+i*(rise+13)/2)+'q'+(dx*.33)+' '+(rise*.36)+' '+(dx*.5)+' '+((rise+13)/2)
   line(q,shade,5.61);line(q,rope,2.92)
  }
 }
}
function foragePatch(c,season,spot){
 const {x,y,kind}=spot
 const {at,r,oval,path,line,winter,autumn,blade,bloom,frost}=brush(c,season,Math.imul(Math.round(x*619+y),78184677))
 const straw=winter?'#bd946a':autumn?'#db9b53':'#9eb16b'
 const elk=kind==='moose',size=elk?1:kind==='boar'?.92:.68
 at(x,y,()=>{
  oval(0,2,22+r()*6,4.1,'#8861382c')
  if(elk){
   for(const d of [-1,1]){
    const n=2+Math.floor(3*r())
    for(let i=0;i<n;i++)blade(d*(1+i*5),3-r()*4,d*(r()*.46+.56),.57+r()*.62,straw)
   }
   if(!winter&&r()>.51)bloom(-11,-12,.61,autumn?'#fec769':'#ffedce')
   const neighbours=Math.floor(r()*5)
   for(let j=0;j<neighbours;j++){
    const dx=r()*44-22,dy=22*r()-14
    blade(dx,dy,r()*2-1,.44+.26*r(),straw)
    if(!winter&&r()>.83)bloom(dx,dy-5,.42,autumn?'#fff2b6':'#fff7e3')
   }
   if(winter)frost(8,1,.69)
  }else{
   const acorns=kind==='piglet'?0:spot.i===3?2:1
   const clover=kind==='piglet'&&spot.i===5
   for(let i=0,n=2+Math.floor(r()*5);i<n;i++){
    const a=r()*2-1,b=r()*2-1,hue=i%2===0?straw:autumn?'#de8c5f':'#bfaa6f'
    blade(a*27,b*8,.4+a+b*.62,.33+r()*.47,hue)
   }
   if(clover&&!winter)bloom(-13,-3,.52,'#fce6bc')
   for(let i=0;i<acorns;i++){
    at(i*15+r()*4-4,r()*8-2,()=>{
     path('M-4 -6Q-5 -1 0 .3Q5 -1 4 -6Z','#d29963',shade,1.32)
     path('M-5 -5Q-6 -11 0 -10Q6 -10 5 -5Z','#95613d',ink,1.27)
     line('M0 -10l1 -2',ink,1.22)
    },.74+r()*.47,r()*2.81-1.42)
   }
   if(winter)frost(-11,1,.52)
  }
  for(let i=0;i<5;i++)oval(56*r()-28,10*r()-1,.8+1.57*r(),1.13,'#93563873')
 },size*(r()>.5?1:-1),r()*.16-.08,size)
}
function pond(c,season){
 const g=brush(c,season,3315),{r,at,path,line,oval,winter,frost}=g
 const {x,y,rx,ry}=spring
 oval(x,y+4,rx+17,ry+14,'#b7a586','#816e56',2.68)
 oval(x,y-1,rx-1,ry-4,'#98cebd','#d5ded1',5)
 oval(x-16,y,rx-28,ry-18,'#75b9b496')
 oval(x+48,y+19,rx*.49,ry*.46,'#d3f3cb59')
 for(let j=0;j<18;j++){
  const a=j*tau/18+.08
  if(a>1.02&&a<2.19)continue
  rock(g,x+rx*Math.cos(a),y+ry*Math.sin(a)+7,.83+r()*.68,j%2?1:-1)
 }
 springBank(c,g)
 line('M505 939q19 28 78 37M781 865q74 9 98 35 M589 995l42 7','#e9fbe0',3.14)
}
// Trace the creek and lake as one shoreline. Each bank rounds its own
// headland at the outlet, so no end-cap or underwater join can show.
let stream
function channel(){
 if(stream)return stream
 const p=new Path2D()
 const shore=(y,d=0)=>{
  const width=7*Math.sin(y*.062)+6*Math.cos(y*.043)
  return banks(lake,y)[d]+width*(d?.76:1)
 }
 p.moveTo(creekStart,creekBank(creekStart,-1))
 for(let x=creekStart+8;x<=2832;x+=8)p.lineTo(x,creekBank(x,-1))
 p.bezierCurveTo(2876,1781,2883,1764,shore(1740),1740)
 for(let y=1730;y>=1320;y-=10)p.lineTo(shore(y),y)
 for(let y=1320;y<=1910;y+=10)p.lineTo(shore(y,1),y)
 for(let y=1910;y>=1880;y-=10)p.lineTo(shore(y),y)
 p.bezierCurveTo(3062,1861,3027,1877,2976,creekBank(2976,1))
 for(let x=2968;x>=creekStart;x-=8)p.lineTo(x,creekBank(x,1))
 p.closePath()
 return stream=p
}
function shallows(c,season,left,top,k){
 const g=brush(c,season,38),{line,path,oval,at,blade,bloom,frost,winter}=g
 const near=(x,y)=>x>left-106&&x<left+k+106&&y>top-118&&y<top+k+118
 const start=Math.floor((left-164)/121),end=Math.ceil((left+k+164)/121)
 // Locally seeded patches, so a tuft spanning two ground tiles is identical.
 for(let i=start;i<=end;i++){
  const r=random(Math.imul(16777619,i+11237)),x=i*121+17+r()*92
  if(x>=2748||Math.abs(x-bridge.x)<188)continue
  const d=r()<.53?-1:1,bank=creekBank(x,d)
  if(!near(x,bank)||(d>0&&x>1270&&x<1430))continue
  const y=bank+d*(5-22*r()),scale=.57+r()*.56
  at(x,y,()=>{
   oval(0,0,48,9,'#47797143')
   if(r()<.68)oval(-14,-6,42,13,'#fcf3b82e',null,0,-.12)
   line('M-52 4q21 4 38 2m11 .1q18 3 40 -4','#f1f7e99e',2.52)
  },scale,-.086-r()*.2)
  rock(g,x,y,scale*(.59+r()*.43),i%2?1:-1)
  if(r()<.55)rock(g,x+27*scale,y+4*scale,scale*.39,-1)
  if(x>2100&&d>0)continue
  const u=x+28+r()*27,v=creekBank(u,d)+d*14
  at(u,v,()=>{
   const high=r()>.58,reed=season==='autumn'?'#a98251':'#869258'
   if(high){
    for(let j=-1;j<=1;j++){
     const h=20+22*r()
     line('M'+(j*6)+' 3 q'+(j*1.8)+' -13 '+(j*6)+' '+(-h),winter?'#aa895c':reed,1.91)
     oval(j*12,3-h,3,7.1,'#af7847','#805f42',1.18,.19*j)
    }
   }
   for(let j=-2;j<=2;j++)blade(j*5,3+2*r(),.54*j,.65+r()*.56,winter?'#afa481':reed)
   if(winter)frost(3,2,.77)
   else if(!high&&season==='spring')bloom(-9,-15,.71,'#fff2d0')
  },scale)
 }
 // Small gravel shoals sit inside the water, never on the path.
 for(let i=start;i<=end;i++){
  const x=121*i+32
  if(x>723||!near(x,creekY(x)))continue
  const r=random(Math.imul(i+237,7539313))
  if(r()<.52)continue
  const y=creekY(x)+(r()-.5)*72
  at(x,y,()=>{
   path('M-54 6Q-39 -8 -21 -6C1 -13 34 -11 51 -1Q40 6 8 7Q-26 12 -54 6Z',winter?'#d9e8df73':'#c1e0c470',null)
   for(let j=0;j<8;j++)oval(r()*72-37,r()*9-6,r()*6+1,r()*2+1,'#597b7566')
   line('M-57 5 Q-40 10 -15 8 M-6 8Q17 9 30 4','#fffde5b3',1.85)
  },.69+r()*.71,-r()*.41)
 }
}
function river(c,season,left,top,k){
 const g=brush(c,season,145),{line,path,oval,r,winter}=g
 const water=winter?'#a1c9cf':'#87c4bd'
 const stream=channel()
 for(const [width,colour] of [[23,'#9d9465'],[18,winter?'#c5d4d3':'#e4c595'],[9,winter?snow:'#eff2cf']]){
  c.strokeStyle=colour;c.lineWidth=width;c.stroke(stream)
 }
 c.fillStyle=water;c.fill(stream)
 c.save();c.clip(stream)
 c.lineWidth=28;c.strokeStyle='#638e9836';c.stroke(stream)
 c.lineWidth=5;c.strokeStyle='#e6f3dfa6';c.stroke(stream)
 c.restore()
 shallows(c,season,left,top,k)
 for(let j=0;j<77;j++){
  const x=2845+865*r(),y=1425+r()*347
  const [a,b]=banks(lake,y)
  if(x-a<121||b-x<121)continue
  oval(x,y,r()*104+26,18+r()*31,j%2?'#629caa24':'#d5f3da2e',null,0,(r()-.5)*.41)
 }
 for(let j=0;j<21;j++){
  const x=2875+Math.sin(j*32)*119,y=1606+Math.sin(j*28)*150
  if(x<banks(lake,y)[0]+38)continue
  oval(x,y,11+r()*7,7+r()*2,winter?'#d3e5de':'#a5bb7f','#63827c',1.24)
  line('M'+x+' '+y+'l-7 -4','#8b9d78',1.42)
  if(j%5===0&&!winter)g.bloom(x,y-6,.79,'#ffeadf')
 }
 if(winter){
  path('M2800 1589 Q2898 1581 2970 1649 Q3117 1643 3088 1712Q3142 1785 2992 1787Z','#e2efe6','#b9d7d5',2)
  line('M2847 1605l35 50 60 -5 -12 41 39 18 M2929 1692l-21 29',snow,2.34)
 }
 for(const [x,y,k] of [[2822,1483,1],[2977,1425,1.25],[3107,1392,1.46],[3506,1366,1.64],[3664,1402,1.13],[3824,1649,1],[3060,1842,.73],[3725,1791,.87],[3400,1901,.57]])rock(g,x,y,k)
 if(left<=bridge.x+170&&left+k>=bridge.x-160&&top<=bridge.y+174&&top+k>=bridge.y-159)bridgeDeck(c,season)
}
function tile(region,i,j,season,density){
 const id=region.id,isle=id==='isle',k=tileSize
 const im=canvas((k+4)*density,(k+4)*density),c=im.getContext('2d',{alpha:false})
 c.scale(density,density)
 const x=i*k,y=j*k
 const visible=(l,t,w,h)=>x<l+w+4&&y<t+h+4&&x+k+4>l&&y+k+4>t
 c.translate(2-x,2-y)
 c.fillStyle=isle?(season==='winter'?'#f0e3c6':'#f7dfa6'):seasonColors[season][0]
 c.fillRect(x-3,y-3,k+6,k+6)
 if(!isle&&y<670){
  panorama(c,season)
  // A single hand-drawn skyline bounds the meadow on both sides
  // of each tile. Never wash a grass texture over the distant ridge.
 }
 if(isle){
  const {path,line}=pen(c)
  path(lawns,seasonColors[season][0],'#c9bd8b',9)
  line(lawns,'#fff1bb8c',5)
 }
 if(isle||y>=0){
  c.save()
  if(!isle&&y<580)c.clip(new Path2D(skyline+'L6734 1190L-2300 1190Z'))
  birchFloor(c,season,id,x,y,k,hash(id))
  c.restore()
 }
 if(isle){
  c.save();c.clip(new Path2D(lawns))
  // Grass around the village has the small shoots and leaves of a
  // garden, with a paler fringe where it grows into the sand.
  c.fillStyle=seasonColors[season][0]+'e3';c.fillRect(x-5,y-5,k+13,k+13)
  birchFloor(c,season,'village',x,y,k,hash('village'))
  c.restore()
 }
 trail(c,id,x,y,k,season)
 if(isle){
  for(const b of basins)if(visible(b.x-b.rx-99,b.y-b.ry-86,2*b.rx+198,2*b.ry+172))paintBasin(c,b,season)
 }else{
  if(visible(375,757,646,343))pond(c,season)
  if(visible(creekStart,1190,4000-creekStart,landscape.valley.bottom-1190+128))river(c,season,x,y,k)
 }
 if(visible(isle?735:1310,110,isle?2430:2510,1175))ledge(c,id,season,x,y,k)
 if(!isle)for(const spot of forage)if(visible(spot.x-52,spot.y-42,104,70))foragePatch(c,season,spot)
 if(!isle&&visible(2990,793,645,520))headwaters(c,season)
 return im
}
// A wide view can need over a hundred tiles at once. Keep the complete
// viewport resident. At panorama scale downsample the ground washes only,
// leaving inked silhouettes, feet and ripples at full screen resolution.
const tileSize=560,cache=new Map()
let pixels=0
export function terrain(c,site,view,season){
 const {left,top,right,bottom}=view
 const l=Math.floor(left/tileSize),r=Math.floor(right/tileSize)
 const a=Math.floor(top/tileSize),b=Math.floor(bottom/tileSize)
 const size=tileSize+4,density=(right-left)*(bottom-top)>12600000?.5:1
 const budget=Math.max(63*size**2,(r-l+2)*(b-a+2)*(size*density)**2)
 for(let i=l;i<=r;i++)for(let j=a;j<=b;j++){
  const x=i*tileSize,y=j*tileSize
  if(site.id==='isle'&&(x<-tileSize||x>4100||y<-tileSize||y>2900))continue
  const key=site.id+':'+i+','+j+':'+season+':'+density
  let im=cache.get(key)
  if(im)cache.delete(key)
  else{
   im=tile(site,i,j,season,density)
   pixels+=im.width*im.height
  }
  cache.set(key,im)
  c.drawImage(im,x-2,y-2,size,size)
 }
 while(pixels>budget){
  const key=cache.keys().next().value,im=cache.get(key)
  pixels-=im.width*im.height
  cache.delete(key)
 }
}
