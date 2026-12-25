const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {compileRoutes,layouts}=require('../../scripts/routes.cjs')

test('packaged paths match every static edge, both foot clearances and every tide',()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../../src/simulation/life.js'),'utf8')
 const original={},built={},decoded=[]
 Function('window','atob',compileRoutes(source))(built,code=>{
  decoded.push(Buffer.from(code,'base64'))
  return atob(code)
 })
 let checked=0
 Function('window','MOSS_WALK_EDGES',source)(original,{
  record(key,graph){
   const mask=decoded.shift()
   assert.ok(mask,'the expected geometry must use its precomputed table')
   const n=graph.length
   assert.equal(mask.length,Math.ceil(n*(n-1)/16))
   // Verify all connections, including blocked ones, independently of
   // the encoder. The cursor walks the lower triangle in traversal order.
   let cursor=0
   for(let i=0;i<n;i++){
    const adjacent=new Set(graph[i].map(([j])=>j))
    for(let j=0;j<i;j++,cursor++){
     const set=Boolean(mask[cursor>>>3]&(1<<(cursor&7)))
     if(set!==adjacent.has(j))assert.fail('visibility mismatch at '+i+','+j)
    }
   }
   checked++
  }
 })
 const cases=layouts()
 for(const {id,blocks,bounds} of cases){
  const opts={blocks,bounds,now:0}
  const fast=built.TownLife.create(opts).ground()
  assert.equal(decoded.length,2,id+' should use both clearance tables')
  const slow=original.TownLife.create(opts).ground()
  for(const [x,y,tx,ty] of [[740,920,2890,1540],[2970,2075,580,1240],[2750,2090,2670,1630]]){
   const from=fast.nearest(x,y),to=fast.nearest(tx,ty)
   assert.deepEqual(fast.path(from,to),slow.path(from,to),id+' path')
  }
 }
 assert.equal(checked,cases.length*2)
 // Editing even one collision bound must fall back to live geometry.
 const {blocks,bounds}=cases[0]
 const changed=[...blocks,{x:1990,y:940,w:45,h:130}]
 const live=built.TownLife.create({blocks:changed,bounds,now:0}).ground()
 assert.equal(decoded.length,0)
 assert.equal(live.inside(2000,1000),false)
})
