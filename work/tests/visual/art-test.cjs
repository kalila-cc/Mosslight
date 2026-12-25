// Artwork proofs. Characters are deliberately staged at camp, drawn with the live animation code.
const {root, artifact} = require('../paths.cjs')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core'),{buildSync}=require('esbuild'),fs=require('fs')
const code=buildSync({stdin:{contents:`
 import {createWorld,speechOutline} from './src/render/world.js'
 import {scenery,areas,lights} from './src/simulation/data.js'
 import {residents as people} from './src/regions/network.js'
 import {signRoutes} from './src/scenery/wayside.js'
 import {ground} from './src/scenery/ground.js'
 import {sprite} from './src/scenery/scenery.js'
 import {animal,scaleFor} from './src/actors/cast.js'
 import {animalRig} from './src/actors/animalRig.js'
 import {runnerArm,runnerLeg} from './src/actors/langKit.js'
 import {uniform} from './src/actors/residentUniform.js'
 import {residentHead} from './src/actors/residentHead.js'
 import {spring} from './src/regions/geography.js'
 import {bathPose} from './src/regions/art/rest.js'
 import {bather} from './src/actors/bather.js'
 import {residentRig} from './src/actors/residentRig.js'
 import {stridePose} from './src/actors/stride.js'
 import {trackSteps} from './src/actors/motion.js'
 import {pawCycle} from './src/actors/paws.js'
 import {hash} from './src/render/pen.js'
 // Ginger's seated forelegs must read as two solid paws. Check the
 // rendered pixels from the rounded shoulders down to the toes, including
 // the last part of sitting down and the mirrored view.
 window.gingerPaws=()=>{
  const canvas=document.createElement('canvas')
  canvas.width=440;canvas.height=450
  const c=canvas.getContext('2d',{willReadFrequently:true}),failed=[]
  let checked=0
  for(const dir of [1,-1])for(const dy of [-1,0,1])for(const mode of ['idle','chat','purr']){
   const a={...people.find(p=>p.id==='ginger'),dir,x:0,y:0,moving:true,state:'walk',action:''}
   const step=trackSteps()
   for(let n=-30;n<=60;n++){
    if(n<=0){a.x+=dy?0:dir*.62;a.y+=dy*.62}
    else{a.moving=false;a.state=mode==='chat'?'chat':'idle';a.action=mode==='purr'?'眯起眼':'看云'}
    const stride=step(a,1000+n*1000/60)
    if(n<=0||stride.standing>=.38)continue
    c.clearRect(0,0,440,450)
    c.save();c.translate(220,408);c.scale(4,4)
    animal(c,a,3+n/60,{stride})
    c.restore()
    const pix=c.getImageData(120,304,200,120).data
    const pixel=(x,y)=>(Math.round(100+x*4)+200*Math.round(104+y*4))*4
    for(const d of [-1,1]){
     const fold=stride.standing>.015?stride.standing/.38:0
     const x=d*(7.6+fold*(5.4+2.6*Math.abs(stride.dx)))-3*dir*stride.standing*Math.abs(stride.dx)
     for(let y=-4;y>=-19+9*fold;y--){
      const i=pixel(x,y)
      if(pix[i+3]<250||pix[i]<210||pix[i+2]>190){
       failed.push({dir,dy,mode,n,x,y,rgba:Array.from(pix.slice(i,i+4))});break
      }
     }
     checked++
    }
   }
  }
  return {checked,failures:failed.length,examples:failed.slice(0,4)}
 }
 window.show=(x,y,z,kind='clear')=>{
  const el=document.querySelector('canvas'),actors=[],model={hero:()=>hero,settings:{zoom:z,marker:false},view:{x,y},life:{actors},effects:[],sky:{daylight:1,dusk:0,kind}}
  const hero={x,y,id:'mochi',species:'cat',action:'',dir:1}
  const scene=createWorld(el,model)
  if(x!==1780){scene.draw(0,677);return}
  const steps=[['snow',-140,-42,-1,0],['pup',-90,24,-1,0],['cat',30,35,0,-1]]
  for(const [species,dx,dy,vx,vy] of steps){
   const a=people.find(o=>o.species===species)
   actors.push({...a,x:x+dx-vx*10,y:y+dy-vy*10,moving:true,state:'walk',dir:vx<0?-1:1,action:''})
  }
  for(let i=0;i<5;i++){
   actors.forEach((a,j)=>{a.x+=steps[j][3]*2;a.y+=steps[j][4]*2})
   scene.draw(.055,677+i*55)
  }
 }
 window.inspect=()=>{
   const items=scenery.filter(o=>o.type==='tree'&&o.y>2290&&o.x>1090&&o.x<2490)
   const ids=new Map()
   const rows=items.map(o=>{
    const obj=sprite(o)
    if(!ids.has(obj))ids.set(obj,ids.size)
    return [o.x|0,o.y|0,o.v,ids.get(obj)]
   })
   const seasons=['spring','summer','autumn','winter']
   const clipped=[],drawings={},samples={},cacheErrors=[]
   const plants=new Set(['tree','bush','mushroom','flowers','pond','fence','cart','sign','bench','stump','trellis','sideRail','crop','mill','stall','watering','shop','cottage','lamp','mail','tent','flags','basket','bowl','fire','ball','dockRope','shell','seaRock','baySign','parasol','sandcastle'])
   const objects=scenery.filter(o=>plants.has(o.type))
   const tile=document.createElement('canvas')
   tile.width=192;tile.height=128
   const ctx=tile.getContext('2d',{willReadFrequently:true})
   ctx.translate(-750,-830)
   function fingerprint(data){
    let h=2166136261
    for(const pixel of new Uint32Array(data.buffer))h=Math.imul(h^pixel,16777619)
    return h>>>0
   }
   // Change seasons in a single page. Check actual pixels, not just
   // cache keys, and revisit spring after winter to catch stale imagery.
   function capture(season){
    const sample={}
    ground(ctx,750,830,942,958,season)
    sample.ground=fingerprint(ctx.getImageData(0,0,192,128).data)
    for(const o of objects){
     const key=o.type+':'+o.v
     if(key in sample||o.type!=='cart'&&!['tree:2','bush:rose','bush:oats','flowers:0','pond:0','shop:0','cottage:book','cottage:fisher'].includes(key))continue
     const {im}=sprite(o,season)
     if(sprite(o,season).im!==im)cacheErrors.push([season,key,'cache miss'])
     sample[key]=fingerprint(im.getContext('2d').getImageData(0,0,im.width,im.height).data)
    }
    return sample
   }
   for(const season of seasons){
    samples[season]=capture(season)
    const seen=new WeakSet(),counts=drawings[season]={}
    for(const o of objects){
     const {im}=sprite(o,season)
     if(seen.has(im))continue
     seen.add(im);counts[o.type]=(counts[o.type]||0)+1
     const w=im.width,h=im.height,c=im.getContext('2d'),d=c.getImageData(0,0,w,h).data
     if(o.type==='flags'){
      // A socket should land in the warm glass of its own bulb even after a season change.
      const {w:width,h:height,b}=sprite(o,season)
      const bulbs=lights.filter(([x,,,type,,base])=>type==='bulb'&&base===o.y&&Math.abs(x-o.x)<width/2)
      if(bulbs.length!==7)throw Error('Missing bulbs on string '+o.seed)
      for(const [x,y] of bulbs){
       const px=Math.floor(w*(.5+(x-o.x)/width)),py=Math.floor(h*(height+y-o.y)/(height+b))
       const i=4*(py*w+px)
       if(!(d[i]>230&&d[i+1]>205&&d[i+2]<205&&d[i+3]>240))throw Error('Detached light on string '+o.seed+' at '+x+','+y)
      }
     }
     for(let i=0;i<h;i++){
      if(d[i*w*4+3]>40||d[(i*w+w-1)*4+3]>40){clipped.push([season,o.v,o.type,o.seed,'side']);break}
     }
     for(let i=0;i<w;i++)if(d[i*4+3]>40||d[((h-1)*w+i)*4+3]>80){clipped.push([season,o.v,o.type,o.seed,'top or bottom']);break}
    }
   }
   const revisit=capture('spring')
   // Validate the destinations against the live map, including the two
   // eastern junctions that used to reuse signs from the original town.
   const centres=new Map(areas)
   const signs=scenery.filter(o=>o.type==='sign').map(({x,y,v})=>{
    const {left,right,upper}=signRoutes[v]
    return {x,y,left,right,upper,leftX:centres.get(left),rightX:centres.get(right)}
   })
   return {rows,drawings,clipped,signs,samples,revisit,cacheErrors}
 }
 window.bubbleSeams=()=>{
   const c=document.createElement('canvas').getContext('2d')
   c.lineWidth=2.2;c.lineJoin='round'
   const failures=[]
   for(const length of [1,2,6,11,18]){
    const width=length*15.5+25,limit=width/2-19
    for(const offset of [-width,-limit,-.5,0,3.5,limit,width]){
     const p=new Path2D(speechOutline(width,offset))
     const root=Math.max(-limit,Math.min(offset,limit))
     // The whole neck must be filled with no ink across it, even if
     // the box is pinned to the viewport and its tip points sideways.
     for(const y of [15,15.25,16,17]){
      for(const x of [root-2,root,root+2]){
       if(!c.isPointInPath(p,x,y)||c.isPointInStroke(p,x,y))failures.push({length,offset,x,y})
      }
     }
     if(!c.isPointInStroke(p,root-6,16)||!c.isPointInStroke(p,root+6,16))failures.push({length,offset,shoulder:true})
    }
   }
   return failures
 }
 // Read the actual coral hem, independently of the curve used to draw it.
 // Every exposed column needs hair or skin under it, including both temples.
 window.chefWrap=()=>{
  const canvas=document.createElement('canvas'),k=3
  const w=canvas.width=112*k,h=canvas.height=76*k
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const a={...people.find(p=>p.id==='chef'),state:'walk',moving:true,action:''}
  const errors=[]
  for(let yaw=-180;yaw<=180;yaw++){
   const r=yaw*Math.PI/180
   const stride={dx:Math.sin(r),dy:Math.cos(r),facing:yaw<0?-1:1}
   const pose=residentRig(a,2,0,{stride},null)
   c.setTransform(k,0,0,k,w/2,65*k)
   c.clearRect(-56,-65,112,76)
   residentHead(c,pose,false,false,false)
   const data=c.getImageData(0,0,w,h).data
   let count=0,exposed=0
   for(let x=0;x<w;x++){
    let edge=0
    for(let y=0;y<h;y++){
     const i=4*(y*w+x)
     if(data[i]===246&&data[i+1]===146&&data[i+2]===101)edge=i
    }
    if(!edge)continue
    count++
    for(let d=k;d<=6*k;d++)if(data[edge+4*d*w+3]<240){exposed++;break}
   }
   if(count<32*k||exposed)errors.push({yaw,count,exposed})
  }
  return errors.slice(0,8)
 }
 // Inspect the isolated head at each degree. A gold pin on the temple
 // must be surrounded by hair. The clip must survive the full profile
 // without touching the skin or protruding beyond the silhouette.
 window.teacherPin=()=>{
  const canvas=document.createElement('canvas'),k=3
  canvas.width=84*k;canvas.height=76*k
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const seed=people.find(p=>p.id==='book')
  const w=canvas.width,errors=[]
  let visible=0,frames=0,last=null
  for(let yaw=-180;yaw<=180;yaw++){
   const r=yaw*Math.PI/180,dir=yaw<0?-1:1
   const a={...seed,dir,state:'walk',moving:true,action:''}
   const stride={dx:Math.sin(r),dy:Math.cos(r),facing:dir}
   const pose=residentRig(a,2,0,{stride},null)
   ctx.clearRect(0,0,w,canvas.height)
   ctx.save();ctx.scale(k,k);ctx.translate(42,65)
   residentHead(ctx,pose,false,false,false)
   ctx.restore()
   const buf=ctx.getImageData(0,0,w,canvas.height).data
   let count=0,x=0,y=0,exposed=0
   for(let i=0;i<buf.length;i+=4){
    if(buf[i]!==255||buf[i+1]!==218||buf[i+2]!==147)continue
    count++
    x+=(i/4)%w;y+=Math.floor(i/4/w)
    for(const d of [-1,1,-w,w]){
     const j=i+4*d*6
     if(buf[j+3]<250||buf[j]===255&&buf[j+1]===235)exposed++
    }
   }
   if(exposed||yaw>=0&&yaw<=135&&count<25||Math.abs(yaw)>162&&count){
    errors.push([yaw,count,exposed])
   }
   if(count>=25){
    const centre={x:x/count,y:y/count}
    if(last&&Math.hypot(centre.x-last.x,centre.y-last.y)>1.35*k)errors.push([yaw,'pin jumped'])
    last=centre;visible++
   }else last=null
   frames++
  }
  return {frames,visible,failures:errors.length,examples:errors.slice(0,6)}
 }
 // The bun must stay solid as it crosses the scalp. The ranger's leaf
 // travels around the hatband and is hidden by the crown on the far side.
 window.headDetails=()=>{
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const k=2,w=ctx.canvas.width=100*k,h=ctx.canvas.height=82*k,errors=[]
  let frames=0
  for(const id of ['herbal','ranger'])for(let yaw=-180;yaw<=180;yaw+=2){
   const r=yaw*Math.PI/180,dir=yaw<0?-1:1
   const a={...people.find(p=>p.id===id),dir,state:'walk',moving:true,action:''}
   const pose=residentRig(a,2,0,{stride:{dx:Math.sin(r),dy:Math.cos(r),facing:dir}},null)
   ctx.clearRect(0,0,w,h)
   ctx.save();ctx.scale(k,k);ctx.translate(50,70)
   residentHead(ctx,pose,false,false,false)
   ctx.restore()
   if(id==='herbal'){
    const x=Math.round((50-24*Math.sin(r))*k),y=Math.round((31-3.5*Math.cos(r))*k)
    const core=ctx.getImageData(x-6*k,y-6*k,12*k,12*k).data
    if(core.some((b,i)=>i%4===3&&b<245))errors.push([id,yaw,'transparent bun'])
   }else{
    const data=ctx.getImageData(0,0,w,38*k).data
    let count=0,x=0
    for(let i=0;i<data.length;i+=4){
     if(data[i]!==200||data[i+1]!==214||data[i+2]!==136)continue
     count++;x+=(i/4)%w
    }
    const a=r+.81
    if(Math.cos(a)>.6&&(count<12||Math.abs(x/count/k-50-25*Math.sin(a))>6)||
       Math.cos(a)<-.88&&count>0)errors.push([id,yaw,'hat leaf',count])
   }
   frames++
  }
  return {frames,failures:errors.length,examples:errors.slice(0,6)}
 }
 // Only Lang is scaled after the human rig is posed. Undo that final
 // transform for pixel probes, preserving every adult's coordinates.
 function drawResident(c,a,t,opts){
  if(a.id==='lang'){
   const k=1/scaleFor(a)
   c.scale(k,k)
  }
  animal(c,a,t,opts)
 }
 // The cheek wash runs from #ffdfb9 to #ffeacd. Restrict probes to
 // the gradient line so the cream piping cannot widen the face.
 function langSkin(rgb){
  const g=rgb>>8&255,b=rgb&255
  return rgb>>16===255&&b>=185&&b<=205&&Math.abs(g-(223+.55*(b-185)))<1.5
 }
 // Follow the two eyes independently. As each rolls out of view its
 // ink area must taper through intermediate sizes before disappearing.
 window.residentFaces=()=>{
  const el=document.createElement('canvas'),scale=3
  el.width=84*scale;el.height=56*scale
  const c=el.getContext('2d',{willReadFrequently:true})
  let frames=0,minSpan=Infinity,maxFlip=0,langFrames=0
  const failures=[]
  for(const p of people.filter(a=>a.species==='human')){
   const lang=p.id==='lang'
   const origin=lang?130:99,height=lang?67:45
   el.height=(height+11)*scale
   let straight
   const t=29-(hash(p.id)%113)*.127 // between blinks
   for(const dir of [-1,1]){
    const a={...p,dir,state:'walk',moving:true,action:''}
    let lastFar=Infinity,lastNear=Infinity
    for(const yaw of [0,1,10,22,45,...(lang?[54,58]:[]),62,71,78,80,83,85,87,90,95,100,103,106,108,110,112,114,116,117,119,122,125,129,131,145,160,180]){
     const r=(yaw||.05)*Math.PI/180
     const stride={dx:dir*Math.sin(r),dy:Math.cos(r),weight:1,speed:34,facing:dir,humanCycles:.18}
     c.clearRect(0,0,el.width,el.height)
     c.save();c.scale(scale,scale);c.translate(42,origin)
     drawResident(c,a,t,{stride})
     c.restore()
     const pixels=c.getImageData(0,0,el.width,height*scale).data
     // Crossing the vertical axis must not mirror the hair or hat.
     if(!yaw){
      if(straight){
       let diff=0
       for(let i=0;i<pixels.length;i++)diff+=Math.abs(straight[i]-pixels[i])
       maxFlip=Math.max(maxFlip,diff/(scale*scale*255))
      }
      straight=pixels
     }
     const columns=new Uint16Array(el.width)
     let left=el.width,right=0,freckles=0
     for(let i=0;i<pixels.length;i+=4){
      const x=(i/4)%el.width
      const color=pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]
      if(color===(lang?0x50311e:0x4f3225))columns[x]++
      if(lang&&color===0xe38357)freckles++
      if(lang?pixels[i+3]===255&&langSkin(color):color===0xffebd4){left=Math.min(left,x);right=Math.max(right,x)}
     }
     const eyes=[]
     let size=0
     for(const count of columns){
      if(count)size+=count
      else if(size){eyes.push(size);size=0}
     }
     const span=(right-left+1)/scale
     if(!lang&&yaw<=85)minSpan=Math.min(minSpan,span)
     if(dir<0)eyes.reverse()
     const [near=0,far=0]=eyes
     if(lang){
      // At 3x the small oval leaves ~55 solid pixels head-on and
      // ~42 in profile. The far eye recedes between 48 and 72 degrees,
      // then the near eye recedes between 97 and 114 degrees.
      const badFar=yaw<=45?far<44:yaw>=71?far>0:far>lastFar+3||far<4
      const badNear=yaw<=95?near<32:yaw>=114?near>0:near>lastNear+3||yaw<=106&&near<4
      const taper=yaw===58&&far>=36||yaw===103&&near>=34
      const narrow=yaw<=85&&span<49-yaw*.25
      const spots=yaw<=10?freckles<6:yaw<=90?freckles<1:yaw>=125&&freckles>0
      if(eyes.length>2||badFar||badNear||taper||narrow||spots)failures.push([p.id,dir,yaw,eyes,span,freckles])
      langFrames++
     }else{
      const badFar=yaw<=80?far<48:yaw>=90?far>0:far>lastFar+3||yaw<=85&&far<5
      const badNear=yaw<=110?near<48:yaw>=119?near>0:near>lastNear+3||yaw<=116&&near<5
      if(eyes.length>2||badFar||badNear||yaw===85&&far>=36||yaw===116&&near>=52){
       failures.push([p.id,dir,yaw,eyes])
      }
     }
     lastFar=far;lastNear=near
     frames++
    }
   }
  }
  return {frames,langFrames,minSpan,maxFlip,failures:failures.slice(0,8)}
 }
 // Every resident has anatomical hands. At a
 // quarter-turn one palm can be completely hidden by the torso. Compare
 // the pixels at the projected hand anchors, including the hidden side.
 window.residentLayers=()=>people.filter(a=>a.species==='human').map(window.residentDepth)
 window.residentDepth=seed=>{
  const el=document.createElement('canvas'),k=3
  el.width=k*110;el.height=k*190
  const c=el.getContext('2d',{willReadFrequently:true})
  const id=hash(seed.id)
  // The short sleeves leave the near forearm bare. Project its pixels
  // and the actual shorts and jersey independently. An uncovered edge
  // may reveal the far palm, but opaque fabric must hide it.
  const mask=seed.id==='lang'?document.createElement('canvas').getContext('2d',{willReadFrequently:true}):null
  function behindKit(pose,other,x,y){
   const size=8*k,u=Math.round((x+55-4)*k),v=Math.round((y+182-4)*k)
   mask.canvas.width=mask.canvas.height=size
   mask.translate(55*k-u,182*k-v);mask.scale(k,k)
   for(const leg of pose.legs)runnerLeg(mask,leg,pose.view,pose.style)
   mask.save()
   mask.translate(pose.root.x,pose.root.y);mask.rotate(pose.roll)
   uniform(mask,pose)
   mask.restore()
   const clothes=mask.getImageData(0,0,size,size).data
   mask.clearRect(x-6,y-6,12,12)
   runnerArm(mask,other,pose.view,false,pose.style)
   const arm=mask.getImageData(0,0,size,size).data
   const actual=c.getImageData(u,v,size,size).data
   let leaks=0
   for(let i=0;i<actual.length;i+=4){
    if(clothes[i+3]<250)continue
    const rgb=actual[i]<<16|actual[i+1]<<8|actual[i+2]
    if(rgb===0xf6d6b8||rgb===0xffebd4&&arm[i+3]===0)leaks++
   }
   return leaks
  }
  const problems=[]
  let frames=0,exposed=0,hidden=0,hooks=0,poles=0,profiles=0,collars=0
  const sample=(x,y,r,colour)=>{
   const size=Math.round(2*r*k),pixels=c.getImageData(Math.round((x+55-r)*k),Math.round((y+182-r)*k),size,size).data
   let n=0
   for(let i=0;i<pixels.length;i+=4){
    const rgb=pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]
    if(rgb===colour)n++
   }
   return n
  }
  for(let yaw=-180;yaw<180;yaw+=10)for(let phase=0;phase<8;phase++){
   const dir=yaw<0?-1:1,r=yaw*Math.PI/180,t=3+phase/30
   const a={...seed,dir,moving:true,state:'walk',action:''}
   const stride={dx:Math.sin(r),dy:Math.cos(r),weight:1,speed:34,facing:dir,humanCycles:phase/8}
   const g=stridePose('human',seed.id==='lang'?scaleFor(seed):1,dir,id,t,stride)
   const dy=g.bob+Math.sin((t+(id%113)*.127)*2.32)*.21
   for(const held of [0,-1,1]){
    const opts={stride,umbrellaSide:held}
    const pose=residentRig(a,t,dy,opts,g)
    c.clearRect(0,0,el.width,el.height)
    c.save();c.scale(k,k);c.translate(55,182);drawResident(c,a,t,opts);c.restore()
    // Follow the light folded collar, not just its attachment point.
    // The low front must travel with the bib, then lift behind the neck.
    if(!held){
     const lapel=['ranger','herbal','master','lens','netter','keeper','xi','post','artist'].includes(seed.id)
     const colour=lapel?0xfff4df:{fisher:0xeea087,book:0xffedb6}[seed.id]??0xfff8ea
     collars++
     const {collar,roll}=pose
     const left=Math.floor((55+collar.x-12)*k),top=Math.floor((182+collar.y-6)*k)
     const w=24*k,cloth=c.getImageData(left,top,w,17*k).data
     let n=0,cx=0,low=-Infinity
     for(let i=0;i<cloth.length;i+=4){
      if((cloth[i]<<16|cloth[i+1]<<8|cloth[i+2])!==colour)continue
      const x=(left+(i/4)%w+.5)/k-55-collar.x
      const y=(top+Math.floor(i/4/w)+.5)/k-182-collar.y
      cx+=x*Math.cos(roll)+y*Math.sin(roll)
      low=Math.max(low,y*Math.cos(roll)-x*Math.sin(roll))
      n++
     }
     const turn=Math.abs(yaw)
     // The sailor's kerchief hangs down his back. The two broad
     // lapels are centred in profile, unlike the narrow folded collar.
     const broad=lapel||seed.id==='fisher'
     const rearLimit=broad?8.8:seed.id==='book'?5:3
     const rearError=seed.id==='fisher'?low<8:low>rearLimit
     if(n<16||turn<=30&&low<6.5||turn>=120&&rearError||
        turn>=50&&turn<=(broad?70:90)&&cx*dir/n<1){
      problems.push(['collar',yaw,phase,n,cx/n,low])
     }
    }
    // Measure the actual chin and forehead along the local head axes,
    // removing the tilt and bob of each step. Hair is not part of the jaw.
    if(!held&&Math.abs(yaw)>=80&&Math.abs(yaw)<=110){
     profiles++
     const {head,root,roll}=pose
     const pixels=c.getImageData(0,0,el.width,el.height).data
     const at=(p,a,x,y)=>{
      const u=Math.floor((55+p.x+x*Math.cos(a)-y*Math.sin(a))*k)
      const v=Math.floor((182+p.y+x*Math.sin(a)+y*Math.cos(a))*k)
      const i=4*(v*el.width+u)
      return pixels[i]<<16|pixels[i+1]<<8|pixels[i+2]
     }
     const edge=y=>{
      for(let x=34;x>=10;x-=.25){
       const scale=seed.id==='lang'?head.scale:1
       const rgb=at(head,head.angle,x*dir*scale,y*scale)
       if(seed.id==='lang'?langSkin(rgb):rgb===0xffebd4||rgb===0xfbdcbd||rgb===0xffd0b1)return x
      }
      return 0
     }
     const brow=edge(-15),chin=edge(-4.5)
     const badProfile=seed.id==='lang'
      ?brow<21.5||brow>24.5||chin<17||chin>21.5||brow-chin<1.5
      :!chin||chin>25||brow-chin<1
     if(badProfile)problems.push(['profile',yaw,phase,brow,chin])
     // Skin must bridge the jaw and collar on both sides of the neck.
     for(const x of [-2,2]){
      let height=0
      for(let y=-66;y<-58;y+=.5){
       const rgb=at(root,roll,x,y)
       if(rgb===0xffebd4||rgb===0xf9d6b5)height+=.5
      }
      // The child's curls obscure the nape as he turns away. Bound both
      // sides independently so an elongated neck also fails the test.
      if(seed.id==='lang'){
       const throat=x*dir>0
       const [min,max]=throat?[2,5.5]:[.5,3]
       if(height<min||height>max)problems.push(['child neck',yaw,phase,x,height])
      }else if(height<3)problems.push(['short neck',yaw,phase,x,height])
     }
    }
    for(const arm of pose.arms){
     const target=arm.hand||arm.grip
     const {x,y,z}=target
     const lateral=Math.abs(x-pose.root.x)
     if(z>=19||lateral>=25&&z>=0){
      exposed++
      if(sample(x,y,4,0xffebd4)+sample(x,y,4,0xf6d6b8)<20)problems.push(['lost hand',yaw,phase,held,arm.d])
     }
     const other=pose.arms.find(o=>o!==arm)
     const second=other.hand||other.grip
     // A coincident near palm would otherwise be counted twice.
     if(z<-19&&lateral<8&&y<-23&&Math.hypot(second.x-x,second.y-y)>13){
      hidden++
      const leaks=mask?behindKit(pose,other,x,y):sample(x,y,4,0xffebd4)+sample(x,y,4,0xf6d6b8)
      if(leaks>2)problems.push(['through coat',yaw,phase,held,arm.d,leaks])
     }
     if(arm.grip&&z>=0){
      // The near pole must be continuous over the hair, chin and hat
      // and end under the canopy, with no gap above the fingers.
      poles++
      for(let h=8;h<=94;h+=2){
       const u=x+h*Math.sin(arm.angle),v=y-h*Math.cos(arm.angle)
       if(sample(u,v,1,0xc58b59)<4){
        problems.push(['broken pole',yaw,phase,held,h]);break
       }
      }
     }
     if(arm.grip&&z>=17){
      hooks++
      if(sample(x,y-10,5,0x704a33)<7||sample(x,y+10,6,0xc58b59)<3)problems.push(['grip',yaw,phase,held])
     }
    }
    frames++
   }
  }
  return {id:seed.id,frames,exposed,hidden,hooks,poles,profiles,collars,errors:problems.length,examples:problems.slice(0,8)}
 }
 // Across each bare shoulder there should only be one continuous band of
 // skin. Undo torso tilt so the scan never includes the hair or the armpits.
 window.bathShoulders=()=>{
  const el=document.createElement('canvas')
  el.width=256;el.height=40
  const c=el.getContext('2d',{willReadFrequently:true})
  const ids=['baker','post','fisher','lang','ranger','master','netter','keeper']
  let frames=0,breaks=0
  const examples=[]
  for(const id of ids)for(const side of [-1,1]){
   const a={...people.find(p=>p.id===id),x:spring.x+side*spring.entry,y:spring.bank,dir:-side,
    state:'idle',activity:'bath',moving:false,action:''}
   for(let i=0;i<=80;i++){
    const u=1.17+.11*(i%41),t=i<41?u:34-u
    const {soak}=bathPose(a,t,34-t)
    const rig=residentRig(a,t,0,{soak})
    c.clearRect(0,0,el.width,el.height)
    c.save();c.translate(128,56*4);c.scale(4,4)
    c.rotate(-rig.roll);c.translate(-rig.root.x,-rig.root.y-soak.depth)
    bather(c,a,rig,soak,false)
    c.restore()
    const pixels=c.getImageData(0,0,256,32).data
    for(let y=1;y<=26;y+=2){
     let left=256,right=-1,total=0
     for(let x=0;x<256;x++){
      const j=(y*256+x)*4
      if(pixels[j]<218||pixels[j+1]<190||pixels[j+3]<230)continue
      left=Math.min(left,x);right=x;total++
     }
     if(total<64||left>102||right<154||right-left+1>total+1){
      if(examples.length<5)examples.push([id,side,t,y,left,right,total])
      breaks++
      break
     }
    }
    frames++
   }
  }
  return {frames,breaks,examples}
 }
 // A rear-view hand should peek out beside the coat, never over the
 // belt. Sample the actual hand fill at 4x, excluding edge antialiasing.
 window.rearHands=()=>{
  const el=document.createElement('canvas')
  el.width=320;el.height=180
  const c=el.getContext('2d',{willReadFrequently:true})
  let frames=0,covered=0,missing=0
  for(const p of people.filter(a=>a.species==='human')){
   for(const dir of [-1,1]){
    const angle=0
    const a={...p,dir,state:'walk',action:'',moving:true}
    const r=angle*Math.PI/180
    for(let i=0;i<24;i++){
     const stride={dx:dir*Math.sin(r),dy:-Math.cos(r),speed:34,weight:1,facing:dir,humanCycles:i/24}
     c.clearRect(0,0,320,180)
     c.save();c.translate(160,180);c.scale(4,4)
     drawResident(c,a,3+i/30,{stride})
     c.restore()
     // A short jersey ends at y=-31. Inspect the full waistband
     // and wrists, stopping above the exposed knees under the shorts.
     const lang=p.id==='lang'
     const data=c.getImageData(0,20,320,lang?60:100).data
     let left=0,right=0,overlap=false
     for(let j=0;j<data.length;j+=4){
      if(data[j]!==255||data[j+1]!==235||data[j+2]!==212||data[j+3]!==255)continue
      const x=((j/4)%320+.5)/4-40
      if(Math.abs(x)<(lang?15:19))overlap=true
      if(x<0)left++
      else right++
     }
     if(overlap)covered++
     if(p.id==='book'?left+right<8:left<8||right<8)missing++
     frames++
    }
   }
  }
  return {frames,covered,missing}
 }
 // Compare the face with and without a canopy. Check the painted palm
 // between the shaft and hook on both sides, including after a turn.
 window.rainHands=()=>{
  const el=document.createElement('canvas')
  el.width=380;el.height=380
  const c=el.getContext('2d',{willReadFrequently:true})
  let frames=0,faceChanges=0
  for(const p of people.filter(a=>a.species==='human')){
   for(const dir of [-1,1])for(const hand of [-1,1])for(const deg of [-90,-75,-60,-45,-30,-20,-10,0,10,20,30,45,90]){
    const a={...p,dir,moving:true,state:'walk',action:''}
    const r=deg*Math.PI/180
    for(let n=0;n<8;n++){
     const stride={dx:dir*Math.cos(r),dy:Math.sin(r),weight:1,speed:34,facing:dir,humanCycles:n/8}
     const draw=(umbrellaSide,happy=false)=>{
      c.clearRect(0,0,380,380)
      c.save();c.translate(190,360);c.scale(2,2)
      drawResident(c,a,3+n/30,{stride,umbrellaSide,happy})
      c.restore()
      return new Uint32Array(c.getImageData(120,176,140,68).data.buffer)
     }
     const dry=draw(0),wet=draw(hand),smile=draw(0,true),under=draw(hand,true)
     // The shaft is allowed to cover the near ear, never an expression.
     for(let i=0;i<dry.length;i++){
      if(dry[i]!==smile[i]&&(dry[i]!==wet[i]||smile[i]!==under[i])){faceChanges++;break}
     }
     frames++
    }
   }
  }
  return {frames,faceChanges}
 }
 window.animalCoats=()=>{
  const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  c.canvas.width=300;c.canvas.height=240
  function paint(a,dir,yaw,curl=0){
   const walking=yaw!=null
   const stride={facing:dir,restFacing:dir,standing:+walking,weight:1,distance:12,stepDistance:12,
    dx:Math.sin(yaw),dy:Math.cos(yaw),yaw,curl,run:0,speed:36}
   c.clearRect(0,0,300,240)
   c.save();c.translate(150,224);c.scale(2/scaleFor(a),2/scaleFor(a))
   animal(c,{...a,moving:walking,state:walking?'walk':curl?'sleep':'idle',action:'',dir},4.5,{season:'winter',stride})
   c.restore()
   return c.getImageData(0,0,300,160).data
  }
  const failed=[]
  let frames=0,peak=0,seam=0
  for(const a of people.filter(a=>a.species!=='human'&&a.species!=='duck')){
   // A full turn must give the same upper silhouette on both sides of
   // the angle wrap, including the fur on an upright curled tail.
   const left=paint(a,-1,-Math.PI),right=paint(a,1,Math.PI)
   let mismatch=0
   for(let i=0;i<left.length;i+=4){
    if(Math.abs(left[i+3]-right[i+3])>32||left[i+3]>170&&Math.abs(left[i]-right[i])>32)mismatch++
   }
   seam=Math.max(seam,mismatch)
   if(mismatch>18)failed.push([a.species,'rear',mismatch])
   if(a.species==='cat'){
    // The ginger patch stays on the same anatomical ear when the
    // resting pose mirrors or the animal lowers its head to sleep.
    for(const dir of [-1,1])for(const curl of [0,.35,.75,1]){
     const p=paint(a,dir,null,curl)
     let total=0,x=0
     for(let i=0;i<p.length;i+=4)if(p[i]===244&&p[i+1]===220&&p[i+2]===173){
      total++;x+=i/4%300
     }
     if(total<100||x/total>=149+26*curl*dir)failed.push(['ear',dir,curl,total,x/total])
    }
   }
   if(!['cat','tux','pup','dog','fox','raccoon','otter','tabby','collie','ferret','cub','fawn','panda'].includes(a.species))continue
   // Check the actual rendered fur, with a fixed gait. A discontinuous
   // change of layers shows up even across a fraction of one degree.
   const cuts=[Math.asin(.17),Math.asin(.28),Math.acos(.04),Math.PI-Math.asin(.32),Math.acos(-.45)]
   for(const dir of [-1,1])for(const cut of cuts){
    const x=paint(a,dir,dir*(cut-.0001)),y=paint(a,dir,dir*(cut+.0001))
    let count=0
    for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])>55&&x[i+3]>128&&y[i+3]>128)count++
    if(count>30)failed.push([a.species,dir,cut,count])
    peak=Math.max(peak,count);frames+=2
   }
  }
  return {failed,frames,peak,seam}
 }
 // The near flipper, nape and shell lip change depth during the turn.
 // Fix the stride and compare adjacent poses around the critical angles,
 // including the two equivalent views on opposite sides of the wrap.
 window.marineTurns=()=>{
  const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  c.canvas.width=260;c.canvas.height=202
  let frames=0,worst=0
  const problems=[]
  for(const a of people.filter(o=>o.species==='seal'||o.species==='hermit')){
   function paint(yaw,distance){
    const dx=Math.sin(yaw),dy=Math.cos(yaw),dir=dx<0?-1:1
    const stride={facing:dir,dx,dy,yaw,distance,weight:1,standing:1,curl:0,speed:32}
    c.clearRect(0,0,260,202)
    c.save();c.translate(130,172);c.scale(2/scaleFor(a),2/scaleFor(a))
    animal(c,{...a,moving:true,state:'walk',action:'',dir},4.8,{stride})
    c.restore();frames++
    return c.getImageData(0,0,260,202).data
   }
   for(const d of [-1,1])for(const n of [0,9,17]){
    for(const angle of [0,Math.asin(.45),Math.PI/2,Math.acos(-.2),Math.acos(-.3),Math.acos(-.46),Math.acos(-.67),Math.PI]){
     const one=paint(d*(angle-.0001),n),two=paint(d*(angle+.0001),n)
     let diff=0
     for(let j=0;j<one.length;j+=4){
      if(Math.abs(one[j+3]-two[j+3])>55||one[j+3]>144&&two[j+3]>144&&Math.abs(one[j]-two[j])>55)diff++
     }
     worst=Math.max(diff,worst)
     if(diff>36)problems.push([a.id,d,angle,n,diff])
    }
   }
  }
  return {frames,worst,problems}
 }
 // Replay the winter turntable at the same gait and head tilt as the
 // 216-frame review. Inspect small regions in the skull's local space.
 window.shibaTurns=()=>{
  const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  c.canvas.width=c.canvas.height=336
  const dog=people.find(p=>p.species==='pup'),k=scaleFor(dog),failed=[]
  let frames=0
  for(const center of [15,37,76,204])for(const n of [center-2,center-1,center])for(const sign of [-1,1]){
   const t=n/24,yaw=sign*2*Math.PI*n/216,dx=Math.sin(yaw),dy=Math.cos(yaw),dir=Math.sign(dx)
   const a={...dog,x:0,y:0,dir,moving:true,state:'walk',action:''}
   const stride={dx,dy,yaw,standing:1,weight:1,speed:30,distance:32*t+12,stepDistance:32*t+12,run:0,spin:0,facing:dir}
   const {head}=animalRig(a,k,t+1.26,stride)
   c.clearRect(0,0,336,336)
   c.save();c.translate(168,168);c.scale(4*dir,4);c.rotate(-head.tilt)
   c.translate(-head.x,-head.y);c.scale(1/k,1/k)
   animal(c,a,t+1.26,{season:'winter',stride});c.restore()
   const rear=center===76,profile=center===37
   // The far ear must clear the forehead. The smile must not curl
   // back under the lip, and the white muzzle must leave the nape.
   const [x,y,w,h]=rear?[5,3,20,11]:profile?[16,9.5,6,2.75]:[8,-17,13,7]
   const p=c.getImageData(168+4*x,168+4*y,w*4,h*4).data
   let count=0
   for(let i=0;i<p.length;i+=4){
    if(p[i+3]>200&&(rear?p[i]>249&&p[i+1]>244&&p[i+2]>226:p[i]<117))count++
   }
   if(count>3)failed.push([n+1,dir,count])
   frames++
  }
  return {failed,frames}
 }
 window.seams=()=>{
   // Scan from the paw centre towards its shoulder at 4x. A second coat
   // outline crossing the leg would produce an ink-coloured pixel here.
   const el=document.createElement('canvas')
   el.width=440;el.height=440
   const ctx=el.getContext('2d',{willReadFrequently:true}),failed=[]
   let count=0
   for(const a of people.filter(o=>!['human','duck','seal','hermit'].includes(o.species))){
    const k=scaleFor(a),seed=hash(a.id)
    for(let i=0;i<36;i++){
     const distance=i*k*1.16
     const stride={dx:1,dy:0,weight:1,speed:39,distance,back:false}
     ctx.clearRect(0,0,440,440);ctx.save();ctx.translate(215,380);ctx.scale(4/k,4/k)
     animal(ctx,{...a,moving:true,state:'walk',dir:1,action:''},3.21,{stride})
     ctx.restore()
     const {paws}=pawCycle(a.species,k,distance,seed,1,0,1)
     const data=ctx.getImageData(0,260,440,160).data
     for(const f of paws.filter(p=>p.side===1)){
      for(let j=0;j<24;j++){
       const t=j/23
       const x=Math.round(215+4*(f.x*(1-t*.65)+f.anchorX*.88*t*.65))
       const y=Math.round(120+4*((f.y-2.8)*(1-t)-15*t))
       const a0=(x+440*y)*4
       if(data[a0]<87||data[a0+3]<225){failed.push({id:a.id,i,leg:f.end,x,y,red:data[a0],alpha:data[a0+3]});break}
       count++
      }
     }
    }
   }
   return {count,failed:failed.slice(0,6),n:failed.length}
 }
`,resolveDir:root},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1280,height:760}})
 await p.setContent('<style>body{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>')
 await p.addScriptTag({content:code})
 for(const [lab,...args] of [['camp',1780,2049,1.315],['orchard',919,763,1.1],['end',1750,2225,.78]]){
  await p.evaluate(a=>show(...a),args)
  await p.screenshot({path:artifact((process.argv[2]||'new')+'-'+lab+'.png')})
 }
 const ginger=await p.evaluate(()=>window.gingerPaws())
 console.log('Ginger forelegs',ginger)
 assert.equal(ginger.failures,0)
 const faces=await p.evaluate(()=>window.residentFaces())
 console.log('Resident headings',faces)
 assert.deepEqual(faces.failures,[])
 assert.equal(faces.langFrames,66)
 assert(faces.minSpan>38,'three-quarter face narrowed')
 assert(faces.maxFlip<125,'face flipped through the vertical')
 assert.deepEqual(await p.evaluate(()=>window.chefWrap()),[],'Chef wrap above an uncovered temple')
 const pin=await p.evaluate(()=>window.teacherPin())
 console.log('Teacher hair clip',pin)
 assert.equal(pin.failures,0)
 const details=await p.evaluate(()=>window.headDetails())
 console.log('Bun and hat rotation',details)
 assert.equal(details.failures,0)
 const cast=await p.evaluate(()=>window.residentLayers())
 assert.equal(cast.length,16)
 assert(cast.some(layer=>layer.id==='lang'))
 for(const layers of cast){
  console.log('Resident depth',layers)
  assert(layers.exposed&&layers.hidden&&layers.hooks&&layers.poles&&layers.profiles)
  assert.equal(layers.collars,288)
  assert.equal(layers.errors,0,layers.id+' hand occlusion or grip')
 }
 const shoulders=await p.evaluate(()=>window.bathShoulders())
 console.log('Turning at the hot spring',shoulders)
 assert(shoulders.frames>=1200)
 assert.equal(shoulders.breaks,0,'upper arm seam or gap')
 const hands=await p.evaluate(()=>window.rearHands())
 console.log('Rear-facing residents',hands)
 assert(hands.frames>0)
 assert.equal(hands.covered,0,'hand across back of coat')
 assert.equal(hands.missing,0,'hand lost behind sleeve or coat')
 const rain=await p.evaluate(()=>window.rainHands())
 console.log('Umbrella grip',rain)
 assert(rain.frames>0)
 assert.equal(rain.faceChanges,0,'shaft crosses face')
 const stats=await p.evaluate(()=>inspect())
 assert.deepEqual(await p.evaluate(()=>window.bubbleSeams()),[])
 const coats=await p.evaluate(()=>window.animalCoats())
 console.log('Animal neck and coat continuity',coats)
 assert.deepEqual(coats.failed,[])
 const marine=await p.evaluate(()=>window.marineTurns())
 console.log('Seal and hermit crab depth continuity',marine)
 assert.equal(marine.frames,192)
 assert.deepEqual(marine.problems,[])
 const turns=await p.evaluate(()=>window.shibaTurns())
 console.log('Shiba turntable',turns)
 assert.deepEqual(turns.failed,[])
 const seams=await p.evaluate(()=>window.seams())
 const count=new Set(stats.rows.map(row=>row[3])).size
 console.log('Scenery',stats.drawings,'camp edge variants',count,'legs',seams)
 assert(count>=13)
 assert.deepEqual(stats.clipped,[])
 assert.deepEqual(stats.cacheErrors,[])
 assert.deepEqual(stats.revisit,stats.samples.spring,'Returning from winter must restore spring')
 for(const [season,counts] of Object.entries(stats.drawings)){
  for(const [type,min] of Object.entries({tree:20,bush:26,flowers:12,mushroom:9,cart:6,fence:7,sign:7,bench:7,basket:7,bowl:8,flags:3,lamp:6,mail:2,ball:4,tent:1,fire:1,stump:5,cottage:2,shop:4,pond:1,dockRope:1,shell:2,seaRock:2,baySign:1,parasol:1,sandcastle:1})){
   assert(counts[type]>=min,'Insufficient drawings for '+season+' '+type)
  }
 }
 for(const key of ['ground','cart:0','cart:1','cart:2','cart:3','cart:4','cart:5','tree:2','bush:rose','bush:oats','flowers:0','pond:0','shop:0','cottage:book','cottage:fisher']){
  const pixels=Object.values(stats.samples).map(sample=>sample[key])
  assert(!pixels.includes(undefined)&&new Set(pixels).size===4,'Expected four distinct seasons for '+key+' '+pixels)
 }
 for(const {x,y,left,right,upper,leftX,rightX} of stats.signs){
  assert(leftX<x&&x<rightX&&Math.abs(upper)===1,'Misdirected sign at '+x+','+y+' ('+left+', '+right+')')
 }
 assert.equal(seams.n,0)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
