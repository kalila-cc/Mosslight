// Independent diorama shoots. The same simulation, pathfinder, weather,
// animation and compositing as the game run on a reproducible clock.
import {tideAt,spring} from '../regions/geography.js'
import {createNetwork} from '../regions/network.js'
import {createWorld} from '../render/world.js'
import {createFarm} from '../simulation/farm.js'
import {random} from '../render/pen.js'

const el=document.querySelector('canvas')
const buffer=document.createElement('canvas')
const fps=24
const shots=[
 {name:'潮汐岛',id:'isle',view:[2004,1460,.4],season:'summer',hour:12},
 {name:'贝壳港',id:'isle',view:[718,1559,.92],pan:[78,22],season:'summer',hour:8,ship:true,spot:['netter','dry-net','net']},
 {name:'潮汐滩',id:'isle',view:[3205,2055,.94],pan:[92,-34],season:'summer',hour:11,turtle:true,spot:['xi','low-shell','forage']},
 {name:'看海秋千',id:'isle',view:[2235,2110,1.43],pan:[40,-32],season:'summer',hour:15,spot:['foam','swing','swing-seat']},
 {name:'灯塔岬',id:'isle',view:[1957,555,.95],pan:[92,32],season:'spring',hour:18,light:.29,twilight:.91,sec:13,spot:['keeper','lantern','beacon']},
 {name:'星砂湾',id:'isle',view:[2270,2685,.85],pan:[127,110],season:'summer',hour:20,sec:234,spot:['button','night-shell','glow']},
 {name:'松林号',id:'valley',view:[1190,1942,.72],pan:[280,95],season:'autumn',hour:14,rail:true,spot:['master','cone-station','train']},
 {name:'雾松村',id:'valley',view:[2141,1407,.85],pan:[-87,41],season:'autumn',hour:16,spot:['hazel','honey-jar','honey']},
 {name:'鹿鸣湖',id:'valley',view:[3322,1195,.84],pan:[-64,-42],season:'spring',hour:10,shower:true,spot:['lens','rainbow','camera']},
 {name:'竹隐溪谷',id:'valley',view:[4126,1137,1.6],pan:[80,-48],season:'spring',hour:15,spot:['maple','panda-nest','perch']},
 {name:'暖石温泉',id:'valley',view:[700,953,1.62],pan:[-59,-26],season:'winter',hour:16,kind:'snow',spot:['master','warm-stone','bath'],companion:'herbal'},
 {name:'云杉山顶',id:'valley',view:[2590,306,.82],pan:[104,-136],season:'winter',hour:20,spot:['sprout','summit','aurora']},
 {name:'雾松山谷',id:'valley',view:[2490,1320,.4],season:'autumn',hour:11,still:true}
]
const defaultSeconds=4.5
const per=Math.round(defaultSeconds*fps)
window.shootList={shots:shots.map(s=>s.name),motion:shots.filter(s=>!s.still).length,fps,per}
let world,m,scene,real,sky,shot,stamp
const period=(base,n,phase)=>base+(n+phase-(base/1000)%n)%n*1000
function init(i){
 shot=shots[i]
 const {id,hour,season,view,spot,shower,kind='clear'}=shot
 Math.random=random(6122+i*72)
 let when=new Date(2026,6,25,hour).getTime()
 if(shot.turtle)for(let day=0;day<28&&!tideAt(when).low;day++)when+=86400000
 sky={kind,hour,season,daylight:shot.light??(hour>18?.04:.99),dusk:shot.twilight??0}
 real=when
 Date.now=()=>real
 m={id:spot?.[0]||'mochi',settings:{zoom:view[2],marker:false,speech:false},effects:[],manual:false,hide:true,tool:'',
  season,sky,displayTime:()=>when,realSeconds:()=>real/1000,farm:createFarm(null,real)}
 world=m.world=createNetwork(m,null,{onFocus(){},onBook(){},tell(){}},real)
 m.byId=world.member
 m.hero=()=>m.byId(m.id)
 world.focus(id,spot?.[0])
 const a=m.hero()
 if(shower)world.updateWeather({...sky,kind:'rain'},when,real-3000)
 world.updateWeather(sky,when,real)
 world.tick(real,true)
 if(spot){
  const guests=shot.companion?[a,m.byId(shot.companion)]:[a]
  for(const guest of guests)if(!m.life.approach(guest.id,spot[1]))throw Error('Unreachable '+shot.name)
  // An arrival on the bank is not yet an arrival in the pool. Wait for
  // the second walker to come down the stairs before starting the shot.
  const coming=p=>p.moving||p.activity==='bath-wait'||p.activity==='bath'&&m.life.activityAge(p)<spring.steps
  for(let j=0;j<1150&&guests.some(coming);j++)world.tick(real+=200)
  for(const p of guests)if(p.activity!==spot[2])throw Error(shot.name+' '+p.name+' '+p.action+' '+p.activity)
 }
 // Phase-align the timetable or wildlife without changing residents'
 // remaining time. The next tick still advances by exactly one frame.
 const base=real
 const aligned=shot.rail?period(base,100,67.9):shot.ship?period(base,76,35.8):
  shot.turtle?period(base,121,33):base
 Date.now=()=>real+aligned-base
 m.realSeconds=()=>Date.now()/1000
 m.effects.length=0
 m.view={x:view[0],y:view[1]}
 scene=createWorld(el,m)
 stamp=(shot.sec??9)*1000
 for(let j=0;j<16;j++)scene.draw(.155,stamp-2400+150*j)
}
function draw(frame){
 const u=frame/(per-1),q=u*u*(3-2*u)
 const {view:[x,y],pan:[dx,dy]=[0,0]}=shot
 m.view.x=x+(q-.5)*dx;m.view.y=y+(q-.5)*dy
 scene.draw(1/fps,stamp+frame*1000/fps)
}
function capture(mime='image/jpeg'){
 return el.toDataURL(mime,.97).split(',')[1]
}
window.shootStill=i=>{
 init(i)
 world.tick(real+=1800,true)
 draw(Math.floor(per*.46))
 return capture('image/png')
}
window.shootFrame=([i,n])=>{
 if(!n){
  if(i){
   buffer.width=el.width;buffer.height=el.height
   buffer.getContext('2d').drawImage(el,0,0)
  }
  init(i)
 }
 world.tick(real+=1000/fps)
 draw(n)
 if(i&&n<10){
  const c=el.getContext('2d')
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=.5+.5*Math.cos(n/10*Math.PI)
  c.drawImage(buffer,0,0);c.restore()
 }
 return capture()
}
