const test=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
const lib={}
Function('module',buildSync({
 stdin:{contents:`
  export {maps} from './src/regions/network.js'
  export {seaWalls,tideBands} from './src/regions/geography.js'
  export {streets,footpaths,paths,ridgePaths} from './src/scenery/roads.js'
  export {measure} from './src/render/measure.js'
  export {trailSamples} from './src/scenery/trails.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {maps,streets,footpaths,paths,ridgePaths,measure,trailSamples,seaWalls,tideBands}=lib.exports
// Use the expanded footprints used by the life simulation, with an extra
// hand's breadth to either side of the walking line. The tide extremum
// includes the shore right up to both edges of the island gangway.
for(const site of Object.values(maps)){
 const id=site.id
 const roads=id==='town'?[...streets,...footpaths]:[...paths[id],...ridgePaths[id]]
 const blocks=site.blocks.concat(id==='isle'?seaWalls(tideBands):[]).filter(b=>b.w>0&&b.h>0)
 const walls=blocks.map(({x,y,w,h,rx=5,ry=5,type})=>({l:x-rx,t:y-ry,r:x+w+rx,b:y+h+ry,type}))
 function verify(x,y,pad,i){
  const hit=walls.find(o=>x>o.l-pad&&x<o.r+pad&&y>o.t-pad&&y<o.b+pad)
  if(hit)assert.fail(id+' lane '+i+' runs into '+hit.type+' at '+Math.round(x)+','+Math.round(y))
 }
 test(id+' walking lines avoid scenery and water, including the painted ends',()=>{
  for(const [i,road] of roads.entries()){
   const [,d]=road
   assert.equal(d.match(/M/g).length,1,'a stroke must be continuous')
   const line=measure(d),len=line.getTotalLength()
   for(let j=0;j<len+4;j+=4){
    const {x,y}=line.getPointAtLength(Math.min(len,j))
    verify(x,y,16,i)
   }
   for(const [x,y,r] of trailSamples([road])){
    assert.ok(Number.isFinite(r)&&r>0)
    verify(x,y,10,i)
   }
  }
 })
}
