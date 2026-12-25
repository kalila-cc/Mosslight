'use client'
import React,{memo,useLayoutEffect,useRef,useState} from 'react'
import {animate,motion,useMotionValue,useReducedMotion,useTransform} from 'framer-motion'
import {ArrowClockwise,CaretLeft,CaretRight,Check,ClockClockwise,MoonStars,Sun,SunHorizon,X} from '@phosphor-icons/react'
import {dialScene,solarHours,wrap} from './clockScene.js'

const pad=h=>String(h).padStart(2,'0')
const clock=h=>pad(Math.floor(wrap(h)))+':'+pad(Math.floor(wrap(h)*60+1e-7)%60)
const hourOf=d=>d.getHours()+d.getMinutes()/60+d.getSeconds()/3600
const angle=h=>h*15-180
const at=(hour,r)=>[220+r*Math.sin(angle(hour)*Math.PI/180),220-r*Math.cos(angle(hour)*Math.PI/180)]
function phase(h,sky){
 const [rise,set]=solarHours(sky)
 const since=wrap(h-rise),until=wrap(set-h)
 if(sky.isPolar)return sky.isPolar==='day'?'极昼':'极夜'
 if(since>23.25||since<.7)return '晨曦'
 if(until>23.25||until<.7)return '黄昏'
 if(sky.daylight<.5)return wrap(h-set)<3?'入夜':wrap(rise-h)<2?'拂晓':'深夜'
 if(since<2.5)return '清晨'
 if(until<2)return '傍晚'
 if(h>=11&&h<14)return '正午'
 return h<12?'上午':'午后'
}
const Face=memo(function Face({rise,set,polar}){
 const day=polar==='day'?24:polar==='night'?0:wrap(set-rise)
 return <svg viewBox="0 0 440 440" aria-hidden="true">
  <defs>
   <linearGradient id="brass" x1="0%" x2="22%" y1="0%" y2="100%">
    <stop stopColor="#ffe3a3"/><stop offset=".5" stopColor="#ebbc78"/><stop offset="1" stopColor="#bc8052"/>
   </linearGradient>
   <linearGradient id="vellum" x1="0%" y1="0%" x2="0%" y2="100%">
    <stop stopColor="#fff7d9"/><stop offset=".4" stopColor="#fffaec"/><stop offset="1" stopColor="#f4e4c7"/>
   </linearGradient>
  </defs>
  <circle cx="220" cy="222" r="210" fill="url(#brass)" stroke="#533c30" strokeWidth="2.4"/>
  <circle cx="220" cy="220" r="206" fill="url(#vellum)" stroke="#895939" strokeWidth="1.8"/>
  <circle cx="220" cy="220" r="201" stroke="#d7ac75" strokeWidth="1.1" fill="none"/>
  {Array.from({length:96},(_,i)=>{
   const big=i%12===0,hour=i%4===0
   return <line key={i} x1="220" x2="220" y1="28" y2={big?42:hour?39:32}
    transform={'rotate('+i*3.75+' 220 220)'} strokeLinecap="round" stroke={big?'#745138':hour?'#9b734d':'#c1a278'} strokeWidth={hour?2.6:1.4}/>
  })}
  {Array.from({length:24},(_,h)=>{
   const [x,y]=at(h,164)
   return <text key={h} x={x} y={y+.6} textAnchor="middle" dominantBaseline="central"
    fill={h%6===0?'#345f55':'#634837'} fontFamily="Bahnschrift,Segoe UI,sans-serif"
    fontSize={h%6===0?23:17} fontWeight={h%6===0?750:580}>{pad(h)}</text>
  })}
  <circle cx="220" cy="220" r="144" stroke="#856249" strokeWidth="1.6" fill="#445577"/>
  <circle cx="220" cy="220" r="137.5" stroke="#ffc667" strokeWidth="11.8" fill="none"
    pathLength="24" strokeDasharray={day+' 24'} transform={'rotate('+(angle(rise)-90)+' 220 220)'}/>
  {Array.from({length:48},(_,i)=>{
   const [x,y]=at(i/2,137.7)
   return <circle key={i} cx={x} cy={y} r={i%2?1:1.6} fill="#fff5cb"/>
  })}
  {!polar&&[rise,set].map((h,i)=>{
   const [x,y]=at(h,138)
   return <path key={i} d="M0 -8 Q1 -2 6 0 Q1 2 0 8 Q-1 2 -6 0 Q-1 -2 0 -8" fill="#fffadc" stroke="#895e3b" strokeWidth="1.3" transform={'translate('+x+' '+y+')'}/>
  })}
  <circle cx="220" cy="220" r="130.8" fill="#fff3c4" stroke="#6a513e" strokeWidth="1.8"/>
 </svg>
})

