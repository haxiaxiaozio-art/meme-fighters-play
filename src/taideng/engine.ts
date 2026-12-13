export const items = ['木材', '石料', '木板', '红砖', '修缮包', '金币'];
export const jobs = ['雾杉林', '灰脊矿坡', '水车工坊'];
export const crafts = ['按需加工', '木板', '红砖', '修缮包', '暂停加工'];
export const crew = [
  {name:'云木', art:'yunmu', job:0, cost:0, unlock:0, skill:'林木勘察'},
  {name:'石砚', art:'shiyan', job:1, cost:0, unlock:0, skill:'矿脉测绘'},
  {name:'木叶', art:'muye', job:2, cost:0, unlock:0, skill:'工坊修造'},
  {name:'顾仓', art:'gucang', job:2, cost:32, unlock:1, skill:'器材装配'},
  {name:'逐风', art:'zhufeng', job:0, cost:68, unlock:2, skill:'林间搬运'},
];
export const projects = [
  {name:'修复旧渡口', need:[0,0,3,2,0,0], time:12, unlock:'解锁修缮包，顾仓可加入工社', story:'先铺好码头，渡船才能把对岸的匠人接回来。', done:'第一艘渡船靠岸了。顾仓带来了修缮包的图纸。'},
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
export const saveKey='fuuhaku.taideng.valley.v1';
export function start(now:number) {
  return {version:1, at:now, stock:[6,4,0,0,0,12], phase:0, build:0, levels:[1,1,1], jobs:[0,1,2,-1,-1],
    work:[0,0,0], mode:0, orders:[0,0], auto:false, charge:6, rest:0, next:2, seconds:0};
}
export type State=ReturnType<typeof start>;
export function load(raw:string|null,now:number):State {
  if (raw===null) return start(now);
  const s:State=JSON.parse(raw);
  const int=(n:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const list=(a:number[],count:number,lo=0,hi?:number)=>Array.isArray(a)&&a.length===count&&a.every(x=>int(x,lo,hi));
  if (!s || s.version!==1 || !int(s.at) || !int(s.phase,0,1e7) || !int(s.seconds) || !int(s.build,0,project(s.phase).time)
      || !list(s.stock,6) || s.stock.slice(0,5).some(n=>n>capacity(s)) || !list(s.levels,3,1,maxLevel(s))
      || !list(s.jobs,5,-1,2) || s.jobs.some((job,i)=>i<3?job<0:job>=0&&s.phase<crew[i].unlock)
      || !list(s.work,3,0,49) || !int(s.mode,0,4) || (!s.phase&&s.mode===3) || !list(s.orders,2)
      || typeof s.auto!=='boolean' || (s.auto&&s.phase<3) || !int(s.charge,0,6) || !int(s.rest,0,3) || !int(s.next,2,3)) {
    throw Error('存档格式有误');
  }
  s.at=Math.min(s.at,now);
  return s;
}
export const capacity=(s:State)=>s.phase>=3?320:s.phase>=2?160:80;
export const maxLevel=(s:State)=>s.phase>=3?5:s.phase>=1?3:2;
export const price=(s:State,i:number)=>[0,16,42,90,160][s.levels[i]];
export const canPay=(s:State,cost:readonly number[])=>cost.every((n,i)=>s.stock[i]>=n);
const pay=(s:State,cost:readonly number[])=>cost.forEach((n,i)=>s.stock[i]-=n);
export const recipes=[[0,0],[0,0],[3,0],[0,3],[0,0,2,1]];
export const effort=[20,25,25,25,40];
export const yieldSize=[3,3,1,1,1];
export function power(s:State,site:number) {
  const workers=s.jobs.reduce((n,j,i)=>j===site?n+(crew[i].job===site?5:4):n,0);
  return Math.round(workers*(1+(s.levels[site]-1)*.5)*(s.phase>=4?1.2:1));
}
function reserves(s:State) {
  return s.build ? [0,0,0,0,0,0] : project(s.phase).need;
}
export function product(s:State,site:number) {
  if (site<2) return site;
  if (s.mode) return s.mode===4 ? -1 : s.mode+1;
  const target=reserves(s), cap=capacity(s);
  const other=5-s.next;
  const kit=s.phase>0&&s.stock[4]<target[4];
  // Protect the last boards and bricks if they are needed for the current project.
  if (kit&&canPay(s,recipes[4])) return 4;
  const options=[s.next,other].filter(i=>s.stock[i]<cap);
  const needed=options.filter(i=>s.stock[i]<target[i]+(kit?recipes[4][i]:0));
  if (needed.length) return needed.find(i=>canPay(s,recipes[i]))??needed[0];
  if (s.phase>0 && s.stock[4]<cap && s.stock[2]>=target[2]+2 && s.stock[3]>=target[3]+1 &&
      (s.stock[4]*2<=s.stock[2]-target[2] || !options.length)) return 4;
  return options.find(i=>canPay(s,recipes[i]))??options[0]??2;
}
export function status(s:State,site:number,id=product(s,site)) {
  if (id<0) return '已暂停';
  if (!power(s,site)) return '缺少人手';
  if (s.stock[id]>=capacity(s)) return '库存已满';
  const miss=recipes[id].findIndex((n,i)=>n>s.stock[i]);
  if (miss>=0) return '等待'+items[miss];
  return '';
}
export function remaining(s:State,site:number) {
  const id=product(s,site);
  if(status(s,site,id))return 0;
  return Math.max(1,Math.ceil((effort[id]-s.work[site])/power(s,site)));
}
function step(s:State,site:number) {
  const id=product(s,site);
  if (status(s,site,id)) return;
  s.work[site]+=power(s,site);
  while (s.work[site]>=effort[id]) {
    if (status(s,site,id)) break;
    s.work[site]-=effort[id];
    pay(s,recipes[id]);
    s.stock[id]=Math.min(capacity(s),s.stock[id]+yieldSize[id]);
    if (id===2||id===3) s.next=5-id;
  }
  s.work[site]=Math.min(s.work[site],effort[id]-1);
}
export function canDeliver(s:State,slot:number,protect:boolean) {
  const keep=reserves(s);
  return order(s,slot).need.every((n,i)=>!n || s.stock[i]>=n+(protect?keep[i]:0));
}
function deliver(s:State,slot:number) {
  const o=order(s,slot);
  pay(s,o.need);
  s.stock[5]+=o.gold;
  s.orders[slot]++;
}
// One deterministic second for active play and time away. No animation callbacks issue resources.
export function advance(s:State,now:number) {
  const elapsed=Math.floor((now-s.at)/1000);
  if (elapsed<1) return 0;
  const ticks=Math.min(offlineLimit,elapsed);
  s.at+=elapsed*1000;
  for (let t=0;t<ticks;t++) {
    s.seconds++;
    if (s.charge<6&&++s.rest===4) {s.charge++;s.rest=0;}
    for(let i=0;i<3;i++) step(s,i);
    if (s.auto && s.seconds%visitInterval===0) {
      for(let i=0;i<2;i++) if(s.stock[5]<purseTarget(s)&&canDeliver(s,i,true)) deliver(s,i);
    }
    if (s.build>0&&--s.build===0) {
      s.phase++;
      if(s.phase===3) s.auto=true;
    }
  }
  return ticks;
}
export type Action =
  | {kind:'assist'|'level'|'mode', index:number}
  | {kind:'deliver', index:number, serial:number}
  | {kind:'assign', worker:number,index:number}
  | {kind:'build'|'auto'};
export function act(s:State,a:Action):string {
  switch(a.kind) {
    case 'assign': {
      const c=crew[a.worker];
      if (!c || !jobs[a.index] || c.unlock>s.phase) return '伙伴还没到达';
      if (s.jobs[a.worker]===a.index) return '已在这里工作';
      const joining=s.jobs[a.worker]<0;
      if(joining&&s.stock[5]<c.cost) return '金币不足，先去交付委托';
      if(joining) s.stock[5]-=c.cost;
      s.jobs[a.worker]=a.index;
      return c.name+(joining?'加入工社，前往':'已调往')+jobs[a.index];
    }
    case 'mode':
      if (!crafts[a.index] || (!s.phase&&a.index===3)) return '修好渡口后解锁';
      s.mode=a.index;
      return '工坊已切换为'+crafts[a.index];
    case 'assist': {
      const i=a.index,id=product(s,i);
      if (!s.charge) return '精力恢复中';
      if(id<0) return '请先恢复加工';
      if(s.stock[id]>=capacity(s)) return '库存已满，先交付委托';
      if (!canPay(s,recipes[id])) return '原料不足，先到林区或矿坡帮工';
      const gain=Math.min(capacity(s)-s.stock[id],yieldSize[id]);
      pay(s,recipes[id]); s.stock[id]+=gain; s.charge--;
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
