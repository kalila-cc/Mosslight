// Set in the offline HTML by scripts/media/music-preview.cjs.
const {folder,ext}=document.currentScript.dataset
const $=s=>document.querySelector(s)
const seasons=['spring','summer','autumn','winter']
const tracks=[
 {file:'day',name:'麦香小巷',parts:['尼龙弦吉他 · 单簧管','吉他 · 长笛 · 拨弦','吉他 · 大提琴 · 竖琴','吉他 · 钢琴 · 钟琴'],time:'晨间与白天'},
 {file:'evening',name:'晚风过桥',parts:['钢琴 · 长笛 · 竖琴','钢琴 · 吉他 · 单簧管','钢琴 · 长笛 · 弦乐','钢琴 · 钟琴 · 竖琴'],time:'傍晚'},
 {file:'night',name:'萤火邮局',parts:['钟琴 · 长笛 · 竖琴','钟琴 · 竖琴 · 弦乐','钟琴 · 钢琴 · 大提琴','钟琴 · 竖琴 · 钢琴'],time:'夜晚'}
]
const players=[...document.querySelectorAll('audio')]
const seek=$('#seek'),play=$('#play'),mute=$('#mute'),volume=$('#volume'),message=$('p'),loop=$('#loop')
let audio=players[0],index=0,muted=false,repeat=false,pending=0
const buttons=[...document.querySelectorAll('.seasons button')]
function season(i){
 if(Math.floor(index/3)===i)return
 const ratio=audio.ended?0:pending||audio.currentTime/audio.duration||0
 select(3*i+index%3,!audio.paused,ratio)
}
buttons.forEach((button,i)=>button.onclick=()=>season(i))
const rows=tracks.map((t,i)=>{
 const row=document.createElement('button')
 row.className='song'
 row.innerHTML='<span class="period">'+t.time+'</span><span class="info"><span class="title">'+t.name+'</span><small>'+t.parts[0]+'</small></span><svg width="25" height="25" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true"><path d="M8 6L23 3V19Q23 24 17 24C10 24 12 16 20 17V10L11 12V21Q11 26 5 26C-1 26 0 18 8 19Z"/></svg>'
 row.onclick=()=>select(index-index%3+i)
 $('nav').append(row)
 return row
})
function sync(){
 const playing=!audio.paused&&!audio.error
 play.classList.toggle('active',playing)
 play.ariaLabel=playing?'暂停':'播放'
}
function failed(){
 sync()
 message.textContent='《'+tracks[index%3].name+'》暂时无法播放，请检查本地音频文件后重试。'
}
function fade(player,target){
 cancelAnimationFrame(player.frame)
 const from=player.level||0,start=performance.now()
 function step(now){
  const mix=Math.min(1,Math.max(0,(now-start)/160))
  player.level=from+(target-from)*mix
  player.volume=player.level*volume.value/100
  if(mix<1)player.frame=requestAnimationFrame(step)
  else if(!target)player.pause()
 }
 player.frame=requestAnimationFrame(step)
}
async function start(){
 const player=audio
 message.textContent=''
 if(player.error)player.load()
 try{
  await player.play()
  if(player===audio)fade(player,1)
 }catch(e){if(player===audio&&e.name!=='AbortError')failed()}
}
function select(n,resume=true,ratio=0){
 const old=audio
 audio=players.find(p=>p!==old)
 if(old.paused)cancelAnimationFrame(old.frame)
 else fade(old,0)
 cancelAnimationFrame(audio.frame)
 audio.pause()
 audio.volume=audio.level=0
 index=(n+12)%12
 const s=Math.floor(index/3),i=index%3,t=tracks[i]
 buttons.forEach((b,k)=>b.ariaPressed=k===s)
 rows.forEach((b,k)=>{
  b.ariaPressed=k===i
  b.querySelector('small').textContent=tracks[k].parts[s]
 })
 $('#art').dataset.season=s
 document.querySelectorAll('#art>g').forEach((g,k)=>g.classList.toggle('show',k===i||k===s+3))
 $('#current').textContent=buttons[s].textContent+' · '+t.time
 $('#number').textContent=String(index+1).padStart(2,'0')+' / 12'
 document.title=t.name+' · '+buttons[s].textContent+' · 四季小镇'
 message.textContent=''
 pending=ratio
 audio.loop=repeat
 audio.preload='metadata'
 audio.src=folder+seasons[s]+'-'+t.file+ext
 audio.load()
 timeline()
 if(resume)start()
 sync()
}
const clock=t=>isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'–:––'
function timeline(){
 seek.disabled=!Number.isFinite(audio.duration)
 seek.max=seek.disabled?0:audio.duration
 seek.value=audio.currentTime
 seek.setAttribute('aria-valuetext',clock(audio.currentTime))
 $('#elapsed').textContent=clock(audio.currentTime)
 $('#duration').textContent=clock(audio.duration)
}
for(const player of players){
 player.onloadedmetadata=()=>{
  if(player===audio&&pending&&isFinite(audio.duration)){
   audio.currentTime=audio.duration*pending
   pending=0
  }
 }
 player.onended=()=>{if(player===audio&&!repeat&&index<11)select(index+1)}
 player.onerror=()=>{if(player===audio)failed()}
 player.onplay=player.onpause=sync
 player.ontimeupdate=player.ondurationchange=timeline
}
seek.oninput=()=>{audio.currentTime=+seek.value;timeline()}
function toggle(){
 if(audio.error||audio.paused)start()
 else players.forEach(player=>player.pause())
}
play.onclick=toggle
$('#restart').onclick=()=>{pending=0;audio.currentTime=0;start()}
loop.onclick=()=>{
 repeat=!repeat
 audio.loop=repeat
 loop.ariaPressed=repeat
 loop.querySelector('span').textContent=repeat?'单曲循环':'顺序播放'
}
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
function setVolume(){
 const silent=muted||!+volume.value
 mute.ariaLabel=silent?'取消静音':'静音'
 mute.classList.toggle('active',silent)
 volume.title=silent?'静音':volume.value+'%'
 for(const player of players){
  player.muted=muted
  player.volume=(player.level||0)*volume.value/100
 }
}
volume.oninput=()=>{muted=false;setVolume()}
mute.onclick=()=>{
 if(!+volume.value){volume.value=35;muted=false}
 else muted=!muted
 setVolume()
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.isComposing)return
 if(/^[1-4]$/.test(e.key))season(+e.key-1)
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
})
setVolume()
select(0,false)
