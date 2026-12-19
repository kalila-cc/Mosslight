const {root, artifact} = require('../paths.cjs')
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const bundle=buildSync({bundle:true,write:false,stdin:{resolveDir:root,contents:`
 import {createWorld} from './src/render/world.js'
 import {people} from './src/simulation/data.js'
 const positions=[[553,1817,1,.2],[602,1857,.2,1],[533,1903,-1,.15]]
 const shots=positions.map(([x,y,dx,dy])=>{
  const el=document.body.appendChild(document.createElement('canvas'))
  const cat={...people[0],moving:true,state:'walk',action:'',dir:Math.sign(dx)}
  const model={view:{x:554,y:1743},hero:()=>cat,life:{actors:[cat]},settings:{zoom:2.45,marker:false,speech:false},effects:[],sky:{kind:'clear',dusk:0}}
  Object.assign(cat,{x,y})
  return daylight=>{
   model.sky.daylight=daylight
   const scene=createWorld(el,model)
   for(let i=3;i>=0;i--){
    cat.x=x-4*i*dx;cat.y=y-4*i*dy
    scene.draw(.1,1500-i*100)
   }
  }
 })
 window.render=daylight=>shots.forEach(draw=>draw(daylight))
`}}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage({viewport:{width:1092,height:396},deviceScaleFactor:2})
  await page.setContent('<style>body{margin:0;display:flex;gap:6px;background:#fff7e9}canvas{width:360px;height:396px;flex:none}</style><body></body>')
  await page.addScriptTag({content:bundle})
  for(const daylight of [1,0]){
   await page.evaluate(v=>window.render(v),daylight)
   const prefix=process.argv.includes('--before')?'before-':''
   await page.screenshot({path:artifact(prefix+(daylight?'pond-day.png':'pond-night.png'))})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
