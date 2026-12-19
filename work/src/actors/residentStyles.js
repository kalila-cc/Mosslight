export const residentStyles={
 baker:    {coat:'#ffefd9',shade:'#f8e2c8',cuff:'#ffefd9',trouser:'#967664',shoe:'#cd926b',hair:'#985e41'},
 lang:     {coat:'#ffa463',cuff:'#fff1d6',trim:'#fff3dc',trouser:'#547d79',shoe:'#fff4dc',hair:'#985f40',shade:'#e78b50'},
 farmer:   {coat:'#eda571',cuff:'#f6b983',trouser:'#98745e',shoe:'#c98b60',hair:'#80503a'},
 gardener: {coat:'#bcc499',cuff:'#cdd1a9',trouser:'#9d7c68',shoe:'#cf9368',hair:'#e8d9cb'},
 post:     {coat:'#abc1cf',cuff:'#bcd0db',trouser:'#8d7260',shoe:'#c98962',hair:'#77513b'},
 artist:   {coat:'#fff2da',cuff:'#ffe8c8',trouser:'#997764',shoe:'#cc9069',hair:'#b87551'},
 fisher:   {coat:'#afc6cb',stripe:'#fff4df',cuff:'#fff4df',trouser:'#947868',shoe:'#c68b60',hair:'#e3d5c5'},
 book:     {coat:'#ffdc95',cuff:'#ffe4aa',trouser:'#916e59',shoe:'#d29770',hair:'#644335'}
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

for(const [season,coat,trouser] of [['summer','#ffa260','#507874'],['autumn','#ee8a50','#54736f'],['winter','#e8834b','#486865']]){
 wardrobes[season].lang={...residentStyles.lang,season,coat,trouser}
}
export function residentStyle(id,season){
 return wardrobes[season]?.[id]||residentStyles[id]||residentStyles.baker
}
