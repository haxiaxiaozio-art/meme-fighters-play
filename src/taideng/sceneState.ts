import type {State} from './engine';
export type Strike={seq:number,item:number,at:number,qty:number};
export type Shift={id:number,item:number,working:boolean,count:number};
export const siteOf=(item:number)=>Math.min(item,2);
export const opening:Strike={seq:0,item:-1,at:0,qty:0};
export function shifts(s:State):Shift[]{
  return s.jobs.flatMap((job,id)=>{
    if(job===-1)return [];
    const w=s.staff[id];
    return [{id,item:job<0?-1:w.recipe,working:!!w.task,count:w.harvests+w.processed}];
  });
}
// Use local wall time only for the sun. Production continues to use elapsed seconds.
export function localMinute(now:Date){
  return now.getHours()*60+now.getMinutes();
}
export function daylight(minute:number){
  const hour=minute/60;
  const smooth=(x:number)=>{
    const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);
  };
  const day=smooth((hour-5)/2.5)*smooth((20-hour)/2.5);
  const warmth=4*day*(1-day);
  const azimuth=Math.sin((hour-12.5)*Math.PI/12);
  const name=hour<5||hour>=20?'夜晚':hour<7.5?'清晨':hour<11?'上午':hour<13?'正午':hour<17.5?'午后':'黄昏';
  return {day,warmth,azimuth,name};
}
export function timeLabel(minute:number){
  return [Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
}
