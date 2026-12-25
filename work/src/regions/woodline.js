import {random} from '../render/pen.js'
import {creekBank,landscape} from './geography.js'
import {trackY,trackMargin} from './track.js'
import {bayStart} from '../simulation/coast.js'

// Small stands with clearings between them, outside the walkable world.
// Seeds and footprints of the playable scenery stay independent of this pass.
function valleyEdge(x,y){
 if(y<425)return x<-685||x>5450
 if(y>1906&&y<2075&&x>104&&x<1310)return false // station platform
 if(x<234+47*Math.sin(y/146)||x>4805+67*Math.sin(y/181))return true
 return y>(x<2020?2825:2690)+66*Math.sin(x/169)+34*Math.cos(x/53)
}
function townEdge(x,y){
 if(x>bayStart+63*Math.sin(y/159))return false
 if(y>2750+42*Math.sin(x/201)||x<-260)return true
 if(y<-525)return true
 if(x>1390&&x<3070)return (x<1560||x>2980)&&y<390
 return y<18
}

function clearsTrack(x,y,town,k){
 const dy=y-trackY(x,town)
 // Projected width in a vertical slice increases as the line turns.
 const margin=trackMargin(x,town)
 if(dy<-margin)return true
 return dy>margin+(x<1630?109:78)*k
}
export function woodline(data,add){
 const town=data.id==='town',box=landscape[data.id]
 const r=random(town?7321:4069),inside=town?townEdge:valleyEdge
 const x0=box.left-84,x1=town?bayStart+78:box.right+95
 const y0=town?box.top-72:170,y1=box.bottom+263
 const trees=data.scenery.filter(o=>o.type==='tree'||o.type==='birch'||o.type==='bamboo')
 // Vary spacing by grove as well as by canopy size. An ellipse leaves a
 // little more overlap front-to-back than from one trunk to its neighbour.
 for(let i=0;i<(town?3550:3900);i++){
  const x=Math.round(x0+r()*(x1-x0)),y=Math.round(y0+r()*(y1-y0))
  if(!inside(x,y))continue
  if(!town&&y>creekBank(x,-1)-33&&y<creekBank(x,1)+46)continue
  const stand=Math.cos(x/168+y/214)+Math.sin(y/155-x/298)+.6*Math.cos(x/75)*Math.sin(y/89)
  if(stand< -1.34&&r()<.93)continue
  const k=(.76+r()*.6+.06*stand)*(y<425&&!town?.83:1)
  if(!clearsTrack(x,y,town,k))continue
  const separation=61-6*stand
  if(trees.some(o=>(x-o.x)**2+((y-o.y)*1.15)**2<((k+o.k)*separation)**2))continue
  const species=r()
  let type='tree',v=species<.71?3:0
  if(!town&&x>4700&&y>821&&y<2190&&species<.54){
   type='bamboo';v=Math.floor(r()*3)
  }else if(!town&&x<950&&species<.135){
   type='birch';v=i%2
  }else if(town&&species>.86&&y>0)v=2
  trees.push(add(type,x,y,k,v,false))
  if(r()<.23){
   const bx=x+(r()<.5?-1:1)*(43+46*r()),by=y+25*r()
   if(inside(bx,by)&&clearsTrack(bx,by,town,.17)&&(town||by<creekBank(bx,-1)-19||by>creekBank(bx,1)+18))
    add('bush',bx,by,.52+r()*.44,['fern','sage','mint','oats','clover'][i%5],false)
  }
 }
}
