import * as base from '../simulation/data.js'
import {woodline} from './woodline.js'
import {layout} from './layout.js'
import {station,terminals} from './geography.js'

// Keep existing object IDs, landmarks and grove seeds. The old decorative
// north border opens only around the approach and the track.
const {x,y}=station
const {data,add,home,lamp,point,prop,wall,verge,finish}=layout('town',[...base.areas,['林间火车站',x,y+90]],[])
data.people=base.people.map(a=>({...a,native:'town'}))
data.areaAt=p=>p.y<391?'林间火车站':base.areaAt(p)
data.scenery.push(...base.scenery.filter(o=>!(o.y<410 && o.x>1390 && o.x<3070) && !(o.y<0 && o.x<=1390)))
data.lights.push(...base.lights)
data.smoke.push(...base.smoke)
data.places.push(...base.places.map(p=>p.id==='bay-ferry'?{...p,transport:'sea'}:p))
data.blocks.push(...base.blocks)
wall('woods',0,-500,1640,915,18,0)
wall('woods',2860,-500,3600,915,18,0)
wall('grove',1485,147,470,263,17,0)
wall('grove',2495,142,468,268,17,0)
const depot=home('station','town',x,y,1.08,null,[[-104,-66],[102,-61]],[107,-241])
const stop=terminals.town.rail
point(stop.point,stop.name,'train',depot,x,stop.y,{transport:'rail'})
prop('forest-bell','站台铃','bell','bell',x-257,y+72,.99)
prop('forest-luggage','旅行箱','suitcase','luggage',x+240,y+20,1.04)
prop('forest-wait','候车长凳','rest','bench',1846,-70,1.04,1)
lamp(2116,-99,.92);lamp(2462,88);lamp(2134,280,.9)
add('mail',2603,-112,1.01)
add('flags',2349,128,.96,1)
add('fence',1856,-107,1.05,5);add('fence',2695,-123,1.03,4)
for(const [xx,yy] of [[1678,14],[1740,111],[2773,36],[2656,93],[1962,211],[2388,318]])verge(xx,yy,1,.92)
for(const [xx,yy,k] of [[1683,131,1.1],[1945,166,1.13],[2002,329,1.24],[2622,211,1.11],[2489,315,1.13],[2711,363,.98],[1639,-119,1.14],[2839,-82,1.12]])add('tree',xx,yy,k,3)
woodline(data,add)
export const town=finish()
