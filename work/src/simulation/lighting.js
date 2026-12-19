import {random} from '../render/pen.js'

// Use the same quadratic for the cord, cloth, sockets and night lights.
// The supports stay at the two collision points on the ground.
export function stringLayout(seed){
 const r=random(seed),left=-134-17*r(),right=-135-16*r()
 const mid=-41-32*r()
 const ornaments=[]
 for(let i=1;i<16;i++){
  const t=(i+(r()-.5)*.29)/16,u=1-t
  const x=380*t-190,y=u*u*left+2*t*u*mid+t*t*right
  const angle=Math.atan2(u*(mid-left)+t*(right-mid),190)
  ornaments.push({x,y,angle,bulb:i%2===0})
 }
 return {left,mid,right,ornaments}
}
