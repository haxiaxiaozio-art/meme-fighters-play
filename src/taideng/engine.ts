export const items = ['木材', '石料', '木板', '红砖', '修缮包', '金币'];
export const jobs = ['雾杉林', '灰脊矿坡', '水车工坊'];
export const crafts = ['按需加工', '木板', '红砖', '修缮包', '暂停加工'];
export const crew = [
  {name:'云木',art:'yunmu',job:0,cost:0,unlock:0,skill:'识木',talent:'伐木产量 +20%'},
  {name:'石砚',art:'shiyan',job:1,cost:0,unlock:0,skill:'识矿',talent:'采石产量 +20%'},
  {name:'木叶',art:'muye',job:2,cost:0,unlock:0,skill:'快手',talent:'加工速度 +25%'},
  {name:'顾仓',art:'gucang',job:2,cost:32,unlock:1,skill:'整批',talent:'同配方连续完成 5 批后提速 15%'},
  {name:'逐风',art:'zhufeng',job:0,cost:68,unlock:2,skill:'应急',talent:'调岗后前 3 批提速 25%，冷却 120 秒'},
  {name:'砺火',art:'lihuo',job:2,cost:32,unlock:1,skill:'窑火',talent:'制砖速度 +25%'},
  {name:'秋禾',art:'qiuhe',job:2,cost:32,unlock:1,skill:'巧装',talent:'装配速度 +25%'},
  {name:'泊川',art:'bochuan',job:2,cost:32,unlock:1,skill:'选材',talent:'锯木速度 +20%'},
  {name:'阿芜',art:'awu',job:0,cost:32,unlock:1,skill:'木纹眼',talent:'每批伐木多得 1 木材'},
];
export const candidates=[3,5,6,7,8];
export const traits={
  P01:['专注做工','速度 +10%'], P02:['林地熟路','伐木产量 +15%'], P03:['矿感敏锐','采石产量 +15%'],
  P04:['顺手收集','每 5 批采集多得 1 份'], P06:['熟能生巧','每 5 批加工多得 1 件'],
  P17:['小件顺手','基础用时 ≤12 秒时提速 12%'], P18:['大件沉心','基础用时 ≥15 秒时提速 12%'],
  P23:['标准工艺','标准锯法提速 12%'], P25:['木件套裁','锯木返还 20% 木材'],
  P26:['石料归整','制砖返还 20% 石料'], P27:['木件复用','装配返还 20% 木板'], P28:['接合省砖','装配返还 20% 红砖'],
  N04:['挑工法','非标准锯法减速 20%'], N13:['锯台手生','锯木减速 15%'], N14:['装配不熟','装配减速 18%'],
  N09:['重活吃力','基础用时 ≥15 秒时减速 15%'],
} as const;
export type Trait=keyof typeof traits;
// Curated legal combinations for the first five visitors. The signed profile never rerolls.
const pools:Trait[][][]=[
  [['P02']],[['P03']],[['P23']],
  [['P25','P17','N14'],['P18','P26','N13'],['P01','P06','N04']],
  [['P01']],
  [['P26','P18','N14'],['P26','P06','N13'],['P01','P18','N04']],
  [['P28','P18','N13'],['P27','P06','N04'],['P28','P01','N13']],
  [['P17','P25','N09'],['P23','P06','N14'],['P01','P25','N14']],
  [['P02','P04','N14'],['P02','P17','N09'],['P04','P01','N13']],
];
export const methods=[
  {name:'标准锯法',wood:4,time:12}, {name:'快锯法',wood:5,time:10}, {name:'省料锯法',wood:3,time:15}
];
export const benches=['灵活补缺','锯木优先','制砖优先','装配优先'];
export const projects = [
  {name:'修复旧渡口', need:[0,0,3,2,0,0], time:12, unlock:'开放招聘和装配，得 20 金币', story:'先铺好码头，渡船才能把对岸的匠人接回来。', done:'顾仓带着修缮包图纸上岸了。五位匠人中，你想请谁来帮忙修桥？'},
  {name:'架起河谷桥', need:[0,0,8,5,3,30], time:30, unlock:'仓容翻倍，逐风可加入工社', story:'把两岸的栈道连起来，商队就能推车过河。', done:'木轮碾过新桥，送来满车货物。仓库扩建了，逐风也来报到了。'},
  {name:'重建山坡庄园', need:[0,0,22,15,8,110], time:75, unlock:'开启自动交单，工位可升至 5 级', story:'修好荒废的庄园，让商队有地方落脚。', done:'庄园又有炊烟了。商队愿意常驻，接管富余物资的交付。'},
  {name:'点亮河谷钟楼', need:[0,0,55,35,25,280], time:150, unlock:'开启长夜灯会，全员效率提升 20%', story:'把灯送上最高的钟楼，晚归的人就能看见家。', done:'钟声沿山谷传开，河对岸也亮起了灯。往后每一盏灯，都为新的旅人指路。'},
];
export function project(phase:number) {
  if (phase < 4) return projects[phase];
  const n = phase - 3;
  return {name:'长夜灯会 · 第 '+n+' 盏', need:[0,0,60+Math.min(n*5,110),40+Math.min(n*3,80),26+Math.min(n*2,74),320+40*n], time:180,
    story:'沿着旧驿路再挂一盏灯，让夜行的商队走得更远。', unlock:'点灯留念，委托酬金再增加 5%', done:'第 '+n+' 盏驿灯亮了。驿路又向远山延伸了一段。'};
}
const requests = [
  ['河岸杂货铺','修补货架',[9,0,0,0,0,0],9],
  ['渡口工头','铺平河滩',[0,9,0,0,0,0],10],
  ['雾杉苗圃','搭建花架',[12,0,2,0,0,0],25],
  ['山脚旅店','翻修炉灶',[0,12,0,2,0,0],28],
  ['巡林小队','林间木哨',[18,0,3,0,0,0],39],
  ['河谷商队','修补车轮',[0,18,0,0,1,0],45],
] as const;
export function order(s:State,slot:number) {
  const tiers = Math.min(s.phase + 1, 3);
  const [from,name,need,gold] = requests[(s.orders[slot]%tiers)*2+slot];
  return {from,name,need,gold:Math.floor(gold*(1+Math.max(0,s.phase-4)*.05))};
}
export const offlineLimit = 86400;
export const visitInterval = 90;
export const purseTarget = (s:State) => project(s.phase).need[5]+500;
export const saveKey='fuuhaku.taideng.valley.v2';
export const oldKey='fuuhaku.taideng.valley.v1';
type Batch={item:number,method:number,left:number,total:number,qty:number,active:Trait[],refund:number,talent:boolean};
function employee(roll:number){
  return {roll,bench:0,task:null as Batch|null,last:-1,run:0,processed:0,harvests:0,carry:0,
    credit:[0,0,0,0],returned:[0,0,0,0],bonus:0,boosts:0,burst:0,until:0};
}
export function start(now:number,random=Math.random) {
  return {version:2,at:now,stock:[6,4,0,0,0,12],phase:0,build:0,levels:[1,1,1],
    jobs:crew.map((_,i)=>i<3?i:-1),staff:pools.map(options=>employee(Math.floor(random()*options.length))),
    mode:0,method:0,orders:[0,0],auto:false,charge:6,rest:0,seconds:0};
}
export type State=ReturnType<typeof start>;
export const capacity=(s:State)=>s.phase>=3?320:s.phase>=2?160:80;
export const maxLevel=(s:State)=>s.phase>=3?5:s.phase>=1?3:2;
export const price=(s:State,i:number)=>[0,16,42,90,160][s.levels[i]];
export const canPay=(s:State,cost:readonly number[])=>cost.every((n,i)=>s.stock[i]>=n);
const pay=(s:State,cost:readonly number[])=>cost.forEach((n,i)=>s.stock[i]-=n);
export const applicants=(s:State)=>candidates.filter(k=>s.jobs[k]<0);
export const profile=(s:State,k:number)=>pools[k][s.staff[k].roll];
export const seats=(s:State)=>s.phase<2?5:s.phase===2?7:9;
export const filled=(s:State)=>s.jobs.filter(j=>j>=0).length;
export const cost=(s:State,id:number)=>[[],[],[s.phase?methods[s.method].wood:3],[0,3],[0,0,2,1]][id];
export const baseTime=(s:State,id:number)=>[6,7,s.phase?methods[s.method].time:5,s.phase?15:5,20][id];
const recipeKey=(item:number,method:number)=>item===2?item+method*5:item;
export function incoming(s:State) {
  const counts=[0,0,0,0,0,0];
  for(const w of s.staff)if(w.task)counts[w.task.item]+=w.task.qty;
  return counts;
}
function demand(s:State,stock:number[]){
  const n=s.build?[0,0,0,0,0,0]:project(s.phase).need.slice();
  const kits=Math.max(0,n[4]-stock[4]);
  n[2]+=kits*2;n[3]+=kits;
  return n;
}
export function plan(s:State) {
  const pending=incoming(s),total=s.stock.map((n,i)=>n+pending[i]),target=demand(s,total);
  const left=target.map((n,i)=>Math.max(0,n-total[i]));
  left[0]=Math.max(0,left[2]*cost(s,2)[0]-total[0]);
  left[1]=Math.max(0,left[3]*3-total[1]);
  return {left,pending,target};
}
export function canDeliver(s:State,slot:number,protect:boolean) {
  const keep=protect?demand(s,s.stock):[0,0,0,0,0,0];
  return order(s,slot).need.every((n,i)=>!n || s.stock[i]>=n+keep[i]);
}
function deliver(s:State,slot:number) {
  const o=order(s,slot);
  pay(s,o.need);s.stock[5]+=o.gold;s.orders[slot]++;
}
export function preview(s:State,k:number,id:number):Batch {
  const w=s.staff[k],time=baseTime(s,id),same=recipeKey(id,s.method)===w.last,raw=id<2;
  let speed=100,extra=0,refund=-1;
  const active:Trait[]=[];
  for(const a of profile(s,k)){
    switch(a){
      case 'P01':speed+=10;break;
      case 'P02':if(id!==0)continue;extra+=15;break;
      case 'P03':if(id!==1)continue;extra+=15;break;
      case 'P04':if(!raw||(w.harvests+1)%5)continue;break;
      case 'P06':if(raw||(w.processed+1)%5)continue;break;
      case 'P17':if(time>12)continue;speed+=12;break;
      case 'P18':if(time<15)continue;speed+=12;break;
      case 'P23':if(id!==2||s.method!==0)continue;speed+=12;break;
      case 'P25':if(id!==2)continue;refund=0;break;
      case 'P26':if(id!==3)continue;refund=1;break;
      case 'P27':if(id!==4)continue;refund=2;break;
      case 'P28':if(id!==4)continue;refund=3;break;
      case 'N04':if(id!==2||!s.method)continue;speed-=20;break;
      case 'N09':if(time<15)continue;speed-=15;break;
      case 'N13':if(id!==2)continue;speed-=15;break;
      case 'N14':if(id!==4)continue;speed-=18;break;
    }
    active.push(a);
  }
  const talentRate=[1,1,!raw?1.25:1,same&&w.run>=5?1.15:1,w.burst?1.25:1,
    id===3?1.25:1,id===4?1.25:1,id===2?1.2:1,1][k];
  const gathers=raw&&id===k,bonus=k===8&&id===0;
  if(gathers)extra+=20;
  const qty=(raw?3+Math.floor((w.carry+3*extra)/100):1)+Number(bonus)+Number(active.includes('P04')||active.includes('P06'));
  const rate=(1+(s.levels[raw?id:2]-1)*.5)*(s.phase>=4?1.2:1)*talentRate*speed/100;
  const total=Math.ceil(time*1000/rate);
  return {item:id,method:s.method,left:total,total,qty,active,refund,talent:talentRate>1||gathers||bonus};
}
function choose(s:State,k:number,space:number[],left:number[]) {
  const site=s.jobs[k];
  if(site!==2)return site;
  if(s.mode)return s.mode===4?-1:s.mode+1;
  const pref=s.staff[k].bench+1;
  const valid=(id:number)=>space[id]>0&&!s.staff.some(w=>w.task?.item===id)&&canPay(s,cost(s,id));
  if(pref>=2&&left[pref]&&valid(pref))return pref;
  for(const id of [4,2,3])if(left[id]&&valid(id))return id;
  // Leave an idle artisan free for the next needed assembly.
  if(left.slice(2,5).some(Boolean))return -1;
  const need=demand(s,s.stock);
  if(s.phase&&s.stock[2]>=need[2]+2&&s.stock[3]>=need[3]+1&&valid(4)
     &&(s.stock[4]*2<=Math.min(s.stock[2],s.stock[3])||(!space[2]&&!space[3])))return 4;
  if(pref>=2&&pref<4&&valid(pref)&&s.stock[pref]<s.stock[5-pref]+6)return pref;
  const options=s.stock[2]<=s.stock[3]?[2,3]:[3,2];
  return options.find(valid)??-1;
}
function openBatches(s:State){
  const {left,pending}=plan(s),cap=capacity(s),space=s.stock.map((v,i)=>cap-v-pending[i]);
  const available=s.jobs.map((_,i)=>i).filter(k=>s.jobs[k]>=0&&!s.staff[k].task);
  available.sort((a,b)=>Number(!!s.staff[b].bench)-Number(!!s.staff[a].bench));
  for(const k of available){
    const id=choose(s,k,space,left);
    if(id<0||space[id]<=0||!canPay(s,cost(s,id)))continue;
    if(id>=2&&s.staff.some(w=>w.task?.item===id))continue;
    const w=s.staff[k],t=preview(s,k,id);
    pay(s,cost(s,id));w.task=t;
    t.qty=Math.min(space[id],t.qty);
    space[id]-=t.qty;left[id]=Math.max(0,left[id]-t.qty);
    if(w.burst)w.burst--;
  }
}
function finish(s:State,k:number){
  const w=s.staff[k],t=w.task!,id=t.item,key=recipeKey(id,t.method);
  s.stock[id]+=t.qty;
  if(id<2){
    const extra=(k===id?20:0)+(t.active.includes('P02')||t.active.includes('P03')?15:0);
    w.carry=(w.carry+3*extra)%100;w.harvests++;
  }else w.processed++;
  w.run=w.last===key?w.run+1:1;w.last=key;
  if(k===3&&t.talent)w.boosts++;
  if((t.active.includes('P06')&&t.qty>1)||(t.active.includes('P04')&&t.qty>3))w.bonus++;
  const r=t.refund;
  if(r>=0){
    w.credit[r]+=r===0?methods[t.method].wood:r===1?3:r===2?2:1;
    const n=Math.min(Math.floor(w.credit[r]/5),capacity(s)-s.stock[r]-incoming(s)[r]);
    w.returned[r]+=n;s.stock[r]+=n;w.credit[r]%=5;
  }
  w.task=null;
}
export function current(s:State,i:number){
  return s.staff.find(w=>w.task&&Math.min(w.task.item,2)===i)?.task??null;
}
export function product(s:State,i:number){
  if(i<2)return i;
  if(s.mode)return s.mode===4?-1:s.mode+1;
  const {left,pending}=plan(s);
  const valid=(id:number)=>s.stock[id]+pending[id]<capacity(s)&&canPay(s,cost(s,id));
  return [4,2,3].find(id=>left[id]&&valid(id))??current(s,i)?.item??[2,3,4].find(id=>left[id])??2;
}
export function status(s:State,site:number,id=product(s,site)){
  if(current(s,site))return '';
  if(id<0)return '已暂停';
  if(!s.jobs.includes(site))return '缺少人手';
  if(s.stock[id]>=capacity(s))return '库存已满';
  const miss=cost(s,id).findIndex((n,i)=>n>s.stock[i]);
  return miss>=0?'等待'+items[miss]:'';
}
export function remaining(s:State,site:number){
  const t=current(s,site);
  return t?Math.ceil(t.left/1000):0;
}
function tick(s:State) {
  s.seconds++;
  if(s.charge<6&&++s.rest===4){s.charge++;s.rest=0;}
  let time=1000;
  while(time>0){
    openBatches(s);
    let dt=time;
    for(const w of s.staff)if(w.task)dt=Math.min(dt,w.task.left);
    time-=dt;
    for(let k=0;k<s.staff.length;k++){
      const t=s.staff[k].task;
      if(t&&(t.left-=dt)===0)finish(s,k);
    }
  }
  if(s.auto&&s.seconds%visitInterval===0){
    for(let i=0;i<2;i++)if(s.stock[5]<purseTarget(s)&&canDeliver(s,i,true))deliver(s,i);
  }
  if(s.build>0&&--s.build===0){
    s.phase++;
    if(s.phase===1)s.stock[5]+=20;
    if(s.phase===3)s.auto=true;
  }
}
export function advance(s:State,now:number) {
  const elapsed=Math.floor((now-s.at)/1000);
  if(elapsed<1)return 0;
  const ticks=Math.min(offlineLimit,elapsed);s.at+=elapsed*1000;
  for(let n=0;n<ticks;n++)tick(s);
  return ticks;
}
export function eta(s:State,changes?:(copy:State)=>void){
  const copy=structuredClone(s);
  changes?.(copy);
  const target=project(copy.phase).need.slice(0,5);
  for(let n=0;n<=900;n++){
    if(canPay(copy,target))return n;
    tick(copy);
  }
  return null;
}
export const preferred=(s:State,k:number)=>k===3&&profile(s,k).includes('P26')?2:[0,0,0,1,0,2,3,1,0][k];
export type Action =
  | {kind:'assist'|'level'|'mode'|'method', index:number}
  | {kind:'deliver', index:number, serial:number}
  | {kind:'assign'|'bench', worker:number,index:number}
  | {kind:'build'|'auto'}
  | {kind:'refresh',worker:number,roll:number};
