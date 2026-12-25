export const residentStyles={
 baker:    {coat:'#ffefd9',shade:'#f8e2c8',cuff:'#ffefd9',trouser:'#967664',shoe:'#cd926b',hair:'#985e41'},
 lang:     {coat:'#ffa463',cuff:'#fff1d6',trim:'#fff3dc',trouser:'#547d79',shoe:'#fff4dc',hair:'#985f40',shade:'#e78b50'},
 farmer:   {coat:'#eda571',cuff:'#f6b983',trouser:'#98745e',shoe:'#c98b60',hair:'#80503a'},
 gardener: {coat:'#bcc499',cuff:'#cdd1a9',trouser:'#9d7c68',shoe:'#cf9368',hair:'#e8d9cb'},
 post:     {coat:'#abc1cf',cuff:'#bcd0db',trouser:'#8d7260',shoe:'#c98962',hair:'#77513b'},
 artist:   {coat:'#fff2da',cuff:'#ffe8c8',trouser:'#997764',shoe:'#cc9069',hair:'#b87551'},
 fisher:   {coat:'#afc6cb',stripe:'#fff4df',cuff:'#fff4df',trouser:'#947868',shoe:'#c68b60',hair:'#e3d5c5'},
 book:     {coat:'#ffdc95',cuff:'#ffe4aa',trouser:'#916e59',shoe:'#d29770',hair:'#644335'},
 netter:   {coat:'#6095a1',shade:'#567e8c',cuff:'#eddfbd',trim:'#cc9c5c',trouser:'#645a4a',shoe:'#695647',hair:'#d9c6aa'},
 keeper:   {coat:'#da8361',cuff:'#f6c796',trim:'#f1d7a1',trouser:'#69635d',shoe:'#91583f',hair:'#734b39'},
 xi:       {coat:'#9ccadb',cuff:'#fff3de',trim:'#f7e7ce',trouser:'#fcf0d3',shoe:'#b97d56',hair:'#b27149'},
 chef:     {coat:'#fff2db',cuff:'#e88c64',trim:'#db805e',apron:'#df9770',trouser:'#93745b',shoe:'#be8259',hair:'#8d4e38'},
 ranger:   {coat:'#839568',shade:'#778969',cuff:'#bfc58c',trim:'#deb36d',trouser:'#836749',shoe:'#965534',hair:'#90735c'},
 herbal:   {coat:'#c294ab',cuff:'#ebcdd3',trim:'#905875',apron:'#fae6b7',trouser:'#786353',shoe:'#b27458',hair:'#e0cfc6'},
 master:   {coat:'#526f87',cuff:'#fed89a',trim:'#d9795f',trouser:'#5d625e',shoe:'#855138',hair:'#523b32'},
 lens:     {coat:'#eab35f',cuff:'#ffe8ca',trim:'#c56e4c',trouser:'#766050',shoe:'#ac7455',hair:'#81523c'}
}

// Keep the hair, tools and silhouette of each resident. Assemble the
// three changes of clothes once, outside the walking and portrait loops.
const wardrobes={spring:residentStyles,summer:{},autumn:{},winter:{}}
function dress(id,summer,autumn,winter){
 const base=residentStyles[id]
 for(const [season,[coat,trim,apron]] of Object.entries({summer,autumn,winter})){
  const cold=season==='winter',light=season==='summer'
  wardrobes[season][id]={
   ...base,season,coat,trim,apron,shade:null,
   cuff:cold?'#fff2d9':light?'#fff9ec':trim,
   shoe:cold?'#a96b51':base.shoe,
   trouser:light?'#b3977c':cold?'#756257':base.trouser
  }
 }
}
dress('baker',   ['#fff7dd','#81c3b7','#ffccb2'],['#ffda98','#bd6547','#ea9673'],['#e89883','#b85e51','#ffe1c8'])
dress('farmer',  ['#ffd78f','#83b4a0','#c8d7a6'],['#da8055','#f7c578','#b3ad71'],['#de845d','#7c947d','#d0be8e'])
dress('gardener',['#c6e0ac','#6ca79a','#fffbe9'],['#b1ad72','#e7955e','#ffe6b8'],['#93ad8d','#d47768','#fff0cf'])
dress('post',    ['#c3e2e7','#729db5'],['#91acb8','#cc714f'],['#7d9eb7','#da7d5d'])
dress('artist',  ['#fff9e9','#efaa94'],['#ffdfac','#c47858'],['#f5d1b8','#be7180'])
dress('fisher',  ['#92ced7','#ed987b'],['#89a5a5','#c56846'],['#799aaf','#de826e'])
dress('book',    ['#fff1b7','#8ebaae'],['#edac55','#ad6147'],['#e8b460','#769d94'])

dress('netter', ['#81b4b8','#d68d5d'],['#60939b','#c07653'],['#416c79','#e5a653'])
dress('keeper', ['#ef976d','#ffe6b7'],['#d87b5e','#b25448'],['#bd6451','#f1b477'])
dress('xi',     ['#a7d5df','#fffae7'],['#87b4bf','#f6dfb6'],['#7596ae','#e49785'])
dress('chef',   ['#fff3cd','#ba7550','#fca777'],['#f9e0c1','#af543e','#d97957'],['#d98c6a','#7e906c','#f3d7a4'])
dress('ranger', ['#aac397','#678e73'],['#979457','#d98253'],['#657e60','#cf734c'])
dress('herbal', ['#cfacb6','#97697a','#f6eac5'],['#ae8197','#efb779','#f1ddb4'],['#946e88','#bb6758','#edd1b1'])
dress('master', ['#88a5b2','#b5524b'],['#57778d','#f1ae60'],['#475976','#c5654b'])
dress('lens',   ['#ffcc74','#fff0d3'],['#de904f','#99a875'],['#df9f63','#76968c'])

for(const [season,coat,trouser] of [['summer','#ffa260','#507874'],['autumn','#ee8a50','#54736f'],['winter','#e8834b','#486865']]){
 wardrobes[season].lang={...residentStyles.lang,season,coat,trouser}
}
export function residentStyle(id,season){
 return wardrobes[season]?.[id]||residentStyles[id]||residentStyles.baker
}
