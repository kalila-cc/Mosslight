// Follow people through their real routines. No access to the Windows save.
const {appURL,artifact}=require('../paths.cjs')
const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:760}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://**/*',r=>r.abort())
  p.setDefaultTimeout(6500)
  await p.addInitScript(()=>{
   // Read the live camera transform, including the damped follow and home view.
   const transform=CanvasRenderingContext2D.prototype.setTransform
   CanvasRenderingContext2D.prototype.setTransform=function(...a){
    if(this.canvas.id==='town'&&a.length===6&&a[0]>0&&a[4]!==0){
     window.frame={z:a[0]*innerWidth/this.canvas.width,x:(this.canvas.width/2-a[4])/a[0],y:(this.canvas.height/2-a[5])/a[0]}
    }
    return transform.apply(this,a)
   }
  })
  const wait=n=>p.waitForTimeout(n)
  const click=async q=>{await p.locator(q).click();await wait(350)}
  const shot=async name=>p.screenshot({path:artifact('follow-'+name+'.png')})
  await p.goto(appURL());await p.waitForSelector('.identity')
  // Keep the farmer available for the invitations below. A dry plot can
  // otherwise start a real watering round at any point during this walk.
  await p.evaluate(()=>{
   town.farm.beds.forEach(b=>town.farm.water(b))
   town.setHour(12);town.setSeason('spring')
  })
  await click('.identity .shuffle')
  await click('.picker-head button:has-text("人物")')
  assert.equal(await p.locator('.animal-grid button').count(),8)
  await shot('residents')
  await click('[aria-label="跟随阿浪"]')
  await p.waitForFunction(()=>Math.abs(frame.x-town.hero().x)<16&&Math.abs(frame.y-town.hero().y+47)<24)
  assert.equal(await p.evaluate(()=>town.id),'lang')
  assert.deepEqual(await p.locator('.dock button').allTextContents(),['打招呼','分点心','抛皮球','唤过来','撒花种'])
  await p.keyboard.press('4')
  assert.equal(await p.evaluate(()=>town.tool),'call')
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(()=>town.tool),'')
  await p.reload();await p.waitForSelector('.identity')
  assert.equal(await p.evaluate(()=>town.id),'lang','restart retains the selected person')
  await p.evaluate(()=>town.setHour(12));await wait(1800)
  await shot('person')
  await click('[title="读小传"]')
  assert.match(await p.locator('.profile').innerText(),/阿浪今年八岁/)
  await click('.sheet-person header button')
  // A click on a person in the world must switch leads in one step,
  // without opening the profile or calling the previously selected pet.
  await p.evaluate(()=>{const a=town.hero();town.follow('mochi');town.visit(a.x,a.y-48)})
  await wait(1750)
  const pt=await p.evaluate(()=>{const a=town.byId('lang');return [innerWidth/2+(a.x-frame.x)*frame.z,innerHeight/2+(a.y-frame.y-43)*frame.z]})
  await p.mouse.click(...pt);await wait(400)
  assert.deepEqual(await p.evaluate(()=>[town.id,town.panel,town.view]),['lang','',null])
  await click('[title^="打招呼"]')
  assert.equal(await p.evaluate(()=>town.hero().reaction?.kind),'pet')
  await wait(600);await shot('wave')
  const position=()=>p.evaluate(()=>[town.hero().x,town.hero().y])
  const here=await position()
  await click('[title^="分点心"]')
  assert.deepEqual(await p.evaluate(()=>[town.hero().reaction?.kind,town.hero().target,town.hero().moving,town.tool]),['snack',null,false,''])
  await wait(1120);await shot('snack')
  assert.deepEqual(await position(),here)
  for(const [name,kind] of [['抛皮球','ball'],['唤过来','call']]){
    await click('[title^="'+name+'"]')
    await p.mouse.click(640+(kind==='ball'?-37:37),415)
    await p.waitForFunction(k=>town.hero().reaction?.kind===k,kind,{timeout:10000})
    assert.equal(await p.evaluate(()=>town.tool),kind==='call'?'call':'')
    await wait(1040);await shot(kind)
  }
  await p.keyboard.press('2')
  assert.deepEqual(await p.evaluate(()=>[town.hero().reaction?.kind,town.tool,town.hero().target]),['snack','',null])
  await p.evaluate(()=>town.visit(3975,800))
  await click('.follow-back')
  await p.waitForFunction(()=>!town.view&&Math.abs(frame.x-town.hero().x)<16)
  await p.evaluate(()=>{town.setHour(23);town.life.tick(160,Date.now(),town.sky)})
  await p.waitForFunction(()=>town.hero().state==='sleep'&&Math.abs(frame.x-town.hero().home.x)<5&&Math.abs(frame.y-town.hero().home.base+60*town.hero().home.k)<5)
  await shot('home')
  await click('[title^="打招呼"]')
  assert.equal(await p.evaluate(()=>town.hero().state),'sleep')
  await p.evaluate(()=>town.setHour(12))
  await p.waitForFunction(()=>town.hero().state!=='sleep')
  await p.evaluate(()=>town.profile('farmer'))
  await click('.profile-follow')
  assert.equal(await p.evaluate(()=>town.id),'farmer')
  assert.equal(await p.evaluate(()=>town.life.unavailable(town.hero())),'')
  assert.equal(await p.locator('[title="去菜园"]').count(),0)
  await p.keyboard.press('f');await wait(350);await shot('invite')
  assert.equal(await p.locator('.invite-grid button').count(),20)
  await click('.invite-grid [aria-label="邀请林老师"]')
  assert.equal(await p.evaluate(()=>town.life.invited(town.id)),'book')
  await p.keyboard.press('f')
  await click('.animal-grid [aria-label="邀请吐司"]')
  assert.equal(await p.evaluate(()=>town.life.invited(town.id)),'toast')
  await click('.identity .shuffle');await click('.picker-head button:has-text("动物")')
  await click('.animal-grid [aria-label="跟随糯米"]')
  assert.equal(await p.locator('.dock button').count(),5)
  await p.keyboard.press('2')
  assert.equal(await p.evaluate(()=>town.tool),'snack')
  await p.keyboard.press('Escape')
  await wait(1500);await shot('animals')
  assert.deepEqual(errors,[])
  console.log('Passed cast picker, resident routines and home, restore, one-click follow, profile, toolbar, resident responses and cross-species invitations.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
