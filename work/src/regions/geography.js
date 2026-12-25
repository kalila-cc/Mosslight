// All values are in ground coordinates. The renderer, map, shoreline
// clearance and travel system share these anchors, even when zoomed.
export const regions=[
 {id:'town',name:'苔灯小镇',host:'mochi',ticket:'风铃邮戳',color:'#799572'},
 {id:'valley',name:'雾松山谷',host:'maple',ticket:'松枝车票',color:'#547e77'},
 {id:'isle',name:'潮汐岛',host:'foam',ticket:'贝壳船票',color:'#467f96'}
]
export const station={x:2250,y:-226}
// Top of the low bough in the owl birch's local coordinates.
export const owlBough={v:3,x:-57,y:-64,tip:-115}
export const valleyAreas=[
 ['松果车站',706,1835],['雾松村',2190,1400],['白桦林',1470,1120],
 ['鹿鸣湖',3310,1920],['竹隐溪谷',4170,1670],['暖石温泉',745,1060],['云杉山顶',2580,528]
]
export const islandAreas=[
 ['贝壳港',1000,1700],['灯塔岬',2010,808],['椰影村',2040,1545],
 ['月牙林',1200,2200],['星砂湾',2040,2520],['潮汐滩',3010,2225]
]
// Keep the return queue beside the opening. The town's outside post
// is close to the end of the pier, so its exit lane sits a little left.
export const terminals={
 town:{
  rail:{x:station.x,y:station.y+89,point:'forest-station',name:'林间火车站'},
  sea:{x:5700,y:1428,berthY:1319,queue:[-131,97],exitX:-15,point:'bay-ferry',name:'贝壳湾'}
 },
 valley:{rail:{x:670,y:1920,point:'cone-station',name:'松果车站'}},
 isle:{sea:{x:453,y:1654,berthY:1541,queue:[-130,131],exitX:0,point:'shell-port',name:'贝壳港'}}
}
export const bounds={
 town:{x0:460,y0:-184,x1:5800,y1:2160},
 isle:{x0:312,y0:343,x1:3840,y1:2800},
 valley:{x0:322,y0:370,x1:4650,y1:2460}
}
// Playable ground, the preferred overview and the painted landscape have
// different extents. A pan may reveal the hinterland, but never its edge.
export const landscape={
 valley:{left:-1270,right:6090,top:-802,bottom:3440},
 town:{left:-960,right:Infinity,top:-1200,bottom:3190}
}
export function nearestArea(areas){return p=>{
 let near=Infinity,name=''
 for(const [n,x,y] of areas){
  const d=(p.x-x)**2+(p.y-y)**2
  if(d<near){name=n;near=d}
 }
 return name
}}

