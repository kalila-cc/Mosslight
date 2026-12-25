import {animal} from '../actors/cast.js'
import {areaAt} from '../simulation/data.js'

function postmark(c,a){
 c.save()
 c.rotate(-.09)
 c.strokeStyle='#bc7357'
 c.lineWidth=1.7
 for(let y of [-9,0,9]){
  c.beginPath()
  c.moveTo(-124,y)
  c.bezierCurveTo(-100,y-12,-85,y+12,-62,y)
  c.quadraticCurveTo(-50,y-6,-38,y)
  c.stroke()
 }
 c.beginPath()
 c.arc(0,0,38,0,Math.PI*2)
 c.stroke()
 c.beginPath()
 c.arc(0,0,34,0,Math.PI*2)
 c.fillStyle='#f6dfbd'
 c.fill()
 c.lineWidth=1
 c.stroke()
 c.clip()
 const small=['duck','mouse'].includes(a.species),tall=a.species==='bun'
 const person=a.species==='human'
 const k=person?(a.id==='lang'?.82:.61):small?1.02:tall?.64:.8
 c.translate(0,person?54:small?39:tall?43:46)
 c.scale(k,k)
 animal(c,{...a,dir:1,state:'idle',moving:false,action:'',harvest:null,ball:null,reaction:null},.33,{portrait:true,happy:true})
 c.restore()
}

function compose(el,a,date,view,where=areaAt){
 const {width:w,height:h}=el,card=document.createElement('canvas')
 const scale=Math.min(w/760,Math.max(w/1280,Math.min(w,h)/800,0.68),2.5)
 const edge=Math.round(28*scale),foot=Math.round(112*scale)
 card.width=w+2*edge
 card.height=h+edge+foot
 const c=card.getContext('2d',{alpha:false})
 c.fillStyle='#fff6e1'
 c.fillRect(0,0,card.width,card.height)
 c.drawImage(el,edge,edge)
 c.translate(edge,h+edge+foot/2)
 c.scale(scale,scale)
 c.textBaseline='middle'
 c.font='bold 28px "Microsoft YaHei",sans-serif'
 c.fillStyle='#405c4c'
 c.fillText(document.title+' · '+where(view||a),3,0,335)
 c.translate(w/scale-42,0)
 c.font='20px "Microsoft YaHei",sans-serif'
 c.fillStyle='#82664d'
 c.textAlign='right'
 c.fillText(date.getFullYear()+'年'+(date.getMonth()+1)+'月'+date.getDate()+'日',-152,0,185)
 postmark(c,a)
 return card
}

let pending=null
const host=window.chrome?.webview
function finish(message){
 if(!pending)return
 const {model,timer}=pending
 clearTimeout(timer)
 pending=null
 model.toast(message,3400)
}
host?.addEventListener('message',({data})=>{
 if(data?.type==='postcard-result')
  finish(data.ok?'明信片已保存到「图片 / '+document.title+'」':'明信片未保存，请检查图片文件夹的写入权限和剩余空间')
})

export function takePostcard(el,m){
 if(pending)return
 const date=new Date(m.displayTime?.()??Date.now())
 pending={model:m,timer:setTimeout(()=>finish('未收到保存结果，请检查明信片文件夹'),20000)}
 try{
  if(!el.width||!el.height)throw new Error()
  const card=compose(el,m.hero(),date,m.view,m.region?.areaAt)
  const data=card.toDataURL('image/png')
  if(!data.startsWith('data:image/png;base64,'))throw new Error()
  if(host)host.postMessage({type:'postcard',data})
  else{
   const link=document.createElement('a')
   link.download=document.title+'-'+date.getTime()+'.png'
   link.href=data
   link.click()
   finish('已请求下载明信片')
  }
 }catch{finish('明信片制作失败，请稍后再试')}
}
