import {pen,clamp,random,canvas} from '../render/pen.js'
import {paper} from '../scenery/ground.js'
import {breeze} from '../scenery/breeze.js'
import {solarHours,wrap} from './clockScene.js'
import {highland,seascape} from './telescopeLand.js'

const {sin,cos,PI}=Math
const smooth=v=>(v=clamp(v),v*v*(3-2*v))
const wrapAt=(v,w)=>v-w*Math.floor(v/w+.5)

function mix(a,b,f){
 const x=parseInt(a.slice(0,6),16),y=parseInt(b.slice(0,6),16)
 return [16,8,0].map(k=>Math.round((x>>k&255)*(1-f)+(y>>k&255)*f).toString(16).padStart(2,'0')).join('')+a.slice(6)
}
// Follow the same local twilight and regional weather as the world. Manual
// clock changes move the sky. They never fast-forward wind or rain.
function lighting(sky){
 const light=sky.daylight,night=1-smooth((light-.015)/.43)
 const storm=sky.kind==='storm',snow=sky.kind==='snow',wet=storm||sky.kind==='rain'
 const cloud=sky.kind==='cloud',fog=sky.kind==='fog',covered=wet||snow||fog
 const haze=fog?.77:storm?.52:wet?.32:snow?.33:cloud?.13:0
 const warm=sky.dusk*(covered?.23:cloud?.68:.98)
 const veil=mix('434f69',storm?'485a73':wet?'758d9d':'c3d4d5',light)
 // The same local sky is reused for many frames between weather ticks.
 const colours=new Map()
 function shade(dark,day,sunset=day){
  const key=dark+'/'+day+'/'+sunset
  if(colours.has(key))return colours.get(key)
  let a=mix(dark,day,light)
  if(warm>.01)a=mix(a,sunset,warm)
  if(haze)a=mix(a,veil,haze*.78)
  colours.set(key,'#'+a)
  return '#'+a
 }
 const [rise,set]=solarHours(sky),arc=wrap(set-rise)||12
 const date=new Date(sky.when),hour=date.getHours()+date.getMinutes()/60
 const up=wrap(hour-rise)<arc,span=up?arc:24-arc
 const u=sky.isPolar?wrap(hour-6)/24:clamp(wrap(hour-(up?rise:set))/span)
 const orbX=310*u-155
 return {light,night,storm,snow,wet,cloud,fog,covered,shade,visibility:1-haze,
  sun:sky.isPolar?sky.isPolar==='day':up,orbX,orbY:68-216*sin(PI*u)}
}

