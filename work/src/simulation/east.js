// The extension starts beyond the old post office. Keep the original
// addresses and the older p0...p34 place IDs stable across saves.
export const east=1720
export const meadow={x:4010,y:1710,halfWidth:432,halfDepth:195}
export const plots=[
 ['corn','玉米',3773,689,5],['tomato','番茄',4151,701,6],['pumpkin','南瓜',4520,673,4],
 ['carrot','胡萝卜',3810,978,3],['cabbage','卷心菜',4174,958,5],['radish','樱桃萝卜',4543,984,2]
].map(([id,name,x,y,start],i)=>({id,name,x,y,start,seed:7519+i*613}))
// Project the footprint, leaving posts and the trellis upright. Use the
// same outline for the scenery, the depth order and the walking map.
function paddock({add,blocks}){
 const {x,y,halfWidth:w,halfDepth:h}=meadow
 const slope=-.055
 const project=([u,v])=>[Math.round(x+u+v*.115),Math.round(y+v+slope*u)]
 const back=[[-311,-174],[-94,-h],[0,-h],[94,-h],[309,-179]].map(project)
 const front=[[-327,171],[-173,188],[0,h],[181,192],[336,171]].map(project)
 const sides=[[-1,0],[1,4]].map(([d,i])=>[
  back[i],...[ [373,-135],[409,-78],[w-7,1],[w-5,68],[396,129] ].map(([u,v])=>project([d*u,v])),front[i]
 ])
 function span(type,[ax,ay],[bx,by],v,detail){
  const x=(ax+bx)/2,y=Math.max(ay,by)
  const o=add(type,x,y,1,v,false)
  o.span={a:[ax-x,ay-y],b:[bx-x,by-y],...detail}
 }
 // Preserve the layout RNG sequence and IDs in existing towns.
 for(let j=0;j<4;j++){
  span('fence',back[j],back[j+1],6,{gate:j===1?-1:j===2?1:0,abut:j===0})
  span('fence',front[j],front[j+1],6,{post:j>0})
 }
 const arch=add('trellis',back[2][0],back[2][1]+7,1,0,false)
 arch.span={slope,offset:-6}
 for(const side of sides)for(let i=0;i<6;i++){
  span('sideRail',side[i],side[i+1],side[i][0]<x?-1:1,{start:!i,end:i===5})
 }
 // The navigation graph consumes axis-aligned rectangles. Slice the
 // outline, keeping the outside of the rounded corners walkable.
 const outline=[...back,...sides[1].slice(1),...front.slice(0,-1).reverse(),...sides[0].slice(1,-1).reverse()]
 const ys=outline.map(p=>p[1]),bottom=Math.max(...ys)
 for(let top=Math.min(...ys);top<bottom;top+=31){
  const base=Math.min(top+31,bottom),xs=[]
  for(const [i,[ax,ay]] of outline.entries()){
   const [bx,by]=outline[(i+1)%outline.length]
   if(ay>=top&&ay<=base)xs.push(ax)
   for(const y of [top,base])if((ay-y)*(by-y)<0)xs.push(ax+(bx-ax)*(y-ay)/(by-ay))
  }
  const l=Math.min(...xs),r=Math.max(...xs)
  blocks.push({type:'paddock',x:l-9,y:top-6,w:r-l+18,h:base-top+12,rx:32,ry:18})
 }
}
export function extendTown({add,tree,lamp,prop,bed,fence,cluster,lights,blocks,places}){
 const {x,y,halfDepth:h}=meadow
 // The farm lane is open between the plots. The beds, stalls and
 // enclosed pasture themselves are solid, even when no plants show.
 prop('mill',3400,738,'麦香磨坊','mill')
 lights.push([3400,680,142,'pasture',1])
 for(const p of plots){
  const obj=add('crop',p.x,p.y,1,p.id+':'+p.start)
  obj.plot=p.id;obj.seed=p.seed
  places.push({id:'field-'+p.id,name:p.name+'田',type:'crop',kind:'crop',plot:p.id,area:'风车菜园',x:p.x,y:p.y+32,baseX:p.x,baseY:p.y,k:1})
 }
 prop('stall',3480,1115,'清晨菜摊','market')
 prop('watering',3995,1012,'小铜水壶','tend')
 prop('bench',4666,1154,'田边木椅','rest',1,5)
 prop('basket',3292,1149,'风车野餐筐','food',1,'windmill')
 prop('bowl',4418,1142,'雨水陶盆','water',1,7)
 for(const px of [3670,4323]){
  const left=fence(px,475,6,.98),right=fence(px+216,475,6,.98)
  left.span={a:[-108,5],b:[110,1]}
  right.span={a:[-110,1],b:[108,-6],post:true}
 }
 tree(3222,517,.88,1);tree(3570,496,.81,2);tree(4760,576,.92,0)
 tree(4775,1018,1.09,1);tree(3224,1030,.92,0)
 cluster(3263,726,'oats mint clover',.81);cluster(3590,610,'sage oats currant',.77)
 cluster(4560,499,'rose clover oats',.78);cluster(4019,466,'mint oats fern',.81)
 cluster(3579,1142,'oats fern blueberry',.74)
 bed(3345,760,.8,1);bed(3540,733,.76,'star');bed(4714,901,.85,'bells')
 bed(3270,1034,.9,'cup');bed(3738,1169,.9,2);bed(4272,1176,.94,1)
 lamp(3581,746);lamp(4693,728);lamp(3333,1076);lamp(4134,1180)
 add('sign',3191,857,.93,5);add('cart',4731,752,.88,4)
 paddock({add,blocks})
 for(const d of [-1,1]){
  bed(x+d*350-14,y-h+77-d*15,.76,'bells');bed(x+d*389,y+74,.74,2)
  bed(x+d*315,y+h-22,.72,'star');bed(x+d*260,y-h+40,.6,'cup')
  cluster(x+d*350+21,y+h-8-d*17,'rose mint clover',.76)
 }
 bed(3996,1561,.68,1);bed(4020,1882,.65,'star')
 prop('bench',3992,1946,'牧场长椅','watch',.94,6)
 prop('flowers',3747,1937,'围栏边的雏菊','flower',1.12,'star')
 prop('flowers',4255,1937,'蜜蜂的花径','flower',1.12,'cup')
 prop('cart',3385,1562,'花园种子车','play',1,5)
 prop('bowl',4613,1704,'小鸟的水盆','water',1,2)
 prop('ball',3323,1943,'草地铃铛球','play')
 tree(3381,1420,.92,2);tree(3250,1730,1.07,1);tree(3352,2090,1.11,2)
 tree(4623,1423,1.02,2);tree(4791,1592,.9,1)
 tree(4697,1994,1.1,0);tree(4489,2143,.9,1)
 tree(3727,1323,.86,1);tree(4322,1315,.84,2)
 for(const [px,py,v,k] of [[3327,1443,0,.8],[3461,1439,'bells',1],[3533,1621,'iris',1],[3278,1740,'cup',1.2],[3361,1811,2,.98],[3564,2089,0,1],[3826,2114,'bells',1.2],[4200,2136,2,.9],[4542,1877,1,.96],[4705,1840,'star',1.04],[4483,1604,'iris',.9],[4677,1434,'cup',1.1],[3853,1328,'cup',1],[4120,1314,1,1]])bed(px,py,k,v)
 cluster(3235,1374,'rose mint fern');cluster(3680,1328,'clover rose mint',.9)
 cluster(4736,1713,'rose sage fern');cluster(4603,2108,'oats clover rose')
 cluster(4375,1358,'blueberry rose fern')
 add('sign',3501,1394,.93,6);add('stump',4753,1777,.84,2)
 lamp(3504,1828);lamp(4523,1520);lamp(3857,1950);lamp(4155,1950)
 lamp(3955,1375);lamp(4662,1987)
 // A soft glow falls inside the pasture at night.
 for(const dx of [-218,218])lights.push([x+dx,y-59,204,'pasture',1])
}
