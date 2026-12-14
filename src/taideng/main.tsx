import {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, ClipboardList, Clock3, Hammer,
  House, Leaf, Map, Mountain, Settings2, Sprout, Trees, Users, Volume2, VolumeX, X, Zap, LockKeyhole, ArrowUp, Landmark, Hand, Warehouse} from 'lucide-react';
import {act,advance,canDeliver,canPay,capacity,crafts,crew,items,jobs,load,maxLevel,order,price,product,project,
  saveKey,oldKey,start,status,visitInterval,purseTarget,remaining,type Action,type State,profile,traits,preferred,
  applicants,filled,seats,methods,benches,plan,eta,canHelp,cost,current,preview,importValley} from './engine';
import * as legacy from './legacy';
import './game.css';

const trial=new URLSearchParams(location.search).get('trial')==='1';
const key=trial?saveKey+'.trial':saveKey;
const art='./art/';
const siteIcons=[Trees,Mountain,House];
const stamp=(sec:number)=>sec>=3600?Math.floor(sec/3600)+' 时 '+Math.floor(sec/60%60)+' 分':sec>=60?Math.floor(sec/60)+' 分 '+sec%60+' 秒':sec+' 秒';
const positive=(n:number)=>n>0?'+'+n:n;
const format=(n:number)=>n.toLocaleString('zh-CN');
const compact=(n:number)=>n>=10000?(Math.floor(n/1000)/10)+'万':format(n);
const costText=(s:State,id:number)=>cost(s,id).map((n,i)=>n?items[i]+' ×'+n:'').filter(Boolean).join('、');
function Item({id}:{id:number}) {
  return <i aria-hidden="true" className="item" style={{backgroundPosition:(id%3)*50+'% '+(id>=3?100:0)+'%'}}/>;
}
function Face({id}:{id:number}) {
  return <span className="face"><img alt="" src={art+crew[id].art+'.webp'} width={340} height={510}/></span>;
}
function Picture({phase}:{phase:number}) {
  return <div className="picture" role="img" aria-label={project(phase).name} style={{backgroundPosition:(Math.min(phase,3)%2)*100+'% '+(phase>=2?100:0)+'%'}}/>;
}
function Bar({value}:{value:number}) {
  return <div className="bar"><i style={{transform:'scaleX('+Math.min(1,value)+')'}}/></div>;
}
type Modal='guide'|'book'|'away'|'done'|'stock'|'reset'|'hire'|'plan'|number|null;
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
  const [loaded,setLoaded]=useState(false),[view,setView]=useState(game.current);
  const [notice,setNotice]=useState(''),[warning,setWarning]=useState(''),[modal,setModal]=useState<Modal>(null);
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
    if(!advance(s,now))return;
    const finished=phase<s.phase;
    if(away>=30){
      setReport({time:away,delta:s.stock.map((v,i)=>v-before[i]),orders:s.orders[0]+s.orders[1]-orders,finished,notes:reportChanges(snapshot!,s)});
      setModal('away');
    } else if(finished){
      setModal('done'); if(audio.current) ring(true);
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
          const v1=raw===null&&!temporary&&!trial?localStorage.getItem(oldKey):null;
          if(v1!==null){
            const old=legacy.load(v1,Date.now()),before=old.stock.slice(),phase=old.phase,orders=old.orders[0]+old.orders[1];
            const time=legacy.advance(old,Date.now());
            s=importValley(old,legacy.product(old,2));
            if(time>=30){
              setReport({time,delta:old.stock.map((n,i)=>n-before[i]),orders:old.orders[0]+old.orders[1]-orders,
                finished:phase<old.phase,notes:['原河谷进度已沿用，旧存档仍保留。']});
              setModal('away');
            }
          }else s=load(raw,Date.now());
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
    if(navigator.locks) void navigator.locks.request(trial?key:oldKey,{ifAvailable:true},async lock=>{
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
    if(game.current.phase!==phase)return;
    const note=act(game.current,a);refresh();save();say(note);
    if(audio.current)ring(a.kind==='build'||a.kind==='deliver');
  }
  function selectTab(n:number){
    setModal(null);setTab(n);
    if(matchMedia('(max-width: 900px)').matches)requestAnimationFrame(()=>desk.current?.scrollIntoView({block:'start'}));
  }
  const s=view,p=project(s.phase),cap=capacity(s),ready=canPay(s,p.need),owner=writable.current;
  if(!loaded)return <main className="loading">正在翻开工社账本…</main>;
  const {pending,left,target}=plan(s);
  const timeText=(n:number|null)=>n===null?'超过 15 分或停工':n===0?'已备齐':stamp(n);
  const shortEta=(n:number|null)=>n===null?'待查':n===0?'已齐':Math.floor(n/60)+'分'+n%60+'秒';
  const estimate=(!s.build&&s.phase===1)?eta(s):null;
  const space=seats(s)-filled(s);
  const hiring=s.phase>0&&!!applicants(s).length;
  const workers=(i:number)=>crew.flatMap((_,k)=>s.jobs[k]===i?[k]:[]);
  const fill=s.stock.reduce((n,x,i)=>n+Math.min(x,p.need[i]),0)/p.need.reduce((n,x)=>n+x,0);
  const tip=()=>{
    if(s.build)return '施工中，伙伴会继续备料。';
    if(ready)return '材料已经备齐，可以开工了。';
    if(!s.jobs.includes(2)&&!canPay(s,p.need.slice(0,5)))return '给水车工坊安排一位伙伴。';
    for(let i=0;i<2;i++)if(!s.jobs.includes(i)&&left[i]>0)return '给'+jobs[i]+'安排一位伙伴。';
    if(s.phase===1&&filled(s)===3&&s.stock[5]>=32)return '渡船靠岸了，招一位匠人和木叶分工。';
    if(p.need[5]>s.stock[5])return '工程款还差 '+left[5]+' 金币。'+(s.phase===1&&estimate?'桥料还需约 '+stamp(estimate)+'。':'去交委托赚金币。');
    if(s.mode!==0)return '切回按需加工，自动补足工程缺口。';
    if(s.phase===1)return estimate===null?'点击查看备料，检查缺料或停工的岗位。':'预计还需 '+timeText(estimate)+' 备齐桥料。';
    return s.phase?'工坊正在按工程缺口备料。':'木叶自动做板和砖，点工坊帮工可加快。';
  };
  function goods(cost:readonly number[]){
    return cost.map((n,i)=>!n?null:<span className="good" key={i}><Item id={i}/>{items[i]} <b className={s.stock[i]>=n?'ok':''}>{n}</b></span>);
  }
  function toast(){return <div role="status" className={'toast'+(notice?' show':'')}>{notice}</div>;}
  function station(i:number,detail=false){
    const task=current(s,i),helpId=product(s,i),id=task?.item??helpId,why=status(s,i),team=workers(i),Icon=siteIcons[i],has=id>=0;
    const left=remaining(s,i),canAssist=owner&&canHelp(s,i);
    const running=s.staff.flatMap((w,k)=>w.task&&Math.min(w.task.item,2)===i?[k]:[]);
    const multiple=i===2&&s.phase>0&&running.length>1;
    return <article className={'station'+(detail?' detail':'')} key={i}>
      <div className="station-person">{team.length?<Face id={team[0]}/>:<Users size={28}/>}</div>
      <div className="station-name">
        <h3>{jobs[i]} <small>Lv.{s.levels[i]}</small></h3>
        <p>{team.map(k=>crew[k].name).join('、')||'待派工'}{!detail&&i===2&&team.length<3?' · '+crafts[s.mode]:''}</p>
      </div>
      <div className="production">
        {multiple?running.map(k=>{
          const t=s.staff[k].task!;
          return <section key={k}><div><span><Item id={t.item}/>{crew[k].name} · {items[t.item]} ×{t.qty}</span><b>{Math.ceil(t.left/1000)} 秒</b></div>
            <Bar value={1-t.left/t.total}/></section>;
        }):<><div>{has?<span><Item id={id}/>{items[id]} ×{task?.qty??(id<2?3:1)}</span>:<span><Icon size={16}/>加工</span>}<b className={why?'waiting':''}>{why||(left?left+' 秒':'准备中')}</b></div>
        <Bar value={task?1-task.left/task.total:0}/></>}
      </div>
      <div className="row-controls">
        <button className="secondary" aria-label={jobs[i]+'帮工'} disabled={!canAssist} onClick={()=>send({kind:'assist',index:i})}><Hand/>帮工{i===2&&s.phase>0&&helpId>=0&&<Item id={helpId}/>}</button>
        {!detail&&<button className="square" aria-label={'管理'+jobs[i]} onClick={()=>setModal(i)}><Settings2/></button>}
      </div>
      {i===2&&s.phase>0&&!detail&&<button className="shift-link" onClick={()=>setModal(2)}>
        <span>{methods[s.method].name} · {team.map(k=>crew[k].name+' '+benches[s.staff[k].bench]).join('，')||'待派工'}</span>
        <b>排班<ChevronRight/></b></button>}
    </article>;
  }
  function traitsList(k:number){
    const w=s.staff[k];
    return <div className="traits">{profile(s,k).map(a=><p key={a} className={a.startsWith('N')?'bad':''}>
      <strong>{traits[a][0]}</strong> {traits[a][1]}{w.task?.active.includes(a)&&<b> · 生效</b>}</p>)}</div>;
  }
  function roster(site?:number){
    return <div className="roster">
      {hiring&&site===undefined&&<button className="hire-link" onClick={()=>setModal('hire')}><Users/>渡口招聘 · {space?`还可招 ${space} 人`:"名额已满"}<ChevronRight/></button>}
      {crew.map((c,k)=>{
        const here=s.jobs[k],locked=c.unlock>s.phase,w=s.staff[k];
        if(here<0&&k!==4&&!(k===3&&locked))return null;
        return <article key={k}><Face id={k}/><div className="bio"><h3>{c.name} <small>{c.skill}</small></h3>
          <p>{c.talent}</p></div>
          {locked?<span className="lock"><LockKeyhole/>{c.unlock===1?'修好渡口':'修好渡桥'}后加入</span>:
            here<0?<button className="secondary" disabled={!owner||s.stock[5]<c.cost||!space} onClick={()=>send({kind:'assign',worker:k,index:site??c.job})}>招募 <Item id={5}/>{c.cost}</button>:
            site===undefined?<select value={here} aria-label={c.name+'的岗位'} disabled={!owner} onChange={e=>send({kind:'assign',worker:k,index:Number(e.target.value)})}>
              {jobs.map((name,i)=><option key={i} value={i}>{name}</option>)}</select>:
            <button className="secondary" disabled={!owner||here===site} onClick={()=>send({kind:'assign',worker:k,index:site})}>{here===site?'在岗':jobs[here]+'调入'}</button>}
          {here<0&&k===4&&!space&&<small>重建庄园后增加名额</small>}
          {here>=0&&site===undefined&&<div className="staff-log">{traitsList(k)}
            <p>累计完成 {w.harvests+w.processed} 批{w.boosts>0?' · 整批加速 '+w.boosts+' 批':''}
              {w.bonus>0?' · 额外产出 '+w.bonus+' 份':''}{w.returned.map((n,i)=>n?' · 返还'+items[i]+' '+n:'')}
              {w.task&&Math.min(w.task.item,2)!==here?' · 完成此批后调岗':''}</p>
          </div>}
        </article>;
      })}</div>;
  }
  function hire(){
    const bridge=!s.build&&s.phase===1;
    return <>
      <div className="balance"><b>工社 {filled(s)} / {seats(s)} 人</b><span><Item id={5}/>{s.stock[5]} 金币</span></div>
      {bridge&&<p className="explain">当前备料 · {timeText(estimate)}。含采集，不计帮工、筹款和施工。</p>}
      {!space?<p className="explain">{s.phase<2?'修好河谷桥后可再招人。':s.phase===2?'重建庄园后可再招人。':'工社名额已满。'}</p>:s.stock[5]<32&&
        <button className="hire-link" onClick={()=>selectTab(1)}>签约还差 {32-s.stock[5]} 金币，去交委托<ArrowRight/></button>}
      {applicants(s).map(k=>{
        const c=crew[k],w=s.staff[k];
        const after=bridge&&estimate!==0&&space?eta(s,copy=>{
          copy.jobs[k]=c.job;copy.staff[k].bench=preferred(s,k);
        }):null;
        return <section className="applicant" key={k}>
          <div className="candidate"><Face id={k}/><div><h3>{c.name} <small>熟练</small></h3>
            <p>{c.skill} · {c.talent}</p></div></div>
          {traitsList(k)}
          {after!==null&&<div className="saving">桥料预计 {timeText(after)}{estimate!==null&&after!==estimate&&<strong> · {after<estimate?'快':'慢'} {stamp(Math.abs(estimate-after))}</strong>}</div>}
          <div className="contract">
            <button className="link" disabled={!owner||!space||s.stock[5]<5} onClick={()=>send({kind:'refresh',worker:k,roll:w.roll})}>换词条 <Item id={5}/>5</button>
            <button className="primary" disabled={!owner||!space||s.stock[5]<c.cost} onClick={()=>{
              send({kind:'assign',worker:k,index:c.job});
              if(game.current.jobs[k]>=0)setModal(c.job);
            }}>招募 · {c.job===2?benches[preferred(s,k)]:jobs[c.job]} <Item id={5}/>{c.cost}</button>
          </div>
        </section>;
      })}
      <p className="explain">签约后词条固定。每次刷新只更换这一人的候选词条。返料在完工后累计，满一份入库。</p>
    </>;
  }
  function materials(){
    return <>
      <h3>{p.name}</h3>
      <p className="explain">每个修缮包还要 2 木板和 1 红砖。下表已把剩余的包拆开计算，已开工的批次只算一次。</p>
      <div className="ledger">
        <div><b>物资</b><span>合计需</span><span>库存</span><span>在做</span><b>待做</b></div>
        {[2,3,4].map(i=><div key={i}><b><Item id={i}/>{items[i]}</b><span>{target[i]}</span>
          <span>{s.stock[i]}</span><span>{pending[i]}</span><strong className={left[i]?'bad':'ok'}>{left[i]||'齐'}</strong></div>)}
      </div>
      <p className="explain">{left[0]||left[1]?'按当前锯法，还需采集 '+[0,1].filter(i=>left[i]).map(i=>items[i]+' ×'+left[i]).join('、')+'。':'原料已足够或正在采集。'}
        {left[5]?'工程款还差 '+left[5]+' 金币。':'工程款已备齐。'}</p>
      {s.phase===1&&<p className="saving">只算采集与加工 · {timeText(estimate)}</p>}
      <div className="auto">
        {left[5]>0&&<button className="secondary" onClick={()=>selectTab(1)}>去交委托</button>}
        <button className="primary" onClick={()=>setModal(2)}>安排生产 <ArrowRight/></button>
      </div>
      {hiring&&space>0&&<button className="hire-link" onClick={()=>setModal('hire')}>渡口招聘 <ChevronRight/></button>}
    </>;
  }
  function shifts(){
    return <>
      {s.phase===1&&!s.build&&<p className="saving">桥料预计 · {timeText(estimate)} <small>仅计采集和加工</small></p>}
      {workers(2).map(k=>{
        const w=s.staff[k],t=w.task;
        return <section className="shift" key={k}>
          <div className="candidate"><Face id={k}/><div><h3>{crew[k].name} <small>{crew[k].skill}</small></h3>
            <p>{t?items[t.item]+' ×'+t.qty+' · '+Math.ceil(t.left/1000)+' 秒'+(t.talent?' · 天赋生效':''):'等候开工'}
              {k===3&&w.run>0?' · 连做 '+w.run+' 批':''}</p></div>
            <select aria-label={crew[k].name+'的分工'} value={w.bench} disabled={!owner} onChange={e=>send({kind:'bench',worker:k,index:Number(e.target.value)})}>
              {benches.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></div>
          {traitsList(k)}
          <div className="times">{[2,3,4].map(i=><span key={i}><Item id={i}/>{items[i]} {(preview(s,k,i).total/1000).toFixed(1)}秒</span>)}</div>
        </section>;
      })}
      {space>0&&hiring&&<button className="hire-link" onClick={()=>setModal('hire')}>渡口招聘 <ChevronRight/></button>}
      <p className="explain">用时按下批估算。改分工会恢复按需加工，优先做指定材料，缺料或任务完成后支援其他工位。已开工的批次照常完成。</p>
      <h3 className="sub">木板工法</h3>
      {s.jobs[3]===2&&<p className="explain">顾仓连续做同一种木板，第 6 批起提速 15%。切换锯法后重新累计。</p>}
      <div className="methods">{methods.map((m,i)=><button key={m.name} className="secondary" aria-pressed={s.method===i} disabled={!owner}
        onClick={()=>send({kind:'method',index:i})}>{m.name}<span>{m.wood} 木 · {m.time} 秒</span>
        {s.phase===1&&!s.build&&<small>桥料 {shortEta(eta(s,c=>{c.method=i;}))}</small>}</button>)}</div>
    </>;
  }
  function siteDetails(i:number){
    const isMax=s.levels[i]>=maxLevel(s);
    return <>
      {station(i,true)}
      {i===2&&s.phase>0&&shifts()}
      {i===2?<><h3 className="sub">加工安排</h3><div className="modes">{crafts.map((name,k)=>
        <button className="secondary" aria-pressed={s.mode===k} key={k} disabled={!owner||(!s.phase&&k===3)} onClick={()=>send({kind:'mode',index:k})}>{!s.phase&&k===3&&<LockKeyhole/>}{name}</button>)}</div>
        <p className="explain">{['按工程缺口分工，备齐后再为委托备货。','持续加工木板，直到仓满或切换安排。','持续烧制红砖，直到仓满或切换安排。','持续装配修缮包，会消耗工程需要的木板和红砖。','已暂停。选择任一生产方式即可继续。'][s.mode]}</p>
        <div className="recipe">{[2,3,4].map(n=><p key={n}><Item id={n}/>{items[n]}<span>{costText(s,n)}</span>{n===4&&!s.phase&&<small>渡口后开放</small>}</p>)}</div></>:
        <p className="explain">每轮基础采集 3 份{items[i]}，每种材料最多存放 {cap} 份。帮工一次立即收获一轮。</p>}
      <div className="upgrade"><div><h3>升级设施</h3><p>{isMax?s.levels[i]===5?'已满级':s.phase?'重建庄园后可继续升级':'修好渡口后可继续升级':'每级增加 50% 基础效率'}</p></div>
        {!isMax&&<button className="primary" disabled={!owner||s.stock[5]<price(s,i)} onClick={()=>send({kind:'level',index:i})}><ArrowUp/>升级 <Item id={5}/>{price(s,i)}</button>}
      </div>
      <h3 className="sub">安排伙伴</h3>{roster(i)}
    </>;
  }
  function orders(){
    return <div className="orders">
      {[0,1].map(i=>{
        const o=order(s,i),able=canDeliver(s,i,false);
        return <article key={i+'-'+s.orders[i]}>
          <div><h3>{o.name}</h3><p>{o.from}</p></div>
          <div className="needs">{goods(o.need)}</div>
          <button className="secondary" disabled={!owner||!able} onClick={()=>send({kind:'deliver',index:i,serial:s.orders[i]})}>交付 <Item id={5}/>+{o.gold}</button>
          {able&&!canDeliver(s,i,true)&&<small>这单会用掉工程备料，工坊需要补做。</small>}
        </article>;
      })}
      <div className="auto"><p>{s.phase<3?'重建庄园后，商队会自动交付富余物资。':!s.auto?'商队已暂停。':s.stock[5]>=purseTarget(s)?'工程款和 500 金币备用金已备齐，商队暂歇。':
        '商队每 90 秒来一次，留足工程成品。下次到访还需 '+stamp(visitInterval-s.seconds%visitInterval)+'。'}已交付 {s.orders[0]+s.orders[1]} 单</p>
        {s.phase>=3&&<button className="secondary" aria-pressed={s.auto} disabled={!owner} onClick={()=>send({kind:'auto'})}>{s.auto?'自动交付中':'开启自动交付'}</button>}</div>
    </div>;
  }
  function bridgeResult(){
    const hired=s.staff.flatMap((_,k)=>s.jobs[k]>=0&&crew[k].unlock===1?[k]:[]);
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
    if(modal==='hire')return hire();
    if(modal==='plan')return materials();
    if(typeof modal==='number')return siteDetails(modal);
    if(modal==='stock')return <>
      <p className="explain">各类材料独立存放，上限 {cap} 份。金币没有上限。</p>
      {items.map((name,i)=><div key={i} className="stored"><Item id={i}/><strong>{name}</strong><span>{i<2?jobs[i]:i===5?'交付委托':i===4&&!s.phase?'修好渡口后开放':costText(s,i)}</span><b>{format(s.stock[i])}</b></div>)}
      <button className="primary wide" onClick={()=>selectTab(1)}>去交付委托 <ArrowRight/></button></>;
    if(modal==='book')return <>
      {[0,1,2,3].map(k=><article className="log" key={k}><Picture phase={k}/><div><h3>{project(k).name} <small>{k<s.phase?'已完成':k===s.phase?'当前':'未开始'}</small></h3>
        <p>{k<s.phase?project(k).done:project(k).unlock}</p></div></article>)}
      {s.phase>=4&&<p className="explain">长夜灯会已点亮 {s.phase-4} 盏驿灯。每盏灯让委托酬金增加 5%。</p>}</>;
    if(modal==='guide')return <div className="guide">
      <h3>先让水车转起来</h3><p>三名伙伴已经开工。林里出木材，矿坡出石料，工坊会自动把它们做成工程所需的物资。点场景中的地名可以升级设施、调整分工。</p>
      <h3>把水车工坊交给谁</h3><p>渡口竣工得 20 金币。渡口试做木板只需 3 木材，过桥用的标准板改用 4 木材。打开渡口招聘查看五位匠人的词条。点排班可选锯木、制砖或装配优先，三种工位能同时开工，每人每次只做一批。</p>
      <h3>帮工还是等一等</h3><p>每次帮工消耗 1 点精力，立即完成一轮生产，加工也会照常扣料。精力每 4 秒恢复 1 点，最多 6 点。</p>
      <h3>把货留给谁</h3><p>交委托能赚金币。手动交付会用掉库存里的工程物资，材料齐全后点击开工才会锁定消耗。修好渡口后，工坊可以用 2 木板和 1 红砖装配修缮包。</p>
      <h3>离开工社</h3><p>进度保存在当前浏览器。离开后按原分工继续生产和施工，最多计算 24 小时。仓满、缺料或无人值守的岗位会停下。</p>
      {!trial&&<a className="secondary wide" href="?trial=1">试玩新开局 · 独立存档 <ArrowRight/></a>}
      <div className="auto"><p>累计经营 {stamp(s.seconds)}</p>{owner&&canStore.current&&<button className="link bad" onClick={()=>setModal('reset')}>重新开始</button>}</div>
    </div>;
    if(modal==='reset')return <><p className="explain">将清除当前浏览器中的{trial?"独立试玩":"河谷"}进度，包括 {s.phase} 项已完成工程和全部库存。此操作无法撤销。</p>
      <div className="auto"><button className="secondary" onClick={()=>setModal(null)}>保留进度</button><button className="primary danger" onClick={()=>{
        const fresh=start(Date.now());
        if(!owner||!canStore.current)return;
        try{localStorage.setItem(key,JSON.stringify(fresh));}
        catch{say('存储失败，进度未重置');return;}
        game.current=fresh;refresh();setTab(0);setWarning('');setModal(null);
      }}>确认清除并重开</button></div></>;
    if(modal==='done'||(modal==='away'&&report)){
      const away=modal==='away'?report:null,done=!away||away.finished;
      return <div className="results">
        {done&&<><Picture phase={s.phase-1}/><h3>{project(s.phase-1).name} · 已完成</h3><p>{project(s.phase-1).done}</p></>}
        {done&&!away&&s.phase===2&&bridgeResult()}
        {away&&<><p>离开了 {stamp(away.time)}{away.time>86400?'，按 24 小时结算':''}。{away.orders>0?'商队交付了 '+away.orders+' 单。':''}</p>
          <div className="deltas">{away.delta.some(Boolean)?away.delta.map((n,i)=>n!==0&&<span key={i}><Item id={i}/>{items[i]} {positive(n)}</span>):<p>库存没有变化。可以检查工位分配和仓库余量。</p>}</div></>}
        {away&&away.notes.map(note=><p className="saving" key={note}>{note}</p>)}
        {done&&s.phase===1&&hiring&&space>0&&<button className="primary wide" onClick={()=>setModal('hire')}>去渡口招聘 <Users/></button>}
        <button className={(done&&s.phase===1?'secondary':'primary')+' wide'} onClick={()=>setModal(null)}>回到工社 <ArrowRight/></button>
      </div>;
    }
  }
  const title=typeof modal==='number'?jobs[modal]:modal?{plan:'工程备料',hire:'渡口招聘',book:'河谷图鉴',stock:'工社仓库',guide:'经营手册',reset:'重新开始？',away:'欢迎回来',done:'河谷来信'}[modal]:'';
  const count=s.jobs.filter(j=>j>=0).length,orderCount=[0,1].filter(i=>canDeliver(s,i,false)).length;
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
        {items.map((name,i)=><span className={'resource'+(i===5?' coin':'')} key={i}><Item id={i}/><span>{name}</span><b>{compact(s.stock[i])}</b></span>)}
        <span className="warehouse"><Warehouse/><ChevronRight/></span>
      </button>
      <div className="layout">
        <div className="scene">
          <img className="valley" src={art+'valley.webp'} alt="左侧杉林与右侧矿坡之间，溪水推动着工坊的水车" width={1860} height={846}/>
          {[0,2,1].map(i=>{
            const id=product(s,i),why=status(s,i),Icon=siteIcons[i],t=current(s,i);
            return <button key={i} className={'pin pin'+i} onClick={()=>setModal(i)} aria-label={'进入'+jobs[i]}>
              <span><Icon/>{jobs[i]}<ChevronRight/></span><Bar value={t&&!why?1-t.left/t.total:0}/>
              {why&&<small>{why}</small>}
            </button>;
          })}
        </div>
        <aside className="project">
          <div className="chapter"><span><Landmark/>河谷重建</span><button aria-label="查看工程进度" onClick={()=>setModal('book')}>{s.phase<4?'0'+(s.phase+1)+' / 04':'长夜灯会'} <ChevronRight/></button></div>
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
              <p>{tip()}</p>
              {s.phase>0&&!s.build&&<div className="actions">
                <button className="secondary" onClick={()=>setModal('plan')}>查看备料<ChevronRight/></button>
                {s.phase===1&&space>0&&filled(s)===3&&s.stock[5]>=32?
                  <button className="primary" onClick={()=>setModal('hire')}>渡口招聘<Users/></button>:
                  left[5]>0?<button className="secondary" onClick={()=>selectTab(1)}>去交委托<ArrowRight/></button>:
                  <button className="secondary" onClick={()=>setModal(2)}>安排生产<ArrowRight/></button>}
              </div>}
              <button className="primary wide" disabled={!owner||!!s.build||!ready} onClick={()=>send({kind:'build'})}>
                <i style={{transform:'scaleX('+(s.build?1-s.build/p.time:fill)+')'}}/>
                <span><Hammer/>{s.build?'施工中 · '+stamp(s.build):ready?'开始施工':'备料中 · '+Math.floor(fill*100)+'%'}</span>
              </button>
            </div>
          </div>
        </aside>
        <section id="desk" className="desk" ref={desk}>
          <div className="tabs"><div className="choices">
            {[House,ClipboardList,Users].map((Icon,i)=><button key={i} aria-pressed={tab===i} onClick={()=>setTab(i)}>
              <Icon/>{['工位','委托','伙伴'][i]}{i===1&&orderCount>0&&<i>{orderCount}</i>}{i===2&&<small>{count}</small>}
            </button>)}</div>
            <button className="energy" title="帮工消耗 1 点精力，每 4 秒恢复 1 点" onClick={()=>setModal('guide')}>
              <Zap/><span>精力</span> {s.charge} / 6
            </button>
          </div>
          {tab===0?[0,2,1].map(i=>station(i)):tab===1?orders():roster()}
        </section>
      </div>
      <footer><a href="../../"><ArrowLeft/>原型馆</a><span>{warning?'请查看存档提示':'本机自动保存 · 离线生产上限 24 小时'}</span></footer>
    </main>
    {modal===null&&toast()}
    <dialog aria-labelledby="dialog-title" ref={dialog} onCancel={()=>setModal(null)} onClick={e=>{
      if(e.target===e.currentTarget){
        const box=e.currentTarget.getBoundingClientRect();
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)setModal(null);
      }
    }}>
      <header><h2 id="dialog-title">{title}</h2><button className="square" aria-label="关闭" onClick={()=>setModal(null)}><X/></button></header>
      <div className="inside">{content()}</div>{modal!==null&&toast()}
    </dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<Game/>);
