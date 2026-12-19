import React,{useLayoutEffect,useRef,useState} from 'react'
import {CaretRight,Crosshair,Drop,HandHeart,MapTrifold,MapPin,Plant} from '@phosphor-icons/react'
import {areas,areaAt} from '../simulation/data.js'
import {sprite} from '../scenery/scenery.js'
import {millSails} from '../scenery/farmProps.js'
import {drawPastureAnimal,pastureAt} from '../actors/pasture.js'
import {pen,random} from '../render/pen.js'
import {phases} from '../simulation/farm.js'

// A field guide on the same paper, using the town's actual buildings.
const mapWidth=890,mapHeight=338
const pins=[[255,140],[88,116],[427,116],[95,268],[435,269],[261,277],[615,124],[608,275],[793,192]]
function shore(c){
 const {path,line,oval,at}=pen(c),r=random(614)
 path('M725 -6 Q750 36 717 94 T721 203 Q757 240 713 284 Q692 308 708 344 H896 V-6Z','#f7dfa1','#e1c48b',3)
 const tide='M776 -6 C810 62 738 94 767 146 S813 215 770 263 Q738 303 757 344'
 line(tide,'#fff6d6',16)
 path(tide+' H896 V-6Z','#8bcfce',null)
 line(tide,'#b9e6d6',10)
 line(tide,'#fffbe0',3)
 for(let i=0;i<21;i++){
  at(803+r()*85,r()*mapHeight,()=>line('M-11 0 q6 4 11 0 q6 4 11 0',i%3?'#dcf5df':'#5bafbb',1.9),.5+r()*.68)
 }
 for(let i=0;i<68;i++)oval(727+r()*34,r()*mapHeight,r()*2.4+.5,1.2,i%3?'#e4bf78':'#fff3cc')
 for(const [x,y,a] of [[754,44,-.6],[736,134,.5],[753,238,.3],[728,302,-.3]])at(x,y,()=>{
  path('M-3 5 Q-13 -1 -8 -5 Q-6 -9 -2 -7 Q2 -11 5 -6 Q12 -5 8 1 L3 5Z','#f8a988','#975e49',1.4)
  line('M-4 -4L-1 2M3 -4L1 2','#ffedc0',1.6)
 },1,a)
 line('M805 74q6 -3 11 4q1 -8 10 -10M835 55q5 -2 9 4q1 -7 8 -7','#556c71',2.3)
}
function landing(c){
 const {path,line,box,oval,at}=pen(c),ink='#674637'
 oval(0,-13,61,12,'#4c786c55')
 box(-49,-31,82,29,3,'#a86b43',ink,2)
 for(let j=0;j<8;j++)box(-49+j*10,-33,10,26,1.8,j%2?'#f1be78':'#e4a767',ink,1.5)
 for(const x of [-43,-13,27])for(const y of [-32,-6]){
  box(x-3.5,y-9,7,12,2,'#b67a46',ink,1.6)
  oval(x,y-9,3.6,2.5,'#ffdc8c',ink,1.5)
 }
 line('M28 -38 Q44 -28 49 -42',ink,1.8)
 at(44,-48,()=>{
  oval(0,7,33,6,'#42859775')
  line('M-34 10q9 5 21 2m20 2q17 1 27 -6','#fffce3',2.3)
  path('M-30 -7 Q0 -2 31 -9 Q24 8 14 8 L-17 8 Q-26 7 -30 -7Z','#ce6b4b',ink,2.4)
  line('M-24 -2 Q0 3 25 -4','#ffe4a3',2.6)
  line('M-3 -7V-52',ink,3)
  path('M-3 -51L13 -47L-3 -42Z','#f58058',ink,1.5)
  path('M-3 -41Q7 -34 22 -15Q9 -17 -3 -12Z','#fff9da',ink,2)
  path('M-8 -36L-24 -14L-8 -13Z','#ffdc91',ink,1.6)
 },1,-.06)
}
function guide(c){
 const {path,line,at,oval}=pen(c),r=random(4812)
 c.fillStyle='#e0e6bf';c.fillRect(0,0,mapWidth,mapHeight)
 for(let i=0;i<154;i++)oval(r()*710,r()*338,17+r()*44,8+r()*23,i%3?'#b4c98a38':'#fff1b754',null,0,r()-.5)
 shore(c)
 const lanes='M-4 146 Q66 126 91 112 C167 71 208 146 251 137 C319 133 328 61 427 108 S555 138 619 110 T740 102 M-8 275 C111 295 144 220 234 259 Q309 288 432 261 T737 276 M96 119 Q168 177 97 263 M254 134 Q215 183 260 257 M428 112 C480 186 358 194 436 256 M621 117 Q540 195 624 274 M582 183Q668 210 745 172'
 line(lanes,'#d5c99e',18);line(lanes,'#fff2d5',14)
 c.save();c.setLineDash([3,9]);line(lanes,'#cead7d',1.9);c.restore()
 function stamp(type,x,y,k,v=0,seed=857){
  const {im,w,h,b}=sprite({type,v,seed})
  c.drawImage(im,x-w*k/2,y-h*k,w*k,(h+b)*k)
 }
 for(const [x,y] of [[8,64],[146,58],[367,53],[515,62],[686,171],[163,214],[354,237],[522,215],[24,188],[326,335],[542,338]]){
  for(let i=0;i<3;i++)stamp('tree',x+i*13-13,y+r()*8,.105+r()*.07,i===1?2:3,x+i)
 }
 for(let i=0;i<44;i++){
  const x=r()*710,y=r()*334
  for(let j=0;j<3;j++)oval(x+r()*9,y+r()*9,1.75,1.45,j===0?'#e3ac67':'#fff9de')
 }
 for(const [i,[x,y]] of pins.entries())at(x,y,()=>{
  if(i===8)return landing(c)
  oval(0,1,60,9,'#9a925132')
  if(i===0||i===2||i===4){
   stamp('shop',0,0,.29,i===0?0:i===2?2:3)
   stamp('bush',-48,1,.24,'rose');stamp('flowers',46,3,.28,'cup')
  }else if(i===1){
   stamp('tree',-29,-3,.36,1);stamp('tree',19,0,.42,1,221)
   stamp('basket',-6,2,.41,1)
  }else if(i===3){
   stamp('pond',0,6,.24);stamp('flowers',-45,4,.29,'iris');stamp('bush',39,0,.28,'reed')
  }else if(i===5){
   stamp('tree',-38,-12,.38,3);stamp('tent',3,1,.39)
   stamp('fire',52,4,.48);path('M48 -3 Q44 -9 54 -23 Q55 -12 59 -9 Q60 -4 53 -3Z','#ed9a55','#965635',1)
  }else if(i===6){
   stamp('mill',-12,0,.28)
   at(-12,0,()=>millSails(c,.35,{}),.28)
   stamp('crop',34,2,.26,'carrot:6',9358)
  }else{
   stamp('fence',0,-25,.64,6)
   const herd=pastureAt(1,{daylight:1})
   at(-17,-4,()=>drawPastureAnimal(c,herd[0],1,{}),.54)
   at(35,1,()=>drawPastureAnimal(c,herd[1],1,{}),.46)
   stamp('flowers',-54,2,.26,1)
  }
 })
}
export function Atlas({m}){
 const ref=useRef(null),where=areaAt(m.hero()),ready=m.farm.beds.filter(b=>m.farm.ready(b)&&!m.life.harvestPending(b)).length
 useLayoutEffect(()=>{
  const c=ref.current.getContext('2d')
  c.setTransform(2,0,0,2,0,0);guide(c)
 },[])
 return <>
  <div className="atlas-map">
   <canvas width={mapWidth*2} height={mapHeight*2} ref={ref}/>
   {areas.map(([name,x,y],i)=><button key={name} data-shore={i===8||undefined} className={where===name?'here':''}
    style={{left:pins[i][0]*100/mapWidth+'%',top:pins[i][1]*100/mapHeight+'%'}} onClick={()=>m.visit(i===6?3975:x,y-28)} aria-label={'看看'+name}>
    <span>{where===name&&<MapPin size={14} weight="fill"/>}{name}</span></button>)}
  </div>
  <div className="atlas-footer">
   <button className="row" onClick={()=>{m.panelTo('');m.recenter()}}><Crosshair weight="bold" size={17}/>跟随{m.hero().name}</button>
   <button className="row pick-link" onClick={()=>m.showFarm()}><Plant size={20} weight="duotone"/>菜园手册{ready?' · '+ready+' 畦可采收':''}<CaretRight size={15}/></button>
  </div>
 </>
}
function PlotArt({b,f}){
 const ref=useRef(null),version=f.sprite(b.id)
 useLayoutEffect(()=>{
  const c=ref.current.getContext('2d'),{im,w,h,b:bottom}=sprite({type:'crop',seed:b.seed,v:version})
  c.setTransform(2,0,0,2,286,365);c.clearRect(-143,-183,286,195)
  c.drawImage(im,-w/2,-h,w,h+bottom)
 },[version,b])
 return <canvas ref={ref} width="572" height="390" aria-hidden="true"/>
}
export function Fields({m}){
 const f=m.farm
 const [id,select]=useState(()=>m.plotId||f.beds.find(b=>f.ready(b)&&!m.life.harvestPending(b))?.id||f.beds.find(f.ready)?.id||f.beds[0].id)
 const b=f.find(id),ripe=f.ready(b),age=f.age(b),wet=f.moist(b)
 const job=m.life.harvestStatus(b),who=job?.worker.id==='farmer'?'阿葵':job?.worker.name
 const pending=job&&({
  night:['等天亮',who+'天亮后就来，菜先留在地里。'],
  waiting:['已托付',job.position>1?'前面还有 '+(job.position-1)+' 畦没收完。':who+'忙完手里的活儿就来。'],
  walking:['等待采收',who+'正往这边赶，摘完就补种。'],
  picking:['采收中',who+'正在摘菜，摘完就送去菜摊。']
 })[job.phase]
 const receipt=m.fieldReceipt?.id===id?m.fieldReceipt.text:null
 return <>
  <div className="seed-tabs">{f.beds.map(p=><button key={p.id} aria-pressed={p===b}
   onClick={()=>select(p.id)}>{p.name}{f.ready(p)&&<i aria-label={m.life.harvestPending(p)?'已托付':'可采收'}/>}</button>)}</div>
  <div className="seed-body">
   <PlotArt b={b} f={f}/>
   <div className="seed-info">
    <span className="small">第 {age+1} 天　·　{ripe?'预计收获 '+f.yieldFor(b)+' 份':wet?'土壤湿润':'可以浇水'}</span>
    <h3>{b.name} · {pending?.[0]||phases[f.stage(b)]}</h3>
    <div className="growth">{phases.map((_,i)=><i key={i} className={i<=f.stage(b)?'grown':''}/>)}</div>
    <p>{pending?pending[1]:ripe?'现在就能收了，阿葵最迟'+(age===6?'后天':'明天')+'来。':'再过 '+(6-age)+' 天成熟。'+(wet?'今天已经喝饱水啦。':b.drinks<3?'浇水能多收一些。':'已经长得很好了。')}</p>
    <button disabled={!!job||!ripe&&wet} className="row pick-link" onClick={()=>m.tend(id)}>
      {ripe?<HandHeart size={20}/>:<Drop size={19} weight="duotone"/>}{job?'已托付给'+who:ripe?'请阿葵采收':wet?'已浇水':'浇水'}</button>
   </div>
  </div>
  <div className="field-note" aria-live="polite">
   <p>{receipt||'每天过了零点，蔬菜就长大一点。下雨会自动浇水。'}</p>
   <p>{f.stock()?'清晨菜摊还有 '+f.stock()+' 份菜园面包，等小动物来尝鲜。':'收成会送到清晨菜摊，做成菜园面包。'}</p>
  </div>
  <div className="atlas-footer">
   <button className="row" onClick={()=>m.panelTo('map')}><MapTrifold size={18}/>地图</button>
   <button className="row" onClick={()=>m.visit(b.x,b.y-50)}><MapPin size={17}/>看看这畦</button>
   {job?<button className="row" onClick={()=>m.follow(job.worker.id)}><Crosshair size={17}/>跟随{who}<CaretRight size={15}/></button>:
    m.hero().species!=='human'&&<button className="row" onClick={()=>m.takeAlong(b.id)}>带{m.hero().name}去田边<CaretRight size={15}/></button>}
  </div>
 </>
}
