export const seasonNames=Object.freeze({spring:'春天',summer:'夏天',autumn:'秋天',winter:'冬天'})
const cycle=Object.keys(seasonNames)

export function seasonSetting(value){
 return cycle.includes(value)?value:'auto'
}

// Use the real local calendar, independently of the temporary clock dial.
// The weather service already resolves manual, system and approximate
// locations. Do not perform another location request for the scenery.
export function localSeason(sky,now=Date.now()){
 const known=Number.isFinite(sky?.lat)&&Math.abs(sky.lat)<=90
 const south=known&&sky.lat<0
 const month=new Date(now).getMonth()
 const index=Math.floor(((month+(south?4:10))%12)/3)
 const origin={manual:'手动坐标',ip:'近似定位',system:'系统定位'}[sky?.locSource]||'定位'
 const source=known?(south?'南半球':'北半球')+' · '+origin:'本地月份 · 暂按北半球'
 return {season:cycle[index],source}
}
