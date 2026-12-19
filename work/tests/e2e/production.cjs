const {chromium}=require('playwright-core'),url=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.addInitScript(()=>{
   window.framesPainted=0
   const native=CanvasRenderingContext2D.prototype.setTransform
   CanvasRenderingContext2D.prototype.setTransform=function(...args){
    if(this.canvas.id==='town'&&args.length===6&&args[4]!==0)window.framesPainted++
    return native.apply(this,args)
   }
  })
  await p.goto(url.pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname, '../../dist/Mosslight/app/index.html'))).href)
  await p.waitForSelector('#clock',{timeout:5000})
  assert.equal(await p.title(),'苔灯日和')
  await p.waitForTimeout(900)
  assert.equal(await p.evaluate(()=>typeof window.town?.life),'undefined')
  for(const [width,height] of [[1920,1080],[2560,1440],[3840,2160],[1280,720]]){
   await p.setViewportSize({width,height})
   const timing=await p.evaluate(()=>{window.framesPainted=0;return performance.now()})
   for(const k of ['r','v','Home','1','r','v','Home']){
    await p.keyboard.press(k)
    await p.mouse.move(width*.47,height*.52)
    await p.waitForTimeout(690)
   }
   const data=await p.evaluate(start=>[innerWidth,innerHeight,document.getElementById('town').width,document.getElementById('town').height,Math.round(window.framesPainted*1000/(performance.now()-start)),JSON.parse(localStorage.getItem('mosslight.play.1')).hero],timing)
   console.log('Viewport, buffer dimensions, frames/sec, hero',data)
   assert(data[4]>2)
   assert(data[2]*data[3]<3810000)
  }
  assert.deepEqual(errors,[])
  console.log('Production build: no page errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
