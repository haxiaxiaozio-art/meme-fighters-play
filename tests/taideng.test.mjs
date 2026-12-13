import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const source=await readFile(new URL('../src/taideng/engine.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {start,advance,act,load,canPay,project,canDeliver,capacity,purseTarget,remaining}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));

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
  for(const change of [{stock:[3,2,-1,0,0,0]},{jobs:[0,1,2,1,2]},{mode:3},{version:2},{auto:true},{phase:-1},{levels:[5,3,1]}]){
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

test('Switching from repair kits to boards with extra work banked displays the next tick',()=>{
  const s={...start(0),phase:1,mode:3,work:[0,0,35]};
  act(s,{kind:'mode',index:1});
  assert.equal(remaining(s,2),1);
  advance(s,1000);
  assert.equal(s.stock[2],1);
});
