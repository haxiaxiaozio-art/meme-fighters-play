import {useEffect,useRef,useState} from 'react';
import {ArrowRight,Check,ChevronRight,RefreshCw,Ship,Users} from 'lucide-react';
import {applicants,bridgeJob,budget,crew,filled,items,methods,millOpen,openingJob,preferred,profile,seats,tasks,traits,trialShift,type State} from './engine';
import {Face,Item} from './PixelArt';
import {landing,welcomeMs} from './landing';
import './recruit.css';

const greetings=[
  '木纹朝哪儿长，我摸一下就知道。第一趟木头我来扛。',
  '听这石头的响声，里头准是整料。矿坡交给我吧。',
  '水轮一转，就把料送过来。我做事快，手也稳。',
  '同样的活儿，一口气交给我做。越往后，手越顺。',
  '哪边缺人就喊我。换个工位，我更来劲。',
  '窑口的火我看着。第一炉砖出了窑，就送去桥头。',
  '钉子、绑绳，还有备用的小木楔，少一样我都能瞧出来。',
  '顺着纹路落锯，好木头才不白费。',
  '林子里的边角料也能用。每一趟，我都多捎一块回来。'
];
const limits=[
  '采石、加工没有产量加成。',
  '伐木、加工没有产量加成。',
  '采集不提速。换成快锯或省料锯，标准工艺失效。',
  '做短单吃不到整批加速。换配方或锯法要重新累计。',
  '初次上岗没有加速。调岗加速只持续 3 批。',
  '窑火只加快烧砖，锯板和装配用不上。',
  '巧装只加快装配，板砖短缺时会停工。',
  '选材只加快锯板，烧砖和装配用不上。',
  '每批多收 1 份的天赋仅对伐木生效。'
];

export function Merits({s,id,compact=false}:{s:State,id:number,compact?:boolean}){
  const c=crew[id],w=s.staff[id],pool=profile(s,id);
  const strengths=pool.filter(a=>!a.startsWith('N')),weak=pool.filter(a=>a.startsWith('N'));
  const effect=(a:typeof pool[number])=><p key={a}><b>{traits[a][0]}</b> {traits[a][1]}{w.task?.active.includes(a)&&<em>生效中</em>}</p>;
  return <div className={'merits'+(compact?' compact':'')}>
    <div><strong>长处</strong><div>
      {!compact&&<p><b>{c.skill}</b> {c.talent}{w.task?.talent&&<em>生效中</em>}</p>}
      {strengths.map(effect)}
    </div></div>
    <div className="weak"><strong>{weak.length?'短板':'限制'}</strong><div>
      {weak.map(effect)}
      {(!weak.length||!compact)&&<p>{limits[id]}</p>}
    </div></div>
  </div>;
}

export function fundsText(s:State,change=0){
  const {balance,target,short,free,bridge}=budget(s,change);
  if(balance<0)return '还差 '+(-balance)+' 金币';
  if(!target)return '余 '+balance+' 金币';
  const label=bridge?'桥款':'工程款';
  return '余 '+balance+' 金币，'+(short?label+'差 '+short:'留足'+label+'后剩 '+free);
}

type Props={s:State,owner:boolean,sign:(k:number)=>boolean,reroll:(k:number)=>void,
  sendTo:(k:number)=>void,orders:()=>void,close:()=>void,initial?:number};

