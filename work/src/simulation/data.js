import {extendCoast,bayStart,bay} from './coast.js'
import {stringLayout} from './lighting.js'
import {extendTown,east as extension} from './east.js'
import {random} from '../render/pen.js'
import {addFootprint,jettyPoint} from './footprints.js'
export const people=[
 ['mochi','糯米','cat',1800,1240,'好奇','#b75b43'],['toast','吐司','dog',1962,1290,'亲人','#659b8c'],
 ['yuki','小雪','bun',1457,1358,'慢热','#ce747b'],['chestnut','栗子','squirrel',2062,1150,'贪吃','#d5884b'],
 ['tea','乌龙','tux',2660,850,'活泼','#ecad43'],['pea','豌豆','duck',1124,1690,'亲人','#c6553a'],
 ['pepper','胡椒','raccoon',1185,815,'好奇','#537b84'],['sugar','砂糖','snow',2604,1760,'温柔','#8b9cb1'],
 ['berry','山莓','fox',1700,1980,'慢热','#538777'],['taro','小芋','mouse',805,825,'活泼','#b75b43'],
 ['honey','蜂蜜','bear',2240,1860,'贪吃','#cb5742'],['ginger','姜饼','pup',1014,1930,'活泼','#498898'],
 ['baker','面包师阿禾','human',1580,1180,'温柔','#93a1ae'],['post','邮差阿远','human',2320,852,'亲人','#658999'],
 ['gardener','花农阿婆','human',2706,1683,'温柔','#96a65e'],['artist','画家小满','human',967,1060,'好奇','#dc8361'],
 ['book','林老师','human',1940,870,'慢热','#8e96ac'],['fisher','船夫阿木','human',979,1776,'亲人','#588e7c'],
 ['farmer','菜农阿葵','human',3660,820,'亲人','#ad7448'],
 ['lang','阿浪','human',5180,1360,'活泼','#69a69b']
].map(([id,name,species,x,y,trait,scarf])=>({id,name,species,x,y,trait,scarf}))
export const areas=[['面包坡',1800,1240],['苹果林',945,742],['风铃邮局',2630,765],['睡莲塘',902,1720],['花婆婆的院子',2660,1720],['松果营地',1760,2025],['风车菜园',4020,806],['铃兰牧场',4010,1710],[bay,5260,1390]]
export function areaAt(a){if(a.x>=bayStart)return bay;if(a.x>=3160)return a.y<1260?'风车菜园':'铃兰牧场';let near=Infinity,name='';for(const [n,x,y] of areas){let d=Math.hypot(a.x-x,a.y-y);if(d<near){name=n;near=d}}return name}
export const scenery=[],places=[],blocks=[],lights=[],smoke=[]
const rng=random(7182)
function add(type,x,y,k=1,v=0,solid=true){
 const obj={type,x,y,k,v,seed:Math.floor(rng()*100000)}
 scenery.push(obj)
 if(solid)addFootprint(blocks,obj)
 return obj
}
function shop(x,y,v,k=1){
 add('shop',x,y,k,v)
 for(let a of [-96,92])lights.push([x+a*k,y-81*k,90*k,'window',k])
 if(v!==3)smoke.push([x+104*k,y-289*k,k])
}
function tree(x,y,k=1,v=0,block=true){add('tree',x,y,k,v,block)}
function lamp(x,y,k=1){add('lamp',x,y,k);lights.push([x,y-125*k,184*k,'lamp',k])}
function prop(type,x,y,name,kind,k=1,v=0){
 const o=add(type,x,y,k,v),pos={id:'p'+places.length,name,kind,type,k,baseX:x,baseY:y,x:x+12*k,y:y+31*k};pos.area=areaAt(pos);places.push(pos)
 if(type==='bench'||type==='parasol')o.point=pos.id
}
function fence(x,y,count,k=1){return add('fence',x,y,k,count)}
function bed(x,y,k=1,v=0){add('flowers',x,y,k,v)}
function flag(x,y,v=0){
 const {seed}=add('flags',x,y,1,v)
 for(const item of stringLayout(seed).ornaments){
  if(item.bulb)lights.push([x+item.x,y+item.y+6,28,'bulb',1,y])
 }
}
// Dress each border without consuming more of the layout random stream.
const borders=[]
function cluster(x,y,plants,k=1){
 const group=plants.split(' ').map((v,i)=>add('bush',x+(i-1)*52*k,y+(i%2)*11,k*(.68+rng()*.48),v))
 borders.push(group)
}
// Bakery square, the first view
shop(1562,1123,0,1.04);tree(1307,1115,1.13,1);tree(2160,1137,1.27,0)
fence(1997,1059,4);flag(1930,1064);cluster(2040,1065,'rose mint clover',.78);bed(1727,951,.77)
prop('basket',1696,1156,'出炉的面包篮','food',1,'bread');prop('bench',1407,1442,'木头长椅','rest',1.12)
prop('mail',2058,1385,'小红信箱','mail',1.08);prop('ball',1996,1164,'彩条皮球','play',1.05)
prop('flowers',1934,1438,'雏菊花丛','flower',.94,1);prop('bowl',1490,1168,'门边水碗','water',1,3)
lamp(1378,1192,.93);lamp(2113,1401);add('sign',1934,1536,.92,0)
fence(1335,1384,4);cluster(1353,1420,'oats currant fern',1);bed(1684,1418,.92);add('bush',2077,1416,.8,'rose')
tree(2240,1547,.9,2);tree(1266,1564,.9,0);tree(1620,1648,1.05,1);cluster(1682,1603,'mint oats sage',.94)
fence(2167,1398,4,.92);bed(2190,1424,.74,2);bed(2174,1155,.9,'blue')
add('cart',2410,1107,.92,2);cluster(2403,1135,'clover sage rose',.84);add('stump',1109,1227)
tree(2112,721,1,2);tree(2020,831,.88,0);cluster(2001,860,'blueberry fern mint',.84);bed(1713,794,.73)
// Orchard
shop(795,682,1,.89);fence(1000,662,5);prop('basket',931,719,'红苹果筐','food',1,'orchard')
prop('stump',1170,731,'藏松子的树洞','play',1,1);prop('bench',725,948,'果树下的长椅','rest',.92,1)
prop('flowers',1070,1083,'铃兰花田','flower',1.25,'bells');prop('bowl',656,781,'木瓢水盆','water',1,0)
for(let [x,y,k] of [[526,737,.96],[1106,614,1.19],[1277,722,1.1],[975,494,1],[539,1024,1.13],[890,1095,.81],[1320,477,1.14]])tree(x,y,k,1)
cluster(1170,631,'currant sage clover');cluster(891,1082,'oats blueberry currant');bed(608,743,.9);lamp(1022,1025);lamp(587,754)
add('cart',985,1158,.86,1);tree(1535,695,1.16,0);prop('stump',1640,715,'松果树桩','play',.83,2)
fence(857,942,4);bed(904,958,.72,2);add('sign',970,984,.95,1)
// Post office and reading green
shop(2590,712,2,1.08);tree(2350,717,1.25,0);tree(2910,738,1.2,2);cluster(2843,727,'sage mint rose')
prop('mail',2780,785,'山风邮筒','mail',1.13);prop('bench',2490,962,'阅报长椅','rest',1,2)
prop('basket',2285,797,'邮差的点心袋','food',1,'post');prop('ball',2875,1003,'铃铛球','play')
prop('flowers',2620,939,'信纸花圃','flower',1.2,'blue');fence(2623,915,4);lamp(2402,804);lamp(2842,949)
flag(2412,535);bed(2842,755,.7,1);tree(3046,1193,.92,1);cluster(2815,1108,'rose clover oats');tree(2684,1318,.86,0)
add('sign',2526,1270,1,2);prop('stump',2067,475,'风铃树洞','rest',1,3);lamp(1790,642)
prop('bowl',3024,761,'邮局的瓷碗','water',1,5);bed(2186,679)
// The lily pond
const pond=add('pond',759,1758,1.235)
tree(509,1418,.96,2);tree(940,1388,1.1,0);tree(403,1864,.96,0);tree(1242,2093,.99,2)
cluster(632,1407,'reed fern rush');cluster(553,1795,'rush reed mint');lamp(1016,1805,.79);lamp(554,1874)
prop('bowl',1118,1506,'泉水石碗','water',.98,4);prop('bench',802,1847,'看水长椅','rest',1,3)
prop('ball',1126,1920,'水边的小球','play');prop('flowers',675,1760,'水岸黄花','flower',1.14,'iris')
prop('basket',1213,1638,'野餐篮','food',.92,'picnic');add('sign',1118,1448,.93,3);bed(953,1988);bed(520,1704,.98,'iris')
tree(1288,1948,.9,1);cluster(1230,1947,'fern blueberry rush');add('cart',734,2102,1,3);bed(1170,2125,1.1,1)
// The conservatory
shop(2780,1610,3,1.04);tree(3040,1630,1.08,1);tree(2481,1527,1.19,2);lamp(2580,1612);lamp(2930,1886)
prop('flowers',2647,1647,'晚香花床','flower',1.15,'cup');prop('flowers',2378,1834,'蜂蜜花坡','flower',1.1,0)
prop('bowl',2952,1672,'花房的雨水盆','water',1,6);prop('cart',2874,2009,'小花车','play')
prop('bench',2516,1819,'花园凉椅','rest',1,4);prop('basket',2998,1910,'草莓篮','food',.9,'berries')
fence(2414,1754,4);fence(2963,1816,6);bed(2275,1600,.83,2);bed(3011,1850,1.32,'bells');cluster(2817,2064,'rose mint sage')
tree(2724,2100,1,0);tree(3060,2145,1.17,2);cluster(2619,2090,'clover rose fern');bed(2531,2072,1.1,'star');tree(2870,1310,1.1,2)
// Lantern camp
add('tent',1773,1914,1.1);lights.push([1773,1875,154,'tent',1])
flag(1999,1890);tree(1534,1875,1.04,3);tree(1614,1841,.86,3);tree(2227,1810,1.21,3)
tree(2110,1642,.93,3);tree(2311,2089,.93,3);tree(1398,2129,1.13,3)
prop('fire',1895,2014,'松果篝火','rest');lights.push([1895,1986,178,'fire',1])
prop('stump',1594,1979,'松木墩','play',1,4);prop('basket',1669,2070,'露营饼干篮','food',1,'cookies')
prop('bowl',2137,1945,'山泉水','water',1,1);prop('flowers',2164,2099,'星星草','flower',.94,'star');lamp(1580,1943)
cluster(2201,1854,'oats fern blueberry');cluster(1513,1785,'currant oats fern');bed(1535,1975,.76);add('sign',1991,1632,.92,4)
// Colour and setback change in small copses, not in straight rows. The
// non-walkable backdrop still uses its own original ground anchors.
const edgeMix=[[1,1,0,1,2,0,1,3,1],[2,0,2,1,3,2,0,2,2],[3,0,3,2,3,3,0,3,1]]
const north=[0,0,3,3,0,1,1,3,2,2,0,3,3,0,0,1,0]
const west=[0,1,1,0,3,3,0,2,2,0,0,1,3,3,2],east=[3,3,1,1,0,2,2,0,0,3,0,0,1,3,2]
for(let i=0;i<3;i++){
 for(let x=-450,j=0;x<4180;x+=119+rng()*80,j++){
  const gap=i===0?Math.exp(-((x-1680)**2)/39000)*119:0
  tree(x,277-i*151+rng()*85+47*Math.cos(x*.011)-gap,.88+rng()*.6,north[(j+5*i)%north.length],false)
  const kind=edgeMix[i][(j+3*i)%edgeMix[i].length]
  tree(x,2348+i*156+rng()*88+54*Math.sin(x*.009+i),.95+rng()*.48,kind,false)
 }
 for(let y=420,j=0;y<2310;y+=138+rng()*60,j++){
  tree(274-i*149+rng()*67+48*Math.sin(y*.013),y,1+rng()*.5,west[(j+i*6)%west.length],false)
  tree(3280+extension+i*148+rng()*74+51*Math.cos(y*.009),y,1+rng()*.5,east[(j+i*4)%east.length],false)
 }
}
// Small colonies are set by hand on the grass, clear of both road forks
// and the path to the tent. Keep their silhouettes independent of the trees.
for(const [x,y,v,k] of [
 [625,443,1,.73],[3101,446,0,.96],[2510,451,2,.87],[2289,445,2,.69],[887,506,2,.7],
 [2767,506,0,.78],[1214,704,2,.69],[2359,760,1,.89],[3162,677,0,.93],
 [2150,853,0,1.11],[1448,786,0,.94],[454,1184,0,.92],[564,1188,1,.88],
 [758,1229,0,.74],[3001,1228,2,.7],[2525,1409,1,.61],[3016,1533,1,.94],
 [1612,1541,2,.69],[1540,1743,1,.65],[884,1982,0,1.01],[3101,1982,2,.76],[1805,2207,1,.78],
 [1495,1657,'oats',.89],[1271,1829,'currant',.78],[2728,1913,'sage',.72],
 [3074,1845,'clover',.87],[577,2110,'clover',.76]
])add(typeof v==='string'?'bush':'mushroom',x,y,k,v)
// Beyond the playable grove, a few uneven copses fill the outer margins
// on ultrawide displays. They never alter paths or saved point identifiers.
for (let side of [-1,1])for(let group=0;group<15;group++){
 const x=1780+(side>0?extension:0)+side*(1890+rng()*495),y=group*202-95+rng()*120
 for(let i=0;i<5;i++)tree(x+rng()*166,y+rng()*120,.6+rng()*.48,i===1?2:3,false)
 bed(x-33,y+104,.88,group%3);add('bush',x+55,y+146,.95,['sage','rose','fern','mint','oats'][group%5])
}
// Continue the backdrop without changing any of the original random seeds.
for(let i=0;i<3;i++)for(let x=4200,j=0;x<4180+extension;x+=118+rng()*71,j++){
 tree(x,285-i*151+rng()*81+48*Math.cos(x*.011),.92+rng()*.48,north[(j+4*i)%north.length],false)
 tree(x,2348+i*156+rng()*88+54*Math.sin(x*.009+i),.92+rng()*.49,edgeMix[i][j%9],false)
}
// Retire only the old east backdrop after consuming its seeds. No playable
// objects have been added east of the farm yet.
for(let i=scenery.length-1;i>=0;i--)if(scenery[i].x>bayStart)scenery.splice(i,1)
extendTown({add,tree,lamp,prop,bed,fence,cluster,lights,blocks,places})
// Stagger the verge, with only one or two plants sharing a baseline.
for(const group of borders){
 const r=random(group[0].seed*7867),front=Math.floor(r()*3)
 group.forEach((o,i)=>{
  o.x+=(r()-.5)*21*o.k
  o.y+=(i===front?11:0)-(i===1?11:0)+(r()-.55)*15
  if(front===i)o.k*=.78+r()*.18
 })
}
// New homes are appended after the garden layout to preserve its seeds
// and the stable interaction IDs in old saves.
for(const [id,x,y,dx,dy] of [['book',1911,558,64,-219],['fisher',632,1244,-68,-206],['lang',5264,688,68,-215]]){
 add('cottage',x,y,1,id)
 smoke.push([x+dx,y+dy,.72])
 lights.push([x,y-57,103,'porch'])
}
extendCoast({tree,add,bed,prop,lamp,lights,blocks,places})
const tenants=['baker','artist','post','gardener']
for(const building of scenery){
 const {type,x,y,v,k}=building
 const id=type==='shop'?tenants[v]:type==='mill'?'farmer':type==='cottage'?v:null
 if(!id)continue
 building.resident=id
 const resident=people.find(person=>person.id===id)
 resident.home={x,y:y+40,base:y,k,type}
}
// Keep older place IDs stable. The angler stands near the outer end, clear of both posts.
const seat=jettyPoint(-25,0)
places.push({id:'lily-pier',kind:'angling',type:'pier',name:'睡莲塘木台',area:'睡莲塘',
 x:pond.x+pond.k*seat.x,y:pond.y+pond.k*seat.y,baseX:pond.x,baseY:pond.y,k:pond.k,spots:[[0,0]]})
scenery.sort((a,b)=>a.y-b.y)