// Broad, overlapping strokes and a few very small stars along the river
// of light. Seed positions once per sheet so panning never rearranges it.
const stars=(()=>{
 const r=random(1901)
 return Array.from({length:470},(_,i)=>{
  const y=r()*612-495,x=i<290?r()*1300-650:y*.76+145+(r()+r()+r()-1.5)*128
  return {x,y,size:i<290?.52+1.31*r():.3+r()*.82,flare:i%17===4&&i<290,phase:r()*15}
 })
})()
function constellations(g){
 const {c,night,cloud,sky,t,shade,star,oval,glow}=g
 if(night<.01||g.covered)return
 c.save()
 c.globalAlpha=night*(cloud?.52:1)
 const nebula=c.createLinearGradient(-66,-122,127,-268)
 nebula.addColorStop(0,'#89a7df00');nebula.addColorStop(.41,'#abb0e524')
 nebula.addColorStop(.72,'#94c4ef12');nebula.addColorStop(1,'#b1b4e500')
 c.fillStyle=nebula;c.fillRect(-656,-500,1312,613)
 for(const s of stars){
  if(!g.inFrame(s.x,s.y,15))continue
  const pulse=1+.18*sin(t*1.13+s.phase)
  if(s.flare){glow(s.x,s.y,11*pulse,'#ffe7ae68');star(s.x,s.y,4.3*pulse,'#fff5bf')}
  else oval(s.x,s.y,s.size*pulse,s.size*pulse,s.phase<8?'#fff5d4c9':'#eef4ffac')
 }
 // Seven familiar lights above the trees, with no lines drawn between them.
 for(const [i,[x,y]] of [[-173,-137],[-150,-150],[-130,-158],[-106,-149],[-68,-164],[-61,-141],[-91,-128]].entries()){
  glow(x,y,9,'#ffedb354');star(x,y,3.1+.54*sin(t+i),shade('fff4ca','ffffff'))
 }
 if(sky.aurora){
  // Faint, feathered ribbons. No solid edge across the constellations.
  for(let i=0;i<2;i++){
   const ribbon=c.createLinearGradient(0,-276,0,10)
   const colour=i?'#7ed6ee':'#8bf7c1'
   ribbon.addColorStop(0,colour+'00');ribbon.addColorStop(.64,colour+'92');ribbon.addColorStop(1,colour+'02')
   c.fillStyle=ribbon
   for(let j=0;j<14;j++){
    c.beginPath()
    for(let x=-653;x<=660;x+=12){
     const swing=32*sin(x*.014+t*.18+i*.52)+12*sin(.021*x-t*.29)
     c.lineTo(x,-92+swing+18*i+2.4*j)
    }
    c.lineTo(670,-278);c.lineTo(-653,-278);c.closePath()
    c.globalAlpha=night*.051*sin(PI*(j+.5)/14);c.fill()
   }
  }
 }
 const phase=(t+18)%23
 if(!cloud&&phase<1.55){
  const u=phase/1.55,x=193-u*272,y=-211+u*132
  c.globalAlpha=night*sin(PI*u)
  const streak=c.createLinearGradient(x,y,x+109,y-53)
  streak.addColorStop(0,'#fffbe5');streak.addColorStop(1,'#ffeed000')
  c.beginPath();c.moveTo(x,y);c.lineTo(x+109,y-53)
  c.strokeStyle=streak;c.lineWidth=2.2;c.stroke()
  star(x,y,5,'#ffecac');glow(x,y,10,'#ffdc8e92')
 }
 c.restore()
}
function luminary(g){
 const {c,sky,t,light,orbX:x,orbY:y,sun,shade,at,oval,line,glow}=g
 if(g.covered)return
 c.save();c.globalAlpha=(g.cloud?.48:1)*(sun?smooth(light*2.25):smooth(1-light*1.8))
 at(x,y,()=>{
  glow(0,0,sun?124:90,sun?'#fff4adad':'#fff9d05c')
  if(sun){
   for(let i=0;i<13;i++)at(0,0,()=>line('M0 -40v-'+(5+i%3*3),'#fff6c1',2.6),1,i*2*PI/13+t*.016)
   oval(0,0,32,31.5,shade('ffc285','ffda77','ffac5d'),'#fff7d4',3)
   line('M-21 -10Q-17 -19 -6 -22M2 -23l3 1','#fff2b6',3.3)
  }else{
   oval(0,0,36,36,'#fdf2c8')
   // The moon waxes across the month. Keep the dark limb softly visible.
   const phase=(sky.when/86400000-5.75)/29.53*2*PI
   const d=cos(phase),wax=sin(phase)>0?1:-1
   for(const [u,v,r] of [[-17,-15,6.5],[-10,-6,2.1],[13,20,3.7],[20,14,1.9]])oval(u,v,r,r*.92,'#eccd8b8c')
   c.save();c.scale(wax,1)
   c.beginPath();c.arc(0,0,36,-PI/2,PI/2,true)
   c.bezierCurveTo(d*48,36,d*48,-36,0,-36)
   c.fillStyle='#455079de';c.fill();c.restore()
   oval(0,0,36,36,null,'#fff8dd8a',1.45)
  }
 })
 c.restore()
}

