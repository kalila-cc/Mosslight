import React,{useLayoutEffect,useRef,useState} from 'react'
import {CaretRight,Check,Compass,Crosshair,FastForward,MapPin,MapTrifold,Train,Users,X} from '@phosphor-icons/react'
import {motion} from 'framer-motion'
import {districts,details,frames} from '../media/world-map/layout.js'
import {districtAt,paintMap} from './mapPainting.js'
import {route} from '../regions/timetable.js'

function Paper({m,view}){
 const ref=useRef(null)
 useLayoutEffect(()=>m.whileVisible(()=>paintMap(ref.current,m,view)),[m,view,m.season])
 return <canvas ref={ref} className="map-ink" aria-hidden="true"/>
}
function Emblem({id}){
 const outline={stroke:'#694c37',strokeWidth:1.9,strokeLinejoin:'round',strokeLinecap:'round'}
 return <svg width="34" height="30" viewBox="0 0 40 34" fill="none" aria-hidden="true" {...outline}>
  {id==='isle'?<>
   <path d="M15 29C3 23 0 12 6 11Q6 6 11 7Q14 2 19 5Q24 1 27 6Q33 4 34 12Q40 14 34 21L24 29Q20 31 15 29Z" fill="#efba92"/>
   <path d="M10 12Q12 18 16 25M16 9L18 25M24 9L21 25M30 12L24 25M15 28Q20 25 25 28" stroke="#a06646"/>
  </>:id==='valley'?<>
   <path d="M2 30Q5 24 13 7Q15 3 18 7L25 20L29 12Q31 9 33 14L38 27Z" fill="#93b0a0"/>
   <path d="M8 17L14 6Q16 3 18 7L23 16L18 14L16 18L13 14Z" fill="#fff7dd"/>
   <path d="M14 29L27 16L32 21" stroke="#628079"/>
  </>:<>
   <path d="M7 15V29L31 28L32 13Z" fill="#fce5b8"/>
   <path d="M2 16Q8 12 18 4L37 16L34 19L18 10L5 20Z" fill="#d28c66"/>
   <path d="M15 29V21Q16 16 22 20L23 28Z" fill="#8db2a3"/>
   <path d="M27 9V4H31L31 12" fill="#dda278"/>
  </>}
 </svg>
}

export function District({m}){
 const id=m.region.id,where=m.region.areaAt(m.hero())
 const [x,y,w,h]=frames[id]
 const rail=id==='town'
 return <>
  <div className={'atlas-map atlas-'+id} style={{aspectRatio:w+'/'+h}}>
   <Paper m={m} view={id}/>
   {details[id].map(({label,x:u,y:v,target})=><button key={label}
    className={where===label?'here':''} style={{left:100*(u-x)/w+'%',top:100*(v-y)/h+'%'}}
    onClick={()=>m.visit(...target)} aria-label={'看看'+label}>
    <span>{where===label&&<MapPin size={14} weight="fill"/>}{label}</span></button>)}
  </div>
  <div className="atlas-footer">
   <button className="row" onClick={()=>{m.panelTo('');m.recenter()}}><Crosshair weight="bold" size={17}/>跟随{m.hero().name}</button>
   {rail&&<button className="row" onClick={()=>m.visit(2250,-168)}><Train size={19} weight="duotone"/>林间火车站</button>}
   {rail&&<FarmLink m={m}/>}
   <button className="row travel-link" onClick={()=>m.openMap()}><Compass size={20} weight="duotone"/>世界地图<CaretRight size={14}/></button>
  </div>
 </>
}
function FarmLink({m}){
 const ready=m.farm.beds.filter(b=>m.farm.ready(b)&&!m.life.harvestPending(b))
 const label=ready.length===1?ready[0].name:ready.length+' 种菜'
 return <button className="row pick-link" onClick={()=>m.showFarm()}>菜园手册{ready.length?' · '+label+'熟了':''}<CaretRight size={15}/></button>
}

