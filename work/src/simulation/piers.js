// One set of mooring positions for the planks, the depth layers and the
// walking map. u runs along the deck and v runs from the far to the near edge.
function pier(x,y,tilt,lean,shoreEnd){
 const matrix=[1,tilt,lean,1,0,0]
 function point(u,v){return {x:x+u+lean*v,y:y+v+tilt*u}}
 // A gap ends at the post numbered by its index in columns.
 function row(v,columns,gap=-1){
  const mid=(columns[0]+columns.at(-1))/2
  const anchor=point(mid,v)
  const posts=columns.map(u=>point(u,v))
  // Continue the solid sides to the lip on the sand. Leave the end
  // facing the shore open. The ferry ramp has no rope across it.
  const spans=[],lip=point(shoreEnd,v)
  const stations=shoreEnd<mid?[lip,...posts]:[...posts,lip]
  for(let i=1;i<stations.length;i++){
   const a=stations[i-1],b=stations[i]
   if(b!==posts[gap])spans.push([a,b])
   // A solitary bollard beside the ramp still has a solid base.
   else if(i===1)spans.push([a,a])
   else if(i===stations.length-1)spans.push([b,b])
  }
  const cleats=gap>0?columns.slice(gap-1,gap+1):[]
  return {...anchor,mid,columns,posts,spans,gap,cleats}
 }
 return {x,y,matrix,point,row}
}

export const bayPier=pier(5360,1380,-.055,-.046,0)
export const bayRails=[
 bayPier.row(145,[28,135,224,352,454]),
 bayPier.row(0,[28,135,224,454],3)
]
export const coil={u:62,v:14}
export const bayLight={u:bayRails[1].columns[1],v:-35}

export const islePier=pier(281,1589,.024,-.087,946)
export const isleRails=[
 islePier.row(152,[80,216,352,488,624,760,896]),
 islePier.row(0,[60,290,416,543,672,801,922],1)
]
export const portLight=islePier.point(isleRails[1].columns[1],-46)
