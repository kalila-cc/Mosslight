// Real-time flight on the lower beach. Warm up the same game renderer so
// the two gulls depart in succession. Call Mochi over to occupy their
// former spot. The flock selects both alternative landings on its own.
const {render,output,ffmpegPath,encode}=require('./common.cjs')
const fps=30, seconds=24, lead=7
const contents=`
import {createWorld} from '../render/world.js'
import '../simulation/life.js'
import {places,people,blocks} from '../simulation/data.js'
const canvas=document.querySelector('canvas')
canvas.style='width:100vw;height:100vh;display:block'
document.body.style.margin=0
const now=Date.UTC(2026,5,15,3)
const life=window.TownLife.create({people:[{...people.find(a=>a.id==='mochi'),x:5096,y:1726}],places,blocks,now})
const hero=life.actors[0]
const model={hero:()=>hero,life,points:places,effects:[],season:'summer',
 sky:{kind:'clear',hour:11,daylight:1,dusk:0},settings:{zoom:3.4,marker:false,speech:false},
 view:{x:5392,y:1690}}
const world=createWorld(canvas,model)
function smooth(v){const u=Math.max(0,Math.min(v,1));return u*u*(3-2*u)}
window.frame=([i,fps])=>{
 const t=i/fps,pan=smooth((t-9.6)/4.04),back=smooth((t-24)/5.7)
 model.view.x=5392+pan*178-back*190
 model.view.y=1690-pan*56+back*86
 model.settings.zoom=3.4-pan*1.59+back*.43
 if(i===13*fps)life.act('call',5356,1726,hero.id)
 if(i===23*fps)life.act('snack',5356,1726,hero.id)
 if(t>=13)life.tick(1/fps,now+(t-13)*1000,model.sky)
 world.draw(1/fps,1000*(1+t))
 return canvas.toDataURL('image/jpeg',.962).split(',')[1]
}
window.warm=([lead,fps])=>{
 for(let i=0;i<lead*fps;i++)world.draw(1/fps,1000*(1+i/fps))
}
`
async function* frames(page){
 await page.evaluate(args=>warm(args),[lead,fps])
 for(let i=lead*fps;i<(lead+seconds)*fps;i++){
  const jpeg=await page.evaluate(args=>frame(args),[i,fps])
  yield Buffer.from(jpeg,'base64')
 }
}
render({contents,viewport:{width:1440,height:840}},async page=>{
 await encode(ffmpegPath(),['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-',
  '-i',require.resolve('../../src/audio/music/summer-day.ogg'),'-t',String(seconds),
  '-af','afade=t=in:d=1,afade=t=out:st=21:d=3','-c:a','aac','-b:a','160k',
  '-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',output('海鸥归岸.mp4')],frames(page))
}).catch(e=>{console.error(e);process.exitCode=1})
