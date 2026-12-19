// Seasonal accents share a small set of silhouettes across the garden,
// the verge and the pond. Coordinates are local to the stem or surface.
export function maple({path,line},fill='#e79254'){
 path('M0 4 Q-5 6 -8 4 L-6 2 L-12 -3 L-7 -3 L-8 -8 L-3 -5 L0 -13 L3 -5 L8 -8 L7 -3 L12 -3 L6 2 L8 4 Q5 6 0 4Z',fill,'#ac683e',1.04)
 line('M-2 9 Q1 5 0 -7 M0 2 L-6 -2 M0 1 L5 -3','#ab663a',1.09)
}
export function drift({path,line}){
 path('M-21 1 C-23 -4 -15 -7 -11 -6 Q-4 -14 6 -8 Q14 -9 16 -4 C24 -4 24 3 15 3 Q9 6 3 3 Q-6 6 -11 3 Q-19 5 -21 1Z','#fffdf2','#9eaaaf',1.23)
 line('M-16 1 q3 1 6 0 M3 1 q4 2 8 0','#d3e3eb',1.75)
}
export function berries({oval,line}){
 line('M0 -7 Q-5 -5 -5 0 M0 -7 L5 0 M0 -7 V5','#81624a',1.36)
 for(const [x,y] of [[-5,0],[4,-2],[1,5]]){
  oval(x,y,4.25,4.47,y?'#d76558':'#ef8a68','#7f4839',1.23)
  oval(x-1,y-1.2,1.25,1.16,'#fff3d2')
 }
}
