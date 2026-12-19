// Reproducible, real-time gameplay from a private summer scene.
// The camera moves independently. The residents make their own decisions.
const fs=require('node:fs')
const {render,output,ffmpegPath,encode}=require('./common.cjs')
const fps=24, seconds=35
const contents=`
import '../simulation/life.js'
import {people,places,blocks} from '../simulation/data.js'
import {createWorld} from '../render/world.js'
const canvas=document.querySelector('canvas')
document.body.style.margin=0
canvas.style='width:100vw;height:100vh;display:block'
const now=Date.UTC(2026,5,15,3)
const players=[['lang',5150,1482],['mochi',5260,1483]].map(([id,x,y])=>({...people.find(p=>p.id===id),x,y}))
const initial=window.TownLife.create({people:players,places,blocks,now}).serialize()
for(const p of initial.residents){p.brain.opening=0;p.brain.wait=p.id==='lang'?1:5}
const life=window.TownLife.create({people:players,places,blocks,now,saved:{...initial,seed:8*36733001}})
const m={life,hero:()=>life.actors[1],points:places,effects:[],settings:{zoom:2.66,speech:true,marker:false},
 sky:{kind:'clear',hour:11,dusk:0,daylight:1},season:'summer',view:{x:5204,y:1435}}
const scene=createWorld(canvas,m)
function ease(v){
 const x=Math.max(0,Math.min(1,v))
 return x*x*(3-2*x)
}
window.langFrame=([i,fps,still])=>{
 const t=i/fps,walk=ease((t-9)/13),bay=ease((t-21.8)/5.3),wide=ease((t-28)/7)
 m.view.x=5204+walk*40+bay*155-wide*104
 m.view.y=1435+walk*174+bay*31-wide*113
 m.settings.zoom=2.66-walk*.44+bay*.14-wide*1.08
 life.tick(1/fps,now+t*1000,m.sky)
 scene.draw(1/fps,1000*(t+1))
 return [life.actors[0].action,canvas.toDataURL(still?'image/png':'image/jpeg',.95).split(',')[1]]
}
`
async function* frames(page){
 let last=''
 for(let i=0;i<seconds*fps;i++){
  const still=i===93
  const [action,base64]=await page.evaluate(args=>langFrame(args),[i,fps,still])
  if(last!==action)console.log((i/fps).toFixed(2),last=action)
  let data=Buffer.from(base64,'base64')
  if(still){
   fs.writeFileSync(output('阿浪与糯米.png'),data)
   data=Buffer.from(await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]),'base64')
  }
  yield data
 }
}
render({contents,viewport:{width:1440,height:840}},async page=>{
 await encode(ffmpegPath(),['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-',
  '-i',require.resolve('../../src/audio/music/summer-day.ogg'),'-t',String(seconds),
  '-af','afade=t=in:d=1,afade=t=out:st=32:d=3','-c:a','aac','-b:a','160k',
  '-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',output('阿浪与贝壳湾.mp4')],frames(page))
}).catch(e=>{console.error(e);process.exitCode=1})
