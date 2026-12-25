import {pen,random,canvas} from '../../render/pen.js'
import {nib} from '../../render/nib.js'
import {lanesOnPaper,perimeter,smooth,contour} from './brush.js'
import {headland,capeSteps} from './island.js'
import {shallows,fall} from './water.js'
import {town,coast,xy,dock,dockEnd,island,offshore,islandInk} from './layout.js'
import {measure} from '../../render/measure.js'
import {streets,footpaths} from '../../scenery/roads.js'

const mainland='M-90 -80 L563 -80 C664 38 707 18 780 79 Q791 96 819 103 Q862 132 846 160 C839 168 802 187 817 213 Q851 247 820 295 C804 305 797 333 819 360 Q862 391 852 424 C848 487 893 460 900 520 '+coast(true)+' L-90 993Z'
const isle='M1140 354 C1145 314 1206 320 1223 266 Q1224 232 1284 236 Q1313 238 1334 208 C1378 168 1410 231 1443 229 Q1515 233 1515 316 Q1521 333 1548 342 C1604 377 1547 428 1571 467 Q1594 499 1558 529 Q1541 531 1534 562 Q1529 592 1490 606 C1430 614 1426 681 1339 655 Q1307 643 1280 649 C1250 652 1238 613 1208 605 C1145 585 1182 534 1200 517 Q1230 467 1195 421 Q1139 399 1140 354Z'
const inland='M-50 -50 H570 Q655 28 749 79 C769 107 837 108 795 158 Q768 192 786 237 Q801 271 776 295 T789 372 Q829 423 805 449 C790 478 826 487 808 522 '+coast(false)+' H-50Z'
const isleGreen='M1181 356 Q1188 332 1229 317 Q1257 304 1258 276 Q1280 259 1312 263 Q1347 212 1399 255 C1462 230 1453 298 1479 335 Q1519 347 1513 398 C1503 429 1554 462 1510 499 Q1463 510 1449 534 Q1410 576 1355 561 C1312 556 1296 590 1246 567 Q1225 549 1245 521 Q1270 446 1223 403 Q1170 384 1181 356Z'
const beachCoast=new Path2D(),meadows=new Path2D()
export const beaches=[perimeter(mainland,3.9,6),perimeter(isle,3.9,6).map(offshore)]
const shores=beaches.map(p=>smooth(p,true))
const greens=[contour(inland,4.3,8.5),smooth(perimeter(isleGreen,4.3,8.5).map(offshore),true)]
for(const p of shores)beachCoast.addPath(p)
for(const p of greens)meadows.addPath(p)
export {beachCoast}
const river='M537 298 C490 330 460 342 403 353 C351 365 303 331 264 378 C223 442 242 453 171 458 S103 473 60 460 Q25 449 -57 477'
const lake='M444 307 Q420 274 467 264 C507 242 604 250 618 276 Q663 283 641 308 Q644 330 580 334 Q554 356 493 333 Q458 341 444 307Z'
const crossing={far:[431,321],near:[470,370]}
const trail=[
 ['M95 272 Q191 309 303 260 C357 227 372 273 429 247 Q458 229 490 253',15.5],
 ['M306 261 Q334 296 373 299 Q409 300 '+crossing.far.join(' '),13.5],
 ['M710 289 C762 352 660 419 546 401 Q410 383 373 417',14],
 ['M'+crossing.near.join(' ')+' Q481 392 436 398',14],
 ['M373 407 C380 459 297 478 282 509',18],
 ['M1210 447 Q1293 396 1343 426 C1429 472 1465 411 1511 439',15,27],
 ['M1345 434 Q1364 395 '+(island.rim[0]+13)+' '+(island.rim[1]+41),16],
 ['M'+(island.rim[0]-4)+' '+island.rim[1]+' Q1329 319 1339 296',12.5],
 ['M1496 435 Q1490 466 1442 496 Q1420 508 1442 551',10,23],
 ['M1314 416 C1281 437 1273 497 1300 507 Q1343 526 1383 506 C1411 488 1388 458 1380 443',10],
 ['M1347 490 Q1344 503 1349 514',9],
 ['M1446 494 Q1390 500 1370 531 Q1332 573 1244 538',11,34],
 ['M1268 411 Q1275 397 1277 390',8],
 ['M1434 442 Q1427 421 1433 397',8]
]
// The path lies on the ground plane. Project each edge independently so the
// foreground is a little wider and the posts remain upright like the station.
function footbridge(c,{far,near}){
 const {at,oval,path}=pen(c)
 const {paint,trace}=nib(c,'#695039',1.38,.87)
 function point(t,across,height=0){
  const u=t*(.88+.12*t),rise=4*t*(1-t)
  return [far[0]+(near[0]-far[0])*u+(12.9+3.1*t)*across,
   far[1]+(near[1]-far[1])*u-(2.1+.85*t)*across-5.75*rise-height]
 }
 // Recover the quadratic control point so the rails and the underside
 // follow the same arc as the boards, even if either landing moves.
 function edge(side,lift=0,back=false){
  const a=point(0,side,lift),b=point(1,side,lift)
  const control=point(.5,side,lift).map((m,i)=>2*m-(a[i]+b[i])/2)
  return (back?' L'+b:'M'+a)+' Q'+control+' '+(back?a:b)
 }
 // Flare the dirt path just where it meets the timber.
 at(...far,()=>path('M-9 4 Q-10 -3 -15 -7 L-3 -9 Q5 -7 10 -1 L0 4Z','#fbf0d8',null))
 at(...near,()=>{
  path('M-13 2 Q-4 5 -6 11 L7 13 Q10 3 14 -2Z','#fbf0d8',null)
  oval(0,2,17,3.2,'#80694237',null,0,-.13)
  oval(14,4,5,1.4,'#88734335')
  oval(-13,9,2.1,1.15,'#dfc592','#ba9f71',.6,-.2)
 })
 // Offset shadow, then the exposed side beam and the shallow lip on the bank.
 path('M'+point(.015,-1,-2)+' Q'+point(.49,-1.4,-16)+' '+point(1,-1.1,-3)+' Q'+
  point(1,.65,-7)+' '+point(.98,1,-3)+' L'+point(0,.5)+'Z','#455c4738',null)
 path('M'+point(.07,-1,-1)+' Q'+point(.5,-1.38,-12)+' '+point(.995,-1,-2)+' L'+
  point(.98,.5,-3)+' L'+point(0,.4)+'Z','#304e4933',null)
 paint(edge(-1)+edge(-1,-4,true)+'Z','#ab7753')
 paint('M'+point(1,-1)+' L'+point(1,1)+' l-.2 3.4 Q'+point(1,0,-5)+' '+point(1,-1,-4)+'Z','#bd875a')
 function post(t,side){
  const [x,y]=point(t,side),k=.82+.18*t
  at(x,y,()=>{
   paint('M-2.75 -13 L2.8 -13 Q2.4 -4 2.9 1 Q1 3 -2.9 1Z','#c28b61')
   trace('M-1.4 -10 l.2 6',1.3,'#efbb83')
   oval(0,-12.8,3.33,1.85,'#ffdf9f','#694933',1.36)
  },k)
 }
 function rail(side){
  const d=edge(side,9.3)
  trace(d,4.3)
  trace(d,2.15,'#e3aa74')
  trace('M'+point(.16,side,9.7)+' Q'+point(.26,side,10.2)+' '+point(.37,side,9.6),1,'#ffda97')
  post(.038,side);post(.965,side)
 }
 rail(1)
 const seam=t=>point(t,0,Math.sin(t*18)*1.42)
 const boards=[
  [0,.185,'#e4b27c',-.27],[.185,.334,'#eac08e',.23],[.334,.51,'#e4b780'],
  [.51,.677,'#edc58a',-.47],[.677,.842,'#e7b57e'],[.842,1,'#edc18a',.05]
 ]
 for(const [a,b,color,q] of boards){
  const d='M'+point(a,-1)+' Q'+seam(a)+' '+point(a,1)+' L'+point(b,1)+' Q'+seam(b)+' '+point(b,-1)+'Z'
  paint(d,color,1.05,'#946844')
  if(q===undefined)continue
  const t=(a+b)*.5
  trace('M'+point(t,q)+' Q'+point(t,q+.26,.8)+' '+point(t,q+.48),1.25,'#ffe4ac')
 }
 trace(edge(-1),1.48)
 trace(edge(1),1.32)
 rail(-1)
 at(...near,()=>trace('M13 4 q.5 -3 -2 -4 M15 4 q0 -4 4 -6 M17 5 l3 -2',1.28,'#879957'))
}