const weather={clear:'晴',cloud:'多云',rain:'雨',storm:'雷雨',fog:'起雾',snow:'雪',wind:'有风'}
function scene(site){
 const {sky:s,id}=site,kind=weather[s.kind]||'晴'
 const part=s.hour<5?'夜深':s.hour<8?'清早':s.hour<11?'上午':s.hour<14?'午间':s.hour<17?'午后':s.hour<19?'傍晚':'夜里'
 if(id==='isle'){
  const tide=s.tide.low?'低潮':s.tide.high?'满潮':s.tide.rising?'涨潮':'退潮'
  return kind+' · '+tide+(s.seaGlow?' · 夜光海':s.beacon?' · 灯塔已亮':'')
 }
 if(id==='valley')return kind+' · '+(s.rainbow?'瀑布边有彩虹':s.aurora?'山顶有极光':s.kind!=='fog'&&s.mist>.29&&s.hour>=5&&s.hour<9?'晨雾未散':s.afterRain?'雨后初霁':part)
 return kind+' · '+part
}
const verb=mode=>mode==='rail'?'乘火车':'坐船'
const caption={isle:'沿着潮线找贝壳，去灯塔下听风。',town:'沿着花园小路走走，顺路去车站。',valley:'听溪水穿过竹林，去山里泡温泉。'}
export function WorldAtlas({m,Face}){
 const id=m.region.id,sites=m.world.sites,a=m.hero(),trip=m.world.trip()
 const [selected,select]=useState(m.destination||id)
 const [hover,setHover]=useState('')
 const lastClick=useRef(null)
 const [guest,invite]=useState('')
 const [picker,toggle]=useState(false)
 const site=sites[selected],here=selected===id
 const line=!here&&route(id,selected),transfer=line&&line.next!==selected
 const bad=here?'':m.world.restrictions(a.id,selected)
 const companion=guest&&m.world.where(guest)===id&&m.byId(guest)
 const why=bad||companion&&m.world.restrictions(guest,selected,a.id)
 const live=line&&m.world.service(line.mode,Date.now(),id)
 function regionAt(e){
  return e.target.closest('[data-region]')?.dataset.region||
   (e.target.matches('.map-ink')?districtAt(e.target,e.clientX,e.clientY):'')
 }
 function choose(e){
  const to=regionAt(e),prev=lastClick.current
  lastClick.current=null
  if(!to)return
  // Window clicks carry the OS click count. The desktop bridge forwards
  // individual clicks only. Keyboard activation has detail zero in both.
  if(e.detail){
   const {clientX:x,clientY:y,timeStamp:t}=e
   if(prev?.to===to&&(m.desktop?t-prev.t<=500&&Math.hypot(x-prev.x,y-prev.y)<=6:e.detail===2)){
    if(to===id)m.panelTo('')
    else m.observe(to)
    return
   }
   lastClick.current={to,x,y,t}
  }
  select(to);invite('');toggle(false)
 }
 const action=line&&verb(line.mode)+'前往'
 return <motion.div className="layer world-layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.2}} onMouseDown={e=>{if(e.target===e.currentTarget)m.panelTo('')}}>
  <section role="dialog" aria-label="世界地图" className="world-page">
   <div className="world-print" onClick={choose} data-hover={hover}
    onPointerMove={e=>setHover(regionAt(e))} onPointerLeave={()=>setHover('')}>
    <Paper m={m} view="world"/>
    <div className="world-sign"><Compass weight="duotone"/>世界地图</div>
    <button aria-label="关闭" className="world-close" onClick={()=>m.panelTo('')}><X size={21} weight="bold"/></button>
    {districts.map(d=><button key={d.id} data-region={d.id}
     className={'landmark land-'+d.id+(hover===d.id?' hovered':'')} aria-label={'选择'+d.name} aria-pressed={selected===d.id}
     style={{'--left':(d.pin[0]/16)+'%','--top':(d.pin[1]/9)+'%'}}>
     <span className="region-tag"><Emblem id={d.id}/>{d.name}{id===d.id&&<MapPin weight="fill" className="you-are-here"/>}</span>
    </button>)}
   </div>
   <div className="ticket">
    <div className="ticket-head">
     <strong>{site.name}</strong><span>{scene(site)}</span>
    </div>
    {here?<><p>{caption[id]}</p>
     <div className="ticket-actions">
      <small>单击选地点，双击去看看</small>
      <button className="row pick-link" onClick={()=>m.panelTo('map')}><MapTrifold size={18}/>本地地图</button>
     </div></>:<>
     <p className="route-line">{line.origin.name}<span> → </span>{transfer?<>小镇换乘<span> → </span>{site.name}</>:line.destination.name}
      {!transfer&&!bad&&<small>{live.here?(line.mode==='sea'?'已靠岸':'已到站'):live.embarking?'正在上客':line.mode==='sea'?Math.ceil(live.eta)+' 秒靠岸':line.title}</small>}</p>
     {!trip&&!bad&&<button className="pair row" onClick={()=>toggle(true)}><Users size={17} weight="duotone"/>
      {companion?'和'+companion.name+'同行':'邀请一位伙伴同行'}<CaretRight size={14}/></button>}
     {why&&<p className="ticket-alert" role="status">{why}</p>}
     {m.notice&&!why&&<p className="ticket-alert">{m.notice}</p>}
     <div className="ticket-actions">
      <button className="row look-around" onClick={()=>m.observe(selected)} title="只切换镜头，当前主角会继续活动">先去看看</button>
      <button className="row pick-link" disabled={!!why} onClick={()=>m.journey(selected,companion?.id)}>
       {action}<CaretRight size={14}/></button>
     </div>
    </>}
   </div>
   {picker&&<div className="companions" onMouseDown={e=>{if(e.target===e.currentTarget)toggle(false)}}>
    <section className="sheet" role="dialog" aria-label="邀请同行">
     <header><h2>和谁一起出发？</h2><button onClick={()=>toggle(false)} aria-label="收起同行名单"><X size={19}/></button></header>
     <div className="scroll">
      <div className="passenger-list">
       <button className="row" onClick={()=>{invite('');toggle(false)}}><Face a={a} season={m.season} size={43}/><b>独自出发</b>{!companion&&<Check weight="bold"/>}</button>
       {m.life.actors.filter(o=>o!==a).map(o=>{
        const reason=m.world.restrictions(o.id,selected,a.id)
        return <button className="row" key={o.id} aria-label={'和'+o.name+'同行'} title={reason||o.action} disabled={!!reason}
         onClick={()=>{invite(o.id);toggle(false)}}><Face a={o} season={m.season} size={43}/><span><b>{o.name}</b>{reason&&<small>{reason}</small>}</span>{guest===o.id&&<Check weight="bold"/>}</button>
       })}
      </div>
     </div>
    </section>
   </div>}
  </section>
 </motion.div>
}

