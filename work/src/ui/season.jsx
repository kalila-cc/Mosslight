'use client'
import React,{useLayoutEffect,useRef,useState} from 'react'
import {motion,useReducedMotion} from 'framer-motion'
import {CaretLeft,CaretRight,Check,Compass,Flower,Leaf,MapPin,Snowflake,Sun,X} from '@phosphor-icons/react'
import {seasonNames} from '../simulation/seasons.js'
import {seasonScene} from './seasonScene.js'

const cycle=Object.keys(seasonNames)
const icons=[Flower,Sun,Leaf,Snowflake]
const colors=['#b55665','#40795f','#af592c','#457393']
const petals=['#ffceca','#c4e1a4','#ffcd82','#cde8f7']
const captions=['樱花初绽','向日葵盛开','苹果熟了','屋顶落雪']
function Wheel({index,rotation,reduce}){
 const canvas=useRef()
 useLayoutEffect(()=>seasonScene(canvas.current.getContext('2d'),cycle[index]),[index])
 return <>
  <svg viewBox="0 0 440 440" aria-hidden="true">
   <defs>
    <linearGradient id="season-rim" x2="0" y2="1">
     <stop stopColor="#ffebad"/><stop offset="1" stopColor="#bf8652"/>
    </linearGradient>
   </defs>
   <circle cx="220" cy="222" r="211" fill="url(#season-rim)" stroke="#604433" strokeWidth="2.6"/>
   <circle cx="220" cy="220" r="205" fill="#fffae7" stroke="#946544" strokeWidth="2"/>
   {cycle.map((key,i)=><g key={key} transform={'rotate('+i*90+' 220 220)'}>
    <path d="M80 80 A198 198 0 0 1 360 80 L328 112 A153 153 0 0 0 112 112Z" fill={petals[i]} opacity={i===index?1:.39}/>
    {[0,1,2,3,4,5,6,7,8].map(n=><g key={n} transform={'rotate('+(n*5+25)+' 220 220)'}>
     {n===4?<path d="M220 31 Q221 43 229 45 Q221 47 220 58 Q219 47 211 45 Q219 43 220 31Z" fill="#fffbe8" stroke="#af7950" strokeWidth="1.6"/>:
      <circle cx="220" cy="45" r={n%2?1.45:2.4} fill="#b48b60"/>}
    </g>)}
   </g>)}
   <circle cx="220" cy="220" r="198" fill="none" stroke="#c29a65" strokeWidth="1.4"/>
   <circle cx="220" cy="220" r="153" fill="#f8e0aa" stroke="#996f44" strokeWidth="2"/>
   <circle cx="220" cy="220" r="149" fill="none" stroke="#684836" strokeWidth="2.4"/>
   {cycle.map((key,i)=>{
    const Icon=icons[i],x=[220,395,220,45][i],y=[45,220,395,220][i],vertical=i%2
    return <g key={key} transform={'translate('+x+' '+y+')'} color={colors[i]} data-season={key}>
     <Icon weight="duotone" size={28} x={vertical?-14:-29} y={vertical?-29:-14}/>
     <text x={vertical?0:16} y={vertical?13:0} fontWeight="750" textAnchor="middle" dominantBaseline="central" fontSize="22" fill="#573e2e">{seasonNames[key][0]}</text>
    </g>
   })}
  </svg>
  <canvas className="season-view" key={index} width="750" height="750" ref={canvas} aria-hidden="true"/>
  <motion.div className="dial-spin" initial={false} animate={{rotate:rotation}} transition={reduce?{duration:0}:{type:'spring',stiffness:400,damping:32}}>
   <svg viewBox="0 0 440 440" aria-hidden="true">
    <path d="M83 83 A194 194 0 0 1 357 83" fill="none" stroke={colors[index]} strokeWidth="4" strokeLinecap="round"/>
    <path d="M209 18 L220 32 L231 18Z" fill="#eda853" stroke="#674735" strokeWidth="2"/>
    <circle cx="220" cy="14" r="11" fill="#ffda80" stroke="#674735" strokeWidth="2"/>
    <circle cx="220" cy="14" r="6" fill={colors[index]}/>
   </svg>
  </motion.div>
 </>
}