function mountain(c){
 const {paint,trace}=nib(c,'#768a79',1.56,1.38)
 const {at,path}=pen(c)
 // A distant, softened divide, then two overlapping spurs.
 path('M-50 98 Q60 30 158 71 L205 28 Q226 5 240 15 L294 57 Q302 59 335 18 Q356 -8 379 15 L426 50 Q458 63 502 18 L552 -28 L708 -32 L770 140 Q638 169 478 130 Q247 114 -50 201Z','#cfdbcb',null)
 paint('M-48 182 Q6 104 83 72 C119 26 148 69 180 55 Q196 35 217 27 Q229 28 242 48 Q268 74 289 75 Q303 83 340 148 L-48 220Z','#a6bbb0')
 paint('M174 60 Q197 37 217 27 Q229 28 242 48 L256 62 L236 56 Q236 69 229 63 L216 52 206 60 201 52 187 64Z','#fff9e5')
 paint('M311 137 Q374 88 410 86 L439 61 Q461 41 476 59 L499 51 Q522 38 539 14 Q550 -1 565 13 L592 46 Q610 47 614 68 L629 79 Q644 67 659 81 Q695 117 724 135 L709 200 315 200Z','#9bb9b1')
 path('M552 11 Q557 44 550 52 L569 68 557 75 Q595 104 600 127 L657 115 Q616 93 590 48Z','#86a9a2',null)
 paint('M500 51 Q522 38 539 14 Q550 -1 565 13 L592 46 L604 50 Q584 51 586 58 Q572 56 555 38 L551 42 544 34 Q538 32 532 49 Q529 56 521 49 L492 61Z','#fffae9')
 paint('M215 151 C245 117 278 104 301 70 Q316 50 330 55 L355 23 Q373 -1 386 21 L406 52 Q439 53 449 83 Q464 99 483 107 Q510 122 532 145 L273 207Z','#8baaa2')
 path('M372 13 Q366 47 391 75 L380 80 L417 116 L473 127 Q417 95 401 55Z','#789e99',null)
 paint('M292 83 L301 70 Q316 50 330 55 L355 23 Q373 -1 386 21 L406 52 Q424 51 439 68 L418 63 411 73 397 66 Q389 68 376 46 L365 59 359 56 339 81 Q338 66 329 72 L318 68Z','#fff9e7')
 trace('M313 87l-9 8 M345 91l-12 16 M379 68l9 16 M524 62l-8 13 M581 69l8 11 M630 95l11 12 M199 71l-15 14 M231 78l5 8',2.65,'#e1e6c9')
 paint('M-40 168 Q18 116 82 123 Q122 131 159 117 Q200 93 256 130 Q329 157 415 128 Q503 115 518 136 C599 158 642 77 722 140 Q763 147 820 211 Q791 238 727 227 Q628 193 586 207 Q480 215 399 193 Q327 166 239 196 Q148 239 86 192 Q6 191 -40 242Z','#bdcfa4',1.3,'#96a876')
 // Short spreading strokes of mist, with grassy foothills showing between them.
 for(const [x,y,k] of [[216,110,.86],[495,96,1.24],[670,124,.73]]){
  at(x,y,()=>path('M-76 2 Q-67 -4 -49 -4 Q-45 -10 -16 -8 Q4 -19 29 -9 Q59 -8 61 -4 Q82 -2 88 0 Q61 4 34 5 C15 3 -19 8 -44 2Z','#f9f6de93',null),k,-.03)
 }
}

