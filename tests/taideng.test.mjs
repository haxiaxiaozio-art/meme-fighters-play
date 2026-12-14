import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const source=await readFile(new URL('../src/taideng/engine.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {start,advance,act,load,canPay,project,canDeliver,capacity,purseTarget,remaining,plan,profile,preview,eta,importValley,incoming,canHelp}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));

test('A new workshop can reach the festival with its original shifts and no manual gathering',()=>{
  const s=start(0);
  for(let sec=1;sec<=7200 && s.phase<5;sec++){
    advance(s,sec*1000);
    assert.ok(s.stock.every((x,i)=>x>=0&&(i===5||x<=capacity(s))));
    if(s.build)continue;
    const required=project(s.phase).need;
    if(canPay(s,required)){
      act(s,{kind:'build'});
      const locked=structuredClone(s);
      act(s,{kind:'build'});
      assert.deepEqual(s,locked);
    }else if(!s.auto&&s.stock[5]<required[5]){
      for(const index of [0,1])if(canDeliver(s,index,true))act(s,{kind:'deliver',index,serial:s.orders[index]});
    }
  }
  assert.equal(s.phase,5);
  assert.ok(s.auto);
});

test('Offline shifts match live ticks through construction, including fractional time and the one-day cap',()=>{
  const s=start(900);
  advance(s,25900);
  act(s,{kind:'build'});
  assert.equal(s.build,12);
  const resumed=load(JSON.stringify(s),999999);
  for(let t=26000;t<600000;t+=375) advance(s,t);
  advance(s,600000);advance(resumed,600000);
  assert.deepEqual(resumed,s);
  assert.equal(resumed.phase,1);
  const oldTime=s.at;
  assert.equal(advance(s,oldTime+3*86400000),86400);
  assert.equal(advance(s,oldTime+3*86400000),0);
  assert.equal(advance(s,oldTime+2*86400000),0);
});

test('The caravan protects construction supplies, pauses with enough gold and permits a manual choice',()=>{
  const s=start(0);
  s.phase=3;s.auto=true;s.mode=4;s.orders=[1,1];s.stock=[50,50,55,35,25,10];
  advance(s,90000);
  assert.deepEqual(s.orders,[1,1]);
  act(s,{kind:'deliver',index:0,serial:s.orders[0]});
  assert.equal(s.stock[2],53);
  act(s,{kind:'mode',index:0});
  advance(s,86400000);
  assert.ok(canPay(s,project(3).need));
  assert.ok(s.stock[5]>=purseTarget(s)&&s.stock[5]<purseTarget(s)+45);
  const counts=s.orders.slice();
  advance(s,86400000+900000);
  assert.deepEqual(s.orders,counts);
});

test('An unstaffed post pauses, help consumes energy and ingredients, locked hires cost nothing',()=>{
  const s=start(0);
  act(s,{kind:'assign',worker:3,index:1});
  assert.equal(s.jobs[3],-1);assert.equal(s.stock[5],12);
  act(s,{kind:'assign',worker:2,index:0});
  advance(s,12000);
  assert.equal(s.stock[2],0);
  const wood=s.stock[0];
  act(s,{kind:'assist',index:2});
  assert.equal(s.stock[0],wood-3);assert.equal(s.stock[2],1);assert.equal(s.charge,5);
  advance(s,16000);assert.equal(s.charge,6);
  s.stock[0]=s.stock[1]=0;
  act(s,{kind:'assist',index:2});
  assert.equal(s.charge,6);
});

test('Invalid saves never become writable state and future timestamps do not stall production',()=>{
  for(const change of [{stock:[3,2,-1,0,0,0]},{jobs:[0,1,2,1,2]},{mode:3},{version:3},{version:1},{method:1},{staff:[]},{auto:true},{phase:-1},{levels:[5,3,1]}]){
    assert.throws(()=>load(JSON.stringify({...start(0),...change}),0));
  }
  const s=load(JSON.stringify(start(100000)),100);
  assert.equal(advance(s,5100),5);
});

test('An order that the caravan just fulfilled cannot spend supplies on the replacement',()=>{
  const s={...start(0),phase:3,seconds:89,auto:true,mode:4,stock:[100,100,55,35,25,0]};
  const clicked={kind:'deliver',index:0,serial:s.orders[0]};
  advance(s,1000);
  assert.deepEqual(s.orders,[1,1]);
  const afterVisit=structuredClone(s);
  act(s,clicked);
  assert.deepEqual(s,afterVisit);
});

test('Switching plans and roles lets the original worker finish a prepaid batch exactly once',()=>{
  const s={...start(0),phase:1,mode:3,stock:[24,12,2,1,0,20]};
  advance(s,1000);
  assert.equal(remaining(s,2),15);
  assert.deepEqual(s.stock.slice(2,5),[0,0,0]);
  act(s,{kind:'mode',index:1});
  act(s,{kind:'assign',worker:2,index:0});
  assert.equal(s.staff[2].task.item,4);
  advance(s,16000);
  assert.deepEqual(s.stock.slice(2,5),[0,0,1]);
  advance(s,30000);
  assert.deepEqual(s.stock.slice(2,5),[0,0,1]);
});

function ferry(){
  const s=start(0,()=>0);
  advance(s,19000);
  act(s,{kind:'build'});
  advance(s,31000);
  assert.equal(s.phase,1);
  assert.equal(s.stock[5],32);
  return s;
}
test('A new ferry pays for a first hire and the forecast matches actual parallel work',()=>{
  const s=ferry(),before=structuredClone(s),hire={kind:'assign',worker:3,index:2};
  const original=eta(s),hired=eta(s,c=>act(c,hire));
  assert.deepEqual(s,before);
  assert.ok(hired>0&&hired<original);
  act(s,hire);
  assert.equal(s.stock[5],0);
  advance(s,32000);
  assert.notEqual(s.staff[2].task.item,s.staff[3].task.item);
  advance(s,31000+(hired-1)*1000);
  assert.equal(canPay(s,project(1).need.slice(0,5)),false);
  advance(s,31000+hired*1000);
  assert.ok(canPay(s,project(1).need.slice(0,5)));
  assert.ok(s.staff[3].boosts>0);
  assert.ok(s.staff[3].returned[0]>0);
});

test('A single candidate reroll is paid once, locks on hire, and cannot exceed the bridge crew limit',()=>{
  const s=ferry();
  const flip={kind:'refresh',worker:3,roll:0};
  act(s,flip,()=>0);act(s,flip);
  assert.equal(s.stock[5],27);
  assert.equal(s.staff[3].roll,1);
  assert.equal(s.staff[5].roll,0);
  act(s,{kind:'assign',worker:3,index:2});
  assert.equal(s.jobs[3],-1);
  s.stock[5]=96;
  for(const worker of [3,5,6])act(s,{kind:'assign',worker,index:2});
  act(s,{...flip,roll:1});
  assert.equal(s.stock[5],32);
  assert.equal(s.jobs[6],-1);
  assert.deepEqual(profile(load(JSON.stringify(s),s.at),3),['P18','P26','N13']);
  s.stock[5]=0;
  const before=structuredClone(s);
  act(s,{...flip,worker:6},()=>assert.fail('unpaid roll'));
  assert.deepEqual(s,before);
});
test('The bridge bill counts installed kits, shared stock and prepaid material once',()=>{
  const s={...start(0),phase:1,stock:[0,0,0,0,0,0]};
  assert.deepEqual(plan(s).left,[56,24,14,8,3,30]);
  s.stock=[0,0,6,5,1,36];
  assert.deepEqual(plan(s).left,[24,6,6,2,2,0]);
  advance(s,1000);
  assert.deepEqual(s.stock.slice(2,5),[4,4,1]);
  assert.deepEqual(plan(s).left.slice(2),[6,2,1,0]);
  assert.equal(plan(s).pending[4],1);
  s.stock=[12,12,10,7,1,36];s.orders=[1,1];
  assert.equal(canDeliver(s,0,false),true);
  assert.equal(canDeliver(s,0,true),false);
});
test('Changing saw method mid-cut keeps the paid cost, speed and fractional refund of the running job',()=>{
  const s={...start(0,()=>0),phase:1,mode:1,stock:[50,0,0,0,0,32]};
  act(s,{kind:'assign',worker:2,index:1});act(s,{kind:'assign',worker:3,index:2});
  advance(s,1000);
  assert.equal(s.stock[0],46);
  const batch=structuredClone(s.staff[3].task);
  act(s,{kind:'method',index:1});
  assert.deepEqual(s.staff[3].task,batch);
  assert.equal(preview(s,3,2).total,Math.ceil(10000/1.12));
  advance(s,11000);
  assert.equal(s.staff[3].credit[0],4);
  assert.equal(s.staff[3].returned[0],0);
  assert.equal(s.staff[3].task.method,1);
  advance(s,20000);
  assert.equal(s.staff[3].returned[0],1);
  assert.equal(s.staff[3].run,1);
});
test('Saved active shifts survive across 10 minutes, including a changed method, without exceeding warehouse space',()=>{
  const s=ferry();
  act(s,{kind:'assign',worker:3,index:2});
  act(s,{kind:'method',index:2});
  advance(s,60000);
  const copy=load(JSON.stringify(s),s.at);
  for(let sec=61;sec<=600;sec++){
    advance(s,sec*1000);
    assert.ok(incoming(s).every((n,i)=>i===5||n+s.stock[i]<=capacity(s)));
  }
  advance(copy,600000);
  assert.deepEqual(s,copy);
  assert.ok(s.staff[3].returned[0]>0);
  assert.equal(canHelp(s,0),false);
  const broken=structuredClone(s);broken.staff[0].task={...preview(s,0,0),left:0};
  assert.throws(()=>load(JSON.stringify(broken),s.at));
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
  assert.equal(s.phase,2);assert.equal(s.jobs[3],2);assert.equal(s.stock[5],250);
  assert.deepEqual(load(JSON.stringify(s),s.at),s);
  assert.equal(advance(s,19000),0);
});
