import React from 'react'
import {areaAt} from '../simulation/data.js'
import {toolList} from '../game.js'

// The same painted marks are used at the desk and in the window.
const marks={
 pet:<>
  <path fill="#ef9c81" d="M6 25Q5 22 11 19C15 11 21 12 25 19Q35 25 27 31Q23 33 18 30Q8 34 6 25Z"/>
  {[[6,13,-26],[14,8,-9],[23,8,12],[30,14,25]].map(([x,y,a])=><ellipse key={x} cx={x} cy={y} rx="3.4" ry="4.7" transform={'rotate('+a+' '+x+' '+y+')'} fill="#f6b298"/>)}
  <path d="M10 25l2-2" stroke="#ffdfba"/>
 </>,
 snack:<>
  <g transform="rotate(-33 18 18)">
   <path d="M7 13C6 3 15 2 18 7Q30 2 29 14L26 25Q22 34 12 28Q7 23 7 13Z" fill="#f1935e"/>
   <path d="M18 8Q18 0 29 3Q26 9 18 8Z" fill="#98bf73"/>
   <path d="M18 8L16 3M11 14l5 1M22 18l4-1M14 22l3 1" fill="none"/>
  </g>
  <path fill="#ffd471" d="M29 20Q30 25 34 26Q30 27 29 31Q28 27 24 26Q28 25 29 20Z" stroke="#ad7139" strokeWidth="1.3"/>
 </>,
 ball:<>
  <circle cx="18" cy="18" r="14.8" fill="#fff0bb"/>
  <path fill="#e9866d" d="M4 13Q16 5 29 28Q21 35 12 31Q20 20 4 13Z"/>
  <path fill="#80bbb4" d="M12 4Q29 0 33 17Q30 23 29 28Q29 13 12 4Z"/>
  <ellipse cx="10" cy="10" rx="3.2" ry="2.1" transform="rotate(-39 10 10)" fill="#fffbee" stroke="none"/>
 </>,
 call:<>
  <ellipse cx="9" cy="31" rx="6" ry="2" stroke="none" fill="#d7b67d"/>
  <path d="M9 31L7 5" strokeWidth="3"/>
  <path d="M8 7C18 0 20 13 31 5L32 20C24 27 20 14 9 22Z" fill="#86b99b"/>
  <path d="M14 12l5 1" stroke="#fffad6"/>
  <circle cx="7" cy="5" r="3" fill="#ffca69"/>
 </>,
 plant:<>
  <path d="M8 32Q17 29 27 32M18 31V15" fill="none"/>
  <path fill="#9bc679" d="M18 28Q7 29 5 19Q16 18 18 28ZM18 29Q19 19 31 19Q29 28 18 29Z"/>
  <path fill="#ffb4a3" d="M14 7C14 1 23 0 23 7C31 6 32 15 24 15Q24 23 18 18Q10 22 12 15C3 14 5 6 14 7Z"/>
  <circle cx="18" cy="12" r="3.5" fill="#ffcf5e" strokeWidth="1.4"/>
 </>,
 hero:<>
  <path fill="#ffcb84" d="M4 22Q0 17 4 12L4 5L11 9Q15 7 18 9L24 5L24 14Q28 24 17 26Q8 28 4 22Z"/>
  <path d="M8 15v1M16 15v1M11 19l1 1 1-1" fill="none"/>
  <path fill="#ffe4bd" d="M15 22C11 7 32 6 33 21Q35 33 24 33Q13 33 15 22Z"/>
  <path fill="#ad7754" d="M15 22Q10 20 15 13Q24 6 32 14L34 22Q28 21 25 16Q22 21 15 22Z"/>
  <path d="M20 24v1m7-1v1M23 28h1" fill="none"/>
 </>,
 wave:<>
  <g transform="rotate(-22 18 18)">
   <path fill="#ffda9b" strokeWidth="1.85" d="M11 29C8 26 8 22 5 17C3 13 7 12 9 15L12 19L11 8C11 5 15 5 15 8L16 14V5C16 2 20 2 20 5V14L21 7C21 4 25 4 25 8L24 16L26 11C27 8 30 10 30 12L28 23Q27 30 23 31Q16 33 11 29Z"/>
   <path d="M12 19Q17 19 17 24" stroke="#b97945" strokeWidth="1.6"/>
   <path d="M12 29Q17 31 24 29L24 33Q18 35 12 33Z" fill="#90b9ac" strokeWidth="1.7"/>
  </g>
  <path d="M3 11Q3 7 7 5M29 7Q33 10 33 15" stroke="#ae6c35" strokeWidth="2"/>
 </>,
 bread:<>
  <g transform="rotate(-24 18 18)">
   <path fill="#e39950" d="M3 20Q3 7 18 7Q33 7 33 20Q33 29 18 29Q3 29 3 20Z"/>
   <path d="M5 20Q9 25 19 24Q29 24 31 20Q30 27 18 27Q6 27 5 20Z" fill="#ffdc95" stroke="none"/>
   <path d="M9 11Q13 13 13 17M16 9Q20 11 20 16M23 10Q26 12 26 15" stroke="#fff0bd" strokeWidth="3.1"/>
   <path d="M13 19Q15 15 11 12M20 18Q22 13 18 10M26 17Q28 14 25 11" stroke="#ad622f" strokeWidth="1.35"/>
  </g>
  <path d="M6 3Q7 7 10 8Q7 9 6 13Q5 9 2 8Q5 7 6 3Z" fill="#ffdc72" stroke="#ad7139" strokeWidth="1.35"/>
 </>,
 map:<>
  <path fill="#ffe4a7" d="M4 8L13 4L22 8L31 4L33 27L23 32L13 28L3 32Z"/>
  <path fill="#b8d19b" d="M13 4L22 8L23 32L13 28Z"/>
  <path d="M7 23Q19 15 25 23" stroke="#a76b4f" strokeDasharray="2 4" fill="none"/>
  <path fill="#ee8f72" d="M23 21C18 15 13 8 19 5Q26 1 29 8Q31 13 23 21Z"/>
  <circle cx="23" cy="10" r="2.7" fill="#fff4cf"/>
 </>,
 clock:<>
  <circle cx="18" cy="18" r="15" fill="#8cbbb6"/><circle cx="18" cy="18" r="11.5" fill="#fff5ce" strokeWidth="1.45"/>
  <path d="M18 10v9l6 3" fill="none"/><circle cx="18" cy="18" r="2.1" fill="#de7858"/>
 </>,
 wide:<>
  <circle cx="24" cy="10" r="6.4" fill="#ffce74"/>
  <path fill="#aaca90" d="M3 28L13 10Q15 7 17 10L28 28Z"/>
  <path fill="#75a99c" d="M14 29L24 16Q26 13 28 18L34 29Z"/>
  <path fill="#fff7da" d="M10 16L13 10Q15 7 17 10L21 17L17 16L15 19L13 16Z" strokeWidth="1.45"/>
 </>,
 photo:<>
  <path fill="#f4bd73" d="M3 13Q2 10 7 10H11L13 6H23L26 10H30Q33 10 33 14V26Q33 30 29 30H7Q3 30 3 26Z"/>
  <path d="M4 16H32" strokeWidth="1.4"/><circle cx="18" cy="20" r="8" fill="#ffefc8"/>
  <circle cx="18" cy="20" r="5.2" fill="#73aaa9"/><circle cx="16" cy="18" r="1.6" fill="#fff9eb" stroke="none"/>
  <path d="M27 13h2"/>
 </>,
 music:<>
  <path fill="#ea9879" d="M11 8L29 4L30 25Q30 32 22 30C15 27 20 21 26 22V12L15 15V28Q14 35 6 32Q0 27 11 25Z"/>
  <path fill="#ffd57b" stroke="#ad7139" strokeWidth="1.4" d="M5 4Q6 9 10 10Q6 11 5 16Q4 11 1 10Q4 9 5 4Z"/>
 </>,
 window:<>
  <rect x="4" y="5" width="28" height="25" rx="4" fill="#9ac2b5"/>
  <path d="M4 12H32V26Q32 30 28 30H8Q4 30 4 26Z" fill="#fff0c2"/>
  <path d="M8 9h.2M12 9h.2M22 21H13M17 17l-4 4 4 4" fill="none"/>
 </>,
 help:<>
  <path fill="#f5cf83" d="M7 4Q14 2 28 4Q31 4 31 8V30Q31 32 28 32H8Q4 32 4 28V9Q4 5 7 4Z"/>
  <path d="M5 29Q5 26 9 26H31V32H8Q5 32 5 29Z" fill="#fff5da"/>
  <path d="M10 5V26M16 11C17 5 26 8 24 13Q23 15 20 16V18M20 22v.2" fill="none"/>
 </>,
 hide:<>
  <path fill="#f3d3a0" d="M3 18Q18-1 33 18Q18 37 3 18Z"/>
  <circle cx="18" cy="18" r="7" fill="#7ca8a2"/><circle cx="16" cy="16" r="2.1" fill="#ffffeb" stroke="none"/>
  <path d="M7 31L30 6" stroke="#fff4de" strokeWidth="5"/><path d="M7 31L30 6" strokeWidth="2.8"/>
 </>,
 show:<>
  <path fill="#fff0c2" d="M3 18Q18-1 33 18Q18 37 3 18Z"/>
  <circle cx="18" cy="18" r="7" fill="#7ca8a2"/><circle cx="16" cy="16" r="2.1" fill="#ffffeb" stroke="none"/>
 </>,
 interact:<>
  <path d="M5.2 10.6L2.5 9.4M10.4 4L9.8 1.4M16 5.5L18.3 3.2" stroke="#ba7336" strokeWidth="2.3"/>
  <path d="M2 18.5Q5 18 5.7 14.6Q6.4 18 9.4 18.5Q6.4 19 5.7 22.4Q5 19 2 18.5Z" fill="#ffcd60" stroke="#b37037" strokeWidth="1.3"/>
  <g transform="rotate(-26 19 20)">
   <path fill="#ffdfb4" d="M13 29Q9 25 8 20Q7 17 9 16Q11 15 13 19L13 8Q13 5 15.6 5Q18 5 18 8L18 15Q20 12 22 15Q25 13.5 26.3 17Q30 16.5 30 20Q30 26 26 30Z"/>
   <path d="M10 21Q16 28 28.5 22Q28 26 25 29L14 28Z" fill="#f3ba8b" stroke="none"/>
   <path d="M18 15V18M22 15V18M26 17V19" strokeWidth="1.65"/>
   <path fill="#81bba8" d="M13 28Q19 26.5 26 28Q27.5 28 27 32Q20 33 12 32Q11.5 29 13 28Z"/>
   <path d="M15 30h1" stroke="#fff2c1" strokeWidth="1.6"/>
  </g>
 </>,
 close:<>
  <path fill="#ed9178" d="M18 13L25 6C28 3 34 8 30 12L23 18L30 25C33 29 28 33 25 30L18 23L11 30C7 33 3 28 6 25L13 18L6 11C3 7 8 3 12 7Z"/>
  <path d="M8 10Q8 8 10 9L13 12M25 11L27 9" stroke="#ffeaca" strokeWidth="1.8"/>
 </>,
 follow:<path d="M4 15L32 4L20 32L16 19Z" fill="#8bb9a6"/>
}
function Mark({name}){
 return <svg className="tool-art" aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="#604434" strokeWidth="2.05" strokeLinecap="round" strokeLinejoin="round">{marks[name]}</svg>
}

