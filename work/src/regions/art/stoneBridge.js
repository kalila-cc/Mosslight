import {clamp} from '../../render/pen.js'
import {creekBank} from '../geography.js'
import {distanceAt,trackFrame,projectRail} from '../track.js'
import {brush,rock,snow} from './brush.js'

// Everything is measured along the surveyed railway, including the two
// ends of each arch. Depth points across the rails and height stays upright.
const piers=[785,981,1186,1388,1586,1784].map(x=>distanceAt(x))
const first=piers[0],last=piers.at(-1),start=first-337,end=last+522
const stone='#805f4b',edge='#997155'
const point=(s,h,z=91)=>projectRail(trackFrame(s),0,z,h)
const lineOf=pts=>'M'+pts.map(p=>p.x+' '+p.y).join('L')
const shape=pts=>lineOf(pts)+'Z'
const ease=t=>t*t*(3-2*t)
function sample(a,b,fn,n=Math.ceil(Math.abs(a-b)/11)){
 return Array.from({length:n+1},(_,i)=>fn(a+(b-a)*i/n))
}
// The ledges narrow to the exact ballast edge. Both banks meet the
// underside of the bed, so neither side of the turn ends in mid-air.
const spread=s=>ease(clamp(Math.min(s-start,end-s)/179))
const lip=(s,h,side=1)=>point(s,h,side*(76+15*spread(s)))
const grade=s=>ease(clamp(Math.max((s-last)/(end-last),(first-s)/(first-start))))
const toe=s=>lip(s,-144+129*grade(s))

function opening(left,right){
 const mid=(left+right)*.5,radius=(right-left)*.5-21
 const arch=(a,pad=0,z=91)=>point(mid-(radius+pad)*Math.cos(a),-116+(66+pad)*Math.sin(a),z)
 const rim=(pad=0,z=91)=>[
  point(mid-radius-pad,-144,z),...sample(0,Math.PI,a=>arch(a,pad,z),36),point(mid+radius+pad,-144,z)
 ]
 return {mid,arch,rim}
}

function underpass(g,span){
 const {c,path,line}=g,{arch,rim}=span
 const near=rim(),far=rim(0,-86)
 // The far arch is projected through the *same* opening. Mask the
 // return at the front face, particularly on the outside of the curve.
 c.save()
 c.clip(new Path2D(shape(near)))
 path(shape(near.concat(far.reverse())),'#886854',stone,1.55)
 for(const a of [.025,.29,.56,.83]){
  line(lineOf([arch(a),arch(a,0,-86)]),'#65463596',1.44)
 }
 c.restore()
}
function voussoirs(g,span){
 const {path,line,winter}=g,{arch,rim}=span,near=rim()
 path(shape([...near,...rim(12).reverse()]),winter?'#e2d3b9':'#edcea2',edge,1.52)
 for(let i=1;i<12;i++){
  const a=Math.PI*i/12
  line(lineOf([arch(a),arch(a,12)]),'#a67b5d',1.32)
 }
 line(lineOf(near),stone,2.06)
 const crown=Math.PI/2
 const key=(t,pad)=>arch(crown+t,pad)
 path(shape([key(-.118,18),key(.118,18),key(.084,-1.5),key(-.081,-1.5)]),'#e6c595',edge,1.76)
 line(lineOf([key(-.076,14),key(.051,14)]),'#fff0ba',2.09)
 if(winter)line(lineOf([key(-.12,18),key(-.027,19.6),key(.10,18)]),snow,4.11)
}

function footing(g,s){
 const {path,line,oval,winter}=g
 const p=point(s,-144),wet=p.y>creekBank(p.x,-1)-8&&p.y<creekBank(p.x,1)+7
 // Three faces of a tapered plinth, including the inside return.
 const at=(a,h,z)=>point(s+a,h,z)
 const base=d=>at(31*d,-144,102),lip=d=>at(29*d,-128,101),cap=d=>at(24*d,-122,94)
 oval(p.x+3,p.y+4,p.k*42,p.k*8,wet?'#2d707b44':'#79503d36')
 // The last buttress is set into the retaining wall. Only its small
 // projecting lip remains visible on that side.
 const depth=s===last?91:48
 path(shape([base(1),at(31,-144,depth),at(29,-128,depth),at(24,-122,depth),cap(1),lip(1)]),'#87664e',stone,1.81)
 path(shape([base(-1),base(1),lip(1),lip(-1)]),winter?'#b09980':'#b48a65',stone,1.98)
 path(shape([lip(-1),lip(1),cap(1),cap(-1)]),'#ddbf91',edge,1.79)
 line(lineOf([at(-21,-124,96),at(-4,-124,96)]),'#fff0bb',2.08)
 if(winter)line(lineOf([cap(-1),at(-11,-120,94),at(12,-122,94)]),snow,4.65)
 if(wet)g.at(p.x,p.y,()=>line('M-45 6Q-23 12 6 9M14 8l28 -4M-28 15l21 1','#f8ffdcbd',2.7),p.k)
}

