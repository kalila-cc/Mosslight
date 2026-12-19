import {musicTrack} from '../audio/player.js'
import {Atlas,Fields} from './atlas.jsx'
import React,{useLayoutEffect,useRef,useState} from 'react'
import {SeasonPanel} from './season.jsx'
import {seasonNames} from '../simulation/seasons.js'
import {ClockPanel} from './clock.jsx'
import {createRoot} from 'react-dom/client'
import {motion,AnimatePresence} from 'framer-motion'
import {MapTrifold,Shuffle,BookOpenText,GearSix,Desktop,X,CaretRight,MapPin,Clock,SunHorizon,MoonStars,ArrowClockwise,Check,PawPrint,Heart,Info,Plant,Footprints,Sparkle,EyeSlash,HandHeart,Notebook,ArrowLeft,Camera,ClockClockwise,MusicNotes,Minus,Plus} from '@phosphor-icons/react'
import {pen,INK} from '../render/pen.js'
import {animal,speciesName} from '../actors/cast.js'
import {Dock,WindowTools,FloatingTools} from './toolbar.jsx'
import {launch,weatherName,NORMAL_ZOOM,MIN_ZOOM,MAX_ZOOM} from '../game.js'
import {areaAt} from '../simulation/data.js'
const root=createRoot(document.getElementById('root'))
const fmt=n=>String(n).padStart(2,'0')
const hm=d=>fmt(d.getHours())+':'+fmt(d.getMinutes())
const title={map:'苔灯小镇 · 地图',fields:'菜园手册',animals:'换主角',invite:'约朋友',time:'小镇时间',settings:document.title+' · 设置',journal:'小镇手记',weather:'天气与晨昏',person:'居民小传',help:'游玩指南'}
const spring={type:'spring',stiffness:450,damping:33}
function Painting({what,size=36,a,night,season}){
 const ref=useRef()
 useLayoutEffect(()=>{
  const el=ref.current,c=el.getContext('2d'),{at,oval,box,path,line,star}=pen(c)
  c.clearRect(0,0,128,128)
  if(what==='face'){
   const h=a.species==='human',tall=a.species==='bun',small=a.species==='mouse'||a.species==='duck'
   at(65,h?165:small?129:tall?131:137,()=>animal(c,{...a,dir:1,state:'idle',moving:false,action:'',harvest:null,ball:null,reaction:null},.33,{portrait:true,happy:false,season}),a.id==='lang'?1.52:h?1.14:small?1.71:tall?1.15:1.4)
   return
  }
  at(64,66,()=>{
   const rainy=['rain','snow','storm'].includes(what)
   if(night){
    path('M6 -24 C-27 -28 -29 15 -3 18 Q13 21 20 6 Q-4 8 6 -24','#ffd978',INK,2.4)
    star(13,-14,7,'#d79340');star(22,-4,3.7,'#bd7f45')
   }else{
    for(let i=0;i<8;i++)at(0,-5,()=>line('M0 -16 V-21',INK,2.5),1,i*Math.PI/4)
    oval(0,-5,11.5,11.5,'#f7bf57',INK,2.4)
   }
   if(what!=='clear'){
    at(5,rainy?1:7,()=>path('M-13 9 C-27 7 -22 -6 -13 -6 Q-5 -21 6 -8 Q19 -10 19 1 Q19 10 9 9Z',rainy?'#aac5cc':'#fffef3',INK,2.4))
    if(rainy)for(let x of [-8,3,14]){if(what==='snow')star(x,17,5,'#65818b');else line('M'+x+' 14 l-3 6','#638b9d',2.8)}
   }
  },what==='face'?1:2.36)
 },[what,a?.id,night,season])
 return <canvas width={128} height={128} style={{width:size,height:size}} ref={ref}/>
}
function Face({a,size=50,season}){return <span className="face" style={{width:size,height:size}}><Painting season={season} a={a} what="face" size={size}/></span>}
function Button({label,icon:Icon,click,children,extra=''}){return <button className={'button '+extra} onClick={click} title={label} aria-label={label}>{Icon&&<Icon size={23} weight="bold"/>}{children}</button>}
function SeasonMark({value,size=30}){
 const colours={spring:'#efa899',summer:'#91b77a',autumn:'#df8853',winter:'#8ab9c9'}
 const tone=colours[value]
 return <svg aria-hidden="true" width={size} height={size} viewBox="-18 -18 36 36" fill={tone} stroke="#664936" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
  {value==='spring'?<>
   <path d="M0 -4 C-9 -16 8 -20 5 -6 C16 -13 18 5 6 3 C15 15 -3 18 -2 7 C-14 15 -18 0 -7 0 C-17 -8 -6 -15 0 -4Z"/>
   <circle r="3.6" fill="#ffe491"/>
  </>:value==='summer'?<>
   <path d="M-9 10 Q-16 -6 -4 -8 Q6 -10 12 -14 Q15 12 -9 10Z"/>
   <path d="M-13 14 Q-6 5 5 -5 M-2 3 L-4 -4 M-6 6 L4 6" fill="none"/>
  </>:value==='autumn'?<>
   <path d="M0 -15 L4 -7 8 -10 7 -3 14 -5 11 0 15 2 6 6 8 10 0 8 -8 10 -6 6 -15 2 -11 0 -13 -5 -7 -3 -8 -10 -4 -7Z"/>
   <path d="M-1 15 Q1 10 0 -6 M0 5 L7 0 M0 5 L-7 0" fill="none"/>
  </>:<>
   {[0,60,120,180,240,300].map(a=><path key={a} d="M0 0 V-14 M-4 -10 L0 -6 4 -10" fill="none" stroke="#57849b" strokeWidth="2.4" transform={'rotate('+a+')'}/>)}
   <circle r="3.5" fill="#e7f7fc" stroke="#57849b"/>
  </>}
 </svg>
}
function SeasonLink({m}){
 return <button className="go season-link" onClick={()=>m.panelTo('season')}>
  <span className="row"><SeasonMark value={m.season} size={22}/>切换季节</span>
  <span className="row">{m.settings.season==='auto'?'自动':'固定'}　{seasonNames[m.season]}<CaretRight/></span>
 </button>
}
function HUD({m}){
 const a=m.hero(),d=new Date(m.displayTime()),s=m.sky,night=s.daylight<.4
 return <>
 <div className="sky-row">
 <button id="clock" className="surface flex items-center gap-2" onClick={()=>m.panelTo('weather')} title="时间、天气与晨昏" aria-label="天气与晨昏">
  <Painting what={s.kind} night={night} size={46}/>
  <span className="text-left"><span className="flex items-baseline gap-2"><b className="digits">{hm(d)}</b><strong className="text-[13px]">{s.mode==='random'?'随机 · ':s.status==='offline'?'离线 · ':s.status==='cached'?'上次 · ':s.locSource==='ip'?'约 ':''}{weatherName[s.kind]}{s.temp!=null?' '+Math.round(s.temp)+'°':''}</strong></span>
   <span className="date">{m.manual?'手动 · ':''}{d.getMonth()+1}月{d.getDate()}日　星期{'日一二三四五六'[d.getDay()]}</span>
  </span>
 </button>
 <button id="season" className="surface season-tab" aria-label="切换季节" title="切换季节　Y" onClick={()=>m.panelTo('season')}>
  <SeasonMark value={m.season}/><span>{seasonNames[m.season]}</span>
 </button>
 </div>
 <div className="toprow flex gap-2.5 items-center">
  <Button label="小镇地图　M" icon={MapTrifold} click={()=>m.panelTo('map')}/>
  <Button label="小镇手记　J" icon={BookOpenText} click={()=>m.panelTo('journal')}/>
  <Button label="小镇设置　S" icon={GearSix} click={()=>m.panelTo('settings')}/>
  {m.native&&<Button label="设为桌面背景" icon={Desktop} click={m.switchMode} extra="wall"><span>铺到桌面</span></Button>}
 </div>
 <WindowTools m={m}><Face season={m.season} a={a} size={60}/></WindowTools>
 </>
}
function toggleMusic(m){
 m.config('music',m.settings.music?0:m.settings.musicLast)
}
function desktopMusic(m){
 toggleMusic(m)
 m.toast(m.settings.music?musicTitles[musicTrack(m.musicPeriod)]+' · '+seasonNames[m.season]+musicPeriods[m.musicPeriod]:'音乐已关闭',1800)
}
function Setting({label,value,options,change}){return <div className="opt"><label>{label}</label><div className="seg flex">{options.map(([n,t])=><button key={n} aria-pressed={value===n} onClick={()=>change(n)}>{t}</button>)}</div></div>}
function Toggle({label,value,change}){return <div className="opt"><span>{label}</span><button role="switch" aria-label={label} aria-checked={value} className="switch" onClick={()=>change(!value)}><i/></button></div>}
function Cities({m}){
 const [results,update]=useState([]),[status,setStatus]=useState('')
 const active=useRef(null)
 useLayoutEffect(()=>()=>{active.current?.abort()},[])
 async function find(e){
  e.preventDefault()
  let q=new FormData(e.currentTarget).get('city').trim()
  if(q.length<2){setStatus('请至少输入两个字');return}
  active.current?.abort()
  const req=active.current=new AbortController(),timer=setTimeout(()=>req.abort(),8000)
  setStatus('正在查找…');update([])
  try{
   const res=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=5&language=zh&name='+encodeURIComponent(q),{signal:req.signal,referrerPolicy:'no-referrer'})
   if(!res.ok)throw Error()
   const arr=(await res.json()).results||[]
   if(active.current===req){update(arr);setStatus(arr.length?'点选相符的城市':'没有找到，试试去掉「市」字或使用拼音。')}
  }catch{if(active.current===req)setStatus('暂时查不到城市，请重试或填写坐标。')}
  finally{clearTimeout(timer)}
 }
 return <div className="py-2"><form className="flex items-end gap-2" onSubmit={find}>
  <label className="flex-1">城市名称<input name="city" maxLength={60} placeholder="输入中文或拼音" defaultValue={m.settings.coords?.city||''}/></label>
  <button type="submit" className="primary">查找</button></form>
  <p className="mt-2">{status}</p>
  {results.map(x=><button className="city" key={x.id} onClick={()=>{m.config('coords',{lat:+x.latitude.toFixed(2),lon:+x.longitude.toFixed(2),city:x.name});update([]);setStatus('已选用'+x.name)}}>
   <span>{[...new Set([x.name,x.admin1,x.country].filter(Boolean))].join(' · ')}</span><span>{x.latitude.toFixed(2)}°, {x.longitude.toFixed(2)}°</span>
  </button>)}<p className="fine mt-1">点击查找时会将地名发送至 Open-Meteo，城市数据来自 GeoNames。</p></div>
}
function Weather({m}){
 const s=m.sky,c=m.settings
 const [method,setMethod]=useState(c.mode==='real'&&c.coords?.city?'city':c.coords?'manual':'auto'),[error,err]=useState('')
 function apply(e){
  e.preventDefault()
  const fd=new FormData(e.target),la=String(fd.get('lat')).trim(),lo=String(fd.get('lon')).trim()
  if(!la||!lo||!Number.isFinite(+la)||!Number.isFinite(+lo)||Math.abs(+la)>90||Math.abs(+lo)>180){err('纬度范围为 −90 到 90，经度为 −180 到 180。');return}
  m.config('coords',{lat:+la,lon:+lo});err('坐标已保存')
 }
 return <>
 <button className="go" onClick={()=>m.panelTo('time')}><span className="row"><ClockClockwise size={21}/>调整时间</span><span className="row">{m.manual?'手动':'系统'}　{hm(new Date(m.displayTime()))}<CaretRight/></span></button>
 <SeasonLink m={m}/>
 <div className="weather-strip flex items-center gap-4"><Painting what={s.kind} night={s.daylight<.4} size={70}/><div>
 <h3>{weatherName[s.kind]}{s.temp!=null?'　'+Math.round(s.temp)+'°C':''}</h3>
 <p>{s.source}</p><p>{s.location}{s.updatedAt?'　'+hm(new Date(s.updatedAt))+' 更新':''}</p></div></div>
 <div className="flex gap-5 justify-center mt-3 mb-5 font-bold text-sm">
 <span className="row"><SunHorizon size={21} weight="duotone"/>日出 {s.sunrise}</span><span className="row"><MoonStars size={19} weight="duotone"/>日落 {s.sunset}</span></div>
 {s.isPolar&&<p>{s.isPolar==='day'?'极昼':'极夜'}</p>}
 {s.estimatedSun&&<p className="mb-3">位置暂不可用或与本机时区相差较远，晨昏按本机时间估算。</p>}
 <Setting label="天气模式" value={c.mode} options={[[ 'real','跟随现实'],['random','随机']]} change={x=>{if(x==='random'&&method==='city')setMethod(c.coords?'manual':'auto');m.config('mode',x)}}/>
 <div className="opt"><p>每次启动和每 30 分钟更新</p><button className="link row" onClick={()=>m.weather.refresh()}><ArrowClockwise size={16}/>{s.mode==='random'?'再换一次':'立即刷新'}</button></div>
 <Setting label="位置" value={method} options={[[ 'auto','自动定位'],...(s.mode==='real'?[[ 'city','搜城市']]:[]),['manual','手动坐标']]} change={x=>{setMethod(x);err('');if(x==='auto'&&c.coords)m.config('coords',null)}}/>
 {method==='city'&&s.mode==='real'&&<Cities m={m}/>}
 {method==='manual'&&<form onSubmit={apply}><div className="flex items-end gap-2 mt-3">
 <label className="flex-1">纬度<input name="lat" inputMode="decimal" placeholder="北纬为正" defaultValue={c.coords?.lat??s.lat??''}/></label>
 <label className="flex-1">经度<input name="lon" inputMode="decimal" placeholder="东经为正" defaultValue={c.coords?.lon??s.lon??''}/></label>
 <button className="primary" type="submit">应用</button></div><p>{error}</p></form>}
 <p className="fine mt-5">自动模式先读取 Windows 位置，失败时通过 country.is 按 IP 估算，代理网络可能使位置偏离。真实天气查询向 Open-Meteo 发送保留两位小数的经纬度。随机天气不联网，晨昏沿用可用坐标。</p>
 <p className="fine mt-2">天气数据 © <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>，按 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> 授权，已映射为场景天气。</p>
 </>
}
const musicTitles={day:'《麦香小巷》',evening:'《晚风过桥》',night:'《萤火邮局》'}
const musicPeriods={morning:'清晨',day:'白天',evening:'傍晚',night:'夜晚'}
function MusicSetting({m}){
 const {music=0}=m.settings, on=music>0
 const status=on?m.musicStatus:'off'
 const adjust=delta=>m.config('music',Math.min(100,Math.max(0,music+delta)))
 return <div className="opt music-setting" role="group" aria-label="背景音乐">
  <div>
   <div className="row"><MusicNotes size={18} weight="duotone"/>背景音乐
    <span className="small">{seasonNames[m.season]} · {musicPeriods[m.musicPeriod]}</span>
   </div>
   <div className="small">{musicTitles[musicTrack(m.musicPeriod)]}</div>
  </div>
  <div className="row music-controls">
   <button aria-label="降低音量" disabled={!on} onClick={()=>adjust(-5)}><Minus size={16} weight="bold"/></button>
   <output aria-label="音乐音量">{music}%</output>
   <button aria-label="提高音量" disabled={music>=100} onClick={()=>adjust(5)}><Plus size={16} weight="bold"/></button>
   <button role="switch" aria-label="背景音乐" aria-checked={on} className="switch" onClick={()=>toggleMusic(m)}><i/></button>
  </div>
  {status==='loading'&&<span className="small w-full" role="status">正在加载音乐…</span>}
  {(status==='blocked'||status==='error')&&<button className="link" onClick={()=>m.retryMusic()}>{status==='blocked'?'点击播放音乐':'音乐加载失败，点击重试'}</button>}
 </div>
}
function Settings({m}){
 const c=m.settings, set=k=>x=>m.config(k,x)
 return <>
 <button className="go" onClick={()=>m.panelTo('weather')}><span className="row"><Painting what={m.sky.kind} night={m.sky.daylight<.4} size={30}/>天气与晨昏</span><span className="row text-sm">{c.mode==='real'?'跟随现实':'随机'}<CaretRight/></span></button>
 <button className="go" onClick={()=>m.panelTo('time')}><span className="row"><ClockClockwise size={21}/>小镇时间</span><span className="row">{m.manual?'手动':'系统'}　{hm(new Date(m.displayTime()))}<CaretRight/></span></button>
 <SeasonLink m={m}/>
 <MusicSetting m={m}/>
 <Setting label="自动换主角" value={c.auto} options={[[0,'关闭'],[3,'3 分'],[10,'10 分'],[30,'30 分']]} change={set('auto')}/>
 <div className="opt"><label htmlFor="zoom">镜头远近</label><div className="row"><input type="range" min={MIN_ZOOM} max={MAX_ZOOM} step=".01" id="zoom" value={c.zoom} onChange={e=>set('zoom')(+e.target.value)}/><button className="link w-12" onClick={()=>m.config('zoom',NORMAL_ZOOM)} title="恢复默认">{Math.round(c.zoom*100)}%</button></div></div>
 <Setting label="绘制帧率" value={c.fps} options={[[15,'15'],[24,'24'],[30,'30'],[45,'45']]} change={set('fps')}/>
 <Toggle label="显示对话气泡" value={c.speech} change={set('speech')}/>
 <Toggle label="窗口中标出主角" value={c.marker} change={set('marker')}/>
 <Toggle label="在桌面右下角显示互动按钮" value={c.desktopButton} change={set('desktopButton')}/>
 <button className="go mt-3" onClick={()=>m.panelTo('help')}><span className="row"><Info size={21}/>游玩指南与快捷键</span><CaretRight/></button>
 <p className="fine mt-3">窗口或托盘退出时自动保存。桌面模式只覆盖主屏，最高 30 帧。双击系统托盘的小猫图标即可回到窗口。</p>
 </>
}
function Sketch({a,season}){
 const ref=useRef(),[frame,setFrame]=useState(0)
 useLayoutEffect(()=>{
  const c=ref.current.getContext('2d'),{at}=pen(c)
  const modes=['idle','tea','joy','eat','sleep']
  const pose=modes[frame]
  function draw(){
   c.clearRect(0,0,252,252)
   at(132,218,()=>animal(c,{...a,dir:1,moving:false,state:pose==='sleep'?'sleep':'idle',action:''},performance.now()/1000,{pose,season}),a.species==='mouse'||a.species==='duck'?2.28:1.86)
  }
  draw()
  const id=setInterval(draw,100)
  return ()=>clearInterval(id)
 },[a.id,frame,season])
 return <button onClick={()=>setFrame((frame+1)%5)} title="点一点，换个姿势" aria-label="换个姿势" className="sketch"><canvas ref={ref} width="252" height="252" /></button>
}
function Profile({m,a}){
 const info=m.life.inspect(a.id)
 return <div className="profile">
  <div className="flex items-center gap-3">{a.species==='human'?<Face season={m.season} a={a} size={62}/>:<Sketch season={m.season} key={a.id} a={a}/>}<div>
   <h3>{a.name} <span className="small">{speciesName[a.species]} · {a.trait}</span></h3>
   <p>{areaAt(a)} · {a.action}</p></div></div>
  {m.panel==='person'&&<button className="pick-link row profile-follow" onClick={()=>m.follow(a.id)}>
   <Footprints size={18} weight="fill"/>{m.id===a.id&&!m.view?'正在跟随': '跟随'}{a.name}
  </button>}
  <div className="mt-3">{a.id==='lang'&&<p>阿浪今年八岁，住在贝壳湾。每天最盼着有人来接他的球，哪怕对方只会用鼻尖顶一下。</p>}<p>{info.memory}</p>
   {info.lastGift&&<p className="row mt-1"><Sparkle size={16}/>收藏了{m.byId(info.lastGift.from)?.name||'朋友'}送的{info.lastGift.item}</p>}
   {info.favorite&&<p className="row mt-1"><MapPin weight="duotone" size={16}/>偏爱{info.favorite}</p>}
   {!!info.friends.length&&<p className="row mt-1"><Heart weight="fill" size={15} color="#bc7255"/>熟悉的朋友　{info.friends.slice(0,3).map(f=>m.byId(f.id)?.name).join('、')}</p>}
  </div>
 </div>
}
function CastPicker({m}){
 const a=m.hero(),human=a.species==='human'
 const [tab,setTab]=useState(m.panel==='invite'?'invite':human?'people':'animals')
 const invite=tab==='invite',people=tab==='people',partner=m.byId(m.life.invited(a.id))
 const choices=invite?m.life.actors:people?m.residents:m.animals
 const tap=id=>invite?m.invite(id):m.follow(id)
 const prompt=invite?'选一位朋友，和'+a.name+'见面':
  people?'点头像跟随居民，天晚了也能陪他们回家。':
  partner?a.name+'和'+partner.name+'有个约定':human?'选一只小动物，陪它去小镇逛逛。':
  m.view?'当前主角是'+a.name+'，点头像恢复跟随':'正在跟随'+a.name+'，点头像换主角'
 return <div className="picker">
 <div className="picker-head">
  <div className="seg flex" role="group" aria-label="选择角色或约朋友">
   {Object.entries({animals:'动物',people:'人物',invite:'约朋友'}).map(([key,label])=>
    <button key={key} aria-pressed={tab===key} onClick={()=>{m.inviteError='';setTab(key)}}>{label}</button>)}
  </div>
  {!invite&&<button title="随机跟随" className="link row" onClick={()=>m.random(false,choices)}><Shuffle size={17} weight="bold"/>随机跟随</button>}
 </div>
 <div className="picker-instruction">
  {people?<Footprints weight="fill" size={16}/>:<PawPrint weight="fill" size={16}/>}
  <span>{m.inviteError||prompt}</span>
 </div>
 <div className={invite?"animal-grid invite-grid":"animal-grid"}>{choices.map(o=><button key={o.id} aria-pressed={invite?o===partner:m.id===o.id} disabled={invite&&o===a}
  onClick={()=>tap(o.id)} aria-label={invite?(o===a?'当前主角'+o.name:'邀请'+o.name):'跟随'+o.name} title={o.name+' · '+o.action}>
 <Face season={m.season} a={o} size={49}/><b>{o.name}</b><small>{o===a?'当前主角':partner===o?'赴约中':o.species==='human'&&o.state==='sleep'?'在家休息':areaAt(o)}</small></button>)}</div>
 {!invite&&people===human&&(!m.desktop?<Profile m={m} a={a}/>:human&&<button className="row link mt-3" onClick={()=>m.profile(a.id)}>读{a.name}的小传<CaretRight size={14}/></button>)}
 </div>
}

