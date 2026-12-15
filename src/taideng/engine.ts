export const items = ['木材', '石料', '木板', '红砖', '修缮包', '金币'];
export const jobs = ['雾杉林', '灰脊矿坡', '水车工坊', '露天手作台'];
export const crew = [
  {name:'云木',job:0,cost:14,unlock:1,skill:'识木',talent:'伐木产量 +20%'},
  {name:'石砚',job:1,cost:14,unlock:1,skill:'识矿',talent:'采石产量 +20%'},
  {name:'木叶',job:2,cost:18,unlock:1,skill:'快手',talent:'加工速度 +25%'},
  {name:'顾仓',job:2,cost:32,unlock:1,skill:'整批',talent:'同配方连续完成 5 批后提速 15%'},
  {name:'逐风',job:0,cost:68,unlock:3,skill:'应急',talent:'调岗后前 3 批提速 25%，冷却 120 秒'},
  {name:'砺火',job:2,cost:32,unlock:1,skill:'窑火',talent:'制砖速度 +25%'},
  {name:'秋禾',job:2,cost:32,unlock:1,skill:'巧装',talent:'装配速度 +25%'},
  {name:'泊川',job:2,cost:32,unlock:1,skill:'选材',talent:'锯木速度 +20%'},
  {name:'阿芜',job:0,cost:32,unlock:1,skill:'木纹眼',talent:'每批伐木多得 1 木材'},
];
export const candidates=[0,1,2,3,5,6,7,8,4];
export const signed=(s:State,k:number)=>s.jobs[k]!==-1;
export const resting=-2;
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
export const tasks=['伐木','采石','锯木板','烧红砖','装配修缮包'];
export const projects = [
  {name:'修复旧渡口', need:[0,0,3,2,0,0], time:12, unlock:'渡船靠岸，开放招聘，得 20 金币', story:'山洪冲垮了旧栈桥。砌稳砖、铺好板，过路船就能重新靠岸。', done:'渡口修得真结实，今早货船稳稳靠了岸。随信附上 20 金币工钱。船上来了几位帮手。岸边的水车还没转起来，不妨请人去林子里伐木，你去矿坡采石。'},
  {name:'修复水车工坊', need:[0,0,4,3,0,0], time:18, unlock:'可派人加工、切换锯法、装配修缮包', story:'水车的轮叶被冲散了。用露天手作台备好木板和红砖，先砌稳轮座，再装回水轮。', done:'听，水车又转起来了！先做一份带去桥头的修缮包吧。备好两块木板和一块红砖，就能交给帮手装配了。'},
  {name:'架起河谷桥', need:[0,0,8,5,3,30], time:30, unlock:'仓容翻倍，逐风可加入工社', story:'两岸只剩断墩。把河谷桥架稳，才能过河去修山坡庄园。', done:'河谷桥通了！推着满车货物走了一趟，桥面稳当得很。往后过桥就能上坡，咱们把山坡庄园也建起来吧。'},
  {name:'重建山坡庄园', need:[0,0,22,15,8,110], time:75, unlock:'解锁商队交单，工位可升至 5 级', story:'修好荒废的庄园，让商队有地方落脚。', done:'庄园又有炊烟了。商队愿意常驻，可以委托他们交付余货。'},
  {name:'点亮河谷钟楼', need:[0,0,55,35,25,280], time:150, unlock:'开启长夜灯会，全员效率提升 20%', story:'把灯送上最高的钟楼，晚归的人就能看见家。', done:'钟声沿山谷传开，河对岸也亮起了灯。往后每一盏灯，都为新的旅人指路。'},
];
export function project(phase:number) {
  if (phase < projects.length) return projects[phase];
  const n = phase - projects.length + 1;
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
  const tiers = s.phase>=3?3:s.phase?2:1;
  const [from,name,need,gold] = requests[(s.orders[slot]%tiers)*2+slot];
  return {from,name,need,gold:Math.floor(gold*(1+Math.max(0,s.phase-5)*.05))};
}
export const offlineLimit = 86400;
export const visitInterval = 90;
export const purseTarget = (s:State) => project(s.phase).need[5]+500;
export const saveKey='fuuhaku.taideng.valley.v4';
export const priorKey='fuuhaku.taideng.valley.v3';
export const previousKey='fuuhaku.taideng.valley.v2';
export const oldKey='fuuhaku.taideng.valley.v1';
type Batch={item:number,method:number,left:number,total:number,qty:number,active:Trait[],refund:number,talent:boolean};
function employee(roll:number){
  return {roll,recipe:0,remaining:0,task:null as Batch|null,last:-1,run:0,processed:0,harvests:0,carry:0,
    credit:[0,0,0,0],returned:[0,0,0,0],bonus:0,boosts:0,burst:0,until:0};
}
export function start(now:number,random=Math.random) {
  return {version:4,at:now,stock:[0,0,0,0,0,0],phase:0,build:0,levels:[1,1,1],
    jobs:crew.map(()=>-1),staff:pools.map(options=>employee(Math.floor(random()*options.length))),
    method:0,orders:[0,0],auto:false,seconds:0};
}
export type State=ReturnType<typeof start>;
export const capacity=(s:State)=>s.phase>=4?320:s.phase>=3?160:80;
export const maxLevel=(s:State)=>s.phase>=4?5:s.phase>=1?3:2;
export const price=(s:State,i:number)=>[0,16,42,90,160][s.levels[i]];
export const canPay=(s:State,cost:readonly number[])=>cost.every((n,i)=>s.stock[i]>=n);
const pay=(s:State,cost:readonly number[])=>cost.forEach((n,i)=>s.stock[i]-=n);
export const applicants=(s:State)=>candidates.filter(k=>s.phase>=crew[k].unlock&&!signed(s,k));
export const profile=(s:State,k:number)=>pools[k][s.staff[k].roll];
export const seats=(s:State)=>s.phase<3?5:s.phase===3?7:9;
export const filled=(s:State)=>s.jobs.filter(j=>j!==-1).length;
export const millOpen=(s:State)=>s.phase>=2;
export const worksite=(s:State,id:number)=>id<2?id:millOpen(s)?2:3;
export const cost=(s:State,id:number)=>[[],[],[millOpen(s)?methods[s.method].wood:3],[0,3],[0,0,2,1]][id];
export const baseTime=(s:State,id:number)=>[6,7,s.phase?methods[s.method].time:5,s.phase?15:5,20][id];
export const handCost=(s:State,id:number)=>id===2?[millOpen(s)?4:3]:cost(s,id);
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
  const rate=(1+(s.levels[raw?id:2]-1)*.5)*(s.phase>=5?1.2:1)*talentRate*speed/100;
  const total=Math.ceil(time*1000/rate);
  return {item:id,method:s.method,left:total,total,qty,active,refund,talent:talentRate>1||gathers||bonus};
}
// Only a player's finite, explicit order may open a batch.
function openBatches(s:State){
  const pending=incoming(s),cap=capacity(s);
  for(const [k,w] of s.staff.entries()){
    if(s.jobs[k]<0||w.task||!w.remaining)continue;
    const id=w.recipe,space=cap-s.stock[id]-pending[id];
    if((id>=2&&!millOpen(s))||space<=0||!canPay(s,cost(s,id))||(id>=2&&pending[id]>0))continue;
    const t=preview(s,k,id);
    pay(s,cost(s,id));w.task=t;w.remaining--;
    t.qty=Math.min(space,t.qty);pending[id]+=t.qty;
    if(w.burst)w.burst--;
  }
}
function recordWork(w:State['staff'][number],k:number,t:Batch){
  const id=t.item,key=recipeKey(id,t.method);
  if(id<2){
    const extra=(k===id?20:0)+(t.active.includes('P02')||t.active.includes('P03')?15:0);
    w.carry=(w.carry+3*extra)%100;w.harvests++;
  }else w.processed++;
  w.run=w.last===key?w.run+1:1;w.last=key;
  if(k===3&&t.talent)w.boosts++;
  if((t.active.includes('P06')&&t.qty>1)||(t.active.includes('P04')&&t.qty>3))w.bonus++;
}

