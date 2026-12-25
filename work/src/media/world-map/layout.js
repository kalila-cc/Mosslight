// A world sheet is 1600 x 900. The town is placed once, in native ground units.
// Symbols have their own display scale so they remain readable on the overview.
import {valleyAreas,islandAreas,station} from '../../regions/geography.js'
import {areas,scenery} from '../../simulation/data.js'
import {meadow} from '../../simulation/east.js'
import {deck,dune,waterline} from '../../simulation/coast.js'
import {bayPier,bayRails} from '../../simulation/piers.js'
export const town={x:18,y:456,sx:.157,sy:.185}
export const xy=({x,y})=>({x:town.x+town.sx*x,y:town.y+town.sy*y})
const labelOffset={'面包坡':[-37,11],'苹果林':[-17,11],'风铃邮局':[0,9],'睡莲塘':[-14,9],'花婆婆的院子':[0,3],'松果营地':[0,5],'风车菜园':[10,-6],'铃兰牧场':[0,46],'贝壳湾':[6,37]}
export const groundMarkers=areas.map(([label,x,y])=>{
 const p=xy({x,y}),[dx,dy]=labelOffset[label]||[0,0]
 return {label,x:p.x+dx,y:p.y+dy}
})
export const pasture=xy(meadow)
export const postOffice=xy(scenery.find(o=>o.type==='shop'&&o.v===2))
export const mill=xy(scenery.find(o=>o.type==='mill'))
export const dock=xy({x:deck.start,y:deck.top})
export const dockEnd=xy({x:deck.end,y:(deck.top+deck.bottom)/2})
export function coast(wet){
 let d=''
 for(let y=380;y<=2800;y+=13){
  const p=xy({x:wet?waterline(y):dune(y),y})
  d+='L'+p.x.toFixed(2)+' '+p.y.toFixed(2)
 }
 return d
}
// Pin baselines are in sheet space. Derive the visit target from the
// ground landmark, leaving the walkable point and collision data intact.
export const valley={station:[107,274],bamboo:[701,301],label:[396,106]}
export const townStation=[Math.round(xy(station).x),Math.round(xy(station).y)]
export const island={rim:[1340,328],jetty:[1240,435],beacon:[1351,300],label:[1192,202]}
// The paper atlas uses a reduced scale offshore. Project terrain,
// breaking waves, signs, weather and clickable landmarks together.
const k=.815,dx=284,dy=-16
export const offshore=([x,y])=>[x*k+dx,y*k+dy]
export function islandInk(c,draw){
 c.save();c.transform(k,0,0,k,dx,dy);draw();c.restore()
}
export const districts=[
 {name:'雾松山谷',id:'valley',pin:valley.label,center:[387,243],zoom:1.81},
 {name:'苔灯小镇',id:'town',pin:[704,484],center:[470,686],zoom:1.61},
 {name:'潮汐岛',id:'isle',pin:offshore(island.label),center:offshore([1356,386]),zoom:1.5/k}
]
const pins={
 valley:[[107,245],[375,265],[248,267],[547,324],[701,319],[105,169],[436,103]],
 isle:[[1229,479],[1350,315],[1392,438],[1241,584],[1354,623],[1482,598]]
}
// Ground offset to the visual centre and maximum zoom for an overview.
const viewpoints={
 '云杉山顶':[-244,.76],'灯塔岬':[-189,.76],'鹿鸣湖':[-546,.60],
 '竹隐溪谷':[-216,.73],'松果车站':[64,.72],'贝壳港':[-86,.71]
}
function markers(id,items){
 return items.map(([label,x,y],i)=>{
  const [dy,limit]=viewpoints[label]||[0]
  const pin=pins[id][i],p=id==='isle'?offshore(pin):pin
  return {label,x:p[0],y:p[1],target:[x,y+dy,limit]}
 })
}
export const details={
 town:groundMarkers.map((d,i)=>({...d,target:[i===6?3975:areas[i][1],areas[i][2]-28]})),
 valley:markers('valley',valleyAreas),isle:markers('isle',islandAreas)
}
export const frames={world:[0,0,1600,900],valley:[0,8,811,380],town:[0,491,974,396],isle:[...offshore([1039,116]),561*k,561*k] }
// The two piers face opposite ways and the offshore side has a longer
// stretch of shallows. Project the berth and bollards with the planks.
function jetty(x,y,sx,sy,angle,u){
 const cos=Math.cos(angle),sin=Math.sin(angle),deckSkew=bayPier.matrix
 function point(a,b=0){
  const dx=sx*(a+deckSkew[2]*b),dy=sy*(b+deckSkew[1]*a)
  return {x:x+cos*dx-sin*dy,y:y+sin*dx+cos*dy}
 }
 const end=point(u)
 const tilt=angle+Math.atan(deckSkew[1]*sy/sx)
 return {x,y,sx,sy,angle,tilt,cleats:bayRails[1].cleats.map(u=>point(u,-19)),
  berth:{x:end.x+21*Math.sin(tilt),y:end.y-21*Math.cos(tilt)}}
}
export const harbours=[
 jetty(dock.x-13,dock.y,(dockEnd.x-dock.x+31)/470,.185,-.042,356),
 jetty(...offshore(island.jetty),-.307,.2,.056,401)
]
const [{berth:a,tilt:left},{berth:b,tilt:right}]=harbours
// Start and end tangent to the edges. Turn in open water clear of the piles.
export const channel=`M${a.x} ${a.y} C${a.x+103} ${a.y+103*Math.tan(left)} 1048 607 1055 510 C1062 413 ${b.x-137} ${b.y-137*Math.tan(right)} ${b.x} ${b.y}`
