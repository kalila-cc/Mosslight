import {trackY} from './track.js'
import {woodline} from './woodline.js'
import {layout} from './layout.js'
import {valleyAreas,owlBough,bridge,bridgePoint,creekBank,lake,banks,spring,terminals} from './geography.js'
const cast=[
 ['maple','枫糖','panda',4202,1572,'慢热','#b46648'],
 ['frost','糖霜','ferret',1415,1326,'好奇','#ac6857'],
 ['sprout','芽芽','fawn',3588,1955,'温柔','#708968'],
 ['hazel','榛果','cub',1796,1519,'贪吃','#89765c'],
 ['plum','梅子','collie',960,1900,'亲人','#b95847'],
 ['ranger','护林员松伯','human',2010,1460,'亲人','#60775b'],
 ['herbal','姜婆婆','human',810,1210,'温柔','#9e7291'],
 ['master','站长阿正','human',678,1822,'慢热','#5d7895'],
 ['lens','摄影师小澄','human',2850,1303,'好奇','#c67b4f']
]
function buildValley(){
 const {data,add,point,prop,home,lamp,wall,ellipse,verge,ledge,finish,roll}=layout('valley',valleyAreas,cast)
 ledge()
 // The creek cuts all the way to the lower edge. Only the deck of
 // the footbridge interrupts the strips of non-walkable water.
 for(let y=lake[0][0];y<lake.at(-1)[0];y+=35){
  const dy=Math.min(35,lake.at(-1)[0]-y),rows=[y,y+dy/2,y+dy].map(t=>banks(lake,t))
  const x=Math.min(...rows.map(r=>r[0])),r=Math.max(...rows.map(r=>r[1]))
  wall('lake',x,y,r-x,dy,26,13)
 }
 const {x:bx,half}=bridge
 for(const [from,to] of [[-50,bx-half],[bx+half,3074]]){
  for(let x=from;x<to;x+=62){
   const w=Math.min(to-x,62),span=[x,x+w/2,x+w]
   const low=Math.min(...span.map(t=>creekBank(t,-1))),high=Math.max(...span.map(t=>creekBank(t,1)))
   wall('brook',x,low-5,w,high-low+10,13,10)
  }
 }
 for(const dir of [-1,1]){
  // The rail follows the same slant as the deck, including the two
  // approaches. Overlapping strips keep feet off the water at the bend.
  for(let i=0;i<9;i++){
   const a=bridgePoint(i/9,dir),b=bridgePoint((i+1)/9,dir)
   wall('rail',a.x-5,a.y,b.x-a.x+10,b.y-a.y,17,8)
  }
  bridge.posts.forEach((u,i)=>{
   const q=bridgePoint(u,dir)
   add('ropeBridge',q.x,q.y,1,dir*(i+1),false)
  })
 }
 wall('waterfall',3026,1121,554,319,25,20)
 wall('waterfall',3086,901,434,265,24,16)
 // Two paths flank the station. Rails are entirely below the platform.
 wall('railway',-300,2028,1792,530,20,17)
 for(let x=1480;x<2330;x+=48){
  const top=Math.min(2028+(x-1480)*.8,trackY(x)-93-.075*(x-1480))
  wall('railway',x,top,52,550,18,19)
 }
 const depot=home('station','valley',660,1772,1.06,'master',[[-102,-66],[100,-64]],[107,-241])
 const terminal=terminals.valley.rail
 point(terminal.point,terminal.name,'train',depot,terminal.x,terminal.y,{transport:'rail'})
 prop('station-log','进站铃','bell','bell',439,1846,1,0)
 prop('luggage','远行的箱子','suitcase','luggage',919,1775,1.04)
 prop('tea-seat','候车长椅','rest','bench',1074,1927,1.11,1)
 prop('valley-mail','车站邮筒','mail','mail',946,1684,.98)
 prop('pine-ball','站前小球','play','ball',1279,1768,.97)
 lamp(817,1973);lamp(544,1982);lamp(1295,1687)
 add('fence',1254,1933,.94,3);add('flags',1045,1706,.92,'high')
 // Two wooden dwellings and the apiary.
 const house=home('loghouse','forest',1990,1378,1.08,'ranger',[[-97,-67],[102,-71]],[108,-248])
 point('kindling','木屋门廊','ranger',house,1990,1440)
 const album=home('loghouse','studio',2585,1288,.96,'lens',[[-96,-66],[95,-74]],[-117,-258])
 point('studio','林间照相馆','studio',album,2585,1348)
 prop('honey-jar','蜂蜜罐','honey','honey',1697,1445,1.12)
 prop('bees','松林蜂箱','apiary','hive',1645,1194,1.04)
 prop('wood-pile','劈好的木柴','firewood','logs',2230,1377,1.1)
 prop('mountain-oven','烤栗子摊','chestnut','roaster',2142,1748,1.04)
 prop('village-fire','林间火堆','rest','fire',1802,1736,1.08)
 data.lights.push([1802,1704,177,'fire',1])
 prop('wood-seat','松木长椅','rest','bench',2353,1682,1.02,1)
 prop('flower-tub','木桶花坛','flower','flowers',2645,1455,1.18,'star')
 add('fence',2248,1347,.92,3);add('fence',2021,1909,.93,4)
 add('bowl',2129,1425,1,0);add('flags',2293,1207,.78,0)
 lamp(1768,1480);lamp(2074,1661);lamp(2736,1382);lamp(2447,1822)
 // White birch glade. Patchy, low fruiting fungi between the stumps.
 prop('birch-log','长满苔藓的朽木','moss','mosslog',1382,1117,.95)
 prop('birch-hole','白桦树洞','hollow','birch',1238,834,1.1,2)
 prop('mushroom-bag','采蘑菇的竹篮','fungi','herbs',1394,1634,.96,1)
 prop('birch-sap','桦树水桶','spring','pail',1134,1160,1.02)
 prop('fir-cones','一堆松果','cones','cones',1776,1080,.93)
 for(const [x,y,k,v] of [[1083,702,1.15,1],[1098,997,1.17,0],[1418,880,1.06,1],[1305,621,1.18,0],
  [1376,562,.85,1],[1006,1085,.96,0],[1545,1092,1.22,0],[1496,1356,1.04,1],
  [1438,1556,.93,0],[937,1438,1.01,1],[1084,552,1.07,1]])add('birch',x,y,k,v)
 data.owlTree=add('birch',1304,1510,1.02,owlBough.v)
 // Reserve the limb's ground projection up to the trunk. A hat must
 // clear the leafy tip before its wearer can change sides of the tree.
 const tree=data.owlTree,reach=-owlBough.tip*tree.k
 wall('bough',tree.x-reach,tree.y-8*tree.k,reach,10*tree.k,46,20)
 data.peckerTree=add('birch',1298,1142,.94,1)
 for(const [x,y,v] of [[1082,742,1],[1430,936,0],[1353,1522,1],[1301,1003,0],[1352,1338,1],[1186,1375,0],[1476,1146,1],[1511,1388,2]])add('mushroom',x,y,1.08,v)
 // Keep the pool impassable to through traffic, even when it is occupied.
 ellipse('onsen',spring.x,spring.y,spring.rx,spring.ry,12,12)
 // The wooden foot bath is a solid tub. Leave a dry approach in front
 // for animals and a separate landing beside each of its two corners.
 const foot=spring.foot
 wall('footbath',spring.x-foot.half,spring.bank-foot.back,foot.half*2,foot.back+foot.front,21,15)
 for(const d of [-1,1])wall('bath-step',spring.x+spring.entry*d-34,spring.bank-63,68,50,13,9)
 for(const d of [-1,1])wall('clothes',spring.x+d*173-34,spring.bank-25,68,26,17,11)
 const hut=home('loghouse','herb',678,690,.88,'herbal',[[-96,-70],[92,-72]],[108,-248])
 point('herbalist','草药小屋','herb',hut,678,745)
 point('warm-stone','暖石温泉','bath',{type:'onsen',x:spring.x,y:spring.y,k:1},spring.x,spring.bank+foot.approach,{spa:spring})
 prop('onsen-pail','温泉木桶','towel','pail',952,1022,1.02,1)
 prop('tea-tray','草药茶盘','tea','teatray',543,1223,1.02)
 prop('winter-dry','药草架','dry','herbs',899,710,1.04)
 prop('foot-rest','泉边长椅','rest','bench',758,1353,.96,2)
 // Both fences stand on grass outside the rocks and bamboo spout.
 add('fence',434,810,1,4);add('fence',937,825,.8,3)
 data.lights.push([spring.lampX-2,spring.lampY-1,150,'lantern',1])
 lamp(439,1031);lamp(638,1240);lamp(512,732,.85)
 // Lake, waterfall, banks and bridge. Keep the head of the falls clear.
 prop('bridge-north','吊桥的风铃','crossing','bell',2530,1724,.91,2)
 prop('lake-shade','湖边木椅','rest','bench',2939,2090,.98,3)
 prop('deer-water','小鹿喝水的石滩','drink','seaRock',3512,1925,.86,1)
 prop('lake-log','漂木','drift','driftwood',3818,1820,.83)
 prop('mist-spray','瀑布边的蕨草','falls','flowers',2956,1234,1.15,'iris')
 prop('rainbow','观瀑石','spray','seaRock',3653,1284,.79,0)
 data.fishingStool=prop('camp-fish','钓鱼凳','fishseat','fishing',3294,2018,.95)
 lamp(2584,1630);lamp(2917,2024);lamp(3578,2112);lamp(3926,1311)
 // Steep spruce summit.
 prop('summit','山顶望远镜','summit','scope',2615,525,1.06,0)
 prop('summit-seat','观景台长椅','rest','bench',2186,590,1.08,2)
 prop('summit-mug','热可可篮','food','basket',2371,605,1.02,'cookies')
 prop('clouds','风向标','cloud','vane',3034,645,1.05)
 prop('summit-post','云端邮筒','mail','mail',1778,654,.91)
 lamp(2315,776,.82);lamp(2670,775,.86)
 data.summitFence=add('fence',2449,466,1.1,6);add('fence',2820,488,1.13,6)
 add('fence',3080,543,.98,5)
 // Bamboo retreat. One hollow trunk is deliberately broad enough to
 // provide a perch for the red panda above the other stalks.
 prop('bamboo-breakfast','带露的竹叶','bamboo','shoots',4287,1553,1.14)
 prop('panda-nest','小熊猫的树杈','perch','nest',4119,1280,1.12)
 prop('water-tube','滴水竹筒','shishi','shishi',4019,1842,1.05)
 prop('bamboo-seat','溪谷竹凳','rest','bench',4412,1934,1,3)
 prop('bamboo-ball','藤球','play','ball',4112,2074,1.02)
 prop('mushrooms','竹林菌子','forage-bamboo','mushroom',4362,1170,1.4,2)
 prop('corner-camp','溪谷帐篷','rest','tent',3912,2328,.89)
 data.lights.push([3912,2285,129,'tent',.89])
 lamp(4018,1507,.87);lamp(4230,1949,.9)
 for(const [x,y,k,v] of [[3940,909,1.14,1],[4170,864,.96,0],[4054,978,1.05,2],[4305,1112,1.17,1],[4565,1183,1.1,0],
  [3945,1244,.97,1],[4492,1433,1.16,2],[3912,1634,.84,1],[4365,1343,.81,0],[4594,1750,1.07,1],
  [4437,1693,1.14,2],[4364,1806,.91,1],[4012,1749,.97,0],[4296,2155,.87,0],[4595,2212,1.15,2],
  [4007,2315,.89,1],[3893,2020,.84,0],[4478,976,.98,0]])add('bamboo',x,y,k,v)
 for(const [x,y,v] of [[583,1623,0],[836,1925,1],[1337,1933,2],[864,1371,0],[411,905,3],
  [531,692,2],[1122,1014,0],[1231,832,2],[1444,898,0],[1423,1388,1],[1727,1394,2],
  [2281,1839,0],[2189,1418,1],[2663,1381,0],[2134,1102,1],[2684,1025,2],
  [2832,1301,3],[3642,1185,3],[3094,1934,3],[3784,1827,3],[3659,2181,1],
  [4116,1281,0],[4370,1381,0],[4034,1009,2],[4443,1691,0],[4325,1754,0],
  [4010,2119,0],[4494,2240,1],[3124,612,2],[2250,611,0],[2780,542,2]])verge(x,y,v,.91)
 for(const [x,y,k] of [
  [410,653,1.17],[995,602,1.13],[392,1342,1.19],[379,1538,1.23],[908,1548,1.18],[1482,1940,1.13],
  [1593,1811,.85],[1934,1124,1.01],[1683,1107,1.13],[2223,1079,1.1],[2182,1085,.92],
  [2882,1138,1.22],[2897,1221,.91],[3674,1153,1.25],[3787,1262,.98],
  [1652,1976,1.01],[2066,2192,.83],[2513,2006,1.13],[2378,2244,1.22],[2760,2298,1.16],
  [3026,2322,.99],[3312,2341,1.18],[3664,2261,1.1],[3800,2137,.92],
  [1582,665,.92],[1831,377,1.19],[2028,353,1.08],[2824,578,.96],[3250,661,1.15],[3415,541,1.18],
  [3862,712,1.17],[4342,766,1.1],[4509,523,1.17],[3675,504,.98],[4096,539,1.15]
 ])add('tree',x,y,k,3)
 // The skyline opens behind the lookout. Irregular groups keep the edge
 // of a wide wallpaper from reading like a row of Christmas trees.
 for(let i=0;i<3;i++){
  for(let x=-730;x<5600;x+=96+117*roll()){
   if(x<1770||x>3340){
    const y=282-67*i+roll()*97+49*Math.cos(x*.008)
    const k=(.8+roll()*.65)*(1-.17*i),birch=x>613&&x<1690&&roll()<.36
    if(roll()>.09)add(birch?'birch':'tree',x,y,k,birch?1:roll()<.18?0:3,false)
   }
  }
 }
 // The near bank sits below the viaduct. Keep a clear gap above the
 // arches so passing engines and their reflections are visible.
 for(const [x,y,k,v=3] of [
  [116,2820,1.23],[336,2800,1.32],[558,2751,1],[698,2692,.97,0],[755,2764,1.34],
  [909,2623,1.17,0],[1016,2718,1.25],[1138,2649,1.06],[1376,2667,1.04,0],[1490,2625,1.01],
  [1611,2730,1.23],[1664,2654,1.04],[1740,2796,1.37],[1943,2763,1.12,0]
 ])add('tree',x,y,k,v,false)
 for(const [x,y,v] of [[533,2665,3],[781,2603,0],[952,2509,3],[1020,2527,2],[1208,2463,2],
  [1375,2484,3],[1461,2440,1],[1655,2486,3],[1772,2530,0],[2203,489,0],[2862,572,2]])verge(x,y,v,.83)
 woodline(data,add)
 return finish()
}
export const valley=buildValley()
