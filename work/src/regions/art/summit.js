import {pen,random,clamp} from '../../render/pen.js'
import {milk} from './brush.js'

// Keep the silhouette of each peak in world coordinates so clouds may
// drift in front while the stars and the northern lights stay behind it.
const screens=[new Map(),new Map()]
function saveRidge(row,x,y,turn,mirror,base){
 if(screens[row].has(x))return
 const mask=new Path2D()
 mask.rect(-3100,-4900,12400,6700)
 const matrix=new DOMMatrix().translate(x,y).rotate(turn*180/Math.PI).scale(mirror,1)
 mask.addPath(new Path2D(base),matrix)
 screens[row].set(x,mask)
}

export const skyline='M-2300 182 Q779 66 1461 176Q2020 305 2493 324Q3238 328 3838 170T6734 161'
export function panorama(c,season){
 const {path,line,oval,at}=pen(c)
 const winter=season==='winter'
 c.save()
 c.clip(new Path2D(skyline+'L6734 -4900L-2300 -4900Z'))
 const bg=c.createLinearGradient(0,-580,0,469)
 bg.addColorStop(0,'#99c7d2');bg.addColorStop(.65,'#b4d6d4');bg.addColorStop(1,'#fff2cf')
 c.fillStyle=bg;c.fillRect(-2000,-3800,9800,4219)
 const r=random(94562)
 for(let j=0;j<95;j++){
  const x=r()*6560-960,y=r()*831-704
  oval(x,y,44+r()*129,8+r()*19,'#fff3d571')
 }
 // Generate each peak from its own shoulders and ridges. The snow line
 // follows the facets so the range reads as one landscape at .4x.
 const snowLine=winter?1.43:season==='summer'?.59:.92
 for(let row=0;row<2;row++){
  for(let x=-1870;x<7320;x+=329+r()*463){
   const y=54+row*217+Math.sin(x*.00759)*61+r()*125
   const peak=224+r()*245+(!row?76:0),span=335+r()*274,slope=r()-.5
   const tall=r()>.5,snow=Math.min(.88,(.17+r()*.29)*snowLine)
   const cap=peak*snow,turn=(r()-.5)*.146
   at(x,y-peak,()=>{
    // Eroded left flank, windward summit, rock face, steep lower shoulder.
    const a=-span*(.74+slope*.42),b=span*(.87-slope*.35)
    const spine='M'+a+' '+peak+' Q'+a*.66+' '+peak*.78+' '+a*.53+' '+peak*.52+' L'+a*.38+' '+peak*.445+' L-21 17 Q-6 -5 5 0 L19 12 Q'+b*.29+' '+peak*.33+' '+b*.41+' '+peak*.36+'L'+b*.56+' '+peak*.63+' Q'+b*.84+' '+peak*.76+' '+b+' '+peak
    const base=spine+'l181 369H-865Z'
    saveRidge(row,x,y-peak,turn,tall?1:-1,base)
    const color=row?(tall?'#81a49e':'#82a9a6'):(tall?'#a6c0bf':'#9bbcc1')
    path(base,color,row?'#699297':'#81a4a7',2.49)
    c.save();c.clip(new Path2D(base))
    path('M3 2L'+(-.31*a)+' '+(peak*.96)+'l-72 -65l-53 97l-14 -119l-73 103l32 -133L'+(a*.45)+' '+peak+'L-20 32Z',row?'#5c85888f':'#7196a069',null)
    path('M-2 1L'+(.32*a)+' '+(peak*.87)+'l-6 -57l-62 43l23 -61l-147 120L-109 75Z','#ebefdb49',null)
    path('M-532 -50L523 -40L548 '+cap+' L'+b*snow+' '+cap+'l-55 -42l-13 22L32 '+cap*.68+'L7 '+cap*.94+'L-19 '+cap*.51+'L-41 '+cap+'l-8 -31l-61 37l14 -36L-437 '+cap*1.28+'Z',row?'#faf0d9':'#fff3dc','#90aba8',2.04)
    for(let j=0;j<7;j++){
     const side=j%2?-1:1
     const u=(.37+r()*.52)*peak
     line('M'+(u*(.11+r()*.49)*side)+' '+u+'l'+side*(6+11*r())+' '+(14+r()*23),j%3?'#e6ebd59c':'#60898e66',2.86)
    }
    c.restore()
   },tall?1:-1,turn,1)
  }
 }
 // Layers of distant woodland and cloud soften the line below the peaks.
 for(let j=0;j<3;j++){
  let d='M-2150 490'
  for(let x=-2150;x<7220;x+=43){
   const y=134+j*52+45*Math.sin(x/277+j*1.48)+39*Math.cos(x/166+j*2.16)-r()*12
   d+='L'+x+' '+y+'l9 -15l5 11l8 -5l5 12'
  }
  path(d+'L7380 612H-2200Z',['#a6b9aa','#95afa4','#76978d'][j],null)
 }
 const haze=c.createLinearGradient(0,107,0,347)
 haze.addColorStop(0,'#fff3da00');haze.addColorStop(1,'#f8edcf98')
 c.fillStyle=haze;c.fillRect(-2000,107,9800,326)
 c.restore()
 line(skyline,winter?'#b6c7c1':'#97ae93',2.2)
}

