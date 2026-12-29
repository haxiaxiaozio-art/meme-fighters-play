(function(){
 'use strict';const $=id=>document.getElementById(id),D=window.ForestLevelData,M=new window.ForestEditor.Editor(),canvas=$('map'),c=canvas.getContext('2d');
 const names={select:'选择 / 移动',platform:'地面 / 平台',spawn:'出生点',exit:'关卡出口',camp:'露营地',grant:'固定授予区',enemy:'敌人刷新点',bossRoom:'爱丽丝 BOSS 房',vine:'火球藤蔓',water:'可冻结流水'};
 const colors={platform:'#4b7356',spawn:'#a4d9ca',exit:'#cfdea0',camp:'#dca26d',grant:'#c9ce8b',enemy:'#b96559',bossRoom:'#b38cc7',vine:'#8da553',water:'#629eb6'};
 const fields={name:'名称',x:'X 坐标',y:'Y 坐标',w:'宽度',h:'高度',climb:'允许蹬墙与滑墙',grantKind:'授予类型',grantId:'授予内容',guard:'封锁藤蔓',kind:'敌人类型',patrol:'巡逻范围（px）',respawn:'刷新间隔（秒，0 为不刷新）',entryWidth:'入口触发宽度',exitX:'胜利出口 X',exitY:'胜利出口 Y',sigil:'胜利授予符印'};
 const grantKinds={sigil:'符印',weapon:'武器',rune:'技能',slot:'拓槽道具'};
 let tool='select',view={x:0,y:0,scale:.4},drag=null,payload=null;
 function status(s){$('status').textContent=s;}
 function attempt(fn){try{fn();refresh();return true;}catch(e){status(e.message);return false;}}
 function bounds(q){return q.type==='bossRoom'?{x:q.x,y:q.y-q.h,w:q.w,h:q.h}:q.w?{x:q.x,y:q.y,w:q.w,h:q.h}:{x:q.x-20,y:q.y-65,w:40,h:65};}
 function options(input,values,value){
  input.replaceChildren();
  for(const [id,name] of Object.entries(values)){const option=document.createElement('option');option.value=id;option.textContent=name;input.append(option);}
  input.value=Object.hasOwn(values,value)?value:Object.keys(values)[0];
 }
 const descriptions=values=>Object.fromEntries(Object.entries(values).map(([id,value])=>[id,value.name??value]));
 function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width/view.scale+view.x,y:(e.clientY-r.top)*canvas.height/r.height/view.scale+view.y};}
 const snap=n=>Math.round(n/10)*10;
 function draw(){c.setTransform(1,0,0,1,0,0);c.fillStyle='#0c1c16';c.fillRect(0,0,canvas.width,canvas.height);c.save();c.scale(view.scale,view.scale);c.translate(-view.x,-view.y);c.lineWidth=1/view.scale;c.strokeStyle='#294336';
  const grid=view.scale<.3?200:50;for(let x=Math.floor(view.x/grid)*grid;x<view.x+canvas.width/view.scale;x+=grid){c.beginPath();c.moveTo(x,view.y);c.lineTo(x,view.y+canvas.height/view.scale);c.stroke();}for(let y=Math.floor(view.y/grid)*grid;y<view.y+canvas.height/view.scale;y+=grid){c.beginPath();c.moveTo(view.x,y);c.lineTo(view.x+canvas.width/view.scale,y);c.stroke();}
  c.strokeStyle='#99a67d';c.strokeRect(0,0,M.level.width,M.level.height);
  for(const original of M.level.objects){const q=drag?.preview?.id===original.id?drag.preview:original,b=bounds(q);c.fillStyle=colors[q.type];c.globalAlpha=q.type==='bossRoom'?.24:.8;c.fillRect(b.x,b.y,b.w,b.h);c.globalAlpha=1;c.strokeStyle=q.id===M.selected?'#fff0ab':colors[q.type];c.lineWidth=(q.id===M.selected?3:1)/view.scale;c.strokeRect(b.x,b.y,b.w,b.h);c.font=(12/view.scale)+'px sans-serif';c.fillStyle='#e6ebd0';c.fillText(q.type==='enemy'?D.ENEMIES[q.kind].name:q.name,b.x,b.y-5/view.scale);
   if(q.type==='bossRoom'){c.strokeStyle='#e4c6f2';c.strokeRect(q.x,q.y-q.h,q.entryWidth,q.h);c.beginPath();c.moveTo(q.x+q.entryWidth,q.y-30);c.lineTo(q.exitX,q.exitY-30);c.stroke();c.fillRect(q.exitX-4/view.scale,q.exitY-30,8/view.scale,8/view.scale);}}
  c.restore();
 }
 function refresh(){draw();$('undo').disabled=!M.undoStack.length;$('redo').disabled=!M.redoStack.length;$('count').textContent=M.level.objects.length;
  for(const k of ['id','name','width','height'])$('level-'+k).value=M.level[k];
  $('objects').replaceChildren();for(const q of M.level.objects){const b=document.createElement('button');b.textContent=names[q.type]+' · '+q.name;if(q.id===M.selected)b.className='active';b.onclick=()=>{M.selected=q.id;view.x=Math.max(0,q.x-250/view.scale);view.y=Math.max(-100,q.y-350/view.scale);refresh();};$('objects').append(b);}
  const old=$('start-point').value;$('start-point').replaceChildren();for(const q of M.level.objects.filter(q=>['spawn','camp','bossRoom'].includes(q.type))){const o=document.createElement('option');o.value=q.id;o.textContent=names[q.type]+' · '+q.name;$('start-point').append(o);}if(M.level.objects.some(q=>q.id===old))$('start-point').value=old;
  $('properties').replaceChildren();const q=M.level.objects.find(q=>q.id===M.selected);$('selection-name').textContent=q?names[q.type]+' · '+q.id:'尚未选中对象';$('apply-object').disabled=$('delete').disabled=!q;if(!q)return;
  const selections={kind:descriptions(D.ENEMIES),sigil:descriptions(D.SIGILS),grantKind:grantKinds,
   grantId:q.grantKind?descriptions(D.GRANTS[q.grantKind]):{},guard:{'':'无',...Object.fromEntries(M.level.objects.filter(o=>o.type==='vine').map(o=>[o.id,o.name]))}};
  const inputs={};
  for(const [key,label]of Object.entries(fields)){
   if(!(key in q))continue;
   const row=document.createElement('label');row.textContent=label;
   const input=document.createElement(Object.hasOwn(selections,key)?'select':'input');input.name=key;
   if(input.tagName==='SELECT')options(input,selections[key],q[key]);
   else if(key==='climb'){input.type='checkbox';input.checked=q[key];}
   else{input.type=key==='name'?'text':'number';input.value=q[key];}
   inputs[key]=input;row.append(input);$('properties').append(row);
  }
  if(inputs.grantKind)inputs.grantKind.onchange=()=>options(inputs.grantId,descriptions(D.GRANTS[inputs.grantKind.value]),'');
 }
 for(const [id,label]of Object.entries(names)){const b=document.createElement('button');b.textContent=label;if(id===tool)b.className='active';b.onclick=()=>{tool=id;for(const q of $('palette').children)q.classList.toggle('active',q===b);status(tool==='select'?'拖动对象可移动；右键拖动平移画布。':'点击画布摆放 '+label);};$('palette').append(b);}
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.button!==2)return;e.preventDefault();canvas.focus();canvas.setPointerCapture(e.pointerId);const p=point(e);if(e.button===2){drag={pan:true,px:e.clientX,py:e.clientY,view:{...view}};return;}if(tool!=='select'){attempt(()=>M.add(tool,snap(p.x),snap(p.y)));return;}
  const q=[...M.level.objects].reverse().find(q=>{const b=bounds(q);return p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;});M.selected=q?.id??null;drag=q?{start:p,source:D.clone(q),preview:D.clone(q)}:null;refresh();});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;if(drag.pan){const r=canvas.getBoundingClientRect();view.x=drag.view.x-(e.clientX-drag.px)*canvas.width/r.width/view.scale;view.y=drag.view.y-(e.clientY-drag.py)*canvas.height/r.height/view.scale;}else{const p=point(e);drag.preview.x=snap(drag.source.x+p.x-drag.start.x);drag.preview.y=snap(drag.source.y+p.y-drag.start.y);}draw();});
 function drop(){if(drag&&!drag.pan){const {source,preview}=drag;if(source.x!==preview.x||source.y!==preview.y)attempt(()=>M.update(source.id,{x:preview.x,y:preview.y}));}drag=null;refresh();}canvas.addEventListener('pointerup',drop);canvas.addEventListener('pointercancel',()=>{drag=null;refresh();});canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{e.preventDefault();const before=point(e);view.scale=Math.max(.035,Math.min(2,view.scale*(e.deltaY<0?1.15:1/1.15)));const after=point(e);view.x+=before.x-after.x;view.y+=before.y-after.y;draw();},{passive:false});
 function fit(){view.scale=Math.min((canvas.width-60)/M.level.width,(canvas.height-60)/M.level.height);view.x=-30/view.scale;view.y=-30/view.scale;draw();}
 $('fit').onclick=fit;$('actual').onclick=()=>{view={x:0,y:0,scale:1};draw();};$('undo').onclick=()=>attempt(()=>M.undo());$('redo').onclick=()=>attempt(()=>M.redo());$('delete').onclick=()=>attempt(()=>M.remove());
 $('apply-object').onclick=()=>attempt(()=>{const p={};for(const input of $('properties').querySelectorAll('input,select'))p[input.name]=input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value;M.update(M.selected,p);status('对象属性已更新');});$('properties').onsubmit=e=>{e.preventDefault();$('apply-object').click();};
 $('apply-level').onclick=()=>attempt(()=>{M.commit(l=>{l.id=$('level-id').value;l.name=$('level-name').value;l.width=Number($('level-width').value);l.height=Number($('level-height').value);});status('关卡设置已更新');});
 $('save').onclick=()=>attempt(()=>{localStorage.setItem('forest.editor.draft.v1',M.export());status('草稿已保存至本机；导出 JSON 后可交给玩家导入。');});
 $('export').onclick=()=>attempt(()=>{const text=M.export(),url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=M.level.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('关卡已导出为 '+M.level.id+'.json（系统下载目录）');});
 $('import').onchange=async e=>{const file=e.target.files[0];if(file){if(file.size>1024*1024){status('关卡文件不可超过 1 MB');return;}try{const text=await file.text();attempt(()=>{M.import(JSON.stringify(D.upgrade(D.validate(JSON.parse(text)))));fit();status('关卡已导入，可撤销本次导入。');});}catch(error){status(error.message);}}e.target.value='';};
 $('play').onclick=()=>attempt(()=>{D.validate(M.level);const q=M.level.objects.find(q=>q.id===$('start-point').value)||M.level.objects.find(q=>q.type==='spawn');payload={type:'forest-preview',level:D.clone(M.level),allSkills:$('all-skills').checked,...(q.type==='bossRoom'?{bossRoomId:q.id}:{startId:q.id})};$('preview-panel').hidden=false;$('preview-frame').src='campaign.html?preview=1';});
 window.addEventListener('message',e=>{
  if(e.source!==$('preview-frame').contentWindow||e.origin!==location.origin||!payload)return;
  if(e.data?.type==='forest-preview-ready')$('preview-frame').contentWindow.postMessage(payload,location.origin);
  if(e.data?.type==='forest-preview-close')$('close-preview').click();
 });
 $('close-preview').onclick=()=>{$('preview-panel').hidden=true;$('preview-frame').removeAttribute('src');payload=null;canvas.focus();};
 window.addEventListener('keydown',e=>{if(!$('preview-panel').hidden||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;if(e.ctrlKey&&e.code==='KeyZ'){e.preventDefault();attempt(()=>e.shiftKey?M.redo():M.undo());}if(e.ctrlKey&&e.code==='KeyS'){e.preventDefault();$('save').click();}if(e.code==='Delete'){e.preventDefault();attempt(()=>M.remove());}});
 try{const draft=localStorage.getItem('forest.editor.draft.v1');if(draft){M.import(JSON.stringify(D.upgrade(D.validate(JSON.parse(draft)))));M.undoStack=[];status('已恢复本机草稿。');}}catch(e){status('草稿读取失败：'+e.message+'；当前显示示例关卡，未覆盖草稿。');}refresh();fit();
})();
