import {pen,random,clamp,tau} from '../render/pen.js'
import {waterline,dune} from '../simulation/coast.js'

// Warm sand and a cooler wash out to sea. In winter only the grass line
// keeps snow. The intertidal zone stays wet and shows the colour of the sky.
const colours={
 spring:['#f5e3bc','#e7ca9d','#b6e0d0','#8dcfca','#72b8bf','#72aaba'],
 summer:['#ffe7b7','#edc997','#afe4ce','#78d3c7','#63bec3','#65acbd'],
 autumn:['#f6dcab','#e4bf8d','#c1dbbf','#98cbbd','#78b7b7','#76a3b0'],
 winter:['#f2e5d1','#d9c6af','#cce3dc','#a7cfd0','#86b8c8','#81a7bc']
}
export function shellFan(c,pink=true){
 const {path,line}=pen(c)
 path('M-4 6 Q-15 -1 -12 -5 Q-11 -8 -8 -7 Q-8 -11 -4 -10 Q0 -14 3 -10 Q8 -12 8 -8 Q13 -8 12 -4 Q16 1 4 6 Q4 10 0 8 Q-5 10 -4 6Z',pink?'#f5b8a0':'#fff1d1','#936b55',1.35)
 line('M-8 -6 L-2 4 M-4 -8 L0 4 M3 -8 L1 3 M8 -6 L3 4',pink?'#cf7c66':'#cf9a69',1.12)
 line('M-10 -4 l1 1 M-6 -7 l1 1 M0 -9 v1 M5 -8 l-1 1 M9 -5 l-1 2','#fff8dd',1.8)
}
export function seaStar(c){
 const {path,line,oval}=pen(c)
 path('M-4 -4 Q-3 -16 0 -15 Q2 -15 4 -5 Q18 -8 15 -4 L6 2 Q13 15 7 12 L0 6 Q-12 15 -10 10 L-6 1 Q-20 -5 -14 -6Z','#ed976f','#a1684c',1.35)
 line('M0 -10 L0 -5 M-9 -3 L-5 -2 M9 -3 L5 -2 M-6 7 L-3 4 M6 7 L4 4','#ffca8b',1.8)
 oval(0,0,1.6,1.45,'#ffdf9d')
}
function grass(c,r,winter){
 const {oval,path,line}=pen(c)
 oval(-1,2,20+r()*8,4,'#8d885136')
 for(let i=0;i<8;i++){
  const x=r()*18-10,h=8+r()*19,tip=x*2.5+r()*13-5
  path(`M${x} 0 Q${x-2} ${-h*.7} ${tip} ${-h} Q${x+4} ${-h*.51} ${x+3} 0`,winter?'#c6b58e':i%3?'#a0b882':'#c4ca87',winter?'#a59676':'#79865b',.94)
 }
 for(let i=0;i<3;i++){
  const x=r()*32-16,h=16+r()*22
  line(`M${i*4-6} 0 Q${x} ${-h*.6} ${x} ${-h}`,'#a39258',1.3)
  oval(x,-h,2.4,6.8,'#f4d692','#ae9359',.9,x/53)
 }
 if(winter)path('M-19 -1 Q-18 -10 -7 -6 Q1 -11 5 -5 Q16 -8 17 -1 Q8 6 -6 3 Q-20 5 -19 -1','#fafffc','#b4bfc1',1)
}
function patch(c,x,y,w,h,col,r){
 const shape=new Path2D()
 shape.moveTo(x+w,y)
 for(let j=1;j<=12;j++){
  const a=j*tau/12,b=a-tau/24,s=.39+r()*1.05
  shape.quadraticCurveTo(x+w*s*Math.cos(b),y+h*s*Math.sin(b),x+w*Math.cos(a),y+h*Math.sin(a))
 }
 c.fillStyle=col;c.fill(shape)
}
function edge(c,y0,y1,fn,colour){
 const p=new Path2D()
 p.moveTo(12000,y0)
 for(let y=y0;y<=y1;y+=4)p.lineTo(fn(y),y)
 p.lineTo(12000,y1);p.closePath()
 c.fillStyle=colour;c.fill(p)
}
const scallop=y=>6*Math.sin(.061*y)+3*Math.sin(.137*y)+1.4*Math.sin(.29*y)
export function strandTile(c,bx,by,size,season){
 const {at,oval,line}=pen(c),[sand,wet,...water]=colours[season]
 const y0=by-10,y1=by+size+10,winter=season==='winter'
 const paint=(f,col)=>edge(c,y0,y1,f,col)
 // An irregular grass verge, with little pockets of taller dune grass.
 if(bx<5900){
  for(const d of [-68,-43,-25,-11,0])paint(y=>dune(y)+d+scallop(y+d)*1.5,sand+(d===0?'ff':'55'))
  paint(y=>waterline(y)-85+scallop(y-32),wet+'47')
  paint(y=>waterline(y)-56+scallop(y-21),wet+'96')
  paint(y=>waterline(y)-32+scallop(y+11)*.82,wet+'be')
 }
 for(const [i,d] of [-28,14,51,120,203,327,461,635].entries()){
  const col=[water[0]+'a1',water[0],water[1]+'7a',water[1]+'bc',water[2]+'85',water[2]+'aa',water[3]+'87',water[3]+'c8'][i]
  paint(y=>waterline(y)+d+scallop(y-d)*(i*.27+.74)+Math.sin(y*.024+i)*i*3,col)
 }
 // Seed by neighbouring plots, so none of the texture pops while panning.
 for(let a=bx-640;a<=bx+640;a+=640)for(let b=by-640;b<=by+640;b+=640){
  const rand=random(Math.imul(a+1249,29527)^Math.imul(b+857,260477))
  for(let j=0;j<380;j++){
   const x=a+rand()*640,y=b+rand()*640,pad=j<50?180:42
   if(x<bx-pad||x>bx+size+pad||y<by-pad||y>by+size+pad||x<dune(y)-30)continue
   const r=random(Math.floor(x*8257)^Math.floor(y*47233)),z=x-waterline(y)
   if(j<50){
    if(z>110)patch(c,x,y,38+r()*121,11+r()*44,j%3?'#fffedb16':'#447e9a15',r)
    else if(z< -96&&x>dune(y)+60)patch(c,x,y,20+r()*57,12+r()*32,j%4?'#fffdec34':'#d9ae7326',r)
    continue
   }
   if(z>25){
    if(j%3)continue
    at(x,y,()=>line('M-14 0 Q-10 -2 -2 0 T15 -1',j%4?'#f3fff699':'#497e9c52',1.7),.4+r()*.98,r()*.13-.07,.61+r())
    if(j%7===0)oval(x-7,y+6,6,1.25,'#fffde6a4')
   }else if(z< -28){
    if(x<dune(y)+22&&j%5===0){at(x,y,()=>grass(c,r,winter),.46+r()*.54);continue}
    if(x<dune(y))continue
    if(j%31===1&&z< -53){
     at(x,y,()=>{oval(0,3,13,5,'#9d704331');if(j%4===0)seaStar(c);else shellFan(c,j%3!==0)},.42+r()*.38,r()*5)
     continue
    }
    for(let i=0;i<3;i++)oval(x+16*r(),y+8*r(),.58+r()*1.85,.46+r()*.93,i===1?'#fffdf4bc':'#a7744940',null,0,r()-.55)
    if(j%11===4){
     const k=2+r()*5
     oval(x,y,k,k*.6,['#d9ad81','#ebc6a6','#aaa899','#fbf1cf'][j%4],'#a3815c94',.87,r()*.7-.35)
     oval(x-1,y-1,k*.43,.88,'#fff5d9d3')
    }
   }
  }
 }
}
