import {clamp,random,tau} from '../render/pen.js'
import {breeze,glassHooks,striker,sway} from '../scenery/breeze.js'
import {bellPose,strikeTime} from '../regions/bells.js'
import {serviceAt} from '../regions/timetable.js'
import {terminals,shore,wet} from '../regions/geography.js'

// At most one local chime comes through a gust. Listen at the actual
// hanging points and leave long spaces between the light, high notes.
function bells(region,sky,near,t){
 let chime=0,strike=null
 function listen(x,y,range,glass=false){
  const gain=near(x,y,range)
  if(!gain)return
  const air=breeze(t,sky,x,y)
  const swing=glass?striker(air):sway(air,2.87)
  if(Math.abs(swing)>.34)chime=Math.max(chime,gain*(glass?.66:1)*(.5+.5*air.speed))
 }
 for(const o of region.scenery||[]){
  const {type,v,x,y,k}=o
  if(type==='bell'){
   if(v===2)listen(x,y-98*k,612)
   else{
    const gain=near(x,y,553)
    if(gain){
     const {visitor}=bellPose(t,sky,o,region.life)
     if(visitor){
      const wait=strikeTime-region.life.activityAge(visitor)
      if(wait>=-.38&&wait<.73)strike={gain,delay:Math.max(0,wait)}
     }
    }
   }
  }else if(type==='seahouse'&&v==='shell'){
   for(const side of [-1,1])listen(x+145*side*k,y-110*k,628)
  }
  if(o.resident&&region.keepsakes?.chimes?.[o.resident])listen(x+51*k,y-112*k,380)
  if(sky.season==='summer'){
   const hooks=glassHooks(type,v)
   if(hooks)for(const [dx,dy] of hooks)listen(x+dx*k,y+dy*k,412,true)
  }
 }
 return {chime,strike}
}

