import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const source=await readFile(new URL('../src/taideng/engine.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {budget,trialShift,bridgeJob,tradeQuote,upgradeQuote,openingPlan,openingJob,shiftEstimate,importManual,millOpen,worksite,start,advance,act,load,canPay,project,canDeliver,capacity,purseTarget,remaining,plan,profile,preview,eta,importValley,incoming,manualReason,resting,importPrevious,applicants,filled,order,orderStatus}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));

const hand=(s,item,n=1)=>{
  for(let i=0;i<n;i++){
    assert.equal(manualReason(s,item),'');
    act(s,{kind:'manual',item});
  }
};
const hire=(s,worker)=>act(s,{kind:'hire',worker});
const assign=(s,worker,item,count)=>act(s,{kind:'assign',worker,item,count});
function ferry(){
  const s=start(0,()=>0);
  hand(s,0,3);hand(s,1,2);hand(s,2,3);hand(s,3,2);
  assert.deepEqual(s.stock,[0,0,3,2,0,0]);
  act(s,{kind:'build'});advance(s,12000);
  assert.equal(s.phase,1);
  assert.deepEqual(s.stock,[0,0,0,0,0,20]);
  return s;
}

function beginWorkshop(s){
  hand(s,0,4);hand(s,1,3);hand(s,2,4);hand(s,3,3);
  act(s,{kind:'build'});
  assert.equal(s.build,18);
}
function workshop(){
  const s=ferry();
  beginWorkshop(s);advance(s,30000);
  assert.equal(s.phase,2);
  assert.deepEqual(s.stock,[0,0,0,0,0,20]);
  return s;
}

test('A trial uses the real crew, methods and streaks without committing a hire or work',()=>{
  const s=workshop(),before=structuredClone(s);
  const wood=trialShift(s,0,0,3);
  assert.deepEqual([wood.qty,wood.baseQty,wood.seconds,wood.baseSeconds],[12,9,18,18]);
  assert.equal(trialShift(s,2,2,3).seconds,26);
  assert.equal(trialShift(s,3,2,5).returned,4);
  const negative=trialShift(s,3,4,3);
  assert.ok(negative.seconds>negative.baseSeconds);
  assert.deepEqual(s,before);
  s.stock[5]=32;s.stock[0]=40;
  const q=trialShift(s,3,2,10);
  hire(s,3);hire(s,3);
  assert.equal(s.stock[5],0);
  advance(s,90000);
  assert.equal(s.jobs[3],resting);
  assert.equal(s.stock[2],0);
  assign(s,3,2,10);
  advance(s,90000+(q.seconds-1)*1000);
  assert.equal(s.stock[2],9);
  advance(s,90000+q.seconds*1000);
  assert.equal(s.stock[2],q.qty);
  assert.equal(s.stock[0],q.returned);
  assert.equal(s.jobs[3],resting);
});

test('Hiring, upgrading and delivering can be compared to the same bridge budget',()=>{
  const s=workshop();hire(s,0);
  s.stock[4]=1;
  assert.deepEqual(tradeQuote(s,0).missing,[9,0,0,0,0,0]);
  hand(s,0,3);hand(s,1,3);
  for(const index of [0,1]){
    const quote=tradeQuote(s,index);
    act(s,{kind:'deliver',index,serial:0});
    assert.deepEqual(budget(s),quote.funds);
  }
  const before=structuredClone(s);
  assert.equal(budget(s).short,5);
  assert.equal(budget(s,-18).short,23);
  assert.equal(budget(s,-16).short,21);
  assert.deepEqual(upgradeQuote(s,2),{item:2,before:12,after:8});
  assert.deepEqual(s,before);
  hire(s,2);
  assert.equal(s.stock[5],7);
  s.stock[0]=12;s.stock[2]=2;
  const trade=tradeQuote(s,0);
  assert.deepEqual(trade.loss,[20,0,2,0,0]);
  assert.equal(trade.funds.free,2);
  assert.equal(s.stock[2],2);
  act(s,{kind:'deliver',index:0,serial:1});
  assert.equal(s.stock[5],32);
  assert.deepEqual(budget(s),trade.funds);
  s.stock[2]=12;
  assert.equal(upgradeQuote(s,2).item,3);
});

test('Bridge suggestions use available stock and avoid duplicate orders, even before the first tick',()=>{
  const s=workshop();
  assert.equal(bridgeJob(s,0),null);
  hire(s,0);s.stock[4]=1;
  assert.deepEqual(bridgeJob(s,0),{item:0,count:12});
  assign(s,0,0,12);
  assert.deepEqual(bridgeJob(s,1),{item:1,count:6});
  assert.deepEqual(bridgeJob(s,2),{item:2,count:12});
  advance(s,102000);
  assert.equal(s.stock[0],48);
  assert.deepEqual(bridgeJob(s,2),{item:2,count:12});
  s.stock=[0,0,8,5,3,30];
  assert.equal(bridgeJob(s,2),null);
  act(s,{kind:'build'});
  assert.equal(budget(s).target,0);
  assert.equal(bridgeJob(s,2),null);
});

test('The opening guide splits the mill bill, leaves hiring optional, and counts the first kit toward the bridge',()=>{
  const blank=start(0);
  assert.deepEqual(openingPlan(blank).raw,[9,6]);
  assert.equal(openingJob(blank,0),null);
  const s=ferry(),before=structuredClone(s);
  assert.deepEqual(openingJob(s,0),{item:0,count:3});
  assert.deepEqual(openingJob(s,1),{item:1,count:3});
  assert.deepEqual(shiftEstimate(s,0,0,3),{qty:12,seconds:18,first:preview(s,0,0)});
  assert.deepEqual(s,before);
  hire(s,0);assign(s,0,0,3);
  assert.equal(openingPlan(s).step,1);
  hand(s,1,3);hand(s,3,3);
  advance(s,30000);
  assert.equal(s.stock[0],12);assert.equal(openingPlan(s).step,2);
  hand(s,2,4);
  assert.equal(openingPlan(s),null);
  act(s,{kind:'build'});assert.equal(openingPlan(s),null);
  advance(s,48000);
  assert.deepEqual(openingPlan(s).raw,[8,3]);
  assert.deepEqual(openingJob(s,0),{item:0,count:2});
  assign(s,0,0,2);hand(s,1);hand(s,3);
  advance(s,60000);
  assert.deepEqual(openingJob(s,0),{item:2,count:2});
  assign(s,0,2,2);advance(s,84000);
  assert.deepEqual(openingJob(s,0),{item:4,count:1});
  assign(s,0,4,1);advance(s,85000);
  const resumed=load(JSON.stringify(s),85000);
  assert.ok(openingPlan(resumed).inAssembly);
  assert.deepEqual(openingPlan(resumed).raw,[0,0]);
  assert.equal(openingJob(resumed,0),null);
  advance(resumed,600000);
  assert.equal(openingPlan(resumed),null);
  assert.equal(resumed.jobs[0],resting);
  assert.deepEqual(resumed.stock,[0,0,0,0,1,6]);
  assert.deepEqual(plan(resumed).left,[48,21,12,7,2,24]);
});

test('Three early orders fund a second hire and leave the bridge fee intact',()=>{
  const s=workshop();
  hire(s,0);
  hand(s,0,3);hand(s,1);hand(s,2,2);hand(s,3);hand(s,4);
  const deliver=index=>act(s,{kind:'deliver',index,serial:s.orders[index]});
  hand(s,0,3);hand(s,1,3);deliver(0);deliver(1);
  assert.equal(s.stock[5],25);
  hire(s,2);
  assert.equal(s.stock[5],7);
  hand(s,0,7);hand(s,2,2);deliver(0);
  assert.equal(filled(s),2);
  assert.equal(s.stock[5],32);
  assert.deepEqual(plan(s).left,[46,21,12,7,2,0]);
});

test('First kit uses the selected method for staff and a fixed saw cost for manual work',()=>{
  const s=workshop();
  hire(s,2);hand(s,0,2);hand(s,1);
  act(s,{kind:'method',index:1});
  assert.deepEqual(openingPlan(s).raw,[2,0]);
  assert.deepEqual(openingJob(s,0),{item:0,count:1});
  act(s,{kind:'method',index:2});
  assert.deepEqual(openingPlan(s).raw,[2,0]);
  assert.deepEqual(openingJob(s,2),{item:2,count:2});
  assign(s,2,2,2);advance(s,43000);
  assert.deepEqual(openingPlan(s).parts,[0,1]);
  assert.equal(openingPlan(s).step,3);
  hand(s,3);advance(s,54000);hand(s,4);
  assert.equal(openingPlan(s),null);assert.equal(s.stock[4],1);
});

test('Shift estimates use real carry, specialty, every-fifth and speed changes without advancing a save',()=>{
  for(const [k,item,roll] of [[0,0,0],[1,1,0],[3,2,2],[8,0,0],[4,1,0],[2,4,0]]){
    const s=workshop();
    s.phase=3;s.stock=[80,80,70,70,0,200];s.staff[k].roll=roll;
    hire(s,k);
    if(k===4)s.staff[k].last=0;
    const before=structuredClone(s);
    const {qty,seconds}=shiftEstimate(s,k,item,10);
    assert.deepEqual(s,before);
    assign(s,k,item,10);advance(s,s.at+(seconds-1)*1000);
    assert.notEqual(s.jobs[k],resting);
    advance(s,s.at+1000);
    assert.equal(s.jobs[k],resting);assert.equal(s.stock[item]-before.stock[item],qty);
  }
});

test('Ferry opens hiring, only the finished watermill opens employee processing and kits',()=>{
  assert.equal(worksite(start(0),2),3);
  const s=ferry();
  assert.equal(project(s.phase).name,'修复水车工坊');
  assert.deepEqual(plan(s).left,[12,9,4,3,0,0]);
  s.stock[5]+=30;hire(s,2);
  function locked(state){
    assert.equal(millOpen(state),false);
    assert.equal(worksite(state,3),3);
    const before=structuredClone(state);
    for(const item of [2,3,4])assign(state,2,item,3);
    act(state,{kind:'level',index:2});
    act(state,{kind:'method',index:1});
    assert.match(act(state,{kind:'manual',item:4}),/水车工坊/);
    assert.deepEqual(state,before);
  }
  locked(s);beginWorkshop(s);locked(s);
  advance(s,29000);locked(s);
  const saved=load(JSON.stringify(s),30000);
  assert.equal(saved.build,1);advance(saved,30000);
  assert.equal(millOpen(saved),true);assert.equal(worksite(saved,2),2);
  assert.equal(project(saved.phase).name,'架起河谷桥');
  act(saved,{kind:'method',index:1});assert.equal(saved.method,1);
  act(saved,{kind:'level',index:2});assert.equal(saved.levels[2],2);
  hand(saved,0,3);hand(saved,1);hand(saved,2,2);hand(saved,3);
  assign(saved,2,4,1);advance(saved,70000);
  assert.equal(saved.stock[4],1);assert.equal(saved.jobs[2],resting);
});

test('v3 bridge funds, rewards and later stages survive, while unstarted bridges require a mill',()=>{
  for(const [phase,build,next] of [[0,5,0],[1,0,1],[1,27,2],[2,0,3],[3,73,4],[4,0,5],[11,130,12]]){
    const old={...start(0),phase,build,version:3,auto:phase>=3};
    const copy=importManual(JSON.stringify(old),0);
    assert.deepEqual(copy,{...old,phase:next,version:4});
    if(build===27){
      advance(copy,27000);
      assert.equal(copy.phase,3);assert.deepEqual(copy.stock,old.stock);
    }
    if(phase===0){
      advance(copy,60000);assert.equal(copy.phase,1);assert.equal(copy.stock[5],20);
    }
  }
});

test('A prepaid v3 craft finishes once. Further batches wait for construction',()=>{
  const old=workshop();
  hire(old,2);hand(old,0,4);assign(old,2,2,3);advance(old,31000);
  const copy=importManual(JSON.stringify({...old,version:3,phase:1}),31000);
  advance(copy,151000);
  assert.equal(copy.stock[2],1);assert.equal(copy.staff[2].remaining,2);
  assert.equal(orderStatus(copy,2),'等待工坊竣工');
  beginWorkshop(copy);advance(copy,240000);
  assert.equal(copy.stock[2],3);assert.equal(copy.jobs[2],resting);
  assert.equal(copy.staff[2].processed,3);
});

test('Empty hands: time alone never makes goods, hires, money, or any offline reward',()=>{
  const s=start(0);
  assert.equal(filled(s),0);
  assert.deepEqual(applicants(s),[]);
  assert.deepEqual(s.stock,[0,0,0,0,0,0]);
  for(const k of [0,1,2,3,4]){hire(s,k);assign(s,k,k,5)}
  for(const item of [2,3,4,5,-1])act(s,{kind:'manual',item});
  advance(s,600000);
  const resumed=load(JSON.stringify(s),100000000);
  assert.equal(advance(resumed,100000000),86400);
  assert.equal(advance(resumed,100000000),0);
  assert.deepEqual(resumed.stock,[0,0,0,0,0,0]);
  assert.ok(resumed.jobs.every(j=>j===-1));
  assert.ok(resumed.staff.every(w=>w.task===null&&!w.remaining));
  hand(s,0,12);hand(s,1,4);
  advance(s,8400000);
  assert.deepEqual(s.stock,[36,12,0,0,0,0]);
});

test('Players can earn coins, build through the first festival entirely by hand, and keep the caravan off',()=>{
  const s=start(0);
  function make(i,n){
    while(s.stock[i]<n){
      if(i===2)make(0,millOpen(s)?4:3);
      if(i===3)make(1,3);
      if(i===4){make(2,2);make(3,1)}
      hand(s,i);
    }
  }
  for(let phase=0;phase<6;phase++){
    const p=project(phase);
    while(s.stock[5]<p.need[5]){
      const req=order(s,0);
      make(2,req.need[2]);make(0,req.need[0]);
      act(s,{kind:'deliver',index:0,serial:s.orders[0]});
    }
    for(const id of [4,3,2])make(id,p.need[id]);
    assert.ok(canPay(s,p.need));
    act(s,{kind:'build'});const locked=structuredClone(s);act(s,{kind:'build'});
    assert.deepEqual(s,locked);
    advance(s,s.at+1000*p.time);
    assert.equal(s.phase,phase+1);
    assert.equal(filled(s),0);
    assert.equal(s.auto,false);
  }
});

test('Hiring costs coins once, then stops until an explicit order. Finishing 3 batches never queues more',()=>{
  const s=ferry();hire(s,0);hire(s,0);
  assert.equal(s.stock[5],6);assert.equal(s.jobs[0],resting);
  advance(s,90000);
  assert.equal(s.stock[0],0);
  for(const n of [0,-1,1.2,100])assign(s,0,0,n);
  assert.equal(s.jobs[0],resting);
  assign(s,0,0,3);assign(s,0,1,20);
  const copy=load(JSON.stringify(s),120000);
  for(let n=1;n<=30;n++)advance(s,90000+n*1000);
  advance(copy,120000);
  assert.deepEqual(s,copy);
  assert.equal(s.stock[0],12);assert.equal(s.jobs[0],resting);
  assert.equal(s.staff[0].harvests,3);
  advance(s,86400000);
  assert.deepEqual(s.stock,[12,0,0,0,0,6]);
});

test('Waiting on a missing input never makes it, stopping a prepaid batch finishes it only once',()=>{
  const s=workshop();hire(s,2);assign(s,2,4,5);
  advance(s,120000);assert.equal(s.staff[2].remaining,5);
  hand(s,0,6);hand(s,1,2);hand(s,2,4);hand(s,3,2);
  advance(s,121000);assert.equal(remaining(s,2),15);
  assert.deepEqual(s.stock.slice(2,5),[2,1,0]);
  act(s,{kind:'stop',worker:2});assign(s,2,0,10);
  const copy=load(JSON.stringify(s),200000);
  advance(copy,200000);
  assert.deepEqual(copy.stock.slice(2,5),[2,1,1]);
  assert.equal(copy.jobs[2],resting);
  assign(copy,2,0,1);advance(copy,210000);assert.equal(copy.jobs[2],resting);
});

test('Only requested artisans process batches in parallel. Saw changes retain prepaid cost and refundable offcuts',()=>{
  const s=workshop();s.stock[5]=50;
  hire(s,3);hire(s,2);
  hand(s,0,15);hand(s,1,8);
  assign(s,3,2,8);assign(s,2,3,3);
  advance(s,31000);
  assert.equal(s.stock[0],41);assert.equal(s.stock[1],21);
  const batch=structuredClone(s.staff[3].task);
  act(s,{kind:'method',index:1});
  assert.deepEqual(s.staff[3].task,batch);
  assert.equal(preview(s,3,2).total,Math.ceil(10000/1.12));
  advance(s,41000);
  assert.equal(s.staff[3].credit[0],4);assert.equal(s.staff[3].returned[0],0);
  assert.equal(s.staff[3].task.method,1);
  advance(s,50000);
  assert.equal(s.staff[3].returned[0],1);assert.equal(s.staff[3].run,1);
  advance(s,240000);
  assert.equal(s.staff[3].boosts,2);assert.equal(s.stock[2],8);
  assert.equal(s.stock[3],3);assert.equal(s.stock[4],0);
  const wood=s.stock[0];hand(s,2);assert.equal(s.stock[0],wood-4);
});

test('Manual clicks respect reserved capacity and awarded output, even with a pending order',()=>{
  const s=ferry();hire(s,0);s.stock[0]=75;assign(s,0,0,1);advance(s,13000);
  assert.equal(incoming(s)[0],4);hand(s,0);
  assert.equal(s.stock[0],76);assert.equal(manualReason(s,0),'库存已满');
  advance(s,18000);assert.equal(s.stock[0],capacity(s));
});
test('Forecast and bridge ledger use only assigned quantities, once per prepaid input',()=>{
  const s=workshop();
  assert.deepEqual(plan(s).left,[56,24,14,8,3,10]);
  assert.equal(eta(s),null);
  s.stock=[0,0,6,5,1,36];
  assert.deepEqual(plan(s).left,[24,6,6,2,2,0]);
  hire(s,2);assign(s,2,4,2);
  advance(s,31000);
  assert.deepEqual(s.stock.slice(2,5),[4,4,1]);
  assert.equal(plan(s).pending[4],1);
  assert.deepEqual(plan(s).left.slice(2,5),[6,2,1]);
  s.stock=[12,12,10,7,1,36];s.orders=[1,1];
  assert.equal(canDeliver(s,0,false),true);
  assert.equal(canDeliver(s,0,true),false);
  const time=eta(s);assert.equal(time,31);
  advance(s,s.at+time*1000);assert.ok(canPay(s,project(2).need));
});
test('Rerolls affect only unsigned skilled candidates, and resting staff use seats',()=>{
  const s=ferry();s.stock[5]=155;
  const flip={kind:'refresh',worker:3,roll:0};
  act(s,flip,()=>0);act(s,flip);
  assert.equal(s.stock[5],150);
  assert.equal(s.staff[3].roll,1);assert.equal(s.staff[5].roll,0);
  for(const k of [3,0,1,2,6,7])hire(s,k);
  assert.equal(filled(s),5);assert.equal(s.jobs[7],-1);
  const before=structuredClone(s);
  act(s,{...flip,roll:1});assert.deepEqual(s,before);
  assert.deepEqual(profile(load(JSON.stringify(s),s.at),3),['P18','P26','N13']);
  s.stock[5]=0;
  act(s,{...flip,worker:5},()=>assert.fail('unpaid roll'));
  assert.equal(s.staff[5].roll,0);
});

test('No implicit caravan and no duplicate manual delivery after a paid order',()=>{
  const s={...start(0),phase:4,seconds:89,stock:[100,100,55,35,25,0]};
  advance(s,1000);assert.deepEqual(s.orders,[0,0]);
  act(s,{kind:'auto'});advance(s,91000);
  assert.deepEqual(s.orders,[1,1]);
  const afterVisit=structuredClone(s);
  act(s,{kind:'deliver',index:0,serial:0});assert.deepEqual(s,afterVisit);
  advance(s,180000);assert.deepEqual(s.orders,[1,1]);
  act(s,{kind:'deliver',index:0,serial:1});assert.equal(s.stock[2],53);
});

test('Invalid saves do not become writable and future timestamps do not stall the clock',()=>{
  for(const change of [{stock:[3,2,-1,0,0,0]},{jobs:[0,1,2,1,2]},{version:2},{version:1},{method:1},{staff:[]},{auto:true},{phase:-1},{levels:[5,3,1]}]){
    assert.throws(()=>load(JSON.stringify({...start(0),...change}),0));
  }
  const s=load(JSON.stringify(start(100000)),100);assert.equal(advance(s,5100),5);
});

test('Existing v2 staff finish only the prepaid batch before resting. Prior inventory stays accessible',()=>{
  const prior={...start(0),version:2,phase:1,stock:[6,4,2,0,0,12],jobs:[0,1,2,-1,-1,-1,-1,-1,-1]};
  prior.staff[2].task=preview(prior,2,2);
  const copy=importPrevious(JSON.stringify(prior),1000);
  assert.deepEqual(copy.stock,prior.stock);assert.equal(filled(copy),3);
  advance(copy,600000);
  assert.deepEqual(copy.stock,[6,4,3,0,0,12]);assert.equal(copy.jobs[2],resting);
});
test('The old river is settled separately and migrated with its active shifts, money, upgrades and crew',async()=>{
  const oldSource=await readFile(new URL('../src/taideng/legacy.ts',import.meta.url),'utf8');
  const compiled=ts.transpileModule(oldSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
  const old=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
  const prior=old.start(0);prior.phase=2;prior.stock[5]=250;prior.levels=[2,1,1];prior.jobs[3]=2;
  old.advance(prior,19000);
  const original=structuredClone(prior);
  const s=importValley(prior,old.product(prior,2));
  assert.deepEqual(prior,original);
  assert.equal(s.phase,3);assert.equal(s.jobs[3],resting);assert.equal(s.stock[5],250);
  assert.deepEqual(load(JSON.stringify(s),s.at),s);
  assert.equal(advance(s,19000),0);
});

test('Two crafts can wait for different inputs while the same bench can only serve one batch at a time',()=>{
  const s=workshop();s.stock=[8,0,0,0,0,100];
  hire(s,2);hire(s,3);hire(s,5);
  assign(s,2,2,1);assign(s,3,2,1);assign(s,5,3,1);
  advance(s,31000);
  assert.equal(orderStatus(s,3),'等待工位');
  assert.equal(orderStatus(s,5),'等待石料');
  advance(s,600000);
  assert.deepEqual(s.stock.slice(0,5),[0,0,2,0,0]);
  assert.equal(s.staff[5].remaining,1);
  act(s,{kind:'stop',worker:5});hand(s,1);advance(s,700000);
  assert.equal(s.stock[3],0);
});

test('An offline save and live seconds finish the same paid work and construction with no extra shifts',()=>{
  const s=workshop();
  s.stock=[18,18,8,5,3,120];
  hire(s,3);hire(s,1);
  assign(s,3,2,4);assign(s,1,1,4);act(s,{kind:'build'});
  advance(s,31500);act(s,{kind:'method',index:2});
  const offline=load(JSON.stringify(s),31500);
  for(let i=32;i<=614;i++)advance(s,i*1000+500);
  advance(offline,614500);
  assert.deepEqual(offline,s);assert.equal(s.phase,3);
  assert.equal(s.staff[1].harvests,4);assert.equal(s.staff[3].processed,4);
  const stock=s.stock.slice();
  assert.equal(advance(s,s.at+48*3600000),86400);
  assert.deepEqual(s.stock,stock);
  assert.equal(advance(s,s.at),0);
});

const sceneSource=await readFile(new URL('../src/taideng/sceneState.ts',import.meta.url),'utf8');
const sceneJS=ts.transpileModule(sceneSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {shifts,siteOf,localMinute,timeLabel,daylight}=await import('data:text/javascript;base64,'+Buffer.from(sceneJS).toString('base64'));

test('The scene follows paid work, including waiting, one final batch and rest without changing production',()=>{
  const s=workshop();
  assert.deepEqual(shifts(s),[]);
  hire(s,2);assert.equal(shifts(s)[0].item,-1);
  assign(s,2,4,3);advance(s,s.at+40000);
  assert.deepEqual(shifts(s),[{id:2,item:4,working:false,count:0}]);
  hand(s,0,3);hand(s,1);hand(s,2,2);hand(s,3);
  advance(s,s.at+1000);act(s,{kind:'stop',worker:2});
  assert.deepEqual(shifts(s),[{id:2,item:4,working:true,count:0}]);
  const snapshot=structuredClone(s);
  for(let n=0;n<60;n++)shifts(s);
  assert.deepEqual(s,snapshot);
  advance(s,s.at+25000);
  assert.deepEqual(shifts(s),[{id:2,item:-1,working:false,count:1}]);
  assert.deepEqual([0,1,2,3,4].map(siteOf),[0,1,2,2,2]);
});
test('Light follows the device clock through dawn, twilight and midnight',()=>{
  assert.equal(timeLabel(localMinute(new Date(2026,0,1,8,3,45))),'08:03');
  assert.equal(timeLabel(0),'00:00');
  assert.equal(daylight(0).day,0);
  assert.equal(daylight(720).day,1);
  assert.ok(daylight(390).day>daylight(330).day);
  assert.ok(daylight(1150).day<daylight(1100).day);
  assert.ok(daylight(1110).warmth>.5);
  assert.ok(Math.abs(daylight(1439).azimuth-daylight(0).azimuth)<.01);
});