export function canHelp(s:State,i:number){
  const id=product(s,i);
  return s.charge>0&&id>=0&&s.stock[id]+incoming(s)[id]<capacity(s)&&canPay(s,cost(s,id))&&!(i===2&&s.mode===4);
}
export function act(s:State,a:Action,random=Math.random):string {
  switch(a.kind){
    case 'assign':{
      const k=a.worker,c=crew[k],w=s.staff[k];
      if(!c||!jobs[a.index]||c.unlock>s.phase)return '伙伴还没到达';
      if(s.jobs[k]===a.index)return '已在这里工作';
      const joining=s.jobs[k]<0;
      if(joining){
        if(filled(s)>=seats(s))return '名额已满，修桥后可再招人';
        if(s.stock[5]<c.cost)return '金币不足，先去交付委托';
        s.stock[5]-=c.cost;w.bench=preferred(s,k);
      }else if(k===4&&s.seconds>=w.until){w.burst=3;w.until=s.seconds+120;}
      s.jobs[k]=a.index;
      return c.name+(joining?'加入工社，前往':w.task?'将在这批完成后前往':'已调往')+jobs[a.index];
    }
    case 'refresh':{
      const k=a.worker,w=s.staff[k];
      if(!s.phase||!candidates.includes(k)||s.jobs[k]>=0||w.roll!==a.roll)return '候选已变化';
      if(s.stock[5]<5)return '刷新需要 5 金币';
      w.roll=(w.roll+1+Math.floor(random()*(pools[k].length-1)))%pools[k].length;
      s.stock[5]-=5;return '已更新'+crew[k].name+'的候选词条';
    }
    case 'bench':
      if(!s.phase||s.jobs[a.worker]!==2||!benches[a.index])return '工位未开放';
      s.staff[a.worker].bench=a.index;
      s.mode=0;
      return crew[a.worker].name+' · '+benches[a.index]+'，下批生效';
    case 'method':
      if(!s.phase||!methods[a.index])return '修好渡口后解锁';
      s.method=a.index;return '下批木板采用'+methods[a.index].name;
    case 'mode':
      if(!crafts[a.index]||(!s.phase&&a.index===3))return '修好渡口后解锁';
      s.mode=a.index;return '下批起切换为'+crafts[a.index];
    case 'assist':{
      const i=a.index,id=product(s,i);
      if(!canHelp(s,i))return '请检查精力、原料和仓库余量';
      const gain=Math.min(capacity(s)-s.stock[id]-incoming(s)[id],id<2?3:1);
      pay(s,cost(s,id));s.stock[id]+=gain;s.charge--;
      return items[id]+' +'+gain;
    }
    case 'level': {
      const i=a.index,cost=price(s,i);
      if(s.levels[i]>=maxLevel(s)) return '已达当前等级上限';
      if(s.stock[5]<cost) return '还差 '+(cost-s.stock[5])+' 金币';
      s.stock[5]-=cost; s.levels[i]++;
      return jobs[i]+'已升到 '+s.levels[i]+' 级';
    }
    case 'build': {
      const p=project(s.phase);
      if(s.build) return '正在施工';
      if(!canPay(s,p.need)) return '工程物资还没备齐';
      pay(s,p.need); s.build=p.time;
      return p.name+'已开工';
    }
    case 'deliver': {
      if (s.orders[a.index]!==a.serial) return '这单已交付，请查看新委托';
      if (!canDeliver(s,a.index,false)) return '物资还没备齐';
      const gold=order(s,a.index).gold;
      deliver(s,a.index);
      return '委托已交付，金币 +'+gold;
    }
    case 'auto':
      if (s.phase<3) return '重建庄园后解锁';
      s.auto=!s.auto;
      return s.auto?'商队将自动交付富余物资':'已改为手动交付';
  }
}
export function load(raw:string|null,now:number):State {
  if(raw===null)return start(now);
  const s:State=JSON.parse(raw);
  const int=(n:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const list=(a:number[],count:number,lo=0,hi?:number)=>Array.isArray(a)&&a.length===count&&a.every(x=>int(x,lo,hi));
  if(!s||s.version!==2||!int(s.at)||!int(s.phase,0,1e7)||!int(s.seconds)||!int(s.build,0,project(s.phase).time)
    ||!list(s.stock,6)||!list(s.levels,3,1,maxLevel(s))||!list(s.jobs,crew.length,-1,2)||filled(s)>seats(s)
    ||s.jobs.some((job,i)=>i<3?job<0:job>=0&&s.phase<crew[i].unlock)
    ||!int(s.mode,0,4)||(!s.phase&&s.mode===3)||!int(s.method,0,s.phase?2:0)||!list(s.orders,2)
    ||typeof s.auto!=='boolean'||(s.auto&&s.phase<3)||!int(s.charge,0,6)||!int(s.rest,0,3)
    ||!Array.isArray(s.staff)||s.staff.length!==crew.length)throw Error('存档格式有误');
  const occupied=new Set<number>();
  s.staff.forEach((w,k)=>{
    if(!w||!int(w.roll,0,pools[k].length-1)||!int(w.bench,0,3)||!int(w.last,-1,12)
      ||![w.run,w.harvests,w.processed,w.bonus,w.boosts,w.until].every(n=>int(n))
      ||!int(w.carry,0,99)||!list(w.credit,4,0,4)||!list(w.returned,4)||!int(w.burst,0,3))throw Error('员工档案有误');
    const t=w.task;
    if(t===null)return;
    if(!t||s.jobs[k]<0||!int(t.item,0,s.phase?4:3)||!int(t.method,0,2)||!int(t.total,1,60000)
      ||!int(t.left,1,t.total)||!int(t.qty,1,t.item<2?6:2)||!int(t.refund,-1,3)
      ||typeof t.talent!=='boolean'||!Array.isArray(t.active)||!t.active.every(id=>profile(s,k).includes(id))
      ||(t.item>=2&&occupied.has(t.item)))throw Error('生产记录有误');
    occupied.add(t.item);
  });
  if(incoming(s).some((n,i)=>i<5&&s.stock[i]+n>capacity(s)))throw Error('仓库记录有误');
  s.at=Math.min(s.at,now);
  return s;
}

// The old workshop accrued effort without charging inputs. Reserve them once when
// moving that partial batch to the first worker on its site.
export function importValley(old:import('./legacy').State,workshopItem:number) {
  const s=start(old.at);
  s.stock=old.stock.slice();s.phase=old.phase;s.build=old.build;s.levels=old.levels.slice();
  s.mode=old.mode;s.orders=old.orders.slice();s.seconds=old.seconds;s.auto=old.auto;
  s.rest=old.rest;s.charge=old.charge;
  old.jobs.forEach((j,k)=>{s.jobs[k]=j;s.staff[k].bench=preferred(s,k);});
  old.work.forEach((work,i)=>{
    const k=s.jobs.indexOf(i),id=i<2?i:workshopItem;
    if(!work||k<0||id<0||s.stock[id]>=capacity(s)||!canPay(s,cost(s,id)))return;
    const t=preview(s,k,id);
    t.qty=Math.min(capacity(s)-s.stock[id],t.qty);
    t.left=Math.max(1,Math.ceil(t.total*(1-work/[20,25,25,25,40][id])));
    s.staff[k].task=t;pay(s,cost(s,id));
  });
  return s;
}
