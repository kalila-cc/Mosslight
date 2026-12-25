// Shapes are relative to the sole of the feet. A contour is kept separate
// from its wash so a little uninked paper is left at changes of direction.
import {pen} from '../render/pen.js'
import {nib} from '../render/nib.js'
import {ease} from './animalRig.js'
import {bodyFur} from './animalFur.js'
import {base,ink,ivory,cream} from './animalPalette.js'
export {base,ink,ivory,cream,paper} from './animalPalette.js'
const coats={
 cat:'M-24 -46 Q-28 -43 -33 -37 L-28 -39 C-34 -33 -37 -29 -36 -26 L-31 -28 Q-36 -17 -34 -12 Q-32 -9 -29 -9 L-30 -7 L-21 -6 Q-15 0 -7 -3 Q-2 0 3 -3 Q11 2 18 -4 L21 -3 Q30 -6 32 -11 L34 -10 Q37 -20 31 -27 L35 -26 Q36 -31 30 -36 L35 -36 Q34 -42 25 -46',
 dog:'M-21 -46 Q-26 -41 -28 -36 L-27 -37 C-33 -32 -39 -21 -34 -11 Q-28 -2 -9 -4 Q1 -2 8 -4 Q15 -2 20 -5 C29 -6 32 -19 28 -25 Q34 -32 23 -46',
 bun:'M-22 -44 Q-30 -41 -27 -38 L-31 -35 L-29 -34 C-40 -22 -36 -8 -30 -8 Q-29 -4 -23 -4 Q-18 0 -12 -3 Q-6 1 1 -2 Q8 0 13 -3 Q19 1 23 -4 Q34 -5 34 -17 Q35 -28 29 -34 L31 -34 Q30 -39 24 -44',
 snow:'M-24 -44 L-31 -40 L-29 -39 Q-36 -36 -35 -31 L-31 -32 Q-36 -26 -38 -21 L-35 -22 Q-39 -18 -37 -12 Q-31 -8 -25 -8 L-26 -5 L-19 -5 Q-16 -2 -9 -3 L-9 -1 L-2 -3 Q2 1 8 -3 Q15 0 22 -5 L24 -3 Q35 -6 36 -12 Q40 -19 34 -25 L37 -24 Q38 -30 32 -33 L36 -33 Q34 -38 30 -40 L32 -41 L25 -45',
 tux:'M-23 -46 Q-35 -40 -31 -34 L-34 -33 Q-34 -29 -31 -28 Q-36 -18 -32 -12 Q-27 -4 -16 -5 Q-8 -1 -1 -3 Q8 0 15 -4 Q25 -1 32 -12 Q35 -22 31 -30 L34 -30 Q32 -34 30 -35 L32 -36 Q31 -43 25 -46',
 fox:'M-19 -42 Q-28 -39 -28 -33 L-24 -34 Q-33 -23 -29 -13 Q-26 -6 -19 -6 L-15 -3 Q-7 -5 -3 -3 Q0 0 9 -4 Q21 0 24 -7 Q33 -10 28 -31 L32 -30 Q28 -38 21 -42',
 pup:'M-21 -45 Q-30 -41 -29 -34 Q-36 -28 -34 -16 Q-33 -10 -27 -7 C-26 -2 -18 0 -14 -4 Q0 -1 14 -4 C18 -.7 25 -2 26 -7 Q28 -8 29 -10 L31 -9 Q35 -16 28 -32 L30 -31 Q31 -38 21 -45',
 bear:'M-23 -44 Q-33 -42 -32 -33 Q-41 -13 -30 -8 Q-26 -3 -20 -4 Q-15 -1 -6 -3 Q3 0 12 -3 Q23 -2 29 -6 C39 -11 34 -39 22 -44',
 raccoon:'M-22 -45 Q-32 -37 -31 -31 L-35 -32 L-33 -26 Q-42 -4 -21 -5 Q-16 -1 -7 -4 Q2 1 8 -3 Q16 -1 22 -5 Q38 -6 34 -24 Q35 -29 30 -35 L33 -35 L23 -45',
 squirrel:'M-20 -44 Q-27 -39 -27 -29 Q-33 -22 -31 -13 Q-29 -6 -18 -5 Q-12 -1 -4 -3 Q5 0 10 -3 Q28 -2 29 -15 Q32 -21 26 -32 Q28 -38 22 -43',
 mouse:'M-19 -45 Q-30 -40 -29 -28 Q-34 -19 -30 -12 Q-24 -2 -14 -4 Q-6 -1 3 -3 Q11 1 17 -4 Q35 -5 27 -31 Q28 -40 20 -46',
 duck:'M-23 -47 Q-29 -45 -31 -37 Q-36 -37 -40 -42 Q-41 -32 -34 -28 C-37 -9 -15 -2 3 -5 Q33 -5 31 -25 Q32 -36 21 -47'
}
const contours={otter:'mouse',tabby:'tux',panda:'raccoon',collie:'snow',fawn:'fox',ferret:'fox',cub:'bear'}
for(const [species,shape] of Object.entries(contours))coats[species]=coats[shape]
export function duckCrown(c){
 const d='M-23 -45 C-30 -53 -28 -73 -12 -78 Q-9 -79 -3 -79 Q-10 -88 -4 -87 Q1 -87 4 -81 Q8 -88 12 -85 Q14 -83 10 -78 C26 -74 34 -51 22 -43'
 pen(c).path(d+' Q3 -31 -19 -40Z',base.duck,null)
 nib(c,ink).trace(d,1.94)
}
export function coat(c,s,{dir=1,yaw=0,rise=0}={}){
 const {path}=pen(c),{trace}=nib(c,ink)
 const body=base[s], d=coats[s]
 const closed=d+' L19 -52 L-17 -52Z'
 path(closed,body,null)
 if(s==='duck')path('M-15 -10 Q-19 -19 -14 -26 Q-14 -35 -7 -38 L0 -35 L9 -39 Q19 -32 17 -23 Q22 -8 9 -7 Q-10 -4 -15 -10','#fff9dc',null)
 else{
  c.save();c.clip(new Path2D(closed))
  c.scale(dir,1)
  bodyFur(c,s,yaw,rise)
  c.restore()
 }
 if(s!=='duck')path('M-27 -12 Q-16 -8 -10 -9 Q-1 -5 12 -9 Q20 -7 25 -14 L23 -8 Q12 -3 5 -5 Q0 -2 -8 -5 Q-24 -4 -27 -12','#a0774515',null)
 trace(d,1.81)
}
export function tail(c,s,t,wag,g){
 const {path,at,oval}=pen(c),{trace,paint}=nib(c,ink),body=base[s]
 const motion=g?g.trail*(s==='squirrel'?.085:.14)+g.flick*(s==='dog'?.18:.038):Math.sin(t*(wag?6.4:2.15))*(wag?.24:.09)
 at(-22+(g?.sway||0),-12+(g?g.bob-2*g.w:0),()=>{
  if(s==='panda'){
   const ribbon='M4 -19 C-26 -13 -38 -10 -44 -15 C-62 -19 -65 1 -47 6 Q-16 16 11 2'
   paint(ribbon,body,1.98)
   c.save();c.clip(new Path2D(ribbon))
   trace('M-46 -20 Q-39 -7 -46 9 M-33 -14 Q-24 -6 -30 10 M-19 -19 Q-10 -4 -15 10',7.6,'#f5b77a')
   c.restore();trace(ribbon,1.98)
  }else if(s==='otter'||s==='ferret'){
   paint('M3 -19 Q-12 -8 -28 -6 C-42 -5 -40 4 -26 5 Q-13 9 6 3',body,1.91)
  }else if(s==='tabby'){
   const curl='M2 7 C-19 6 -36 -12 -28 -35 Q-24 -46 -15 -41 C-8 -37 -17 -28 -14 -21 Q-11 -12 1 -12'
   paint(curl,body,1.9);c.save();c.clip(new Path2D(curl))
   trace('M-30 -21 Q-25 -19 -12 -22 M-28 -10 Q-21 -10 -9 -16',4,'#bc7744')
   path('M-30 -33 Q-25 -30 -13 -33 L-6 -45 H-30Z',ivory,null)
   c.restore();trace(curl,1.9)
  }else if(s==='cat'||s==='snow'){
   const d='M-2 4 Q-15 2 -18 -7 L-21 -4 L-22 -12 C-28 -14 -22 -30 -18 -30 L-17 -28 Q-7 -34 -6 -23 L-4 -24 Q-2 -18 -7 -15 Q-6 -9 4 -13'
   paint(d,s==='cat'?'#f3d8a4':body)
   if(s==='cat'){
    path('M-22 -19 Q-19 -31 -17 -28 Q-9 -31 -7 -24 Q-14 -21 -22 -19',cream,null)
    trace('M-21 -15 Q-16 -15 -12 -19 M-17 -9 Q-13 -9 -9 -13',1.8,'#bd9664')
   }
  }else if(s==='dog'||s==='bun'||s==='bear'||s==='cub'||s==='fawn'){
   if(s==='dog')paint('M-9 2 Q-21 4 -20 -3 Q-24 -9 -18 -10 Q-15 -16 -8 -10 L-2 -3',body)
   else paint('M-7 3 Q-17 4 -17 -2 Q-22 -10 -15 -12 Q-10 -17 -5 -12 Q0 -10 -1 -4',body)
  }else if(s==='tux'||s==='pup'){
   paint('M1 4 C-23 5 -31 -17 -21 -25 Q-15 -32 -8 -25 Q-1 -22 -5 -15 Q-8 -11 -13 -16 Q-14 -8 8 -10',s==='pup'?'#f9e5c0':'#6d6963')
   if(s==='pup')trace('M-13 -16 Q-18 -15 -18 -10',1.6)
  }else if(s==='raccoon'||s==='fox'||s==='collie'){
   const d='M4 5 C-13 13 -37 3 -41 -18 L-37 -15 L-39 -29 Q-28 -20 -21 -23 L-22 -25 Q-12 -27 -5 -19 L4 -15'
   paint(d,body)
   if(s==='fox'||s==='collie')path('M-40 -16 L-36 -13 L-38 -26 Q-30 -20 -24 -22 L-27 -14 L-21 -14 L-29 -7 L-22 -5 L-24 1 Q-36 -3 -40 -16',ivory,null)
   else trace('M-29 -20 Q-33 -15 -33 -9 M-18 -20 Q-22 -13 -21 -1 M-9 -16 Q-12 -7 -8 4',6.1,'#736a60')
  }else if(s==='squirrel'){
   paint('M5 5 C-42 15 -62 -31 -42 -54 Q-25 -72 -11 -56 Q-2 -44 -13 -37 Q-21 -31 -28 -43 Q-33 -25 -9 -27 L4 -25',body)
   trace('M-28 -43 Q-26 -53 -17 -50 M-45 -41 C-52 -20 -31 -2 -12 -1',2.7,'#fce6c4')
   trace('M-38 -42 Q-40 -16 -14 -10',2.2,'#a16f43')
  }else if(s==='mouse'){
   trace('M2 6 Q-39 13 -38 -7 Q-37 -17 -30 -15 Q-25 -15 -27 -9',2.3)
  }
 },1,motion)
}