function Journal({m}){
 const [filter,set]=useState(false)
 const list=m.life.journal.filter(j=>!filter||j.ids.includes(m.id))
 return <>
 <Setting label="翻看回忆" value={filter} options={[[false,'全镇'],[true,m.hero().name]]} change={set}/>
 {!list.length?<div className="py-9 text-center"><Notebook size={46} weight="duotone" className="mx-auto mb-4"/><strong>第一页还空着</strong><p className="mt-2">{m.hero().species==='human'?'跟着'+m.hero().name+'走走，等一场不期而遇。':'摸摸'+m.hero().name+'的头，或等一场不期而遇。'}</p></div>:<div className="notes">
 {list.map((j,i)=>{const d=new Date(j.shownAt??j.time),f=j.ids.map(id=>m.byId(id)).find(a=>a&&a.id!==m.id)
 return <div key={j.time+':'+i} className="note flex items-start gap-3">
 <span className="time">{d.getMonth()+1}月{d.getDate()}日<br/>{hm(d)}</span>
 <div className="flex-1"><p>{j.text}</p>{f&&f.id!==m.id&&<button className="link row mt-1" onClick={()=>m.follow(f.id)}>跟随{f.name}<CaretRight size={14}/></button>}</div>
 </div>})}</div>}
 </>
}
function Help(){return <div className="help">
 {[[PawPrint,'轮流做主角','点画面里的动物或人物就能跟随。再点主角，给小动物摸摸头，或跟居民打声招呼。点左下角人物头像读小传。想让任意两位见面，选「约朋友」。'],
 [Footprints,'一起散步','点空地唤主角过来，点长椅、花丛等请主角去看看。居民回家休息或忙着收菜时，等他们有空再约。选中「唤过来」可连续指定落点，再点一次取消。'],
 [MapTrifold,'风车菜园与铃兰牧场','按 M 打开地图，点地名看风景，点「菜园手册」浇水或请阿葵采收。菜要等她摘完才会送到菜摊，夜里托付的活儿会留到早上。点牧场里的草地，主角会去长椅旁看它们。'],
 [Footprints,'到贝壳湾走走','从地图选「贝壳湾」。点成堆的贝壳、小沙堡或阳伞，主角会过去玩。点小渡船，主角会沿着木栈桥走到船边。'],
 [Camera,'四处看看','按住左键拖动画面，松手后镜头留在原地。点「跟随」或按 Home 回到主角。滚轮调整远近，按 P 存一张明信片。'],
 [ClockClockwise,'调到喜欢的时间','按 T，拖动星标或点击表盘选好整点，再点「确认调时」。按 Esc 取消。重启后恢复系统时间。'],
 [Plant,'看四季更迭','按 Y 或点时钟旁的季节图案，转动圆盘预览风景。确认后小镇会一直保留这个季节。点「跟随定位」恢复按当地月份换季。换季不会改变天气或菜地生长进度。'],
 [Plant,'留下一点改变','点「分点心」，居民会在原地吃。给动物喂点心或抛皮球时，再点一下落点。你种下的花约 3 分钟后开放，逐渐变成居民爱去的地方。右键取消工具。'],
 [BookOpenText,'小镇记得你','相遇可能带来一份纪念物、一场约定或新朋友。手记会留下最近 80 件小事，关闭后再来还能接着走。'],
 [Desktop,'把小镇放到桌面','点「铺到桌面」。点右下角的手指图标展开互动菜单，拖动空白处移动镜头，滚轮向上拉近、向下拉远。点叉号收起后，可以框选桌面图标。双击托盘小猫回到窗口。'],
 [Clock,'快捷键','A 换主角　F 约朋友　R 随机跟随　M 地图　V 全景　Home 跟随　T 时间　Y 换季　J 手记　S 设置　H 隐藏界面　1–4 互动　5 撒花种　Esc 返回']].map(([Icon,t,p])=><div key={t} className="flex items-start gap-3"><Icon className="mt-0.5 shrink-0" size={22} weight="duotone"/><div><b>{t}</b><p>{p}</p></div></div>)}
 </div>}