// A sound belongs to the camera, not the last resident selected. Use
// ground distances so moving a slider never makes a source suddenly loud.
export function soundAt(m,now,t=performance.now()*.001){
 const {region,sky}=m
 const {x,y}=m.view||m.hero(),id=region.id
 const near=(x0,y0,span)=>clamp(1-Math.hypot(x-x0,y-y0)/span)**1.4
 const sea=id==='isle',hills=id==='valley'
 const rain=wet(sky),night=sky.daylight<.41
 const tide=sea?shore(y,sky.tide.level):[]
 const distance=sea?Math.min(x-tide[0],tide[1]-x,2880-y,y-214):id==='town'?5540-x:3000
 const waves=clamp(1-Math.max(0,distance)/1630)
 const falls=hills?near(3315,1430,1500):0
 const forest=hills?Math.max(near(2500,460,1610),near(1430,1040,921),near(4050,1441,1133)):0
 const stream=hills?Math.max(near(2746,1805,1310),near(667,975,660)*.67,near(4019,1842,667)*.47):0
 const trip=m.world.trip(m.id,now)
 const aboard=trip?.aboard
 let strength=0,whistle
 for(const [mode,port] of Object.entries(terminals[id])){
  const p=serviceAt(mode,now,id)
  const k=near(port.x,port.y,887)
  if(!aboard&&k>.1&&p.here&&p.left<3.3&&!(mode==='sea'&&sky.kind==='storm')){
   strength=k;whistle=mode
  }
 }
 const ride=aboard?trip.mode:null
 const wind=sky.kind==='storm'?1.38:rain?1.17:1
 const activity=night?.59:1
 const {chime,strike}=ride||rain?{chime:0}:bells(region,sky,near,t)
 return {
  wash:ride==='sea'?.87:ride?0:waves*wind,
  brook:ride?0:Math.max(falls,stream*.45)*(sky.season==='winter'?.48:1),
  pines:ride==='rail'?.51:ride?0:forest*wind*.61,
  chime:chime*activity,strike:strike&&{...strike,gain:strike.gain*activity},
  bird:!ride&&!night&&!rain&&sky.season!=='winter'?forest:0,
  whistle,strength
 }
}
// All synthesis goes through the music context and a common output fader.
// The quiet, unpitched layer sits well below the score. No streaming files,
// no second playback clock, and no timer left behind after muting.
export function landscape(context){
 const dest=context.createGain()
 dest.gain.value=0
 dest.connect(context.destination)
 const beds=new Map(),sounds=new Set()
 let lastCall=-50,lastSong=-9,lastBell=-10
 const roll=random(16827)
 function shift(param,value,time){
  param.cancelScheduledValues(context.currentTime)
  param.setTargetAtTime(value,context.currentTime,time)
 }
 function bed(key,value){
  let unit=beds.get(key)
  const now=context.currentTime
  if(!unit&&value<.02)return
  if(!unit){
   // A short stereo bed, shaped independently in both ears, then
   // modulated by several slow non-commensurate swells.
   const length=key==='wash'?141301:key==='brook'?116327:127103
   const buffer=context.createBuffer(2,length,24000)
   const sea=key==='wash',wind=key==='pines'
   const speed=sea?.37:wind?.11:.74
   for(let channel=0;channel<2;channel++){
    const samples=buffer.getChannelData(channel)
    let slow=0,fast=0
    const odds=random(92173+channel*739+length)
    for(let j=0;j<length;j++){
     const x=2*odds()-1
     slow+=((wind?.026:.047)*(x-slow))
     fast+=speed*(x-fast)
     samples[j]=(fast-slow)*Math.min(1,j/256,(length-j)/256)*(sea?.042:wind?.064:.025)
    }
   }
   const source=context.createBufferSource(),gain=context.createGain()
   gain.gain.value=0
   source.buffer=buffer;source.loop=true
   source.connect(gain);gain.connect(dest)
   source.start(now)
   unit={source,gain,touched:now}
   beds.set(key,unit)
  }
  if(value>=.02)unit.touched=now
  if(now-unit.touched>3.4){
   unit.source.stop()
   unit.gain.disconnect()
   beds.delete(key)
   return
  }
  const wave=key==='wash'?.45+.38*Math.sin(1.27*now)+.12*Math.sin(.31*now):
   key==='brook'?.72+.07*Math.sin(1.1*now):.67+.29*Math.cos(now*.48)
  shift(unit.gain.gain,Math.max(.07,wave)*value,.37)
 }
 function tone(hz,end,level,delay,attack,tail){
  const osc=context.createOscillator(),gain=context.createGain()
  const t=context.currentTime+delay
  osc.type='sine'
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(end,t+attack+tail*.43)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level,t+attack)
  gain.gain.exponentialRampToValueAtTime(.000005,t+attack+tail)
  osc.connect(gain);gain.connect(dest);sounds.add(osc)
  osc.onended=()=>{sounds.delete(osc);gain.disconnect()}
  osc.start(t);osc.stop(t+attack+tail+.02)
 }
 function update(level,scene){
  shift(dest.gain,level,.082)
  for(const key of ['wash','brook','pines'])bed(key,scene?.[key]||0)
  if(!scene||!level||context.state!=='running')return
  const t=context.currentTime
  if(scene.strike&&t-lastBell>2.4){
   const {gain,delay}=scene.strike
   lastBell=t+delay
   tone(698.46,696,.015*gain,delay,.008,1.91)
   tone(1402,1399,.0057*gain,delay,.01,.89)
   tone(2048,2043,.0033*gain,delay,.006,.58)
  }else if(scene.chime>.13&&t-lastBell>17+roll()*13){
   lastBell=t
   for(const [i,f] of [1174.66,1567.98,1318.51].entries()){
    const delay=i*(.17+roll()*.16)
    tone(f,f*.999,.014*scene.chime,delay,.014,1.67)
    tone(f*2.64,f*2.65,.0022*scene.chime,delay,.005,.64)
   }
  }
  if(scene.bird>.29&&t-lastSong>14+roll()*14){
   lastSong=t
   const base=1382+201*roll()
   for(const [h,f,d] of [[1,1.34,0],[1.42,1.13,.15],[1.36,1.12,.32]])
    tone(h*base,f*base,.009*scene.bird,d,.059,.18)
  }
  if(scene.whistle&&t-lastCall>8){
   lastCall=t
   const rail=scene.whistle==='rail',f=rail?392:196
   for(const [n,w] of [[1,.022],[1.495,.009],[2.007,.004]])tone(f*n*.956,f*n,w*scene.strength,0,.39,1.32)
  }
 }
 function close(){
  for(const b of beds.values())b.source.stop()
  for(const osc of sounds)osc.stop()
  dest.disconnect()
  beds.clear();sounds.clear()
 }
 return {update,close}
}
