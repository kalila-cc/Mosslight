import {goodnight} from './goodnight.js'
window.goodnight=goodnight
import {folio} from './folio.js'
import {createWorld} from '../render/world.js'
import {people,places,blocks} from '../simulation/data.js'
import {animal} from '../actors/cast.js'
import {pen} from '../render/pen.js'
const el=document.querySelector('canvas'),life=window.TownLife.create({people,places,blocks,now:Date.now(),emit:()=>{}})
const model={life,hero:()=>life.actors[0],settings:{zoom:1,marker:true,speech:true},effects:[],sky:{daylight:1,dusk:0,kind:'clear'}}
const scene=createWorld(el,model)
window.frame=(i=0,daylight=1,z=1,kind='clear')=>{model.sky.kind=kind;model.settings.zoom=z;model.hero=()=>life.actors[i];model.sky.daylight=daylight;scene.draw(3,1500)}
window.frame()
window.icon=(n=256)=>{
 const im=document.createElement('canvas');im.width=im.height=n
 const c=im.getContext('2d'),{oval,at,star}=pen(c)
 c.scale(n/256,n/256)
 oval(128,128,119,119,'#ffe4ac','#4b3629',n<40?15:10)
 c.save();c.beginPath();c.arc(128,128,114,0,Math.PI*2);c.clip()
 at(126,n<40?369:287,()=>animal(c,people[0],1,{portrait:true,pose:n<40?'idle':'hello'}),n<40?3.5:2.86)
 c.restore()
 if(n>40){star(32,113,12,'#fff9de');star(216,87,10,'#fff9de')}
 return im.toDataURL()
}


window.folio=(...args)=>folio(el,...args).toDataURL()
