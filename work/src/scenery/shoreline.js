import {pen,soft,INK} from '../render/pen.js'
import {shellFan,seaStar} from './strand.js'

export function shells(c,v){
 const {path,line,oval,at}=pen(c)
 oval(0,-3,39,7,'#956c3d36')
 at(v?-22:25,-5,()=>seaStar(c),.82,v?.34:-.3)
 at(v?5:-19,-11,()=>shellFan(c,!v),1.26,v?-.41:.14)
 at(v?30:3,-6,()=>{
  path('M-10 -4 Q-9 -18 3 -13 Q11 -12 9 -4 L19 1 Q15 5 5 4 Q-9 7 -10 -4Z',v?'#f1b4a1':'#fff9dd',soft,1.64)
  line('M-5 -3 C-14 -11 3 -16 4 -7 Q5 -1 -1 -3 Q-4 -4 -1 -7 M8 -4 L6 0 M12 0 L11 2','#bd805f',1.4)
 },.88,.22)
 for(const [x,y] of [[-34,-10],[8,2],[25,3],[-29,2]])oval(x,y,2.31,1.95,'#fff8e5','#a78963',.8)
}
export function seaRock(c,v,season){
 const {oval,path,line,at}=pen(c)
 oval(0,-3,75,15,'#8364422a')
 function stone(fill){
  path('M-44 -8 L-38 -27 Q-33 -36 -23 -40 L-6 -46 Q6 -50 10 -45 L32 -35 Q39 -31 42 -15 Q49 -7 38 -3 Q25 0 6 0 Q-3 5 -26 1 Q-48 1 -44 -8Z',fill,'#746451',2.3)
  path('M-23 -38 L-7 -44 Q4 -48 10 -43 L28 -35 L13 -30 Q1 -25 -11 -29 L-34 -29Z','#fff2cb6e',null)
  path('M24 -31 L34 -32 Q41 -24 41 -10 Q43 -5 34 -4 L6 -1 L13 -13Z','#5849562a',null)
  line('M-25 -22 L-29 -13 M-19 -20 L-21 -15 M16 -28 L9 -21 L10 -16','#766553',1.45)
  line('M-26 -35 L-12 -40 M-32 -27 L-34 -22','#fff1d5',2)
  if(season==='winter')path('M-35 -30 Q-32 -40 -25 -40 Q-19 -50 -8 -48 Q8 -57 14 -45 Q27 -47 34 -36 Q37 -30 30 -29 Q22 -30 16 -25 Q8 -23 1 -28 Q-21 -22 -23 -29 Q-39 -22 -35 -30','#fffef5','#95a5a8',1.6)
 }
 at(0,0,()=>{
  at(-17,-12,()=>stone(v?'#b0aca1':'#aea899'),1.11,-.06,v?1:1.37)
  at(33,-3,()=>stone('#c5baa7'),.8,.045,.76)
  at(-47,2,()=>stone('#c5beaa'),.49,-.07,.43)
  at(-8,4,()=>stone('#999b91'),.38,.04,.36)
 },v?-1:1,0,1)
}
export function baySign(c,season){
 const {path,line,oval,at}=pen(c)
 oval(0,-3,29,7,'#76512c37')
 at(0,0,()=>{
  path('M-9 0 L-7 -111 Q-2 -115 7 -111 L8 -1 Q6 4 -9 0','#b58256',INK,2.5)
  line('M-3 -32 L-4 -8 M3 -17 L2 -12','#8a593e',1.55)
  path('M-50 -98 Q-19 -101 32 -96 L57 -78 L37 -55 Q2 -58 -49 -55 L-46 -73 L-51 -82Z','#f1cf98',INK,2.5)
  line('M-41 -90 Q-18 -93 24 -89 M-39 -62 L-14 -64 M32 -64 l6 -6','#bf8b5c',1.3)
  for(const y of [-86,-65])oval(2,y,2.3,2.4,'#907457',soft,1.2)
  at(-19,-77,()=>shellFan(c),1.22,-.15)
  line('M15 -76 Q28 -78 39 -76 L31 -83 M39 -76 L30 -69','#537c76',3.3)
  path('M-11 -47 Q-6 -51 9 -47 L10 -38 L-10 -40Z','#fdf4ce',soft,1.8)
  line('M-9 -47 L9 -41 M-10 -41 L9 -44','#ae7954',1.36)
  if(season==='winter')path('M-53 -95 Q-47 -106 -38 -103 Q-29 -110 -14 -103 Q0 -109 9 -101 Q30 -104 36 -95 Q17 -91 -8 -95 Q-16 -89 -33 -94 Q-50 -90 -53 -95','#fffcf1','#96a4a5',1.49)
 },1,-.063)
}
