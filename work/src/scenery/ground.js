import {trailSamples,paintRoads,scatter,approaches} from './trails.js'
import {strandTile} from './strand.js'
import {maple} from './seasonalDetails.js'
import {pen,random,canvas,tau} from '../render/pen.js'
import {streets,footpaths} from './roads.js'
export {routes,lanes} from './roads.js'

const strokesAt=trailSamples([...streets,...footpaths])
// Width at the town squares follows the space left by the shop steps.
for(const apron of [[1816,1245,80],[1588,1258,57],[2696,1741,68],[2584,843,52],[825,855,48],[2257,1250,62]])strokesAt.push(apron)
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
 const tracks=pts.filter(p=>(p[4]??1)>.22).map(([x,y,r])=>{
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
 else paintRoads(c,pts,[6,4,1,-5,-13].map((d,i)=>[d,field[i+1]]))
 scatter(c,pts)
 approaches(c,'town',bx,by,im.width,season)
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
 for(let [x,y,angle] of [[1460,1219,1.25],[1877,1292,1.77],[1932,1240,1.67],[1214,1129,1.87],[1652,1364,.91],[1745,1214,1.32],[2468,967,.7],[1158,1654,.35],[2297,1256,-.9],[2654,1700,.18],[857,894,.5]]){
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
