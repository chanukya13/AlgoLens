export const arrangements=["split","reverse","bottom","tabs","stack"] as const;
export type Arrangement=typeof arrangements[number];
export const titles:Record<Arrangement,string>={
  split:"Problem left",reverse:"Problem right",bottom:"Tests across bottom",tabs:"Tabbed",stack:"Stacked"
};
export interface Size{first:number;second:number}
export const defaults:Record<Arrangement,Size>={
  split:{first:43,second:65},reverse:{first:57,second:65},bottom:{first:44,second:67},
  tabs:{first:50,second:60},stack:{first:31,second:68}
};
export type Settings={
  large:"split"|"reverse"|"bottom";
  small:"tabs"|"stack";
  sizes:Record<Arrangement,Size>;
};
export const layoutKey="algolens-practice-layout-v1";
export function readSettings(raw:string|null):Settings{
  const settings:Settings={large:"split",small:"tabs",sizes:{...defaults}};
  try{
    const data=JSON.parse(raw??"null");
    if(data?.large==="reverse"||data?.large==="bottom")settings.large=data.large;
    if(data?.small==="stack")settings.small=data.small;
    for(const mode of arrangements){
      const pair=data?.sizes?.[mode];
      if(!pair||![pair.first,pair.second].every(n=>Number.isFinite(n)&&n>0&&n<100))continue;
      if(mode!=="stack"||pair.first<pair.second)settings.sizes[mode]={first:pair.first,second:pair.second};
    }
  }catch{/* Ignore incompatible local preferences. */}
  return settings;
}
export function clamp(n:number,min:number,max:number){
  return Math.max(min,Math.min(n,max));
}
export type Range={min:number;max:number;value:number};
function range(min:number,max:number,n:number):Range{
  return {min,max,value:clamp(n,min,max)};
}
// Percentages are stored independently for each layout. The live pixel bounds
// follow the container so opening the sidebar never strands an editor offscreen.
export function dimensions(mode:Arrangement,pair:Size,width:number,height:number){
  const w=Math.max(650,width);
  const h=Math.max(450,height);
  const pct=(px:number)=>100*px/h;
  if(mode==="stack"){
    const first=range(pct(135),100-pct(165+140),pair.first);
    const second=range(first.value+pct(165),100-pct(140),pair.second);
    first.max=second.value-pct(165);
    return {first,second};
  }
  const mirror=mode==="reverse";
  const first=range((mirror?350:270)*100/w,100-(mirror?270:350)*100/w,pair.first);
  const second=range(pct(178),100-pct(142),pair.second);
  return {first,second};
}
