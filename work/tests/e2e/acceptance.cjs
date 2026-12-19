// Cross-feature browser tests, run against a development build. Use a clean profile
// and blocked external traffic so clock tests are independent of the network.
const {appURL, artifact} = require('../paths.cjs')
const assert=require('node:assert/strict'),{chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[]
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  await p.goto(appURL())
  await p.waitForSelector('#clock')
  const key=k=>p.keyboard.press(k),sleep=t=>p.waitForTimeout(t)
  const snap=async n=>p.screenshot({path:artifact('accept-'+n+'.png')})
  const hit=async q=>{await p.locator(q).first().click();await sleep(310)}
  const dial=p.locator('.sheet-time .time-dial[role=slider]')
  const atHour=hour=>p.locator(`.sheet-time .time-dial[aria-valuenow="${hour}"]`).waitFor()
  async function selectHour(hour,from){
   await dial.waitFor()
   await sleep(350)
   const {x,y,width,height}=await dial.boundingBox()
   const point=h=>{
    const angle=(h-12)*Math.PI/12
    return [x+width/2+.4*width*Math.sin(angle),y+height/2-.4*width*Math.cos(angle)]
   }
   if(from===undefined)await p.mouse.click(...point(hour))
   else{
    await p.mouse.move(...point(from));await p.mouse.down()
    await p.mouse.move(...point(hour),{steps:12});await p.mouse.up()
   }
   await atHour(hour)
  }
  const closed=()=>p.locator('.layer').waitFor({state:'detached'})
  async function apply(selector='.dial-confirm'){
   await p.locator('.sheet-time '+selector).click()
   await closed()
  }
  await p.evaluate(()=>{town.config('mode','random');town.config('coords',{lat:30.2,lon:120.2,city:'测试'});town.sky.kind='clear'})
  await hit('#clock');await hit('.sheet-weather button.go')
  await selectHour(11,6)
  await dial.focus();await key('ArrowRight');await atHour(12)
  assert.equal(await p.evaluate(()=>town.manual),false)
  await snap('clock')
  const kind=await p.evaluate(()=>town.sky.kind)
  await p.evaluate(()=>{
   for(const a of town.life.actors)if(a.species==='human'){
    a.state='sleep';a.action='在炉边打盹'
   }
  })
  await apply()
  assert.equal(await p.evaluate(()=>town.life.actors.filter(a=>a.species==='human'&&a.state==='sleep').length),0)
  await sleep(1180)
  let noon=await p.evaluate(()=>({hour:town.sky.hour,light:town.sky.daylight,kind:town.sky.kind,shown:new Date(town.displayTime()).getHours(),min:new Date(town.displayTime()).getMinutes(),manual:town.manual}))
  assert.equal(noon.hour,12);assert(noon.light>.9&&noon.manual);assert.equal(noon.shown,12);assert.equal(noon.min,0);assert.equal(noon.kind,kind)
  assert.equal(await p.evaluate(()=>town.settings.paper),undefined)
  const offset=()=>p.evaluate(()=>town.displayTime(0))
  const noonOffset=await offset()
  await key('t');await selectHour(18)
  assert.equal(await offset(),noonOffset)
  await key('Escape');await closed()
  assert.equal(await offset(),noonOffset)
  assert(await p.evaluate(()=>town.manual&&town.sky.hour===12))
  await key('v');await sleep(1350);await snap('wide')
  assert.equal(await p.evaluate(()=>town.settings.zoom),.4)
  await key('a');await sleep(360);await hit('[aria-label="跟随乌龙"]')
  await sleep(1700);await snap('edge')
  await key('t');await selectHour(0);await apply()
  assert.equal(await p.evaluate(()=>town.sky.hour),0);assert(await p.evaluate(()=>town.sky.daylight<.12))
  await p.reload();await p.waitForSelector('#clock')
  assert(await p.evaluate(()=>!town.manual&&Math.abs(town.displayTime()-Date.now())<90&&town.sky.hour===new Date().getHours()))
  assert.equal(await p.evaluate(()=>town.settings.zoom),.4)
  console.log('Clock drives daylight and resets on reload. Panorama retained.')
  await key('v');await sleep(450)
  await hit('.identity .shuffle');await hit('[aria-label="跟随糯米"]');await sleep(1200)
  await key('f');await sleep(380);await snap('invite')
  assert(await p.locator('[aria-label="当前主角糯米"]').isDisabled())
  await hit('[aria-label="邀请吐司"]')
  assert.equal(await p.evaluate(()=>town.life.invited(town.id)),'toast')
  await p.waitForFunction(()=>town.hero().state==='chat',null,{timeout:30000})
  await sleep(620);await snap('pair')
  assert.equal(await p.evaluate(()=>town.id),'mochi')
  assert.equal(await p.evaluate(()=>town.life.meeting(town.hero())?.partner?.id),'toast')
  assert(await p.evaluate(()=>town.life.journal.some(n=>n.ids.includes('mochi')&&n.ids.includes('toast'))))
  await key('t');await selectHour(18);await apply()
  assert.equal(await p.evaluate(()=>town.sky.hour),18)
  await key('t');await apply('.dial-sync')
  assert.equal(await p.evaluate(()=>town.manual),false)
  assert.equal(errors.length,0,errors.join('\n'))
  console.log('Pass: named pair met, memory and protagonist retained; synchronise button works.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
