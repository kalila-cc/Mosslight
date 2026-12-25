import {plots} from './east.js'

// Count local calendar boundaries, never elapsed 24-hour chunks or the
// decorative time dial. A short or long daylight-saving day still counts once.
export function localDay(ms){
 const d=new Date(ms)
 return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)
}
export const workerName=worker=>worker?.id==='farmer'?'阿葵':worker?.name||'邻居'
export const phases=['刚播下','冒出嫩芽','长出新叶','茎叶舒展','渐渐长大','快成熟了','可以采收']
const cycle=8
const valid=n=>Number.isSafeInteger(n)&&n>=0
export function createFarm(saved,now){
 const real=localDay(now), prior=saved?.v===1?saved:null
 let day=valid(prior?.day)?prior.day:real
 const beds=plots.map(p=>{
  const old=prior?.beds?.[p.id]
  const sown=valid(old?.sown)&&old.sown<=day?old.sown:day-p.start
  return {...p,sown,watered:old?.watered===day?day:-1,
   drinks:valid(old?.drinks)?Math.min(6,old.drinks):0,
   stock:valid(old?.stock)?Math.min(24,old.stock):0}
 })
 const find=id=>beds.find(b=>b.id===id)
 const age=b=>day-b.sown
 const stage=b=>Math.min(6,age(b))
 const ready=b=>age(b)>=6
 const moist=b=>b.watered===day
 const yieldFor=b=>3+Math.min(3,b.drinks)
 function water(b){
  if(moist(b)||ready(b))return false
  b.watered=day;b.drinks++
  return true
 }
 function gather(b,rounds=1){
  const amount=yieldFor(b)+3*(rounds-1)
  b.stock=Math.min(24,b.stock+amount)
  b.drinks=0;b.watered=-1
  return amount
 }
 function harvest(b){
  if(!ready(b))return 0
  const count=gather(b)
  b.sown=day
  return count
 }
 // In the live town a standing crop waits for the worker. Standalone
 // calendar simulations retain their compact catch-up across many seasons.
 let requestHarvest
 function setHarvestRequester(fn){requestHarvest=fn}
 function tick(ms,sky){
  const today=localDay(ms),picked=[],ripe=[],queued=[]
  if(today>day){
   const before=day
   day=today
   for(const b of beds){
    const rounds=Math.floor(age(b)/cycle)
    if(rounds&&!requestHarvest){
     gather(b,rounds)
     b.sown+=cycle*rounds
     picked.push(b.name)
    }
    if(!rounds&&ready(b)&&before<b.sown+6)ripe.push(b.name)
   }
  }
  if(requestHarvest)for(const b of beds){
   if(age(b)>=cycle&&requestHarvest(b))queued.push(b.name)
  }
  if(sky.kind==='rain'||sky.kind==='storm')for(const b of beds)water(b)
  return queued.length?{picked,ripe,queued}:{picked,ripe}
 }
 const stock=()=>beds.reduce((sum,b)=>sum+b.stock,0)
 // Sharing is driven by an actual visitor reaching the stall. Keep
 // stock changes out of redraws and out of weather/time previews.
 function serve(){
  const b=beds.filter(b=>b.stock>0).sort((a,b)=>b.stock-a.stock)[0]
  if(!b)return
  b.stock--
  return b.name
 }
 function sprite(id,opening=0){
  const b=find(id)
  return id+':'+stage(b)+(moist(b)?':wet':opening?':dry':'')+(opening?':'+opening:'')
 }
 function serialize(){
  return {v:1,day,beds:Object.fromEntries(beds.map(({id,sown,drinks,watered,stock})=>[id,{sown,drinks,watered,stock}]))}
 }
 return {beds,find,stage,age,ready,moist,yieldFor,water,harvest,setHarvestRequester,tick,sprite,stock,serve,serialize}
}
