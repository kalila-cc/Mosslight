// Compile the same visibility graph the simulation would build at launch.
// One bit per unordered pair keeps all tide levels in a small offline table.
const {buildSync}=require('esbuild')
const path=require('node:path')

function layouts() {
  const atlas={}
  const bundle=buildSync({
    stdin:{contents:`export {maps} from './src/regions/network.js'
      export {seaWalls,tideBands} from './src/regions/geography.js'`,resolveDir:path.resolve(__dirname,'..')},
    format:'cjs',bundle:true,write:false
  })
  Function('module',bundle.outputFiles[0].text)(atlas)
  const {maps,tideBands,seaWalls}=atlas.exports
  return Object.values(maps).flatMap(({id,blocks,bounds})=>{
    if(id!=='isle')return [{id,blocks,bounds}]
    return Array.from({length:tideBands+1},(_,band)=>({
      id:id+'-'+band,bounds,blocks:[...blocks,...seaWalls(band)]
    }))
  })
}

function pack(graph) {
  const n=graph.length,bytes=Buffer.alloc(Math.ceil(n*(n-1)/16))
  for(let i=0;i<n;i++)for(const [j] of graph[i]){
    if(j>=i)continue
    const pair=i*(i-1)/2+j
    bytes[pair>>>3]|=1<<(pair&7)
  }
  return bytes.toString('base64')
}

function compileRoutes(source) {
  const tables=Object.create(null),api={}
  // Run only the project's own local simulation, without residents or saves.
  Function('window','MOSS_WALK_EDGES',source)(api,{
    record(key,graph){tables[key]=pack(graph)}
  })
  for(const {blocks,bounds} of layouts())api.TownLife.create({blocks,bounds,now:0})
  if(!Object.keys(tables).length)throw new Error('No walking routes generated')
  return '((MOSS_WALK_EDGES)=>{\n'+source+'\n})('+JSON.stringify(tables)+');\n'
}
module.exports={compileRoutes,layouts}