export function Travel({m}){
 const trip=m.world.trip()
 if(!trip)return null
 const {aboard,wait,mode,progress,title,origin,next,to,ids}=trip
 const controls=!m.hide&&(!m.desktop||m.deck)&&!m.panel
 const names=ids.map(k=>m.byId(k).name).join('和')
 const storm=mode==='sea'&&m.region.sky.kind==='storm'
 const seconds=Math.max(0,trip.seconds)
 const end=m.world.sites[next].name
 const coming=ids.find(id=>m.byId(id).journey==='walk')
 const walking=coming&&m.hero().journey==='wait'?'等'+m.byId(coming).name+'一起出发':'正往'+origin.name+'走'
 const waiting=mode==='rail'?title+' · 还有 '+seconds+' 秒出发':
  storm?'等雷雨过去再出发':trip.embarking?'等下一班船':seconds>0?title+' · 还有 '+seconds+' 秒靠岸':'船靠岸了，准备上船'
 const detail=trip.waitingToLand?'船靠岸了，等栈桥空一点':aboard?trip.boarding?'正在登上'+title:(to===next?'前往'+end:'在'+end+'换乘')+' · '+seconds+(mode==='sea'?' 秒靠岸':' 秒'):
  wait?waiting:walking
 return <>
  {aboard&&mode==='rail'&&<div className="journey-view"><Paper m={m} view="ride"/></div>}
  {controls&&<section className={'journey'+(aboard?' riding':'')} aria-label="当前行程">
   <strong>{aboard&&mode==='rail'?title:names}{trip.homeward&&' · 回家路上'}</strong>
   <span>{detail}</span>
   {(!storm||aboard)&&!trip.waitingToLand&&<button className="row" onClick={m.skipRide}><FastForward weight="fill" size={16}/>{aboard?'直接抵达':'略过赶路'}</button>}
   {!aboard&&!trip.homeward&&<button className="journey-cancel" onClick={m.cancelRide} aria-label="取消行程" title="取消行程"><X size={18} weight="bold"/></button>}
   {aboard&&<div className="ride-line"><i style={{width:progress*100+'%'}}/></div>}
  </section>}
 </>
}
