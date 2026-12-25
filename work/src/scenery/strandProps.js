import {seaFlag} from './seaBreeze.js'
import {INK,soft,pen,random} from '../render/pen.js'

const milk='#fff1cc',coral='#e87961',teal='#63a6a0',sand='#f4cc83',ochre='#9c683f'

function canopy(c,winter){
 const {path,line,oval}=pen(c)
 // Neighbouring gores share a seam, but each has its own hanging scallop.
 const ribs=[[-69,-53,-106,-2],[-60,-43,-83,8],[-42,-47,-53,16],[-15,-45,-18,20],
  [16,-46,19,19],[45,-45,55,15],[66,-41,85,7],[76,-54,108,-4]]
 const rim=[
  'C-108 16 -94 25 -83 8','C-82 29 -60 35 -53 16','C-50 40 -24 40 -18 20',
  'C-16 45 15 44 19 19','C23 39 52 38 55 15','C62 33 82 25 85 7','C95 21 111 12 108 -4'
 ]
 path('M-106 -2 Q-25 -29 108 -4 C62 22 -54 24 -106 -2Z','#cd8a66')
 for(let i=0;i<rim.length;i++){
  const [x,y]=ribs[i+1]
  const panel='M0 -57 Q'+ribs[i].join(' ')+' '+rim[i]+' Q'+x+' '+y+' 0 -57'
  path(panel,i%2?milk:i===6?'#cc5f51':coral,soft,1.8)
  c.save()
  c.clip(new Path2D(panel))
  path('M-110 -2Q-15 39 113 -6V46H-110Z','#9b433e36',null)
  line('M-110 -5Q-15 35 113 -9','#fff4d894',2.3)
  c.restore()
 }
 line('M-106 -2Q-69 -53 0 -57Q76 -54 108 -4',INK,2.7)
 line('M-92 -12Q-73 -35 -46 -42M-34 -46l8 -2M-6 -34q-4 10 -5 24','#ffba96',2.6)
 if(winter)path('M-66 -39Q-43 -58 -5 -59Q16 -63 46 -50Q59 -41 47 -41Q39 -43 36 -36Q30 -28 24 -39Q14 -46 1 -41Q-11 -30 -19 -42Q-33 -49 -49 -41Q-67 -32 -66 -39Z','#fffaf0',soft,1.7)
 oval(0,-57,7.5,5.3,'#ebb558',INK,2)
 oval(-2,-59,3,1.4,milk)
}

function deckchair(c,season){
 const {path,line,oval,at}=pen(c)
 const cloth=({spring:'#90ba7d',summer:'#569fa9',autumn:'#df9b4e',winter:'#89a5b6'})[season]||teal
 function timber(d){
  line(d,INK,6.4)
  line(d,'#e1a567',3.1)
 }
 oval(0,-5,40,8,'#74503a32')
 timber('M-29 0L-11 -33 M-26 -24L-6 -6 M17 1L38 -33 M21 -24L36 -7')
 const sling='M-9 -65Q15 -61 40 -65Q37 -40 28 -24Q23 -16 15 -15Q-9 -12 -32 -17Q-16 -24 -9 -65Z'
 path(sling,cloth)
 c.save()
 c.clip(new Path2D(sling))
 for(let x=0;x<50;x+=12)at(x,0,()=>line('M-5 -68Q-10 -24 -30 -14',milk,5))
 path('M-28 -25Q4 -33 32 -26L25 -19Q-10 -26 -28 -20Z','#573d3526',null)
 c.restore()
 timber('M-11 -67Q-17 -27 -33 -16Q-7 -12 16 -15Q30 -19 42 -67')
 timber('M-6 -7L-24 -29 M36 -7L20 -28')
 oval(-20,-24,2,2,INK);oval(24,-23,2,2,INK)
 path('M-1 -62Q12 -64 29 -61Q35 -60 30 -49Q18 -46 -4 -50Q-7 -57 -1 -62Z','#ffda8c',soft,1.8)
 line('M0 -59Q10 -61 21 -59',milk,2.2)
 line('M26 -58l-2 6','#cd8b4e',1.6)
}

export function parasol(c,season){
 const {path,line,oval,at}=pen(c),winter=season==='winter'
 oval(-3,-14,89,21,'#825b4131',null,0,-.045)
 oval(-4,-13,70,14,'#70483721')
 line('M-24 -13L-4 -206',INK,9)
 line('M-24 -13L-4 -206','#dfaa67',4.8)
 line('M-23 -24L-17 -66','#ffe2a2',1.3)
 at(8,-1,()=>deckchair(c,season),1,.025)
 at(-47,-4,()=>{
  oval(0,1,12,3,'#86604443')
  if(winter){
   oval(-8,-9,6,5,milk,INK,1.9)
   path('M-8 -14H9Q10 1 0 0Q-10 1 -8 -14Z',coral,INK,2)
   oval(0,-14,8.5,2.7,'#9c6446',INK,1.7)
   line('M-3 -20q-3 -4 0 -8M3 -19q3 -3 0 -6','#fff7df',2.3)
  }else{
   path('M-10 -21H9L6 -2Q0 1 -7 -2Z','#fff7dc',INK,1.9)
   path('M-8 -15H7L5 -4Q0 -2 -6 -4Z',season==='spring'?'#f59a85':'#f5b04a',null)
   oval(-.5,-21,9.5,2.7,milk,soft,1.5)
   line('M-3 -20l-3 -11 -6 -2',INK,3.2)
   line('M-3 -20l-3 -11 -6 -2',teal,1.6)
   oval(6,-22,5.5,6,'#ffda69',ochre,1.5)
   line('M3 -24l5 5M3 -20l5 -5',milk,1.2)
   line('M-5 -12l1 5',milk,1.7)
  }
 })
 at(-7,-182,()=>canopy(c,winter),1,.14)
}

