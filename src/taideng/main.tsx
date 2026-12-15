import {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, ClipboardList, Clock3, Hammer,
  House, Leaf, Map, Mountain, Settings2, Sprout, Trees, Users, Volume2, VolumeX, X, ArrowUp, Landmark, Hand, Warehouse} from 'lucide-react';
import {act,advance,canDeliver,canPay,capacity,tasks,crew,items,jobs,load,maxLevel,order,price,project,
  openingPlan,openingJob,saveKey,oldKey,priorKey,importManual,millOpen,worksite,start,visitInterval,purseTarget,orderStatus,type Action,type State,traits,bridgeJob,tradeQuote,budget,upgradeQuote,trialShift,
  applicants,filled,seats,methods,plan,eta,manualReason,handCost,cost,importValley,importPrevious,previousKey,resting,signed} from './engine';
import * as legacy from './legacy';
import {opening} from './sceneState';
import {Recruiting,Merits,fundsText} from './Recruiting';
import {ValleyScene} from './ValleyScene';
import {Item,Face} from './PixelArt';
import './game.css';

const trial=new URLSearchParams(location.search).get('trial')==='1';
const key=trial?saveKey+'.trial':saveKey;
const prior=trial?priorKey+'.trial':priorKey;
const art='./art/';
const siteIcons=[Trees,Mountain,House,Hammer];
const stamp=(sec:number)=>sec>=3600?Math.floor(sec/3600)+' 时 '+Math.floor(sec/60%60)+' 分':sec>=60?Math.floor(sec/60)+' 分 '+sec%60+' 秒':sec+' 秒';
const positive=(n:number)=>n>0?'+'+n:n;
const format=(n:number)=>n.toLocaleString('zh-CN');
const compact=(n:number)=>n>=10000?(Math.floor(n/1000)/10)+'万':format(n);
const costText=(s:State,id:number)=>handCost(s,id).map((n,i)=>n?items[i]+' ×'+n:'').filter(Boolean).join('、');
function Picture({phase}:{phase:number}) {
  return <div className="picture" role="img" aria-label={project(phase).name} style={{backgroundImage:'url('+art+'valley-stage-'+Math.min(phase+1,5)+'.webp)'}}/>;
}
function Bar({value}:{value:number}) {
  return <div className="bar"><i style={{transform:'scaleX('+Math.min(1,value)+')'}}/></div>;
}
type Modal='guide'|'book'|'away'|'done'|'stock'|'reset'|'hire'|'plan'|'budget'|'dispatch'|number|null;
type Report={time:number,delta:number[],orders:number,finished:boolean,notes:string[]};
let sound:AudioContext|undefined;
function ring(high=false) {
  try {
    sound??=new AudioContext();
    if(sound.state==='suspended') void sound.resume().catch(()=>{});
    for(const [i,f] of (high?[523,659,784]:[440,660]).entries()){
      const osc=sound.createOscillator(), vol=sound.createGain(), t=sound.currentTime+i*.07;
      osc.frequency.value=f;osc.connect(vol);vol.connect(sound.destination);
      vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.035,t+.012);
      vol.gain.exponentialRampToValueAtTime(.0001,t+.36);osc.start(t);osc.stop(t+.38);
    }
  } catch { /* Playback is optional. */ }
}

