import {pen} from '../render/pen.js'
import {residentHead} from './residentHead.js'
import {residentStyle} from './residentStyles.js'
import {uniform} from './residentUniform.js'

const ink='#60402f',wood='#cc8758',honey='#f0bd85',cream='#fff6df',skin='#ffebd4'
export const restHeight=()=>136

// A folding chair viewed a little from above. The near armrest is
// painted after the quilt so that the lap settles into the sling.
function frame(c,near){
 const {line,path,oval}=pen(c)
 const rail=(d,w=5,f=wood)=>{
  line(d,ink,w+3.5)
  line(d,f,w)
 }
 if(near){
  rail('M-18 -23 L-24 -43 M12 -24 L7 -42',4)
  rail('M-34 -44 Q-26 -45 13 -42',6,honey)
  line('M-29 -46 L-17 -45.6 M1 -44.6 L8 -44','#ffe3ae',1.3)
  oval(7,-41.7,1.4,1.4,ink)
  return
 }
 for(const d of ['M-49 -8 L20 -34','M49 -8 L-26 -36','M65 -7 L50 -36'])rail(d,5,'#ad6e4a')
 for(const d of ['M-43 -4.25 L25 -28','M40 -4.25 L-31 -30','M58 -4.25 L44 -26'])rail(d)
 oval(-3,-17,3,3,honey,ink,1.4)
 path('M-67 -84 Q-58 -91 -35 -84 L1 -43 L65 -42 Q76 -41 75 -25 L-15 -23 Q-35 -25 -67 -84Z','#cca17b',ink,1.8)
 rail('M-69 -84 L-31 -31 Q-25 -23 -16 -23 L72 -23',6,honey)
 line('M17 -24 H43 M54 -24 H67','#ffe4b2',1.4)
 oval(-28,-27,2,2,'#a16949',ink,1.2)
 // The lower corner of the pillow bunches against the seat back.
 path('M-78 -87 Q-85 -98 -74 -100 Q-45 -106 -23 -74 Q-8 -47 -31 -39 Q-36 -33 -44 -37 Q-67 -40 -78 -87Z',cream,ink,1.8)
 line('M-77 -92 Q-68 -92 -68 -86 M-59 -55 Q-51 -41 -42 -42','#daba92',1.5)
}

const covers={
 spring:['#b4c69a','#839f79'],summer:['#b5dadd','#77a9b7'],
 autumn:['#f1b06b','#bd744c'],winter:['#e39683','#b85f56']
}
function blanket(c,season,breath){
 const {path,line,oval}=pen(c)
 const warm=season==='winter'
 const [wash,thread]=covers[season]||covers.spring
 // Only the tucked edge rides the chest. The other end hangs over
 // the footrest, following the knees and the separate heel bumps.
 const y=(warm?-60:-54)+breath
 const shape='M-10 '+y+' Q10 '+(y-5)+' 26 -54 Q43 -58 56 -49 Q70 -50 71 -33 Q72 -25 68 -23 Q55 -19 49 -23 Q32 -17 18 -22 Q-5 -18 -13 -26Z'
 path(shape,wash,null)
 c.save();c.clip(new Path2D(shape))
 if(warm){
  for(let i=-3;i<=6;i++){
   const x=i*21
   for(const d of [-1,1]){
    const row='M'+x+' -62 l'+(d*48)+' 48'
    line(row,'#b6614b55',3.6)
    line(row,'#ffdec2',1.7)
    c.setLineDash([1.6,3.1]);line(row,thread,1);c.setLineDash([])
   }
   if(i>0&&i<=3)oval(x,-41,1.65,1.5,cream,thread,.97)
  }
 }else if(season==='autumn'){
  for(const x of [6,26,46,66])line('M'+x+' -58 q-4 17 -1 43','#cc78576e',6)
  line('M-13 -41 Q33 -35 74 -40 M-13 -30 Q33 -24 74 -29','#fff0bca6',4)
 }else{
  for(const x of [37,56])line('M'+x+' -55 q11 7 7 35',cream,season==='summer'?3.6:2.2)
  if(season==='spring')for(const x of [8,28,47]){
   oval(x,-33,2,4,cream,null,0,.7)
   oval(x-4,-34,1.8,3.4,cream,null,0,-.6)
  }
 }
 path('M-22 -35 Q32 -23 66 -35 L78 -58 V-12 H-24Z','#8c51251c',null)
 c.restore()
 line(shape,ink,1.85)
 line('M23 -52 q5 1 7 5 M59 -45 q4 1 5 5',thread,1.35)
 const fold=warm?'M-14 '+y+' Q-9 '+(y-7)+' 5 '+(y-2)+' Q13 -59 12 -51 Q17 -48 13 -42 Q18 -38 14 -33 Q17 -27 11 -23 Q-2 -18 -14 -24Z':
  'M-13 '+(y-1)+' Q-7 '+(y-4)+' 2 '+(y-1)+' Q8 -42 4 -25 Q-2 -21 -13 -26Z'
 path(fold,cream,ink,1.6)
 if(warm)line('M-8 -27 Q2 -24 10 -28 M6 -57 Q10 -56 9 -53','#d4ad8a',1.42)
}

const yaw=.59,dx=Math.sin(yaw),front=Math.cos(yaw)
const view={yaw,dx,front,deg:yaw*180/Math.PI,three:dx,side:dx,sign:1,profile:0,away:0,back:0}
export function restChair(c,a,options,breath){
 const {at,path,line}=pen(c)
 const {season='spring'}=options,style=residentStyle(a.id,season)
 const neck={x:.75*dx,y:-61.3,tilt:.18,top:{x:1,y:-67}}
 const pose={id:a.id,style,view,upper:{dx,front,twist:0},neck,reclining:true,bareHead:options.indoor===true}
 at(0,0,()=>{
  frame(c,false)
  // Recline from the hips. The head has less roll than the torso
  // because the pillow supports the nape, leaving the chin tucked.
  c.save()
  c.clip(new Path2D('M-45 -76 L48 -76 V-28 H-20 L-45 -49Z'))
  at(26,-13+.65*breath,()=>uniform(c,pose),1,-.8+.008*breath,1)
  c.restore()
  blanket(c,season,breath)
  at(0,-1+.56*breath,()=>{
   path('M-29 -54 Q-39 -50 -31 -38 Q-22 -32 -8 -42 L-10 -54 Q-20 -49 -23 -55Z',style.coat,ink,1.8)
   path('M-6 -52 Q4 -58 10 -52 Q14 -47 8 -44 Q3 -41 -6 -44Z',skin,ink,1.64)
   line('M9 -50 q-3 -1 -4 0','#ba8059',1.05)
   path('M-13 -51 Q-10 -56 -6 -55 Q-1 -50 -3 -42 Q-7 -39 -11 -41Z',style.cuff,ink,1.42)
  })
  frame(c,true)
  at(-22,-58+.46*breath,()=>residentHead(c,pose,true,false,true),1,-.46+.013*breath,1)
 },a.dir||1,0,1)
}
