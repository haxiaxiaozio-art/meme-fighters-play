import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Sun,Moon,Eye,RotateCcw,RotateCw,X,Sunrise,Sunset,Trees,Mountain,House,Map,Hammer,LockKeyhole,Settings2} from 'lucide-react';
import type {createValley,ValleyView} from './valley';
import {daylight,localMinute,opening,shifts,timeLabel,type Strike} from './sceneState';
import {current,millOpen,jobs,tasks,status,type State,project} from './engine';

const steps=['荒地','渡口','工坊','河谷桥','庄园','钟楼'];
const sites=[Trees,Mountain,House,Hammer];
type Props={tour:number|null,show:(n:number|null)=>void,s:State,strike:Strike,site:number,select:(n:number)=>void,manage:(n:number)=>void,controls:ReactNode,notice:string};
export function ValleyScene({tour,show,s,strike,site,select,manage,controls,notice}:Props){
  const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<ReturnType<typeof createValley>|null>(null);
  const [night,dim]=useState(false),[angle,turn]=useState(0);
  const [active,setActive]=useState(false),[minute,setMinute]=useState(()=>localMinute(new Date()));
  useEffect(()=>{
    let timer=0;
    function sync(){
      clearTimeout(timer);
      const now=new Date();setMinute(localMinute(now));
      timer=window.setTimeout(sync,60000-now.getSeconds()*1000-now.getMilliseconds());
    }
    sync();document.addEventListener('visibilitychange',sync);
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',sync)};
  },[]);
  const preview=tour!==null;
  const open=millOpen(s);
  const stage=tour??Math.min(steps.length-1,s.phase),clock=preview?(night?1320:750):minute;
  const {name,day,warmth}=daylight(clock);
  const Clock=day<.08?Moon:warmth>.25?(clock<720?Sunrise:Sunset):Sun;
  const build=preview||!s.build?-1:1-s.build/project(s.phase).time;
  const view=useRef<ValleyView|null>(null);
  const staging=!preview&&stage===2&&!s.build;
  const cargo=JSON.stringify(staging?s.stock.slice(2,5).map((n,i)=>Math.min(n,project(2).need[i+2])):[]);
  const team=JSON.stringify(preview?[]:shifts(s));
  useEffect(()=>{
    const value:ValleyView={stage,progress:build,site:preview?-1:site,clock,yaw:angle*.215,
      strike:preview?opening:strike,team:JSON.parse(team),cargo:JSON.parse(cargo)};
    view.current=value;
    renderer.current?.set(value);
  },[stage,build,site,clock,angle,preview,strike,team,cargo]);
  useEffect(()=>{
    const el=canvas.current!;
    let mounted=true;
    function fallback(){
      if(!mounted)return;
      renderer.current?.dispose();renderer.current=null;setActive(false);
    }
    el.addEventListener('webglcontextlost',fallback);
    if(el.getContext('webgl2',{preserveDrawingBuffer:true,powerPreference:'low-power'})){
      import('./valley').then(({createValley})=>{
        if(!mounted)return;
        renderer.current=createValley(el);
        renderer.current.set(view.current!);
        setActive(true);
      }).catch(fallback);
    }
    return ()=>{mounted=false;el.removeEventListener('webglcontextlost',fallback);renderer.current?.dispose()};
  },[]);
  const sky=preview?(night?'夜景预览':'日景预览'):name;
  const focus=preview?-1:site;
  const fallbackImage=focus<0?'valley-stage-'+stage:'site-'+focus;
  return <section className="valley-frame" aria-label="河谷场景">
    <div className="scene-tools">
      <div className="scene-clock" title={preview?'预览不改变游戏时间':'与设备本地时间同步'}>
        <Clock/>{!preview&&<time dateTime={timeLabel(minute)}>{timeLabel(minute)}</time>}<span>{sky}</span>
      </div>
      <div className="view-buttons">
        {active&&<>
          <button aria-label="视角向左" disabled={angle===-2} onClick={()=>turn(angle-1)}><RotateCcw/></button>
          <button aria-label="视角向右" disabled={angle===2} onClick={()=>turn(angle+1)}><RotateCw/></button>
        </>}
        {preview&&<button aria-label={night?'切到白天':'切到夜晚'} onClick={()=>dim(!night)}>{night?<Sun/>:<Moon/>}</button>}
        <button aria-pressed={preview} onClick={()=>{show(preview?null:steps.length-1);turn(0);dim(false)}}>{preview?<X/>:<Eye/>}{preview?'返回工地':'预览庄园'}</button>
      </div>
    </div>
    <div className="scene">
      <div className="panorama" style={active?undefined:{backgroundImage:'url(./art/'+fallbackImage+'.webp)',
        filter:'brightness('+(day*.54+.46)+') sepia('+(warmth*.45)+')'}}>
        <canvas ref={canvas} className={active?'valley':'valley pending'} role="img"
          aria-label={(preview?'预览':focus<0?'河谷实景':jobs[focus])+' · '+steps[stage]+(build>=0?' · 施工中':'')}/>
      </div>
    </div>
    {preview?<div className="tour-steps" aria-label="预览建造阶段">
      {steps.map((label,i)=><button key={label} aria-pressed={stage===i} onClick={()=>show(i)}>{label}</button>)}
    </div>:<>
      <nav className="site-tabs" aria-label="切换工区">
        <button aria-label="庄园总览" aria-pressed={site===-1} onClick={()=>{select(-1);turn(0)}}><Map/>总览</button>
        {(open?[0,2,1]:[0,3,1,2]).map(i=>{
          if(i===2&&!open){
            const label=s.phase===1&&s.build?'施工中':'待修复';
            return <button key={i} disabled aria-label={jobs[i]+label}><LockKeyhole/><span>{jobs[i]}<small>{label}</small></span></button>;
          }
          const Icon=sites[i],task=i===3?null:current(s,i),busy=s.jobs.filter(j=>j===i).length;
          return <button key={i} onClick={()=>{select(i);turn(0)}} aria-pressed={site===i} aria-label={'进入'+jobs[i]}>
            <Icon/><span>{i===3?'手作台':jobs[i]}{busy>0&&<small>{task?(task.item===4?'装配':tasks[task.item])+' · '+Math.ceil(task.left/1000)+' 秒':status(s,i)}</small>}</span>
          </button>;
        })}
      </nav>
      <div className="site-controls">
        {site<0?<span className="work-hint">{active&&staging&&s.stock.slice(2,5).some(Boolean)?'桥头堆着已备好的桥料，开工时才扣除。':'选择工区查看近景，也可以直接在下方劳作。'}</span>:<>
        {site!==3&&<button className="square" aria-label={'设置'+jobs[site]} onClick={()=>manage(site)}><Settings2/></button>}
        {controls}</>}
        <span className={'work-note'+(notice?' visible':'')} role="status" key={strike.seq}>{notice}</span>
      </div>
    </>}
  </section>;
}