function Game(){
  const game=useRef(start(0)), writable=useRef(false), canStore=useRef(false), audio=useRef(false);
  const [worker,setWorker]=useState(0),[item,setItem]=useState(0),[batches,setBatches]=useState(5);
  const [strike,setStrike]=useState(opening),[site,setSite]=useState(-1);
  const [hireChoice,pickHire]=useState<number>();
  function recruit(id?:number){setNotice('');pickHire(id);setModal('hire')}
  const [tour,setTour]=useState<number|null>(null);
  const sequence=useRef(0);
  const [loaded,setLoaded]=useState(false),[view,setView]=useState(game.current);
  const [notice,setNotice]=useState(''),[warning,setWarning]=useState(''),[modal,setModal]=useState<Modal>(null);
  const [result,present]=useState<'away'|'done'|null>(null);
  // Finish an interview or dispatch before opening a construction letter.
  useEffect(()=>{
    if(!result||modal==='hire'||modal==='dispatch')return;
    setModal(result);present(null);
  },[result,modal]);
  const [tab,setTab]=useState(0),[report,setReport]=useState<Report|null>(null),[muted,setMuted]=useState(true);
  const toastTimer=useRef(0), dialog=useRef<HTMLDialogElement>(null), desk=useRef<HTMLElement>(null);
  const refresh=()=>setView(structuredClone(game.current));
  function save(){
    if(!writable.current||!canStore.current) return;
    try {localStorage.setItem(key,JSON.stringify(game.current));}
    catch {setWarning('浏览器无法保存新进度，请检查本机存储空间。');}
  }
  function reportChanges(before:State,s:State){
    const notes:string[]=[];
    s.staff.forEach((w,k)=>{
      const old=before.staff[k],name=crew[k].name;
      if(w.boosts>old.boosts)notes.push(name+'的「整批」加速了 '+(w.boosts-old.boosts)+' 批');
      if(w.bonus>old.bonus)notes.push(name+'额外产出了 '+(w.bonus-old.bonus)+' 份');
      w.returned.forEach((n,i)=>{if(n>old.returned[i])notes.push(name+'返还了 '+(n-old.returned[i])+' 份'+items[i]);});
    });
    return notes;
  }
  function tick(){
    if(!writable.current)return;
    const s=game.current,before=s.stock.slice(),phase=s.phase,orders=s.orders[0]+s.orders[1],now=Date.now();
    const away=Math.floor((now-s.at)/1000);
    const snapshot=away>=30?structuredClone(s):null;
    const running=away===1?s.staff.map(w=>w.task):[];
    if(!advance(s,now))return;
    const finished=phase<s.phase;
    if(away>=30&&(finished||before.some((n,i)=>n!==s.stock[i])||snapshot!.staff.some(w=>w.task||w.remaining))){
      setReport({time:away,delta:s.stock.map((v,i)=>v-before[i]),orders:s.orders[0]+s.orders[1]-orders,finished,notes:reportChanges(snapshot!,s)});
      present('away');
    } else if(finished){
      present('done'); if(audio.current) ring(true);
    } else if(running.length){
      const receipts=running.flatMap((t,k)=>{
        if(!t||t===s.staff[k].task)return [];
        const bonus=t.qty-(t.item<2?3:1);
        const extra=bonus>0?'（含加成 '+bonus+'）':'';
        return [crew[k].name+' · '+items[t.item]+' +'+t.qty+extra+(s.jobs[k]===resting?'，已收工':'')];
      });
      if(receipts.length)say(receipts.join('　'));
    }
    refresh();save();
  }
  useEffect(()=>{
    let disposed=false,release:(()=>void)|undefined;
    function connect(owner:boolean,temporary=false){
      if(disposed)return;
      writable.current=owner;
      canStore.current=owner&&!temporary;
      let s=start(Date.now());
      try {
        const raw=temporary?null:localStorage.getItem(key);
        try {
          const v3=raw===null&&!temporary?localStorage.getItem(prior):null;
          const migrate=raw===null&&v3===null&&!temporary&&!trial;
          const v2=migrate?localStorage.getItem(previousKey):null;
          const v1=migrate&&v2===null?localStorage.getItem(oldKey):null;
          if(v1!==null){
            const old=legacy.load(v1,Date.now()),before=old.stock.slice(),phase=old.phase,orders=old.orders[0]+old.orders[1];
            const time=legacy.advance(old,Date.now());
            s=importValley(old,legacy.product(old,2));
            if(time>=30){
              setReport({time,delta:old.stock.map((n,i)=>n-before[i]),orders:old.orders[0]+old.orders[1]-orders,
                finished:phase<old.phase,notes:['原河谷进度已沿用，旧存档仍保留。']});
              setModal('away');
            }
          }else s=v3!==null?importManual(v3,Date.now()):v2!==null?importPrevious(v2,Date.now()):load(raw,Date.now());
        }
        catch {canStore.current=false;setWarning('本机存档无法读取，原档已保留。本次临时试玩不保存。');}
      } catch {canStore.current=false;setWarning('本机存储不可用，本次临时试玩不保存。');}
      game.current=s;
      if(owner){tick();save();}
      else setWarning('工社已在另一页打开，当前只读。关闭另一页后刷新即可接管。');
      refresh();setLoaded(true);
    }
    function sync(e:StorageEvent){
      if(!writable.current&&e.key===key&&e.newValue){
        try {game.current=load(e.newValue,Date.now());refresh();}catch { /* keep last valid view */ }
      }
    }
    function onVisibility(){if(document.hidden) save();else tick();}
    function leave(){save();writable.current=false;release?.();}
    function resume(e:PageTransitionEvent){if(e.persisted)location.reload();}
    if(navigator.locks) void navigator.locks.request(trial?prior:oldKey,{ifAvailable:true},async lock=>{
      if(disposed)return;
      if(!lock){connect(false);return;}
      await new Promise<void>(resolve=>{release=resolve;connect(true);});
    }).catch(()=>{connect(false);setWarning('浏览器无法取得存档写入权，请刷新页面。');});
    else {connect(true,true);setWarning('浏览器不支持存档锁，当前为临时试玩。');}
    const id=setInterval(()=>{if(!document.hidden)tick();},250);
    window.addEventListener('storage',sync);window.addEventListener('pagehide',leave);window.addEventListener('pageshow',resume);
    document.addEventListener('visibilitychange',onVisibility);
    return ()=>{disposed=true;clearInterval(id);leave();window.removeEventListener('storage',sync);window.removeEventListener('pagehide',leave);
      window.removeEventListener('pageshow',resume);document.removeEventListener('visibilitychange',onVisibility);};
  },[]);
  useEffect(()=>{
    const d=dialog.current;
    if(!d)return;
    if(modal!==null){
      if(!d.open)d.showModal();
      d.scrollTop=0;
    }else d.close();
  },[modal,loaded]);
  function say(message:string){
    setNotice(message);clearTimeout(toastTimer.current);
    toastTimer.current=window.setTimeout(()=>setNotice(''),2200);
  }
  function send(a:Action){
    if(!writable.current)return;
    const phase=game.current.phase;tick();
    if(game.current.phase!==phase&&a.kind!=='hire')return;
    const before=a.kind==='manual'?game.current.stock[a.item]:0;
    const note=act(game.current,a);
    if(a.kind==='manual'||a.kind==='assign'||a.kind==='build')setTour(null);
    if(a.kind==='manual'){
      if(typeof modal==='number')setModal(null);
      const qty=game.current.stock[a.item]-before;
      setSite(worksite(game.current,a.item));
      if(qty>0){
        setStrike({seq:++sequence.current,item:a.item,at:performance.now(),qty});
      }
    }else if(a.kind==='assign'&&game.current.staff[a.worker].remaining){
      setSite(worksite(game.current,a.item));
    }else if(a.kind==='build'&&game.current.build)setSite(-1);
    refresh();save();
    if(a.kind==='hire')setNotice('');
    else say(note);
    if(audio.current&&(a.kind!=='manual'||game.current.stock[a.item]>before))ring(a.kind==='build'||a.kind==='deliver'||a.kind==='hire');
  }
  function selectTab(n:number){
    setModal(null);setTab(n);
    if(matchMedia('(max-width: 900px)').matches)requestAnimationFrame(()=>desk.current?.scrollIntoView({block:'start'}));
  }
  const s=view,p=project(s.phase),cap=capacity(s),ready=canPay(s,p.need),owner=writable.current;
  if(!loaded)return <main className="loading">正在翻开工社账本…</main>;
  const workshop=millOpen(s),craft=worksite(s,2);
  const craftItems=workshop?[2,3,4]:[2,3];
  const visibleSite=site>=2?craft:site;
  const {pending,left,target}=plan(s);
  const timeText=(n:number|null)=>n===null?'还需手作或派工':n===0?'已备齐':stamp(n);
  const goal=openingPlan(s);
  const visitCraft=()=>visitSite(craft);
  function visitSite(destination:number){
    setSite(destination);setTour(null);setModal(null);
    requestAnimationFrame(()=>document.querySelector('.valley-frame')?.scrollIntoView({block:'nearest'}));
  }
  const estimate=(!s.build&&s.phase===2)?eta(s):null;
  const space=seats(s)-filled(s);
  const hiring=!!applicants(s).length;
  const idle=s.jobs.indexOf(resting);
  const workers=(i:number)=>crew.flatMap((_,k)=>s.jobs[k]===i?[k]:[]);
  const fill=s.stock.reduce((n,x,i)=>n+Math.min(x,p.need[i]),0)/p.need.reduce((n,x)=>n+x,0);
  function openingCard(){
    if(!goal)return null;
    const {step,kit,bill,inAssembly,raw,parts,ordered}=goal;
    const assembler=s.staff.findIndex(w=>w.task?.item===4);
    const canHire=s.phase===1&&!filled(s)&&s.stock[5]>=14&&raw[0]&&raw[1];
    const destination=canHire?1:step;
    const action=destination===0||destination===1?'去'+jobs[destination]:workshop?'去工坊':'去手作台';
    const workersBusy=s.staff.flatMap((w,k)=>s.jobs[k]>=0&&w.recipe<2?
      [crew[k].name+'在'+tasks[w.recipe]]:[]);
    let title=kit?'桥头的第一份修缮包':'备齐渡口的板砖';
    if(s.phase===1)title=filled(s)?filled(s)>1?'分头备料':'两个人分头干':'渡船带来了帮手';
    let note='';
    if(inAssembly){
      const task=s.staff[assembler].task!;
      note=crew[assembler].name+'正在装配，材料已扣。还需 '+stamp(Math.ceil(task.left/1000))+'。';
    }else if(step===4)note=ordered(4)?'材料到齐，下一批就可以装配了。':
      idle>=0?'料齐了。请'+crew[idle].name+'装配 1 批，或亲手把它装好。':'料齐了，在水车工坊装配一份吧。';
    else if(step===0||step===1){
      const other=1-step;
      note=(workersBusy.length?workersBusy.join('、')+'。':'')+(s.phase||s.stock.some(Boolean)?'你再':'先')+tasks[step]+' '+Math.ceil(raw[step]/3)+' 次';
      if(raw[other]&&!ordered(other))note+='、'+tasks[other]+' '+Math.ceil(raw[other]/3)+' 次';
      note+='。';
      if(ordered(step))note='帮手在赶工。若想一起干，还差 '+raw[step]+' '+items[step]+'。';
      if(canHire)note='可以请人伐木，你去采石。签约后记得派工。';
    }else if(step===2||step===3){
      note='到'+jobs[craft]+(step===2?'锯板':'烧砖')+'，还差 '+parts[step-2]+' 块'+items[step]+'。';
    }else note='帮手正忙着备料，等这批入库再继续。';
    return <section className="next-step" aria-label="眼下的活">
      <div><strong>{title}</strong>{step>=0&&<button onClick={()=>visitSite(worksite(s,destination))}>{action}<ArrowRight/></button>}</div>
      {kit&&!inAssembly&&<div className="kit-parts">{[2,3].map(i=><span key={i} className={s.stock[i]>=bill[i]?'ok':''}>
        <Item id={i}/>{items[i]} <b>{Math.min(s.stock[i],bill[i])} / {bill[i]}</b>{pending[i]>0&&' · 在做 '+pending[i]}</span>)}</div>}
      <p>{note}</p>
      {inAssembly&&<Bar value={1-s.staff[assembler].task!.left/s.staff[assembler].task!.total}/>}
    </section>;
  }
  const tip=()=>{
    if(s.build){
      const part=s.build>p.time*.7?0:s.build>p.time*.32?1:2;
      return [
        ['先把木桩钉进河床。','铺好栈板，船就能靠岸了。','挂上码头灯，等船进港。'],
        ['清掉淤泥，砌稳轮座。','架起梁柱，铺好工坊屋顶。','安好轮叶，等开闸试水。'],
        ['架好两岸之间的桥梁。','一块块铺上桥板。','装好护栏，点亮桥头灯。'],
        ['清理断墙，铺好石基。','竖起木柱，架好屋梁。','盖上屋瓦，生火暖屋。'],
        ['砌好钟楼的底座。','把塔身一层层垒起来。','挂好铜钟，沿路点灯。'],
      ][s.phase]?.[part]??'工匠们正沿着驿路挂灯。';
    }
    if(ready)return '材料已经备齐，可以开工了。';
    if(s.phase===2&&s.stock[4]===1)return '第一份修缮包入库了！'+(left[5]?'工程款还差 '+left[5]+' 金币，可以去交委托。':'查看备料，给桥头送齐剩下的材料。');
    if(idle>=0)return crew[idle].name+'在等你派工。选好做什么、做几批，再开工。';
    if(!filled(s)&&s.stock[5]>=14)return '货船捎来了帮手，也可以继续自己干。';
    if(left[5])return '工程款还差 '+left[5]+' 金币，去交委托吧。';
    if(estimate)return '按已派的活儿，还需约 '+stamp(estimate)+' 备齐桥料。';
    return left[0]||left[1]?'还缺原料，可以亲手采集或安排帮手。':'去水车工坊加工，或给帮手派活。';
  };
  function goods(cost:readonly number[]){
    return cost.map((n,i)=>!n?null:<span className="good" key={i}><Item id={i}/>{items[i]} <b className={s.stock[i]>=n?'ok':''}>{n}</b></span>);
  }
  function dialogNote(){return <div role="status" className={'dialog-note'+(notice?' show':'')}>{notice}</div>;}
  function workButton(id:number,quick=false){
    const why=manualReason(s,id);
    return <button key={id} className="secondary handwork" disabled={!owner} data-blocked={!!why}
      aria-label={(quick?'就地':'')+tasks[id]} title={why||tasks[id]} onClick={()=>send({kind:'manual',item:id})}>
      <Item id={id}/><span>{tasks[id]}<small>{id<2?why||items[id]+' +'+Math.min(3,cap-s.stock[id]-pending[id]):why||costText(s,id)}</small></span>
      {strike.item===id&&notice===items[id]+' +'+strike.qty&&<i className="earned" key={strike.seq} aria-hidden="true">+{strike.qty}</i>}
    </button>;
  }
  function station(i:number,detail=false){
    const team=workers(i),Icon=siteIcons[i];
    return <article className={'worksite'+(detail?' detail':'')} key={i}>
      <div className="site-head">
        {team.length?<Face id={team[0]}/>:<span className="site-stamp"><Icon/></span>}
        <div><h3>{jobs[i]}{i!==3&&s.phase>0&&<small>Lv.{s.levels[i]}</small>}</h3>
          <p>{team.length?team.map(k=>crew[k].name).join('、'):i===3?'只能亲手锯板、烧砖':i===2?'每次加工一份':'亲手采集'}</p></div>
        {!detail&&i!==3&&<button className="square" aria-label={'管理'+jobs[i]} onClick={()=>setModal(i)}><Settings2/></button>}
      </div>
      <div className="work-actions">{i<2?workButton(i):craftItems.map(id=>workButton(id))}</div>
      {team.length>0&&<div className="running">{team.map(k=>{
        const w=s.staff[k],b=w.task;
        return <div key={k}><span>{crew[k].name} · {tasks[w.recipe]} · 余 {w.remaining+Number(!!b)} 批</span>
          <b>{b?stamp(Math.ceil(b.left/1000)):orderStatus(s,k)}</b>
          <Bar value={b?1-b.left/b.total:0}/></div>;
      })}</div>}
    </article>;
  }
  function dispatchTo(k:number){
    const state=game.current;
    const suggestion=openingJob(state,k)??bridgeJob(state,k),last=state.staff[k].recipe;
    setWorker(k);setItem(suggestion?.item??(!millOpen(state)&&last>=2?0:last));
    setBatches(suggestion?.count??5);setModal('dispatch');
  }
  function roster(){
    return <div className="roster">
      {hiring&&<button className="hire-link" onClick={()=>recruit()}><Users/>渡口招聘 · {space?`还可招 ${space} 人`:"名额已满"}<ChevronRight/></button>}
      {!filled(s)&&<p className="explain">{s.phase?'在渡口签下帮手，派了活才开工。你也能照常一起干活。':'工社里只有你一个人。先修好渡口，让找活的帮手能坐船过来。'}</p>}
      {crew.map((c,k)=>{
        if(!signed(s,k))return null;
        const w=s.staff[k],free=s.jobs[k]===resting;
        return <article key={k}><Face id={k}/><div className="bio"><h3>{c.name} <small>{c.skill}</small></h3>
          <p>{c.talent}</p></div>
          {free?<button className="primary" disabled={!owner} onClick={()=>dispatchTo(k)}>派工</button>:
            <button className="secondary" disabled={!owner||!w.remaining} onClick={()=>send({kind:'stop',worker:k})}>{w.remaining?'收工':'收尾中'}</button>}
          <div className="staff-log">
            <b>{free?'待派工':tasks[w.recipe]+' · 还剩 '+(w.remaining+Number(!!w.task))+' 批'}</b>
            {!workshop&&s.jobs[k]===2&&<p>{w.task?'已扣料的这一批会做完。':''}{w.remaining>0?'余下批次等水车工坊修好再继续。':''}</p>}
            <Merits id={k} s={s} compact/>
            <p>累计完成 {w.harvests+w.processed} 批{w.boosts>0?' · 整批加速 '+w.boosts+' 批':''}
              {w.bonus>0?' · 额外产出 '+w.bonus+' 份':''}{w.returned.map((n,i)=>n?' · 返还'+items[i]+' '+n:'')}</p>
          </div>
        </article>;
      })}
    </div>;
  }
  function dispatch(){
    const c=crew[worker],inputs=cost(s,item);
    const suggestion=openingJob(s,worker)??bridgeJob(s,worker),forecast=trialShift(s,worker,item,batches);
    const batch=forecast.first;
    const available=crew.flatMap((_,k)=>s.jobs[k]===resting?[k]:[]);
    const {refund,returned}=forecast;
    const extra=forecast.qty-batches*(item<2?3:1);
    const missing=inputs.findIndex((n,i)=>n>s.stock[i]);
    const helper=available.find(k=>k!==worker&&crew[k].job===missing);
    const shortage=missing>=0;
    return <>
      <div className="candidate"><Face id={worker}/><div><h3>{c.name} <small>{c.skill}</small></h3><p>{c.talent}</p></div></div>
      <Merits id={worker} s={s} compact/>
      {suggestion&&<button className="shift-link" onClick={()=>{setItem(suggestion.item);setBatches(suggestion.count)}}>
        {goal?.kit?'第一份修缮包':s.phase===2?'桥料缺口':'修工坊'} · 建议{tasks[suggestion.item]} {suggestion.count} 批<ArrowRight/>
      </button>}
      <h3 className="sub">做什么</h3>
      {!workshop&&<p className="explain">工坊尚未修好，暂时只能派人伐木和采石。</p>}
      <div className="modes">{tasks.map((name,i)=>(workshop||i<2)&&<button key={i} className="secondary"
        aria-pressed={i===item} onClick={()=>setItem(i)}><Item id={i}/>{name}</button>)}</div>
      <h3 className="sub">做几批</h3>
      <div className="modes">{Array.from(new Set([1,2,3,5,10,20,batches,suggestion?.count??1])).sort((a,b)=>a-b).map(n=><button key={n} className="secondary"
        aria-pressed={batches===n} onClick={()=>setBatches(n)}>{n} 批</button>)}</div>
      {available.length>1&&<>
        <h3 className="sub">谁来做 · {tasks[item]} {batches} 批</h3>
        <div className="team-choice">{available.map(k=>{
          const q=trialShift(s,k,item,batches);
          return <button key={k} aria-label={'选'+crew[k].name} aria-pressed={worker===k} onClick={()=>setWorker(k)}>
            <Face id={k}/><span><b>{crew[k].name}</b>
            {q.qty} 份 · {stamp(q.seconds)}
            {q.returned>0&&<small>返{items[q.refund]} ×{q.returned}</small>}</span>
          </button>;
        })}</div>
      </>}
      <p className="saving">预计 {items[item]} ×{forecast.qty} · 净工时 {stamp(forecast.seconds)}
        {extra>0&&<><br/>比基础产量多 {extra} 份</>}
        {forecast.qty+s.stock[item]+pending[item]>cap&&<><br/>仓位不足，满仓时会暂停或少收。</>}
        {inputs.length>0&&<><br/>共需 {inputs.map((n,i)=>n?items[i]+' ×'+(n*batches):'').filter(Boolean).join('、')}，按批扣料</>}
        {returned>0&&<><br/>预计返还 {items[refund]} ×{returned}</>}
        {(batch.talent||batch.active.length>0)&&<><br/>首批生效 · {[...(batch.talent?[c.skill]:[]),...batch.active.map(a=>traits[a][0])].join('、')}</>}
      </p>
      {shortage?<p className="explain bad">首批还差 {inputs[missing]-s.stock[missing]} {items[missing]}，派工后会等料。{helper!==undefined&&'可以让'+crew[helper].name+tasks[missing]+'。'}</p>:
        inputs.some((n,i)=>n*batches>s.stock[i])&&<p className="explain bad">现有库存只够先做一部分，缺料时会暂停。</p>}
      <p className="explain">做完就收工。离开期间只继续你派的活，最长结算 24 小时。</p>
      <button className="primary wide" disabled={!owner||s.jobs[worker]!==resting} onClick={()=>{
        send({kind:'assign',worker,item,count:batches});setModal(null);setTab(0);
      }}>确认派工 · {tasks[item]} {batches} 批</button>
    </>;
  }
  function hire(){
    return <Recruiting s={s} owner={owner} initial={hireChoice}
      sign={k=>{
        if(!writable.current||signed(game.current,k))return false;
        send({kind:'hire',worker:k});
        return game.current.jobs[k]===resting;
      }}
      reroll={k=>send({kind:'refresh',worker:k,roll:s.staff[k].roll})}
      sendTo={dispatchTo} orders={()=>selectTab(1)} close={()=>setModal(null)}/>;
  }
  const compare=s.phase===2&&!s.build&&s.stock[4]>0;
  const compareLink=compare&&<button className="compare-link" onClick={()=>setModal('budget')}>
    <Landmark/>{hiring&&space>0?'留桥款、招人还是升级？':'查看桥款安排'}<ChevronRight/></button>;
  function upgradeText(i:number){
    const {item,before,after}=upgradeQuote(s,i);
    const round=(n:number)=>Math.round(n*10)/10;
    return tasks[item]+'基础用时 '+round(before)+' → '+round(after)+' 秒/批';
  }
  function bridgeChoices(){
    const funds=budget(s);
    const available=applicants(s),k=available.includes(2)?2:available[0];
    const both=order(s,0).gold+order(s,1).gold;
    const sites=[0,1,2].filter(i=>s.levels[i]<maxLevel(s));
    const saving=(i:number)=>{
      const {item,before,after}=upgradeQuote(s,i);
      return (before-after)*Math.ceil(left[item]/(item<2?3:1));
    };
    const site=sites.sort((a,b)=>saving(b)-saving(a))[0];
    return <section className="decisions" aria-label="桥款安排">
      <div><h3>这笔钱怎么用</h3><b><Item id={5}/>{s.stock[5]} 金币</b></div>
      <button onClick={()=>selectTab(1)}><Landmark/><span><b>留足 {funds.target} 金币修桥</b>
        {funds.short?'还差 '+funds.short+' 金币':'已备齐，还可花 '+funds.free+' 金币'}
        <small>两单都交可得 {both} 金币，{fundsText(s,both)}</small></span><ChevronRight/></button>
      {space>0&&k!==undefined&&<button onClick={()=>recruit(k)}><Face id={k}/><span>
        <b>招{crew[k].name} · {crew[k].cost} 金币</b>
        {crew[k].talent}。{fundsText(s,-crew[k].cost)}</span><ChevronRight/></button>}
      {site!==undefined&&<button onClick={()=>setModal(site)}><ArrowUp/><span>
        <b>升级{jobs[site]} · {price(s,site)} 金币</b>
        {upgradeText(site)}。{fundsText(s,-price(s,site))}</span><ChevronRight/></button>}
      <p>点开查看详情，确认后才花钱。</p>
    </section>;
  }
  function materials(){
    return <>
      {compare&&modal==='budget'&&bridgeChoices()}
      <h3>{p.name}</h3>
      {!workshop?<p className="explain">在露天手作台用 3 木材锯一块木板，用 3 石料烧一块红砖。工坊竣工后才可派人加工。</p>:<p className="explain">每个修缮包还要 2 木板和 1 红砖。下表已把剩余的包拆开计算，已开工的批次只算一次。</p>}
      <div className="ledger">
        <div><b>物资</b><span>合计需</span><span>库存</span><span>在做</span><b>待做</b></div>
        {craftItems.map(i=><div key={i}><b><Item id={i}/>{items[i]}</b><span>{target[i]}</span>
          <span>{s.stock[i]}</span><span>{pending[i]}</span><strong className={left[i]?'bad':'ok'}>{left[i]||'齐'}</strong></div>)}
      </div>
      <p className="explain">{left[0]||left[1]?(workshop?'按当前锯法，还需采集 ':'还需采集 ')+[0,1].filter(i=>left[i]).map(i=>items[i]+' ×'+left[i]).join('、')+'。':'原料已足够或正在采集。'}
        {left[5]?'工程款还差 '+left[5]+' 金币。':'工程款已备齐。'}</p>
      {s.phase===2&&<p className="saving">按已派批次 · {timeText(estimate)}</p>}
      {compare&&modal==='plan'&&bridgeChoices()}
      <div className="auto">
        {left[5]>0&&<button className="secondary" onClick={()=>selectTab(1)}>去交委托</button>}
        <button className="primary" onClick={visitCraft}>去{jobs[craft]} <ArrowRight/></button>
      </div>
      {hiring&&space>0&&<button className="hire-link" onClick={()=>recruit()}>渡口招聘 <ChevronRight/></button>}
    </>;
  }
  function siteDetails(i:number){
    if(i===3)return <p className="explain">工坊还没修好。先在河岸手作，每块板用 3 木材，每块砖用 3 石料。这里不能派工。</p>;
    const isMax=s.levels[i]>=maxLevel(s);
    return <>
      {station(i,true)}
      {i===2&&workshop&&<>
        <h3 className="sub">员工锯法</h3>
        <p className="explain">改工法从员工下一批起生效，亲手加工每块固定用 4 木材。顾仓连续做同一种木板，第 6 批起提速 15%。换锯法后重新累计。</p>
        <div className="methods">{methods.map((m,j)=><button key={m.name} className="secondary" aria-pressed={s.method===j} disabled={!owner}
          onClick={()=>send({kind:'method',index:j})}>{m.name}<span>{m.wood} 木 · {m.time} 秒</span></button>)}</div>
      </>}
      {i===2?<p className="explain">一次做一份，备好材料再动手。</p>:
        <p className="explain">亲手{tasks[i]}每次收获 3 份{items[i]}，最多存放 {cap} 份。</p>}
      {s.phase>0&&<>
        <div className="upgrade"><div><h3>升级设施</h3><p>{isMax?s.levels[i]===5?'已满级':'重建庄园后可继续升级':'每级增加 50% 员工基础效率'}</p></div>
          {!isMax&&<button className="primary" disabled={!owner||s.stock[5]<price(s,i)} onClick={()=>send({kind:'level',index:i})}><ArrowUp/>升级 <Item id={5}/>{price(s,i)}</button>}
        </div>
        {!isMax&&<p className="explain">{upgradeText(i)}。{fundsText(s,-price(s,i))}。</p>}
        {filled(s)>0&&<button className="secondary wide" onClick={()=>selectTab(2)}>查看伙伴与派工 <Users/></button>}
        {hiring&&space>0&&<button className="hire-link" onClick={()=>recruit()}>渡口招聘 <ChevronRight/></button>}
      </>}
    </>;
  }
  function orders(){
    return <div className="orders">
      {[0,1].map(i=>{
        const o=order(s,i),able=canDeliver(s,i,false);
        const {missing,loss}=tradeQuote(s,i);
        const list=(ns:number[],from:number,to:number)=>ns.map((n,k)=>n&&k>=from&&k<to?items[k]+' ×'+n:'').filter(Boolean).join('、');
        const parts=list(loss,2,5),raw=list(loss,0,2);
        return <article key={i+'-'+s.orders[i]}>
          <div><h3>{o.name}</h3><p>{o.from}</p></div>
          <div className="needs">{goods(o.need)}</div>
          <button className="secondary" disabled={!owner||!able} onClick={()=>send({kind:'deliver',index:i,serial:s.orders[i]})}>交付 <Item id={5}/>+{o.gold}</button>
          <div className="order-impact">
            <span>交付后{fundsText(s,o.gold)}</span>
            {!able?<span className="bad">还缺 {list(missing,0,5)}</span>:
              parts||raw?<span className="bad">{parts&&'需补做 '+parts}{parts&&raw?'，':''}{raw&&'合计多采 '+raw}</span>:
              !s.build&&<span>不影响工程备料</span>}
          </div>
        </article>;
      })}
      {compareLink}
      <div className="auto"><p>{s.phase<4?'重建庄园后，可请商队交付余货。':!s.auto?'商队已暂停。':s.stock[5]>=purseTarget(s)?'工程款和 500 金币备用金已备齐，商队暂歇。':
        '商队每 90 秒来一次，留足工程成品。下次到访还需 '+stamp(visitInterval-s.seconds%visitInterval)+'。'}已交付 {s.orders[0]+s.orders[1]} 单</p>
        {s.phase>=4&&<button className="secondary" aria-pressed={s.auto} disabled={!owner} onClick={()=>send({kind:'auto'})}>{s.auto?'自动交付中':'开启自动交付'}</button>}</div>
    </div>;
  }
  function bridgeResult(){
    const hired=s.staff.flatMap((_,k)=>signed(s,k)&&crew[k].unlock===1?[k]:[]);
    return <div className="crossing">
      {hired.map(k=>{
        const w=s.staff[k];
        return <div key={k}><Face id={k}/><p><strong>{crew[k].name} · {[w.processed?'加工 '+w.processed+' 批':'',w.harvests?'采集 '+w.harvests+' 批':''].filter(Boolean).join('，')||'刚刚加入'}</strong>
          {w.boosts>0&&<span>整批加速 {w.boosts} 批</span>}
          {w.bonus>0&&<span>额外产出 {w.bonus} 份</span>}
          {w.returned.map((n,i)=>n>0&&<span key={i}>返还{items[i]} ×{n}</span>)}</p></div>;
      })}
      <p>工社已扩至 {seats(s)} 人。下一站是山坡庄园。</p>
    </div>;
  }
  function content(){
    if(modal==='dispatch')return dispatch();
    if(modal==='hire')return hire();
    if(modal==='plan'||modal==='budget')return materials();
    if(typeof modal==='number')return siteDetails(modal>=2?craft:modal);
    if(modal==='stock')return <>
      <p className="explain">各类材料独立存放，上限 {cap} 份。金币没有上限。</p>
      {items.map((name,i)=><div key={i} className="stored"><Item id={i}/><strong>{name}</strong><span>{i<2?jobs[i]:i===5?'交付委托':i===4&&!workshop?'修好工坊后开放':costText(s,i)}</span><b>{format(s.stock[i])}</b></div>)}
      <button className="primary wide" onClick={()=>selectTab(1)}>去交付委托 <ArrowRight/></button></>;
    if(modal==='book')return <>
      {[0,1,2,3,4].map(k=><article className="log" key={k}><Picture phase={k}/><div><h3>{project(k).name} <small>{k<s.phase?'已完成':k===s.phase?'当前':'未开始'}</small></h3>
        <p>{k<s.phase?project(k).done:project(k).unlock}</p></div></article>)}
      {s.phase>=5&&<p className="explain">长夜灯会已点亮 {s.phase-5} 盏驿灯。每盏灯让委托酬金增加 5%。</p>}</>;
    if(modal==='guide')return <div className="guide">
      <h3>山洪过后</h3><p>一个人从头收拾河谷。伐木、采石每次得 3 份。在露天手作台用 3 木材锯一块板、3 石料烧一块砖。先修渡口，再单独修复水车工坊。水车转起来后，可以进工坊、派人加工和装配修缮包，开始为河谷桥备料。</p>
      <h3>逛逛河谷</h3><p>画面下方可以切换总览和三个工区。在工区下方劳作，或从工位直接开工。河谷跟着本地时间亮灯、天黑。预览庄园时可单独看日景和夜景，预览不会改动进度。</p>
      <h3>头一笔工钱</h3><p>修好渡口得 20 金币。交委托也能挣钱，留意交出去的货是不是正在备的工程料。修桥用的木板更厚，手作每块要 4 木材。</p>
      <h3>第一份修缮包</h3><p>工坊转起来后，备好两块木板和一块红砖，派帮手装配 1 批，也能亲手装。成品留在仓里，直接算进桥料。点「查看备料」能看到全桥的用量，也能比较留桥款、招人和升级。</p>
      <h3>请个帮手</h3><p>在渡口招募所选工种和批数，对比每位候选人的产量、用时和返料。签下帮手后可立即派工，也可以稍后到「伙伴」安排。每次只做你指定的几批，缺料就等，做完就歇。点「收工」会做完手上这批，取消余下的活。</p>
      <h3>离开工社</h3><p>没派工时，工社静悄悄的。已派的活和已开工的工程可继续，开启商队后还能交付余货，最多计算 24 小时。进度保存在当前浏览器。</p>
      {!trial&&<a className="secondary wide" href="?trial=1">试玩新开局 · 独立存档 <ArrowRight/></a>}
      <div className="auto"><p>累计经营 {stamp(s.seconds)}</p>{owner&&canStore.current&&<button className="link bad" onClick={()=>setModal('reset')}>重新开始</button>}</div>
    </div>;
    if(modal==='reset')return <><p className="explain">将清除当前浏览器中的{trial?"独立试玩":"河谷"}进度，包括 {s.phase} 项已完成工程和全部库存。此操作无法撤销。</p>
      <div className="auto"><button className="secondary" onClick={()=>setModal(null)}>保留进度</button><button className="primary danger" onClick={()=>{
        const fresh=start(Date.now());
        if(!owner||!canStore.current)return;
        try{localStorage.setItem(key,JSON.stringify(fresh));}
        catch{say('存储失败，进度未重置');return;}
        game.current=fresh;setSite(-1);setStrike(opening);setTour(null);refresh();setTab(0);setWarning('');setModal(null);
      }}>确认清除并重开</button></div></>;
    if(modal==='done'||(modal==='away'&&report)){
      const away=modal==='away'?report:null,done=!away||away.finished;
      return <div className="results">
        {done&&<><Picture phase={s.phase-1}/><h3>{project(s.phase-1).name} · 已完成</h3><p>{project(s.phase-1).done}</p></>}
        {done&&!away&&s.phase===3&&bridgeResult()}
        {away&&<><p>离开了 {stamp(away.time)}{away.time>86400?'，按 24 小时结算':''}。{away.orders>0?'商队交付了 '+away.orders+' 单。':''}</p>
          <div className="deltas">{away.delta.some(Boolean)?away.delta.map((n,i)=>n!==0&&<span key={i}><Item id={i}/>{items[i]} {positive(n)}</span>):<p>库存没有变化。看看是否缺料或已满仓。</p>}</div></>}
        {away&&away.notes.map(note=><p className="saving" key={note}>{note}</p>)}
        {done&&s.phase===1&&hiring&&space>0&&<button className="primary wide" onClick={()=>recruit()}>去渡口招聘 <Users/></button>}
        {done&&s.phase===2&&<button className="primary wide" onClick={visitCraft}>前往水车工坊 <ArrowRight/></button>}
        <button className={(done&&s.phase<=2?'secondary':'primary')+' wide'} onClick={()=>setModal(null)}>回到工社 <ArrowRight/></button>
      </div>;
    }
  }
  const title=typeof modal==='number'?jobs[modal>=2?craft:modal]:modal?{dispatch:'安排工位',plan:'工程备料',budget:'桥款安排',hire:'渡口招募所',book:'河谷图鉴',stock:'工社仓库',guide:'经营手册',reset:'重新开始？',away:'欢迎回来',done:'河谷来信'}[modal]:'';
  const count=filled(s),orderCount=[0,1].filter(i=>canDeliver(s,i,false)).length;
  return <>
    <a className="skip" href="#desk">跳到工位</a>
    <header className="top"><div className="shell mast">
      <a className="back" href="../../" title="返回原型馆" aria-label="返回原型馆"><ArrowLeft/></a>
      <h1><Sprout/>苔灯工社</h1>
      <div className="utilities">
        <button aria-label="河谷图鉴" onClick={()=>setModal('book')}><Map/><span>河谷图鉴</span></button>
        <button aria-label="经营手册" onClick={()=>setModal('guide')}><BookOpen/><span>经营手册</span></button>
        <button aria-label={muted?'开启音效':'关闭音效'} onClick={()=>{audio.current=muted;setMuted(!muted);if(muted)ring();}}>{muted?<VolumeX/>:<Volume2/>}</button>
      </div>
    </div></header>
    <main className="shell">
      {trial&&<div className="trial">开局试玩 · 进度独立保存<a href="./">返回原工社<ArrowRight/></a></div>}
      {warning&&<p className="warning" role="alert">{warning}</p>}
      <button className="stock" aria-label="查看工社仓库" onClick={()=>setModal('stock')}>
        {items.map((name,i)=><span className={'resource'+(i===5?' coin':'')} key={i}><Item id={i}/><span>{name}</span><b key={s.stock[i]} className="stock-count">{compact(s.stock[i])}</b></span>)}
        <span className="warehouse"><Warehouse/><ChevronRight/></span>
      </button>
      <div className="layout">
        <ValleyScene tour={tour} show={setTour} s={s} strike={strike} site={visibleSite} select={setSite} manage={setModal}
          controls={<div className="work-actions">{visibleSite>=0&&(visibleSite<2?workButton(visibleSite,true):
            craftItems.map(id=>workButton(id,true)))}</div>}
          notice={modal===null?notice:''}/>
        <aside className="project">
          <div className="chapter"><span><Landmark/>河谷重建</span><button aria-label="查看工程进度" onClick={()=>setModal('book')}>{s.phase<5?'0'+(s.phase+1)+' / 05':'长夜灯会'} <ChevronRight/></button></div>
          <Picture phase={s.phase}/>
          <div className="paper">
            <div className="project-name"><h2>{p.name}</h2><span><Clock3/>{stamp(s.build||p.time)}</span></div>
            <p className="story">{p.story}</p>
            <div className="materials">{p.need.map((n,i)=>n?<div key={i}><Item id={i}/><span>{items[i]}</span>
              <b>{s.build?n:Math.min(s.stock[i],n)} <em>/ {n}</em></b>
              {s.build||s.stock[i]>=n?<Check className="ok"/>:<span className="empty"/>}</div>:null)}
            </div>
            <p className="reward"><Leaf/>{p.unlock}</p>
            <div className="build">
              {goal?openingCard():<p>{tip()}</p>}
              {compareLink}
              {s.phase>0&&!s.build&&<div className="actions">
                <button className="secondary" onClick={()=>setModal('plan')}>查看备料<ChevronRight/></button>
                {s.phase===2&&s.stock[4]===1&&left[5]>0&&tab!==1?<button className="primary" onClick={()=>selectTab(1)}>去交委托<ArrowRight/></button>:
                  idle>=0?<button className="primary" onClick={()=>dispatchTo(idle)}>给{crew[idle].name}派工</button>:
                  !filled(s)&&space>0&&s.stock[5]>=14?
                  <button className="primary" onClick={()=>recruit()}>渡口招聘<Users/></button>:
                  goal&&filled(s)?<button className="secondary" onClick={()=>selectTab(2)}>查看伙伴<Users/></button>:
                  left[5]>0||goal?<button className="secondary" onClick={()=>selectTab(1)}>去交委托<ArrowRight/></button>:
                  <button className="secondary" onClick={visitCraft}>{workshop?'去工坊':'去手作台'}<ArrowRight/></button>}
              </div>}
              <button className="primary wide" disabled={!owner||!!s.build||!ready} onClick={()=>send({kind:'build'})}>
                <i style={{transform:'scaleX('+(s.build?1-s.build/p.time:fill)+')'}}/>
                <span><Hammer/>{s.build?'施工中 · '+stamp(s.build):ready?'开始施工':'已备料 · '+Math.floor(fill*100)+'%'}</span>
              </button>
            </div>
          </div>
        </aside>
        <section id="desk" className="desk" ref={desk}>
          <div className="tabs"><div className="choices">
            {[House,ClipboardList,Users].map((Icon,i)=><button key={i} aria-pressed={tab===i} onClick={()=>setTab(i)}>
              <Icon/>{['工位','委托','伙伴'][i]}{i===1&&orderCount>0&&<i>{orderCount}</i>}{i===2&&<small>{count}</small>}
            </button>)}</div>
            {s.phase>0&&hiring&&space>0?<button className="energy" onClick={()=>recruit()}>渡口招聘<ChevronRight/></button>:
              <button className="energy" onClick={()=>setModal('guide')}><Hand/>亲手劳作</button>}
          </div>
          {tab===0?[0,1,craft].map(i=>station(i)):tab===1?orders():roster()}
        </section>
      </div>
      <footer><a href="../../"><ArrowLeft/>原型馆</a><span>{warning?'请查看存档提示':'本机保存 · 仅已派的活会继续'}</span></footer>
    </main>

    <dialog className={modal==='hire'?'hiring':undefined} aria-labelledby="dialog-title" ref={dialog} onCancel={()=>setModal(null)} onClick={e=>{
      if(e.target===e.currentTarget){
        const box=e.currentTarget.getBoundingClientRect();
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)setModal(null);
      }
    }}>
      <header><h2 id="dialog-title">{title}</h2><button className="square" aria-label="关闭" onClick={()=>setModal(null)}><X/></button></header>
      <div className="inside">{content()}</div>{modal!==null&&(modal!=='hire'||notice.includes('候选词条'))&&dialogNote()}
    </dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<Game/>);
