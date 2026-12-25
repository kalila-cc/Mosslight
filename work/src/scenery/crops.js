import {drift} from './seasonalDetails.js'
import {pen, random, hash, clamp} from '../render/pen.js'

const earth='#79543f', edge='#515e40', gold='#fff3bd', moss='#86a46c', sage='#a7c491', lime='#c4d78a'
const lobes=[
 'M0 0 Q-12 -5 -10 -15 C-10 -27 5 -32 9 -19 Q14 -9 0 0Z',
 'M0 0 Q-11 -7 -10 -12 Q-9 -15 -6 -14 Q-12 -24 -5 -22 C-7 -33 6 -33 6 -22 Q13 -23 8 -12 Q16 -11 0 0Z',
 'M0 0 Q-6 0 -10 -7 Q-19 -8 -12 -18 Q-9 -26 -5 -23 Q0 -34 5 -23 Q15 -27 13 -14 Q20 -5 0 0Z'
]
function leaf(g,x,y,a,k,color,form=0,w=1){
 g.at(x,y,()=>{
  g.path(lobes[form],color,edge,1.55)
  g.path('M-2 -3 Q-11 -16 -2 -23 Q-6 -14 -2 -3','#fff5bf68',null)
  g.line('M0 1 Q2 -9 0 -20 M1 -8 l-6 -6 M1 -12 l4 -5','#586839',1.18)
 },k*w,a,k)
}
function bloom(g,x,y,k){
 g.at(x,y,()=>{
  g.path('M0 -5 Q7 -13 5 -3 Q14 -1 5 3 Q4 12 -2 5 Q-13 8 -7 0 Q-11 -10 0 -5Z','#ffe491','#94663e',1.55)
  g.oval(0,0,3,3,'#e89b37')
 },k)
}
function cabbage(g){
 const {oval,path,line}=g
 oval(0,-14,19,17,'#bddb92',edge,1.6)
 path('M-16 -15 Q-11 -32 7 -27 Q-5 -27 -16 -15','#f5fabb',null)
 line('M-7 -28 Q8 -26 11 -11 M2 -23 l7 -3','#729054',1.2)
 path('M9 -1 C-7 4 -24 -3 -21 -20 Q-17 -24 -9 -18 Q5 -17 9 -1Z','#9ac58d',edge,1.45)
 path('M-8 1 C-3 -11 15 -26 21 -16 Q25 2 -8 1Z','#88b794',edge,1.45)
 line('M-16 -15 L-3 -5 M-10 -10 l1 -4 M0 -4 Q9 -6 16 -14 M10 -9 l5 1','#e2efaf',1.7)
}
function root(g,carrot){
 const {path,line,oval}=g
 if(carrot){
  path('M-10 -9 Q-11 -17 0 -17 Q13 -17 10 -6 Q6 9 0 14 Q-6 10 -10 -9Z','#f79d4d','#894d30',1.7)
  path('M6 -14 Q14 -10 0 12 Q6 -5 6 -14','#db713e',null)
  line('M-9 -6 h6 M8 -1 h-5 M-4 6 h4','#ae5b32',1.45)
 }else{
  path('M-13 -6 C-15 -24 16 -24 13 -6 Q12 4 2 7 L-1 12 L-2 7 Q-13 4 -13 -6Z','#fff4db','#804042',1.6)
  path('M-12 -6 C-14 -23 15 -23 12 -6 C10 2 -12 4 -12 -6','#e36975',null)
 }
 oval(-5,-12,3.4,1.8,'#ffebba',null,0,-.55)
}
function tomato(g,t){
 const {oval,path}=g
 oval(0,0,11,10,['#aac976','#eeac51','#ed6650'][t],'#754436',1.55)
 path('M-9 3 Q4 10 9 -4 Q10 6 2 9 Q-6 10 -9 3','#983c313d',null)
 path('M0 -9 L-6 -12 L-4 -8 L-8 -6 L-2 -6 L2 -3 L3 -7 L8 -7 L4 -10 L5 -13Z',moss,edge,1.1)
 oval(-5,-3,2.3,1.45,'#fff0c2',null,0,-.75)
}
function pumpkin(g,t){
 const {path,oval,line}=g
 path('M-4 -21 Q-2 -28 -8 -33 L-2 -35 Q3 -32 4 -20Z','#90a15c',edge,1.7)
 for(const i of [-2,2,-1,1,0]){
  oval(i*7,-11,9,15-Math.abs(i),[t===0?'#a4bd66':t===1?'#edbd55':'#ffa445',t===0?'#8da95f':t===1?'#daa844':'#f78c3e'][Math.abs(i)%2],t?'#99532d':edge,1.55,i*.08)
 }
 line('M-5 -17 q0 -4 3 -5 M-13 -16 l2 -4 M10 -20 l1 3',gold,2)
}
function ear(g){
 const {path,line,oval}=g
 line('M0 -26 q1 -7 5 -9 M0 -25 l-2 -9','#af7036',2)
 oval(0,-13,8,17,'#ffd667','#8a572d',1.6)
 line('M-6 -22 h12 M-7 -16 h14 M-7 -10 h14 M-2 -27 v21 M3 -27 v17','#cf852e',1.2)
 path('M0 5 Q-14 0 -12 -22 Q-4 -18 1 -5 Q3 -13 12 -16 Q10 2 0 5Z',lime,edge,1.6)
}
function label(g,type){
 const {path,oval,at,line}=g
 oval(0,0,13,4,'#683c364b')
 path('M-3 0 L-5 -32 L4 -34 L3 0 Q1 2 -3 0','#ca9463',earth,1.8)
 line('M0 -3 l-1 -8','#a16a4a',1.2)
 const plank='M-21 -45 Q-21 -51 -16 -50 L17 -51 Q22 -51 21 -44 L20 -36 L18 -34 L21 -33 L22 -22 Q21 -17 14 -18 L-6 -17 L-7 -19 L-9 -17 L-18 -17 Q-23 -18 -21 -25Z'
 at(0,3,()=>path(plank,'#d59861',earth,1.9))
 path(plank,'#fff1cd',earth,1.7)
 line('M-17 -46 q7 -2 14 -1 M7 -21 l10 -1','#ecc98e',1.35)
 for(const x of [-16,16]) oval(x,-34,1.65,1.6,earth)
 at(0,-34,()=>{
  if(type==='corn') at(-3,10,()=>ear(g),.71,.4)
  else if(type==='tomato') tomato(g,2)
  else if(type==='pumpkin') at(0,8,()=>pumpkin(g,2),.62)
  else if(type==='cabbage') at(0,11,()=>cabbage(g),.69)
  else at(0,4,()=>{
   leaf(g,0,-14,-.72,.5,moss)
   leaf(g,0,-14,.58,.56,lime)
   root(g,type==='carrot')
  },.71,.49)
 })
}