function finish(s:State,k:number){
  const w=s.staff[k],t=w.task!;
  s.stock[t.item]+=t.qty;
  recordWork(w,k,t);
  const r=t.refund;
  if(r>=0){
    w.credit[r]+=r===0?methods[t.method].wood:r===1?3:r===2?2:1;
    const n=Math.min(Math.floor(w.credit[r]/5),capacity(s)-s.stock[r]-incoming(s)[r]);
    w.returned[r]+=n;s.stock[r]+=n;w.credit[r]%=5;
  }
  w.task=null;
  if(!w.remaining)s.jobs[k]=resting;
}
export function current(s:State,i:number){
  return s.staff.find(w=>w.task&&Math.min(w.task.item,2)===i)?.task??null;
}
export function status(s:State,site:number) {
  if(current(s,site))return '';
  const k=s.jobs.indexOf(site);
  if(k<0)return '亲手劳作';
  return orderStatus(s,k);
}
export function orderStatus(s:State,k:number){
  const id=s.staff[k].recipe;
  if(id>=2&&!millOpen(s))return '等待工坊竣工';
  if(s.stock[id]+incoming(s)[id]>=capacity(s))return '库存已满';
  if(id>=2&&s.staff.some(w=>w.task?.item===id))return '等待工位';
  const miss=cost(s,id).findIndex((n,i)=>n>s.stock[i]);
  return miss>=0?'等待'+items[miss]:'准备中';
}
export function remaining(s:State,site:number){
  const t=current(s,site);
  return t?Math.ceil(t.left/1000):0;
}
function tick(s:State) {
  s.seconds++;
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
  }
}
export function advance(s:State,now:number) {
  const elapsed=Math.floor((now-s.at)/1000);
  if(elapsed<1)return 0;
  const ticks=Math.min(offlineLimit,elapsed);s.at+=elapsed*1000;
  if(!s.build&&!s.auto&&!s.jobs.some(j=>j>=0)&&!s.staff.some(w=>w.task))s.seconds+=ticks;
  else for(let n=0;n<ticks;n++)tick(s);
  return ticks;
}
export function eta(s:State,changes?:(copy:State)=>void){
  const copy=structuredClone(s);
  changes?.(copy);
  const target=project(copy.phase).need.slice(0,5);
  if(canPay(copy,target))return 0;
  for(let n=0;n<=900;n++){
    if(canPay(copy,target))return n;
    if(!copy.staff.some(w=>w.task||w.remaining))break;
    tick(copy);
    if(!copy.staff.some(w=>w.task)&&!canPay(copy,target)&&!copy.staff.some(w=>w.remaining&&
       copy.stock[w.recipe]<capacity(copy)&&canPay(copy,cost(copy,w.recipe))))break;
  }
  return null;
}
export const preferred=(s:State,k:number)=>k===3&&profile(s,k).includes('P26')?3:[0,1,2,2,0,3,4,2,0][k];
function startShift(s:State,k:number,w:State['staff'][number],site:number){
  if(k===4&&w.last>=0&&Math.min(w.last%5,2)!==site&&s.seconds>=w.until){
    w.burst=3;w.until=s.seconds+120;
  }
}
// Sum consecutive batches using the same fractional yield and trait counters as production.
// Inputs, waiting for a station, and warehouse space are separate constraints.
export function shiftEstimate(s:State,k:number,id:number,count:number){
  const trial={...s,staff:s.staff.slice()};
  const w={...s.staff[k]};
  trial.staff[k]=w;
  startShift(s,k,w,Math.min(id,2));
  let qty=0,ms=0;
  const first=preview(trial,k,id);
  for(let i=0;i<count;i++){
    const t=i===0?first:preview(trial,k,id);
    qty+=t.qty;ms+=t.total;
    if(w.burst)w.burst--;
    recordWork(w,k,t);
  }
  return {qty,seconds:Math.ceil(ms/1000),first};
}

