import React,{useLayoutEffect,useRef,useState} from 'react'
import {CaretRight,Crosshair,Drop,HandHeart,MapTrifold,MapPin} from '@phosphor-icons/react'
import {sprite} from '../scenery/scenery.js'
import {phases,workerName} from '../simulation/farm.js'

function PlotArt({b,f,season}){
 const ref=useRef(null),version=f.sprite(b.id)
 useLayoutEffect(()=>{
  const c=ref.current.getContext('2d'),{im,w,h,b:bottom}=sprite({type:'crop',seed:b.seed,v:version},season)
  const k=season==='winter'?1.76:2
  c.resetTransform();c.clearRect(0,0,572,390)
  c.setTransform(k,0,0,k,286,365)
  c.drawImage(im,-w/2,-h,w,h+bottom)
 },[version,b,season])
 return <canvas ref={ref} width="572" height="390" aria-hidden="true"/>
}
export function Fields({m}){
 const f=m.farm
 const [id,select]=useState(()=>m.plotId||f.beds.find(b=>f.ready(b)&&!m.life.harvestPending(b))?.id||f.beds.find(f.ready)?.id||f.beds[0].id)
 const b=f.find(id),ripe=f.ready(b),age=f.age(b),wet=f.moist(b)
 const job=m.life.fieldStatus(b),who=workerName(job?.worker||m.life.fieldWorker())
 const pending=job&&({
  night:['等天亮',who+'明早会来'+(job.water?'浇水。':'收菜。')],
  waiting:['已托付',job.position>1?who+'还有 '+(job.position-1)+' 块地要照看。':who+'忙完手里的活儿就来。'],
  fetching:['准备浇水',who+'去拿浇水壶了。'],
  walking:job.water?['等着浇水',who+'正提着水壶往这边走。']:['等待采收',who+'正往这边赶，摘完就补种。'],
  watering:['正在浇水',who+'正在给'+b.name+'浇水。'],
  picking:['采收中',who+'正在摘菜，摘完就送去菜摊。']
 })[job.phase]
 const last=m.fieldReceipt,receipt=!job&&last?.id===id&&last.sown===b.sown&&last.age===age?last.text:null
 return <>
  <div className="seed-tabs">{f.beds.map(p=><button key={p.id} aria-pressed={p===b}
   onClick={()=>select(p.id)}>{p.name}{m.life.fieldStatus(p)?<i aria-label="已托付"/>:f.ready(p)&&<i aria-label="可采收"/>}</button>)}</div>
  <div className="seed-body">
   <PlotArt b={b} f={f} season={m.season}/>
   <div className="seed-info">
    <span className="small">第 {age+1} 天　·　{ripe?'预计收获 '+f.yieldFor(b)+' 份':wet?'土壤湿润':job?'已托付':'可以浇水'}</span>
    <h3>{b.name} · {pending?.[0]||phases[f.stage(b)]}</h3>
    <div className="growth">{phases.map((_,i)=><i key={i} className={i<=f.stage(b)?'grown':''}/>)}</div>
    <p>{pending?pending[1]:ripe?'现在能收了，'+who+'最迟'+(age===6?'后天':'明天')+'来。':'再过 '+(6-age)+' 天成熟。'+(wet?'今天浇过水了。':b.drinks<3?'浇水能多收一些。':'已经长得很好了。')}</p>
    <button disabled={!!job||!ripe&&wet} className="row pick-link" onClick={()=>m.tend(id)}>
      {ripe?<HandHeart size={20}/>:<Drop size={19} weight="duotone"/>}{job?'已托付给'+who:ripe?'请'+who+'采收':wet?'已浇水':'请'+who+'浇水'}</button>
   </div>
  </div>
  <div className="field-note" aria-live="polite">
   <p>{receipt||'每天过了零点，蔬菜就长大一点。下雨会自动浇水。'}</p>
   <p>{f.stock()?'清晨菜摊还有 '+f.stock()+' 份菜园面包，等小动物来尝鲜。':'收成会送到清晨菜摊，做成菜园面包。'}</p>
  </div>
  <div className="atlas-footer">
   <button className="row" onClick={()=>m.panelTo('map')}><MapTrifold size={18}/>地图</button>
   <button className="row" onClick={()=>m.visit(b.x,b.y-50)}><MapPin size={17}/>看看菜地</button>
   {job?<button className="row" onClick={()=>m.follow(job.worker.id)}><Crosshair size={17}/>跟随{who}<CaretRight size={15}/></button>:
    m.hero().species!=='human'&&<button className="row" onClick={()=>m.takeAlong(b.id)}>带{m.hero().name}去田边<CaretRight size={15}/></button>}
  </div>
 </>
}
