import {strandTile} from './strand.js'
import {maple} from './seasonalDetails.js'
import {pen,random,canvas,tau} from '../render/pen.js'
const routes=[
 'M-310 1070 Q370 1150 732 906 T1350 1185 Q1530 1280 1730 1221 C1990 1160 2100 1350 2320 1284 Q2630 1200 2720 1000 T3328 829 C3539 821 3703 746 3890 773 C4034 795 4143 811 4304 767 S4555 747 4666 777 Q4795 779 4890 733 T5166 744',
 'M1670 -240 Q1630 366 1870 765 C1937 881 1802 1037 1812 1199 S1755 1420 1878 1634 Q1970 1787 1698 2010 T1510 2910',
 'M-200 2029 Q301 2129 656 1948 T1090 1719 Q1398 1648 1468 1449 T1810 1242',
 'M3200 2240 Q2950 1898 2675 1790 T2314 1448 Q2212 1182 2410 946 Q2548 796 2824 809 C3220 886 3144 1192 3533 1257 Q4033 1364 4462 1246 T4922 1378 Q5001 1420 5180 1430',
 'M755 883 Q933 830 1198 892 Q1660 962 1875 787 Q2020 638 2380 861',
 'M766 1830 Q1190 1660 1382 1944 T2010 2047 Q2440 1947 2700 1740',
 'M2980 2010 Q3280 2111 3428 1948 Q3471 1885 3456 1690 T3543 1255 Q3733 1034 3557 804',
 'M3448 1904 Q3686 2077 4100 2021 T4549 1796 Q4485 1427 4554 1231',
 'M3618 1087 C3765 1098 3924 1044 4090 1062 S4400 1126 4572 1088 Q4696 1073 4815 1126 Q4935 1177 5076 1211'
]
const lanes=['M1561 1072 C1537 1177 1631 1224 1680 1232','M786 634 Q717 761 830 870','M2575 687 Q2558 832 2730 863','M2780 1541 Q2763 1750 2614 1746','M1718 1853 Q1733 1954 1815 2019','M1320 1550 Q1062 1279 825 1320','M2063 1291 Q2399 1257 2628 1411',
 'M3398 731 L3400 835','M3480 1087 Q3467 1177 3582 1232','M3954 475 C3985 572 3916 660 3963 786 S3961 966 3975 1064','M4346 475 C4290 600 4375 697 4340 769 Q4329 831 4358 921 T4349 1081',
 'M3483 1586 Q3503 1404 3848 1424 T4315 1411 Q4490 1398 4530 1485','M3989 1933 L4009 2031','M3027 1562 Q3140 1447 3460 1494',
 'M1911 558 C1892 617 1823 550 1762 614','M632 1244 C642 1328 734 1337 825 1320']
