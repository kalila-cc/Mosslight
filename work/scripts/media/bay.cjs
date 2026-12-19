// Record a short in-engine walk. All residents and game settings here are
// local to an isolated canvas. Only the time of day and camera are sped up.
const {render, output, ffmpegPath, encode} = require('./common.cjs')
const fps=24, seconds=17
const contents=`
import '../simulation/life.js'
import {people,places,blocks} from '../simulation/data.js'
import {createWorld} from '../render/world.js'
const canvas=document.querySelector('canvas')
document.body.style.margin=0
canvas.style='width:100vw;height:100vh;display:block'
const cast=[['mochi',5200,1412,'ferry'],['ginger',5030,1585,'sandcastle'],
 ['tea',5040,1252,'rest'],['pea',5442,1270,'shell']]
const now=new Date(2026,6,20,16).getTime()
const life=window.TownLife.create({people:cast.map(([id,x,y])=>({...people.find(p=>p.id===id),x,y})),places,blocks,now})
const m={life,hero:()=>life.actors[0],points:places,effects:[],settings:{zoom:.86,speech:true,marker:false},
 sky:{kind:'clear',hour:16,dusk:0,daylight:1},season:'summer',view:{x:5250,y:1364}}
for(const [id,x,y,kind] of cast)life.approach(id,places.find(p=>p.kind===kind&&p.area==='贝壳湾').id)
const scene=createWorld(canvas,m)
function ease(v){
 const x=Math.max(0,Math.min(1,v))
 return x*x*(3-2*x)
}
window.bayFrame=([i,fps])=>{
 const t=i/fps,close=ease((t-2)/12),dusk=ease((t-6)/9)
 m.view.x=5250+close*248;m.view.y=1364+close*7
 m.settings.zoom=.86+.21*close
 Object.assign(m.sky,{hour:16+4*dusk,daylight:1-dusk*.94,dusk:Math.sin(dusk*Math.PI)*.93})
 life.tick(1/fps,now+t*1000,m.sky)
 scene.draw(1/fps,1000*(t+1))
 if(i<2*fps)return null
 return [life.actors[0].action,canvas.toDataURL('image/jpeg',.95).split(',')[1]]
}
`
async function* frames(page){
 let action=''
 for(let i=0;i<(seconds+2)*fps;i++){
  const frame=await page.evaluate(args=>bayFrame(args),[i,fps])
  if(!frame)continue
  const [name,base64]=frame
  if(action!==name)console.log((i/fps-2).toFixed(2),action=name)
  const data=Buffer.from(base64,'base64')
  yield data
 }
}
render({contents,viewport:{width:1440,height:840}},async page=>{
 await encode(ffmpegPath(),['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-',
  '-i',require.resolve('../../src/audio/music/summer-evening.ogg'),'-t',String(seconds),
  '-af','afade=t=in:d=1,afade=t=out:st=14:d=3','-c:a','aac','-b:a','160k',
  '-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',output('贝壳湾.mp4')],frames(page))
}).catch(e=>{console.error(e);process.exitCode=1})