function Modal({m}){
 const name=m.panel
 if(name==='season')return <SeasonPanel m={m}/>
 if(name==='time')return <ClockPanel m={m}/>
 return <motion.div className="layer" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.16}} onMouseDown={e=>{if(e.target===e.currentTarget)m.panelTo('')}}>
 <motion.section role="dialog" aria-label={title[name]} className={'sheet sheet-'+name} initial={{y:16,scale:.98}} animate={{y:0,scale:1}} transition={spring}>
  <header className="flex items-center justify-between"><h2>{title[name]}</h2>
   <button aria-label="关闭" onClick={()=>m.panelTo('')}><X size={22} weight="bold"/></button></header>
  <div className="scroll">
   {name==='map'?<Atlas m={m}/>:name==='fields'?<Fields m={m}/>:name==='animals'||name==='invite'?<CastPicker m={m}/>:name==='settings'?<Settings m={m}/>:name==='weather'?<Weather m={m}/>:name==='journal'?<Journal m={m}/>:name==='person'?<Profile m={m} a={m.byId(m.person)}/>:<Help/>}
  </div></motion.section></motion.div>
}
function UI({m}){
 const normal=!m.desktop&&!m.hide&&m.panel!=='time'&&m.panel!=='season'
 const dock=normal||m.desktop&&m.deck&&!m.panel
 const tip=m.notice||(m.tool?({snack:'把点心放在哪里？',ball:'选一个抛球的落点',call:'连续呼唤'+m.hero().name+'，再点「唤过来」结束',plant:'在空地上种一朵花'})[m.tool]:'')
 return <div className={m.desktop?'desktop':'wash'}>
  {m.saveError&&<div role="alert" className="save-alert">存档写入失败，请检查磁盘空间。小镇会自动重试。</div>}
  {normal&&<HUD m={m}/>}
  <FloatingTools m={m} normal={normal}/>
  {dock&&<Dock m={m} music={()=>desktopMusic(m)}><SeasonMark value={m.season}/></Dock>}
  <AnimatePresence>{!!tip&&dock&&!m.panel&&!m.dragging&&<motion.div key={tip} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:3}} transition={{duration:.16}} className="hint"><span>{tip}</span></motion.div>}
  {m.panel&&<Modal key={m.panel} m={m}/>}</AnimatePresence>
 </div>
}
launch(document.getElementById('town'),m=>root.render(<UI m={m}/>))