// Sample the winding lanes once. Each verge follows its own pencil line, so
// boundaries stay continuous while moving from one cached plot to the next.
function strokes(list,width){
 const samples=[]
 for(const [i,d] of list.entries()){
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d)
  const len=p.getTotalLength(),r=random(5367+24*i),gap=12
  for(let s=0;s<len+gap;s+=gap){
   const q=p.getPointAtLength(Math.min(s,len)),rad=width*(1+Math.sin(.016*s)*.068+Math.sin(.034*s+.95)*.061)+r()*3
   samples.push([q.x,q.y,rad])
  }
 }
 return samples
}
const strokesAt=[...strokes(routes,53),...strokes(lanes,30)]
// Feet round the inside of a bend. Blend a short arc into both verges
// at the busiest corners, leaving room for the plots and flowerbeds.
function wornCorner(x,y,sx,sy,radius){
 for(let n=0;n<=8;n++){
  const a=n*tau/32,reach=radius+22,brush=14+8*Math.sin(2*a)
  strokesAt.push([x+sx*(radius-reach*Math.cos(a)),
                  y+sy*(radius-reach*Math.sin(a)),brush,true])
 }
}
for(const bend of [
 [3914,719,-1,-1,38],[3980,712,1,-1,32],[3916,832,-1,1,44],[4001,846,1,1,35],
 [4302,699,-1,-1,32],[4381,688,1,-1,45],[4304,835,-1,1,38],[4370,815,1,1,52],
 [3934,1007,-1,-1,32],[4007,1009,1,-1,29],[4325,1035,-1,-1,35],[4395,1036,1,-1,40],
 [3652,832,1,1,49],[3658,1021,1,-1,35],[3456,1175,-1,-1,48],
 [1585,2030,-1,-1,34]
])wornCorner(...bend)
for(let [x,y,r] of [[3958,777,68],[4352,761,64],[3967,1065,52],[1804,1217,100],[1570,1244,65],[2696,1747,93],[2529,823,68],[825,872,62],[1833,2002,73],[1762,2032,68],[1359,1184,67],[2261,1284,70]])strokesAt.push([x,y,r])
const gsize=640,groundMap=new Map()
// Overlapping pools of pale colour, with uneven lobes and a dry edge.
const washes=Array.from({length:14},(_,i)=>{
 const r=random(718+i*337),p=new Path2D(),pts=[]
 const n=12+i%6
 for(let j=0;j<n;j++){
  const t=(j+.35*r())*tau/n,d=.68+.52*r()
  pts.push([Math.cos(t)*d,Math.sin(t)*d])
 }
 for(let j=0;j<n;j++){
  const [x,y]=pts[j],[u,v]=pts[(j+1)%n]
  if(!j)p.moveTo((x+u)/2,(y+v)/2)
  else p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
 }
 p.quadraticCurveTo(...pts[0],(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2)
 return p
})
const fields={
 spring:['#dce1b9','#c9d2a3','#e6dbb9','#f1e4c9','#f6eacd','#f6ebd1'],
 summer:['#bedba9','#9fc18b','#d7d7a7','#efdfb7','#f6e7bf','#f9ebc7'],
 autumn:['#ebd59c','#dcb87c','#e8c390','#f2d7a9','#f8e2b7','#f8e8c4'],
 winter:['#f2f3ed','#d5dfe1','#fffef7','#e7dfd4','#eae0cd','#f3e7d3']
}
const washesBySeason={
 summer:['#e3f0ac53','#d8eb9041','#529d7934','#81b98350','#acbc6232','#fdf8d54a'],
 autumn:['#fff5be62','#ffd98553','#d6926339','#f3af6844','#bdad6f41','#fff2c14a'],
 winter:['#fffef982','#fffefa71','#a1c9da3b','#abc6db41','#cbcfbd38','#fffef670'],
 spring:['#fff5be52','#f6ebad41','#91b68134','#a1bd853b','#b4bd7832','#fdf8d54a']
}
const blades=[
 'M-8 -4 Q-5 -4 -3 0 M0 -1 Q-1 -7 -5 -10 M3 -2 Q4 -6 8 -7',
 'M-5 -1 Q-6 -5 -10 -6 M-1 0 Q1 -9 6 -12 M4 -1 Q6 -4 10 -3',
 'M-3 -1 Q-3 -5 -1 -8 M1 0 Q5 -4 7 -3',
 'M-7 -3 Q-5 -6 -1 0 M2 -2 Q2 -8 1 -10 M6 -2 L9 -5',
 'M-6 -1 q-1 -3 -4 -5 M-2 -2 q0 -6 -3 -9 M2 -2 q1 -5 4 -6 M7 0 l3 -2'
]
function meadowDetail(brush,x,y,s,u,season){
 const {at,oval,line,path}=brush
 // This stream belongs to one anchor only. Culling a neighbour cannot
 // change a cluster that straddles the edge of two cached tiles.
 const r=random(Math.floor(u*4294967296)^0x38d4dfad)
 const pick=list=>list[Math.floor(r()*list.length)]
 const green=pick(season==='autumn'?['#be8b51','#b78e51','#b29f59','#c69660']:
  season==='summer'?['#6b9d64','#74a774','#719855','#81a15c']:['#91a66a','#859f6d','#9cac6a','#a7b478','#91a673'])
 const camp=(x-1820)**2+(y-2010)**2<520**2
 const orchard=(x-945)**2+(y-742)**2<550**2
 function tuft(){
  const kind=r()
  if(kind<.51)line(pick(blades),green,1.25+r()*.52)
  else if(kind<.79){
   path('M0 0 Q-8 -1 -8 -7 Q-2 -7 0 0 M1 0 Q1 -10 8 -11 Q8 -4 1 0',green,null)
   line('M-4 -5 L-1 -2 M3 -3 L5 -6','#e4e9bd',1)
  }else{
   path('M-2 0 Q-4 -8 -10 -10 Q-2 -10 0 0 M1 0 Q1 -12 6 -15 Q3 -8 4 -1',green,null)
   line('M6 -2 Q9 -7 11 -6',green,1.5)
  }
 }
 function bloom(){
  const n=pick([4,5,6]),col=pick(['#fffef0','#fff9de','#ffda93','#fffdf3','#f8d5bf'])
  const width=1.55+r()*.85
  for(let j=0;j<n;j++){
   const t=j*tau/n
   oval(Math.cos(t)*2.8,Math.sin(t)*2.8,2.4+r(),width,col,null,0,t)
  }
  oval(0,0,1.9,1.7,'#d9a954')
 }
 at(x,y,()=>{
  if(season==='winter'){
   if(r()<.33){
    line(pick(blades),'#bca47e',1.47)
    path('M-9 0 Q-4 -3 0 -2 Q8 -3 11 1 Q3 5 -9 0','#ccdae1',null)
    path('M-10 0 Q-6 -3 -3 -2 Q3 -5 10 0 Q4 3 -10 0','#fffef9',null)
   }else if(r()<.4){
    const shape=pick(washes)
    at(0,0,()=>{
     brush.c.fillStyle='#fffef89c'
     brush.c.fill(shape)
    },6+r()*12,0,5+r()*6)
   }
   return
  }
  if(season==='autumn'&&r()<.29)return maple(brush,r()<.5?'#e89b5c':'#f5c05f')
  oval(0,1,8+r()*5,2.4,'#899d6330')
  const kind=r()
  if(camp&&kind<.10){
   at(0,-4,()=>{
    path('M-4 3 Q-7 -1 -2 -9 Q2 -13 5 -2 Q6 4 0 5 Q-3 5 -4 3Z','#c59b70','#967652',1.22)
    line('M-3 -5 Q0 -1 3 -5 M-4 -1 Q-2 2 0 -1 Q2 2 4 -1','#936d49',1.2)
    line('M-1 -7 l1 -1 M-2 2 l1 1','#f4dcad',1.4)
   },1,.54+r()*.85)
   line('M6 1 l9 -4 M8 2 l7 1','#9ca16a',1.28)
  }else if(kind<(orchard ? .135 : .057)){
   const color=pick(['#ddb473','#b5b65f','#daa180','#d8bf73'])
   path('M-9 0 Q-3 -10 10 -4 Q5 5 -9 0',color,null)
   line('M-13 2 Q-6 -1 5 -3 M-2 -1 l4 1','#aa8754',1.15)
  }else if(kind<.19){
   line('M-4 3 Q1 0 0 -5','#819759',1.5)
   for(let j=0;j<3;j++)at(0,-5,()=>{
    path('M0 0 C-9 -5 -4 -10 0 -7 C4 -10 9 -5 0 0',j===1?'#87a96b':'#99b574',null)
    line('M0 -2 L0 -5','#cddc9a',1)
   },1,j*tau/3)
  }else if(kind<.31){
   tuft()
   at(4,-8,bloom,.81+r()*.45,r())
   if(r()<.43)at(-8,-4,bloom,.59+r()*.25,r())
   else oval(-9,-6,2,1.6,'#fffbe4')
  }else{
   tuft()
   if(r()<.31)at(13+r()*12,r()*11-5,tuft,.46+r()*.38,r()*.4-.2)
   if(r()<.22){
    oval(-12,-4,2.3,1.3,'#fff6cb',null,0,-.43)
    oval(-17,-1,1.44,1.2,green)
   }
  }
 },r()<.5?-s:s,(r()-.5)*.74,s)
}
// Vary the depth of the snow before merging the road strokes. At crossings
// every travelled strip clears the snow left by the neighbouring strips.
function winterRoad(c,pts){
 const tracks=pts.map(([x,y,r])=>{
  const depth=5*Math.sin(.039*x+.017*y)+4*Math.sin(.058*y-.019*x)+3*Math.cos(.096*x-.074*y)
  return [x,y,r,depth]
 })
 // Keep the two sides of a lane independent. A loose scatter along each
 // sampled rim is painted first, then cut back by the entire road network.
 const powder=new Path2D(),fringe=new Path2D()
 for(const [x,y,r,depth] of tracks){
  const rand=random(Math.imul(Math.round(x*20),87421)^Math.imul(Math.round(y*20),125177))
  for(let n=0;n<6;n++){
   const p=n<3?powder:fringe,distance=n<3?r:r-Math.min(r*.4,5+depth)
   const t=rand()*tau,dx=x+distance*Math.cos(t),dy=y+distance*Math.sin(t)
   const spread=2+rand()*(n<3?9:6)
   for(let i=0;i<5;i++){
    const a=dx+(rand()-.5)*spread*2,b=dy+(rand()-.5)*spread*1.4,d=1+rand()*spread*.64
    p.moveTo(a+d,b);p.arc(a,b,d,0,tau)
   }
  }
 }
 c.fillStyle='#fffef7ab';c.fill(powder)
 for(const [inset,color,weight] of [[-2,'#fafbf6',.28],[2,'#fffef8',.36],[7,'#dbe1e0',1],[9,'#efe7db',1],[15,'#f3e7d3',.68]]){
  if(inset===15){c.fillStyle='#fffef87a';c.fill(fringe)}
  c.fillStyle=color;c.beginPath()
  for(const [x,y,r,depth] of tracks){
   const d=r-Math.min(r*(inset===15 ? .47 : .39),inset+depth*weight)
   c.moveTo(x+d,y);c.arc(x,y,d,0,tau)
  }
  c.fill()
 }
}
function tile(i,j,season){
 const meadowColors=washesBySeason[season],field=fields[season]
 const key=season+':'+i+':'+j
 let im=groundMap.get(key)
 if(im){groundMap.delete(key);groundMap.set(key,im);return im}
 if(groundMap.size>=80)groundMap.delete(groundMap.keys().next().value)
 im=canvas(gsize+4,gsize+4);const c=im.getContext('2d'),brush=pen(c),{path,line,oval,at}=brush
 c.fillStyle=field[0];c.fillRect(0,0,im.width,im.height)
 const bx=i*gsize-2,by=j*gsize-2
 c.translate(-bx,-by)
 function each(fn,salt=0){for(let x=i-1;x<=i+1;x++)for(let y=j-1;y<=j+1;y++)fn(x*gsize,y*gsize,random((Math.imul(x+37,77639)+Math.imul(y+11,98317))^salt))}
 const near=(x,y,w)=>x>bx-w&&y>by-w&&x<bx+im.width+w&&y<by+im.height+w
 each((a,b,r)=>{
  for(let n=0;n<32;n++){
   const x=a+r()*gsize,y=b+r()*gsize,w=r()*82+43,h=r()*72+25
   if(!near(x,y,1.5*Math.max(w,h)))continue
   const detail=random(Math.floor(x*41)^Math.imul(Math.floor(y*37),1511))
   const shape=washes[Math.floor(detail()*washes.length)]
   at(x,y,()=>{
    c.fillStyle=meadowColors[Math.floor(detail()*meadowColors.length)]
    c.fill(shape)
    if(detail()<.45){
     c.translate(.65,.23);c.scale(.42,.37);c.globalAlpha=.52
     c.fill(shape)
    }
   },w,(detail()-.5)*1.24,h)
  }
  for(let n=0;n<107;n++){
   const x=a+r()*gsize,y=b+r()*gsize,s=.53+r()*.67,u=r()
   if(!near(x,y,52))continue
   const density=Math.sin(x*.017+y*.008)+Math.cos(y*.021-x*.006)
   if(u<.21-.14*density)continue
   meadowDetail(brush,x,y,s,u,season)
  }
 })
 const pts=strokesAt.filter(([x,y,r])=>near(x,y,r+24))
 if(season==='winter')winterRoad(c,pts)
 else for(const [index,extra] of [6,4,1,-5,-13].entries()){
  const color=field[index+1]
  c.fillStyle=color;c.beginPath()
  for(let [x,y,r] of pts){
   c.moveTo(x+r+extra,y);c.arc(x,y,r+extra,0,tau)
  }
  c.fill()
 }
 // Hash each sampled path position independently so the same fallen
 // leaves and petals appear on both sides of any tile boundary.
 if(season==='autumn'||season==='spring')for(const [x,y,rad,bend] of pts){
   if(bend)continue
  const r=random(Math.imul(Math.round(x*20),87421)^Math.imul(Math.round(y*20),125177))
  if(r()>.24)continue
  const t=r()*tau,d=rad*(.41+.5*r())
  at(x+d*Math.cos(t),y+d*Math.sin(t),()=>{
   if(season==='autumn'){
    maple(brush,r()<.5?'#e99862':'#f4ca76')
   }else if(season==='spring'){
    path('M-8 -2 Q-10 -8 -3 -5 Q1 -3 -1 0 Q-4 4 -8 -2 M4 5 Q6 -2 10 0 Q14 5 4 5','#f5c0af','#e7a996',.69)
   }
  },.54+r()*.48,r()*2-.97,.64)
 }
 const paving=random(56)
 for(let [x,y,angle] of [[1560,1129,.03],[2590,721,.05],[785,689,-.05],[2780,1619,-.09],[1460,1219,1.25],[1877,1292,1.77],[1932,1240,1.67],[1214,1129,1.87],[1652,1364,.91],[1745,1214,1.32],[2468,967,.7],[1158,1654,.35],[2297,1256,-.9],[2654,1700,.18],[857,894,.5],[1788,1900,.25]]){
  const k=paving()*.3+.82
  for(let n=0;n<6;n++){
   let u=(n%2?1:-1)*(12+paving()*5),v=n*12+5,xx=x+u*Math.cos(angle)-v*Math.sin(angle),yy=y+u*Math.sin(angle)+v*Math.cos(angle)
   const a=.29+paving()*.66,b=.34+paving()*.52,rot=(paving()-.5)*.42
   if(!near(xx,yy,25))continue
   at(xx,yy,()=>{path('M-14 -3 Q-8 -10 10 -7 Q19 -6 16 2 Q12 10 -8 7 Q-20 5 -14 -3Z',n%2?'#ead9bc':'#fcf5dd',null);line('M-14 -3 Q-9 -9 7 -7 M16 2 Q11 10 -8 7 Q-14 6 -15 4','#cdb794',1.53)},a*k,rot,b*k)
  }
 }
 each((a,b,r)=>{
  for(let n=0;n<350;n++){
   const x=a+r()*gsize,y=b+r()*gsize,z=r(),u=r()
   if(!near(x,y,20)||z<.2)continue
   if(z>.97){oval(x,y,7+u*5,3.3+u*2.7,'#fff1cc84','#af977236',1.35,u*.7-.25);oval(x-11,y+6,4,2.3,'#fdf5e0ab')}
   else {oval(x,y,1+z*4,.7+u*1.6,(n%2?'#fffdf064':'#97754527'),null,0,z-.5);if(u>.7)oval(x+6,y-3,2,1.35,'#fffef690')}
  }
 },0x47a825b1) // Keep pebbles off the exact centres of the grass tufts.
 if(bx+im.width>4770)strandTile(c,bx,by,im.width,season)
 groundMap.set(key,im);return im
}
export function ground(c,left,top,right,bottom,season='spring'){
 for(let i=Math.floor(left/gsize);i<=Math.floor(right/gsize);i++)for(let j=Math.floor(top/gsize);j<=Math.floor(bottom/gsize);j++)
 c.drawImage(tile(i,j,season),i*gsize-2,j*gsize-2)
}
export function paper(){
 const im=canvas(340,340),c=im.getContext('2d'),buf=c.createImageData(im.width,im.height),r=random(583)
 for(let i=0;i<buf.data.length;i+=4){const t=r()>.57?45:255;buf.data[i]=t;buf.data[i+1]=t*.91;buf.data[i+2]=t*.8;buf.data[i+3]=r()*10}
 c.putImageData(buf,0,0)
 const {line}=pen(c)
 for(let i=0;i<170;i++){
  const x=340*r(),y=340*r()
  line('M'+x+' '+y+' l'+(r()*7)+' '+(r()*3-1.5),i%2?'#6b52350d':'#fffbf429',.83)
 }
 return im
}
