import React,{useState} from 'react'
import {DownloadSimple,ArrowClockwise,Play,Trash,Sun,SunHorizon,MoonStars} from '@phosphor-icons/react'

export const musicTitles={day:'《麦香小巷》',evening:'《晚风过桥》',night:'《萤火邮局》'}
const mb=n=>(n/1048576).toFixed(1)+' MB'
const percent=lib=>Math.min(99,Math.floor(lib.bytes/lib.total*100))

function Turntable({turning}){
 return <svg className={'record-player'+(turning?' spinning':'')} aria-hidden="true" viewBox="0 0 312 125"
  fill="none" stroke="#654934" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
  <ellipse cx="156" cy="109" rx="108" ry="8" fill="#eadda9" opacity=".48" stroke="none"/>
  <path fill="#c3d4a0" d="M94 101Q56 105 45 72Q72 71 84 92Q66 65 79 51Q100 65 94 101Z"/>
  <path d="M90 101Q66 85 55 78M93 104L81 62" stroke="#82945e" strokeWidth="1.4"/>
  <path fill="#a5cba4" d="M218 102Q231 70 259 68Q256 84 241 92Q255 83 272 92Q253 108 218 102Z"/>
  <path d="M220 104L251 76M223 104L258 93" stroke="#809464" strokeWidth="1.4"/>
  <path d="M100 102L100 111Q106 115 118 112L118 103M194 102L194 111Q199 114 211 111L211 102" fill="#b17b55"/>
  <path d="M82 80L84 98Q84 106 94 106Q151 109 219 105Q228 105 228 97L230 78" fill="#c18053"/>
  <path d="M84 72L97 38Q99 31 109 31L202 30Q213 30 215 39L229 73L230 86Q229 96 219 96Q160 100 92 97Q82 96 82 88Z" fill="#efb675"/>
  <path d="M96 39Q99 30 108 30L203 29Q213 29 216 40L229 74Q232 83 222 84Q161 88 91 85Q80 85 84 74Z" fill="#acd3bc"/>
  <path d="M91 74L101 41Q102 37 109 37L157 36" stroke="#f5f2ce" strokeWidth="3"/>
  <path d="M99 92H119M196 91H207" stroke="#ffdeb3" strokeWidth="2.7"/>
  <path d="M139 89Q142 87 167 88Q170 90 168 94L140 95Z" fill="#ffedbf" strokeWidth="1.4"/>
  <g transform="translate(143 58) scale(1 .532)">
   <circle r="41" fill="#466761" strokeWidth="3"/>
   <g stroke="#78958a" strokeWidth="1.6">
    <circle r="35"/><circle r="30"/><circle r="24"/>
   </g>
   <g className="vinyl">
    <path d="M-38 4Q-36 -22 -14 -34M36 -8Q35 11 20 26" stroke="#a4b6a1" strokeWidth="4"/>
    <circle r="17" fill="#f6d68f" strokeWidth="2.6"/>
    <path d="M-2 -3Q-10 -14 -1 -13Q3 -13 3 -6Q11 -11 12 -5Q14 -1 6 2Q13 10 6 12Q2 13 0 5Q-6 14 -10 8Q-13 4 -6 1Q-15 -5 -9 -7Z" fill="#efa38a" strokeWidth="1.7"/>
    <circle r="3" fill="#fff2ca"/>
   </g>
  </g>
  <ellipse cx="194" cy="43" rx="9" ry="5" fill="#f5be72"/>
  <path d="M194 43L190 61Q189 66 176 71" strokeWidth="6"/>
  <path d="M194 43L190 61Q189 66 176 71" stroke="#ffe1a2" strokeWidth="2.6"/>
  <path d="M174 66L182 72L172 77L164 71Z" fill="#dd8064"/>
  <ellipse cx="210" cy="74" rx="7.2" ry="4.3" fill="#fff0b9"/>
  <g strokeWidth="2">
   <path d="M62 44L58 26L76 17L80 34Q81 41 73 42Q64 41 69 35Q71 32 76 33L73 24L63 29L66 42Q67 49 59 50Q50 49 55 44Q57 42 62 44Z" fill="#eca477"/>
   <path d="M237 42L242 20Q244 28 252 31Q257 36 247 39Q250 34 244 32L241 46Q239 52 232 50Q223 47 230 43Q232 41 237 42Z" fill="#7cb9ad"/>
  </g>
  <path d="M129 6Q129 14 137 15Q129 16 127 23Q127 17 120 15Q127 14 129 6ZM276 53Q276 58 282 59Q276 60 275 66Q274 61 269 60Q275 58 276 53Z" fill="#f8cc75" stroke="#c38a46" strokeWidth="1.4"/>
  <g fill="#efb29a" stroke="none"><circle cx="29" cy="64" r="3"/><circle cx="190" cy="13" r="3"/><circle cx="287" cy="85" r="2"/></g>
 </svg>
}