export function nightSky(c,t,sky,view){
 const {left,right,top,has}=view
 if(top>236||sky.daylight>=.39)return
 const {star}=pen(c)
 const cover=row=>{
  for(const [x,mask] of screens[row])if(x>left-820&&x<right+820)c.clip(mask,'evenodd')
 }
 c.save()
 cover(1)
 if(sky.aurora){
  c.save()
  c.globalCompositeOperation='screen'
  const spacing=(right-left)>3100?16:8
  const start=Math.floor(left/spacing)-3,stop=Math.ceil(right/spacing)+3
  for(let j=0;j<2;j++){
   const green=j===0
   const phase=t*(green?.185:.113)+j*1.23
   const edge=x=>75-67*j+73*Math.sin(x/272+phase)+31*Math.cos(x/162+phase*.74)+16*Math.sin(x/88+phase)
   // Vary the height along the curtain. Feather both ends of each
   // thread so even a distant view has no hard bar across the peaks.
   for(let n=0;n<34;n++){
    const u=n/33
    c.beginPath()
    for(let k=start;k<=stop;k++){
     const x=k*spacing,fold=Math.sin(x/228+phase)*37+Math.cos(x/111+phase)*19
     const y=edge(x)-u*(169+fold)
     c.lineTo(x-u*fold,y)
    }
    c.lineWidth=11
    c.strokeStyle=green?(u<.39?'#66e7b5':'#61bfdd'):'#b294df'
    c.globalAlpha=(green?.28:.18)*Math.min(1,u*12)*(1-u)**1.54
    c.stroke()
   }
   for(let k=start;k<=stop;k++){
    const x=k*spacing
    const ray=clamp(.31+.28*Math.cos(x/63+phase)+.13*Math.sin(phase*2+k*1.81)+.21*Math.sin(k*4.32))
    if(ray<.09)continue
    const y=edge(x)-13
    const height=51+ray*117,tilt=-12+15*Math.cos(x/87)
    c.lineWidth=1.8+ray*3.46;c.strokeStyle=green?'#afffde':'#efcbff'
    for(let slice=0;slice<4;slice++){
     c.beginPath()
     c.moveTo(x+tilt*slice*.25,y-height*slice*.25)
     c.lineTo(x+tilt*(slice+1)*.25,y-height*(slice+1)*.25)
     c.globalAlpha=ray*.096*(1-slice*.26);c.stroke()
    }
   }
  }
  c.restore()
 }
 cover(0)
 for(let i=0;i<327;i++){
  const x=Math.cos(i*3.015)*2860+2210,y=129-928*Math.abs(Math.sin(i*12.94))
  if(has(x,y,14))star(x,y,.91+1.96*Math.abs(Math.sin(t*.63+i*.27)),milk)
 }
 c.restore()
}
