// Pointer capture can keep sending coordinates over the taskbar or
// another monitor. End the drag before applying an out-of-window sample.
export function inViewport(x,y){
 return x>=0&&y>=0&&x<innerWidth&&y<innerHeight
}

// Window and desktop share a gesture. Once movement passes the threshold,
// returning to the press point still ends a drag rather than tapping there.
export function bindPan(el,m,scene,interact,notify) {
 let press=null
 function begin(id,x,y){
  press={id,x,y,startX:x,startY:y}
 }
 function move(x,y,confirmed=false){
  if(!press)return
  const dx=x-press.x,dy=y-press.y,first=!m.dragging
  if(first&&!confirmed&&dx*dx+dy*dy<=36)return
  m.dragging=true
  scene.pan(dx,dy)
  press.x=x;press.y=y
  if(first){m.notice='';notify()}
 }
 function finish(){
  const old=press
  press=null
  if(old&&old.id!=='desktop'&&el.hasPointerCapture(old.id))el.releasePointerCapture(old.id)
  if(m.dragging){
   m.dragging=false
   notify()
  }
 }
 el.addEventListener('pointerdown',e=>{
  if(m.desktop||m.panel||e.button!==0||!e.isPrimary||press)return
  el.setPointerCapture(e.pointerId)
  begin(e.pointerId,e.clientX,e.clientY)
 })
 el.addEventListener('pointermove',e=>{
  if(press?.id===e.pointerId){
   if(!(e.buttons&1)||!inViewport(e.clientX,e.clientY))finish()
   else move(e.clientX,e.clientY)
  }
  scene.pointer(e.clientX,e.clientY)
 })
 el.addEventListener('pointerup',e=>{
  if(e.button!==0||press?.id!==e.pointerId)return
  if(!inViewport(e.clientX,e.clientY))return finish()
  move(e.clientX,e.clientY)
  const tap=!m.dragging
  finish()
  if(tap&&!m.panel&&!m.desktop)interact(e.clientX,e.clientY)
  scene.pointer(e.clientX,e.clientY)
 })
 for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,e=>{
  if(press?.id===e.pointerId)finish()
 })
 el.addEventListener('pointerleave',()=>scene.pointer(null))
 window.addEventListener('blur',finish)
 window.addEventListener('resize',finish)
 // Reject stale native messages after closing the paw menu. A drag that
 // started over a button must not turn into a pan when it crosses the canvas.
 function desktop(d){
  if(d.cancel||m.panel||!m.desktop||!m.deck){finish();return}
  const {startX,startY,x,y}=d
  if(![startX,startY,x,y].every(Number.isFinite))return
  if(!inViewport(x,y))return finish()
  if(!press||press.startX!==startX||press.startY!==startY){
   finish()
   if(document.elementFromPoint(startX,startY)!==el)return
   begin('desktop',startX,startY)
  }
  move(x,y,true)
  if(d.end)finish()
 }
 return {finish,desktop}
}
