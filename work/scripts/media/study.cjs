const fs = require('node:fs')
const { render, output } = require('./common.cjs')

render({ entry: 'study.js', viewport: { width: 1320, height: 792 } }, async p => {
 for(const [n,...args] of [['near',0,1,2.1],['day',0,1],['night',0,0,.8],['overview',0,1,.4],['nightclose',0,0,2.12],['color',0,1,1.12],['pond',5,1],['garden',7,1],['camp',8,.2],['post',4,.7]]){
 await p.evaluate(a=>frame(...a),args);await p.screenshot({path:output('study-'+n+'.png')})
 }
 const sizes=[16,20,24,32,40,48,64,96,128,256],head=Buffer.alloc(6+16*sizes.length),parts=[head]
 head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4)
 let offset=head.length
 for(let i=0;i<sizes.length;i++){
  const n=sizes[i],idx=6+i*16,b=Buffer.from((await p.evaluate(n=>icon(n),n)).split(',')[1],'base64')
  head[idx]=head[idx+1]=n%256;head.writeUInt16LE(1,idx+4);head.writeUInt16LE(32,idx+6);head.writeUInt32LE(b.length,idx+8);head.writeUInt32LE(offset,idx+12)
  parts.push(b);offset+=b.length
  if(n===256)fs.writeFileSync(output('icon.png'),b)
 }
 fs.writeFileSync(output('app.ico'),Buffer.concat(parts))
 fs.writeFileSync(output('folio.png'),Buffer.from((await p.evaluate(()=>window.folio())).split(',')[1],'base64'))
 fs.writeFileSync(output('goodnight.png'),Buffer.from((await p.evaluate(()=>window.goodnight())).split(',')[1],'base64'))
}).catch(error => { console.error(error); process.exitCode = 1 })
