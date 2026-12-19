import {lightShopWindow} from '../scenery/shops.js'
import {drift} from '../scenery/seasonalDetails.js'
import {bedroom,roomWidth} from './bedroom.js'
import {coastWidth} from '../simulation/coast.js'
import {castleFlag} from '../scenery/strandProps.js'
import {footwork,football} from '../actors/football.js'
import {surf,flyingGulls} from '../scenery/surf.js'
import {east as farmWidth,meadow} from '../simulation/east.js'
import {millSails} from '../scenery/farmProps.js'
import {pastureAt,drawPastureAnimal} from '../actors/pasture.js'
import {pen,random,clamp,canvas,tau,INK,hash} from './pen.js'
import {smoke,lights,scenery} from '../simulation/data.js'
import {gesture,passGift} from './social.js'
import {animal,heightOf} from '../actors/cast.js'
import {snack,ball,sprite,flower} from '../scenery/scenery.js'
import {createDepth} from './depth.js'
import {doorstep,jettyCenter} from '../simulation/footprints.js'
import {trackSteps} from '../actors/motion.js'
import {createSeasons} from './season.js'
import {ground,paper} from '../scenery/ground.js'
const east=farmWidth+coastWidth
const pick=random(2908)
const specks=Array.from({length:540},()=>[pick(),pick(),pick(),pick()])
// Trace one closed silhouette so there is no stroke across the tail's root.
// Keep both shoulders on the straight edge even when the text moves sideways.
export function speechOutline(width,offset){
 const flat=width/2-13
 const base=clamp(offset,6-flat,flat-6)
 const tip=clamp(offset,base-3,base+3)
 return `M${-flat} -17 H${flat} a13 13 0 0 1 13 13 V3 a13 13 0 0 1 -13 13
  H${base+6} L${tip} 23 L${base-6} 16 H${-flat}
  a13 13 0 0 1 -13 -13 V-4 a13 13 0 0 1 13 -13 Z`
}
function backing(w,h){
 const a=canvas(2*w,2*h),c=a.getContext('2d')
 return {a,c}
}
export function createWorld(el,model){
 const c=el.getContext('2d',{alpha:false}),{oval,at,box,star,glow,path,line,txt}=pen(c)
 // Select once per rain spell. The carrying hand keeps its anatomical side.
 const rooms=new Map()
 const indoors=a=>a.home&&a.state==='sleep'
 // Centre on the lit bedroom while the resident is inside. The walking
 // position remains at the doorstep so the next morning starts on the path.
 const focusX=a=>indoors(a)?a.home.x:a.x
 const focusY=a=>indoors(a)?a.home.base-60*a.home.k:a.y-(a.species==='human'?heightOf(a)*.48:38)
 const umbrellas=new WeakMap()
 const freeHand=p=>umbrellas.has(p)?-umbrellas.get(p):p.dir
 const stride=trackSteps(),seasonal=createSeasons(c),depth=createDepth()
 let lead=model.hero(),travel=null,hoverPlace=null
 function clockFace(ctx,x,y,k){
  const {at,line,oval}=pen(ctx)
  const now=new Date(model.displayTime?.()??Date.now()),min=now.getMinutes()+now.getSeconds()/60,hour=now.getHours()%12+min/60
  at(x,y,()=>{
   at(0,0,()=>line('M0 2 V-17',INK,1.86),1,min*tau/60)
   at(0,0,()=>line('M0 1 V-11',INK,2.38),1,hour*tau/12)
   oval(0,0,2.05,2.05,INK)
  },k)
 }
 function sceneryAt(o,t,weather){
  const {im,w,h,b}=sprite(o,weather.season),k=o.k
  c.drawImage(im,o.x-w*k/2,o.y-h*k,w*k,(h+b)*k)
  if(rooms.has(o.resident))at(o.x,o.y,()=>bedroom(c,o,rooms.get(o.resident),t,weather.season),k)
  if(o.type==='sandcastle')at(o.x,o.y,()=>castleFlag(c,t,weather),k)
  if(o.type==='shell'){
   const glint=Math.max(0,Math.cos(t*1.37+o.v*4))**12
   if(glint>.02)star(o.x-13,o.y-24,glint*8,'#fffef2')
  }
  if(o.type==='mill')at(o.x,o.y,()=>millSails(c,t,weather),k)
  if(o.type==='shop'&&o.v===2)clockFace(c,o.x,o.y-191*k,k)
 }
 function faceBlocked(a){
  return depth.covered(a.x,a.y-heightOf(a)*.61,a.y)
 }
 const paperPattern=c.createPattern(paper(),'repeat'),shade=backing(2,2)
 let camX=focusX(lead),camY=focusY(lead),width=0,height=0,scale=1,zoom=1,ratio=1,left=0,top=0,right=0,bottom=0,hover=null,mouse=null
 let w,H,D,vignette,glide=null
 let lastSeason,turn=null
 const center=1780+east/2
 function lensScale(lens){
  const u=clamp((.55-lens)/.15)
  const fit=Math.max(width/(5620+coastWidth),height/3450,Math.min(width/(5030+coastWidth),height/2250))
  return scale*lens+(fit-.4*scale)*u*u*(3-2*u)
 }
 function resize(){
  turn=null
  width=el.clientWidth;height=el.clientHeight
  ratio=Math.min(2,devicePixelRatio,Math.sqrt(3800000/(width*height)))||1
  w=el.width=Math.round(width*ratio);H=el.height=Math.round(height*ratio)
  c.lineJoin=c.lineCap='round';D=Math.min(1,1100/w)
  shade.a.width=Math.ceil(w*D);shade.a.height=Math.ceil(H*D)
  vignette=c.createRadialGradient(w*.5,H*.44,H*.17,w*.5,H*.44,Math.hypot(w,H)*.56)
  vignette.addColorStop(0,'rgba(97,61,32,0)');vignette.addColorStop(.74,'rgba(97,61,32,.025)');vignette.addColorStop(1,'rgba(67,46,38,.19)')
  scale=Math.max(width/1850,height/980,Math.min(width/1210,height/749))||1
  zoom=lensScale(model.settings.zoom)
 }
 resize()
 const point=(x,y)=>({x:x/zoom+left,y:y/zoom+top})
 const inView=(x,y,b)=>x>left-b&&x<right+b&&y>top-b&&y<bottom+b
 function hit(x,y){
  const p=point(x,y);let obj=null,best=Infinity
  for(let a of model.life.actors){
   if(indoors(a)){
    const {x,base,k}=a.home
    if(Math.abs(p.x-x)<58*k&&Math.abs(p.y-base+60*k)<43*k&&depth.objectAt(p.x,p.y)?.resident===a.id)return a
    continue
   }
   const h=heightOf(a);let d=Math.hypot((a.x-p.x)*1.13,(p.y-a.y+h*.42)*.9)
   if(d<best&&d<h*.38+13&&Math.abs(a.x-p.x)<46&&!depth.covered(p.x,p.y,a.y)){best=d;obj=a}}
  return obj
 }
 const flights=new WeakMap(),looks=new WeakMap()
 let cursorAt=-10000
 // Curiosity follows the last few seconds of mouse motion, then eases away.
 function gaze(a,dt,stamp){
  if(a.species==='human')return null
  let saved=looks.get(a)
  const awake=mouse&&stamp-cursorAt<3400&&!model.hide&&!model.desktop&&!model.panel&&!a.moving&&a.state==='idle'
  let aimX=0,aimY=0
  if(awake){
   const p=point(mouse.x,mouse.y)
   const dx=p.x-a.x,dy=p.y-a.y+heightOf(a)*.56
   const q=clamp((192-Math.hypot(dx,dy))/85)*clamp((3400-stamp+cursorAt)/1130)
   aimX=clamp(dx/70,-1,1)*q*a.dir;aimY=clamp(dy/80,-1,1)*q
  }
  if(!saved&&!aimX&&!aimY)return null
  if(!saved){saved={x:0,y:0};looks.set(a,saved)}
  const blend=1-Math.exp(-dt*6.2)
  saved.x+=(aimX-saved.x)*blend;saved.y+=(aimY-saved.y)*blend
  if(!awake&&Math.abs(saved.x)+Math.abs(saved.y)<.001)looks.delete(a)
  return saved
 }
 function toss(a){
  let q=a.target
  if(!q||!['snack','ball'].includes(q.kind))return
  const d=Math.hypot(q.x-a.x,q.y-a.y)
  flights.set(q,{fromX:a.x+Math.sign(q.x-a.x)*37,fromY:a.y-35,length:clamp(d/490,.32,.81),age:0,high:clamp(d*.4,38,120)})
 }
 const shapes={parasol:[110,179],sandcastle:[75,123],shell:[47,38],ferry:[124,179],crop:[131,111],mill:[108,200],stall:[98,146],watering:[49,69],bench:[80,58],mail:[40,98],stump:[43,40],flowers:[77,68],basket:[42,63],ball:[27,39],cart:[85,91],fire:[45,56],bowl:[40,26]}
 function placeAt(p){
  let closest=null,distance=Infinity
  for(const o of model.points||[]){
   const [w,h]=shapes[o.type]||[36,36],k=o.k||1
   const dx=(p.x-(o.baseX??o.x))/k,dy=(p.y-(o.baseY??o.y-19))/k
   if(o.type==='ferry'){
    const hull=dy>=-84&&Math.abs(dx)<124, cabin=dy>=-145&&Math.abs(dx+7)<85
    if(dy>2||dy<-185||!(hull||cabin||Math.abs(dx+22)<36))continue
   }else if(Math.abs(dx)>w+6||dy>9||dy<-h-6)continue
   let d=Math.hypot(dx/w,(dy+h/2)/h)
   if(d<distance&&!depth.covered(p.x,p.y,o.baseY??o.y)){closest=o;distance=d}
  }
  return closest
 }
 function pointer(x,y,fromInput=true){
  if(fromInput)cursorAt=x==null?-10000:performance.now()
  mouse=x==null?null:{x,y}
  hover=mouse&&!model.dragging?hit(x,y):null
  hoverPlace=mouse&&!model.dragging&&!hover&&!model.tool?placeAt(point(x,y)):null
  const cursor=model.dragging?'grabbing':model.tool?'crosshair':hover||hoverPlace?'pointer':'grab'
  if(el.style.cursor!==cursor)el.style.cursor=cursor
 }
 function environment(t,weather,visible){
  const dark=1-weather.daylight, twilight=weather.dusk, rainy=weather.kind==='rain'||weather.kind==='storm'
  const f=shade.c,dd=ratio*D*zoom
  f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,shade.a.width,shade.a.height)
  if(weather.kind!=='clear'){
   f.fillStyle=rainy?'#495f8845':weather.kind==='snow'?'#e8f8ff69':'#64829e1f'
   f.fillRect(0,0,shade.a.width,shade.a.height)
  }
  if(twilight>.01){f.fillStyle='rgba(255,141,60,'+twilight*.29+')';f.fillRect(0,0,shade.a.width,shade.a.height)}
  if(dark>.01){
   const bg=f.createLinearGradient(0,0,0,shade.a.height)
   bg.addColorStop(0,'rgba(39,52,103,'+(.71*dark)+')');bg.addColorStop(1,'rgba(19,50,86,'+(.68*dark)+')')
   f.fillStyle=bg;f.fillRect(0,0,shade.a.width,shade.a.height)
  }
  f.setTransform(dd,0,0,dd,-left*dd,-top*dd)
  const night=clamp(dark*1.4+.26*twilight)
  if(night>0){
   f.globalCompositeOperation='destination-out'
   function hole(x,y,r,n,ctx=f){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+n+')');g.addColorStop(.28,'rgba(0,0,0,'+n*.73+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
   for(const {home:{x,base,k}} of rooms.values())if(inView(x,base,230))hole(x,base-64*k,175*k,1)
   for(let [x,y,r,type] of lights)if(inView(x,y,r)){
    if(rainy&&type==='fire')continue
    hole(x,y,r*1.32,.95)
    if(type==='lamp')hole(x,y+125,142,.58)
   }
   for(const a of visible){
    const h=heightOf(a),y=a.y-h*.49,r=a===model.hero()?145:100
    // Let the small pool of light recede as the resident disappears.
    let spots=0
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
     if(!depth.covered(a.x+i*16,y+j*h*.23,a.y))spots++
    if(spots)depth.paint(f,a.y,a.x,y,r,r,ctx=>hole(a.x,y,r,(a===model.hero()?.98:.75)*spots/9,ctx))
   }
   f.globalCompositeOperation='source-over'
  }
  c.save();c.resetTransform();c.drawImage(shade.a,0,0,w,H);c.restore()
  // Lamplight, rain streaks and snowflakes stop at the window frame.
  c.save()
  if(rooms.size){
   c.beginPath();c.rect(left-2,top-2,right-left+4,bottom-top+4)
   for(const {home:{x,base,k,type}} of rooms.values()){
    const r=roomWidth(type)
    c.roundRect(x-r*k,base-(type==='shop'?111:109)*k,2*r*k,95*k,6*k)
   }
   c.clip('evenodd')
  }
  for(let [x,y,r,type,k,base] of lights){
   if(!inView(x,y,r+120))continue
   if(rainy&&type==='fire')continue
   if(type==='fire')depth.paint(c,y+28,x,y-19,36,33,ctx=>{
    const {at,path}=pen(ctx)
    for(let d of [-1,1,0])at(x+d*9,y+5,()=>{
     path('M-10 1 Q-17 -11 -1 -35 Q-3 -26 6 -20 Q20 -4 7 2 Q2 7 -10 1',d===0?'#ffe377':'#ed8640','#a45c37',1.9)
    },d===0?.83:.97,Math.sin(t*6+d*13)*.12,(d===0?1.14:.77)+.15*Math.sin(t*9+d*4))
   })
   if(!night)continue
   c.save();c.globalAlpha=night
   if(type==='window')depth.paint(c,y+81*k,x,y,62*k,62*k,ctx=>lightShopWindow(ctx,x,y,k))
   if(type==='lamp'){
    glow(x,y+119,136,'#ffbe524a')
    depth.paint(c,y+125*k,x,y,14,18,ctx=>{
     const {oval}=pen(ctx)
     oval(x,y,10,14,'#ffeb9a');oval(x,y,5,10,'#fff9d2')
    })
   }
   if(type==='bulb'&&!depth.covered(x,y,base))oval(x,y,3.7,4.7,'#fff4ac')
   glow(x,y,r*(1+.024*Math.sin(t*3+x)),type==='lamp'?'#ffbb4c92':type==='bulb'?'#ffcd5896':'#ffb54670')
   c.restore()
  }
  if(weather.kind==='fog'){
   c.fillStyle='#e1eced3f';c.fillRect(left,top,right-left,bottom-top)
   const span=right-left+320
   for(let i=0;i<Math.ceil(span/260);i++){let [a,b]=specks[i];oval(left+((a*span+t*10)%span)-160,top+b*(bottom-top),320,49,'#f5eddb26')}
  }
  c.save();c.resetTransform()
  if(weather.kind==='snow'||rainy){
   let snow=!rainy
   c.beginPath();c.strokeStyle='#e0efff95';c.lineWidth=1.43*ratio
   for(let i=0;i<(snow?235:weather.kind==='storm'?480:250);i++){
    const [a,b,d,e]=specks[i],v=1+e,x=((a+15-(t*(snow?.014:.13)*v)%1)%1)*w+(snow?Math.sin(t+d*50)*12:0),y=((b+t*(snow?.065:.76)*v)%1)*H
    if(snow)oval(x,y,ratio*v*1.25,ratio*v*1.25,'#fffbf5c7')
    else{c.moveTo(x,y);c.lineTo(x-3*ratio*v,y+10*ratio*v)}
   }
   if(rainy)c.stroke()
  }
  c.restore();c.restore()
  c.save();c.resetTransform()
  c.fillStyle=vignette;c.fillRect(0,0,w,H);c.fillStyle=paperPattern;c.fillRect(0,0,w,H);c.restore()
  const bugs={spring:380,summer:540,autumn:110,winter:0}[weather.season]
  if(!rainy&&weather.kind!=='snow')for(let i=0;i<Math.min(bugs,specks.length);i++){
   const [a,b,d,e]=specks[i],x=a*(4096+farmWidth)-100+Math.sin(t*.5+i)*22,y=b*2690+Math.cos(t*.82+i*3)*12
   if(x>5030||!inView(x,y,25)||rooms.size&&rooms.has(depth.objectAt(x,y)?.resident))continue
   if(night>.35){
    let clearance=1
    for(const p of visible){
     if(Math.abs(p.x-x)>65||faceBlocked(p))continue
     const dist=Math.hypot(p.x-x,(p.y-heightOf(p)*.58-y)*1.2)
     clearance=Math.min(clearance,clamp((dist-26)/29))
    }
    if(!clearance)continue
    const j=clearance*(.5+.49*Math.sin(t*(1.3+d)+i*49))
    c.globalAlpha=j*night;glow(x,y,14,'#fff16ca4');oval(x,y,1.8,1.8,'#fffba0')
    if(i%7===0)star(x,y,j*6+2*clearance,'#fff5ad')
    c.globalAlpha=1
   }else if(i%11===0){
    at(x,y,()=>{let flap=Math.sin(t*12)*2+3;for(let u of [-1,1])oval(u*flap,0,flap,6,e>.5?'#fff7d7':'#ffe18d',INK,1.2,u*.5);line('M0 -3 v7',INK,1.5)},1,Math.sin(t+i)*.5)
   }else if(i%3===0){oval(x,y,1.6,1.6,'#fff7d7bb')}
  }
 }
 // Start exactly at the *displayed* centre, including mid-flight easing
 // and the panorama's crop. Deltas are CSS pixels, independent of DPI.
 function confine(p){
  const far=clamp((.79-zoom/scale)/.37)
  const bx=clamp(1960+east/2-width/(2*zoom),Math.max(150,(1450+east/2)*(1-far)),1500+east/2)
  const by=clamp(1350-height/(2*zoom),Math.max(175,990*(1-far)),1020)
  p.x=clamp(p.x,center-bx,center+bx)
  p.y=clamp(p.y,1270-by,1270+by)
 }
 function visit(x,y){
  glide={x:camX,y:camY,toX:x,toY:y,elapsed:0,duration:.38+Math.min(.74,Math.hypot(x-camX,y-camY)/3500)}
  model.view={x:camX,y:camY}
  travel=null
 }
 function pan(dx,dy){
  glide=null
  const view=model.view??point(width/2,height/2)
  view.x-=dx/zoom;view.y-=dy/zoom
  confine(view)
  model.view=view
  camX=view.x;camY=view.y;travel=null
 }
 function recenter(){
  if(!model.view)return
  model.view=null
  glide=null
  lead=null
 }
 function draw(dt,stamp){
  if(el.clientWidth!==width||el.clientHeight!==height)resize()
  const t=stamp*.001,a=model.hero(),sky=model.panel==='time'&&model.timeSky||model.sky
  const preview=model.panel==='season'&&model.seasonPreview
  const season=(preview==='auto'?model.autoSeason:preview)||model.season||sky.season||'spring'
  const weather=sky.season===season?sky:{...sky,season}
  // One short crossfade when changing seasons. No extra frame buffer is
  // kept during ordinary wallpaper playback or while exporting a photo.
  if(model.postcard)turn=null
  else if(lastSeason&&lastSeason!==season&&model.previewSeason&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   const previous=canvas(w,H)
   previous.getContext('2d').drawImage(el,0,0)
   turn={previous,stamp}
  }
  lastSeason=season
  if(!model.view&&lead!==a){
   lead=a
   const dist=Math.hypot(camX-focusX(a),camY-focusY(a))
   travel={x:camX,y:camY,elapsed:0,duration:.55+Math.min(.94,dist/1600),pull:Math.min(.42,dist/4600)}
  }
  let lens=model.settings.zoom,fx=focusX(a),fy=focusY(a)
  const other=model.life.invited?.(a.id),friend=other&&model.life.actors.find(o=>o.id===other)
  if(friend){
   const d=Math.hypot(friend.x-a.x,friend.y-a.y),near=clamp((410-d)/235)
   fx+=(friend.x-a.x)*.46*near;fy+=(friend.y-a.y)*.46*near
  }
  if(model.view){
   if(glide){
    const u=clamp((glide.elapsed+=dt)/glide.duration),ease=u*u*(3-2*u)
    model.view.x=glide.x+(glide.toX-glide.x)*ease
    model.view.y=glide.y+(glide.toY-glide.y)*ease
    if(u>=1)glide=null
   }
   camX=model.view.x;camY=model.view.y;travel=null
  }else if(travel){
   const u=clamp((travel.elapsed+=dt)/travel.duration),ease=u*u*(3-2*u)
   camX=travel.x+(fx-travel.x)*ease;camY=travel.y+(fy-travel.y)*ease
   lens=Math.max(.4,lens*(1-Math.sin(Math.PI*u)*travel.pull))
   if(u>=1)travel=null
  }else{
   camX+=(fx-camX)*(1-Math.exp(-dt*4.1));camY+=(fy-camY)*(1-Math.exp(-dt*4.1))
  }
  if(!model.dragging)zoom+=(lensScale(lens)-zoom)*(1-Math.exp(-dt*6))
  // Ease the framing towards the town only at panorama distances. Normal
  // following stays centred, while the full view avoids unbounded empty land.
  const rx=width/(2*zoom),ry=height/(2*zoom)
  const pull=clamp((.79-zoom/scale)/.37),blend=pull*pull*(3-2*pull)
  const bx=Math.max(50,1830+east/2-rx),by=Math.max(45,1210-ry)
  if(model.view){
   confine(model.view)
   camX=model.view.x;camY=model.view.y
  }
  const frameX=model.view?camX:camX+blend*(clamp(camX,center-bx,center+bx)-camX)
  const frameY=model.view?camY:camY+blend*(clamp(camY,1270-by,1270+by)-camY)
  left=frameX-rx;top=frameY-ry;right=frameX+rx;bottom=frameY+ry
  const z=ratio*zoom
  c.setTransform(z,0,0,z,-left*z,-top*z)
  ground(c,left,top,right,bottom,season)
  if(right>5090)surf(c,t,weather,left,top,right,bottom,model.life.actors)
  rooms.clear()
  for(const person of model.life.actors)if(indoors(person))rooms.set(person.id,person)
  const visible=model.life.actors.filter(o=>!indoors(o)&&inView(o.x,o.y,180)),objs=scenery.filter(o=>inView(o.x,o.y,340*o.k))
  for(let i=0;i<objs.length;i++){
   const o=objs[i]
   if(o.plot && model.farm)objs[i]={...o,v:model.farm.sprite(o.plot)}
  }
  const herdTime=model.realSeconds?.()??t
  const herd=inView(meadow.x,meadow.y,560)?pastureAt(herdTime,weather).map(pet=>({pet,x:meadow.x+pet.x,y:meadow.y+pet.y})):[]
  depth.prepare(objs,t,weather)
  if(mouse)pointer(mouse.x,mouse.y,false)
  // Water, jetty and ripples are underfoot. Drawing this sprite at its
  // bottom edge hid residents and entire props along the south bank.
  for(const o of objs)if(o.type==='pond'){
   sceneryAt(o,t,weather)
   if(season==='winter')continue
   for(let i=0;i<11;i++){
    const p=(t*.5+i*.12)%1,dx=Math.sin(i*56)*175,dy=-137+Math.cos(i*85)*71
    if(Math.abs(dx-jettyCenter(dy))<74&&dy>-133)continue
    c.globalAlpha=1-p;oval(o.x+dx,o.y+dy,13*p+4,4*p+1,null,'#f6fee4',1.65)
   }
   c.globalAlpha=1
  }
  const wet=weather.kind==='rain'||weather.kind==='storm'
  const steps=new Map()
  for(const person of visible){
   const step=stride(person,stamp)
   steps.set(person,step)
   if(wet&&person.species==='human'&&person.state!=='sleep'){
    if(!umbrellas.has(person))umbrellas.set(person,person.id==='book'?-1:-step.facing)
   }else umbrellas.delete(person)
  }
  seasonal.traces(visible,t,weather,steps)
  const airborne=[]
  for(const u of model.life.actors){
   if(!u.target)continue
   const flight=flights.get(u.target)
   if(flight)flight.age+=dt
   if(!flight&&!inView(u.target.x,u.target.y,76))continue
   const {x,y,kind}=u.target
   // The ball rolls up to the boot at frame zero of the kick.
   const pass=u.species==='human'&&kind==='ball'
   const w=pass?clamp(1-Math.hypot(x-u.x,y-u.y)/48):0,blend=w*w*(3-2*w)
   const dx=(u.x-x+u.dir*32)*blend
   const dy=(u.y-y+3)*blend
   at(x,y,()=>{
    oval(0,0,25+Math.sin(t*4)*3,9,'#fff5b041','#fff9d6',2.1)
    if(flight&&flight.age<flight.length+.47){
     const {age,length,high,fromX,fromY}=flight
     const u=clamp(age/length+blend),v=clamp((age-length)/.47),dir=Math.sign(x-fromX)
     const tx=fromX+(x+dx-fromX)*u,ty=fromY+(y+dy-fromY)*u
     const lift=4*u*(1-u)*high+(kind==='ball'?22:4)*Math.abs(Math.sin(v*tau))*(1-v)*(1-blend)
     oval(tx-x,ty-y+35*(1-u),15-lift*.066,4,'#64462735')
     airborne.push(()=>depth.paint(c,ty+35*(1-u),tx,ty-lift-15,42,42,ctx=>{
      const {at}=pen(ctx)
      if(kind==='snack')at(tx,ty-lift-11,()=>snack(ctx),1,-(1-u)*dir*.98)
      else at(tx,ty-lift-17,()=>at(0,17,()=>ball(ctx)),1,dir*(u-1)*5.5)
     }))
    }else{
     if(flight)flights.delete(u.target)
     if(kind==='snack')at(0,-11,()=>snack(c))
     if(kind==='ball')at(dx,dy,()=>ball(c))
    }
    if(kind==='call')path('M0 -2 V-48 L30 -39 L0 -29','#ee9969',INK,2.7)
   })
  }
  for(const g of model.garden||[]){
   if(!inView(g.x,g.y,65))continue
   at(g.x,g.y,()=>{
    const stage=clamp((Date.now()-g.time)/180000)
    if(season==='winter'){
     at(-9,0,()=>drift({path,line}),1.05,0,.85)
     at(14,1,()=>drift({path,line}),.76,0,.59)
    }
    oval(0,0,26,8,'#97624148')
    if(!g.bloom){
     line('M-10 2 q4 -7 14 -2 M8 3 q5 -5 12 -2','#895e41',1.8)
     for(let d of [-1,1])oval(d*(5+stage*3),-5-stage*5,7+stage*6,4+stage*3,'#94bb5f','#506845',1.8,-d*.7)
    }else {
     const seed=hash(g.id),r=random(seed),n=2+seed%3
     const bend=Math.sin(t*1.35+seed%127)*.041
     for(let i=0;i<n;i++){
      const u=i-(n-1)/2
      const k=1.22-.26*Math.abs(u)+r()*.41
      at(u*16,-2-r()*5,()=>flower(c,0,0,g.color,k),1,bend+u*.18+r()*.19-.08)
     }
    }
    if(!g.bloom)star(8,-19-stage*9+Math.sin(t*3)*3,5,'#fffbdb')
   })
  }
  for(const o of objs)if(o.type!=='pond')sceneryAt(o,t,weather)
  for(let [x,y,k] of smoke)if(inView(x,y,100))for(let i=0;i<5;i++){
   let p=(t*.14+i/5)%1;c.globalAlpha=(1-p)*(season==='winter'?.86:season==='summer'?.3:.66);oval(x+(p*43+Math.sin(t*1.85+p*5)*6)*k,y-10-p*103*k,(9+19*p)*k,(10+14*p)*k,'#fffae9')
  }c.globalAlpha=1
  seasonal.drifting(t,weather,objs)
  environment(t,weather,visible)
  // The pond stays underfoot. Each moving layer uses its ground contact
  // to select occluding props, including the hero and their accessories.
  c.save()
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none'
  const drawOrder=visible.concat(herd)
  let catcher,receive
  for(const a of visible)if(a.id==='lang'&&a.ball){
   const b=footwork(a)
   catcher=a.ball.friend;receive=b.receive
   drawOrder.push({football:b,x:b.x,y:b.ground+.2})
  }
  drawOrder.sort((a,b)=>a.y-b.y)
  const giftHands=new Map()
  for(const o of drawOrder){
   if(o.football){
    const b=o.football
    depth.paint(c,b.ground,b.x,b.ground-26,19,43,ctx=>football(ctx,b))
    continue
   }
   if(o.pet){
    depth.paint(c,o.y,o.x,o.y-o.pet.h/2,105,o.pet.h/2+28,ctx=>{
     pen(ctx).at(o.x,o.y,()=>drawPastureAnimal(ctx,o.pet,herdTime,weather))
    })
    continue
   }
   const meeting=model.life.meeting?.(o),look=gaze(o,dt,stamp)
   depth.paint(c,o.y,o.x,o.y-69,117,umbrellas.has(o)?130:114,ctx=>{
    const {at,oval}=pen(ctx)
    at(o.x,o.y,()=>{
     if(o===a&&!model.postcard&&!(model.hide||model.desktop)&&model.settings.marker){
      const j=Math.sin(t*2.4)*1.4
      oval(0,-1,39+j,11+j/2,'#ffec9a33','#fffbde',1.9)
     }
     gesture(ctx,o,t,meeting,options=>animal(ctx,o,t,{
      ...options,receive:o.id===catcher?receive:undefined,season,weather:weather.kind,look,umbrellaSide:umbrellas.get(o),stride:steps.get(o),happy:o.action.includes('眯起'),
      onGiftHand:o.species==='human'&&meeting?.item?hand=>giftHands.set(o,hand):null
     }))
     seasonal.props(o,t,ctx)
    })
   })
   if(meeting?.item&&o.action==='送出小礼物')airborne.push(()=>passGift(c,o,t,meeting,depth,freeHand,giftHands))
  }
  for(let drawItem of airborne)drawItem()
  if(right>5090)flyingGulls(c,model.life.actors)
  c.restore()
  model.surprises?.draw(c,Date.now(),depth)
  if(model.postcard){
   const take=model.postcard;model.postcard=null;take(el,model)
  }
  if(model.tool&&mouse&&!model.dragging&&!model.desktop&&!model.hide){
   const p=point(mouse.x,mouse.y)
   at(p.x,p.y,()=>{
    const invalid=model.tool==='plant'&&model.crowded(p)
    let rim=invalid?'#b95f51':'#6b8d56'
    oval(0,0,25,9,'#fffae0aa','#fffcee',4)
    oval(0,0,25,9,null,rim,1.9)
    if(invalid)line('M-5 -5 L5 5 M-5 5 L5 -5',rim,2.4)
    else{
     c.globalAlpha=.82
     at(0,-14+Math.sin(t*3)*1.8,()=>{
      if(model.tool==='plant')flower(c,0,5,2,.9)
      if(model.tool==='ball')ball(c)
      if(model.tool==='snack')snack(c)
      if(model.tool==='call')path('M0 5 V-29 L23 -22 L0 -15','#ee9969',INK,2.3)
     },.86)
    }
   })
  }
  // Keep speech readable in the panorama. Expand paired labels outwards
  // from the speakers and leave each tail pointing at its own speaker.
  const bubbles=[],bs=Math.max(1,.84/zoom)
  if(hoverPlace&&!model.desktop&&!model.hide&&!model.panel){
   const q=hoverPlace
   const bed=q.plot&&model.farm?.find(q.plot),job=bed&&model.life.harvestStatus?.(bed)
   const label=job?q.name+(job.phase==='picking'?' · 采收中':' · 已托付'):bed&&model.farm.ready(bed)?q.name+' · 可采收':
    q.kind==='market'&&model.farm?.stock()?q.name+' · 面包 '+model.farm.stock()+' 份':q.name
   const bw=label.length*14+26,x=q.baseX??q.x,y=(q.baseY??q.y-19)-(shapes[q.type]?.[1]||37)*(q.k||1)-26*bs
   bubbles.push({x,y,bw:bw*bs})
   at(x,y,()=>{box(-bw/2,-15,bw,30,12,'#fff9e9',INK,1.7);txt(label,0,0,13.5,INK)},bs)
  }
  function crown(p){
   return p.y-heightOf(p)-(umbrellas.has(p)?(p.id==='baker'?50:60):0)
  }
  for(let p of visible){
   const msg=p.bubble||((p===hover&&!model.desktop&&!model.hide)?p.name:'')
   if(!msg||faceBlocked(p)||!model.settings.speech&&p!==hover||p.x<left||p.x>right)continue
   const bw=msg.length*15.5+25,hw=bw*bs*.5
   const chat=model.life.meeting?.(p),other=chat?.partner
   // Reserve the other line's space even before it appears and after it fades.
   const partnerChars=chat?.partnerChars ?? other?.bubble?.length
   let x=p.x,y=crown(p)-29*bs+Math.sin(t*2)*1.6
   if(other && partnerChars && p.bubble){
    const dx=x-other.x,gap=(bw+partnerChars*15.5+31)*bs/2-Math.abs(dx)
    x+=Math.sign(dx)*clamp(gap/2,0,hw-14*bs)
   }
   x=clamp(x,left+hw+2*bs,right-hw-2*bs)
   const tail=(p.x-x)/bs
   // A speech box should never be drawn across a neighbour's face.
   let prev
   do{
    prev=y
    for(const b of bubbles)if(Math.abs(b.x-x)<hw+b.bw/2+3*bs&&Math.abs(b.y-y)<40*bs)y=b.y-42*bs
    for(const q of visible)if(q!==p&&Math.abs(q.x-x)<hw+33&&q.y>y-18*bs&&crown(q)<y+22*bs)y=crown(q)-26*bs
   }while(y<prev)
   bubbles.push({x,y,bw:bw*bs})
   at(x,y,()=>{
    path(speechOutline(bw,tail),'#fff8e6',INK,2.2)
    txt(msg,0,0,14.4,INK)
   },bs)
  }
  for(let f of model.effects){
   const elapsed=(stamp-f.start)/1700
   if(elapsed>1)continue
   c.globalAlpha=clamp((1-elapsed)*2)
   const h=f.kind==='heart'||f.kind==='note'?82:23
   const fx=f.x+(f.kind==='heart'?48+elapsed*12:0),fy=f.y-h-elapsed*55
   depth.paint(c,f.y,fx,fy,41,44,ctx=>{
    const {at,path,line,oval,star}=pen(ctx)
    at(fx,fy,()=>{
     if(f.kind==='heart')path('M0 9 C-9 3 -16 -4 -10 -10 Q-4 -14 0 -7 Q6 -14 11 -9 Q17 -3 0 9','#f48e7a',INK,1.95)
     else if(f.kind==='note'){oval(-6,3,5,4,INK);line('M-2 2 V-13 Q9 -12 8 -5',INK,2.8)}
     else star(0,0,12)
     star(-18,-8,5);star(17,7,6)
    },.7+Math.sin(elapsed*Math.PI)*.45)
   })
   c.globalAlpha=1
  }
  if(turn){
   const p=clamp((stamp-turn.stamp)/285)
   if(p>=1)turn=null
   else{
    c.save();c.resetTransform()
    c.globalAlpha=1-p*p*(3-2*p)
    c.drawImage(turn.previous,0,0);c.restore()
   }
  }
  model.effects=model.effects.filter(e=>stamp-e.start<1700)
 }
 const entranceAt=p=>doorstep(depth.objectAt(p.x,p.y))
 return {draw,resize,hit,point,pointer,placeAt,toss,pan,recenter,entranceAt,visit,objectAt:p=>depth.objectAt(p.x,p.y)}
}