// Clouds have individual silhouettes and a shaded, scalloped underside.
const clouds=[
 'M-106 9 Q-107 -5 -82 -8Q-83 -22 -67 -25Q-61 -41 -39 -33C-29 -67 12 -60 20 -36Q48 -48 61 -19 Q83 -24 85 -7Q110 -7 109 5Q98 12 74 11L42 14Q17 12 -5 15Q-41 19 -59 12Q-97 17 -106 9Z',
 'M-135 3Q-131 -6 -111 -5Q-101 -19 -80 -14Q-61 -38 -41 -26C-40 -73 22 -72 24 -39Q51 -53 65 -24Q81 -30 88 -14Q111 -18 117 -5Q141 -4 142 6C111 17 78 7 61 11Q49 15 22 11 C-10 19 -55 10 -76 12Q-125 15 -135 3Z',
 'M-94 4Q-88 -6 -78 -4Q-72 -20 -52 -14C-48 -42 -23 -45 -11 -30Q-3 -48 24 -41 Q45 -36 49 -19Q80 -18 79 -5Q103 -4 105 5C65 6 71 13 30 9 Q8 15 -33 10Q-69 16 -94 4Z'
].map(d=>new Path2D(d))
function drift(g,x,y,k,i,opacity){
 const {at,c,shade,line,path,overcast}=g
 if(!g.inFrame(x,y,148*k))return
 const shape=clouds[i%3]
 at(x,y,()=>{
  c.globalAlpha*=opacity
  c.fillStyle=overcast?shade('5d7192','c9d3d8','efc8b4'):shade('7a8fb8','fffbed','ffe2b5')
  c.fill(shape)
  c.save();c.clip(shape)
  path('M-151 -10Q-105 -1 -82 -6 Q-67 4 -34 -3Q0 1 12 -17 Q26 -9 46 -12Q69 2 95 -7L149 -19V31H-151Z',overcast?shade('465873','a6b8c4','dfa992'):shade('5e79a4','e0eff0','f2bc9a'),null)
  c.restore()
  c.globalAlpha*=overcast?.25:1-g.night*.72
  c.lineWidth=Math.min(1.45,1.7/k);c.strokeStyle=shade('a6b9d2','fffefa','fff0c9');c.stroke(shape)
  if(k>1.73||overcast)return
  const edge=shade('a5bfda','fffef2','ffdfb4')
  if(i%3===0)line('M-74 -13 Q-72 -22 -62 -21 M-28 -34Q-22 -50 -4 -48',edge,2.44)
  if(i%3===1)line('M-28 -35 Q-23 -52 -4 -53 M35 -35Q51 -35 53 -30',edge,2.4)
  if(i%3!==1)line('M-76 20q27 1 39 0 M-26 19h31 M39 14l27 1',edge,1.86)
 },i%2?k:-k,0,k*(i%3===1?1.21:1))
}
// Arrange gaps between the clouds at different heights. The two skies
// share the weather, but have different sight lines above the horizon.
const fairClouds=[
 [-673,-372,.89],[-346,-401,1.26],[-66,-348,.83],[274,-403,.74],[522,-316,1.1],
 [-568,-178,.66],[-173,-86,1.06],[197,-169,.81],[445,-120,1.27],[711,-262,.84],
 [-655,27,.93],[-407,-52,.59],[-51,26,.45],[152,-3,1.04],[610,-18,.74]
]
const lowClouds=[
 [-687,-283,1.32],[-319,-227,.88],[19,-198,1.18],[233,-268,.72],[523,-233,.8],
 [-794,-98,1.32],[-474,-65,.85],[-194,0,1.36],[89,-57,.97],[370,-60,.81],[658,-63,1.31]
]
function cirrus(g,x,y,k){
 const {at,path,line,shade,c}=g
 const white=shade('81b4ce','fffcef','ffedc6')
 at(x,y,()=>{
  c.globalAlpha*=.33*(1-g.night)
  path('M-125 9Q-49 4 -33 -2Q-23 -9 -8 -7Q-2 -17 17 -10Q26 -4 43 -5 Q70 -4 114 -5C72 1 -36 11 -125 9Z',white,null)
  line('M-48 14Q-34 11 12 11M21 10l18 -1 M-19 -13l18 -4',white,1.65)
 },k,-.034)
}

function skyView(g){
 const {c,t,shade,night,sky,wet,snow,fog,storm,cloud,visibility}=g
 const grey=g.overcast
 const wash=c.createLinearGradient(0,-388,0,136)
 wash.addColorStop(0,shade('17264b',grey?'83a2bb':'62b6d8','827da4'))
 wash.addColorStop(.5,shade('314777',grey?'b2c4d2':'97d7e7','db9698'))
 wash.addColorStop(.78,shade('576f9d',grey?'e0e4e4':'caebed','ffb67d'))
 wash.addColorStop(1,shade('a9b0c2','fff4d7','ffe1a0'))
 c.fillStyle=wash;c.fillRect(-656,-495,1312,953)
 constellations(g)
 luminary(g)
 const {drive,turn}=breeze(t,sky)
 const cloudTime=turn*(1+drive)
 const side=g.sea?-1:1
 if(!grey&&night<1){
  for(const [x,y,k] of [[-560,-362,.75],[-224,-285,.87],[86,-242,.91],[396,-344,1.14],[531,-192,.6],[-366,-112,.85],[35,-48,.61]]){
   cirrus(g,wrapAt(side*x+cloudTime*.8,1620),y,k)
  }
 }
 const bank=(sheets,opacity,scale)=>{
  sheets.forEach(([u,v,z],i)=>{
   const k=z*scale
   const x=wrapAt(side*u+cloudTime*(.66+k*1.08),1960)
   if(Math.abs(x)<648+150*k)drift(g,x,v+(g.sea?17*cos(i):0),k,i+(g.sea?1:0),opacity)
  })
 }
 bank(fairClouds,(grey?.41:.82)*(1-.83*night),grey?1.35:1)
 if(cloud||grey)bank(lowClouds,grey?.65:.78*(1-night*.49),grey?1.72:1.29)
 if(grey){
  for(let i=0;i<6;i++){
   const x=wrapAt(i*422-132+cloudTime*3.25,2532)
   const y=(storm?-92:-141)+25*sin(i*2.5)+6*sin(i+t*.23)
   if(Math.abs(x)<1080)drift(g,x,y,2.38,i,.84)
  }
 }
 for(let j=0;j<8;j++){
  const x=wrapAt(-777+j*229+cloudTime*1.24,1832)
  drift(g,x,63+19*sin(j*4.71),.67+(.46+.35*sin(j*2.3)),j+3,.59-.4*night)
 }
 if(fog||snow||wet)g.haze(-29,2,.83*(1-visibility))
}

