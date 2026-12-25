import {bayPier,bayRails,bayLight} from './piers.js'

// One curve for the wash of colour, moving foam, wet sand and pathfinding.
// At high tide the last few grains of wet sand can still be walked on.
export const bay='贝壳湾', bayStart=4890, coastWidth=960
export const waterline=y=>5500-45*Math.cos((y-1360)*.006)
 +151*(1-Math.exp(-((y-1360)**2)/455000))+28*Math.sin(.013*y)+7*Math.cos(.033*y)
export const dune=y=>4960+50*Math.sin(y*.0084)+23*Math.sin(y*.021)+11*Math.cos(y*.043)
export const deck={start:bayPier.x,end:bayPier.x+470,top:1395,bottom:1490}
export function extendCoast({tree,add,bed,prop,lamp,lights,blocks,places}){
 // Gap is narrower than the painted deck. Include the character's feet
 // when sampling the cove to keep a diagonal step from cutting a corner.
 for(const [start,end] of [[340,deck.top],[deck.bottom,2220]]){
  for(let y=start;y<end;y+=32){
   const h=Math.min(end-y,32)
   const x=Math.floor(Math.min(waterline(y),waterline(y+h*.5),waterline(y+h)))
   blocks.push({type:'sea',x,y,w:6200-x,h,rx:20,ry:12})
  }
 }
 // Beyond the farm. Leave both lanes and the approach to the pier open.
 for(const [x,y,k,v] of [
  [4930,499,.89,3],[5056,581,.77,0],[4880,885,.8,3],[4961,944,.97,0],
  [4866,1640,1.01,3],[5017,1792,.86,0],[4856,2037,.91,2],[5100,2101,.86,3],
  [5198,489,1.03,3],[5373,460,.81,3],[5297,2186,.79,3]
 ])tree(x,y,k,v)
 for(const [x,y,k,v] of [[5010,593,.93,'oats'],[4928,921,.8,'sage'],[4904,976,.86,'rose'],
  [4865,1621,.84,'mint'],[4929,1665,.89,'oats'],[4996,1798,.84,'sage'],
  [5078,2099,.82,'oats'],[5027,2086,.76,'fern'],[5308,495,.78,'sage']])add('bush',x,y,k,v)
 for(const [x,y,v] of [[4909,612,0],[5055,645,'bells'],[4859,1202,'blue'],[4925,1534,'star'],
  [4973,1656,'blue'],[5053,1810,0],[4935,2105,'bells'],[5198,2133,'star']])bed(x,y,.82,v)
 // Distant pines and the two rocky headlands frame the ends of the strand.
 for(let i=0;i<6;i++)for(const side of [-1,1]){
  const x=4910+i*104+Math.cos(i*8+side)*33
  for(let row=0;row<3;row++){
   tree(x+50*Math.sin(row*4+i),1300+side*(1020+row*133+44*Math.cos(i*5+side)),.87+.39*Math.abs(Math.sin(i+row*7)),(i+row)%3?3:0,false)
  }
 }
 for(const [x,y,k,v] of [[5445,565,1,0],[5548,596,.72,1],[5137,853,.55,1],
  [5384,2166,1.13,1],[5535,2104,.94,0],[5337,1954,.52,0],[5049,1533,.51,1]]){
  add('seaRock',x,y,k,v)
 }
 add('dockRope',bayRails[0].x,bayRails[0].y)
 add('baySign',4913,1312,.98)
 lamp(4953,1524,.86);lamp(5218,1342,.92);lamp(5042,814,.84);lamp(5186,1970,.87)
 prop('parasol',5187,1152,'条纹阳伞','rest')
 prop('sandcastle',5290,1612,'小沙堡','sandcastle')
 prop('shell',5385,965,'扇贝和海螺','shell')
 prop('shell',5445,1844,'潮水留下的贝壳','shell',.91,1)
 places.push({id:'bay-ferry',type:'ferry',kind:'ferry',area:bay,name:'栈桥边的小渡船',
  baseX:5700,baseY:1372,x:5740,y:1442,k:1})
 add('dockRope',bayRails[1].x,bayRails[1].y,1,1)
 const light=bayPier.point(bayLight.u,bayLight.v-10)
 lights.push([light.x,light.y,127,'pier',1])
}
