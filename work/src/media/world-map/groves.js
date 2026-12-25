import {pen,random} from '../../render/pen.js'
import {nib} from '../../render/nib.js'

// Each outline is drawn about the foot of the tree, in local map units.
// The smallest trees are young, thin saplings with unbroken tufts.
const firs=[
 ['M-1 -80 C-4 -68 -9 -61 -15 -56 L-11 -56 Q-13 -50 -23 -42 L-14 -43 Q-15 -37 -26 -29 Q-20 -27 -16 -29 Q-21 -21 -31 -17 Q-20 -14 -15 -17 L-17 -13 Q-4 -11 -2 -15 Q5 -11 13 -14 L12 -17 Q19 -15 26 -17 Q19 -20 14 -31 L21 -29 Q15 -36 11 -45 L17 -45 Q8 -52 7 -58 L11 -58 Q2 -64 -1 -80Z',
  'M-28 -17 Q-20 -18 -12 -28 L-11 -23 Q4 -23 6 -29 L8 -25 Q11 -31 10 -37 Q17 -22 23 -18 L11 -19 L11 -15 Q5 -14 0 -17 Q-6 -13 -14 -14 L-13 -18Z',
  'M-12 -56 q3 1 6 -2 M-16 -42 l4 -3 M-6 -36 l-5 5 M5 -40 l4 5 M3 -24 l4 2','M-5 -65 l-2 5 M-10 -52 l-4 5 M-22 -21 l5 -4'],
 ['M4 -70 Q2 -54 20 -45 Q16 -43 12 -44 Q15 -37 28 -30 L17 -29 Q22 -22 31 -18 Q20 -14 14 -17 L15 -13 Q5 -12 -4 -16 L-4 -13 Q-14 -13 -20 -18 Q-21 -16 -31 -17 Q-20 -22 -16 -31 L-24 -32 Q-11 -40 -10 -47 L-15 -47 Q-2 -55 4 -70Z',
  'M-27 -18 Q-13 -21 -8 -27 L-9 -23 Q9 -23 11 -34 L13 -31 Q23 -19 27 -19 L11 -20 L12 -15 Q6 -15 -6 -19 L-6 -15 Q-19 -17 -18 -20Z',
  'M2 -50 l3 5 M9 -45 l3 2 M-12 -33 q3 0 7 -4 M-2 -33 l1 -3 M9 -25 l4 3','M-4 -54 l-4 5 M-9 -41 l-5 5 M-13 -26 l3 -3'],
 ['M-6 -74 Q-5 -59 -16 -50 L-11 -50 Q-12 -42 -23 -33 L-15 -34 Q-16 -27 -22 -19 Q-15 -16 -10 -19 L-12 -15 Q-4 -14 5 -16 Q9 -12 21 -14 L17 -18 Q22 -16 27 -18 Q14 -30 13 -39 L18 -38 Q6 -51 5 -56 L8 -55 Q-2 -66 -6 -74Z',
  'M-20 -20 Q-8 -23 -2 -29 L-1 -24 Q7 -26 9 -40 Q13 -26 23 -19 L15 -20 L17 -16 Q11 -15 5 -19 Q0 -16 -10 -17 L-8 -21Z',
  'M-8 -50 l-2 3 M1 -48 l4 6 M-11 -35 l3 -4 M-9 -27 l-3 4 M7 -24 l2 3','M-5 -62 l-3 7 M-14 -38 l3 -3']
]
const colors=[['#96b298','#769886'],['#b5c598','#8fa879'],['#87ae9a','#6f9785'],['#a4bfad','#80a79a']]
export function grove(c,trees){
 const {paint,trace}=nib(c,'#616147',1.55,1.26)
 const {at,path,oval}=pen(c)
 const rng=random(4749)
 for(const [x,y,k,v=0,tilt=0,col=v] of trees.sort((a,b)=>a[1]-b[1])){
  at(x,y,()=>{
   oval(4,-1,27,5,'#8292553c',null,0,.05)
   const [cut,shade,twig,shine]=firs[v],[fill,tone]=colors[col]
   paint('M-3 -22 Q-2 -6 -6 -1 L-3 -2 L0 1 L2 -2 L6 -1 Q3 -11 4 -23Z','#d2ad7a',1.48)
   paint(cut,fill)
   path(shade,tone,null)
   trace(twig,1.54,'#617c5c')
   trace(shine,2.15,'#eff0c5')
  },k*(.91+rng()*.19),tilt,k)
 }
}

export function lowBush(c,x,y,k=1,lean=0){
 const {paint,trace}=nib(c,'#778354',1.24,1.3)
 const {at,oval,path}=pen(c)
 at(x,y,()=>{
  oval(0,0,20,3,'#86864c3b')
  paint('M-13 -1 Q-20 -3 -15 -8 Q-17 -15 -8 -13 Q-8 -22 1 -20 Q6 -20 7 -14 Q14 -16 13 -9 C23 -5 14 4 9 0 Q4 5 -1 1 Q-4 4 -13 -1Z','#baca86')
  path('M-14 -5 Q-7 -4 -6 -8 Q2 -3 10 -13 Q10 -7 15 -7 Q16 -1 9 -2 Q2 3 1 -1 Q-9 3 -14 -5Z','#a0b372',null)
  trace('M-6 -12 q2 -5 4 -4 M-11 -9 l1 -1',2.1,'#f9efc4')
 },k,lean)
}
