// The pen samples a path in increasing arc length order. Repeated SVG
// getPointAtLength() calls flatten the same curves hundreds of times on
// some WebView versions. Subdivide once and walk the resulting polyline.
// The filled outline is always the authored Path2D, not this measurement.
export function measure(d){
 const tokens=d.match(/[a-z]|[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi)||[]
 const lengths=[],fromX=[],fromY=[],toX=[],toY=[]
 let x=0,y=0,x0=0,y0=0,px=0,py=0,cmd='',previous='',length=0,j=0
 function line(a,b){
  const dist=Math.hypot(a-x,b-y)
  if(dist>0){
   length+=dist
   fromX.push(x);fromY.push(y);toX.push(a);toY.push(b);lengths.push(length)
  }
  x=a;y=b
 }
 // Stop at subpixel curvature. Cubics with a cusp are further split if
 // their control polygon doubles back along an otherwise straight span.
 function cubic(a,b,c,e,f,g,depth=0){
  const xx=3*a-2*x-f,xy=3*b-2*y-g,yx=3*c-2*f-x,yy=3*e-2*g-y
  if(depth===11||(Math.max(xx*xx,yx*yx)+Math.max(xy*xy,yy*yy)<.059)){
   line(f,g)
   return
  }
  const ax=(x+a)/2,ay=(y+b)/2,bx=(a+c)/2,by=(b+e)/2,cx=(c+f)/2,cy=(e+g)/2
  const dx=(ax+bx)/2,dy=(ay+by)/2,ex=(bx+cx)/2,ey=(by+cy)/2
  cubic(ax,ay,dx,dy,(dx+ex)/2,(dy+ey)/2,depth+1)
  cubic(ex,ey,cx,cy,f,g,depth+1)
 }
 const num=()=>+tokens[j++]
 while(j<tokens.length){
  if(/[a-z]/i.test(tokens[j][0]))cmd=tokens[j++]
  const op=cmd.toUpperCase(),rx=cmd===op?0:x,ry=cmd===op?0:y
  if(op==='M'){
   x0=x=rx+num();y0=y=ry+num();cmd=cmd==='M'?'L':'l'
  }else if(op==='L')line(rx+num(),ry+num())
  else if(op==='H')line(rx+num(),y)
  else if(op==='V')line(x,ry+num())
  else if(op==='Z'){line(x0,y0);cmd=''}
  else if(op==='Q'||op==='T'){
   const reflect=previous==='Q'||previous==='T'
   px=op==='Q'?rx+num():reflect?2*x-px:x
   py=op==='Q'?ry+num():reflect?2*y-py:y
   const a=rx+num(),b=ry+num()
   cubic((x+2*px)/3,(y+2*py)/3,(a+2*px)/3,(b+2*py)/3,a,b)
  }else if(op==='C'||op==='S'){
   const reflect=previous==='C'||previous==='S'
   const a=op==='C'?rx+num():reflect?2*x-px:x,b=op==='C'?ry+num():reflect?2*y-py:y
   px=rx+num();py=ry+num()
   cubic(a,b,px,py,rx+num(),ry+num())
  }else{
   // Arc commands are uncommon in the nib drawings. Let the browser
   // apply the SVG arc flags and radius corrections for those paths.
   const svg=document.createElementNS('http://www.w3.org/2000/svg','path')
   svg.setAttribute('d',d)
   return svg
  }
  previous=op
 }
 let index=0
 return {
  getTotalLength:()=>length,
  getPointAtLength(s){
   if(!length)return {x,y}
   while(index>0&&s<=lengths[index-1])index--
   while(index<lengths.length-1&&s>lengths[index])index++
   const start=lengths[index-1]||0
   const f=Math.min(1,Math.max(0,(s-start)/(lengths[index]-start)))
   return {x:fromX[index]+f*(toX[index]-fromX[index]),y:fromY[index]+f*(toY[index]-fromY[index])}
  }
 }
}
