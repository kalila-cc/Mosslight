// Coordinates in town units. Every shape is painted at the object's foot point.
export const INK='#523d33', soft='#755847', grassInk='#677853', tau=Math.PI*2
export function random(seed=1) {return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export function hash(s){let h=27;for (let c of String(s)) h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h}
export const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n))
export function pen(c){
 c.lineCap='round';c.lineJoin='round'
 function draw(p,f,s,w){ if(f){c.fillStyle=f;c.fill(p)}if(s&&w){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)} }
 function path(d,f,s=INK,w=2.35){draw(new Path2D(d),f,s,w)}
 function line(d,s=INK,w=2.15){path(d,null,s,w)}
 function oval(x,y,a,b,f,s=null,w=2,r=0){const p=new Path2D();p.ellipse(x,y,a,b,r,0,tau);draw(p,f,s,w)}
 function box(x,y,a,b,r,f,s=INK,w=2){const p=new Path2D();p.roundRect(x,y,a,b,r);draw(p,f,s,w)}
 function at(x,y,fn,k=1,r=0,l=k){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(k,l);fn();c.restore()}
 function txt(t,x,y,n,color=INK,font='"Microsoft YaHei UI",sans-serif',weight=600){c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.font=weight+' '+n+'px '+font;c.fillText(t,x,y)}
 function star(x,y,a,f='#fff4a1'){at(x,y,()=>path('M0 -10 Q1.5 -1 8 0 Q1.5 1 0 10 Q-1.5 1 -8 0 Q-1.5 -1 0 -10',f,null),a/10)}
 function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,182,75,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 return {path,line,oval,box,at,txt,star,glow,c}
}
export function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
