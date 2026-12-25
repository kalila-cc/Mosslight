import {pen} from './pen.js'
import {animal} from '../actors/cast.js'

const textiles={book:'#9eaf96',artist:'#bd8791',baker:'#ce8167',gardener:'#90aa82',post:'#789da4',farmer:'#cc9958',fisher:'#82acaf',lang:'#72a397'}
const ink='#724c39',wood='#cb8c5b',gold='#ffdb86',cream='#fff3cf'

// An occupied house opens onto a little room. Keep its paint in the
// building's layer so that sails, trees and passers-by still cross in front.
export const roomWidth=type=>type==='shop'?132:type==='mill'?81:90
export function bedroom(c,o,resident,t,season){
 const {at,path,line,oval,box,star,glow}=pen(c)
 const shop=o.type==='shop',r=roomWidth(o.type)
 const fabric=textiles[resident.id]||resident.scarf||'#8fafa1',top=shop?-111:-109
 box(-r-4,top-4,r*2+8,106,10,wood,ink,2.6)
 box(-r,top,r*2,97,7,'#ffe4af',ink,2)
 c.save()
 c.beginPath();c.roundRect(-r,top,r*2,97,7);c.clip()
 for(let x=-r;x<r;x+=11)line('M'+x+' '+top+'v75','#efc48b',1.25)
 box(-r,-37,2*r,28,0,'#dfab76',ink,1.6)
 line('M-'+r+' -41h'+r*2,'#b8794a',3)
 // Crescent print and picture rail.
 const picture=shop?9:10
 oval(picture,-91,13,13,'#99704f',ink,1.6)
 oval(picture,-91,10.6,10.6,'#69738a',cream,1.8)
 oval(picture-1,-91,6.5,6.5,gold)
 oval(picture+2,-93,6,6,'#69738a')
 star(picture+5,-90,2.1,cream)
 at(r*.55,-45,()=>{
  box(-13,-3,26,11,2,wood,ink,1.6)
  oval(0,2,1.65,1.65,gold)
  line('M0 -6v-18',ink,3)
  oval(0,-5,6,2.2,fabric,ink,1.5)
  glow(0,-30,37+Math.sin(t*2)*1.4,'#ffbc3cb9')
  path('M-13 -19L-8 -35Q0 -38 8 -35L13 -19Q0 -15 -13 -19Z',gold,ink,1.7)
  line('M-9 -21h18',cream,2.7)
 })
 oval(0,-24,r*.69,10,cream,'#ab7253',1.7)
 oval(0,-24,r*.61,7,null,fabric,1.7)
 at(-4,-21,()=>animal(c,{...resident,dir:1},t,{season,indoor:true,weather:'clear'}),.69)
 if(shop)for(let i=0;i<2;i++)at(53+i*11,-23+i*3,()=>{
  oval(0,0,5,9,cream,ink,1.3,.37)
  path('M-4 1Q-5 -11 4 -9Q11 -7 4 3Q0 -1 -4 1Z',fabric,ink,1.35)
 })
 for(const d of [-1,1])at(r*d,top,()=>{
  path('M-1 0H34Q30 31 11 53Q19 76 22 94Q12 99 -2 95Z',fabric,ink,1.9)
  line('M23 3Q17 36 7 48M6 59L11 91','#fff6da9a',2.1)
  path('M0 49L14 51L13 57L-1 56Z',gold,ink,1.4)
 },-d,0,1)
 c.restore()
 box(-r-7,-16,2*r+14,7,3.5,'#efc391',ink,2)
 line('M-'+(r-4)+' -14H'+(r-4),cream,1.4)
}