function Tool({name,label,title=label,click,children,...props}){
 return <button title={title} aria-label={title} onClick={click} {...props}>
  {children||<Mark name={name}/>}<span>{label}</span>
 </button>
}
function Panorama({m}){
 const wide=m.cameraZoom()<=.52
 return <Tool name="wide" label={wide?'还原':'全景'} title={m.desktop?'小镇全景':wide?'恢复镜头　V':'小镇全景　V'} click={m.wide}/>
}
function Snapshot({m}){
 return <Tool name="photo" label="留影" title={m.desktop?'存一张明信片':'存一张明信片　P'} click={m.photo}/>
}
function SwitchHero({m}){
 return <Tool name="hero" className="shuffle" label="换主角" click={()=>m.panelTo('animals')}/>
}

export function Identity({m,children}){
 const a=m.hero(),human=a.species==='human'
 return <div className="identity surface">
   <button className="hero-card" onClick={()=>human?m.profile(a.id):m.panelTo('animals')}
    title={human?'读小传':m.desktop?'正在跟随'+a.name+' · 换主角':'换主角　A'} aria-label={human?'读'+a.name+'的小传':'选择跟随的主角'}>
    {children}
    <span className="hero-details">
     <span className="hero-name"><b>{a.name}</b><span className="place">{(m.region?.areaAt||areaAt)(a)}</span></span>
     <span className="desc truncate">{human&&a.state==='sleep'?'在家休息':a.action}</span>
    </span>
   </button>
   {!m.desktop&&<SwitchHero m={m}/>}
  </div>
}
export function WindowTools({m,children}){
 return <>
  <Identity m={m}>{children}</Identity>
  <div className="bottom-right surface" role="group" aria-label="窗口工具">
   <Tool name="help" label="指南" title="游玩指南" click={()=>m.panelTo('help')}/>
   <Panorama m={m}/>
   <Snapshot m={m}/>
   <Tool name="hide" label="隐藏" title="隐藏界面　H" click={m.hideUI}/>
  </div>
 </>
}

