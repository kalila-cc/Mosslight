import {pen,random} from '../render/pen.js'

// The same cottage, footpath and orchard at four points in the year.
const palettes={
 spring:['#9fd6da','#ffefd0','#a6c78a','#d8e897','#f7b3a4','#ffdad0','#bf7974'],
 summer:['#67bed9','#fff4ce','#689f76','#abce61','#78af55','#badd63','#4e8159'],
 autumn:['#efb282','#ffe8b1','#be9256','#f3c567','#e5773d','#ffb346','#ae5531'],
 winter:['#819ec8','#fad9c8','#95aabb','#fffdf0','#cddeea','#fffefa','#7992af']
}
export function seasonScene(c,key){
 const {path,line,at,oval,box,glow}=pen(c)
 const [sky,haze,hills,grass,leaf,light,edge]=palettes[key]
 const snow=key==='winter',ink='#654735',rng=random(731)
 c.save()
 c.scale(c.canvas.width/300,c.canvas.height/300)
 const air=c.createLinearGradient(0,0,0,166)
 air.addColorStop(0,sky);air.addColorStop(1,haze)
 c.fillStyle=air;c.fillRect(0,0,300,300)
 glow(196,61,52,'#fff8b5db')
 oval(196,61,21,21,'#fff7c3')
 for(const [x,y,k] of [[108,37,.73],[207,78,.79],[25,96,1.2]]){
  at(x,y,()=>path('M0 0 Q1 -10 15 -9 C17 -24 39 -22 41 -10 Q54 -15 58 -5 Q68 -4 68 0 Q32 3 0 0Z','#fffdf1db',null),k)
 }
 path('M0 150 Q50 69 135 142 Q197 96 221 120 Q259 84 300 114 V206 H0Z',hills,null)
 path('M0 136 Q61 102 151 161 Q258 120 300 140 V215 H0Z',snow?edge:hills,null)
 for(let i=0;i<18;i++){
  const x=i*19,y=163+8*Math.sin(i*.8)
  at(x,y,()=>{
   path('M-17 0 Q-16 -14 -10 -18 L-13 -18 Q-8 -30 0 -44 Q9 -31 12 -19 L9 -19 Q17 -9 17 0Z',snow?'#648a88':hills,null)
   if(snow)path('M-9 -26 Q-2 -45 0 -45 Q3 -44 9 -26 Q5 -28 2 -24 L-2 -28Z',light,null)
  },.52+rng()*.58)
 }
 path('M0 174 Q68 137 165 159 Q239 172 300 148 V300 H0Z',grass,null)
 path('M0 196 Q134 153 300 172 V300 H0Z',snow?'#dce8ef':'#fcf3ae70',null)
 path('M202 171 C120 200 232 205 149 228 S75 277 104 305 H184 C104 271 155 263 203 233 S159 200 218 171Z',snow?'#fffdf7':'#ffe3a6',null)
 // Tiled roof and a little round attic window.
 at(208,174,()=>{
  oval(2,2,63,7,'#66543429')
  box(-44,-59,91,60,5,'#ffe0aa',ink,2.6)
  box(25,-89,13,33,2,'#c67950',ink,2.2)
  box(22,-92,19,7,2,snow?light:'#ffe4af',ink,2)
  path('M-51 -47 L-38 -87 Q-36 -92 -29 -92 L28 -92 Q35 -93 38 -84 L54 -47 Q27 -41 -51 -47Z','#bb6040',ink,2.8)
  for(let i=0;i<3;i++)line('M'+(-39-4*i)+' '+(-81+i*12)+'q38 4 79 0','#e48d57',2)
  if(snow)path('M-51 -51 L-39 -89 Q-37 -96 -29 -96 H27 Q38 -96 40 -86 L53 -52 Q54 -43 46 -48 Q41 -40 32 -48 H-46Z',light,ink,2)
  path('M-32 -44 V-58 L-7 -86 L19 -58 V-45','#fff3cf',ink,2)
  line('M-38 -54 L-7 -89 L25 -54',ink,9)
  line('M-38 -54 L-7 -89 L25 -54',snow?light:'#dd7447',4.5)
  oval(-7,-62,7,7,'#ffbc54',ink,2)
  line('M-7 -68V-56 M-13 -62H-1',ink,1.4)
  path('M-18 0 V-25 C-18 -42 5 -42 5 -25 V0Z','#709780',ink,2.3)
  oval(-1,-14,1.9,1.9,'#ffe9a9',ink,1)
  for(const x of [-33,26]){
   box(x-7,-34,15,20,3,'#ffbe55',ink,2)
   line('M'+x+' -34v20m-7 -11h15',ink,1.4)
   if(snow)glow(x,-24,22,'#ffd76d99')
  }
  box(-21,-2,30,5,2,'#e9c196',ink,1.7)
 })
 // Old orchard tree. In winter the forked branches show through.
 oval(79,201,57,9,'#684d3829')
 path('M64 201 Q78 179 69 146 L47 119 L55 113 L75 133 L77 91 H85 L87 147 L115 120 L120 126 L89 159 Q87 190 99 201 Q84 204 64 201Z','#a4744e',ink,2.65)
 line('M77 189 Q82 170 79 158 M84 191l2 5','#734c38',2)
 if(snow){
  line('M48 122L37 90M44 111L25 100M79 120L60 92L63 69M80 97L100 66M112 125L121 94M117 123L141 107',ink,5.6)
  line('M32 100L44 107M93 146L116 122L137 107M63 200Q80 195 100 201',light,5)
 }
 for(const [x,y,k] of [[42,126,1],[106,132,1.12],[121,99,1],[68,88,1.32],[91,73,1.12],[36,100,.87],[76,119,1.04]]){
  if(snow&&y>110)continue
  at(x,y,()=>{
   path('M-31 3 Q-36 -15 -20 -18 Q-13 -34 3 -27 Q18 -32 24 -15 Q39 -11 32 7 Q36 22 17 22 Q1 35 -12 24 Q-30 28 -31 3Z',leaf,edge,2.4)
   path('M-30 1 Q-35 -16 -19 -17 Q-10 -33 3 -26 Q19 -30 23 -14 Q34 -10 30 0 Q12 -7 7 2 Q-6 -4 -11 6 Q-17 -1 -30 1Z',light,null)
   for(let j=0;j<6;j++)oval(rng()*40-20,rng()*27-13,2.6,1.7,j%2?edge:light,null,0,-.6)
   if(key==='spring')for(let j=0;j<3;j++){
    const xx=rng()*38-19,yy=rng()*25-12
    for(let a=0;a<6;a++)oval(xx+3*Math.cos(a*1.05),yy+3*Math.sin(a*1.05),2,2,'#fff8ea')
    oval(xx,yy,1.8,1.8,'#f79b4c')
   }
   if(key==='autumn')oval(6,13,5,5,'#ca4830',ink,1.3)
  },snow?k*.55:k)
 }
 for(const [x,y] of [[22,204],[48,216],[240,202],[277,192],[201,270],[55,249],[248,235],[89,232],[179,288]]){
  at(x,y,()=>{
   oval(0,0,19,7,snow?light:hills)
   for(let i=-1;i<=1;i++){
    const h=8+rng()*12
    if(snow){oval(i*10,-5,5,4,'#fffcf3');continue}
    line('M'+i*10+' 0v-'+h,'#678348',2.4)
    oval(i*10-4,-5,5,2.6,'#68914b',null,0,.58)
    for(let j=0;j<5;j++)oval(i*10+4*Math.sin(j*1.26),-h+4*Math.cos(j*1.26),3.4,3.4,key==='summer'?'#ffbc32':i?'#fff9ea':'#ef8462')
    oval(i*10,-h,3,3,key==='summer'?ink:'#f7ad44')
   }
  })
 }
 for(let i=0;i<55;i++){
  const x=rng()*300,y=rng()*290
  if(snow)oval(x,y,1.6,1.6,'#fffefa')
  else if(key!=='summer'&&x<172&&y>114)oval(x,y,3.8,1.9,light,edge,.65,x)
 }
 c.restore()
}
