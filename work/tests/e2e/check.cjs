const {appURL, artifact} = require('../paths.cjs')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
 const ctx=await b.newContext({viewport:{width:1320,height:792},deviceScaleFactor:1})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
 await p.route('https://**/*',r=>r.abort())
 const take=async n=>{await p.waitForTimeout(350);await p.screenshot({path:artifact('check-'+n+'.png')})}
 await p.goto(appURL())
 await p.waitForSelector('#clock',{timeout:3500});await take('start')
 const click=async s=>{await p.locator(s).first().click({timeout:3000});await p.waitForTimeout(250)}
 const close=async()=>click('[aria-label="关闭"]')
 await click('.identity button');await take('cast')
 await click('.animal-grid button:nth-child(6)');await p.waitForTimeout(1400)
 assert.equal(await p.evaluate(()=>town.id),'pea');await take('duck')
 await click('.dock button');await click('.toprow [aria-label^="小镇手记"]');await p.waitForSelector('.sheet-journal');await take('journal');await close()
 await click('#clock');await take('weather')
 await click('button:has-text("随机")');assert.equal(await p.evaluate(()=>town.settings.mode),'random')
 await click('button:has-text("手动坐标")')
 await p.locator('[name="lat"]').fill('30.3');await p.locator('[name="lon"]').fill('120.2');await click('button:has-text("应用")');await take('manual');await close()
 await click('.toprow [aria-label^="小镇设置"]');await p.waitForSelector('.sheet-settings');await take('settings')
 await click('button:has-text("10 分")');await close()
 await p.keyboard.press('3');await p.mouse.click(862,477)
 assert.equal(await p.evaluate(()=>town.hero().target.kind),'ball')
 await p.waitForTimeout(300);await take('play')
 await p.reload();await p.waitForSelector('.identity',{timeout:3500})
 let data=await p.evaluate(()=>[town.settings.auto,town.id,town.settings.coords.lat,town.hero().target?.kind,town.settings.mode,town.life.journal.length])
 console.log('restored',data);assert.deepEqual(data.slice(0,5),[10,'pea',30.3,'ball','random'])
 // The cat can wander while we follow the duck. Aim at known world
 // positions so that a screen pixel cannot drift over a bench or basket.
 await p.evaluate(()=>town.follow('mochi'))
 async function plantAt(x,y){
  await p.evaluate(([x,y])=>town.visit(x,y),[x,y])
  await p.waitForFunction(([x,y])=>town.view?.x===x&&town.view.y===y,[x,y],{timeout:5000})
  await p.keyboard.press('5')
  const {width,height}=p.viewportSize()
  await p.mouse.click(width/2,height/2)
 }
 await plantAt(1562,1050) // Inside the bakery footprint.
 assert.equal(await p.evaluate(()=>town.garden.length),0)
 assert.match(await p.evaluate(()=>town.notice),/空地/)
 await plantAt(1760,1285) // Open ground on the square.
 const seeds=await p.evaluate(()=>town.garden.map(({x,y,owner})=>[Math.round(x),Math.round(y),owner]))
 assert.deepEqual(seeds,[[1760,1285,'mochi']])
 await p.evaluate(()=>town.recenter())
 await p.evaluate(()=>town.garden[0].time-=190000);await p.waitForTimeout(1200)
 assert.equal(await p.evaluate(()=>town.garden[0].bloom),true)
 await p.evaluate(()=>{let t=Date.now();town.surprises.tick(t+70000)})
 await p.keyboard.press('h');await take('hidden');await p.keyboard.press('h')
 await p.setViewportSize({width:680,height:420});await take('small')
 await p.keyboard.press('a');await take('smallmenu')
 console.log('errors',errors.length);assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
