import {useEffect,useRef,useState,type ReactNode} from 'react';
import {Sun,Moon,Eye,RotateCcw,RotateCw,X} from 'lucide-react';
import type {createValley,ValleyView} from './valley';

const steps=['荒地','渡口','河谷桥','庄园','钟楼'];
type Props={phase:number,progress:number,focus:number,jobs:number[],children:ReactNode};
export function ValleyScene({phase,progress,focus,jobs,children}:Props){
  const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<ReturnType<typeof createValley>|null>(null);
  const [tour,show]=useState<number|null>(null),[night,dim]=useState(false),[angle,turn]=useState(0);
  const [active,setActive]=useState(false);
  const stage=tour??Math.min(4,phase);
  const view=useRef<ValleyView>({stage,progress,focus,night,yaw:0,jobs});
  const build=tour===null?progress:-1;
  const assignments=tour===null?jobs.join(','):'';
  useEffect(()=>{
    const value={stage,progress:build,focus:tour===null?focus:-1,night,yaw:angle*.215,jobs:assignments?assignments.split(',').map(Number):[]};
    view.current=value;
    renderer.current?.set(value);
  },[stage,build,focus,night,angle,tour,assignments]);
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
        renderer.current.set(view.current);
        setActive(true);
      }).catch(fallback);
    }
    return ()=>{mounted=false;el.removeEventListener('webglcontextlost',fallback);renderer.current?.dispose()};
  },[]);
  const preview=tour!==null;
  return <div className="scene">
    <div className="panorama" style={active?undefined:{backgroundImage:'url(./art/estate-'+stage+'.webp)'}}>
      <canvas ref={canvas} className={active?'valley':'valley pending'} role="img"
        aria-label={(preview?'预览':'河谷实景')+' · '+steps[stage]+(build>=0?' · 施工中':'')}/>
    </div>
    <div className="tour-tools">
      <button aria-pressed={preview} onClick={()=>{show(preview?null:4);turn(0)}}>{preview?<X/>:<Eye/>}{preview?'返回工地':'预览庄园'}</button>
      {active&&<div>
        <button aria-label="视角向左" disabled={angle===-2} onClick={()=>turn(angle-1)}><RotateCcw/></button>
        <button aria-label="视角向右" disabled={angle===2} onClick={()=>turn(angle+1)}><RotateCw/></button>
        <button aria-label={night?'切到白天':'切到夜晚'} onClick={()=>dim(!night)}>{night?<Sun/>:<Moon/>}</button>
      </div>}
    </div>
    {preview?<div className="tour-steps" aria-label="预览建造阶段">
      {steps.map((name,i)=><button key={name} aria-pressed={stage===i} onClick={()=>show(i)}>{name}</button>)}
    </div>:children}
  </div>;
}