function Quay({id,joined,play}:{id:number,joined:boolean,play:number}){
  const ref=useRef<HTMLCanvasElement>(null);
  const venue=useRef<ReturnType<typeof landing>|null>(null);
  useEffect(()=>{
    const v=landing(ref.current!);venue.current=v;
    return ()=>v.dispose();
  },[]);
  useEffect(()=>{
    const v=venue.current!;
    v.show(id,false);
    if(joined)v.show(id,true);
  },[id,joined,play]);
  return <canvas className="arrival" ref={ref} role="img" aria-label={crew[id].name+(joined?'登岸，接过工牌加入工社':'在渡船上等候')}/>;
}
export function Recruiting({s,owner,sign,reroll,sendTo,orders,close,initial}:Props){
  const list=applicants(s);
  const [selected,select]=useState(initial??list[0]);
  const [joined,welcome]=useState<number|null>(null);
  const [play,replay]=useState(0),[done,finish]=useState(false);
  const [count,setCount]=useState(3);
  const [chosen,choose]=useState<number|null>(null);
  const panel=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(joined===null)return;
    panel.current!.closest('dialog')!.scrollTop=0;
    const still=matchMedia('(prefers-reduced-motion: reduce)');
    if(still.matches){finish(true);return}
    const timer=setTimeout(()=>finish(true),welcomeMs);
    return ()=>clearTimeout(timer);
  },[joined,play]);
  const id=joined??(list.includes(selected)?selected:list[0]);
  if(id===undefined)return <p className="explain">这一船帮手都已签约，去伙伴页看看吧。</p>;
  const c=crew[id],trained=profile(s,id).length>1;
  const room=seats(s)-filled(s),enough=s.stock[5]>=c.cost;
  const open=millOpen(s);
  const role=preferred(s,id),pending=role>=2&&!open;
  const suggestion=openingJob(s,id)??bridgeJob(s,id);
  const item=chosen??(pending?suggestion?.item??0:role);
  const q=trialShift(s,id,item,count);
  const difference=q.baseSeconds-q.seconds,extra=q.qty-q.baseQty;
  const mayHire=owner&&room>0&&enough;
  const funds=budget(s,-c.cost);
  const hint=room<=0?'工社满员，暂时无法签约':!enough?'签约还差 '+(c.cost-s.stock[5])+' 金币':
    '签约后'+fundsText(s,-c.cost);
  const names=['伐木','采石','锯板','烧砖','装配'];
  return <div className={'recruit'+(joined!==null?' welcomed':'')} ref={panel}>
    <div className="quay-head">
      <span><Ship/>河谷渡口</span>
      <span><Users/> {filled(s)} / {seats(s)} 人</span>
      <span><Item id={5}/>{s.stock[5]} 金币</span>
    </div>
    <div className="quay-stage">
      <Quay id={id} joined={joined!==null} play={play}/>
    </div>
    {joined!==null?<>
      <div className="welcome-line"><b>{c.name}</b><p>“{greetings[id]}”</p>
        <button className="replay" onClick={()=>{finish(false);replay(play+1)}}><RefreshCw/>重播入社动画</button>
      </div>
      <section className="onboard">
      <div className="new-member"><Face id={id}/><div>
        <h3><Check/>{c.name}加入工社</h3>
        <p>签约花费 {c.cost} 金币 · 待派工</p>
      </div></div>
      <Merits s={s} id={id}/>
      <p className="join-note">{suggestion?'眼下可以安排'+tasks[suggestion.item]+' '+suggestion.count+' 批。':''}确认派工后才开工，缺料时会等你补上。</p>
      <div className="join-actions">
        <button className="secondary" onClick={close}>稍后再派</button>
        <button className="primary" onClick={()=>sendTo(id)}>安排工位 <ArrowRight/></button>
      </div>
      <span role="status">{done?'已领工牌':'正在迎接新伙伴'}</span>
    </section></>:<>
      <section className="interview">
        <div className="bio-line"><Face id={id}/><div><h3>{c.name}</h3>
          <small>{trained?'熟练':'普通'} · 擅长{names[role]}</small></div>
          <button className="reroll" disabled={!trained||!room||!owner||s.stock[5]<5} onClick={()=>reroll(id)}>
            {trained?<><RefreshCw/>换词条 <Item id={5}/>5</>:'固定词条'}</button>
        </div>
        <Merits s={s} id={id}/>
        {pending&&<p className="not-open">水车工坊修好后才能派人加工，现在可以采集。</p>}
        <div className="trial-job">
          <div><label>试算
            <select aria-label="试算工种" value={item} onChange={e=>choose(Number(e.target.value))}>
              {names.map((name,i)=>(open||i<2)&&<option key={i} value={i}>{name}</option>)}
            </select></label>
            <select aria-label="试算批次" value={count} onChange={e=>setCount(Number(e.target.value))}>
              {[3,5,10].map(n=><option key={n} value={n}>{n} 批</option>)}
            </select>
            {!pending&&item!==role&&<button className="try-specialty" onClick={()=>choose(role)}>试试{names[role]}</button>}
          </div>
          <p className="yield"><Item id={item}/><b>{items[item]} ×{q.qty}</b><span>约 {q.seconds} 秒</span></p>
          <p>同级工位基础 {q.baseQty} 份 / {q.baseSeconds} 秒
            {extra>0&&<b> · 多 {extra} 份</b>}
            {!difference&&!extra&&!q.returned&&<span> · 与基础相同</span>}
            {!!difference&&<b className={difference<0?'bad':''}> · {difference>0?'省':'多用'} {Math.abs(difference)} 秒</b>}
          </p>
          {(item===2||q.returned>0)&&<p>{item===2&&methods[s.method].name+' '}{q.returned>0&&'返还 '+q.returned+' '+items[q.refund]}</p>}
        </div>
        <div className="hiring-cost">
          <p className={enough&&room&&funds.short===0?'ok':''}>{hint}</p>
          {!enough&&room>0?<button className="primary wide" onClick={orders}>去交委托 <ChevronRight/></button>:
          <button className="primary wide" aria-label={'签约'+c.name} disabled={!mayHire} onClick={()=>{
            if(mayHire&&sign(id))welcome(id);
          }}>签约{c.name} <Item id={5}/>{c.cost}</button>}
        </div>
      </section>
      <section className="waiting-list" aria-label="渡口候选人">
        <div><b>同船候选人</b><span>按{names[item]} {count} 批对比 · 不含等料</span></div>
        <div className="visitors">{list.map(k=>{
          const other=crew[k],v=trialShift(s,k,item,count);
          return <button key={k} className="applicant" aria-label={'查看'+other.name} aria-pressed={k===id}
            onClick={()=>{choose(item);select(k)}}>
            <Face id={k}/><b>{other.name}</b>
            <span className={'fee'+(other.cost>s.stock[5]?' dear':'')}><Item id={5}/>{other.cost}</span>
            <small>{names[preferred(s,k)]} · {other.skill}</small>
            <span className="output">{v.qty} 份 · {v.seconds} 秒{v.returned>0&&<em>返{items[v.refund]} ×{v.returned}</em>}</span>
          </button>;
        })}</div>
      </section>
    </>}
  </div>;
}
