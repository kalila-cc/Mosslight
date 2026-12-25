import {INK} from '../render/pen.js'
import {sway} from './breeze.js'

// Two ties stay on the mast. The weave loses a little projected length
// in the troughs and carries the painted hem and stitches along with it.
export function pennant(hang,x,y,width,height,colour,fork=false,lean=0){
 hang(x,y,[-4,-height-4,width+5,height+13],(c,air)=>{
  const {cloth,time,phase,wet,frost}=air
  const wave=4.88*time+.81*Math.sin(phase)+.36*Math.sin(1.83*phase)
  const ripple=Math.min(width*.14,height*.29)*(.28+1.15*cloth)
  const length=width*(.84+.15*cloth-.024*Math.cos(wave))
  const droop=height*((wet?.51:frost?.44:.35)*(1-cloth)+.04)
  function point(u,v){
   const s=wave-u*5.41
   const dx=lean*v+u*(length+.86*Math.cos(s))
   const dy=u*(droop*u+ripple*(Math.sin(s)+.19*Math.sin(1.73*s+.35*time)))
   return [dx,dy+height*v*(1+.055*u*Math.cos(s))]
  }
  const edge=(u,bottom)=>point(u,(bottom?.5:-.5)*(fork?1:1-u))
  c.lineJoin=c.lineCap='round'
  c.beginPath()
  c.moveTo(...edge(0,false))
  for(let i=1;i<=16;i++)c.lineTo(...edge(i/16,false))
  if(fork){
   for(let i=1;i<=4;i++)c.lineTo(...point(1-.26*i/4,-.5+i/8))
   for(let i=1;i<=4;i++)c.lineTo(...point(.74+.21*i/4,i/8))
  }
  for(let i=15;i>=0;i--)c.lineTo(...edge((fork?.95:1)*i/16,true))
  c.closePath()
  c.fillStyle=colour;c.fill()
  c.strokeStyle=INK;c.lineWidth=width<35?1.59:1.89;c.stroke()
  c.clip()
  c.beginPath()
  for(let i=0;i<=16;i++){
   const u=i/16
   c.lineTo(...point(u,.34*(fork?1:1-u)))
  }
  c.lineTo(width+3,height+12);c.lineTo(-3,height+12)
  c.fillStyle='#8d433733';c.fill()
  c.beginPath()
  c.moveTo(...point(.13,-.24))
  for(let i=3;i<=7;i++)c.lineTo(...point(i/16,-.23+i*.012))
  c.moveTo(...point(.13,.05));c.lineTo(...point(.21,.06))
  c.strokeStyle='#fff1c0';c.lineWidth=1.67;c.stroke()
 },true)
}

// The two upper corners are sewn to the line. Bending the lower edge
// instead of rotating the entire patch keeps both stitches on that line.
export function bunting(hang,cloth,back=false){
 const min=Math.min(...cloth.map(p=>p.y)),max=Math.max(...cloth.map(p=>p.y))
 const span=Math.max(...cloth.map(p=>Math.abs(p.x)))+26
 hang(0,min,[-span,-9,span,max-min+35],(c,air)=>{
  c.lineJoin=c.lineCap='round'
  c.strokeStyle='#7e6049'
  for(const {x,y,angle,sx,sy,cut,tip,fill} of cloth){
   const local=air.time-x/324
   const bend=sway(air,3.17,-x*.0098+tip*.14)
   const lift=air.cloth*(.51+.49*Math.cos(4.12*local+cut))
   c.save()
   c.translate(x,y-min);c.rotate(angle)
   c.transform(sx,0,sy*(.28*bend+.16*lift),sy*(1-.25*lift),0,0)
   c.beginPath()
   c.moveTo(-10,0);c.quadraticCurveTo(0,1.23,10,0)
   if(cut<.31){
    c.quadraticCurveTo(8-2*lift,11,9,18-lift)
    c.lineTo(-1,14);c.lineTo(-10,20)
    c.quadraticCurveTo(-7-2*lift,8,-10,0)
   }else if(cut<.47){
    c.quadraticCurveTo(10,9,4,14)
    c.quadraticCurveTo(-7,22,-10,0)
   }else{
    c.quadraticCurveTo(3-2*lift,9,tip,22)
    c.quadraticCurveTo(-5-2*lift,14,-10,0)
   }
   c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=1.47;c.stroke()
   c.clip()
   c.beginPath();c.moveTo(-7,2);c.quadraticCurveTo(1,3.73,7,2)
   c.moveTo(-6,6);c.lineTo(-4.47,9)
   c.strokeStyle='#fff4d2af';c.lineWidth=1.53;c.stroke()
   c.restore()
  }
 },back)
}