function embankment(g,base,distance){
 const {r,path,line,blade,frost,winter,autumn}=g
 const s=t=>base+t*distance
 const foliage=winter?'#c8c3b0':autumn?'#b4a15e':'#98a968'
 // Irregular patches of turf grow over the bottom courses of the wall.
 const ledge=sample(.072,.984,t=>toe(s(t)),Math.ceil(Math.abs(distance)/8))
 const offset=(i,j)=>({...ledge[i],y:ledge[i].y+j*Math.sin(Math.PI*i/(ledge.length-1))**.5})
 const strip=(top,bottom,fill)=>path(shape([
  ...ledge.map((_,i)=>offset(i,top(i))),
  ...ledge.map((_,i)=>offset(i,bottom(i))).reverse()
 ]),fill,null)
 strip(()=>-2,()=>13+r()*12,'#51462a28')
 strip(i=>-2+3*Math.cos(i*.73)-r()*3,i=>6+3*Math.sin(i*.85)+r()*4,foliage)
 if(winter)strip(i=>-1-2*Math.sin(i*.41),()=>3+r()*4,snow)
 for(let i=1;i<ledge.length-4;i+=3+Math.floor(6*r())){
  const a=offset(i,-1),b=offset(i+2,-2)
  line(lineOf([a,b]),winter?'#9aa59e':'#7b824f',1.37)
 }
 for(const t of (distance>0?[.135,.27,.46,.56,.72,.84,.94]:[.14,.22,.32,.56,.605,.77,.89])){
  const p=toe(s(t)),k=.6+.5*r()
  const x=p.x+r()*10,y=p.y+5+6*r()
  for(let j=-2;j<=2;j++)blade(x+j*4,y,.54*j,k*(.6+r()*.73),foliage)
  if(winter)frost(x,y,.79)
 }
 const stones=distance>0?[[.12,.43],[.21,.86],[.29,.46],[.59,.82],[.68,.49],[.89,.4]]:[[.13,.76],[.27,.49],[.48,.81],[.52,.46],[.59,.36],[.82,.48]]
 for(const [t,k] of stones){
  const p=toe(s(t))
  rock(g,p.x,p.y+5+8*r(),k*(.81+r()*.45),r()<.5?-1:1)
 }
}
function deck(g){
 const {line,path,winter}=g
 const strip=(a,b,fill,outline,w=1.86)=>path(shape([...sample(start,end,a),...sample(end,start,b)]),fill,outline,w)
 strip(s=>lip(s,-8),s=>lip(s,-15-6*spread(s)),'#a07c60',stone)
 strip(s=>lip(s,-8,-1),s=>lip(s,-8),winter?'#dacbb3':'#dcba8f',stone)
 for(const d of [-1,1]){
  strip(s=>lip(s,-8+5*spread(s),d),s=>point(s,-8+5*spread(s),d*(76+3*spread(s))),winter?snow:'#efd4a5',edge,1.68)
  for(let s=start+81;s<end-60;s+=65){
   const h=-8+5*spread(s)
   line(lineOf([point(s,h,d*(76+3*spread(s))),lip(s,h,d)]),edge,1.43)
  }
 }
}

export function stoneBridge(c,season,view){
 if(view.left>2270||view.right<388)return
 const g=brush(c,season,706),{path,line,r,winter}=g
 const spans=piers.slice(1).map((s,i)=>opening(piers[i],s))
 // Soft sky shadow visible through the arches, on the water and on land.
 for(const z of [102,96,89,81,72,62,52,42]){
  path(shape([...sample(first,last,s=>point(s,-144,z)),...sample(last,first,s=>point(s,-144,-z))]),'#52444305',null)
 }
 for(const span of spans)underpass(g,span)
 const face=shape([...sample(start,first,toe),...spans.flatMap(s=>s.rim()),...sample(last,end,toe),...sample(end,start,s=>lip(s,-11))])
 path(face,winter?'#c6b8a5':'#d1ae8a',stone,2.31)
 c.save()
 c.clip(new Path2D(face))
 for(let h=-41;h>-144;h-=19){
  for(let s=start+r()*51;s<end;s+=37+r()*64){
   const a=s-r()*29,b=s+r()*26
   line(lineOf([lip(a,h),lip(s,h),lip(b,h)]),'#90654690',1.51)
   line(lineOf([lip(a,h-2.3),lip(s-2,h-2.3)]),'#f7d2a3a0',1.42)
   if(r()<.64)line(lineOf([lip(s,h),lip(s,h+19)]),'#90654688',1.49)
  }
 }
 c.restore()
 for(const span of spans)voussoirs(g,span)
 for(const s of piers)footing(g,s)
 embankment(g,first,start-first)
 embankment(g,last,end-last)
 deck(g)
}
