import {pen} from '../../render/pen.js'

const twig='#625741'
function blade(g,x,y,r,k,color){
 g.at(x,y,()=>g.path('M0 0 Q6 -8 16 -3 Q8 2 0 0Z',color,twig,1/k),k,r)
}

export function bamboo(c,v=0){
 c.save()
 const g=pen(c),{at,path,line,oval}=g
 oval(1,-3,28,5,'#785e3930')
 at(0,0,()=>{
  function cane(x,h,a,f){
   at(x,-2,()=>{
    path('M-3 0 L-2 -'+h+' h4 L3 0 Q0 2 -3 0Z',f,twig,1.25)
    line('M-1.35 -3 L-.85 -'+(h-3),'#dfe6a5',1)
    for(let y=14;y<h;y+=19)at(0,-y,()=>{
     line('M-3 0 Q0 1 3 0',twig,1.35)
     line('M-2 -1.5 H2','#e3e7b0',1.1)
    })
   },1,a)
  }
  cane(-11,v?58:65,-.21,'#90a774')
  cane(10,v?76:67,.19,'#a1b77c')
  cane(-2,84,-.033,'#b5c583')
  function spray(x,y,d,k){
   at(x,y,()=>{
    line('M0 0 Q8 -8 19 -7 M9 -6 L11 -12',twig,1.22/k)
    blade(g,4,-3,1.44,.92,'#80a674')
    blade(g,10,-6,.98,1.1,'#9eba74')
    blade(g,15,-7,.49,.94,'#bed281')
    blade(g,10,-6,-.62,.98,'#a8bf74')
    blade(g,5,-3,-1.38,.85,'#cbda8c')
   },d*k,0,k)
  }
  spray(-5,-78,-1,.94)
  spray(-5,-75,1,.92)
  spray(22,v?-70:-61,1,.65)
  spray(-22,v?-52:-59,-1,.63)
  spray(-4,-58,1,1)
  spray(-4,-46,-1,1.1)
  spray(16,-34,1,.83)
  spray(13,-22,-1,.88)
  spray(-13,-15,-1,.92)
  spray(1,-5,1,.79)
 },v?-1:1,0,1)
 c.restore()
}

export function birch(c,v=0){
 c.save()
 const {at,path,line,oval}=pen(c)
 oval(1,-3,23,5,'#785e392c')
 at(0,0,()=>{
  path('M-10 -3 Q-4 -8 -5 -38 Q-19 -46 -21 -66 L-17 -67 Q-15 -51 -5 -45 L-3 -85 H4 L3 -53 Q14 -59 18 -73 L22 -71 Q18 -54 4 -46 Q2 -13 10 -3 L5 -5 Q2 3 -4 -2 L-5 -5Z','#fff6dc',twig,1.35)
  path('M-8 -4 Q-3 -8 -4 -39 L-1 -39 Q-3 -8 -4 -4Z','#d7ceb1',null)
  line('M-4 -11 h4 M2 -19 h-4 M-4 -29 h3 M3 -36 h-2 M-2 -49 h3',twig,1.9)
  line('M-3 -14 h2 M2 -22 h-2 M-4 -31 h2 M-14 -51 l2 -1','#796e58',1)
  function crown(x,y,k,f){
   at(x,y,()=>{
    path('M-16 3 Q-23 -6 -14 -10 Q-14 -18 -5 -17 Q2 -25 10 -17 Q18 -17 18 -8 Q25 -2 19 5 Q20 13 11 13 Q6 21 -2 16 Q-11 21 -14 13 Q-23 11 -16 3Z',f,twig,1.25/k)
    path('M-15 4 Q-12 10 -6 7 Q-2 13 5 8 Q11 11 17 4 Q17 12 10 11 Q5 18 -2 14 Q-11 18 -13 11 Q-19 10 -15 4','#859d625e',null)
    line('M-12 -7 q2 -6 7 -5 M0 -14 q3 -3 6 0','#f4f1b7',2.4)
    line('M-8 1 q1 4 4 1 M6 -5 q1 4 4 1 M10 3 l2 -2','#85985e',1.2)
    oval(1,-3,1.6,3,'#edf0a9',null,0,.64)
   },k)
  }
  crown(-20,v?-61:-57,.88,'#b7ca87')
  crown(17,v?-61:-66,.95,'#c8d78e')
  crown(v?3:-4,-85,1.12,'#d8e29d')
 },v?-1:1,0,1)
 c.restore()
}