// Tuck the band under the jaw. The running head lowers towards the
// forepaws, so less of the cloth is visible as the shoulders lift.
const mufflers={ferret:'#9ab1ba',collie:'#c67765',tabby:'#6c9990',cat:'#e68d73',dog:'#80abab',bun:'#e9a1a1',pup:'#bf7561',tux:'#d49a54',snow:'#91adc4'}
export function neckBand(c,s,season,neck){
 const winter=season==='winter'
 if(!mufflers[s]||!winter&&s!=='dog'&&s!=='pup')return
 const colour=winter?mufflers[s]:season==='summer'?'#88c7bf':season==='autumn'?'#dda05b':null
 if(!colour)return
 const {x,y,tilt,front,side,open}=neck
 const {at,path,line}=pen(c)
 // The scarf wraps around the shoulder joint. Its far edge rolls under
 // the chin as the animal turns, while the stripe stays on the fabric.
 const u=(1-front)*.5
 at(x,y+3-1.8*u-1.5*u*u-9.7*ease((u-.4)/.27),()=>{
  path('M-22 -7 C-14 -2 9 -1 21 -8 Q26 -4 22 3 C16 9 -6 12 -20 5 Q-26 2 -22 -7Z',colour,ink,1.6)
  if(winter)line('M-21 1 C-10 8 11 8 21 .2','#fff2d8',1.62)
 },1-.12*side*side*open,tilt,(winter?1:.78)*(1-.15*u))
}
