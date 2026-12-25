import {isleRails,portLight} from '../simulation/piers.js'
import {layout} from './layout.js'
import {islandAreas,pools,groveSpring,terminals} from './geography.js'

const cast=[
 ['foam','泡泡','otter',936,1706,'好奇','#448e8a'],
 ['ricecake','年糕','seal',2800,2210,'慢热','#6693b0'],
 ['pomelo','柚子','tabby',2085,1564,'亲人','#cb6553'],
 ['button','纽扣','hermit',2306,2474,'活泼','#af6147'],
 ['netter','老渔夫海叔','human',1224,1506,'亲人','#5a8691'],
 ['keeper','守塔人阿岬','human',1934,796,'慢热','#aa624d'],
 ['xi','手作师小汐','human',2470,1494,'温柔','#63a8b6'],
 ['chef','店主阿橙','human',1884,1768,'贪吃','#d28555']
]
function buildIsland(){
 const {data,add,point,prop,home,lamp,wall,ellipse,verge,ledge,finish}=layout('isle',islandAreas,cast)
 ledge()
 // A low white wall cradles the keeper's cottage. Its lamp is lit in
 // poor visibility as well as after dusk.
 const light=home('beacon',0,2010,733,1.03,'keeper',[[10,-128],[153,-57]])
 point('lantern','灯塔','beacon',light,2010,802)
 prop('spyglass','铜望远镜','lookout','scope',1623,734,.94,1)
 prop('bell','雾钟','bell','bell',2418,704,.97,1)
 prop('cape-seat','迎风长椅','rest','bench',2658,710,1.05,2)
 prop('cape-lilies','海石竹','flower','flowers',1284,749,1.02,'star')
 lamp(1819,721,.86);lamp(2290,728,.9)
 add('fence',1457,707,.95,5);add('fence',2535,630,.98,4)
 add('fence',2324,582,.94,5);add('fence',1675,595,.89,5)
 for(const [x,y,v] of [[1278,707,1],[1537,536,0],[1750,479,1],[2550,553,0],[2787,695,1],
  [2910,776,0],[1110,841,0],[2223,487,1]])add('palm',x,y,.9+(x%13)*.018,v)
 for(const [x,y,v] of [[1310,707,0],[1554,539,1],[2797,687,2],[2217,713,1],[1108,822,1],[1744,498,2]])verge(x,y,v,.82)
 for(const [x,y,k] of [[1510,350,.72],[2648,450,.76],[2975,777,.86],[1085,518,.7]])add('seaRock',x,y,k,1)
 // Shell harbour. The landing is on the west side, so the bow and
 // approach face the other way from Bell Bay.
 const port=terminals.isle.sea
 point(port.point,port.name,'ferry',{type:'ferry',x:453,y:1590,k:1},port.x,port.y,{transport:'sea'})
 data.lights.push([portLight.x,portLight.y-10,116,'pier',1])
 isleRails.forEach(({x,y},v)=>add('jettyRail',x,y,1,v))
 const cabin=home('seahouse','fish',1332,1390,1,'netter',[[-96,-72],[92,-62]],[110,-251])
 point('rigging','修船屋','boatyard',cabin,1332,1442)
 prop('dry-net','晾网架','net','nets',949,1386,1)
 prop('tender','上岸的小艇','repair','skiff',770,1265,.93)
 prop('harvest-sea','早市鱼摊','fish','fishstall',1395,1840,.96)
 prop('pier-post','海风信箱','mail','mail',1075,1516,1.02)
 prop('berry-ice','冰镇水果篮','food','basket',1562,1856,1.1,'berries')
 add('baySign',1169,1824,1.05)
 add('fence',1261,1837,.97,3);add('shell',931,1875,.98)
 lamp(1174,1531);lamp(1085,1815);lamp(1554,1454)
 // The two storefronts flank an open square. A shaded table is separate
 // from the restaurant door so guests can still get home at night.
 const shells=home('seahouse','shell',2538,1397,1.05,'xi')
 point('chimes','贝壳小屋','craft',shells,2538,1456)
 const food=home('seahouse','eat',1884,1720,1,'chef',[[-97,-68],[97,-68]],[108,-251])
 point('supper','椰子餐馆','dinner',food,1884,1775)
 prop('shell-table','串珠小桌','beads','beadtable',2762,1516,.94)
 prop('coconut','椰子摊','coconut','fruitbar',2417,1812,1.02)
 prop('patio','露台小桌','terrace','cafe',2076,1776,.88)
 prop('marble','彩色浮球','play','ball',2196,1399,.95)
 prop('plaza-bed','扶桑花圃','flower','hibiscus',2312,1422,1.12)
 prop('east-parasol','木椅和阳伞','rest','parasol',3207,1505,1.05)
 prop('turtle-bay','海龟歇脚的礁石','turtle','seaRock',3308,1730,.91,0)
 add('flags',1794,1276,.91,1);add('fence',2676,1824,.97,5)
 add('shell',3137,1556,.92,1);add('bowl',2038,1750,1,3)
 lamp(1929,1226);lamp(2348,1689);lamp(2597,1703);lamp(3050,1491,.84)
 // A shallow, spring-fed rill in the grove. The spring never recedes with the tide.
 ellipse('spring',...groveSpring)
 prop('moon-spring','林间泉眼','spring','bowl',1555,2211,1.08,4)
 prop('garden-glow','月光花','moon','hibiscus',1085,2123,1.05,1)
 prop('sun-bed','棕榈吊床','hammock','hammock',1191,2344,.9)
 prop('fallen-nut','掉下来的椰子','nut','coconuts',1660,2117,1.05)
 lamp(1662,2267,.81)
 // Tide pools and the luminous south shore. All pools remain solid at
 // high water. The approach points stay above the highest wash.
 for(const [x,y,rx,ry] of pools)ellipse('pool',x,y,rx,ry,18,10)
 point('low-shell','螺旋海螺','conch',add('shell',3110,2312,1.04,1),3048,2342)
 prop('tide-watch','浅滩小水洼','pools','seaRock',2957,2111,.78,1)
 prop('tide-basket','拾贝的小筐','forage','beachbasket',2655,2140,.97)
 point('reef','潮间礁石','reef',add('seaRock',3273,2250,.93),3186,2283)
 prop('night-shell','星砂海螺','sand','shell',2005,2640,1.08,0)
 prop('summer-castle','沙堆城堡','sandcastle','sandcastle',2406,2552,1.04)
 prop('shade','珊瑚色阳伞','rest','parasol',1890,2374,1.07)
 prop('driftwood','漂来的木头','drift','driftwood',1610,2511,.94)
 prop('swing','看海秋千','swing','swing',2230,2190,1.02)
 lamp(2395,2298,.9)
 for(const [x,y,k,v] of [
  [875,1051,1.06,0],[1070,1192,1.19,1],[1586,1285,.89,0],[2314,1272,1.18,1],
  [2801,1176,1.08,0],[2987,1243,1.28,1],[3101,998,.88,0],[3038,1579,1.13,1],
  [2932,1774,.92,0],[3168,1860,1.14,1],[2679,1854,1.16,1],[2314,2030,.71,0],
  [2490,2079,.81,1],[2123,2108,.82,0],[1866,2088,1.05,1],[1796,2181,.85,1],
  [1138,1955,.91,0],[900,2062,1.05,1],[1058,2072,1.16,1],[1737,1998,.77,1],
  [951,2251,1.02,0],[1404,2478,.85,1],[1313,2521,.85,0],[2451,2352,1.02,1]
 ])add('palm',x,y,k,v)
 for(const [x,y,v] of [[1044,1175,0],[1460,1414,1],[1586,1288,2],[2327,1292,0],[2910,1226,1],
  [2598,1789,0],[2627,1850,2],[2975,1501,1],[1542,1739,2],[3140,1848,0],
  [2267,2013,1],[1832,2039,0],[2547,2062,2],[1475,2013,1],[1344,2026,2],[1614,1986,0],
  [890,2147,1],[1421,2475,2],[1141,2460,1],[1017,2267,0],[2443,2356,2]])verge(x,y,v,.87)
 for(const [x,y,v,k] of [[866,1076,1,.87],[676,1328,1,.83],[750,1994,0,.86],[822,2314,0,.73],
  [1010,2487,1,.98],[2851,2645,0,.94],[3407,2216,1,1.06],[3438,1310,0,.8],[3059,905,1,.7]])add('seaRock',x,y,k,v)
 for(const [x,y,k] of [[1876,1190,.77],[2178,1176,.95],[2770,1427,.78],[1541,2022,.85],
  [923,2220,.88],[1447,2293,.93],[2181,2003,.76],[2999,1782,.8]])add('hibiscus',x,y,k,1)
 // The lighthouse stair landings have railings, not invisible shortcuts.
 for(const dx of [-1,1])wall('rail',2024+dx*95-3,896,6,213,15,8)
 return finish()
}
export const isle=buildIsland()
