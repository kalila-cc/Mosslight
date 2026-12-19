import {dune} from './simulation/coast.js'
import {createMusic,musicPeriod} from './audio/player.js'
import {seasonNames,seasonSetting,localSeason} from './simulation/seasons.js'
import {createFarm} from './simulation/farm.js'
import {meadow} from './simulation/east.js'
import {bindPan} from './ui/pan.js'
import {takePostcard} from './ui/postcard.js'
import {people,places,blocks,areaAt} from './simulation/data.js'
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
 let m,scene,pan,covered=false,savedAt=0,updateAt=0,toastEnd=0,switchAt=0,lastLife=0,lastDraw=0,lastCheck=0
 let interaction=false
 const harvests=[]
 const music=createMusic(status=>{
  m.musicStatus=status
  if(m.panel==='settings')notify()
  else if(status==='error')toast('音乐没能加载，打开小镇设置可以重试')
 })
 function syncMusic(){
  music.sync(m.season,m.musicPeriod,m.settings.music)
 }
 const volume=v=>Number.isFinite(v)?clamp(Math.round(v),0,100):0
 function notify(){
  if(!m)return
  if(m.panel!=='season')m.seasonPreview=null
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
  m.sky={...sky,hour:new Date(when).getHours(),season:m.season}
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
  toast(value==='auto'?'已恢复自动换季 · '+seasonNames[m.season]:'小镇换上了'+seasonNames[m.season]+'的模样',2200)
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
  m.life.tick(Math.max(0,(real-lastLife)/1000),real,m.sky);lastLife=real
  finishHarvests()
  m.panel='';m.tool=''
  toast(m.manual?'小镇已调到 '+String(hour).padStart(2,'0')+' 点，时间继续流动':'已恢复系统时间',2200)
 }
 function save(){
  if(!m?.life)return
  stampNotes()
  const json=JSON.stringify({version:1,settings:m.settings,hero:m.id,life:m.life.serialize(),garden:m.garden,farm:m.farm.serialize(),surprises:m.surprises?.serialize()})
  try{localStorage.setItem(key,json);if(!host&&m.saveError){m.saveError=false;notify()}}
  catch{if(!host){m.saveError=true;notify()}}
  post('save',json);savedAt=Date.now()
 }
 function toast(t,d=2450){m.notice=t;toastEnd=Date.now()+d;notify()}
 function panel(name){
  pan?.finish()
  m.panel=m.panel===name?'':name;m.inviteError='';m.tool='';m.hide=false;m.notice='';notify()
 }
 function config(k,v){
  if(k==='season')return setSeason(v)
  m.settings[k]=v
  if(k==='music'){
   m.settings.music=volume(v)
   if(m.settings.music)m.settings.musicLast=m.settings.music
   syncMusic()
  }
  if(k==='mode')m.weather.setMode(v)
  if(k==='coords')m.weather.setCoords(v)
  if(k==='auto')switchAt=Date.now()
  if(k==='desktopButton')m.deck=false
  if(k==='zoom')m.settings.zoom=clamp(v,MIN_ZOOM,MAX_ZOOM)
  notify();save()
 }
 // Window and desktop use the same zoom curve and keep their current camera target.
 function wheelZoom(deltaY){
  if(!Number.isFinite(deltaY)||!deltaY||m.panel)return
  const zoom=clamp(m.settings.zoom*Math.exp(-deltaY*.0012),MIN_ZOOM,MAX_ZOOM)
  if(zoom===m.settings.zoom)return
  m.settings.zoom=zoom
  notify()
 }
 function wide(){
  const z=m.settings.zoom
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
  const message=m.life.unavailable(m.hero())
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
  pan.finish();scene.recenter()
  m.id=id;m.tool='';m.panel='';m.notice='';switchAt=Date.now()
  if(!auto&&!m.desktop&&!m.hide)toast('正在跟随'+m.hero().name,1550)
  save();notify()
 }
 function random(auto=false,group=m.life.actors){
  const choices=group.filter(a=>a.id!==m.id)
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
 function addNote(text,id){
  m.life.journal.unshift({time:Date.now(),text,ids:[id]});if(m.life.journal.length>80)m.life.journal.length=80
 }
 function crowded(p){
  return p.x<465||p.y<415||p.x>dune(p.y)-44||p.y>2155||blocks.some(b=>p.x>b.x-10&&p.y>b.y-12&&p.x<b.x+b.w+10&&p.y<b.y+b.h+12)
  ||m.garden.some(g=>Math.hypot(g.x-p.x,g.y-p.y)<54)||places.some(g=>Math.hypot(g.x-p.x,g.y-28-p.y)<46)
 }
 function plant(p){
  if(crowded(p)){
   toast('这里有点挤，找块空地吧');return
  }
  if(m.garden.length>=24){toast('小镇已经种下了 24 丛花');m.tool='';return}
  const g={x:p.x,y:p.y,time:Date.now(),color:Math.floor(Math.random()*4),id:'g'+Date.now(),owner:m.id,bloom:false}
  m.garden.push(g);m.tool='';m.effects.push({...g,kind:'spark',start:performance.now()})
  addNote('你在'+areaAt(g)+'为'+m.hero().name+'种下了一颗花籽。',m.id)
  toast('种下啦，约 3 分钟后开花');save()
 }
 function checkFarm(now){
  const {queued,ripe}=m.farm.tick(now,m.sky)
  if(queued?.length)addNote('阿葵记下了今天要收的菜，有'+queued.join('、')+'。','farmer')
  if(ripe.length)addNote('风车菜园的'+ripe.join('、')+'熟了，等着采收。','farmer')
 }
 // Publish receipts after the simulation step, so the saved stock, worker and
 // next job always come from the same instant, including offline catch-up.
 function finishHarvests(){
  if(!harvests.length)return
  for(const {b,amount,extra,actor} of harvests){
   const who=actor.id==='farmer'?'阿葵':actor.name
   addNote(who+'收了 '+amount+' 份'+b.name+'，又在田里撒下了种子。'+(extra?'多出的 '+extra+' 份分给了邻居。':''),actor.id)
   m.fieldReceipt={id:b.id,text:who+'收好了'+b.name+'，新种子也播下了。'}
   m.effects.push({x:b.x,y:b.y-62,kind:'heart',start:performance.now()})
  }
  harvests.length=0
  if(!m.panel&&!m.hide&&!m.tool&&(!m.desktop||m.deck))toast(m.fieldReceipt.text)
  save()
 }
 function tend(id){
  const f=m.farm,b=f.find(id)
  if(!b)return
  checkFarm(Date.now())
  if(f.ready(b)){
   if(m.life.harvestPending(b))return
   m.fieldReceipt=m.life.requestHarvest(b)?null:{id,text:'暂时没人能来帮忙，稍后再试试。'}
  }else if(f.water(b)){
   m.fieldReceipt={id,text:b.name+'田浇好啦。'+(b.drinks<=3?'预计能多收一份。':'叶子上挂着小水珠。')}
   m.effects.push({x:b.x,y:b.y-62,kind:'spark',start:performance.now()})
  }else return
  notify();save()
 }
 function showFarm(id){
  m.plotId=id;m.fieldReceipt=null
  panel('fields')
 }
 function visit(x,y){
  pan.finish()
  m.panel='';m.tool='';m.notice='';m.hide=false
  if(m.settings.zoom<=.52||m.settings.zoom>1.55)m.settings.zoom=NORMAL_ZOOM
  scene.visit(x,y)
  switchAt=Date.now();notify()
 }
 function visitPlace(q){
  if(!q||!m.life.approach(m.id,q.id))return false
  if(!m.hide&&(!m.desktop||m.deck))toast(m.hero().name+'想去看看'+q.name)
  save();return true
 }
 function takeAlong(id){
  const q=m.points.find(p=>p.plot===id)
  if(visitPlace(q)){m.panel='';m.tool='';recenter()}
 }
 function flowerPoint(g){return {x:g.x,y:g.y+18,id:g.id,area:areaAt(g),kind:'flower',name:(m.byId(g.owner)?.name||'你')+'的小花丛'}}
 function checkGarden(now){
  for(const g of m.garden){
   if(g.bloom||now-g.time<180000)continue
   g.bloom=true;const point=flowerPoint(g)
   m.life.addFlower(point)
   addNote(areaAt(g)+'里，'+point.name+'开花了，路过的居民也闻到了花香。',g.owner)
   m.effects.push({...g,kind:'spark',start:performance.now()})
  }
 }
 function interact(x,y){
  if(m.panel){panel('');return}
  const a=scene.hit(x,y),p=scene.point(x,y)
  const door=scene.entranceAt(p),dest=door||p
  if(m.tool==='plant'){
   if(door)toast('这里有点挤，找块空地吧')
   else plant(p)
   return
  }
  if(m.tool){command(m.tool,dest.x,dest.y);return}
  if(a){
   if(a.id!==m.id||m.view)follow(a.id)
   else command('pet')
   return
  }
  const obj=scene.objectAt(p)
  const q=obj?.plot ? m.points.find(q=>q.plot===obj.plot) : scene.placeAt(p)
  if(obj?.type==='mill'&&!q){command('call',dest.x,dest.y);return}
  if(q?.plot&&(!m.desktop||m.deck)){showFarm(q.plot);return}
  if(visitPlace(q))return
  if(Math.abs(p.x-meadow.x)<meadow.halfWidth && Math.abs(p.y-meadow.y)<meadow.halfDepth){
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
 function keyboard(e){
  if(e.isComposing||e.repeat||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape'){if(m.panel)panel('');else if(m.tool)selectTool(m.tool);else if(m.hide)hide();else if(m.view)recenter();return}
  if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return
  const k=e.key.toLowerCase()
  if(k==='h')hide()
  else if(k==='t')panel('time')
  else if(k==='y')panel('season')
  else if(k==='f')panel('invite')
  else if(k==='m')panel('map')
  else if(k==='j')panel('journal')
  else if(k==='a')panel('animals')
  else if(k==='s')panel('settings')
  else if(m.panel)return
  else if(k==='v')wide()
  else if(k==='-'||k==='='||k==='+')config('zoom',clamp(+(m.settings.zoom*(k==='-'?.85:1/.85)).toFixed(2),MIN_ZOOM,MAX_ZOOM))
  else if(k==='home'){e.preventDefault();recenter()}
  else if(k==='p')photo()
  else if((k===' '&&e.target===document.body)||k==='r'){e.preventDefault();random()}
  else if(k>='1'&&k<='5'&&k.length===1)selectTool(toolList[+k-1][0])
 }
 function step(){
  const now=Date.now(),t=performance.now(),dt=Math.max(0,(now-lastLife)/1000)
  if(now-lastCheck>=1000||now<lastCheck){
   refreshSky(now);checkGarden(now);checkFarm(now);m.surprises.tick(now);lastCheck=now
   if(!m.view&&!m.dragging&&m.settings.auto>0&&now-switchAt>=m.settings.auto*60000&&!m.panel&&!m.tool&&!m.hero().target&&!m.hero().reaction&&!m.hero().harvest&&!m.life.invited(m.id))random(true)
  }
  const before=m.life.invited(m.id)
  m.life.tick(dt,now,m.sky);lastLife=now;finishHarvests();stampNotes()
  if(before&&!m.life.invited(m.id))switchAt=now
  if(covered||document.hidden)m.effects.length=0
  if(!covered&&!document.hidden){scene.draw(Math.min(.5,(t-lastDraw)/1000),t);lastDraw=t}
  if(m.notice&&now>toastEnd){m.notice='';notify()}
  if(now-savedAt>=15000||now<savedAt)save()
  if(now-updateAt>500||now<updateAt){if(!covered&&!m.hide&&(!m.desktop||m.deck))notify();updateAt=now}
  const hz=covered||document.hidden?1:m.desktop?Math.min(30,m.settings.fps):m.settings.fps
  setTimeout(step,Math.max(5,1000/hz-(performance.now()-t)))
 }
 function init(raw){
  if(m)return
  let fallback;try{fallback=parse(localStorage.getItem(key))}catch{}
  const primary=parse(raw), saved=(fallback?.life?.at||0)>(primary?.life?.at||0)?fallback:primary
  const settings={mode:'real',coords:null,zoom:NORMAL_ZOOM,medium:NORMAL_ZOOM,fps:30,auto:0,marker:true,
   speech:true,desktopButton:true,season:'auto',music:0,musicLast:35}
  for(const k of Object.keys(settings))settings[k]=saved?.settings?.[k]??settings[k]
  settings.season=seasonSetting(settings.season)
  settings.music=volume(settings.music)
  settings.musicLast=settings.music||volume(settings.musicLast)||35
  settings.zoom=clamp(Number(settings.zoom)||NORMAL_ZOOM,MIN_ZOOM,MAX_ZOOM)
  m={id:saved?.hero||'mochi',settings,view:null,dragging:false,manual:false,displayTime,setHour,setSeason,previewSeason,seasonPreview:null,invite,wide,desktop:false,native:!!host,deck:false,hide:false,tool:'',notice:'',panel:'',effects:[],
   retryMusic:music.retry,visit,showFarm,tend,takeAlong,realSeconds:()=>Date.now()/1000,farm:createFarm(saved?.farm,Date.now()),garden:Array.isArray(saved?.garden)?saved.garden:[],crowded,profile,photo,recenter,config,follow,random,command,panelTo:panel,selectTool,hideUI:hide,switchMode,toast,
   byId(id){return m.life.actors.find(a=>a.id===id)},hero(){return m.byId(m.id)}}
  m.points=[...places]
  m.life=window.TownLife.create({people,places:m.points,blocks,farm:m.farm,saved:saved?.life,now:Date.now(),
   onHarvest:(b,amount,extra,actor)=>harvests.push({b,amount,extra,actor}),emit:f=>m.effects.push({...f,start:performance.now()})})
  m.animals=m.life.actors.filter(a=>a.species!=='human')
  m.residents=m.life.actors.filter(a=>a.species==='human')
  if(!m.byId(m.id))m.id='mochi'
  for(let g of m.garden)if(g.bloom)m.life.addFlower(flowerPoint(g),true)
  m.weather=window.TownWeather.create({mode:settings.mode,coords:settings.coords,season:()=>m.season,onChange:()=>{if(m.weather){refreshSky();notify()}}})
  refreshSky();m.surprises=createSurprises(m,saved?.surprises)
  const now=Date.now();lastLife=switchAt=savedAt=now
  checkFarm(now);m.life.tick(0,now,m.sky);finishHarvests()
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
  window.addEventListener('pagehide',e=>{save();if(!e.persisted)music.destroy()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
  step();notify();m.weather.start();save()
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
   if(d.type==='visibility'){covered=m.clockCovered=!!d.hidden;if(covered){pan.finish();m.clockInput?.({cancel:true});m.seasonInput?.({cancel:true})}return}
   if(d.type==='mode'){pan.finish();m.desktop=d.desktop;m.deck=false;m.hide=false;m.panel='';m.tool='';m.notice='';scene.pointer(null);notify()}
   if(d.type==='interaction-failed'&&m.desktop){
    m.deck=false;m.panel='';m.tool='';notify();return
   }
   if(d.type==='command'){
    if(d.command==='save')save()
    if(d.command==='settings'){m.panel='settings';m.hide=false;notify()}
    if(d.command==='random')random()
    if(['animals','time','season','invite'].includes(d.command)){
     if(m.desktop)m.deck=true
     m.panel=d.command;m.inviteError='';m.hide=false;m.tool='';notify()
    }
   }
   if(d.type==='wheel'){
    if(!m.desktop||!m.deck||covered||![d.x,d.y,d.deltaY].every(Number.isFinite))return
    if(m.panel==='time'){m.clockInput?.(d);return}
    if(m.panel==='season'){m.seasonInput?.(d);return}
    const target=document.elementFromPoint(d.x,d.y)
    if(m.panel)target?.closest('.sheet .scroll')?.scrollBy(0,d.deltaY)
    else if(target===el)wheelZoom(d.deltaY)
    return
   }
   if(d.type==='drag'&&m.desktop&&!covered){
    if(m.panel==='time'&&m.deck)m.clockInput?.(d)
    else if(m.panel==='season'&&m.deck)m.seasonInput?.(d)
    else pan.desktop(d)
    return
   }
   if(d.type==='click'&&m.desktop){
    pan.finish()
    let element=document.elementFromPoint(d.x,d.y)
    if(element?.closest('button'))element.closest('button').click()
    else if(m.panel==='time'&&element?.closest('.sheet-time'))m.clockInput?.(d)
    else if(m.panel==='season'&&element?.closest('.sheet-season'))m.seasonInput?.(d)
    else if(m.panel)panel('')
    else if(element===el)interact(d.x,d.y)
   }
  })
  post('ready')
 }else init(null)
}
