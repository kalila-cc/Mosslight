import {bridge,bridgePoint} from '../geography.js'
import {brush,ink,wood,oak,shade,rope,milk} from './brush.js'

// Lay out each joint once. Two adjoining boards follow the same slightly
// bowed saw cut, even across the tile seam or after a season change.
// Each row gives distance along the bridge, skew, bow and the extra
// timber left beyond the two rails. The stiles sit on the wider boards.
const cuts=[
 [0,1.1,-1.4,13,12],[.09,-1.8,1.4,6,10],[.154,.85,1,9,16],
 [.245,2.7,-1.7,15,8],[.315,-.7,.4,10,5],[.416,-2.2,1.8,5,13],
 [.48,1,.7,14,11],[.56,1.8,-1.8,8,17],[.638,-1.6,-.4,12,7],
 [.702,-.4,1.4,16,11],[.794,2.3,-1.2,6,14],[.861,.2,.4,8,6],
 [.919,-2,-1.4,14,12],[1,.7,1.7]
]
function crossSection([u,skew,bow]){
 const {x,y,scale}=bridgePoint(u),half=bridge.half*scale
 const slope=bridgePoint(u,1).y-y+skew
 const point=(d,h=0)=>[x+d*half,y+slope*d+bow*(1-d*d)+h]
 function curve(a,b,h=0){
  // A quadratic sub-arc has one exact control point, even if the
  // neighbouring planks overhang the beams by different amounts.
  const control=[x+half*(a+b)/2,y+slope*(a+b)/2+bow*(1-a*b)+h]
  return 'Q'+control+' '+point(b,h)
 }
 return {point,curve,slope,half}
}
const joints=cuts.map(crossSection)
const boards=['#ddb080','#e9be88','#d6a174','#e5b783','#e6ba8c','#dba778',
 '#eabd8c','#e0ac7e','#d39b6c','#e5b587','#ebc391','#daaa78','#e6b583']

function plank(g,i){
 const {c,line,path,oval,at,r}=g
 const [u,,,l,rim]=cuts[i],a=joints[i],b=joints[i+1]
 const {x,y,scale:k}=bridgePoint((u+cuts[i+1][0])/2)
 const L=-1-l/a.half,R=1+rim/a.half
 const l2=-1-(l+3*r()-1.5)/b.half,r2=1+(rim+4*r()-2)/b.half
 const edge=(3.2+1.9*r())/a.half
 const d='M'+a.point(L+edge,-.8)+a.curve(L+edge,R-edge,-.8)+
  ' Q'+a.point(R,-1)+' '+a.point(R+.012,3)+
  ' L'+b.point(r2,-3.7)+' Q'+b.point(r2,0)+' '+b.point(r2-edge)+
  b.curve(r2-edge,l2+edge)+' Q'+b.point(l2,0)+' '+b.point(l2,-3)+
  ' L'+a.point(L,3)+' Q'+a.point(L-.005,-.7)+' '+a.point(L+edge,-.8)+'Z'
 // The lower face is visible along the irregular ends and the last step.
 at(0,i===boards.length-1?7:3.7,()=>path(d,'#b7805c','#674835',1.78))
 path(d,boards[i],ink,1.75)
 c.save();c.clip(new Path2D(d))
 const angle=Math.atan((a.slope+b.slope)/(a.half+b.half))
 at(x,y,()=>{
  const grain='#93603f9e'
  // Offset and break the long fibres. On a few planks they part around a knot.
  const knot={2:-31,5:18,8:47,12:-6}[i]
  if(knot!=null){
   at(knot,.3,()=>{
    line('M-30 0 Q-18 1 -12 -2 C0 -8 3 -1 21 -1 M-16 2 Q-6 6 8 3 L15 2',grain,1.3)
    oval(-2,-.3,5.1,2.12,'#c89466','#8f603e',1.31,.085)
    oval(-2.4,.1,2,.95,shade)
   },.65+.46*r(),(r()-.5)*.11)
  }else{
   at((r()-.5)*92,5*r()-2,()=>{
    line('M-28 .5 Q-14 -1 5 .2 M13 0l'+(10+15*r())+' -.8',grain,1.25)
   },.7+.64*r(),(r()-.5)*.075)
  }
  if(i%3!==1){
   const gleam=(r()-.5)*115
   const offset=knot!=null&&Math.abs(gleam-knot)<37?(knot>0?-39:49):gleam
   at(offset,5*r()-4,()=>{
    line('M-23 0 Q-18 -1 -7 -.4 M-2 -.5l9 -.48','#ffe4b1d4',1.48)
   },.56+.85*r(),-.03)
  }
  for(const side of [-1,1]){
   const nail=side*(74*k+r()*4)
   const h=4*r()-2
   oval(nail,h,2.03*k,1.46*k,'#885c41',null,0,-.15)
   oval(nail-.45,h-.46,.79*k,.51*k,'#f4d5a1')
   if(r()<.55)at(side*(side<0?-L:r2)*a.half,3*r()-1,()=>{
    path('M0 -1.6Q7 -.4 19 -.8L11 .5L7 2L9 .4L0 1Z','#815436a1',null)
   },-side*k,0,k)
  }
 },1,angle)
 const start=-.92+.55*r(),end=.75-.54*r()
 line('M'+b.point(start,-3.1)+b.curve(start,end,-3.1),'#ffe4b47d',1.5*k)
 c.restore()
}