function stalk(g,d,flip){
 const {path,line,at}=g
 line('M0 0 Q-6 -34 0 -78',edge,6)
 line('M0 0 Q-6 -34 0 -78','#aec366',3)
 for(let i=0;i<d+1;i++){
  at(-2,-6-i*(59/d),()=>{
   path('M0 0 Q-14 -38 -34 -20 Q-18 -26 0 -13Z',i%3===0?lime:moss,edge,1.55)
   line('M-3 -6 Q-12 -21 -22 -22','#ebf5aa',1.35)
  },(i%2?-1:1)*flip*(1-i*.035),.1-i*.09,1)
 }
 if(d>=4){
  line('M0 -71 l-7 -17 M0 -71 l1 -22 M0 -71 l9 -16','#a37637',3)
  line('M-6 -86 l3 7 M1 -91 v9 M8 -86 l-3 6','#ffdb85',2)
 }
 if(d>=5) at(2,-29,()=>ear(g),d===5?.69:1,.42*flip)
 if(d===6) at(-2,-18,()=>ear(g),.74,-.53*flip)
}
function plant(g,type,d,flip,u){
 const {oval,path,line,at}=g
 const carrot=type==='carrot', roots=carrot||type==='radish'
 oval(0,0,9+d*2,4+d*.5,'#60372047')
 if(!d){
  oval(0,-1,7,3,'#87563f')
  oval(-1,-2,3.4,2,'#ffe3a8',earth,1,-.54)
  return
 }
 if(d===1){
  line('M0 1 L0 -8',edge,2)
  leaf(g,0,-6,-1,.46,moss,0,.64)
  leaf(g,0,-6,.89,.54,lime,0,.74)
  return
 }
 at(0,0,()=>{
  if(type==='corn') return stalk(g,d,flip)
  if(type==='tomato'){
   line('M1 0 L4 -69','#815239',5)
   line('M1 0 L4 -69','#cd9762',2.4)
   line('M0 0 Q-9 -26 2 -55 M-3 -20 L-15 -32 M-2 -36 L14 -44',edge,4)
   line('M0 0 Q-9 -26 2 -55 M-3 -20 L-15 -32 M-2 -36 L14 -44',moss,2)
   line('M-6 -29 l11 2 M-5 -26 l10 -3','#ffe399',2)
   for(let i=0;i<d+1;i++){
    const s=i%2?-1:1
    leaf(g,-1,-53+i*7,s*flip*(.73+i*.17),.9-i*.027,[sage,lime,moss][i%3],1)
   }
   if(d>=3) bloom(g,-19*flip,-37,.72)
   if(d>=4){
    at(13*flip,-36,()=>tomato(g,d-4),.6+(d-4)*.22)
    at(-15*flip,-22,()=>tomato(g,d===6&&u>.4?1:d-4),.68+(d-4)*.27)
    if(d===6)at(4*flip,-15,()=>tomato(g,2),.86)
   }
   return
  }
  if(roots){
   const h=[0,0,2,5,8,11,14][d]
   for(let i=0;i<Math.min(5,d+1);i++){
    const angle=[-1.09,.94,-.55,.36,-.05][i]*flip
    at(0,-h,()=>{
     line('M0 0 v-16',edge,2.4)
     if(carrot) for(const j of [-1,1])leaf(g,0,-7,j*.61,.62,i%2?lime:moss,1,.29)
     leaf(g,0,-11,0,.92+u*.2,[moss,lime,sage,moss,lime][i],1,carrot?.61:1)
    },i===0?.85:1,angle)
   }
   if(d>=3){
    g.c.save()
    g.c.clip(new Path2D("M-18 1 Q-11 -4 -5 0 Q0 -2 5 0 Q13 -3 18 1 V-22 H-18Z"))
    at(0,1,()=>root(g,carrot),h/14)
    g.c.restore()
    line('M-18 1 Q-11 -4 -5 0 Q0 -2 5 0 Q13 -3 18 1',earth,1.45)
    oval(-7,4,3,1.4,earth)
   }
   return
  }
  const vine=type==='pumpkin'
  if(vine){
   line('M0 0 Q-41 7 -34 -9 Q-30 -16 -28 -10 Q-28 -6 -31 -7 M0 0 Q41 3 34 -18',edge,2.3)
   if(d>=3)bloom(g,29,-19,.95)
  }
  for(let i=0;i<Math.min(d+2,7);i++){
   const a=flip*[-1.53,1.31,-.84,.48,-.19,1.78,-1.88][i]
   leaf(g,0,-5,a,(vine?1.3:1.06)+u*.12,[moss,sage,lime,moss,sage][i%5],2)
  }
  if(vine&&d>=4) at(-5*flip,1,()=>pumpkin(g,d-4),.55+.26*(d-4))
  if(!vine&&d>=3) at(0,2,()=>cabbage(g),.42+.21*(d-3))
 },[0,0,.4,.56,.73,.88,1][d])
}
// Draw a continuous contour through uneven clods. The same silhouette
// supplies both the face of the bank and its top edge.
function mound(points){
 const p=new Path2D()
 const [a,b]=points.at(-1)
 p.moveTo((a+points[0][0])/2,(b+points[0][1])/2)
 points.forEach(([x,y],i)=>{
  const [u,v]=points[(i+1)%points.length]
  p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
 })
 p.closePath()
 return p
}
function soil(g,r,wet){
 const {at,oval,path,line}=g
 const bank=wet?'#986347':'#bd825b',soil=wet?'#b27f5d':'#dcab7d'
 const rim=[[-129,-18],[-127-r()*7,-29],[-119,-43],[-121+r()*9,-58],[-110,-79],[-102-r()*6,-101],[-92,-106]]
 for(let x=-84;x<86;x+=12+r()*21)rim.push([x,-104-r()*9])
 rim.push([96,-105],[108,-95],[107+r()*8,-74],[122,-56],[120+r()*7,-43],[132,-26],[127,-12],[113,-10])
 for(let x=101;x>-113;x-=10+r()*15)rim.push([x,-9-r()*7])
 rim.push([-121,-11])
 const bed=mound(rim)
 at(0,12,()=>path(bed,'#55462d35',null))
 at(0,8,()=>path(bed,wet?'#80543f':'#a16a49',earth,1.8))
 path(bed,bank,earth,1.9)
 for(const [x,y] of rim){
  if(y>-17&&r()<.75)at(x,y+2,()=>line('M0 0 l-2 3 m3 -1 l1 2',earth,1.2),.58+r()*.7,r()-.5)
 }
 for(const [y,w] of [[-80,100],[-35,118]]){
  const clods=[]
  for(let x=9-w;x<w-6;x+=9+r()*16)clods.push([x,y-14-r()*9])
  clods.push([w-4,y-14],[w+4*r(),y+4],[w-5,y+14])
  for(let x=w-12;x>8-w;x-=10+r()*14)clods.push([x,y+12+r()*7])
  clods.push([-w,y+14],[-w-r()*5,y+3],[-w+3,y-9])
  const row=mound(clods)
  at(0,3,()=>path(row,'#77493288',null))
  path(row,soil,'#895438',1.5)
  for(const [x,z] of clods)if(z<y-14&&r()<.81){
   at(x,z+4,()=>line('M-8 1 Q0 -1 8 0',wet?'#d19b75':'#f6d39c',2.2),.5+r()*.84,(r()-.5)*.24,1)
  }
  for(let j=0;j<65;j++){
   const x=(r()-.5)*(w*2-18),z=y+r()*23-12
   oval(x,z,1+r()*2,.6+r()*.9,j%3?'#73442769':'#ffdb988f',null,0,r()-.5)
   if(r()<.22)oval(x+3,z+2,1,.75,'#85503c8a')
  }
 }
 for(let i=0;i<13;i++){
  const x=(r()-.5)*222,y=(i%2?-11:-58)+r()*7-3
  const count=1+Math.floor(r()*3)
  for(let j=0;j<count;j++){
   at(x+j*6,y+r()*4-2,()=>{
    path('M-5 1 Q-5 -2 -1 -3 Q3 -4 5 1 Q4 3 -2 3Z',j?'#d29d69':'#ceae8e',earth,1.3)
    line('M-2 -1 L1 -2','#f9d7a8',1.45)
   },.48+r()*.57,r()-.5)
  }
 }
}
export function drawBed(c,v,seed,season='spring'){
 c.save()
 const [type,day,rain,opening]=String(v).split(':'), d=clamp(+day|0,0,6),wet=rain==='wet'
 const g=pen(c),{oval,line,at}=g,r=random(hash('plot'+seed))
 // All growth stages share the same ground plane, holes and label.
 const side=r()<.5?-1:1
 c.transform(1,(r()-.5)*.074,(r()-.5)*.09,1,0,0)
 soil(g,random(hash('earth'+seed)),wet)
 const n=type==='carrot'||type==='radish'?5:type==='pumpkin'?3:4
 for(let row=0;row<2;row++){
  const count=n-row
  const holes=[]
  for(let j=0;j<count;j++){
   const x=(row?-20*side:0)+(j-(count-1)/2)*(row?176:188)/count+(r()-.5)*13
   const y=(row?-34:-78)+(r()-.5)*12+(j%2?3:-3)
   const k=(row?1:.9)*(.82+.26*r()),a=(r()-.5)*.31
   holes.push({x,y,k,a,flip:r()<.5?1:-1,u:r()})
  }
  for(const {x,y,k,a,flip,u} of holes.sort((a,b)=>a.y-b.y)){
   at(x,y,()=>plant(g,type,d,flip,u),k,a)
   if(wet&&d>1){
    oval(x-5,y-4,2.1,1.8,'#d6f9ffbd','#62858e',.65)
    oval(x-6,y-5,.85,.74,'white')
   }
  }
 }
 if(season==='winter')coldFrame(g,type,random(hash('frost'+seed)),(+opening||0)/6)
 const postX=side*(92+r()*14),postY=-12-r()*12,scale=.88+r()*.15,tilt=(r()-.5)*.4
 if(season!=='winter'){
  for(const sign of [-1,1]){
   const tufts=1+Math.floor(r()*4)
   for(let j=0;j<tufts;j++){
    const y=-7-r()*54
    at(sign*(124+y*.22+r()*6),y,()=>{
     line('M-6 -6 Q-2 -5 0 0 Q-1 -8 1 -11 M2 0 Q3 -5 7 -6',season==='autumn'?'#be954b':'#789054',1.9)
    },.65+r()*.6,(r()-.5)*.55)
   }
  }
 }
 at(postX,postY,()=>label(g,type),scale,tilt)
 c.restore()
}