// A small, optional target inside the real construction bill. Only paid batches
// count toward materials. Unpaid orders can wait without hiding a shortage.
export function openingPlan(s:State){
  if(s.phase>2||s.build||canPay(s,project(s.phase).need))return null;
  const kit=s.phase===2;
  if(kit&&s.stock[4])return null;
  const pending=incoming(s);
  const inAssembly=kit&&pending[4]>0;
  const bill=kit?cost(s,4):project(s.phase).need;
  const missing=(id:number)=>inAssembly?0:Math.max(0,bill[id]-s.stock[id]-pending[id]);
  const parts=[missing(2),missing(3)];
  const raw=parts.map((n,i)=>Math.max(0,n*handCost(s,i+2)[i]-s.stock[i]-pending[i]));
  const ordered=(id:number)=>s.staff.some(w=>w.recipe===id&&(w.task||w.remaining));
  const canAssemble=kit&&!inAssembly&&canPay(s,bill);
  const step=inAssembly?-1:canAssemble?4:[0,1].find(i=>raw[i]>0&&!ordered(i))??
    [2,3].find(i=>parts[i-2]>0&&canPay(s,handCost(s,i))&&!ordered(i))??
    raw.findIndex(n=>n>0);
  return {kit,inAssembly,bill,parts,raw,step,ordered,pending};
}
export function openingJob(s:State,k:number){
  const goal=openingPlan(s);
  if(!goal||!s.phase||goal.inAssembly)return null;
  const {kit,parts,step,ordered,pending}=goal;
  if(step===4&&!ordered(4))return {item:4,count:1};
  // Give craftspeople the chance to work as soon as their first input arrives.
  const specialty=preferred(s,k);
  const need=parts.map((n,i)=>Math.max(0,n*cost(s,i+2)[i]-s.stock[i]-pending[i]));
  const inputs=[0,1].filter(i=>need[i]&&!ordered(i));
  const crafts=[2,3].filter(i=>kit&&parts[i-2]&&!ordered(i)&&canPay(s,cost(s,i)));
  if(crafts.includes(specialty))return {item:specialty,count:parts[specialty-2]};
  if(inputs.length){
    const item=inputs.includes(specialty)?specialty:inputs[0];
    let count=1;
    while(count<20&&shiftEstimate(s,k,item,count).qty<need[item])count++;
    return {item,count};
  }
  const item=crafts[0];
  return item===undefined?null:{item,count:parts[item-2]};
}