export function paper(){
 const s=canvas(460,460),c=s.getContext('2d'),i=c.createImageData(460,460),r=random(8587)
 for(let k=0;k<i.data.length;k+=4){
  const n=r();i.data[k]=n>.51?247:89;i.data[k+1]=n>.51?241:75;i.data[k+2]=n>.51?225:54;i.data[k+3]=r()*15
 }
 c.putImageData(i,0,0);return s
}
export function floor(c){
 const {path,line,oval,at}=pen(c),r=random(32800)
 const g=c.createLinearGradient(600,0,1430,890);g.addColorStop(0,'#9fd3d0');g.addColorStop(.59,'#8fcacc');g.addColorStop(1,'#9dcfc8')
 c.fillStyle=g;c.fillRect(0,0,1600,900)
 for(let i=0;i<85;i++){
 const x=640+r()*1000,y=r()*926
 oval(x,y,18+r()*111,12+r()*40,r()>.5?'#fffcd815':'#5daaaa18',null,0,r()*.32-.16)
 }
 for(const coast of beaches)shallows(c,coast)
 for(const p of shores){
  c.fillStyle='#fae6b7';c.fill(p)
  // The animated wash reveals a narrow strip of darker, damp sand.
  c.lineWidth=21;c.strokeStyle='#edd3a0';c.stroke(p)
 }
 c.save();c.clip(beachCoast,'evenodd')
 greens.forEach((p,i)=>{
  c.strokeStyle='#f3dba7';c.lineWidth=11;c.stroke(p)
  c.fillStyle=i?'#d6e2ae':'#dde6b9';c.fill(p)
  c.strokeStyle='#b3bf88';c.lineWidth=1.55;c.stroke(p)
 })
 for(let i=0;i<640;i++){
  const x=r()*1600,y=r()*900
  oval(x,y,r()*2.8+.2,r()*1.45+.3,i%3?'#caa3734f':'#fffae6aa',null,0,r()-.51)
 }
 c.save();c.clip(meadows,'evenodd')
 const grad=c.createLinearGradient(0,33,0,536);grad.addColorStop(0,'#9ec8b2');grad.addColorStop(.7,'#c3d6af');grad.addColorStop(1,'#dee7be00')
 c.fillStyle=grad;c.fillRect(0,0,900,542)
 for(let i=0;i<162;i++){
  let x=r()*1600,y=r()*900
  oval(x,y,16+r()*68,10+r()*41,['#83b57219','#c1bb5220','#fffbd12c','#fffee536'][i%4],null,0,(r()-.5)*1.33)
 }
 mountain(c)
 islandInk(c,()=>headland(c))
 for(let i=0;i<370;i++){
 const x=r()*1600,y=132+r()*792
 if(i%3===0)at(x,y,()=>{line('M-3 0 q-1 -4 -4 -5 M0 -1 q0 -5 3 -8 M3 0 l4 -3','#89aa73a1',1.25);oval(1,2,8,1.8,'#819a6130')},.5+r()*.55,r()*.3-.15)
 else if(i%5===0){for(let q=0;q<4;q++)oval(x+r()*14,y+r()*9,1.7,1.55,q===0?'#efb773':'#fffdec')}
 else oval(x,y,1.4+r()*4,1.4,'#fbf7d585',null,0,r()-.6)
 }
 c.restore()
 // Project native and planned lanes onto a common sheet before drawing
 // the edges. The north road meets the approach from the railway here.
 const townPaths={
  scale:(town.sx+town.sy)/2,
  point:([x,y])=>{const p=xy({x,y});return [p.x,p.y]},
  visible:([,y])=>y>=506
 }
 const sandyEnds=[]
 const project=([width,d,from=0,to=0])=>{
  if(to){
   const p=measure(d),last=xy(p.getPointAtLength(p.getTotalLength()))
   if(last.x>dock.x-58&&Math.abs(last.y-dockEnd.y)>18)sandyEnds.push([last.x,last.y])
  }
  return [d,width*.14,[from*.17,to*.17],townPaths]
 }
 islandInk(c,()=>lanesOnPaper(c,trail.slice(5)))
 lanesOnPaper(c,[...trail.slice(0,5),...streets.map(project),
  ...footpaths.filter((_,i)=>[0,1,2,3,4,7,9,10,14].includes(i)).map(project),
  ['M'+(dock.x-40)+' '+dockEnd.y+' Q'+dock.x+' '+(dockEnd.y+3)+' '+dockEnd.x+' '+dockEnd.y,10.4]])
 for(const [x,y] of sandyEnds){
  at(x,y,()=>{
   oval(4,-1,4.6,2.3,'#e7cf9d','#d3b885',.7,-.38)
   oval(11,4,3.7,2.4,'#f3dfa9','#d5b583',.7,.1)
   oval(18,2,2.4,1.4,'#dfc798')
   line('M2 -2 l3 -1 M9 3 h2','#fff5d2',1.35)
  },1,-.05)
 }
 lanesOnPaper(c,[[river,40]],['#c0bc94','#ffecd0'])
 const pond=contour(lake,2.6,6)
 c.lineWidth=4;c.strokeStyle='#f4eed0';c.stroke(pond)
 // Keep the two bodies of water connected through the outlet.
 lanesOnPaper(c,[[river,33]],['#c4ded0','#92c9c1'])
 c.fillStyle='#92c9c1';c.fill(pond)
 c.save();c.setLineDash([7,24,16,31]);line(river,'#f5ffecb0',2);c.restore()
 for(let i=0;i<9;i++){const x=471+r()*133,y=274+r()*52;oval(x,y,3+r()*8,.9,r()>.4?'#ddf5e3':'#7cb2af')}
 c.restore()
 islandInk(c,()=>capeSteps(c))
 footbridge(c,crossing)
 // A small waterfall above the lake.
 at(fall.x,fall.y,()=>{
  const {paint,trace}=nib(c,'#83745e',1.5,1.3)
  paint('M-43 -47 Q-45 -70 -20 -69 L27 -73 Q36 -68 39 -51 L45 -38 L-38 -29Z','#9da988',1.45,'#828d63')
  paint('M-58 8 Q-66 -13 -49 -26 Q-32 -41 -23 -30 L-3 7 Q-21 16 -58 8Z','#b8ae8d')
  paint('M12 12 Q17 -33 42 -35 Q50 -37 58 -18 L67 -11 Q70 -3 61 1 L48 2 Q42 15 12 12Z','#afa88d')
  paint('M-61 10 Q-57 -4 -48 -5 Q-32 -11 -25 14 L-37 18 L-60 16Z','#c9bb94')
  trace('M-54 -17 q8 -11 15 -10 M-57 8 l6 -8 7 -1 M37 -28 q7 -5 11 0 M52 -15 l6 4',2.3,'#e9d8aa')
  paint(fall.profile,'#89c8ca',1.5,'#769b90')
 })
}
