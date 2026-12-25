import {dune} from './simulation/coast.js'
import {createLibrary} from './audio/library.js'
import {createMusic,musicPeriod} from './audio/player.js'
import {seasonNames,seasonSetting,localSeason} from './simulation/seasons.js'
import {createFarm,workerName} from './simulation/farm.js'
import {meadow} from './simulation/east.js'
import {bindPan} from './ui/pan.js'
import {takePostcard} from './ui/postcard.js'
import {soundAt} from './audio/landscape.js'
import {createNetwork} from './regions/network.js'
import {shore} from './regions/geography.js'
import {createWorld} from './render/world.js'
import {clamp} from './render/pen.js'
import {createSurprises} from './simulation/surprises.js'
export const NORMAL_ZOOM=.8,MIN_ZOOM=.4,MAX_ZOOM=2.45
const host=window.chrome?.webview, key='mosslight.play.1'
const post=(type,data)=>host?.postMessage({type,data})
const parse=s=>{try{let x=JSON.parse(s);if(x?.version===1)return x}catch{}return null}
export const toolList=[['pet','摸摸头'],['snack','喂点心'],['ball','抛皮球'],['call','唤过来'],['plant','撒花种']]
export const weatherName={clear:'晴',cloud:'多云',rain:'下雨',storm:'雷雨',snow:'落雪',fog:'有雾'}
export function launch(el,render){
 let m,scene,pan,covered=false,savedAt=0,updateAt=0,toastEnd=0,switchAt=0,lastDraw=0,lastCheck=0
 let interaction=false,lastTripLabel
 const fieldResults=[]
 const library=createLibrary(import.meta.env.MUSIC,()=>{
  if(!m?.life)return
  const ready=library.phase==='ready'
  if(ready!==m.musicReady)syncMusic()
  if(m.panel==='music'||m.panel==='settings')notify()
 })
 const music=createMusic(status=>{
  m.musicStatus=status
  if(m.panel==='settings')notify()
  else if(status==='error')toast('音乐没能加载，打开小镇设置可以重试')
 },library.read)
 // A saved volume never authorizes a download.
 function syncMusic(){
  m.musicReady=library.phase==='ready'
  m.musicVolume=m.musicReady?m.settings.music:0
  music.sync(m.season,m.musicPeriod,m.musicVolume)
  if(m.world&&m.musicVolume)music.surroundings(m.settings.ambient?soundAt(m,Date.now()):null)
 }
 const volume=v=>Number.isFinite(v)?clamp(Math.round(v),0,100):0
 function notify(){
  if(!m)return
  if(m.panel!=='season')m.seasonPreview=null
  const visit=m.life?.observation
  if(visit&&(visit.actor!==m.hero()||m.panel!==(visit.open?'scope':'')||m.tool||m.desktop&&!m.deck)){
   m.life.endScope()
   switchAt=Date.now()
  }
  const active=!!(m.desktop&&m.deck)
  if(active!==interaction){
   interaction=active
   post('interaction',active)
   if(!active)pan?.finish()
  }
  render(m)
 }
 // Calendar changes never alter the elapsed time of a walk, flower or save.
 let offset=null,lastEntry=null
 const displayTime=(real=Date.now())=>real+(offset??0)
 function refreshSky(real=Date.now()){
  const when=displayTime(real)
  const sky=m.weather.get(when)
  const local=localSeason(sky,real)
  m.autoSeason=local.season
  m.seasonSource=local.source
  m.season=m.settings.season==='auto'?m.autoSeason:m.settings.season
  const base={...sky,hour:new Date(when).getHours(),season:m.season}
  if(m.world)m.world.updateWeather(base,when,real)
  else m.sky=base
  // Refresh active surprises on a committed clock or season change, too.
  // Their lifetime and next visit still use elapsed real time.
  m.surprises?.tick(real)
  m.musicPeriod=musicPeriod(m.sky,when)
  syncMusic()
 }
 function previewSeason(value){
  // Only the renderer sees previews. Saving, meeting and farming use
  // the committed season, even while the dial is open at midnight.
  m.seasonPreview=value==null?null:seasonSetting(value)
 }
 function setSeason(value){
  if(value!==seasonSetting(value))return
  m.settings.season=value
  m.seasonPreview=null
  refreshSky()
  m.panel='';m.tool=''
  save()
  toast(value==='auto'?'已恢复自动换季 · '+seasonNames[m.season]:m.region.name+'换上了'+seasonNames[m.season]+'的模样',2200)
 }
 function stampNotes(){
  const rows=m.life?.journal
  if(!rows?.length||lastEntry===rows[0])return
  if(offset!==null)for(const entry of rows){
   if(entry===lastEntry)break
   if(entry.shownAt==null)entry.shownAt=displayTime(entry.time)
  }
  lastEntry=rows[0]
 }
 function setHour(hour){
  stampNotes()
  const real=Date.now()
  if(hour===null)offset=null
  else if(Number.isInteger(hour)&&hour>=0&&hour<24)offset=new Date(real).setHours(hour,0,0,0)-real
  else return
  m.manual=offset!==null
  refreshSky(real);lastCheck=real
  m.world.tick(real,true);
  finishFieldWork()
  m.panel='';m.tool=''
  toast(m.manual?'小镇已调到 '+String(hour).padStart(2,'0')+' 点，时间继续流动':'已恢复系统时间',2200)
 }
 function save(){
  if(!m?.life)return
  stampNotes()
  const json=JSON.stringify({version:1,settings:m.settings,hero:m.id,...m.world.serialize(),farm:m.farm.serialize(),surprises:m.surprises?.serialize()})
  try{localStorage.setItem(key,json);if(!host&&m.saveError){m.saveError=false;notify()}}
  catch{if(!host){m.saveError=true;notify()}}
  post('save',json);savedAt=Date.now()
 }
 function toast(t,d=2450){m.notice=t;toastEnd=Date.now()+d;notify()}
 function panel(name){
  if(name==='scope'&&!m.life.observation?.open)return
  pan?.finish()
  m.panel=m.panel===name?'':name;m.inviteError='';m.tool='';m.hide=false;m.notice='';notify()
 }
 // A location has its own temporary framing. Manual adjustments start at
 // the displayed magnification. An on-screen follow can keep it temporarily.
 function cameraZoom(){return m.view?.zoom??m.followZoom??m.settings.zoom}
 function setZoom(value){
  if(m.view)delete m.view.zoom
  delete m.followZoom
  m.settings.zoom=clamp(value,MIN_ZOOM,MAX_ZOOM)
 }
 function musicPanel(){
  m.musicReturn=m.panel==='settings'?'settings':''
  panel('music')
 }
 async function getMusic(){
  if(!await library.download())return
  config('music',m.settings.musicLast)
  if(m.panel==='music')panel(m.musicReturn)
  if(!m.panel)toast('四季配乐已下载')
 }
 async function removeMusic(){
  if(!await library.remove())return
  config('music',0)
  if(m.panel==='music')panel(m.musicReturn)
 }
 function config(k,v){
  if(k==='season')return setSeason(v)
  if(k==='music'&&v>0&&!m.musicReady)return musicPanel()
  m.settings[k]=v
  if(k==='music'){
   m.settings.music=volume(v)
   if(m.settings.music)m.settings.musicLast=m.settings.music
   syncMusic()
  }
  if(k==='ambient')syncMusic()
  if(k==='mode')m.weather.setMode(v)
  if(k==='coords')m.weather.setCoords(v)
  if(k==='auto')switchAt=Date.now()
  if(k==='zoom')setZoom(v)
  notify();save()
 }
 // Window and desktop use the same zoom curve and keep their current camera target.
 function wheelZoom(deltaY){
  if(!Number.isFinite(deltaY)||!deltaY||m.panel)return
  const zoom=clamp(cameraZoom()*Math.exp(-deltaY*.0012),MIN_ZOOM,MAX_ZOOM)
  if(zoom===cameraZoom())return
  setZoom(zoom)
  notify()
 }
 function wide(){
  const z=cameraZoom()
  if(z>.52)m.settings.medium=z
  config('zoom',z>.52?MIN_ZOOM:clamp(m.settings.medium||NORMAL_ZOOM,.53,MAX_ZOOM))
 }
 function invite(id){
  if(!m.byId(id)||id===m.id)return
  const result=m.life.invite(m.id,id)
  if(!result.ok){m.inviteError=result.message;notify();return}
  pan.finish();scene.recenter()
  m.inviteError='';m.tool='';m.panel='';switchAt=Date.now()
  toast(result.message,3400);save()
 }
 function photo(){
  m.tool='';m.notice='';m.postcard=takePostcard
  notify()
 }
 function recenter(){
  pan.finish()
  scene.recenter()
  switchAt=Date.now()
  notify()
 }
 function busy(){
  const message=m.life.actionBlocked(m.hero())
  if(!message)return false
  m.tool=''
  if(!m.hide&&(!m.desktop||m.deck))toast(message,2350)
  return true
 }
 function profile(id){
  if(m.byId(id)?.species!=='human')return
  m.person=id;panel('person')
 }
 function follow(id,auto=false){
  if(!m.byId(id))return
  const region=m.world.where(id)
  if(m.region.id!==region){m.world.focus(region,id);return}
  pan.finish();scene.recenter(m.byId(id))
  m.id=id;m.tool='';m.panel='';m.notice='';switchAt=Date.now()
  if(!auto&&!m.desktop&&!m.hide)toast('正在跟随'+m.hero().name,1550)
  save();notify()
 }
 function random(auto=false,group=m.life.actors){
  const choices=group.filter(a=>a.id!==m.id&&!a.journey)
  const awake=choices.filter(a=>a.state!=='sleep')
  const options=awake.length?awake:choices
  if(options.length)follow(options[Math.floor(Math.random()*options.length)].id,auto)
 }
 function command(kind,x,y){
  if(busy())return
  const hero=m.hero(),old=hero.target
  const msg=m.life.act(kind,x,y,m.id)
  if(hero.target&&old!==hero.target)scene.toss(hero)
  if(kind!=='call'||m.tool!=='call')m.tool=''
  if(!m.desktop&&!m.hide&&m.tool!=='call')toast(msg,1900)
  notify();save()
 }
 function selectTool(kind){
  if(kind!=='plant'&&m.tool!==kind&&busy())return
  if(kind==='pet'||(kind==='snack'&&m.hero().species==='human')){command(kind);return}
  m.tool=m.tool===kind?'':kind;m.notice='';notify()
 }
 function addNote(text,id,region=m.region.id){
  m.life.journal.unshift({time:Date.now(),text,ids:[id],region});if(m.life.journal.length>80)m.life.journal.length=80
 }
 function crowded(p){
  const {id,blocks}=m.region
  if(!m.life.ground().inside(p.x,p.y))return true
  if(id==='town'&&p.x>dune(p.y)-44)return true
  if(id==='isle'){
   const [l,r]=shore(p.y,1)
   if(p.x<l+245||p.x>r-260||p.y>2330||p.y<458)return true
  }
  return blocks.some(b=>p.x>b.x-10&&p.y>b.y-12&&p.x<b.x+b.w+10&&p.y<b.y+b.h+12)
   ||m.garden.some(g=>Math.hypot(g.x-p.x,g.y-p.y)<54)||m.points.some(g=>Math.hypot(g.x-p.x,g.y-28-p.y)<46)
 }
 function plant(p){
  if(crowded(p)){
   toast('这里有点挤，找块空地吧');return
  }
  if(m.garden.length>=24){toast('这里已经种下了 24 丛花');m.tool='';return}
  const g={x:p.x,y:p.y,time:Date.now(),color:Math.floor(Math.random()*4),id:'g'+Date.now(),owner:m.id,bloom:false}
  m.garden.push(g);m.tool='';m.effects.push({...g,kind:'spark',start:performance.now()})
  addNote('你在'+m.region.areaAt(g)+'为'+m.hero().name+'种下了一颗花籽。',m.id)
  toast('种下啦，约 3 分钟后开花');save()
 }
 function checkFarm(now){
  const {queued,ripe}=m.farm.tick(now,m.world.sites.town.sky)
  const worker=m.world.sites.town.life.fieldWorker()
  if(queued?.length)addNote(workerName(worker)+'记下了今天要收的菜，有'+queued.join('、')+'。',worker.id,'town')
  if(ripe.length)addNote('风车菜园的'+ripe.join('、')+'熟了，等着采收。',worker?.id||'farmer','town')
 }
 // Publish receipts after the simulation step, so the saved stock, worker and
 // next job always come from the same instant, including offline catch-up.
 function finishFieldWork(){
  if(!fieldResults.length)return
  for(const {b,amount,extra,actor,water} of fieldResults){
   const who=workerName(actor)
   if(water){
    m.fieldReceipt={id:b.id,sown:b.sown,age:m.farm.age(b),text:who+'给'+b.name+'浇好了水。'+(b.drinks<=3?'预计能多收一份。':'')}
    continue
   }
   addNote(who+'收了 '+amount+' 份'+b.name+'，又在田里撒下了种子。'+(extra?'多出的 '+extra+' 份分给了邻居。':''),actor.id,'town')
   m.fieldReceipt={id:b.id,sown:b.sown,age:m.farm.age(b),text:who+'收好了'+b.name+'，新种子也播下了。'}
   if(m.region.id==='town')m.effects.push({x:b.x,y:b.y-62,kind:'heart',start:performance.now()})
  }
  fieldResults.length=0
  if(m.region.id==='town'&&!m.panel&&!m.hide&&!m.tool&&(!m.desktop||m.deck))toast(m.fieldReceipt.text)
  save()
 }
 function tend(id){
  const f=m.farm,b=f.find(id)
  if(!b)return
  checkFarm(Date.now())
  const life=m.world.sites.town.life
  if(life.fieldStatus(b)||!f.ready(b)&&f.moist(b))return
  const ok=f.ready(b)?life.requestHarvest(b):life.requestWater(b)
  m.fieldReceipt=ok?null:{id,sown:b.sown,age:f.age(b),text:'暂时没人能来帮忙，稍后再试试。'}
  notify();save()
  return ok
 }
 function showFarm(id){
  if(m.region.id!=='town')m.world.focus('town')
  m.plotId=id;m.fieldReceipt=null
  panel('fields')
 }
 function visit(x,y,limit=MAX_ZOOM){
  pan.finish()
  m.panel='';m.tool='';m.notice='';m.hide=false
  const preferred=m.settings.zoom
  const lens=Math.min(limit,preferred<=.52||preferred>1.55?NORMAL_ZOOM:preferred)
  scene.visit(x,y)
  if(lens!==preferred)m.view.zoom=lens
  switchAt=Date.now();notify()
 }
 function visitPlace(q,side=0){
  if(!q)return false
  const a=m.hero(),show=!m.hide&&(!m.desktop||m.deck)
  if(q.type==='scope'){
   if(m.desktop&&!m.deck)return true
   const action=m.life.scopeAction(a)
   if(action.blocked||!m.life.approach(a.id,q.id)){
    if(show)toast(action.blocked?action.label:'望远镜前有点挤，等一会儿吧')
    return true
   }
   switchAt=Date.now();m.notice=''
   if(action.cancel&&show)toast('先不看了',1400)
   else notify()
   save();return true
  }
  if(q.kind==='tend' && a.species==='human'){
   const b=m.life.dryBed()
   if(b&&tend(b.id)){
    if(show)toast(workerName(m.life.fieldWorker())+(m.life.fieldStatus(b)?.phase==='night'?'明早会给':'会给')+b.name+'浇水')
   }else if(show)toast('暂时没有需要浇水的菜地')
   return true
  }
  const seat=m.life.seatAction(a,q)
  if(seat){
   const busy=seat.start&&m.life.unavailable(a)
   if(busy||seat.blocked||!m.life.approach(a.id,q.id,side)){
    if(show)toast(busy||(seat.blocked?seat.label:'座位前有点挤，等一会儿吧'))
   }else{
    const action=q.type==='swing'?'去荡秋千':q.type==='parasol'?'去伞下坐坐':q.type==='fishing'?'去湖边坐坐':'去长椅上坐坐'
    if(show)toast(seat.cancel?'取消前往':seat.exit?a.name+'准备起身了':a.name+action)
    save();notify()
   }
   return true
  }
  if(q.kind==='angling'){
   const {label,start,blocked}=m.life.pierAction(a),busy=m.life.unavailable(a)
   if(busy||blocked||!m.life.approach(a.id,q.id)){
    if(show)toast(busy||(blocked?label:'木台边有点挤，等一等吧'))
   }else{
    if(show)toast(start?a.name+label:label)
    save();notify()
   }
   return true
  }
  if(q.spa){
   const exit=a.activity==='bath',full=m.life.actors.filter(b=>b.activity==='bath').length>=2
   const busy=!exit&&(m.life.unavailable(a)||(m.sky.kind==='storm'&&'雷雨时先别下水，等天晴了再来吧'))
   if(busy||!m.life.approach(a.id,q.id)){
    if(show)toast(busy||'池边有点挤，等会儿再来吧')
    return true
   }
   if(show)toast(exit?a.name+'准备上岸了':full?'池子里坐满了，先在池边等一会儿':a.name+(a.species==='human'?'去泡温泉了':'去泡泡爪子'))
   save();notify();return true
  }
  if(!m.life.approach(a.id,q.id))return false
  if(show)toast(a.name+'想去看看'+q.name)
  save();return true
 }
 function cancelScope(){
  m.life.endScope()
  switchAt=Date.now();notify();save()
 }
 function takeAlong(id){
  const q=m.points.find(p=>p.plot===id)
  if(visitPlace(q)){m.panel='';m.tool='';recenter()}
 }
 function journey(to,guest){
  const ids=guest?[m.id,guest]:[m.id]
  if(m.world.book(to,ids)){pan.finish();scene.recenter();switchAt=Date.now();notify();save()}
 }
 function openMap(destination){
  m.destination=destination||m.region.id
  panel('world')
 }
 function observe(id){m.world.focus(id)}
 function skipRide(){m.world.skip(m.id);save();notify()}
 function cancelRide(){
  if(m.world.cancel(m.id)){toast('先在附近走走吧');save()}
 }
 function interact(x,y){
  if(m.panel){panel('');return}
  if(m.hero().journey==='ride')return
  const a=scene.hit(x,y),p=scene.point(x,y)
  const door=scene.entranceAt(p),dest=door||p
  if(m.tool==='plant'){
   if(door)toast('这里有点挤，找块空地吧')
   else plant(p)
   return
  }
  if(m.tool){command(m.tool,dest.x,dest.y);return}
  if(a){
   if(a.id===m.id&&a.seat)visitPlace(m.points.find(q=>q.id===a.seat.place))
   else if(a.id!==m.id||m.view)follow(a.id)
   else command('pet')
   return
  }
  const obj=scene.objectAt(p)
  const q=obj?.point?m.points.find(q=>q.id===obj.point):obj?.plot ? m.points.find(q=>q.plot===obj.plot) : scene.placeAt(p)
  if(q?.transport){
   openMap(m.region.id!=='town'?'town':q.transport==='rail'?'valley':'isle')
   return
  }
  if(obj?.type==='mill'&&!q){command('call',dest.x,dest.y);return}
  if(q?.plot&&(!m.desktop||m.deck)){showFarm(q.plot);return}
  if(visitPlace(q,q?.type==='bench'?Math.sign(p.x-q.baseX):0))return
  if(m.region.id==='town'&&Math.abs(p.x-meadow.x)<meadow.halfWidth && Math.abs(p.y-meadow.y)<meadow.halfDepth){
   visitPlace(m.points.find(q=>q.kind==='watch'));return
  }
  command('call',dest.x,dest.y)
 }
 function hide(){
  if(m.desktop){m.deck=!m.deck;m.tool='';m.panel=''}else {m.hide=!m.hide;m.panel='';m.tool=''}
  m.notice='';notify()
 }
 function switchMode(){
  if(host){save();post(m.desktop?'window':'desktop')}
  else hide()
 }
 // Wallpaper clicks arrive from Explorer as coordinates, without a native
 // range control gesture. Keep the slider anchored at the press, even if
 // the pointer leaves the track. Only commit the gesture once.
 function desktopZoom(d){
  if(!m.deck||m.panel!=='settings'||d.cancel)return false
  const drag=d.type==='drag',x=drag?d.startX:d.x,y=drag?d.startY:d.y
  if(![x,y,d.x].every(Number.isFinite))return false
  const track=document.elementFromPoint(x,y)?.closest('#zoom')
  if(!track)return false
  const box=track.getBoundingClientRect(),thumb=8
  const u=clamp((d.x-box.left-thumb)/Math.max(1,box.width-2*thumb))
  setZoom(Math.round((MIN_ZOOM+u*(MAX_ZOOM-MIN_ZOOM))*100)/100)
  notify()
  if(!drag||d.end)save()
  return true
 }
 function keyboard(e){
  if(e.isComposing||e.repeat||e.metaKey||e.altKey||e.ctrlKey||m.desktop&&!m.deck)return
  if(e.key==='Escape'){if(m.panel)panel('');else if(m.life.observation)cancelScope();else if(m.tool)selectTool(m.tool);else if(m.hide)hide();else if(m.view)recenter();return}
  if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return
  const k=e.key.toLowerCase()
  if(k==='h')hide()
  else if(k==='t')panel('time')
  else if(k==='y')panel('season')
  else if(k==='f')panel('invite')
  else if(k==='m')m.panel==='world'?panel(''):panel('map')
  else if(k==='w')openMap()
  else if(k==='j')panel('journal')
  else if(k==='a')panel('animals')
  else if(k==='s')panel('settings')
  else if(m.panel)return
  else if(k==='v')wide()
  else if(k==='-'||k==='='||k==='+')config('zoom',clamp(+(cameraZoom()*(k==='-'?.85:1/.85)).toFixed(2),MIN_ZOOM,MAX_ZOOM))
  else if(k==='home'){e.preventDefault();recenter()}
  else if(k==='p')photo()
  else if((k===' '&&e.target===document.body)||k==='r'){e.preventDefault();random()}
  else if(k>='1'&&k<='5'&&k.length===1)selectTool(toolList[+k-1][0])
 }
 // Map canvases and portraits have their own animation loops. WebView2
 // still considers a wallpaper visible behind a full-screen window.
 const panels=new Map()
 let sleeping=document.hidden,stepTimer,lastHz=0,nextFrame=0
 function whileVisible(start){
  panels.set(start,sleeping?null:start())
  return ()=>{panels.get(start)?.();panels.delete(start)}
 }
 function visibilityChanged(){
  const hidden=covered||document.hidden
  if(hidden===sleeping)return
  sleeping=hidden
  for(const [start,stop] of panels){
   if(sleeping)stop?.()
   panels.set(start,sleeping?null:start())
  }
  // Wake the existing loop without waiting out the 1 Hz background timer.
  if(!sleeping){
   clearTimeout(stepTimer)
   stepTimer=setTimeout(step,0)
  }
 }
 function step(){
  const now=Date.now(),t=performance.now()
  if(now-lastCheck>=1000||now<lastCheck){
   refreshSky(now);checkFarm(now);lastCheck=now
   if(!m.life.observation&&!m.hero().journey&&!m.view&&!m.dragging&&m.settings.auto>0&&now-switchAt>=m.settings.auto*60000&&!m.panel&&!m.tool&&!m.hero().target&&!m.hero().reaction&&!m.hero().harvest&&!m.hero().watering&&!m.life.invited(m.id))random(true)
  }
  const before=m.life.invited(m.id),previousJourney=m.hero().journey
  const visit=m.life.observation
  m.world.tick(now);finishFieldWork();stampNotes()
  if(visit&&!m.life.observation){
   if(m.panel==='scope')panel('')
   else if(!m.panel&&!m.tool&&!m.hide)toast(m.life.unavailable(visit.actor)||'这会儿不太方便，稍后再来吧')
  }
  if(!covered&&!document.hidden&&!m.panel&&!m.dragging&&!m.tool&&(!m.desktop||m.deck)&&
     m.life.observation?.actor===m.hero()&&m.life.enterScope())panel('scope')
  const trip=m.hero().journey&&m.world.trip(m.id,now)
  const label=trip&&[trip.stage,trip.boarding,trip.embarking,trip.waitingToLand,trip.seconds].join('/')
  if(previousJourney!==m.hero().journey){notify();save()}
  else if(label!==lastTripLabel&&trip&&!covered&&!m.hide&&(!m.desktop||m.deck)){
   // Refresh at the actual change of second, between the ordinary slow
   // updates of the wallpaper controls.
   notify();updateAt=now
  }
  lastTripLabel=label
  if(before&&!m.life.invited(m.id))switchAt=now
  if(covered||document.hidden)m.effects.length=0
  if(!covered&&!document.hidden&&(!trip?.aboard||trip.mode==='sea')&&((m.panel!=='world'&&m.panel!=='scope')||scene.needsResize())){scene.draw(Math.min(.5,(t-lastDraw)/1000),t,now);lastDraw=t}
  if(m.notice&&now>toastEnd){m.notice='';notify()}
  if(now-savedAt>=15000||now<savedAt)save()
  if(now-updateAt>500||now<updateAt){if(!covered&&!m.hide&&(!m.desktop||m.deck))notify();updateAt=now}
  const hz=covered||document.hidden?1:m.desktop?Math.min(30,m.settings.fps):m.settings.fps
  // Anchor frames to a running deadline. After a long frame or a mode
  // change, reset it so a slow transition cannot trigger a burst of steps.
  const interval=1000/hz
  if(lastHz!==hz||Math.abs(t-nextFrame)>interval*.4||hz===1)nextFrame=t
  lastHz=hz
  nextFrame+=interval
  const wait=nextFrame-performance.now()
  // Long WebView2 timers can round up to the next coarse clock tick.
  // Leave a short final timer for the target frame. No polling when hidden.
  if(hz>1&&wait>32)stepTimer=setTimeout(()=>{
   stepTimer=setTimeout(step,Math.max(1,nextFrame-performance.now()))
  },wait-21)
  else stepTimer=setTimeout(step,Math.max(5,wait))
 }
 function init(raw){
  if(m)return
  let fallback;try{fallback=parse(localStorage.getItem(key))}catch{}
  const primary=parse(raw), saved=(fallback?.life?.at||0)>(primary?.life?.at||0)?fallback:primary
  const settings={mode:'real',coords:null,zoom:NORMAL_ZOOM,medium:NORMAL_ZOOM,fps:30,auto:0,marker:true,
   speech:true,desktopButton:true,season:'auto',music:0,musicLast:35,ambient:true}
  for(const k of Object.keys(settings))settings[k]=saved?.settings?.[k]??settings[k]
  settings.season=seasonSetting(settings.season)
  settings.music=volume(settings.music)
  settings.musicLast=settings.music||volume(settings.musicLast)||35
  settings.zoom=clamp(Number(settings.zoom)||NORMAL_ZOOM,MIN_ZOOM,MAX_ZOOM)
  m={id:saved?.hero||'mochi',settings,view:null,dragging:false,manual:false,displayTime,setHour,setSeason,previewSeason,seasonPreview:null,invite,wide,desktop:false,native:!!host,deck:false,hide:false,tool:'',notice:'',panel:'',effects:[],
   library,musicPanel,getMusic,removeMusic,whileVisible,cancelScope,retryMusic:music.retry,cameraZoom,visit,showFarm,tend,takeAlong,journey,observe,openMap,skipRide,cancelRide,realSeconds:()=>Date.now()/1000,farm:createFarm(saved?.farm,Date.now()),crowded,profile,photo,recenter,config,follow,random,command,panelTo:panel,selectTool,hideUI:hide,switchMode,toast,
   byId(id){return m.world?.member(id)},hero(){return m.byId(m.id)}}
  m.weather=window.TownWeather.create({mode:settings.mode,coords:settings.coords,season:()=>m.season,onChange:()=>{if(m.weather){refreshSky();notify()}}})
  refreshSky()
  m.world=createNetwork(m,saved,{
   onHarvest:(b,amount,extra,actor)=>fieldResults.push({b,amount,extra,actor}),
   onWater:(b,actor)=>fieldResults.push({b,actor,water:true}),
   tell:toast,
   onFocus:(site,a)=>{
    pan?.finish();scene?.enter?.()
    syncMusic()
    switchAt=Date.now()
    if(!m.hide&&(!m.desktop||m.deck))toast(site.name+' · 正在跟随'+a.name,2100)
    else notify()
    save()
   },
   onBook:()=>{m.notice=''}
  })
  m.surprises=createSurprises(m,saved?.surprises)
  const now=Date.now();switchAt=savedAt=now
  checkFarm(now);m.world.tick(now,true);finishFieldWork()
  stampNotes()
  scene=createWorld(el,m)
  pan=bindPan(el,m,scene,interact,notify)
  el.addEventListener('contextmenu',e=>{e.preventDefault();pan.finish();m.tool='';m.notice='';notify()})
  el.addEventListener('wheel',e=>{
   e.preventDefault()
   if(!m.desktop)wheelZoom(e.deltaY)
  },{passive:false})
  window.addEventListener('keydown',keyboard)
  window.addEventListener('pointerdown',music.unlock,true)
  window.addEventListener('keydown',music.unlock,true)
  window.addEventListener('pagehide',e=>{save();if(!e.persisted){music.destroy();library.dispose()}})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save();visibilityChanged()})
  step();notify();m.weather.start();save();library.init()
  if(import.meta.env?.DEV)window.town=m
 }
 if(host){
  host.addEventListener('message',({data:d})=>{
   if(d.type==='load'){init(d.data);return}
   if(!m)return
   if(d.type==='save-error'||d.type==='save-ok'){
    m.saveError=d.type==='save-error'
    notify();return
   }
   if(d.type==='visibility'){
    covered=!!d.hidden
    if(covered){pan.finish();m.clockInput?.({cancel:true});m.seasonInput?.({cancel:true});m.scopeInput?.({cancel:true})}
    visibilityChanged()
    return
   }
   if(d.type==='mode'){
    pan.finish();m.desktop=d.desktop;m.deck=false;m.hide=false
    m.panel=!m.desktop&&m.locationEdit?'weather':''
    m.tool='';m.notice='';scene.pointer(null);notify()
   }
   if(d.type==='interaction-failed'&&m.desktop){
    m.deck=false;m.panel='';m.tool='';notify();return
   }
   if(d.type==='command'){
    if(d.command==='save')save()
    if(d.command==='random')random()
    if(['settings','animals','time','season','invite'].includes(d.command)){
     if(m.desktop)m.deck=true
     m.panel=d.command;m.inviteError='';m.hide=false;m.tool='';notify()
    }
   }
   if(d.type==='wheel'){
    if(!m.desktop||!m.deck||covered||![d.x,d.y,d.deltaY].every(Number.isFinite))return
    if(m.panel==='time'){m.clockInput?.(d);return}
    if(m.panel==='season'){m.seasonInput?.(d);return}
    if(m.panel==='scope'){m.scopeInput?.(d);return}
    const target=document.elementFromPoint(d.x,d.y)
    if(m.panel)target?.closest('.sheet .scroll')?.scrollBy(0,d.deltaY)
    else if(target===el)wheelZoom(d.deltaY)
    return
   }
   if(d.type==='drag'&&m.desktop&&!covered){
    if(m.panel==='time'&&m.deck)m.clockInput?.(d)
    else if(m.panel==='season'&&m.deck)m.seasonInput?.(d)
    else if(m.panel==='scope'&&m.deck)m.scopeInput?.(d)
    else if(!desktopZoom(d))pan.desktop(d)
    return
   }
   if(d.type==='click'&&m.desktop&&[d.x,d.y].every(Number.isFinite)){
    pan.finish()
    if((m.panel==='scope'||m.panel==='world')&&(!m.deck||covered))return
    if(desktopZoom(d))return
    const element=document.elementFromPoint(d.x,d.y)
    // Forward map coordinates too. A plain button.click() loses the
    // position needed to distinguish two taps on the same stretch of land.
    if(m.panel==='world'&&element?.closest('.world-print')){
     element.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:d.x,clientY:d.y,detail:1}))
    }else if(element?.closest('button'))element.closest('button').click()
    else if(m.panel==='scope'){
     if(element?.closest('.scope-lens'))m.scopeInput?.(d)
     else panel('')
    }
    else if(m.panel==='time'&&element?.closest('.sheet-time'))m.clockInput?.(d)
    else if(m.panel==='season'&&element?.closest('.sheet-season'))m.seasonInput?.(d)
    else if(m.panel){
     if(!element?.closest('.sheet,.world-page'))panel('')
    }else if(element===el)interact(d.x,d.y)
   }
  })
  post('ready')
 }else init(null)
}
