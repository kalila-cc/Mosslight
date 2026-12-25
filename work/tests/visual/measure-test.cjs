const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const path=require('node:path')
const source=`
 import {measure} from './src/render/measure.js'
 import {routes,lanes} from './src/scenery/ground.js'
 import {railPaths} from './src/media/world-map/railMap.js'
 import {channel} from './src/media/world-map/layout.js'
 window.verifyMeasurement=()=>{
  const native=document.createElementNS('http://www.w3.org/2000/svg','path')
  const cases=[...routes,...lanes,...railPaths,channel,
   'M110 210c10 -130 45 -198.8 271 -39.2s-90 332-16 14z',
   'M.4-.8Q-5 -119.4 51 -22t-16 55l18-9 22 7h-9v1.8z',
   'm21.7,13.2 0 7 17 -15m2 31c-2 -1.1 17 23 14 52t42 -2.6',
   'M0 5Q15 0 16 4Q20 5 22 1C20 0 19 1 0 5Z',
   'M12 5 H21 V18 S17 56 71 59L20 57T27 11',
   'M12 28 A5 11 45 1 1 68 47',
   'M-40 -12 L38 -12 M-41 5 L-18 9 L31 6','M111 12l0 0']
  let delta=0,worst=0,measurements=0
  for(const d of cases){
   native.setAttribute('d',d)
   const track=measure(d)
   const a=native.getTotalLength(),b=track.getTotalLength()
   delta=Math.max(delta,Math.abs(a-b))
   const count=Math.max(7,Math.ceil(a/7))
   for(const u of [...Array.from({length:count+1},(_,i)=>i/count),.042,.927,.801,0]){
    const p=native.getPointAtLength(a*u),q=track.getPointAtLength(b*u)
    const error=Math.hypot(p.x-q.x,p.y-q.y)
    if(!Number.isFinite(error)||error>.55)throw Error(d+' @ '+u+' deviation '+error)
    worst=Math.max(error,worst);measurements++
   }
  }
  return {measurements,delta,worst}
 }
`
;(async()=>{
 const script=buildSync({stdin:{contents:source,resolveDir:path.resolve(__dirname,'../..')},bundle:true,write:false})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:script.outputFiles[0].text})
  const result=await page.evaluate(()=>verifyMeasurement())
  assert.ok(result.delta<.55)
  console.log('SVG reference measurements',result)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