function Landscape({m,hand,live,running}){
 const canvas=useRef(null),hero=m.hero(),reduce=useReducedMotion()
 useLayoutEffect(()=>m.whileVisible(()=>{
  const c=canvas.current.getContext('2d')
  let last=0,previous=-1
  function draw(){
   const t=performance.now(),h=wrap(running?live.get():hand.get()/15+12)
   if(h===previous&&(reduce||t-last<100))return
   previous=h;last=t
   const sky=running&&m.timeSky||m.weather.get(new Date(m.displayTime()).setHours(0,0,Math.round(h*3600),0))
   dialScene(c,hero,h,sky,reduce?0:t/1000)
  }
  draw()
  const id=setInterval(draw,34)
  return ()=>clearInterval(id)
 }),[m,hero,hand,live,running,reduce])
 return <canvas className="dial-scene" width="650" height="650" ref={canvas} aria-hidden="true"/>
}

export function ClockPanel({m}){
 const slider=useRef(),press=useRef(null),remainder=useRef(0),trip=useRef(null)
 const now=hourOf(new Date(m.displayTime()))
 const [hour,select]=useState(()=>wrap(Math.ceil(now))),picked=useRef(hour)
 const [running,setRunning]=useState(false)
 const reduce=useReducedMotion(),hand=useMotionValue(angle(hour)),live=useMotionValue(now)
 const liveText=useTransform(live,clock),marker=useTransform(live,angle)
 const sweep=useMotionValue(wrap(hour-now))
 const arc=useTransform(sweep,v=>v+' 24')
 const [rise,set]=solarHours(m.sky)
 const sky=m.weather.get(new Date(m.displayTime()).setHours(hour,0,0,0))
 const Period=sky.dusk>.48?SunHorizon:sky.daylight<.5?MoonStars:Sun
 useLayoutEffect(()=>{
  if(!trip.current){live.set(now);sweep.set(wrap(hour-now))}
 },[now,hour])
 useLayoutEffect(()=>{
  if(!m.desktop)slider.current.focus({preventScroll:true})
  return ()=>{trip.current?.stop();hand.stop();m.timeSky=null}
 },[])
 function choose(value,follow=false){
  if(trip.current||m.panel!=='time')return
  const h=wrap(Math.round(value))
  if(picked.current!==h){picked.current=h;select(h)}
  // Unwrap across midnight to keep the knob on the short arc.
  const a=angle(follow?value:h),to=a+360*Math.round((hand.get()-a)/360)
  hand.stop()
  if(follow||reduce)hand.set(to)
  else animate(hand,to,{type:'spring',stiffness:460,damping:34})
 }
 function step(n){choose(picked.current+n)}
 function apply(){
  if(trip.current||m.panel!=='time')return
  const target=picked.current,from=hourOf(new Date(m.displayTime())),span=wrap(target-from)
  if(reduce||span<.04){m.setHour(target);return}
  setRunning(true)
  const start=new Date(m.displayTime())
  // Only lighting and the brass marker advance during the sweep. Residents,
  // plants, weather refreshes and saved timestamps stay on the real clock.
  trip.current=animate(0,1,{duration:.48+1.04*Math.sqrt(span/24),ease:[.38,.04,.25,1],onUpdate:u=>{
   if(m.panel!=='time')return
   const h=from+span*u
   live.set(h);sweep.set((1-u)*span)
   const when=start.setHours(0,0,Math.floor(wrap(h)*3600),0)
   const weather={...m.weather.get(when),hour:start.getHours()}
   m.timeSky=m.world?m.world.preview(weather,when,m.season):weather
  },onComplete:()=>{
   m.timeSky=null
   if(m.panel==='time')m.setHour(target)
  }})
 }
 function point(x,y,follow=false){
  if(!Number.isFinite(x)||!Number.isFinite(y))return false
  const r=slider.current.getBoundingClientRect()
  const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2
  if(Math.hypot(dx,dy)<r.width*.105)return false
  choose(12+Math.atan2(dx,-dy)*12/Math.PI,follow)
  return true
 }
 function inside(x,y){
  const r=slider.current.getBoundingClientRect()
  return Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)<=r.width*.5
 }
 function wheel(dy){
  if(!Number.isFinite(dy)||!dy||trip.current)return
  if(dy*remainder.current<0)remainder.current=0
  remainder.current+=dy
  if(Math.abs(remainder.current)>=48){
   step(remainder.current<0?1:-1)
   remainder.current=0
  }
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||trip.current||!inside(e.clientX,e.clientY))return
  press.current={id:e.pointerId,before:picked.current}
  slider.current.setPointerCapture(e.pointerId)
  point(e.clientX,e.clientY,true)
 }
 function finish(e,cancel=false){
  if(press.current?.id!==e.pointerId)return
  const before=press.current.before
  press.current=null
  if(cancel)choose(before)
  else if(!point(e.clientX,e.clientY))choose(picked.current)
 }
 function keys(e){
  const n={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:6,PageDown:-6}[e.key]
  if(n)step(n)
  else if(e.key==='Home')choose(0)
  else if(e.key==='End')choose(23)
  else if(e.key==='Enter'||e.key===' '){if(!e.repeat)apply()}
  else return
  e.preventDefault();e.stopPropagation()
 }
 // WebView2 sits under Explorer in wallpaper mode and receives screen-space
 // gestures from the native bridge instead of DOM pointer events.
 useLayoutEffect(()=>{
  const onDesktop=d=>{
   if(d.type==='wheel'){if(inside(d.x,d.y))wheel(d.deltaY);return}
   if(d.type==='click'){if(inside(d.x,d.y))point(d.x,d.y);return}
   if(d.cancel){if(press.current)choose(press.current.before);press.current=null;return}
   if(![d.startX,d.startY,d.x,d.y].every(Number.isFinite)||!inside(d.startX,d.startY))return
   if(!press.current)press.current={before:picked.current}
   if(!point(d.x,d.y,!d.end)&&d.end)choose(picked.current)
   if(d.end)press.current=null
  }
  m.clockInput=onDesktop
  return ()=>{if(m.clockInput===onDesktop)delete m.clockInput}
 })
 return <motion.div className="layer time-layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.18}}
  onMouseDown={e=>{if(e.target===e.currentTarget)m.panelTo('')}}>
  <motion.section className="sheet-time" role="dialog" aria-label="小镇时间" aria-modal="true"
   initial={reduce?false:{scale:.96,y:12}} animate={{scale:1,y:0}} transition={{type:'spring',stiffness:380,damping:31}}>
   <div ref={slider} className="time-dial" role="slider" tabIndex={0} aria-label="选择整点" aria-valuemin={0} aria-valuemax={23}
    aria-valuenow={hour} aria-valuetext={pad(hour)+':00 '+phase(hour,sky)} aria-disabled={running}
    onPointerDown={down} onPointerMove={e=>{if(press.current?.id===e.pointerId)point(e.clientX,e.clientY,true)}}
    onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)}
    onKeyDown={keys} onWheel={e=>wheel(e.deltaY*(e.deltaMode?48:1))}>
    <Face rise={rise} set={set} polar={sky.isPolar}/>
    <Landscape m={m} hand={hand} live={live} running={running}/>
    <motion.div className="dial-spin" style={{rotate:marker}}>
     <svg viewBox="0 0 440 440" aria-hidden="true">
      <motion.circle cx="220" cy="220" r="197" pathLength="24" transform="rotate(-90 220 220)" fill="none"
       stroke="#df8351" strokeWidth="4.5" strokeLinecap="round" strokeDasharray={arc}/>
      <path d="M212 13 Q220 8 228 13 L220 29Z" fill="#477f70" stroke="#543c31" strokeWidth="1.9"/>
     </svg>
    </motion.div>
    <motion.div className="dial-spin dial-knob" style={{rotate:hand}}>
     <svg viewBox="0 0 440 440" aria-hidden="true">
      <g transform="translate(220 19) scale(.9) translate(-220 -23)">
      <path d="M207 36 L220 48 233 36" stroke="#6a402d" strokeWidth="2" fill="#d68b4a"/>
      <circle cx="220" cy="23" r="19" fill="#ffe4a0" stroke="#664633" strokeWidth="2.5"/>
      <circle cx="220" cy="23" r="15" fill="#df7946" stroke="#ad5935" strokeWidth="1.5"/>
      <path d="M220 10 Q222 21 232 23 Q222 25 220 36 Q218 25 208 23 Q218 21 220 10" fill="#fff8d4"/>
      </g>
     </svg>
    </motion.div>
   </div>
   <div className="dial-paper">
    <div className="dial-head">
     <h2><ClockClockwise weight="bold" size={23}/>小镇时间</h2>
     <button aria-label="关闭" onClick={()=>m.panelTo('')}><X weight="bold" size={20}/></button>
    </div>
    <div className="dial-now">
     <span><i/>{m.manual?'手动':'现在'} <motion.b>{liveText}</motion.b></span>
     <button className="dial-sync" disabled={running} onClick={()=>m.setHour(null)}><ArrowClockwise size={16} weight="bold"/>同步系统</button>
    </div>
    <div className="dial-period"><Period size={22} weight="duotone"/>{phase(hour,sky)}</div>
    <div className="dial-choice">
     <button aria-label="前一小时" disabled={running} onClick={()=>step(-1)}><CaretLeft weight="bold" size={21}/></button>
     <output aria-live="polite">{pad(hour)}<span>:</span>00</output>
     <button aria-label="后一小时" disabled={running} onClick={()=>step(1)}><CaretRight weight="bold" size={21}/></button>
    </div>
    <div className="dial-help">拖动星标选时间，滚轮微调</div>
    <button className="dial-confirm" disabled={running} onClick={apply}>
     {running?<><ClockClockwise size={20} weight="bold"/>时间流转中</>:<><Check size={21} weight="bold"/>确认调时</>}
    </button>
   </div>
  </motion.section>
 </motion.div>
}