const residentTools={pet:['wave','打招呼'],snack:['bread','分点心']}
export function Dock({m,music,children}){
 const human=m.hero().species==='human'
 return <div className="dock surface" role="group" aria-label="互动工具">
  {m.desktop&&<SwitchHero m={m}/>}
  {toolList.map(([key,name],i)=>{
   const [icon,label]=human&&residentTools[key]||[key,name]
   return <Tool key={key} name={icon} title={label+'　'+(i+1)} label={label} aria-pressed={m.tool===key} click={()=>m.selectTool(key)}/>
  })}
  {m.desktop&&<>
   <Tool name="map" label="地图" title={m.region.id==='town'?'小镇地图':'本地地图'} click={()=>m.panelTo('map')}/>
   <Tool name="clock" label="调时间" title="小镇时间" click={()=>m.panelTo('time')}/>
   <Tool label="换季节" title="切换季节" click={()=>m.panelTo('season')}>{children}</Tool>
   <Panorama m={m}/>
   <Tool name="music" label="音乐" title="背景音乐" role={m.musicReady?'switch':undefined} aria-checked={m.musicReady?m.musicVolume>0:undefined} click={music}/>
   <Snapshot m={m}/>
   <Tool name="window" label="回窗口" title="回到窗口" click={m.switchMode}/>
  </>}
 </div>
}

export function FloatingTools({m,normal}){
 const toggleMark=m.deck?'close':'interact'
 return <>
  {m.view&&!m.panel&&(normal||m.desktop&&(m.settings.desktopButton||m.deck))&&
   <button className="surface follow-back" title={m.desktop?'回到主角':'回到主角　Home'} onClick={m.recenter}>
    <Mark name="follow"/>跟随{m.hero().name}
   </button>}
  {m.desktop&&m.panel!=='time'&&m.panel!=='season'&&(m.settings.desktopButton||m.deck)&&
   <button className="button desktop-paw" aria-label="桌面互动" aria-expanded={!!m.deck} title={m.deck?'收起互动菜单':'展开互动菜单'} onClick={m.hideUI}>
    <Mark key={toggleMark} name={toggleMark}/>
   </button>}
  {!m.desktop&&m.hide&&<button className="button show-ui" title="显示界面　H" aria-label="显示界面　H" onClick={m.hideUI}><Mark name="show"/></button>}
 </>
}
