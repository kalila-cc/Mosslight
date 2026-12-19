// Miniature landscape inside the dial. The real actor is never posed or moved.
import {animal} from '../actors/cast.js'
import {pen,clamp,random} from '../render/pen.js'

export function solarHours(sky){
 const hour=s=>{const [h,m]=s.split(':').map(Number);return h+m/60}
 const start=hour(sky.sunrise),end=hour(sky.sunset)
 return Number.isFinite(start+end)?[start,end]:[6,18]
}
export const wrap=h=>((h%24)+24)%24
export function dialScene(c,hero,hour,sky,t){
 const {path,line,oval,box,glow,star,at}=pen(c)
 const [rise,set]=solarHours(sky),arc=wrap(set-rise)||12
 const elapsed=wrap(hour-rise)
 const day=sky.isPolar==='day'||(!sky.isPolar&&(elapsed<arc||sky.dusk>.5))
 const u=sky.isPolar?wrap(hour-(day?6:18))/24:day?
  clamp((elapsed>(24+arc)/2?elapsed-24:elapsed)/arc):wrap(hour-set)/(24-arc)
 const warm=clamp(sky.dusk*1.25),light=sky.daylight
 function mix(a,b,f){
  const x=parseInt(a,16),y=parseInt(b,16)
  return [16,8,0].map(k=>Math.round((x>>k&255)*(1-f)+(y>>k&255)*f).toString(16).padStart(2,'0')).join('')
 }
 const shade=(dark,lit,gold=lit)=>'#'+mix(mix(dark,lit,light),gold,warm)
 const ink=shade('393c57','655445','775040')
 const rng=random(315)
 c.save()
 c.scale(c.canvas.width/260,c.canvas.height/260)
 const bg=c.createLinearGradient(0,4,0,151)
 bg.addColorStop(0,shade('2f4169','80cadc','a28eaa'))
 bg.addColorStop(.65,shade('596f9e','c8eced','ffad7d'))
 bg.addColorStop(1,shade('94a6c0','fff3c7','ffdf9a'))
 c.fillStyle=bg;c.fillRect(0,0,260,260)
 if(light<.95){
  for(let i=0;i<44;i++){
   const x=rng()*252,y=rng()*119
   c.globalAlpha=(1-light)*(.72+.26*Math.sin(1.7*t+x))
   if(i%6===0)star(x,y,3+rng()*3,'#fff1b5')
   else oval(x,y,.96,.96,'#fffae4')
  }
  c.globalAlpha=1
 }
 const x=72+u*116,y=90-48*Math.sin(Math.PI*u)
 glow(x,y,60,day?'#fff5adac':'#fff9ba50')
 at(x,y,()=>{
  if(day){
   for(let i=0;i<12;i++)at(0,0,()=>line('M0 -22 L0 -26','#fffbd5',2.6),1,i*Math.PI/6+t*.05)
   oval(0,0,17,17,'#ffd465','#fff8c7',2.8)
   line('M-12 -3 Q-10 -10 -4 -12','#fff4b7',3)
  }else{
   path('M1 -19 C-6 -6 4 8 18 7 C12 23 -11 22 -18 7 C-24 -6 -12 -20 1 -19','#ffe19a','#fff2be',1.8)
   star(11,-11,6)
  }
 })
 function cloud(a,b,k){
  at(a+Math.sin(t*.22+b)*4,b,()=>{
   path('M-35 0 Q-38 -6 -24 -7 Q-21 -17 -11 -14 C-7 -33 19 -29 18 -12 Q30 -15 30 -5 Q41 -5 39 0 Z',shade('8995ba','fffbeb','ffddbc'),null)
   line('M-21 5 h12 M-3 5 h30',shade('97a4c3','fff7dd','ffe1c7'),2.3)
  },k)
 }
 c.globalAlpha=.72;cloud(38,84,.79);cloud(200,63,.62);cloud(234,90,.91);c.globalAlpha=1
 if(day)at(x<117?160:90,72,()=>{
  line('M-12 -1 Q-7 -2 -4 3 Q-2 -2 3 -3 M6 8 Q9 8 11 11 Q13 7 17 7',ink,1.6)
 })
 // Successive ridges, a little roof and a lit path across the meadow.
 path('M-9 143 Q23 117 47 119 L80 94 Q84 91 88 95 L120 121 L142 103 Q146 99 150 104 L169 118 Q193 100 211 109 L276 142 V220 H-9Z',shade('65769a','a7caca','d49c88'),null)
 path('M-6 111 Q51 93 137 150 Q222 108 269 138 V210 H-6Z',shade('4f6685','90b39b','ac9672'),null)
 path('M-4 164 Q73 121 136 154 Q191 134 269 149 V264 H-4Z',shade('50647b','b9cd8c','c8a768'),ink,1.6)
 function pine(x,y,s){
  at(x,y,()=>{
   path('M-3 1 L-2 -30 H2 L4 1',shade('7c6871','b88a60'),ink,1.5)
   path('M0 -82 Q-7 -60 -16 -53 L-9 -54 Q-12 -46 -23 -35 L-13 -36 Q-19 -24 -29 -18 Q-4 -11 26 -18 Q17 -24 13 -36 L21 -35 Q12 -45 10 -54 L16 -53 Q7 -65 0 -82Z',shade('395569','679885','786e58'),ink,1.7)
   line('M-3 -68 Q-5 -61 -10 -57 M-6 -49 L-12 -42 M-12 -31 L-16 -26',shade('708094','bcd8aa','e1b573'),2)
  },s)
 }
 pine(140,149,.51);pine(228,151,.77);pine(245,157,1.08)
 at(194,149,()=>{
  const wall=shade('ad8d7c','fff2bf','ffd595'),roof=shade('93575a','db7753','c8664a')
  path('M-32 0 V-28 L-14 -48 H12 L29 -30 V1Z',wall,ink,1.9)
  path('M4 -37 V-55 H13 V-36',roof,ink,1.8)
  path('M-39 -26 L-15 -52 L15 -51 L36 -26 H2 L-15 -45 L-32 -26Z',roof,ink,2)
  line('M-7 -45 L10 -45 M3 -34 L16 -34',shade('ca7f67','ffb372'),1.7)
  box(-22,-20,13,20,5,'#b37a53',ink,1.6)
  box(4,-20,15,13,2,light<.65?'#ffdc72':'#baddcf',ink,1.65)
  line('M11 -19 V-7 M5 -13 H18',ink,1.2)
  if(light<.65)glow(11,-13,24,'#ffcb539c')
  for(let i=0;i<3;i++){
   const q=(i+t*.48)%3
   c.globalAlpha=(3-q)*.19;oval(8+q*4,-59-q*7,4+q*2,3+q,'#fff8e6')
  }
  c.globalAlpha=1
 })
 pine(34,174,1.31);pine(69,163,.9);pine(93,169,.62)
 path('M2 177 Q68 149 142 172 Q240 131 277 166 V270 H2Z',shade('496471','91b577','b49a5a'),ink,1.55)
 for(let i=0;i<34;i++){
  const a=rng()*260,b=166+rng()*77
  at(a,b,()=>line('M-4 -1 L-2 1 M1 0 L3 -4',shade('759195','719655','917b46'),1.45))
 }
 at(212,182,()=>{
  const wood=shade('977b6a','e4b77d','e4aa69')
  box(-34,-16,75,6,2,wood,ink,1.5)
  for(let i=0;i<4;i++)box(i*20-30,-23,7,28,2,wood,ink,1.6)
 },1,-.08)
 path('M-6 206 Q36 171 94 195 Q180 207 265 182 L265 270 H-6Z',shade('607886','c6d88f','d0ad70'),ink,1.8)
 for(let i=0;i<55;i++){
  const a=rng()*260,b=rng()*56+197
  oval(a,b,rng()*3+1,1,shade('8c9d9c','a5c176','b89a63'))
 }
 const small=['duck','mouse'].includes(hero.species)
 at(125,219,()=>animal(c,{...hero,dir:1,moving:false,state:'idle',action:'',harvest:null,ball:null,reaction:null},t,{pose:day?'idle':'purr'}),small?1.27:hero.species==='human'&&hero.id!=='lang'?.82:1.05)
 for(const [a,b,k] of [[40,200,.72],[57,215,1],[74,208,.75],[85,229,.8],[189,216,.92],[208,202,1],[224,191,.78],[171,231,.72],[130,244,.51]]){
  at(a,b,()=>{
   line('M0 3 L3 14',ink,1.6)
   oval(-1,11,5,2.6,shade('708984','8eb879'),ink,1.1,.48)
   for(let i=0;i<5;i++)at(0,0,()=>oval(0,-4,3.5,4,i%2?'#fff2d3':'#fffcde'),1,i*Math.PI*.4)
   oval(0,0,3.5,3.5,'#eea646',ink,1)
  },k)
 }
 for(let i=0;i<8;i++){
  const a=32+rng()*197,b=112+rng()*96+Math.sin(t+i)*4
  if(a>72&&a<177&&b>113)continue
  c.globalAlpha=(1-light)*(.66+.3*Math.cos(t+i))
  glow(a,b,10,'#ffdf59d9');star(a,b,3)
 }
 c.restore()
}