export function MusicStorage({m}){
 const lib=m.library
 return <div className="music-storage">
  <span>已下载 · {mb(lib.total)}</span>
  <button className="link" onClick={m.musicPanel}>移除配乐</button>
 </div>
}

export function GetMusic({m}){
 const lib=m.library
 const hint={idle:'查看配乐 · '+mb(lib.total),checking:'查看本地配乐…',downloading:'正在下载 · '+percent(lib)+'%',
  paused:'继续下载 · '+lib.count+'/'+lib.length,error:'查看下载',removing:'正在移除…'}
 return <button className="go get-music" onClick={m.musicPanel} disabled={['checking','removing'].includes(lib.phase)}>
  <span className="row"><DownloadSimple size={19} weight="bold"/>背景音乐</span>
  <span>{hint[lib.phase]}</span>
 </button>
}

export function MusicPack({m}){
 const lib=m.library,{phase,problem,count,length,total}=lib
 const [confirm,setConfirm]=useState(false)
 const busy=phase==='downloading', removing=phase==='removing', ready=phase==='ready'
 const leave=()=>m.panelTo(m.musicReturn)
 const status=problem==='storage'?'无法读写本地配乐，请检查可用空间后再试。'
  :problem==='network'?'没能下载完整的配乐，请检查网络后再试。'
  :problem==='damaged'?'有一首配乐不完整，重新下载时会补上。'
  :busy?'下载完成后会自动播放。':phase==='paused'?'已暂停，继续时会跳过已下载的曲目。'
  :'从 GitHub 一次下载全部曲目，之后可以离线听。'
 if(ready||removing||confirm)return <div className="pack">
  <Turntable/>
  <h3>要移除本机的配乐吗？</h3>
  <p>将移除已下载的 {count} 首配乐，释放约 {mb(lib.bytes)}。<br/>小镇的存档会保留，以后还可以重新下载。</p>
  {problem==='storage'&&<p role="alert">{status}</p>}
  <div className="pack-actions">
   <button disabled={removing} onClick={confirm?()=>setConfirm(false):leave}>取消</button>
   <button disabled={removing} className="pack-delete" onClick={m.removeMusic}><Trash weight="bold" size={17}/>{removing?'正在移除…':'确认移除'}</button>
  </div>
 </div>
 const pending=phase==='checking'||busy
 return <div className="pack">
  <Turntable turning={busy}/>
  <h3>{length} 首四季配乐 · {mb(total)}</h3>
  <div className="tunes">
   {[[Sun,'清晨和白天','day'],[SunHorizon,'傍晚','evening'],[MoonStars,'夜晚','night']].map(([Icon,label,id])=>
    <div key={id}><Icon size={20} weight="duotone"/><span>{label}</span><b>{musicTitles[id]}</b></div>)}
  </div>
  {(busy||phase==='paused'||phase==='error')&&<div className="pack-progress">
   <div><span>已下载 {count} / {length} 首</span><span>{percent(lib)}%</span></div>
   <progress value={lib.bytes} max={total} aria-label="配乐下载进度"/>
  </div>}
  <p role={problem?'alert':'status'}>{status}</p>
  <div className="pack-actions">
   <button onClick={busy?lib.pause:leave}>{busy?'暂停下载':phase==='idle'?'暂不下载':'稍后再说'}</button>
   {busy?<button className="primary" onClick={leave}>在后台继续</button>
    :<button className="primary" disabled={pending} onClick={m.getMusic}>{problem?<ArrowClockwise size={17} weight="bold"/>:count?<Play size={16} weight="fill"/>:<DownloadSimple size={18} weight="bold"/>}
     {pending?'正在检查…':problem?'重试下载':count?'继续下载':'下载并播放'}</button>}
  </div>
  {!pending&&count>0&&<button className="link pack-discard" onClick={()=>setConfirm(true)}>移除已下载的配乐</button>}
 </div>
}