// A quote never reserves stock, signs a contract or creates an order.
export function budget(s:State,change=0){
  const bridge=s.phase===1||s.phase===2&&!s.build;
  const target=bridge?projects[2].need[5]:s.build?0:project(s.phase).need[5];
  const balance=s.stock[5]+change;
  return {balance,bridge,target,short:Math.max(0,target-balance),free:Math.max(0,balance-target)};
}
export function upgradeQuote(s:State,site:number){
  const left=plan(s).left;
  const saving=(item:number)=>baseTime(s,item)*left[item];
  const item=site===2?[2,3,4].reduce((a,b)=>saving(b)>saving(a)?b:a):site;
  const rate=1+(s.levels[site]-1)*.5;
  const seconds=baseTime(s,item)/(s.phase>=5?1.2:1);
  return {item,before:seconds/rate,after:seconds/(rate+.5)};
}
export function tradeQuote(s:State,slot:number){
  const request=order(s,slot),funds=budget(s,request.gold);
  const missing=request.need.map((n,i)=>Math.max(0,n-s.stock[i]));
  if(missing.some(Boolean))return {funds,missing,loss:[]};
  const left=plan(s).left;
  const after=plan({...s,stock:s.stock.map((n,i)=>n-request.need[i])}).left;
  return {funds,missing,loss:after.slice(0,5).map((n,i)=>Math.max(0,n-left[i]))};
}
// Trial shifts compare the same task, method and site level, with no waiting.
export function trialShift(s:State,k:number,item:number,count:number){
  const {qty,seconds,first}=shiftEstimate(s,k,item,count);
  const rate=(1+(s.levels[Math.min(item,2)]-1)*.5)*(s.phase>=5?1.2:1);
  const baseSeconds=Math.ceil(Math.ceil(baseTime(s,item)*1000/rate)*count/1000);
  const refund=first.refund;
  const returned=refund<0?0:Math.floor((s.staff[k].credit[refund]+cost(s,item)[refund]*count)/5);
  return {first,qty,seconds,baseSeconds,baseQty:count*(item<2?3:1),refund,returned};
}
export function bridgeJob(s:State,k:number){
  if(s.phase!==2||s.build||!s.stock[4])return null;
  const {left}=plan(s);
  const available=[0,1,2,3,4].filter(id=>left[id]>0&&
    !s.staff.some(w=>w.recipe===id&&(w.task||w.remaining)));
  const usable=available.filter(i=>canPay(s,cost(s,i)));
  const best=preferred(s,k);
  // A specialist can get ready for the supply shift of a second worker.
  const supply=best-2;
  const paired=(best===2||best===3)&&available.includes(best)&&s.staff.some((w,i)=>
    i!==k&&(s.jobs[i]===supply||(s.jobs[i]===resting&&crew[i].job===supply)));
  const item=usable.includes(best)||paired?best:usable.find(i=>i>=2)??usable[0];
  if(item===undefined)return null;
  let count=1;
  while(count<20&&shiftEstimate(s,k,item,count).qty<left[item])count++;
  return {item,count};
}
export type Action =
  | {kind:'hire'|'stop',worker:number}
  | {kind:'manual',item:number}
  | {kind:'level'|'method',index:number}
  | {kind:'deliver',index:number,serial:number}
  | {kind:'assign',worker:number,item:number,count:number}
  | {kind:'build'|'auto'}
  | {kind:'refresh',worker:number,roll:number};