function balloon(g){
 const {at,c,t,path,line,shade,light}=g
 if(g.sea||g.covered||g.cloud||light<.54)return
 // West of the main peak, just beyond the edge of the resting view.
 const ink=shade('58415a','935748','954e46')
 const hull=shade('a44d4d','e88458','df6848')
 const canvas=shade('cf9a7b','ffe8a9','ffd287')
 at(-346+43*sin(t*.041),-165+9*sin(t*.27),()=>{
  c.globalAlpha*=smooth((light-.54)/.26)
  line('M-12 11L-6 34 M11 12L6 34 M0 16v15',ink,1.3)
  path('M-9 24C-16 12 -34 4 -34 -21 C-34 -64 34 -68 34 -23Q36 -3 9 23Z',hull,ink,1.75)
  path('M-7 22 Q-49 -39 -6 -54Q-21 -36 -3 22Z M6 22Q48 -39 6 -54Q22 -36 2 22Z',canvas,null)
  path('M-33 -14Q-24 -7 -18 -10Q-10 -4 0 -8Q9 -5 17 -11Q28 -8 33 -16L32 -12 Q25 -6 18 -8Q9 -2 0 -5Q-10 0 -19 -7Q-29 -5 -32 -10Z','#fff2c8',null)
  line('M-32 -16Q-25 -11 -19 -13 Q-10 -6 0 -10Q8 -7 18 -13Q26 -10 33 -18 M-6 18h12',ink,1.1)
  line('M-26 -35q4 -11 12 -13 M-7 -48l2 -1','#fff4cf',2.4)
  path('M-8 31L8 30L6 41L-5 41Z','#b88253',ink,1.65)
  line('M-6 33h12','#ffdc91',2.8)
 },.96,.053*sin(.67*t))
}

function birds(g){
 const {t,path,at,light,covered,sea,shade}=g
 if(light<.48||covered)return
 const stroke=shade('555270','516270','906155')
 const x=wrapAt(76+t*15,1650)
 for(let i=0;i<3;i++){
  const q=t*2.7+i*1.6
  const flap=sin(q)*smooth(.45+.78*cos(t*1.74+i))
  const wing=6+7.1*flap,elbow=8+3*flap
  at(x-41*i,-77+12*sin(t*.53+i*.54)+(i===1?-29:6*i),()=>{
   path('M-19 '+(-wing)+'Q-10 '+(-elbow-3)+' -1 -2Q7 '+(-elbow-3)+' 17 '+(-wing-1)+'Q9 '+(-elbow+1)+' 3 0L5 1L1 2Q0 5 -2 4L-4 2Q-9 '+(-elbow+1)+' -19 '+(-wing)+'Z',sea?'#fffbdf':stroke,stroke,1.24)
  },(sea?.92:.69)-i*.105,.13*cos(t*.72+i))
 }
}

function weather(g){
 const {c,sky,t,fog,snow,wet,storm,shade,line,oval}=g
 if(fog||sky.mist>.22){
  for(let i=0;i<(fog?5:2);i++)g.haze(22+i*78+14*sin(t*.13+i),1.1+i*.09,fog?.46:.18)
 }
 if(!wet&&!snow)return
 // Snow and rain cross the line of sight, including when tilted all the
 // way up. Keep particles from changing place when the player zooms.
 const r=random(383),wind=storm?62:33
 const flakes=snow?194:storm?303:220
 const colour=shade('f2faff','fffcf1','fff6da')
 c.save()
 for(let i=0;i<flakes;i++){
  const k=.43+r()*.84,period=960
  const y=(r()*period+t*k*(snow?47:391))%period-504
  const x=wrapAt(1331*r()-t*k*wind+(snow?22*sin(1.87*t*k+i):0),1331)
  const opacity=(.41+.34*r())*k
  if(!g.inFrame(x,y,32))continue
  c.globalAlpha=opacity
  if(snow){
   oval(x,y,2.3*k,2.5*k,colour)
   if(i%12===0)line('M'+x+' '+y+'m-4 0h8m-4 -4v8',colour,1.38)
  }else line('M'+x+' '+y+'l-'+(k*wind*.056)+' '+k*22,colour,k*1.55)
 }
 c.restore()
}

