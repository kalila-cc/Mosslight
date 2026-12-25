import {withinReach} from './bells.js'
import {unloading} from './timetable.js'
import {steps,wet} from './geography.js'

// Local occupations use the same arrival, conversation and interruption
// rules as ordinary outings. A plan never moves the actor by itself.
const jobs={
 netter:['dry-net','harvest-sea','rigging'],keeper:['spyglass','bell','lantern'],
 chef:['harvest-sea','supper','patio'],xi:['garden-glow','shell-table','night-shell'],
 herbal:['birch-log','winter-dry','tea-tray'],master:['station-log','cone-station','luggage'],
 ranger:['birch-hole','kindling','wood-pile'],lens:['mist-spray','studio','summit']
}
const habitats={
 panda:['bamboo-breakfast','bamboo-ball','panda-nest','water-tube','bamboo-seat'],
 ferret:['birch-hole','birch-log','fir-cones','mushroom-bag'],fawn:['deer-water','lake-log','mist-spray'],
 cub:['honey-jar','bees','birch-sap','mushroom-bag'],collie:['station-log','pine-ball','luggage','tea-seat'],
 otter:['tide-watch','pier-post','tender','dry-net'],seal:['reef','shade','turtle-bay','low-shell'],
 tabby:['supper','harvest-sea','coconut','sun-bed'],hermit:['tide-watch','low-shell','reef','night-shell']
}
const visits={
 train:['听火车进站','看看站台上的时刻表','一张松枝车票'],
 bell:['听一听风铃','摇了摇铃','一枚小铜铃'],
 lookout:['望着海平线','望着海上的船','一张海岬明信片'],
 beacon:['抬头看灯塔','数了数螺旋楼梯','一张灯塔邮票'],
 boatyard:['绕着船屋嗅了嗅','看渔夫修补木船','一小段棉绳'],
 net:['盯着网眼里的亮片','把渔网搭在木架上','一枚蓝浮子'],
 repair:['在木船旁找小螃蟹','看木船上的新油漆','一片碎珊瑚'],
 fish:['闻了闻鱼筐','挑选今天的鲜鱼','一枚鱼形木牌'],
 craft:['听贝壳叮当响','挑一串贝壳风铃','一枚贝壳扣'],
 beads:['盯着滚动的小珠子','把贝壳穿上线','一颗彩珠'],
 dinner:['尝一小块鱼饼','吃一碗蛤蜊汤','一包椰子饼'],
 coconut:['尝了一口椰肉','喝椰子水','一颗椰子糖'],
 turtle:['看海龟爬过的脚印','悄悄看海龟','一张海龟画片'],
 spring:['低头喝泉水','舀起清凉的泉水','一颗白石子'],
 moon:['闻着月光花的清香','看月光花舒展花瓣','一片小花瓣'],
 hammock:['在树荫下伸懒腰','在吊床旁吹海风','一片棕榈叶'],
 nut:['拨了拨椰子','拾起新落的椰子','一块椰壳'],
 conch:['凑近海螺听潮声','拾起一枚小海螺','一枚小海螺'],
 pools:['追着水洼里的倒影','看小鱼钻进石缝','一片海玻璃'],
 forage:['翻看篮里的贝壳','捡几枚扇贝壳','一枚粉扇贝'],
 reef:['看浪花打上来','沿礁石找螃蟹','一颗海蓝石'],
 sand:['在沙滩上踩脚印','在细沙里寻找星砂','一小瓶星砂'],
 drift:['绕着浮木走了半圈','看看漂来的树枝','一片浮木'],
 terrace:['在露台边闻到饭香','坐在露台上吹风','一张手写菜单'],
 suitcase:['闻闻旅行箱上的气味','看看箱子上的旅行贴纸','一张车票'],
 ranger:['听林子里的动静','查看巡林记录','一枚松针书签'],
 studio:['盯着橱窗里的相片','挑选山谷的照片','一张风景照'],
 honey:['舔一口蜂蜜','尝尝新酿的蜂蜜','一小罐蜂蜜'],
 apiary:['听蜂箱里的嗡嗡声','远远看蜜蜂采花','一小块蜂蜡'],
 firewood:['闻松木的香气','把柴火码好','一截松木'],
 chestnut:['吃一颗剥好的栗子','剥一颗热栗子','一包栗子'],
 moss:['低头闻了闻青苔','找倒木上的新蘑菇','一片桦树皮'],
 hollow:['往树洞里探头','看看树洞里藏了什么','一颗榛子'],
 fungi:['在篮子旁嗅了嗅','看看刚采的蘑菇','一枚叶脉书签'],
 cones:['滚了滚松果','捡几颗松果','一颗松果'],
 herb:['闻晒干的草药','分拣草药','一个草药香囊'],
 bath:['在温泉边泡爪子','在暖石温泉泡汤','一块温泉石'],
 towel:['玩木桶里的水','把毛巾搭在桶沿','一颗圆石子'],
 tea:['闻花草茶的香味','喝杯热茶','一小包花草茶'],
 dry:['钻到草药架边闻一闻','翻晒草药','一束干草药'],
 crossing:['听吊桥吱呀作响','看溪水从桥下流过','一枚木铃'],
 drink:['低头喝水','听湖水拍岸','一颗小卵石'],
 falls:['抖掉身上的水雾','听瀑布的回声','一片蕨叶'],
 spray:['抬头看瀑布','眯起眼看水雾','一张瀑布照片'],
 summit:['望着云海发呆','看远处的雪峰','一张山顶照片'],
 cloud:['看风向标打转','看看风往哪边吹','一根羽毛'],
 bamboo:['闻了闻新竹叶','看看今年的新竹','一枚竹叶书签'],
 perch:['靠着大树歇一会儿','抬头找树上的小窝','一片青叶'],
 shishi:['竖起耳朵听竹筒敲石头','接一瓢山泉','一枚竹哨'],
 'forage-bamboo':['凑近竹丛闻一闻','看看竹林藏着什么','一颗小松果']
}
const food=new Set(['honey','dinner','chestnut','coconut','tea'])
const sheltered=new Set(['fish','craft','dinner','ranger','herb','studio','train','boatyard','chestnut'])
const exposed=new Set(['hammock','lookout','summit','swing','sand','conch','perch','dry','bath','repair'])
const wetJobs={netter:'rigging',keeper:'lantern',chef:'supper',xi:'chimes',herbal:'herbalist',master:'cone-station',ranger:'kindling',lens:'studio'}
const sayings={
 conch:'听，里面有海浪声',craft:'这颗倒是挺圆的',dinner:'汤还热着呢',coconut:'有点甜',
 moon:'好香啊',turtle:'轻点，别惊动它',swing:'风正好',lookout:'那边有条船',net:'网还没干透',
 bath:'水温刚好',dry:'翻个面吧',tea:'暖和多了',honey:'真甜',hollow:'谁藏的松果呀',
 drink:'水真清',summit:'看得好远',bamboo:'沙沙的',crossing:'听，水声',cloud:'起风了',beads:'还差一颗'
}
export function localLife(region,keepsakes){
 const {id}=region
 const island=id==='isle'
 function pace(a,p,sky){
  if(id==='town')return 1
  const st=steps[id]
  const climbing=Math.abs(a.x-st.x)<st.half && a.y>st.y-20 && a.y<st.y+st.rise+25
  const footing=climbing?(p.y<a.y?.69:.77):wet(sky)||sky.kind==='snow'?.9:1
  const gait={hermit:.74,seal:.77,fawn:1.08,cub:.91,panda:.89}[a.species]||1
  return footing*gait
 }
 function job(a,sky){
  if(a.native!==id||id==='town')return null
  const hour=sky.hour
  const period=hour<11?0:hour<17?1:2
  const rain=wet(sky)
  const usual=jobs[a.id]
  let target=usual?.[period]
  if(rain && usual)target=wetJobs[a.id]
  else if(a.id==='xi'){
   if(sky.tide.low && hour<17 && !(keepsakes.shells>0))target='low-shell'
   else if(keepsakes.shells>0 && hour<18)target='shell-table'
  }else if(a.id==='keeper' && sky.beacon)target='lantern'
  else if(a.id==='lens' && sky.rainbow)target='rainbow'
  else if(a.id==='herbal' && sky.afterRain)target='mushroom-bag'
  else if(a.species==='panda')target=hour<8||hour>=18?'panda-nest':hour<12?'bamboo-breakfast':'water-tube'
  else if(a.species==='fawn' && hour<11)target='deer-water'
  else if(a.species==='cub' && !rain && period===1)target='honey-jar'
  else if(a.species==='otter' && sky.tide.low)target='tide-watch'
  else if(a.species==='collie' && period===0)target='cone-station'
  if(target)return {id:target,period,chance:usual?.56:.31}
 }
 function preference(a,p,sky){
  let k=1
  if(wet(sky)){
   if(exposed.has(p.kind))return 0
   if(sheltered.has(p.kind))k*=6
  }
  if(a.native===id && habitats[a.species]?.includes(p.id))k*=9
  if(p.kind==='bath')k*=sky.kind==='storm'?0:(a.species==='human'?2.3:1)*(sky.season==='winter'?6:sky.season==='summer'?.51:2)
  if(p.kind==='fungi' && sky.afterRain)k*=8
  if(p.kind==='cones' && sky.season==='autumn')k*=4
  if(island && ['pools','forage','reef','conch'].includes(p.kind))k*=sky.tide.low?5:sky.tide.high?.23:1
  if(p.kind==='sand' && sky.seaGlow || p.kind==='summit' && sky.aurora)k*=8
  return k
 }
 function enjoy(a,p,sky,m,random,duty,clock){
  if(!visits[p.kind])return
  const human=a.species==='human',rain=wet(sky),cold=sky.season==='winter'
  const [animal,person,gift]=visits[p.kind]
  const scene={action:human?person:animal,line:sayings[p.kind],duration:duty?21+random()*17:8+random()*9}
  if(food.has(p.kind)){scene.food=true;scene.state=human?'idle':'eat'}
  if(!m.keepsake&&random()<.17)scene.gift=gift
  const set=(action,line='',pose)=>Object.assign(scene,{action,line,pose:pose||p.kind})
  if(rain && (p.kind!=='bath'||sky.kind==='storm') && exposed.has(p.kind))return set(human?'撑伞听了一会儿雨':'在雨里抖了抖身子','雨还没停呢','rain')
  if(p.kind==='bell'&&human&&(rain||!withinReach(a,p.baseX,p.baseY)))set('在钟下听了一会儿','','listen')
  if(p.kind==='net'){
   if(rain)set('看雨水从网边滴下来','','rain')
   else set(human?'整理渔网':'顺着网绳看过去')
  }
  if(p.kind==='beacon')set(a.id==='keeper'?(sky.beacon?'检查灯塔里的航标灯':'擦亮灯室的玻璃'):sky.beacon?'望着海面上的灯光':'抬头看灯塔')
  if(p.kind==='train')set(a.id==='master'?'核对发车的时间':'听远处的汽笛声')
  if(p.kind==='fish' && a.id==='netter')set('把清早的鱼摆上摊')
  if(p.kind==='terrace' && a.id==='chef')set(rain?'把桌上的杯盘收进屋':'收拾露台上的碗碟')
  if(p.kind==='dinner' && a.id==='chef')set('尝一勺刚煮好的鱼汤','还得放点盐')
  if(p.kind==='apiary' && (cold||rain||sky.daylight<.4))set('看看安静的蜂箱')
  if(p.kind==='fungi' && (sky.afterRain||sky.season==='autumn'))set('寻找树底下的新蘑菇','这里还有一朵')
  if(p.kind==='drink' && cold)set('听薄冰下的流水声')
  if(!human && !rain && Math.hypot(a.x-p.x,a.y-p.y)<73){
   if(p.kind==='hammock'){
    set('窝在吊床里打个盹','','hammock-seat')
    scene.seat=true;scene.duration=18+random()*16
   }
  }
  if(p.kind==='moon' && sky.daylight<.45)set('看月光花在夜里亮起来','像小灯一样')
  if(p.kind==='summit' && sky.aurora)set('抬头看天上的极光','那边也亮了','aurora')
  if(p.kind==='spray' && sky.rainbow)set('看水雾里的彩虹','颜色好淡呀')
  if(a.id==='lens' && ['spray','falls','summit'].includes(p.kind))set('举起相机等光线','再等一会儿','camera')
  if(p.kind==='sand' && sky.seaGlow)set('踏着发光的浪花散步','脚印亮了','glow')
  if(p.kind==='conch'||p.kind==='forage'){
   if(sky.tide.high)return set('在沙滩上等潮水退去','潮水上来了','tide')
   if(a.id==='xi' && !rain){
    keepsakes.shells=Math.min(4,(keepsakes.shells||0)+1)
    set('挑拣被潮水冲上来的贝壳','这枚正合适','forage')
    scene.effect='spark'
   }
  }
  if(a.id==='xi' && (p.kind==='beads'||p.kind==='craft')){
   if(keepsakes.shells>0){
    keepsakes.shells--;scene.gift='一串贝壳风铃';scene.memory='把捡到的贝壳串成了一串风铃。'
    set('给风铃系上细绳','听听看','craft');scene.effect='note'
   }else set('按颜色把贝壳排好','浅色的放一起','beads')
  }
  if(a.species==='panda' && p.kind==='bamboo'){set('坐下来嚼竹叶','','chew');scene.state='eat';scene.food=true}
  if(a.species==='panda' && p.kind==='perch' && !rain && Math.hypot(a.x-p.x,a.y-p.y)<86)set(cold?'用尾巴裹住爪子取暖':'趴在树杈上打盹','','perch')
  if(p.kind==='bath' && human){
   scene.duration=(cold?44:32)+random()*9
   scene.line=''
  }
  if(['bath','aurora','glow','camera'].includes(scene.pose||p.kind) && !(keepsakes[scene.pose||p.kind]>clock-3600000)){
   keepsakes[scene.pose||p.kind]=clock;scene.memory=scene.action+'。'
  }
  return scene
 }
 function gift(a,b,present){
  if(present.item==='一串贝壳风铃'){
   keepsakes.chimes[b.id]=a.id
  }
 }
 function chat(a,b,sky,random){
  if(id==='town'||random()>.39)return
  if(wet(sky))return ['雨还在下呢','等小一点吧','听雨','抬头望望','一起等雨停']
  if(island)return sky.tide.low?['退潮了','去看看吧','望向沙滩','轻轻点头','约好一起去捡贝壳']:
   ['听到铃声了吗？','是风吹的','侧耳听','朝屋檐看','一起听了听檐下的风铃']
  if(sky.aurora)return ['看那边','慢慢在动呢','抬起头','仰望天空','看了好一会儿极光']
  return sky.season==='winter'?['暖和点了吗？','嗯，好多了','打招呼','点点头','聊起了热腾腾的温泉']:
   ['听见鸟叫了吗？','在那棵树上','竖起耳朵','望向林子','在树下听了会儿鸟叫']
 }
 const onGangway=(a,now)=>unloading(region.landing,now)&&region.landing.ids.includes(a.id)
 return {id,pace,job,preference,enjoy,chat,gift,onGangway}
}