export function manualReason(s:State,id:number) {
  if(!Number.isInteger(id)||id<0||id>4||(!millOpen(s)&&id===4))return '修好水车工坊后开放';
  if(s.stock[id]+incoming(s)[id]>=capacity(s))return '库存已满';
  const inputs=handCost(s,id),miss=inputs.findIndex((n,i)=>n>s.stock[i]);
  return miss<0?'':'还缺 '+(inputs[miss]-s.stock[miss])+' '+items[miss];
}
export function act(s:State,a:Action,random=Math.random):string {
  switch(a.kind){
    case 'hire':{
      const k=a.worker,c=crew[k];
      if(!applicants(s).includes(k))return '当前无法签约';
      if(filled(s)>=seats(s))return '工社名额已满';
      if(s.stock[5]<c.cost)return '金币不足，先去交付委托';
      s.stock[5]-=c.cost;
      s.staff[k].recipe=preferred(s,k);
      s.jobs[k]=resting;
      return c.name+'已签约，请安排工位';
    }
    case 'assign':{
      const k=a.worker,c=crew[k],w=s.staff[k];
      if(!c||!signed(s,k))return '请先签约';
      if(a.item>=2&&!millOpen(s))return '修好水车工坊后才能派人加工';
      if(!Number.isInteger(a.item)||!tasks[a.item]||
         !Number.isInteger(a.count)||a.count<1||a.count>99)return '请选择工种和批数';
      if(w.task||w.remaining)return '请先收工';
      const site=Math.min(a.item,2);
      startShift(s,k,w,site);
      w.recipe=a.item;w.remaining=a.count;s.jobs[k]=site;
      return c.name+' · '+tasks[a.item]+' '+a.count+' 批';
    }
    case 'stop':{
      const k=a.worker,w=s.staff[k];
      if(!w||s.jobs[k]<0)return '暂无派工';
      w.remaining=0;
      if(!w.task)s.jobs[k]=resting;
      return crew[k].name+(w.task?'做完这批就收工':'已收工');
    }
    case 'refresh':{
      const k=a.worker,w=s.staff[k];
      if(!applicants(s).includes(k)||pools[k].length<2||w.roll!==a.roll)return '候选已变化';
      if(s.stock[5]<5)return '刷新需要 5 金币';
      w.roll=(w.roll+1+Math.floor(random()*(pools[k].length-1)))%pools[k].length;
      s.stock[5]-=5;return '已更新'+crew[k].name+'的候选词条';
    }
    case 'method':
      if(!millOpen(s)||!methods[a.index])return '修好水车工坊后解锁';
      s.method=a.index;return '下批木板采用'+methods[a.index].name;
    case 'manual':{
      const id=a.item,reason=manualReason(s,id);
      if(reason)return reason;
      const gain=Math.min(capacity(s)-s.stock[id]-incoming(s)[id],id<2?3:1);
      pay(s,handCost(s,id));s.stock[id]+=gain;
      return items[id]+' +'+gain;
    }
    case 'level': {
      if(!Number.isInteger(a.index)||a.index<0||a.index>=s.levels.length)return '这个工位不能升级';
      if(a.index===2&&!millOpen(s))return '修好水车工坊后才能升级';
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
      if (s.phase<4) return '重建庄园后解锁';
      s.auto=!s.auto;
      return s.auto?'商队将自动交付富余物资':'已改为手动交付';
  }
}
export function load(raw:string|null,now:number):State {
  if(raw===null)return start(now);
  const s:State=JSON.parse(raw);
  const int=(n:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const list=(a:number[],count:number,lo=0,hi?:number)=>Array.isArray(a)&&a.length===count&&a.every(x=>int(x,lo,hi));
  if(!s||s.version!==4||!int(s.at)||!int(s.phase,0,1e7)||!int(s.seconds)||!int(s.build,0,project(s.phase).time)
    ||!list(s.stock,6)||!list(s.levels,3,1,maxLevel(s))||!list(s.jobs,crew.length,resting,2)||filled(s)>seats(s)
    ||s.jobs.some((job,i)=>job!==-1&&i>=3&&s.phase<crew[i].unlock)
    ||!int(s.method,0,s.phase?2:0)||!list(s.orders,2)
    ||typeof s.auto!=='boolean'||(s.auto&&s.phase<4)
    ||!Array.isArray(s.staff)||s.staff.length!==crew.length)throw Error('存档格式有误');
  const occupied=new Set<number>();
  s.staff.forEach((w,k)=>{
    if(!w||!int(w.roll,0,pools[k].length-1)||!int(w.recipe,0,4)||!int(w.remaining,0,99)||!int(w.last,-1,12)
      ||![w.run,w.harvests,w.processed,w.bonus,w.boosts,w.until].every(n=>int(n))
      ||!int(w.carry,0,99)||!list(w.credit,4,0,4)||!list(w.returned,4)||!int(w.burst,0,3))throw Error('员工档案有误');
    const t=w.task;
    if(s.jobs[k]>=0?(!w.remaining&&!t)||s.jobs[k]!==Math.min(w.recipe,2)||(!s.phase&&w.recipe===4):w.remaining||t)throw Error('派工记录有误');
    if(t===null)return;
    if(!t||!signed(s,k)||w.recipe!==t.item||!int(t.item,0,s.phase?4:3)||!int(t.method,0,2)||!int(t.total,1,60000)
      ||!int(t.left,1,t.total)||!int(t.qty,1,t.item<2?6:2)||!int(t.refund,-1,3)
      ||typeof t.talent!=='boolean'||!Array.isArray(t.active)||!t.active.every(id=>profile(s,k).includes(id))
      ||(t.item>=2&&occupied.has(t.item)))throw Error('生产记录有误');
    occupied.add(t.item);
  });
  if(incoming(s).some((n,i)=>i<5&&s.stock[i]+n>capacity(s)))throw Error('仓库记录有误');
  s.at=Math.min(s.at,now);
  return s;
}

// Before the independent mill, phase 1 represented the bridge. Only an
// already funded bridge or a later milestone grants the mill retrospectively.
function priorPhase(phase:number,build:number){
  if(!Number.isSafeInteger(phase)||phase<0||!Number.isSafeInteger(build)||build<0)throw Error('旧工程记录有误');
  return phase>1||phase===1&&build>0?phase+1:phase;
}
export function importManual(raw:string,now:number):State{
  const old=JSON.parse(raw);
  if(old?.version!==3)throw Error('旧存档格式有误');
  old.phase=priorPhase(old.phase,old.build);
  old.version=4;
  return load(JSON.stringify(old),now);
}

// The old workshop accrued effort without charging inputs. Reserve them once when
// moving that partial batch to the first worker on its site.
export function importValley(old:import('./legacy').State,workshopItem:number) {
  const s=start(old.at);
  s.stock=old.stock.slice();s.phase=priorPhase(old.phase,old.build);s.build=old.build;s.levels=old.levels.slice();
  s.orders=old.orders.slice();s.seconds=old.seconds;s.auto=old.auto;
  old.jobs.forEach((j,k)=>{if(j>=0){s.jobs[k]=resting;s.staff[k].recipe=preferred(s,k);}});
  old.work.forEach((work,i)=>{
    const k=old.jobs.indexOf(i),id=i<2?i:workshopItem;
    if(!work||k<0||id<0||s.stock[id]>=capacity(s)||!canPay(s,cost(s,id)))return;
    const t=preview(s,k,id);
    t.qty=Math.min(capacity(s)-s.stock[id],t.qty);
    t.left=Math.max(1,Math.ceil(t.total*(1-work/[20,25,25,25,40][id])));
    s.jobs[k]=i;s.staff[k].recipe=id;s.staff[k].task=t;pay(s,cost(s,id));
  });
  return s;
}

// Retain existing employees and any paid batch, never convert a former automatic
// assignment into a new order. The original key remains untouched.
export function importPrevious(raw:string,now:number):State {
  const old=JSON.parse(raw);
  if(old?.version!==2||old.jobs?.length!==crew.length||!Array.isArray(old.staff)||
     old.staff.length!==crew.length)throw Error('旧存档格式有误');
  const s=start(now);
  s.stock=old.stock;s.at=old.at;s.phase=priorPhase(old.phase,old.build);s.build=old.build;s.levels=old.levels;
  s.method=old.method;s.orders=old.orders;s.seconds=old.seconds;s.auto=old.auto;
  s.staff.forEach((_,k)=>{
    const w=old.staff[k],job=old.jobs[k];
    if(!Number.isInteger(job)||job<(k<3?0:-1)||job>2||job<0&&w.task)throw Error('旧分工记录有误');
    s.staff[k]={...w,remaining:0,recipe:w.task?.item??preferred(s,k)};
    s.jobs[k]=job<0?-1:w.task?Math.min(w.task.item,2):resting;
  });
  return load(JSON.stringify(s),now);
}