function painting(c,sky,lighting,t,view){
 const radius=300/view.z
 const inFrame=(x,y,r)=>Math.abs(x-view.x)<=radius+r&&Math.abs(y-view.y)<=radius+r
 const g={...pen(c),...lighting,inFrame,t,sky,sea:sky.region==='isle',overcast:lighting.covered}
 g.haze=(y,k,a)=>{
  const tint=g.shade('acc6db','faf9e9','ffdfbe')
  c.save();c.globalAlpha*=a
  const h=c.createLinearGradient(0,y-75*k,0,y+78*k)
  h.addColorStop(0,tint+'00');h.addColorStop(.49,tint+'db');h.addColorStop(1,tint+'00')
  c.fillStyle=h;c.fillRect(-660,y-75*k,1320,155*k)
  for(let i=0;i<5;i++){
   const x=wrapAt(-652+i*413+t*(3+2*k),2065)
   g.at(x,y+sin(i*48+t*.17)*26,()=>{
    const puff=c.createRadialGradient(0,0,0,0,0,1)
    puff.addColorStop(0,tint+'dc');puff.addColorStop(.52,tint+'87');puff.addColorStop(1,tint+'00')
    c.fillStyle=puff;c.fillRect(-1,-1,2,2)
   },(164+24*cos(i))*k,.047*sin(i),15*k)
  }
  c.restore()
 }
 skyView(g)
 balloon(g)
 birds(g)
 if(g.sea)seascape(g)
 else highland(g)
 weather(g)
}

// Blend a small softened copy only at the edge of the glass. The centre
// remains at native resolution, and the UI never passes through this lens.
function glass(c){
 const size=128,soft=canvas(size,size),s=soft.getContext('2d')
 const mask=s.createRadialGradient(64,64,41,64,64,64)
 mask.addColorStop(0,'#0000');mask.addColorStop(.49,'#0002');mask.addColorStop(.83,'#000b');mask.addColorStop(1,'#000')
 const vignette=c.createRadialGradient(0,0,182,0,0,300)
 vignette.addColorStop(0,'#10212800');vignette.addColorStop(.53,'#14232e12')
 vignette.addColorStop(.83,'#1424334a');vignette.addColorStop(.96,'#050a0cb5');vignette.addColorStop(1,'#000')
 const grain=c.createPattern(paper(),'repeat')
 return image=>{
  s.clearRect(0,0,size,size)
  s.save();s.filter='blur(1.4px)';s.drawImage(image,0,0,size,size)
  s.globalCompositeOperation='destination-in';s.filter='none';s.fillStyle=mask;s.fillRect(0,0,size,size);s.restore()
  c.drawImage(soft,-300,-300,600,600)
  c.fillStyle=grain;c.fillRect(-300,-300,600,600)
  c.fillStyle=vignette;c.fillRect(-300,-300,600,600)
  const {line}=pen(c)
  line('M-245 -121Q-214 -192 -153 -224 M-140 -233l7 -4','#fffde146',5.6)
  line('M219 153 Q200 186 176 201','#fffbd638',3.7)
 }
}

export function scopePainter(el,m,aim,opened){
 const site=m.region,c=el.getContext('2d',{alpha:false})
 const optical=glass(c),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let frame,last=-Infinity,lastSky,palette,view={}
 function render(ms){
  frame=requestAnimationFrame(render)
  const moved=view.x!==aim.x||view.y!==aim.y||view.z!==aim.z
  const interval=1000/Math.min(30,m.settings.fps)
  if(!moved&&ms-last<interval-1)return
  const size=Math.min(1440,Math.round(el.clientWidth*Math.min(2,devicePixelRatio||1)))
  if(!size)return
  if(quiet.matches&&!moved&&size===el.width&&site.sky===lastSky)return
  last=ms
  if(size!==el.width||size!==el.height)el.width=el.height=size
  if(lastSky!==site.sky){lastSky=site.sky;palette=lighting(lastSky)}
  Object.assign(view,aim)
  const k=size/600
  c.setTransform(k,0,0,k,size/2,size/2)
  c.save();c.scale(view.z,view.z);c.translate(-view.x,-view.y)
  painting(c,lastSky,palette,quiet.matches?0:Math.max(0,ms-opened)/1000,view)
  c.restore();optical(el)
  if(!el.dataset.ready)el.dataset.ready='true'
 }
 render(performance.now())
 return ()=>cancelAnimationFrame(frame)
}
