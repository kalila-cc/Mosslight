import {containView,switchShot,shotLens,framing,viewScale,followFrame,ferryFrame} from './camera.js'
import {openSea} from '../regions/art/channel.js'
import {overScope} from '../regions/art/woodlandProps.js'
import {smooth} from '../regions/fairway.js'
import {sailingProgress} from '../regions/timetable.js'
import {drawFerry,gangwayActors,drawPassenger} from '../scenery/jetty.js'
import {canInHand} from './watering.js'
import {drawWild,wildlife,turtleTracks} from '../regions/art/wildlife.js'
import {hammockRim,hammockFrame,swingFrame,ladleFrame} from '../regions/art/furniture.js'
import {foldedClothes,bathSurface} from '../regions/art/spring.js'
import {restPose,sittingPose,ripples} from '../regions/art/rest.js'
import {lightShopWindow} from '../scenery/shops.js'
import {drift} from '../scenery/seasonalDetails.js'
import {bedroom,roomWidth} from './bedroom.js'
import {coastWidth} from '../simulation/coast.js'
import {bellPose} from '../regions/bells.js'
import {netPose} from '../regions/art/dryingNet.js'
import {breeze,windSide,spin} from '../scenery/breeze.js'
import {castleFlag} from '../scenery/strandProps.js'
import {footwork,football} from '../actors/football.js'
import {surf,flyingGulls} from '../scenery/surf.js'
import {east as farmWidth,meadow} from '../simulation/east.js'
import {fireflyGlow} from '../simulation/surprises.js'
import {fireFrame} from '../scenery/camp.js'
import {millSails} from '../scenery/farmProps.js'
import {pastureAt,drawPastureAnimal} from '../actors/pasture.js'
import {pen,random,clamp,canvas,tau,INK,hash} from './pen.js'
import * as originalTown from '../simulation/data.js'
import {paintGround,traffic,atmosphere,movingProp} from '../regions/art/animation.js'
import {gesture,passGift} from './social.js'
import {animal,heightOf,scaleFor} from '../actors/cast.js'
import {snack,ball,flower} from '../scenery/scenery.js'
import {createDepth} from './depth.js'
import {mistBanks,groundMist,airMist} from './mist.js'
import {pondLife} from '../scenery/pond.js'
import {doorstep,overJetty} from '../simulation/footprints.js'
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
export function createWorld(el,source){
 let model=source
 const c=el.getContext('2d',{alpha:false}),{oval,at,box,star,glow,path,line,txt}=pen(c)
 // Select once per rain spell. The carrying hand keeps its anatomical side.
 const rooms=new Map()
 // Reuse the same window cutouts in every outdoor pass, including the
 // ground mist which is interleaved with the houses in depth order.
 let outdoors
 function windowCutouts(){
  let mask
  for(const {home:{x,base,k,type}} of rooms.values()){
   const r=roomWidth(type)
   if(!inView(x,base-60*k,(r+5)*k))continue
   if(!mask){
    mask=new Path2D()
    mask.rect(left-2,top-2,right-left+4,bottom-top+4)
   }
   mask.roundRect(x-r*k,base-(type==='shop'?111:109)*k,2*r*k,97*k,7*k)
  }
  return mask
 }
 const indoors=a=>a.home&&a.state==='sleep'
 // Centre on the lit bedroom while the resident is inside. The walking
 // position remains at the doorstep so the next morning starts on the path.
 const rests=new WeakMap(),position=a=>rests.get(a)||a
 const visualHeight=a=>{
  const {soak}=position(a)
  return soak?.changed?(120-soak.depth)*scaleFor(a):heightOf(a)
 }
 const focusX=a=>indoors(a)?a.home.x:position(a).x
 const focusY=a=>indoors(a)?a.home.base-60*a.home.k:position(a).y-(a.species==='human'?visualHeight(a)*.48:38)
 const umbrellas=new WeakMap(),swings=new WeakMap(),frames=new WeakMap()
 const freeHand=p=>umbrellas.has(p)?-umbrellas.get(p):p.dir
 let stride=trackSteps(),seasonal=createSeasons(c),steps=new Map()
 const depth=createDepth()
 let lead=model.hero(),travel=null,hoverPlace=null,boarders=[]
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
  const k=o.k
  depth.draw(c,o)
  if(rooms.has(o.resident))at(o.x,o.y,()=>bedroom(c,o,rooms.get(o.resident),t,weather.season),k)
  if(model.region)movingProp(c,o,weather,t,model.region)
  if(o.type==='station')clockFace(c,o.x,o.y-190*k,1.19*k)
  if(o.type==='sandcastle')at(o.x,o.y,()=>castleFlag(c,t,weather),k)
  if(o.type==='shell'){
   const glint=Math.max(0,Math.cos(t*1.37+o.v*4))**12
   if(glint>.02)star(o.x-13,o.y-24,glint*8,'#fffef2')
  }
  if(o.type==='mill')at(o.x,o.y,()=>millSails(c,t,weather,o),k)
  if(o.type==='shop'&&o.v===2)clockFace(c,o.x,o.y-191*k,k)
 }
 function faceBlocked(a){
  const p=position(a)
  return depth.covered(p.x,p.y-visualHeight(a)*(p.perch>.85?.29:.61),a.y)
 }
 const paperPattern=c.createPattern(paper(),'repeat'),shade=backing(2,2)
 let camX=focusX(lead),camY=focusY(lead),width=0,height=0,scale=1,zoom=1,ratio=1,left=0,top=0,right=0,bottom=0,hover=null,mouse=null
 let w,H,D,vignette,glide=null
 let currentLens=model.settings.zoom
 const targetLens=()=>model.view?.zoom??model.followZoom??model.settings.zoom
 function followShot(a){
  const rx=indoors(a)?58*a.home.k:Math.max(46,55*scaleFor(a))
  const ry=indoors(a)?43*a.home.k:Math.max(48,visualHeight(a)*.62)
  return switchShot({left,top,right,bottom},{x:focusX(a),y:focusY(a),rx,ry},currentLens)
 }
 let lastSeason,turn=null
 const center=1780+east/2
 const lensScale=lens=>viewScale(model.region?.id,lens,scale,width,height)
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
  currentLens=targetLens()
  zoom=lensScale(currentLens)
 }
 resize()
 const point=(x,y)=>({x:x/zoom+left,y:y/zoom+top})
 const inView=(x,y,b)=>x>left-b&&x<right+b&&y>top-b&&y<bottom+b
 function hit(x,y){
  const p=point(x,y);let obj=null,best=Infinity
  for(let a of model.life.actors){
   // The destination is already reserved in the simulation. Pick the last
   // visible step, never an empty patch of boards at the end of the path.
   const transferring=a.journey==='ride'||model.region?.landing?.ids.includes(a.id)
   const walking=transferring&&boarders.find(o=>o.passenger.a===a)
   if(transferring&&!walking)continue
   if(indoors(a)){
    const {x,base,k}=a.home
    if(Math.abs(p.x-x)<58*k&&Math.abs(p.y-base+60*k)<43*k&&depth.objectAt(p.x,p.y)?.resident===a.id)return a
    continue
   }
   const q=walking||position(a),h=q.perch>.85?60:visualHeight(a)
   const d=Math.hypot((q.x-p.x)*1.13,(p.y-q.y+h*.42)*.9)
   if(d<best&&d<h*.38+13&&Math.abs(q.x-p.x)<46&&!depth.covered(p.x,p.y,walking?walking.feet:a.y)){best=d;obj=a}}
  // The generous hit area for following a resident overlaps the exposed
  // end of the tube. Keep that brass ring usable after stepping back.
  if(obj?.species==='human'&&obj===model.hero()&&p.x-obj.x>27*scaleFor(obj)){
   const station=placeAt(p)?.scope
   if(station){
    const foot=obj.id==='lang'?station.child:station.adult
    if(Math.hypot(obj.x-foot.x,obj.y-foot.y)<18)return null
   }
  }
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
 const shapes={station:[171,272],loghouse:[159,257],seahouse:[159,251],beacon:[118,465],onsen:[204,94],scope:[46,107],nets:[96,106],nest:[95,238],swing:[98,193],hammock:[119,102],skiff:[110,75],fruitbar:[87,147],fishstall:[87,147],beadtable:[71,74],parasol:[110,240],sandcastle:[75,123],shell:[47,38],ferry:[124,179],crop:[131,111],mill:[108,200],stall:[98,146],watering:[55,73],bench:[80,58],mail:[40,98],stump:[43,40],flowers:[77,68],basket:[42,63],ball:[27,39],cart:[85,91],fire:[45,56],bowl:[40,26]}
 function placeAt(p){
  const obj=depth.objectAt(p.x,p.y)
  if(obj?.point)return model.points.find(q=>q.id===obj.point)
  let closest=null,distance=Infinity
  for(const o of model.points||[]){
   const [w,h]=shapes[o.type]||[36,36],k=o.k||1
   const dx=(p.x-(o.baseX??o.x))/k,dy=(p.y-(o.baseY??o.y-19))/k
   if(o.kind==='angling'){
    if(overJetty(dx,dy,4)&&!depth.covered(p.x,p.y,o.y))return o
    continue
   }
   if(o.spa){
    const {rx,ry,bank,foot}=o.spa
    if((dx/(rx+12))**2+(dy/(ry+13))**2>1 && !(Math.abs(dx)<213&&p.y>bank-77&&p.y<=bank+(Math.abs(dx)<=foot.half?foot.front:0)))continue
   }else if(o.type==='scope'){
    if(!overScope(dx,dy))continue
   }else if(o.type==='ferry'){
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
 let driftTime=0,fallDrift=0
 function environment(t,weather,visible,vehicles=[],mist){
  const lights=(model.region||originalTown).lights
  const dark=1-weather.daylight, twilight=weather.dusk, rainy=weather.kind==='rain'||weather.kind==='storm'
  const f=shade.c,dd=ratio*D*zoom
  f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,shade.a.width,shade.a.height)
  if(weather.kind!=='clear'){
   f.fillStyle=rainy?'#495f8845':weather.kind==='snow'?'#e8f8ff69':weather.kind==='fog'?'#94b4ba12':'#64829e1f'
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
   for(const car of vehicles)if(car.lights){
    for(const {x,y,r,power,feet} of car.lights)if(inView(x,y,r)){
     depth.paint(f,feet,x,y,r,r,ctx=>hole(x,y,r,power*night,ctx))
    }
   }
   if(weather.ferry){
    const {x,y}=weather.ferry
    if(inView(x,y,240))hole(x,y-48,221,.98)
   }
   for(const {home:{x,base,k}} of rooms.values())if(inView(x,base,230))hole(x,base-64*k,175*k,1)
   for(let [x,y,r,type] of lights)if(inView(x,y,r)){
    if(rainy&&type==='fire')continue
    hole(x,y,r*1.32,.95)
    if(type==='lamp')hole(x,y+125,142,.58)
   }
   for(const a of visible){
    const actor=a.passenger?.a||a,hero=actor===model.hero()
    const {x,y:base}=position(a),h=visualHeight(actor),y=base-h*.49,r=hero?145:100
    const light=a.passenger?1-a.step.progress:1
    // Let the small pool of light recede as the resident disappears.
    let spots=0
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
     if(!depth.covered(x+i*16,y+j*h*.23,a.y))spots++
    if(spots)depth.paint(f,a.y,x,y,r,r,ctx=>hole(x,y,r,(hero?.98:.75)*spots*light/9,ctx))
   }
   f.globalCompositeOperation='source-over'
  }
  c.save();c.resetTransform();c.drawImage(shade.a,0,0,w,H);c.restore()
  // Lamplight, rain streaks and snowflakes stop at the window frame.
  c.save()
  if(outdoors)c.clip(outdoors,'evenodd')
  if(mist)airMist(c,mist,weather)
  for(let [x,y,r,type,k,base] of lights){
   if(!inView(x,y,r+120))continue
   if(rainy&&type==='fire')continue
   if(!night)continue
   c.save();c.globalAlpha=night
   if(type==='window'&&(!model.region||model.region.id==='town'&&y>0))depth.paint(c,y+81*k,x,y,62*k,62*k,ctx=>lightShopWindow(ctx,x,y,k))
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
  c.save();c.resetTransform()
  if(weather.kind==='snow'||rainy){
   // Integrate lateral drift. Reversing the wind at the bay must not
   // mirror all the raindrops or move them sideways when panning.
   const snow=!rainy,x0=(left+right)/2,y0=(top+bottom)/2
   const side=windSide(weather,x0),air=breeze(t,weather,x0,y0)
   const slope=side*(.14+.24*air.speed),rate=snow?.065:.76
   fallDrift+=Math.max(0,Math.min(.25,t-driftTime))*slope*rate*H/w
   driftTime=t
   c.beginPath();c.strokeStyle='#e0efff95';c.lineWidth=1.43*ratio
   for(let i=0;i<(snow?235:weather.kind==='storm'?480:250);i++){
    const [a,b,d,e]=specks[i],v=1+e
    const x=((a+2+fallDrift*v%1)%1)*w+(snow?Math.sin(t+d*50)*12:0),y=((b+t*rate*v)%1)*H
    if(snow)oval(x,y,ratio*v*1.25,ratio*v*1.25,'#fffbf5c7')
    else{c.moveTo(x,y);c.lineTo(x+10*slope*ratio*v,y+10*ratio*v)}
   }
   if(rainy)c.stroke()
  }
  c.restore();c.restore()
  c.save();c.resetTransform()
  c.fillStyle=vignette;c.fillRect(0,0,w,H);c.fillStyle=paperPattern;c.fillRect(0,0,w,H);c.restore()
  const bugs={spring:380,summer:540,autumn:110,winter:0}[weather.season]
  const fireflies=fireflyGlow(weather)
  if(!rainy&&weather.kind!=='snow')for(let i=0;i<Math.min(bugs,specks.length);i++){
   const [a,b,d,e]=specks[i],x=a*(4096+farmWidth)-100+Math.sin(t*.5+i)*22,y=b*2690+Math.cos(t*.82+i*3)*12
   if(x>5030||!inView(x,y,25)||rooms.size&&rooms.has(depth.objectAt(x,y)?.resident))continue
   if(model.region&&model.region.id!=='town' && !model.life.ground().inside(x,y))continue
   if(fireflies>0){
    let clearance=1
    for(const p of visible){
     if(Math.abs(p.x-x)>65||faceBlocked(p))continue
     const dist=Math.hypot(p.x-x,(p.y-heightOf(p)*.58-y)*1.2)
     clearance=Math.min(clearance,clamp((dist-26)/29))
    }
    if(!clearance)continue
    const j=clearance*(.5+.49*Math.sin(t*(1.3+d)+i*49))
    c.globalAlpha=j*fireflies;glow(x,y,14,'#fff16ca4');oval(x,y,1.8,1.8,'#fffba0')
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
  const frame=framing[model.region?.id]
  if(frame){
   const b=model.region.bounds
   p.x=clamp(p.x,b.x0-68,b.x1+68)
   p.y=clamp(p.y,b.y0-112,b.y1+82)
   containView(model.region.id,p,width/(2*zoom),height/(2*zoom))
   return
  }
  const far=clamp((.79-zoom/scale)/.37)
  const bx=clamp(1960+east/2-width/(2*zoom),Math.max(150,(1450+east/2)*(1-far)),1500+east/2)
  const by=clamp(1350-height/(2*zoom),Math.max(175,990*(1-far)),1020)
  p.x=clamp(p.x,center-bx,center+bx)
  p.y=clamp(p.y,model.region&&p.x>1220&&p.x<3350?-343:1270-by,1270+by)
  containView('town',p,width/(2*zoom),height/(2*zoom))
 }
 function visit(x,y){
  delete model.followZoom
  const origin=point(width/2,height/2)
  glide={...origin,toX:x,toY:y,elapsed:0,duration:.38+Math.min(.74,Math.hypot(x-origin.x,y-origin.y)/3500)}
  model.view=origin
  travel=null
 }
 function pan(dx,dy){
  glide=null
  const view=model.view??point(width/2,height/2)
  if(travel?.pull)view.zoom=currentLens
  view.x-=dx/zoom;view.y-=dy/zoom
  confine(view)
  model.view=view
  camX=view.x;camY=view.y;travel=null
 }
 function recenter(next){
  // Following a visible resident from a landmark preview keeps that lens
  // transient. Home or the next explicit zoom restores normal control.
  if(next){
   if(next===lead&&!model.view)return
   const shot=followShot(next)
   if(shot.pull)delete model.followZoom
   else if(model.view?.zoom!=null||travel?.pull)model.followZoom=currentLens
   // Use the last painted rectangle, even if the new subject walks
   // over its edge before the simulation ticks again.
   lead=next
   travel=shot
  }else{
   delete model.followZoom
   if(model.view)lead=null
  }
  model.view=null
  glide=null
 }
 function enter(){
  lead=model.hero()
  glide=travel=null;hover=mouse=hoverPlace=null
  camX=focusX(lead);camY=focusY(lead)
  stride=trackSteps();seasonal=createSeasons(c);steps.clear();boarders=[]
  delete model.followZoom
  currentLens=model.settings.zoom
  zoom=lensScale(currentLens)
  if(model.region?.landing?.ids.includes(model.id)){turn=null;return}
  if(w&&H&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   const previous=canvas(w,H)
   previous.getContext('2d').drawImage(el,0,0)
   turn={previous,stamp:performance.now()}
  }
 }
 // At sea only the camera changes shores. Actors and their saved minds
 // stay in their origin simulation until the stern reaches the new pier.
 function draw(dt,stamp,real=Date.now()){
  const trip=source.hero().journey==='ride'&&source.world?.trip(source.id,real)
  const crossing=trip?.aboard&&trip.mode==='sea'?trip:null
  if(crossing){
   const site=source.world.sites[sailingProgress(crossing,real)<.5?crossing.from:crossing.next]
   model={...source,region:site,sky:site.sky,life:site.life,points:site.points,garden:site.garden,
    effects:site.effects,hide:true,view:null,tool:'',surprises:null}
   mouse=hover=hoverPlace=glide=travel=turn=null
   if(el.dataset)el.dataset.voyage=trip.ids.join(' ')
  }else if(el.dataset?.voyage)delete el.dataset.voyage
  try{paint(dt,stamp,real,crossing)}
  finally{model=source}
 }
 function paint(dt,stamp,real,crossing){
  if(el.clientWidth!==width||el.clientHeight!==height)resize()
  const t=stamp*.001,a=model.hero(),sky=model.panel==='time'&&model.timeSky||model.sky
  const preview=model.panel==='season'&&model.seasonPreview
  const season=(preview==='auto'?model.autoSeason:preview)||model.season||sky.season||'spring'
  const site=model.region,{scenery,smoke}=site||originalTown,town=!site||site.id==='town'
  const base=sky.season===season?sky:model.world?model.world.preview(sky,model.displayTime(),season):{...sky,season}
  const weather=site?traffic(site,base,real):base
  const ship=weather.ferry
  const landing=ship?.landing&&site.landing?.ids.includes(a.id)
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
   travel=followShot(a)
  }
  const lens=targetLens()
  let fx=focusX(a),fy=focusY(a),panFrom=null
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
   panFrom={x:travel.x,y:travel.y,ease}
   camX=fx;camY=fy
   currentLens=shotLens(travel,lens,u)
   if(u>=1)travel=null
  }else{
   camX+=(fx-camX)*(1-Math.exp(-dt*4.1));camY+=(fy-camY)*(1-Math.exp(-dt*4.1))
  }
  if(!panFrom&&!model.dragging){
   currentLens+=(lens-currentLens)*(1-Math.exp(-dt*6))
   if(Math.abs(lens-currentLens)<.00001)currentLens=lens
  }
  zoom=lensScale(currentLens)
  let centre
  if(crossing||landing){
   // Zoom in on the bench for the crossing, and glide back to the real
   // feet on the planks, including companions standing side by side.
   const away=crossing?smooth(ship.gap/510):0
   const take=ship.transfer
   const wide=window.matchMedia('(prefers-reduced-motion: reduce)').matches
   const z=lensScale(model.settings.zoom)
   const close=Math.min(width/450,height/363,Math.max(z,scale*(1.16+(wide?.1:.58)*away)))
   const shore=followFrame(site.id,camX,camY,scale,z,width,height)
   centre=ferryFrame(shore,ship.x+ship.dir*36*away,ship.y+19-63*away,z,close,take)
   zoom=centre.zoom
   if(crossing)ship.following=true
  }
  const rx=width/(2*zoom),ry=height/(2*zoom)
  if(model.view){
   confine(model.view)
   camX=model.view.x;camY=model.view.y
   centre={x:camX,y:camY}
  }
  if(!centre){
   centre=followFrame(site?.id??'town',camX,camY,scale,zoom,width,height)
   if(panFrom){
    centre.x=panFrom.x+(centre.x-panFrom.x)*panFrom.ease
    centre.y=panFrom.y+(centre.y-panFrom.y)*panFrom.ease
    containView(site?.id??'town',centre,rx,ry)
   }
  }
  left=centre.x-rx;top=centre.y-ry;right=centre.x+rx;bottom=centre.y+ry
  const z=ratio*zoom
  c.setTransform(z,0,0,z,-left*z,-top*z)
  const view={left,top,right,bottom,has:inView}
  const banks=weather.kind==='fog'?mistBanks(t,view,site?.id):null
  // Passengers are part of the boat sprite. Put both layers behind the
  // occupied boat and its gangway, including the approach to either port.
  const atSea=banks&&ship&&(crossing||ship.passengers.length&&inView(ship.x,ship.y,180))
  if(atSea)ship.mist=banks
  const mist=atSea?null:banks
  if(crossing&&ship.gap>1420){
   rooms.clear();outdoors=null;boarders=[]
   openSea(c,t,weather,view)
   drawFerry(c,t,weather)
   environment(t,weather,[],[],mist)
   return
  }
  if(town)ground(c,left,top,right,bottom,season)
  const herdTime=model.realSeconds?.()??t
  const vehicles=(site&&paintGround(c,t,weather,site,view))||[]
  if(site?.id==='isle')turtleTracks(c,view,herdTime,weather)
  if(town&&right>5090)surf(c,t,weather,left,top,right,bottom,model.life.actors)
  rooms.clear()
  for(const person of model.life.actors)if(indoors(person))rooms.set(person.id,person)
  outdoors=windowCutouts()
  const visible=model.life.actors.filter(o=>o.journey!=='ride'&&!site?.landing?.ids.includes(o.id)&&!indoors(o)&&inView(o.x,o.y,o.activity==='fishing'?275:210)),objs=scenery.filter(o=>inView(o.x,o.y,(o.type==='beacon'||o.type==='jettyRail'?520:365)*o.k))
  const wet=weather.kind==='rain'||weather.kind==='storm'
  const furniture={},seats=new Map(),cords=new Map()
  const farmhand=town&&model.life.fieldWorker?.(),can=farmhand?.watering
  const tending=farmhand?.harvest||(can?.stage==='pour'||can?.stage==='lower'?can:null)
  for(let i=0;i<objs.length;i++){
   const o=objs[i]
   if(o.type==='fire'&&!wet)objs[i]={...o,v:fireFrame(t,o.seed)}
   if(o.type==='shishi')objs[i]={...o,v:ladleFrame(t)}
   if(o.point&&['bench','swing','fishing','parasol'].includes(o.type)){
    const rider=visible.find(a=>a.seat?.place===o.point)
    if(o.type==='swing'){
     if(!swings.has(o))swings.set(o,{})
     const load=rider?smooth((model.life.activityAge(rider)-.55)/1.1)*smooth(model.life.remaining(rider)/.84):0
     objs[i]={...o,v:swingFrame(t,weather,load,swings.get(o),o),occupied:!!rider}
    }else if(rider&&o.type==='bench')objs[i]={...o,occupied:true}
    seats.set(o.point,objs[i])
   }
   if(o.type==='mill'||o.type==='vane'){
    if(!frames.has(o))frames.set(o,{...o})
    const frame=frames.get(o),mill=o.type==='mill'
    spin(frame,breeze(t,weather,o.x,o.y-(mill?298:99)*o.k),mill?2.19:.61)
    objs[i]=frame
   }
   if(o.type==='nets'||o.type==='bell'&&o.v!==2){
    if(!frames.has(o))frames.set(o,{...o})
    const frame=frames.get(o)
    if(o.type==='bell')frame.ring=bellPose(t,weather,o,model.life)
    else frame.mending=netPose(t,weather,o,model.life)
    const pose=frame.ring||frame.mending
    if(pose?.hand)cords.set(pose.visitor,pose.hand)
    objs[i]=frame
   }
   if(o.type==='hammock'){
    const rider=visible.find(a=>a.activity==='hammock-seat'&&Math.hypot(a.x-o.x,a.y-o.y)<170)
    const load=rider?smooth(Math.min(model.life.activityAge(rider),model.life.remaining(rider))/.97):0
    if(!frames.has(o))frames.set(o,{...o})
    objs[i]=furniture.hammock=hammockFrame(o,t,weather,load,frames.get(o))
   }
   if(o.plot && model.farm){
    const opening=weather.season==='winter'&&tending?.plot===o.plot?
     Math.round(6*smooth(Math.min(tending.progress,1-tending.progress)/.19)*(1-smooth(tending.release||0))):0
    objs[i]={...o,v:model.farm.sprite(o.plot,opening)}
   }
   if(o.type==='watering'&&canInHand(can))objs[i]={...o,v:'empty'}
  }
  const herd=town&&inView(meadow.x,meadow.y,560)?pastureAt(herdTime,weather).map(pet=>({pet,x:meadow.x+pet.x,y:meadow.y+pet.y})):[]
  // Keep the actual approach heading and umbrella hand on the first
  // steps of the transfer. Neither is necessarily the actor's idle side.
  boarders=ship?.tied&&ship.passengers.length&&inView(ship.x,ship.y,365)?gangwayActors(ship,t):[]
  const previous=steps
  steps=new Map()
  for(const {passenger:p} of boarders){
   // Freeze the last on-foot heading. Advancing a stopped pet here would
   // turn it back to face the viewer halfway through its boarding turn.
   if(!ship.landing&&previous.has(p.a)){
    p.approach=previous.get(p.a)
    steps.set(p.a,p.approach)
   }
   if(wet&&p.umbrella>0&&p.a.species==='human'){
    p.umbrellaSide=umbrellas.get(p.a)??(p.a.id==='book'?-1:-(p.a.dir||1))
    umbrellas.set(p.a,p.umbrellaSide)
   }
  }
  for(const person of visible){
   const step=stride(person,stamp)
   steps.set(person,step)
   const seat=person.seat&&seats.get(person.seat.place)
   const leaving=!seat&&step.sit&&seats.get(step.sit.frame.point)
   const sitting=(seat||step.sit)&&sittingPose(person,step,seat,model.life.activityAge(person),model.life.remaining(person),dt,scaleFor(person),leaving)
   const swing=seat||leaving
   if(swing&&sitting?.sit.grip?.pull)swing.grip=sitting.sit.grip
   if(sitting)rests.set(person,sitting)
   else if(['bath','perch','hammock-seat'].includes(person.activity)||step.branchQ)rests.set(person,restPose(person,step,model.life.remaining(person),dt,furniture,model.life.activityAge?.(person)))
   else rests.delete(person)
   if(wet&&!sitting&&person.species==='human'&&person.state!=='sleep'&&person.activity!=='fishing'&&!rests.get(person)?.soak){
    if(person.activity==='observing')umbrellas.set(person,1)
    else if(!umbrellas.has(person))umbrellas.set(person,person.watering?-person.watering.hand:person.id==='book'?-1:-step.facing)
   }else umbrellas.delete(person)
  }
  depth.prepare(objs,t,weather,site,vehicles)
  if(mouse)pointer(mouse.x,mouse.y,false)
  // Water, jetty and ripples are underfoot. Drawing this sprite at its
  // bottom edge hid residents and entire props along the south bank.
  for(const o of objs)if(o.type==='pond'){
   sceneryAt(o,t,weather)
   pondLife(c,o,t,weather)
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
  for(const a of visible){
   const {soak}=position(a)
   if(soak)foldedClothes(c,a,soak,season)
  }
  // Interleave the rolling stock and ferry passengers with scenery.
  let nextVehicle=0,nextBank=0
  function paintMistTo(y){
   if(nextBank===mist.length||mist[nextBank].depth>=y)return
   if(outdoors){c.save();c.clip(outdoors,'evenodd')}
   while(nextBank<mist.length&&mist[nextBank].depth<y)groundMist(c,mist[nextBank++])
   if(outdoors)c.restore()
  }
  function before(y){
   while(nextVehicle<vehicles.length&&y>vehicles[nextVehicle].y){
    if(mist)paintMistTo(vehicles[nextVehicle].y)
    vehicles[nextVehicle++].paint()
   }
   if(mist)paintMistTo(y)
  }
  for(const o of objs)if(o.type!=='pond'){
   before(o.y)
   sceneryAt(o,t,weather)
  }
  before(Infinity)
  for(const [x,y,k] of smoke)if(inView(x,y,100)){
   const {turn,time}=breeze(t,weather,x,y)
   const side=windSide(weather,x)
   for(let i=0;i<5;i++){
    const p=(t*.14+i/5)%1
    const dx=p*(42+17*(turn-time)+Math.sin(time*1.85+p*5)*9)
    c.globalAlpha=Math.min(1,p*12)*(1-p)*(season==='winter'?.86:season==='summer'?.3:.66)
    oval(x+side*dx*k,y-10-p*103*k,(9+19*p)*k,(10+14*p)*k,'#fffae9')
   }
  }
  c.globalAlpha=1
  seasonal.drifting(t,weather,objs)
  environment(t,weather,boarders.length?visible.concat(boarders):visible,vehicles,mist)
  if(site){
   if(outdoors){c.save();c.clip(outdoors,'evenodd')}
   atmosphere(c,t,weather,site,view)
   if(outdoors)c.restore()
  }
  // The pond stays underfoot. Each moving layer uses its ground contact
  // to select occluding props, including the hero and their accessories.
  c.save()
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none'
  const wild=town?[]:wildlife(site,view,herdTime,weather,visible,t)
  const drawOrder=visible.concat(herd,wild.filter(o=>!o.sky),boarders)
  let catcher,receive
  for(const a of visible)if(a.id==='lang'&&a.ball){
   const b=footwork(a)
   catcher=a.ball.friend;receive=b.receive
   drawOrder.push({football:b,x:b.x,y:b.ground+.2})
  }
  drawOrder.sort((a,b)=>a.y-b.y)
  const giftHands=new Map()
  for(const o of drawOrder){
   if(o.passenger){
    depth.paint(c,o.feet,o.x,o.y-78,132,135,ctx=>drawPassenger(ctx,o,t,weather))
    continue
   }
   if(o.wild){
    const y=o.fy??o.y
    const elk=o.kind==='moose'
    depth.paint(c,o.y,o.x,y-(elk?82*o.k:71),elk?146*o.k:154,elk?119*o.k:132,ctx=>drawWild(ctx,o,herdTime))
    continue
   }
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
   const pos=position(o),fishing=o.activity==='fishing'?model.life.fishing(o):null
   const knob=o.activity==='observing'&&model.points.find(p=>p.scope)?.scope.knob
   const scope=knob?{x:(knob.x-pos.x)/scaleFor(o),y:(knob.y-pos.y)/scaleFor(o),age:model.life.activityAge(o)}:null
   // The cast can reach two hundred units beyond the resident's feet.
   const reach=fishing?74:0
   depth.paint(c,o.y,pos.x-reach,pos.y-69,117+reach,umbrellas.has(o)?130:114,ctx=>{
    const {at,oval}=pen(ctx)
    at(pos.x,pos.y,()=>{
     if(pos.sit){
      const q=pos.sit.q,k=scaleFor(o)
      ctx.save()
      ctx.globalAlpha*=1-q
      oval(0,0,30*k,7*k,'#60492c26')
      ctx.restore()
      ctx.save()
      ctx.globalAlpha*=q
      oval(0,-pos.hip,26*k,4.2*k,'#64391439')
      ctx.restore()
     }
     if(!pos.sit&&!pos.soak?.wet&&o===a&&!model.postcard&&!(model.hide||model.desktop)&&model.settings.marker){
      const j=Math.sin(t*2.4)*1.4
      oval(0,-1,39+j,11+j/2,'#ffec9a33','#fffbde',1.9)
     }
     gesture(ctx,o,t,meeting,options=>animal(ctx,o,t,{
      ...options,fishing,scope,sit:pos.sit,cord:cords.get(o),
      noShadow:!!pos.sit||pos.bed>.15,bath:pos.bath,soak:pos.soak,perch:pos.perch,remaining:o.activity?model.life.remaining(o):undefined,receive:o.id===catcher?receive:undefined,season,weather:weather.kind,look,umbrellaSide:umbrellas.get(o),stride:steps.get(o),happy:o.action.includes('眯起'),
      onGiftHand:o.species==='human'&&meeting?.item?hand=>giftHands.set(o,hand):null
     }))
     if(pos.bed)hammockRim(ctx,pos)
     if(pos.soak)bathSurface(ctx,t,o,pos.soak,weather.daylight)
     else if(pos.bath)ripples(ctx,o,t,pos.bath)
     if(!pos.soak?.changed)seasonal.props(o,t,ctx)
    })
   })
   if(meeting?.item&&o.action==='送出小礼物')airborne.push(()=>passGift(c,o,t,meeting,depth,freeHand,giftHands))
  }
  for(let drawItem of airborne)drawItem()
  for(const bird of wild)if(bird.sky)drawWild(c,bird,herdTime)
  if(town&&right>5090)flyingGulls(c,model.life.actors)
  c.restore()
  model.surprises?.draw(c,real,depth,weather)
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
   const bed=q.plot&&model.farm?.find(q.plot),job=bed&&model.life.fieldStatus?.(bed)
   const seat=model.life.seatAction?.(model.hero(),q)
   const label=seat?(seat.blocked?seat.label:q.name+' · '+seat.label):job?q.name+(job.phase==='picking'?' · 采收中':job.phase==='watering'?' · 浇水中':' · 已托付'):bed&&model.farm.ready(bed)?q.name+' · 可采收':
    q.type==='scope'?model.life.scopeAction(model.hero()).label:q.kind==='angling'?model.life.pierAction(model.hero()).label:q.spa?bathLabel(model,q):q.kind==='market'&&model.farm?.stock()?q.name+' · 面包 '+model.farm.stock()+' 份':q.name
   const dock=q.kind==='angling',bw=label.length*14+26,x=dock?q.x+50:q.baseX??q.x
   let y=dock?q.y-64-26*bs:(q.baseY??q.y-19)-(shapes[q.type]?.[1]||37)*(q.k||1)-26*bs
   if(seat)for(const rider of visible)if(rider.seat?.place===q.id)y=Math.min(y,crown(rider)-29*bs)
   bubbles.push({x,y,bw:bw*bs})
   at(x,y,()=>{box(-bw/2,-15,bw,30,12,'#fff9e9',INK,1.7);txt(label,0,0,13.5,INK)},bs)
  }
  function bathLabel(m,q){
   if(m.hero().activity==='bath')return q.name+' · 上岸'
   if(weather.kind==='storm')return '雷雨时暂不开放'
   const n=visible.filter(a=>a.activity==='bath').length
   const verb=m.hero().species==='human'?'泡温泉':'泡爪子'
   return (n>=2?'在池边等候':verb)+' · '+n+'/2'
  }
  function crown(p){
   const q=position(p)
   return q.y-(q.perch>.85?58:visualHeight(p))-(umbrellas.has(p)?(p.id==='baker'?50:60):0)
  }
  for(let p of visible){
   const hint=p===hover&&!model.desktop&&!model.hide
   const exit=hint&&p===a&&p.seat
   const msg=exit?p.name+' · '+(p.activity==='swing-seat'?'下来':'起身'):p.bubble||(hint?p.name:'')
   if(!msg||faceBlocked(p)||!model.settings.speech&&p!==hover||p.x<left||p.x>right)continue
   const bw=msg.length*15.5+25,hw=bw*bs*.5
   const chat=model.life.meeting?.(p),other=chat?.partner
   // Reserve the other line's space even before it appears and after it fades.
   const partnerChars=chat?.partnerChars ?? other?.bubble?.length
   let x=position(p).x,y=crown(p)-29*bs+Math.sin(t*2)*1.6
   if(other && partnerChars && p.bubble){
    const dx=x-other.x,gap=(bw+partnerChars*15.5+31)*bs/2-Math.abs(dx)
    x+=Math.sign(dx)*clamp(gap/2,0,hw-14*bs)
   }
   x=clamp(x,left+hw+2*bs,right-hw-2*bs)
   const tail=(position(p).x-x)/bs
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
  for(let i=model.effects.length-1;i>=0;i--)if(stamp-model.effects[i].start>=1700)model.effects.splice(i,1)
 }
 const entranceAt=p=>doorstep(depth.objectAt(p.x,p.y))
 return {draw,enter,resize,needsResize:()=>el.clientWidth!==width||el.clientHeight!==height,hit,point,pointer,placeAt,toss,pan,recenter,entranceAt,visit,objectAt:p=>depth.objectAt(p.x,p.y)}
}
