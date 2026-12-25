const assert=require('node:assert/strict')
const test=require('node:test')
const code=require('esbuild').buildSync({
 stdin:{contents:`
  export {hash} from './src/render/pen.js'
  export {trackSteps} from './src/actors/motion.js'
  export {stridePose,langScale} from './src/actors/stride.js'
  export {residentRig} from './src/actors/residentRig.js'
  export {footwork} from './src/actors/football.js'
 `,resolveDir:require('node:path').resolve(__dirname,'../..')},
 bundle:true,format:'cjs',write:false
}).outputFiles[0].text
const api={}
new Function('module',code)(api)
const {hash,trackSteps,stridePose,langScale:k,residentRig,footwork}=api.exports

test('the child runs on anchored shoes, with an airborne phase in all eight directions',()=>{
  const stride=trackSteps()
  for(let heading=0;heading<8;heading++){
    const x=Math.sin(heading*Math.PI/4),y=Math.cos(heading*Math.PI/4)
    const a={id:'lang',species:'human',dir:x<0?-1:1,x:0,y:0,running:true,moving:true,state:'walk'}
    let planted=0,air=0
    const feet=new Map()
    for(let i=0;i<180;i++){
      a.x+=x*74/60
      a.y+=y*74/60
      const s=stride(a,i*1000/60)
      const g=stridePose(a.species,k,s.facing,hash(a.id),i/60,s)
      if(i<45)continue
      assert.equal(s.jog,1)
      if(g.feet.every(f=>f.lift>.01))air++
      for(const foot of g.feet){
        const key=foot.side*s.facing
        const pos={x:a.x+k*foot.x*s.facing,y:a.y+k*foot.ground}
        const prev=feet.get(key)
        if(foot.lift>.0001){feet.delete(key);continue}
        if(prev){
          const shift=Math.hypot(pos.x-prev.x,pos.y-prev.y)
          assert(shift<.05,'slip '+shift+' facing '+heading)
          planted++
        }
        feet.set(key,pos)
      }
    }
    assert(planted>55 && air>10,'heading '+heading+' planted '+planted+' air '+air)
  }
})

test('the ball touches the shoe, comes back to the hand and only cues a partner on a pass',()=>{
  for(const dir of [-1,1])for(const friend of [null,'mochi']){
    const a={id:'lang',species:'human',dir,x:0,y:0,state:'play'}
    assert.equal(footwork(a),null)
    a.ball={x:dir*135,y:2,time:0,duration:7.03,friend}
    const cycles=Math.round(6/(friend?1.64:.88))
    for(const t of [0,7.03]){
      a.ball.time=t
      const {arms,ball}=residentRig(a,t,0,{season:'summer'},null)
      const {hand}=arms.find(p=>p.d===-dir)
      assert(Math.hypot(k*hand.x-ball.x,k*hand.y-ball.y)<13)
    }
    for(let i=0;i<cycles;i++){
      a.ball.time=.48+i*6/cycles
      const {legs,ball}=residentRig(a,a.ball.time,0,{season:'summer'},null)
      const {shoe}=legs.find(p=>p.d===-dir)
      const toe={x:k*(shoe.x+10*dir),y:k*(shoe.y-5)}
      const distance=Math.hypot(toe.x-ball.x,toe.y-ball.y)
      assert(distance<11 && distance>6,'toe '+distance)
      assert(ball.receive<.001)
      a.ball.time+=3/cycles
      const top=footwork(a)
      if(friend){
        assert(Math.abs(a.ball.x-top.x)<24)
        assert(top.receive>.99 && top.height<11)
      }else assert(top.receive===0 && top.height>37)
    }
  }
})

test('at the pier the boy turns toward the mooring, waves and lowers his hand before leaving',()=>{
  for(const dir of [-1,1]){
    const a={id:'lang',species:'human',state:'idle',action:'向小船挥手',dir,x:5700-45*dir,y:1442}
    const stride=trackSteps()
    const pose=i=>{
      const steps=stride(a,i*1000/30)
      return residentRig(a,i/30,0,{season:'spring',stride:steps},null)
    }
    const hand=p=>p.arms.find(arm=>arm.d===-dir).hand
    const low=hand(pose(0)).y
    let h=low
    for(let i=1;i<170;i++){
      const p=pose(i)
      assert(p.view.front<-.5 && p.view.dx*dir>0)
      h=Math.min(h,hand(p).y)
    }
    assert(low-h>18)
    assert(Math.abs(hand(pose(170)).y-low)<.1)
    a.action='低头找小螃蟹'
    const from=pose(171)
    for(let i=172;i<205;i++)pose(i)
    const bent=pose(205)
    assert(bent.head.y>from.head.y+4)
    assert(bent.head.angle*dir>.18)
    assert(bent.legs.every(l=>Math.abs(l.foot.lift)<.01))
  }
})

test('Lang turns to the caller before raising his free hand and relaxes it afterwards',()=>{
  for(const dir of [-1,1])for(const umbrellaSide of [-1,0,1]){
    const a={id:'lang',species:'human',state:'idle',dir,x:0,y:0}
    const stride={dx:.05*dir,dy:-.999,facing:dir}
    const options={season:'summer',stride,umbrellaSide}
    residentRig(a,0,0,options,null)
    let raised=0,back=0
    for(let i=1;i<=120;i++){
      a.reaction={kind:'call',dir,progress:i/120}
      const {arms,view}=residentRig(a,i/60,0,options,null)
      const free=arms.find(arm=>arm.response)
      assert.equal(free.d,umbrellaSide?-umbrellaSide:-dir)
      if(view.front<=0){
        back++
        assert(free.hand.y>free.elbow.y&&free.elbow.y>free.shoulder.y)
      }
      if(free.hand.y<free.shoulder.y-5&&view.front>.9)raised++
      if(i===120)assert(free.hand.y>free.elbow.y)
      if(umbrellaSide)assert(arms.find(arm=>arm.d===umbrellaSide).grip)
    }
    assert(back>12&&raised>25)
  }
})

test('the normal seaside walk keeps a steady cadence at wallpaper and display frame rates',()=>{
  for(const fps of [24,30,60])for(const pace of [27,30]){
    const stride=trackSteps()
    for(let i=0;i<8;i++){
      const r=Math.PI*i/4,dx=Math.sin(r),dy=Math.cos(r)
      const a={id:'lang',species:'human',state:'walk',moving:true,dir:dx<0?-1:1,x:0,y:0}
      const length=pace/(fps*Math.hypot(dx,dy/.515))
      let start
      for(let frame=0;frame<=fps*12;frame++){
        a.x+=dx*length
        a.y+=dy*length
        const s=stride(a,1000*frame/fps)
        if(frame===fps*2)start=s.humanCycles
        if(frame===fps*12){
          const cadence=(s.humanCycles-start)*2*60/10
          assert.equal(s.jog,0)
          assert(Math.abs(cadence-(pace===30?107:96))<1,'steps/min '+cadence)
        }
      }
    }
  }
})