// Gradual spring/neap modulation over a lunar month. A stylised local tide,
// intentionally independent of the real-world weather API and its time zone.
export const tideBands=8
export function tideAt(ms){
 const h=ms/3600000,phase=h*2*Math.PI/12.4206
 const level=.5+(.425+.075*Math.cos(h*2*Math.PI/354.37))*Math.cos(phase)
 return {level,band:Math.min(tideBands,Math.ceil(level*tideBands)),rising:Math.sin(phase)<0,low:level<=.375,high:level>.72}
}
// Gently lobed east and west beaches. The extra tidal flat emerges only
// beyond the village. No square ocean collision box across the ferry ramp.
export const islandDeck={start:244,end:1260,top:1610,bottom:1752}
export const coastline=[
 [214,1970,2050],[266,1630,2360],[360,1400,2600],[425,1270,2800],
 [565,1100,2935],[760,887,3075],[945,680,3225],[1105,482,3340],
 [1320,556,3510],[1500,809,3630],[1760,880,3572],[1910,826,3660],
 [2070,688,3575],[2250,600,3350],[2380,675,3240],[2550,940,2960],
 [2700,1490,2650],[2820,1810,2280],[2870,2010,2115]
]
export function banks(rows,y){
 let i=1
 while(i<rows.length-1 && rows[i][0]<y)i++
 const [a,l,r]=rows[i-1],[b,m,n]=rows[i],t=Math.max(0,Math.min(1,(y-a)/(b-a)))
 // Cubic interpolation keeps the bays round, including the contact
 // point for a wave and the clearance of the last dry footstep.
 const prev=rows[Math.max(i-2,0)],next=rows[Math.min(i+1,rows.length-1)]
 const curve=(x,z,j)=>{
  const u=(z-prev[j])/(b-prev[0])*(b-a),v=(next[j]-x)/(next[0]-a)*(b-a)
  return x+(z-x)*(3-2*t)*t*t+t*(1-t)*(u*(1-t)-v*t)
 }
 return [curve(l,m,1),curve(r,n,2)]
}
export function shore(y,level=.5){
 const [l,r]=banks(coastline,y)
 const flat=242*Math.exp(-((y-2195)**2)/118000)
 const ripple=12*Math.sin(y*.018)+5*Math.sin(y*.044)
 const end=Math.min(1,Math.max(0,(y-222)/200),Math.max(0,(2870-y)/200))
 return [l+end*(ripple+(level-.5)*82),r+end*(ripple*.85+(1-level)*flat-(level-.5)*91)]
}
// A moving foam line sits on top of the slowly changing tide. Animals
// entering the shallows and the sand renderer sample the very same wave.
export function waveFoam(y,t,storm){
 const d=Math.sin(y*.0081-.79*t)*8+Math.sin(y*.031+t*.63)*3.5+Math.cos(y*.061+t*1.3)*1.7
 return (storm?1.6:1)*d+11*Math.sin(t*1.27)
}
export function seaWalls(band){
 const blocks=[]
 for(const [from,to] of [[305,1610],[1610,1752],[1752,2830]]){
  for(let y=from;y<to;y+=46){
   const h=Math.min(to-y,46)
   const rows=[y,y+h/2,y+h].map(v=>shore(v,band/tideBands))
   const l=Math.max(...rows.map(r=>r[0])),r=Math.min(...rows.map(r=>r[1]))
   if(from!==1610)blocks.push({type:'tide',x:0,y,w:l,h,rx:41,ry:12})
   blocks.push({type:'tide',x:r,y,w:4250-r,h,rx:41,ry:12})
  }
 }
 return blocks
}
// The two cuts through these ledges are the only ways onto the plateau.
// Use the same eased profiles for the rock faces and navigation strips.
export const steps={
 isle:{x:2024,y:900,half:83,rise:213,left:904,right:2960,edge:x=>16*Math.sin(.006*x)+39*Math.cos(.003*x)},
 valley:{x:2490,y:805,half:98,rise:164,left:1504,right:3640,edge:x=>26*Math.cos(.006*x)+20*Math.sin(.003*x)}
}
export const ledgeY=(stair,x)=>stair.y+stair.edge(x)-stair.edge(stair.x)
export const lake=[
 [1320,3200,3450],[1380,2980,3680],[1460,2790,3830],[1620,2750,3865],
 [1760,2870,3780],[1870,3080,3530],[1910,3245,3370]
]
export const bridge={x:2750,y:1862,half:88,posts:[.045,.52,.96]}
// Distant planks are shorter in projection. Cross-sections widen and
// drift east towards the near bank. The right edge recedes slightly in
// depth, while the centre line and the height axis stay unchanged.
export function bridgePoint(u,side=0){
 const d=u/(1.16-.16*u),scale=1+(d-.5)*16/bridge.half
 return {x:bridge.x+62*(d-.5)+side*bridge.half*scale,
  y:bridge.y+266*(d-.5)-40*d*(1-d)-5*side*scale,scale}
}
// The outflow turns below the station. Respect the original upstream
// centre beside the footbridge, and keep both railway abutments on land.
export const creekStart=Math.floor((landscape.valley.left-800)/8)*8
export function creekY(x){
 const base=1820-.28*(x-2880)+33*Math.sin((x-2670)/216)
 if(x>2000)return base
 const bend=84*Math.exp(-(((x-790)/385)**2))
 const meadow=Math.min(1,Math.max(0,(260-x)/670))
 return base+bend+meadow*meadow*(3-2*meadow)*(66*Math.sin(x/196+1.21)+25*Math.cos(x/105))
}
export function creekBank(x,side){
 const wild=Math.max(0,Math.min(1,(2280-x)/580))
 const shallows=wild*(13+17*Math.cos(x*.0053+side)+9*Math.sin(x*.018+side*.78))
 const edge=3.6*Math.sin(.031*x+side)+2.1*Math.cos(.07*x-side*2.5)
 // The bank bows around the foundations rather than cutting across
 // the outer plinths. The footbridge farther upstream stays narrow.
 const pier=side<0?978:1374
 const pool=(side<0?37:32)*Math.exp(-(((x-pier)/144)**2))
 return creekY(x)+side*(68+shallows+edge+pool)
}
// Two lanes run from the dry bank to separate submerged stones. The
// shallow trough for paws uses the inner edge of the same two lanes.
export const spring={x:696,y:932,rx:229,ry:96,bank:1057,entry:99,paw:40,foot:{half:71,back:23,front:22,approach:44},seat:67,change:1.16,steps:5.85,lampX:880,lampY:951}
export const groveSpring=[1397,2156,172,72]
export const pools=[[3040,2220,121,62],[2822,2378,87,38],[3248,2023,80,48],[3365,2160,49,24]]
export const wet=(sky)=>sky.kind==='rain'||sky.kind==='storm'
// Pick the destination once per swim, while the turtle is underwater.
// A weather refresh halfway up the beach must not move it out to sea.
export const turtlePeriod=121
export function turtlePass(last,sky,real){
 const seconds=real/1000,cycle=Math.floor(seconds/turtlePeriod)
 if(last?.cycle===cycle&&typeof last.offshore==='boolean'&&seconds-cycle*turtlePeriod>2)return last
 return {cycle,offshore:wet(sky)}
}
export function regionalSky(sky,id,when){
 const mist=sky.kind==='fog',mountain=id==='valley',isle=id==='isle'
 const cold=sky.season==='winter'
 const snow=mountain && cold && sky.kind==='rain'
 const fog=mountain && sky.kind==='cloud' && sky.hour>=5 && sky.hour<9
 const dusk=sky.daylight<.36
 const tide=tideAt(when)
 return {...sky,region:id,tide,kind:snow?'snow':fog?'fog':sky.kind,
  mist:mist?.62:mountain?(fog?.5:sky.hour>=5&&sky.hour<9?.32:wet(sky)?.21:.04):isle?.06:0,
  beacon:isle && (dusk||mist||wet(sky)||sky.kind==='snow'),
  aurora:mountain && dusk && sky.kind==='clear' && (cold||Math.floor(when/86400000)%5===0),
  seaGlow:isle && dusk && !wet(sky) && (sky.season==='summer'||Math.floor(when/86400000)%3===1),
  travelWeather:sky.kind==='storm'?'storm':sky.kind==='fog'?'fog':'fair'}
}