export function bridgeDeck(c,season){
 const g=brush(c,season,558),{path,at}=g
 const far=joints[0],near=joints.at(-1)
 const beam='M'+far.point(-1.02)+' L'+far.point(1.02)+' L'+near.point(1.02)+near.curve(1.02,-1.02)+'Z'
 at(8,15,()=>path(beam,'#3c4e4537',null))
 at(-5,9,()=>path(beam,'#36544b29',null))
 at(0,6,()=>path(beam,'#8c624a',ink,2))
 for(let i=0;i<boards.length;i++)plank(g,i)
 landings(g)
}

function landings(g){
 const {at,path,oval,bloom,blade,frost,winter,summer,autumn}=g
 // A few half-buried stones and new shoots settle the beams into the bank.
 for(const [j,d] of [[0,1],[joints.length-1,-1]]){
  const [x,y]=joints[j].point(d)
  at(x+21*d,y+3,()=>{
   oval(4,1,15,3,'#75634c32')
   path('M-6 0Q-7 -5 1 -6 Q7 -6 8 1 Q1 3 -6 0Z','#c3b398','#807159',1.23)
   oval(13,1,4.2,2.44,'#d4bea0','#90785c',1.05)
   if(winter)frost(0,-2,.48)
   else{
    blade(5,0,.35,.64);blade(8,1,1.11,.53)
    if(d>0)bloom(10,-5,.5,autumn?'#e9a458':milk)
   }
  },d,0,1)
 }
 if(winter){
  for(const [i,d,k] of [[1,-.88,.69],[2,.85,.46],[7,.89,.68],[9,-.84,.45],[13,.81,.9]]){
   frost(...joints[i].point(d,-4),k,-.05)
  }
 }else if(!summer){
  for(const [i,d] of [[1,-.57],[2,-.7],[6,.64],[10,-.76],[12,.52]]){
   const [x,y]=joints[i].point(d,-6)
   if(autumn)at(x,y,()=>{
    path('M-4 2 Q-3 -5 7 -3 Q5 5 -4 2Z','#e29556','#a86641',1.08)
    g.line('M-7 3L2 -.6','#976036',.97)
   },.77+Math.abs(d)*.18,i*.82)
   else oval(x,y,3.24,1.67,'#ffebda','#da9885',.74,i*.82)
  }
 }
}