export function SeasonPanel({m}){
 const slider=useRef(),drag=useRef(null),wheelTotal=useRef(0),reduce=useReducedMotion()
 const [rotation,setRotation]=useState(()=>cycle.indexOf(m.season)*90)
 const angle=useRef(rotation),index=((Math.round(rotation/90)%4)+4)%4
 const pending=useRef(m.settings.season),closed=useRef(false)
 const [mode,setMode]=useState(pending.current)
 function choose(value,follow=false){
  if(closed.current||m.panel!=='season')return
  const target=value==='auto'?m.autoSeason:value
  const position=cycle.indexOf(target)*90
  const a=typeof follow==='number'?follow:position
  angle.current=a+360*Math.round((angle.current-a)/360)
  setRotation(angle.current)
  pending.current=value
  setMode(value)
  m.previewSeason(value)
 }
 function step(n){
  choose(cycle[(Math.round(angle.current/90)%4+4+n)%4])
 }
 useLayoutEffect(()=>{
  if(pending.current==='auto'&&!drag.current)choose('auto')
 },[m.autoSeason])
 function commit(value=cycle[index]){
  if(closed.current)return
  closed.current=true
  m.setSeason(value)
 }
 function cancel(){
  if(closed.current)return
  closed.current=true
  m.previewSeason(null)
  m.panelTo('')
 }
 function polar(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return null
  const r=slider.current.getBoundingClientRect()
  const dx=x-r.left-r.width/2,dy=y-r.top-r.height/2
  return {radius:Math.hypot(dx,dy)/r.width,degrees:Math.atan2(dx,-dy)*180/Math.PI}
 }
 function point(x,y,snap){
  const p=polar(x,y)
  if(!p||p.radius<.09){if(snap)choose(pending.current);return}
  choose(cycle[(Math.round(p.degrees/90)+4)%4],snap?false:p.degrees)
 }
 function wheel(delta){
  if(!Number.isFinite(delta)||!delta)return
  if(delta*wheelTotal.current<0)wheelTotal.current=0
  wheelTotal.current+=delta
  if(Math.abs(wheelTotal.current)>=48){
   step(wheelTotal.current<0?1:-1)
   wheelTotal.current=0
  }
 }
 function down(e){
  if(!e.isPrimary||e.button!==0||polar(e.clientX,e.clientY)?.radius>.5)return
  drag.current={id:e.pointerId,before:pending.current}
  slider.current.setPointerCapture(e.pointerId)
  point(e.clientX,e.clientY,false)
 }
 function finish(e,abort=false){
  if(!drag.current||drag.current.id!==e.pointerId)return
  const {before}=drag.current
  drag.current=null
  if(abort)choose(before)
  else point(e.clientX,e.clientY,true)
 }
 function keys(e){
  const delta={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key]
  if(delta)step(delta)
  else if(e.key==='Home')choose('spring')
  else if(e.key==='End')choose('winter')
  else if(e.key==='Escape')cancel()
  else if((e.key==='Enter'||e.key===' ')&&e.target===slider.current){if(!e.repeat)commit()}
  else return
  e.preventDefault();e.stopPropagation()
 }
 useLayoutEffect(()=>{
  if(!m.desktop)slider.current.focus({preventScroll:true})
  function input(d){
   if(d.cancel||d.type==='cancel'){
    if(drag.current)choose(drag.current.before)
    drag.current=null
    return
   }
   if(d.type==='wheel'||d.type==='click'){
    if(!(polar(d.x,d.y)?.radius<=.5))return
    if(d.type==='wheel')wheel(d.deltaY)
    else point(d.x,d.y,true)
    return
   }
   if(!(polar(d.startX,d.startY)?.radius<=.5))return
   if(!drag.current)drag.current={before:pending.current}
   point(d.x,d.y,!!d.end)
   if(d.end)drag.current=null
  }
  m.seasonInput=input
  return ()=>{
   if(m.seasonInput===input)delete m.seasonInput
   if(!closed.current)m.previewSeason(null)
  }
 },[m])
 return <motion.div className="layer season-layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduce?0:.16}}
  onMouseDown={e=>{if(e.target===e.currentTarget)cancel()}}>
  <section className="sheet-time sheet-season" role="dialog" aria-label="小镇四季" aria-modal="true" onKeyDown={keys}>
   <div ref={slider} className="time-dial season-dial" role="slider" tabIndex={0} aria-label="选择季节" aria-valuemin={0} aria-valuemax={3}
    aria-valuenow={index} aria-valuetext={seasonNames[cycle[index]]}
    onPointerDown={down} onPointerMove={e=>{if(drag.current?.id===e.pointerId)point(e.clientX,e.clientY,false)}}
    onPointerUp={e=>finish(e)} onPointerCancel={e=>finish(e,true)} onLostPointerCapture={e=>finish(e,true)}
    onWheel={e=>wheel(e.deltaY*(e.deltaMode?48:1))}>
    <Wheel index={index} rotation={rotation} reduce={reduce}/>
   </div>
   <div className="dial-paper">
    <div className="dial-head">
     <h2><Compass size={23} weight="duotone"/>小镇四季</h2>
     <button aria-label="关闭" onClick={cancel}><X weight="bold" size={20}/></button>
    </div>
    <div className="dial-now">
     <span>{m.seasonSource}</span>
     <button className="dial-sync" onClick={()=>commit('auto')} title={'当地是'+seasonNames[m.autoSeason]}><MapPin size={16} weight="bold"/>跟随定位</button>
    </div>
    <div className="dial-period">{captions[index]}</div>
    <div className="dial-choice">
     <button aria-label="上一季" onClick={()=>step(-1)}><CaretLeft weight="bold" size={21}/></button>
     <output aria-live="polite" style={{color:colors[index]}}>{seasonNames[cycle[index]]}</output>
     <button aria-label="下一季" onClick={()=>step(1)}><CaretRight weight="bold" size={21}/></button>
    </div>
    <div className="dial-help">{mode==='auto'?'跟随定位中':'确认后将固定季节'} · 拖动或滚动切换</div>
    <button className="dial-confirm" onClick={()=>commit()}><Check size={21} weight="bold"/>确认换季</button>
   </div>
  </section>
 </motion.div>
}