function turret(c,winter){
 const {path,line,oval}=pen(c)
 path('M-22 -1Q-16 -17 -16 -41Q-22 -45 -20 -55Q-20 -59 -12 -58L-10 -53L-6 -53Q-8 -62 1 -60Q7 -61 6 -53L11 -53Q10 -61 19 -58Q23 -53 17 -42Q15 -25 22 -2Q6 4 -22 -1Z',sand,ochre,2.4)
 path('M6 -49L18 -52L15 -42Q14 -23 20 -4Q17 -2 9 -2Q5 -23 6 -49Z','#dea561',null)
 line('M-17 -44Q-3 -40 16 -43 M-17 -40Q0 -36 14 -40','#c6884b',1.7)
 line('M-14 -35Q-15 -21 -18 -13 M-18 -53L-17 -50 M-3 -56L2 -56','#ffedb5',2.4)
 path('M-7 -19Q-8 -33 -2 -33Q3 -33 2 -19Q-2 -17 -7 -19Z','#946043',ochre,1.4)
 line('M-7 -16l10 -1','#ffebad',2.1)
 oval(8,-24,1.4,1.4,ochre);oval(11,-27,1,1,ochre)
 if(winter)line('M-19 -58h7 M-5 -59h9 M13 -58h5','#fffcf0',4)
}

export function castleFlag(c,t,weather){
 const flag=({spring:'#72a89a',summer:'#529bb1',autumn:'#de7948',winter:'#d96358'})[weather.season]||teal
 c.save()
 c.translate(-5-13*4/49,-112)
 c.transform(1,0,-4/49,1,0,0)
 seaFlag(c,t,weather.season,weather.kind,410,flag,false)
 c.restore()
}

export function sandcastle(c,season){
 const {at,path,line,oval}=pen(c),r=random(8194),winter=season==='winter'
 oval(0,-8,70,16,'#78503232')
 path('M-58 -5 Q-61 -14 -47 -18Q-41 -35 -17 -31Q12 -40 33 -26Q56 -21 53 -5Q61 2 39 2Q18 7 -1 2Q-23 8 -32 3Q-49 6 -58 -5Z',sand,'#c38f57',1.9)
 at(-7,-84,()=>{
  line('M-2 8L2 -41',INK,3.9)
  line('M-2 8L2 -41','#d49458',1.6)
  oval(2,-41,2.8,2.7,'#ffbd56',INK,1.4)
 })
 at(-7,-24,()=>turret(c,winter),1.12,-.045)
 at(-37,-10,()=>turret(c,winter),.75,-.1)
 at(23,-12,()=>turret(c,winter),.79,.075)
 path('M-39 -4Q-32 -12 -31 -30Q-31 -35 -23 -35L-21 -30L-15 -30Q-15 -38 -8 -36Q-3 -37 -3 -30L4 -31Q4 -38 12 -37Q17 -37 16 -30L22 -30Q20 -38 28 -36Q32 -35 33 -26Q34 -12 38 -4',sand,ochre,2.1)
 line('M-28 -24Q-6 -20 30 -25','#ce9254',1.8)
 line('M-30 -20l-4 12 M-24 -31l-4 1 M-11 -33h4 M7 -34h5 M24 -32h3','#ffeab1',2.2)
 path('M-15 0Q-14 -20 -4 -19Q8 -20 8 -1Q-1 -3 -15 0Z','#895538',ochre,1.7)
 line('M-18 -1Q-16 -22 -5 -22Q10 -23 11 -4','#ffe7a3',2.3)
 for(let i=0;i<50;i++){
  const x=r()*100-54,y=-r()*10
  if(x < -16||x>12)oval(x,y,.7+r()*.95,.7+r()*.42,i%3?'#cc8e4e':'#fff0b2')
 }
 // A child's spade left sticking out of the pail.
 at(45,-1,()=>{
  at(1,-22,()=>{
   line('M0 2L0 -22',INK,5)
   line('M0 2L0 -22','#e9b570',2.5)
   path('M0 -19Q-7 -20 -6 -30Q0 -32 6 -30Q7 -20 0 -19Z',teal,INK,1.8)
   path('M-3 -28H3Q0 -18 -3 -28Z',milk,null)
  },1,.39)
  path('M-14 -22L14 -23L10 -2Q0 3 -10 -1Z',coral,INK,2)
  oval(0,-22,14.5,4,'#be5740',INK,1.8)
  path('M-11 -22Q-6 -29 0 -26Q6 -31 11 -22Q2 -18 -11 -22Z',sand,ochre,1.4)
  line('M-13 -17Q-1 5 13 -18',soft,3.6)
  line('M-13 -17Q-1 5 13 -18','#ffdd7e',1.95)
  line('M-8 -9l1 4','#ffb08b',2.2)
 },.94,.09)
}