// Keep the crop and growth visible under a translucent winter cover.
function coldFrame(g,type,r,open){
 const {path,line,at,oval}=g
 const ridge=type==='corn'?-184:type==='tomato'?-163:-140-r()*6,edge='#866d51'
 // A bamboo ridge and bowed hoops share the same apex. The ends taper
 // toward the far row and flare a little toward the near corners.
 // Roll up the near sheet before a hand or the stream reaches the plants.
 const lip=-19-49*open,width=124-13.72*open
 const roof='M-103 -94 Q-104 '+ridge+' -96 '+ridge+' H96 Q104 '+ridge+' 103 -94 L'+width+' '+lip+' H'+(-width)+'Z'
 path(roof,'#b5e5fd42',edge,1.7)
 line('M'+(4-width)+' '+(lip+1)+' H'+(width-4)+' M-98 '+(ridge+21)+'H98','#fcfaffb3',3)
 for(const s of [-1,1])at(0,0,()=>{
  const end='M96 '+ridge+' Q119 '+ridge+' 124 -19 L103 -94 Q104 '+ridge+' 96 '+ridge+'Z'
  path(end,'#b5d9e999',edge,1.65)
 },s,0,1)
 // Leave the middle bay clear so the spout can reach the roots.
 for(const x of [-124,-61,61,124]){
  const rib='M'+(x*.775)+' '+ridge+' Q'+[x*.953,ridge+2,x,-19].join(' ')
  line(rib,edge,4.2);line(rib,'#fff6db',2.1)
  oval(x,-18,4,3,'#b78b64',edge,1.5)
 }
 if(open>0){
  const roll='M'+(-width)+' '+lip+' Q-30 '+(lip+4)+' '+width+' '+lip
  line(roll,edge,3.2+6*open)
  line(roll,'#c2e1da',1.4+5.5*open)
  line(roll,'#f9fff6',1.64)
  for(const d of [-1,1])line('M'+(d*58)+' '+(lip-4)+' l.2 10',edge,2.35)
 }
 line('M-96 '+ridge+'H96',edge,4.3)
 line('M-96 '+ridge+'H96','#ffeec8',2.3)
 for(let x=-91+r()*34;x<84;x+=44+r()*59){
  at(x,ridge,()=>drift(g),.56+r()*.78,0,.5+r()*.34)
 }
 for(const s of [-1,1]){
  at(s*(36+r()*57),-9+r()*5,()=>drift(g),.81+r()*.92,0,.48+r()*.37)
 }
 line('M20 '+(ridge+20)+'l9 -11 m1 11 l5 -5 M-45 -64 l16 -24 m-3 23 l7 -11','#ffffffb3',3.35)
}
