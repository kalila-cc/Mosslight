const fs=require('node:fs')
const path=require('node:path')
const {render,output,ffmpegPath,encode}=require('./common.cjs')
const folder=output('regions')
fs.mkdirSync(folder,{recursive:true})
const pictures=process.argv.includes('--stills')
const video=process.argv.includes('--video')
render({entry:'regions.js',viewport:{width:1440,height:810}},async page=>{
 const {fps,per,shots,motion}=await page.evaluate(()=>window.shootList)
 if(!video)for(const [i,title] of shots.entries()){
  const frame=await page.evaluate(i=>shootStill(i),i)
  fs.writeFileSync(path.join(folder,title+'.png'),Buffer.from(frame,'base64'))
  console.log('Painted',title)
 }
 if(pictures)return
 async function* sequence(){
  for(let i=0;i<motion;i++){
   console.log('Filming',shots[i])
   for(let n=0;n<per;n++){
    const frame=await page.evaluate(args=>shootFrame(args),[i,n])
    yield Buffer.from(frame,'base64')
   }
  }
 }
 const duration=motion*per/fps
 await encode(ffmpegPath(),['-hide_banner','-loglevel','error','-y','-f','image2pipe',
  '-framerate',String(fps),'-c:v','mjpeg','-i','-','-i',require.resolve('../../src/audio/music/summer-night.ogg'),
  '-t',String(duration),'-af','afade=t=in:d=0.72,afade=t=out:st='+(duration-3.7)+':d=3.6',
  '-c:a','aac','-b:a','176k','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',
  path.join(folder,'苔灯日和 · 去海边和山里.mp4')],sequence())
 console.log('Rendered',duration,'seconds to',folder)
}).catch(error=>{console.error(error);process.exitCode=1})