// Feet stay on bridgePoint. Only the natural taper of the log shifts
// its cap, and each cord is tied to that same shifted lashing.
function upright(i,side){
 const [height,lean,w]=side<0?[[68,-2.6,8.25],[60,1.75,6.8],[72,-2.1,8.55]][i]:
  [[72,1.8,8.15],[62,-1.4,6.6],[69,2.9,8.3]][i]
 const {x,y,scale:k}=bridgePoint(bridge.posts[i],side)
 const h=height-14
 return {x,y,k,w,height,lean,tieX:x+k*lean*h/height,tieY:y-k*h}
}

export function bridgeRail(g,v){
 const {c,at,path,line,oval,winter,frost,autumn,bloom,blade}=g
 const side=Math.sign(v),i=Math.abs(v)-1
 const {x,y,k,w,height,lean,tieX,tieY}=upright(i,side)
 if(i){
  const prev=upright(i-1,side)
  const a=prev.tieX-x,b=prev.tieY-y,h=tieY-y,tx=tieX-x
  const sag=(side<0?32:25)+(i===2?4:-1)
  const cord='M'+a+' '+b+' Q'+((a+tx)/2-2.6)+' '+((b+h)/2+sag)+' '+tx+' '+h
  line(cord,ink,6*k)
  line(cord,'#bd8958',3.6*k)
  at(-.56,0,()=>line(cord,'#f5d799',2.05*k))
 }
 at(0,0,()=>{
  oval(2,1,13,4.8,'#64412442',null,0,-.11)
  c.transform(1,0,-lean/height,1,0,0)
  path(`M${-w} -2 Q${-w+.9} -21 ${-w+.5} ${-height} L${w-.4} ${-height}
   Q${w-1} -28 ${w+.25} -3 Q${w} 2 0 2 Q${-w+.4} 2 ${-w} -2Z`,oak,ink,2.07)
  line(`M${-w+3} -6 Q${-w+2} -15 ${-w+3} -27 M${-w+3} -32l.4 -7`,rope,1.66)
  at(0,-height,()=>{
   oval(.14,0,w-.16,4.32,rope,ink,1.88,lean*.035)
   oval(.62,0,w*.52,1.95,null,wood,1.15,lean*.04)
   for(const row of [11,15])at(0,row,()=>{
    path(`M${-w-1} -2 Q0 .5 ${w+1} -2 Q${w+2} 0 ${w+1} 2 Q0 5 ${-w-1} 2 Q${-w-2} 0 ${-w-1} -2Z`,rope,shade,1.38)
   },1,lean*.045)
   if((side<0&&i!==1)||(side>0&&i===1))at(0,14,()=>{
    line('M4 1 Q8 7 6 13',ink,4.1);line('M4 1 Q8 7 6 13',rope,2)
    oval(4,1,2.7,4.7,rope,shade,1.26,-.34)
    line('M3 -1L5 1',milk,1.32)
   },side,0,1)
   if(winter)frost(-.4,-1,w*.062,lean*.04)
  })
  at(0,-22-i*3,()=>{
   line('M2 -15q2 4 1 11 M3 1q-.7 7 .6 10',shade+'b9',1.32)
   if(i!==1)oval(0,3,1.68,3.44,null,shade+'b5',1.03,-.07)
  },side,0,1)
  // One runner winds up the post on the sunny bank, below the lashing.
  if(i===2&&side<0){
   line('M-14 2C-9 -9 11 -6 7 -22Q6 -26 -7 -28',winter?shade:'#647348',1.71)
   if(winter)frost(-6,-1,.73)
   else{
    for(const [x,y,a,k] of [[-14,3,-.54,.77],[-12,2,1.57,.74],[0,-7,-.97,.59],[7,-16,.81,.57],[-3,-27,-.69,.56]]){
     blade(x,y,a,k,autumn?(x>0?'#dba450':'#be7545'):(x>0?'#89a668':'#9eae6a'))
    }
    if(!autumn)bloom(-4,-7,.54,milk)
   }
  }
 },k)
}
