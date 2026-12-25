import React,{useLayoutEffect,useRef,useState} from 'react'
import {motion} from 'framer-motion'
import {CrosshairSimple,Minus,Plus,Mountains,Waves,X} from '@phosphor-icons/react'
import {clamp} from '../render/pen.js'
import {scopePainter} from './telescopeScene.js'
import {inViewport} from './pan.js'
import {weatherName} from '../game.js'

// The eyepiece looks into a wider panorama. Its aim and magnification are
// kept here, away from the resident, camera and saved wallpaper settings.
const centre=()=>({x:0,y:0,z:1})
function limit(p){
 const radius=300/p.z
 p.x=clamp(p.x,radius-640,640-radius)
 p.y=clamp(p.y,radius-478,410-radius)
}

export function Telescope({m}){
 const lens=useRef(null),aim=useRef(centre()),press=useRef(null)
 const [zoom,setZoom]=useState(1)
 const idle=useRef(null)
 // The desktop bridge sends taps and drags but no hover events.
 function wake(){
  const box=lens.current?.parentElement
  if(!box)return
  box.removeAttribute('data-quiet')
  clearTimeout(idle.current)
  idle.current=setTimeout(()=>box.setAttribute('data-quiet',''),2400)
 }
 const sea=m.region.id==='isle',Emblem=sea?Waves:Mountains
 const now=new Date(m.displayTime()),clock=n=>String(n).padStart(2,'0')
 const sky=m.sky
 const close=()=>{if(m.panel==='scope')m.panelTo('')}
 function point(x,y){
  const r=lens.current.getBoundingClientRect(),scale=600/r.width
  return {x:(x-r.left)*scale-300,y:(y-r.top)*scale-300}
 }
 function inside(p){return p.x*p.x+p.y*p.y<=90000}
 function magnify(factor,at={x:0,y:0}){
  const v=aim.current,z=clamp(v.z*factor,1,3)
  if(z===v.z||press.current)return
  // Hold the point under the pointer steady while turning the wheel.
  v.x+=at.x*(1/v.z-1/z);v.y+=at.y*(1/v.z-1/z);v.z=z
  limit(v);setZoom(z)
 }
 function reset(){
  finish();Object.assign(aim.current,centre());setZoom(1)
 }
 function start(x,y,id){
  const p=point(x,y)
  if(!inside(p)||press.current)return false
  press.current={id,p,origin:{...aim.current}}
  return true
 }
 // A lost pointer ends the gesture at the last visible aim. Never feed
 // cancellation coordinates (often 0,0) into the camera.
 function finish(){
  const down=press.current
  press.current=null
  if(down&&down.id!=='desktop'&&lens.current?.hasPointerCapture(down.id))lens.current.releasePointerCapture(down.id)
 }
 function drag(x,y,end){
  const down=press.current
  if(!down)return
  if(!inViewport(x,y))return finish()
  const v=aim.current,p=point(x,y)
  v.x=down.origin.x+(down.p.x-p.x)/v.z
  v.y=down.origin.y+(down.p.y-p.y)/v.z
  limit(v)
  if(end)finish()
 }
 function interrupt(e){
  if(press.current?.id===e.pointerId)finish()
 }
 function wheel(x,y,dy){
  const at=point(x,y)
  if(inside(at)&&Number.isFinite(dy))magnify(Math.exp(-dy*.00165),at)
 }
 function keys(e){
  wake()
  if(e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Tab'){
   const stops=Array.from(e.currentTarget.querySelectorAll('button:enabled,canvas'))
   const first=stops[0],last=stops.at(-1)
   if(e.target===(e.shiftKey?first:last)){
    e.preventDefault();(e.shiftKey?last:first).focus()
   }
   return
  }
  const step=(e.shiftKey?68:27)/aim.current.z
  const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(direction){
   aim.current.x+=direction[0]*step;aim.current.y+=direction[1]*step
   limit(aim.current)
  }else if(e.key==='+'||e.key==='=')magnify(1.25)
  else if(e.key==='-')magnify(.8)
  else if(e.key==='Home'||e.key==='0')reset()
  else return
  e.preventDefault();e.stopPropagation()
 }
 useLayoutEffect(()=>{
  const el=lens.current
  if(!m.desktop)el.focus({preventScroll:true})
  wake()
  function bridge(d){
   if(d.cancel){
    if(d.revert&&press.current)Object.assign(aim.current,press.current.origin)
    return finish()
   }
   wake()
   if(d.type==='click')return
   if(d.type==='wheel'){wheel(d.x,d.y,d.deltaY);return}
   if(![d.startX,d.startY,d.x,d.y].every(Number.isFinite))return
   if(!press.current&&!start(d.startX,d.startY,'desktop'))return
   drag(d.x,d.y,d.end)
  }
  m.scopeInput=bridge
  window.addEventListener('blur',finish)
  window.addEventListener('resize',finish)
  const opened=performance.now()
  const release=m.whileVisible(()=>scopePainter(el,m,aim.current,opened))
  return ()=>{
   window.removeEventListener('blur',finish)
   window.removeEventListener('resize',finish)
   finish()
   clearTimeout(idle.current)
   release()
   if(m.scopeInput===bridge)delete m.scopeInput
  }
 },[m])
 return <motion.section className="layer scope-layer" role="dialog" aria-modal="true" aria-label={sea?'灯塔岬望远镜':'云杉山顶望远镜'}
  initial={false} exit={{opacity:0}} transition={{duration:.16}}
  onPointerMove={wake} onPointerDown={wake} onFocus={wake} onKeyDown={keys}
  onMouseDown={e=>{if(e.target===e.currentTarget&&e.button===0)close()}}>
  <div className="scope-lens">
   <canvas ref={lens} tabIndex={0} aria-label={sea?'海面与远岛':'雪峰与云海'} aria-describedby="scope-hint"
    onPointerDown={e=>{
     if(!e.isPrimary||e.button!==0||m.desktop)return
     if(start(e.clientX,e.clientY,e.pointerId))lens.current.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
     if(press.current?.id!==e.pointerId)return
     if(e.buttons&1)drag(e.clientX,e.clientY,false)
     else finish()
    }}
    onPointerUp={e=>{if(press.current?.id===e.pointerId)drag(e.clientX,e.clientY,true)}}
    onLostPointerCapture={interrupt} onPointerCancel={interrupt}
    onWheel={e=>{wake();wheel(e.clientX,e.clientY,e.deltaY*(e.deltaMode?48:1))}}/>
   <header className="scope-label">
    <Emblem size={22} weight="duotone"/>
    <h2>{sea?'灯塔岬':'云杉山顶'}</h2>
    <span>{clock(now.getHours())}:{clock(now.getMinutes())}　{weatherName[sky.kind]||'晴'}</span>
   </header>
   <footer className="scope-controls">
    <span id="scope-hint">拖动看四周，滚轮调远近</span>
    <div>
     <button title="拉远" aria-label="拉远望远镜" disabled={zoom<=1} onClick={()=>magnify(.8)}><Minus weight="bold" size={17}/></button>
     <output aria-label="放大倍数">{zoom.toFixed(1)}×</output>
     <button title="拉近" aria-label="拉近望远镜" disabled={zoom>=3} onClick={()=>magnify(1.25)}><Plus weight="bold" size={17}/></button>
     <button title="回到初始视野　Home" aria-label="重置望远镜" onClick={reset}><CrosshairSimple weight="bold" size={19}/></button>
     <button className="scope-close" aria-label="关闭望远镜" title="关闭望远镜　Esc" onClick={close}><X weight="bold" size={19}/></button>
    </div>
   </footer>
  </div>
 </motion.section>
}
