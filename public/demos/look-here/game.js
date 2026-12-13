(()=>{'use strict';
const $=id=>document.getElementById(id), app=$('app'), play=$('play'), pause=$('pause');
const art=k=>'art/'+k+'.webp';
const paths={
  next:'M3 12h17m-6-6 6 6-6 6', back:'M21 12H4m6-6-6 6 6 6',
  sound:'M3 9v6h4l5 4V5L7 9z M16 8a6 6 0 0 1 0 8 M19 4a11 11 0 0 1 0 16',
  mute:'M3 9v6h4l5 4V5L7 9z M16 9l6 6m0-6-6 6',
  menu:'M4 8h16M4 15h16', close:'M5 5l14 14M19 5 5 19',
  full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  cam:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  film:'M2 5h20v14H2z M2 9h20M2 15h20M7 5v4m5-4v4m5-4v4M7 15v4m5-4v4m5-4v4',
  check:'M4 13l5 5L20 6',book:'M12 6Q8 3 2 5v14q6-2 10 0 4-2 10 0V5q-6-2-10 1v13',
  save:'M12 2v14m-6-6 6 6 6-6M4 16v5h16v-5',timer:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 14V9M9 2h6m3 5 2-2',
  replay:'M3 11a9 9 0 1 1 2 7M3 4v7h7',walk:'M15 2l-2 1 2 1 1-1z M4 13l3-5 5-2 4 6h5m-9-6-2 8 5 3 1 5m-6-8-3 6-4 2'
};
function icon(k){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
function tool(id,label,i){return `<button class="tool" id="${id}" aria-label="${label}" title="${label}">${icon(i)}</button>`}
function btn(id,text,i='next',cls='primary'){return `<button class="${cls}" id="${id}">${text}${i?icon(i):''}</button>`}
function on(id,fn){$(id).onclick=fn}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const initial=()=>({photos:[],log:[],seen:[],call:'',ending:'',place:'start',line:0});
const escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let state=initial(),mode='',bg='',shot=null,seq=[],timer=0,clock=0,busy=false,assist=false,dialogOpen=false;
const storeKey='qingli.photos.v1';
function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{}
}
function read(){
  try{const s=JSON.parse(localStorage.getItem(storeKey));return s&&s.photos&&s.log?s:null}catch{return null}
}
function preload(){
  for(const k of ['counter','lane','kid','twins','pier','group','together']){
    let i=new Image();i.src=art(k)
  }
}
function show(m){
  clearInterval(clock);clock=0;carp=null;busy=false;mode=m;app.className=m;play.innerHTML='';play.onclick=null;
  sound.hold=false;document.title='都看我这儿 · 青鲤镇最后一场鱼灯会'
}
function picture(k,x=50,y=50,z=1){
  const sc=$('scene');sc.classList.toggle('wide',['kid','group','twins','pier','together'].includes(k));
  if(k!==bg){
    bg=k;sound.scene=k;
    $('back').style.backgroundImage='url('+art(k)+')';
    sc.innerHTML=`<img src="${art(k)}" alt="">`;
  }
  let im=sc.firstChild;
  im.style.objectPosition=x+'% '+y+'%';im.style.transformOrigin=x+'% '+y+'%';
  im.style.transform='scale('+z+')'
}
function top(k,sub){
  $('where').innerHTML=k?`<span class="redDot"></span><b>${k}</b><em></em><span>${sub}</span>`:'';
  $('tools').innerHTML=tool('audio',sound.on?'关闭声音':'开启声音',sound.on?'sound':'mute')+
    (document.fullscreenEnabled?tool('full','切换全屏','full'):'')+
    (mode!=='title'?tool('menu','手记与菜单','menu'):'');
  on('audio',()=>{sound.toggle();if(sound.on)sound.ok();top(k,sub)});
  if($('full'))on('full',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})});
  if($('menu'))on('menu',()=>openMenu())
}
function title(){
  show('title');picture('cover',68,50);top('青鲤照相馆','一九九八年秋');
  const saved=read();
  play.innerHTML=`<div class="hero">
   <div class="eyebrow"><i></i> 最 后 一 次 庆 典 <i></i></div>
   <h1 aria-label="都看我这儿"><span>都</span><span>看</span><span>我</span><span>这</span><span>儿</span><small>青鲤<br>留影</small></h1>
   <p>镇上最后一晚鱼灯会。<br>妈的相机里，还剩三张底片。</p>
   <div class="cta">${btn('begin',saved?(saved.ending?'翻看相册':'继续拍摄'):'接过相机')}${saved?btn('fresh','重新开始','','textBtn'):''}</div>
  </div>
  <footer><span>${icon('film')}  35 mm　/　34 &nbsp; 35 &nbsp; 36</span>
  <a href="design.html" target="_blank" rel="noopener">${icon('book')} 任务设计文档</a></footer>`;
  on('begin',()=>{sound.start();sound.click();if(saved){state=saved;restore()}else restart()});
  if(saved)on('fresh',confirmReset)
}
function restart(){state=initial();sound.start();go('start')}
function restore(){
  if(state.ending)album();
  else if(state.place==='map')map();
  else if(state.place==='camera')camera(state.subject);
  else if(state.place==='bow')bow();
  else if(state.place==='dial')dial();
  else if(state.place==='call')callMom();
  else if(state.place==='size')size();
  else go(state.place,state.line,true)
}
function openBox(html){
  pause.innerHTML=`<div class="sheet">${tool('close','关闭','close')}${html}</div>`;
  if(!pause.open)pause.showModal();on('close',()=>pause.close());
}
function confirmReset(){
  openBox(`<h2>重新装一卷胶片？</h2><p>会替换这次的拍摄记录。想留的相片，记得先存下来。</p><div class="row">${btn('again','从头开始','replay')}${btn('stay','取消','','ghost')}</div>`);
  on('again',()=>{pause.close();restart()});on('stay',()=>pause.close())
}
function openMenu(){
  if(busy||pause.open)return;
  openBox(`<div class="eyeline">青鲤照相馆　 /　 拍摄手记</div><h2>今晚的底片</h2>
    <div class="record">${[0,1,2].map((_,i)=>`<span>${i+34}　${state.photos[i]?sceneNames[state.photos[i].key]:'未曝光'}</span>`).join('')}</div>
    <p class="small">点画面或按空格翻页。拍摄时可拖动取景框，也能用方向键移动，空格按快门。进度保存在本机浏览器。</p>
    <section class="log">${state.log.length?state.log.map(([who,line])=>`<p><b>${escapeText(who||'小满')}</b> ${escapeText(line)}</p>`).join(''):'今晚刚开始。'}</section>
    <div class="row">${btn('return','继续') }${btn('front','回到封面','','ghost')}<a href="design.html" target="_blank" rel="noopener">设计文档 ↗</a></div>`);
  pause.querySelector('.log').scrollTop=1e6;
  on('return',()=>pause.close());on('front',()=>{pause.close();title()})
}
const clockText = {start:'18:10',pier:'20:30',salute:'20:36',address:'20:42',end:'七天后',wallet:'七天后',window:'七天后'};
function go(key,i=0,resume=false){
  show('talk');state.place=key;state.line=i;seq=story[key](state);
  play.innerHTML=`<button id="advance" aria-label="继续对话"><div id="speech" aria-live="polite"></div></button>`;
  on('advance',advance);line(resume);
}
function line(resume=false){
  const [who,words]=seq[state.line];
  let current=seq.slice(0,state.line+1).reverse().find(a=>a[2]);
  const k=current?.[2]||({kidAfter:'kid',twinsAfter:'twins',address:'group',window:'together',wallet:'together'})[state.place];
  picture(k,current?.[3],current?.[4],current?.[5]);
  top(sceneNames[k],clockText[state.place]||((state.photos.length-Number(state.place.endsWith('After')))?'19:36':'18:50'));
  if(!resume)state.log.push([who,words]);
  $('speech').innerHTML=`<div class="beat ${who?'':'thought'} ${who.startsWith('取相')?'receipt':''}"><span class="who">${who||'小满　/　旁白'}</span><p>${words}</p></div>
    <span class="advanceTag">${state.line===seq.length-1?({start:'出门',kid:'取景',twins:'取景',pier:'接过头鱼',salute:'架相机',address:'最后一秒',end:'冲印',wallet:'取相',window:'取相'}[state.place]||'回南街'):'继续'} ${icon('next')}</span>`;
  if(state.place==='salute'&&state.line===0&&!resume)sound.boom();
  save()
}
function advance(){
  if(mode!=='talk'||busy)return;
  sound.click();
  if(state.line+1<seq.length){state.line++;line();return}
  const k=state.place;
  if(k==='kid'||k==='twins')camera(k);
  else if(k==='pier')bow();
  else if(k==='salute')dial();
  else if(k==='address')finalExposure();
  else if(k==='end')size();
  else if(k==='wallet'||k==='window'){state.ending=k;save();album()}
  else map()
}
function map(){
  show('map');state.place='map';save();picture('lane');top('青鲤镇 · 南街','剩 '+(3-state.photos.length)+' 张');
  const stops=[['kid',18,55],['twins',50,42],['pier',83,32]];
  play.innerHTML=`<div class="site">
    ${stops.map(([k,x,y])=>`<button id="stop-${k}" class="pin ${state[k]?'done':k==='pier'&&state.photos.length<2?'later':'active'}" style="left:${x}%;top:${y}%">${icon(state[k]?'check':k==='pier'&&state.photos.length<2?'timer':'cam')} ${sceneNames[k]}</button>`).join('')}
    ${[['boat',90,43],['dog',27,77],['lights',49,17]].map(([k,x,y])=>`<button class="dot ${state.seen.includes(k)?'read':''}" id="${k}" style="left:${x}%;top:${y}%" aria-label="${notes[k][0]}"></button>`).join('')}
    </div><div class="mapText"><span>${icon('walk')}　${state.photos.length<2?'跟着鱼灯走，选一家去拍照':'客人都到齐了，去渡口吧'}</span><small>${state.seen.length} / 3　街边见闻</small></div>`;
  for(const [k] of stops)on('stop-'+k,()=>{
    if(state[k])return memo(sceneNames[k],caption(state[k]));
    if(k==='pier'&&state.photos.length<2)return memo('老渡口','头鱼还没到。先把灯巷和理发店的客人拍完，再回来赴约。');
    sound.step();go(k)
  });
  for(const [k,n] of Object.entries(notes))on(k,()=>{if(!state.seen.includes(k))state.seen.push(k);map();memo(...n)})
}
function memo(title,words){sound.click();openBox(`<h2>${title}</h2><p>${words}</p>${btn('ok','知道了')}`);on('ok',()=>pause.close())}

function camera(k){
  show('camera');state.place='camera';state.subject=k;save();
  const kid=k==='kid';picture(k);top(sceneNames[k],'第 '+(34+state.photos.length)+' 张');
  shot={key:k,x:kid?.39:.48,y:kid?.30:.405,w:kid?.40:.57,focus:kid?62:21,ok:false};
  assist=false;
  play.innerHTML=`<div class="finder"><div id="glass">
    <img draggable="false" src="${art(k)}" id="view" alt="${kid?'男孩站在凳子上举鱼灯，妹妹在下面扶凳子。':'烫了卷发的姐妹在理发店前大笑，老椅子在左侧。'}">
    <div id="crop"><b></b><b></b><b></b><b></b><i></i></div>
    <div class="markers"></div></div></div>
    <div class="deck">
      <div class="hint"><b>${kid?'把大宝的脸和鱼眼框进来':'拍清两姐妹的笑脸'}</b><p id="feedback" aria-live="polite"></p></div>
      <div class="sliders"><label>变焦<input type="range" id="zoom" aria-label="变焦，向左拉远" min="0" max="100" value="${kid?96:58}"><span id="mm"></span></label>
      ${kid?'':`<label>对焦<input type="range" id="focus" aria-label="对焦" min="0" max="100" value="21"><span id="distance"></span></label>`}</div>
      <div class="actions"><button id="help">提示</button><button id="shoot" aria-label="按下快门"><i></i></button></div>
    </div>`;
  const glass=$('glass');
  let drag=null;
  function mouse(e){
    let r=glass.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]
  }
  glass.onpointerdown=e=>{
    if(busy)return;
    glass.setPointerCapture(e.pointerId);
    const [x,y]=mouse(e),inFrame=Math.abs(x-shot.x)<shot.w/2&&Math.abs(y-shot.y)<shot.h/2;
    drag=inFrame?[shot.x-x,shot.y-y]:[0,0];glass.onpointermove(e);
  };
  glass.onpointermove=e=>{if(!drag||busy)return;let [x,y]=mouse(e);shot.x=x+drag[0];shot.y=y+drag[1];frame()};
  glass.onlostpointercapture=()=>drag=null;
  $('zoom').oninput=e=>{shot.w=.82-.0044*Number(e.target.value);frame()};
  if(!kid)$('focus').oninput=e=>{shot.focus=Number(e.target.value);frame()};
  on('help',()=>{assist=!assist;frame();$('help').textContent=assist?'收起':'提示'});
  on('shoot',shoot);frame()
}
function frame(){
  const a=shot,kid=a.key==='kid',w=a.w,h=a.h=w*32/27;
  a.x=clamp(a.x,w/2,1-w/2);a.y=clamp(a.y,h/2,1-h/2);
  const l=a.x-w/2,t=a.y-h/2,inside=(x,y)=>l<=x&&l+w>=x&&t<=y&&t+h>=y;
  const targets=kid?[[.49,.33,.036,.055],[.654,.083,.019,.033]]:[[.38,.347,.07,.125],[.61,.39,.07,.135]];
  const flags=targets.map(([x,y,dx,dy])=>inside(x-dx,y-dy)&&inside(x+dx,y+dy));
  const focus=Math.abs(a.focus-62)<=6,was=a.ok;
  a.ok=flags.every(Boolean)&&focus;
  a.extra=kid?inside(.36,.65)&&inside(.46,.84):inside(.085,.64)&&inside(.11,.76);
  if(!was&&a.ok)sound.ok();
  const crop=$('crop');
  Object.assign(crop.style,{left:l*100+'%',top:t*100+'%',width:w*100+'%',height:h*100+'%'});
  crop.classList.toggle('ok',a.ok);$('shoot').classList.toggle('ready',a.ok);
  $('view').style.filter='blur('+(focus?0:Math.min(8,Math.abs(a.focus-62)*.15))+'px)';
  $('mm').textContent=Math.round(28*.82/w)+' mm';
  if(!kid)$('distance').textContent=focus?'清晰':a.focus<62?'近了':'远了';
  const tooltip=!flags.every(Boolean)?(kid?'拖动白框，或向左调变焦拉远。':'移动白框或拉远，别裁掉谁的脸。'):!focus?'慢慢调对焦，让两张脸都清晰。':
    kid?(a.extra?'连扶凳子的小手也进来了。':'这下有一米七。要再拉远些吗？'):(a.extra?'椅子也有了。可以按快门了。':'两人正笑着。左边还有把老椅子。');
  $('feedback').textContent=assist?(!focus?'对焦调到六成，绿框亮起就能拍。':'拖框套住圆标。变焦拉到最左能拍到更多。'):tooltip;
  $('glass').querySelector('.markers').innerHTML=assist?targets.map(([x,y],i)=>`<em class="${flags[i]?'yes':''}" style="left:${100*x}%;top:${100*y}%"></em>`).join(''):'';
}
function flash(){
  sound.shutter();$('flash').animate([{opacity:.9},{opacity:0}],{duration:430,easing:'ease-out'})
}
function shoot(){
  if(mode!=='camera'||busy)return;
  if(!shot.ok){
    assist=true;$('help').textContent='收起';frame();sound.click();
    $('feedback').animate([{opacity:0},{opacity:1}],{duration:380});return
  }
  busy=true;flash();
  const photo={...shot};state[shot.key]=photo;state.photos.push(photo);
  setTimeout(()=>go(photo.key+'After'),510)
}
function dial(){
  show('dial');state.place='dial';save();picture('group');top('老渡口','第 36 张');
  play.innerHTML=`<div class="site" id="groupView"><div class="brackets"></div></div>
  <div class="deck timerDeck">
   <div class="hint"><b>把相机留在三脚架上</b><p id="feedback">走到妈跟前要七秒。拨好自拍，再按快门。</p></div>
   <div class="options" aria-label="自拍时间">${[0,2,10].map(x=>`<button id="sec${x}" aria-pressed="${x===0}">${x?x+' 秒':'关'}</button>`).join('')}</div>
   <div class="actions">${icon('timer')}<button id="shoot" aria-label="启动自拍"><i></i></button></div>
  </div>`;
  timer=0;
  for(const i of [0,2,10])on('sec'+i,()=>{
    timer=i;sound.tick();for(const j of [0,2,10])$('sec'+j).setAttribute('aria-pressed',i===j);
    $('feedback').textContent=['按了就照。那我站哪儿？','两秒，我只来得及给自己照个后脑勺。','十秒。够跑过去，还有空喘口气。'][[0,2,10].indexOf(i)];
    $('shoot').classList.toggle('ready',timer===10)
  });
  on('shoot',()=>{if(timer!==10){$('sec'+timer).click();return}countdown()})
}
function countdown(){
  show('run');sound.hold=true;sound.tick();top('自拍','走到人群中间');
  play.innerHTML=`<div class="site"><button id="into">${icon('walk')}跑进空位</button></div><div id="count"><b>10</b><span>红灯开始闪了。</span></div>`;
  let seconds=10,running=false;
  const updateCount=()=>{
    $('count').querySelector('b').textContent=String(seconds).padStart(2,'0');
    $('count').querySelector('span').textContent=running?(seconds>6?'背带绊了一下我的鞋。':seconds>3?'妈在往旁边让。':'她还想给我让地方。'):'点空位或按空格跑过去';
    sound.tick()
  };
  on('into',()=>{if(running)return;running=true;$('into').hidden=true;updateCount();sound.step();play.querySelector('.site').style.transform='translate(-50%,-50%) scale(1.19)'});
  clock=setInterval(()=>{
    if(pause.open||document.hidden)return;
    if(seconds===8&&!running)return;
    seconds--;updateCount();if(running&&seconds%2===0)sound.step();
    if(seconds===3)callMom()
  },1000)
}
function callMom(){
  show('choice');state.place='call';save();sound.hold=true;picture('group',52,50,1.16);top('还剩三秒','红灯闪得很快');
  play.innerHTML=`<section class="ask"><span class="eyeline">她又往边上挪了半步</span><h2>叫住她。</h2>
    ${btn('job','“姜师傅，帮我个忙。”','next','answer')}
    ${btn('name','“姜秀英！”','next','answer')}
    ${btn('mother','“妈，我手还抖。”','next','answer')}</section>`;
  for(const id of ['job','name','mother'])on(id,()=>{sound.tick();state.call=id;go('address');sound.hold=true})
}
function finalExposure(){
  show('expose');busy=true;sound.hold=true;$('where').innerHTML='';$('tools').innerHTML='';
  play.innerHTML='<div class="chorus"><span>渡口上，十几张嘴一齐喊</span><strong>都看我这儿！</strong></div>';
  setTimeout(()=>{flash();picture('together');play.innerHTML='<div class="develop">红星照相馆　 ·　 七天后</div>'},1750);
  if(state.photos.length<3)state.photos.push({key:'together',x:.5,y:.5,w:1,h:1});
  setTimeout(()=>{go('end');sound.ok()},4100)
}
function size(){
  show('choice');state.place='size';save();picture('together');top('红星照相馆','冲印单 · 036');
  play.innerHTML=`<section class="ask"><span class="eyeline">全镇的合影已经洗好</span><h2>给妈加洗一张。</h2>
    ${btn('wallet','小的，单留我们俩','next','answer')}
    ${btn('window','大的，挂新店橱窗','next','answer')}</section>`;
  for(const id of ['wallet','window'])on(id,()=>{sound.click();go(id)})
}
function caption(p){
  if(p.key==='kid')return p.extra?'头鱼是我俩舞的':'大宝，一米七';
  if(p.key==='twins')return p.extra?'双喜理发店，连椅子一起':'姐姐左边缺颗牙';
  return state.ending==='wallet'?'何师傅和她妈':'青鲤镇最后一场鱼灯会'
}
function area(p){
  return p.key==='together'&&state.ending==='wallet'?{x:.478,y:.493,w:.455,h:.72}:p
}
function album(index=2){
  show('album');picture('together');top('取相','共三张');
  let p=state.photos[index],a=area(p),ratio=(p.key==='together'?1.5:16/9)*a.w/a.h;
  play.innerHTML=`<div id="gallery">
    <div class="print" style="--aspect:${ratio}">
      <div class="printPhoto"><img src="${art(p.key)}" alt="${caption(p)}" style="width:${100/a.w}%;height:${100/a.h}%;left:${50-100*a.x/a.w}%;top:${50-100*a.y/a.h}%"></div>
      <div class="legend"><span>${caption(p)}</span><small>98　·　${34+index}</small></div>
    </div>
    <div class="galleryInfo"><div class="eyeline">青鲤照相馆　/　秋</div>
    <h2>都看我这儿</h2>
    <p>${p.key!=='together'?caption(p):({job:'她手里一有活儿，就知道怎么笑了。',name:'后来一翻到这张，我还听得见那一声“到”。',mother:'这回，手没抖。'})[state.call]}</p>
    <div class="strip">${state.photos.map((photo,i)=>`<button aria-label="第${i+34}张 ${caption(photo)}" id="pic${i}" class="${i===index?'selected':''}"><img src="${art(photo.key)}" alt=""><small>${i+34}</small></button>`).join('')}</div>
    <div class="row">${btn('save','保存照片','save')}${btn('different','换个尺寸','','textBtn')}</div>
    <div class="row">${btn('replay','再拍一卷','replay','textBtn')}<a href="design.html" target="_blank" rel="noopener">设计文档 ↗</a></div>
    </div></div>`;
  state.photos.forEach((_,i)=>on('pic'+i,()=>{sound.click();album(i)}));
  on('replay',confirmReset);on('different',()=>{state.ending='';size()});
  on('save',()=>exportPhoto(p,index))
}
async function exportPhoto(p,index){
  const img=new Image();img.src=art(p.key);
  try{
    await img.decode();const a=area(p),c=document.createElement('canvas'),ctx=c.getContext('2d');
    const w=c.width=1656,h=Math.round(1560*img.height*a.h/(img.width*a.w));c.height=h+176;
    ctx.fillStyle='#f7f0df';ctx.fillRect(0,0,w,c.height);
    ctx.drawImage(img,(a.x-a.w/2)*img.width,(a.y-a.h/2)*img.height,img.width*a.w,img.height*a.h,48,48,1560,h);
    ctx.fillStyle='#372e28';ctx.font='48px KaiTi, STKaiti, serif';ctx.fillText(caption(p),52,h+128);
    ctx.textAlign='right';ctx.fillStyle='#923721';ctx.font='32px monospace';ctx.fillText('1998  /  QINGLI    '+(34+index),1600,h+128);
    const link=document.createElement('a');link.href=c.toDataURL('image/jpeg',.95);link.download='青鲤镇-'+(34+index)+'-'+caption(p)+'.jpg';link.click()
  }catch{memo('暂时无法导出','请从网站打开游戏后保存，或直接截取这张相片。')}
}
window.addEventListener('keydown',e=>{
  if(pause.open||busy||e.ctrlKey||e.metaKey||e.altKey)return;
  if(mode==='bow'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();$(e.key==='ArrowLeft'?'hill':'river').click();return}
  if(e.key==='Escape'&&mode!=='title'){openMenu();return}
  const key=e.key,range=e.target.type==='range';
  if(mode==='camera'&&key.startsWith('Arrow')&&!range){
    e.preventDefault();shot.x+=key==='ArrowLeft'?-.018:key==='ArrowRight'?.018:0;shot.y+=key==='ArrowUp'?-.026:key==='ArrowDown'?.026:0;frame();return
  }
  if(e.repeat||![' ','Enter'].includes(key))return;
  if(e.target.closest('button,a')&&key==='Enter')return;
  if(e.target.closest('button,a')&&e.target.id!=='advance'&&e.target.id!=='shoot'&&e.target.id!=='into'&&!e.target.id.startsWith('sec'))return;
  const id={talk:'advance',camera:'shoot',dial:'shoot',run:'into',title:'begin'}[mode];
  if(id&&$(id)){e.preventDefault();$(id).click()}
});
// 竹篾、鳞片和两条独立摆动的尾鳍均在画布上绘制。
let carp=null;
function drawLantern(c,time){
  const t=time*.003;
  c.clearRect(0,0,440,236);
  c.save();c.translate(0,Math.sin(t)*4);
  function shape(path,fill,stroke='#9e301d',width=3){
    const p=new Path2D(path);c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)
  }
  function orb(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  const fire=c.createRadialGradient(233,129,12,229,106,143);
  fire.addColorStop(0,'#fffdd2');fire.addColorStop(.48,'#ffbb43');fire.addColorStop(.87,'#ef4924');fire.addColorStop(1,'#bd2516');
  c.shadowColor='#fc822cbb';c.shadowBlur=21;
  for(let i=0;i<2;i++){
    c.save();c.translate(143,123);c.rotate(Math.sin(t+i*.65)*.12);c.scale(1,i?-.94:1);
    shape('M8 2Q-54 8 -72 -28Q-104 -77 -129 -48Q-86 -129 -20 -42L14 -16Z','#ef5020');
    for(let j=0;j<3;j++)shape('M3 -12Q-36 -'+(8+j*13)+' -73 -50Q-31 -'+(14+j*14)+' 3 -17','#ffb735','#ffb735',1);
    c.restore()
  }
  shape('M174 75Q221 29 165 25Q275 20 288 65L201 79Z','#ff6420');
  shape('M189 168Q200 207 166 215Q241 222 258 166Z','#ff5b1b');
  shape('M114 123Q249 -23 397 98Q410 104 391 123Q407 135 386 146Q254 237 114 132Z',fire);
  c.shadowBlur=0;
  c.save();c.clip(new Path2D('M117 123Q223 15 309 64Q256 122 315 178Q205 201 117 132Z'));
  c.lineWidth=2.6;c.strokeStyle='#dc5221ca';
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
    c.beginPath();c.arc(138+35*i,49+29*j+i%2*14,19,-1.05,1.05);c.stroke()
  }
  c.restore();
  shape('M312 65Q263 115 323 166Q278 116 312 65','#ffe782','#bc3e21',4);
  for(let x=168;x<300;x+=43)shape('M'+x+' '+(x===168?87:63)+'q-15 47 4 '+(x===168?73:112)+'q-22 -49 -4 -'+(x===168?73:112),'#b93d1e8a','#b93d1e8a',1);
  orb(350,101,22,'#ffed9b');orb(350,101,17,'#401c1a');orb(356,95,5,'#fffbd9');
  shape('M313 132Q265 124 233 188Q292 178 313 132Z','#ff7d21');
  shape('M380 128L397 119L394 130Z','#7e2414');
  c.restore()
}
function bow(){
  show('bow');state.place='bow';save();picture('pier');top('头鱼第三拜','20:33');
  play.innerHTML='<div class="site" id="ritual"><button class="pin" id="hill">山上 · 新街</button><button class="pin" id="river">江面 · 老渡口</button><canvas id="lantern" width="440" height="236" aria-hidden="true"></canvas></div><div class="mapText"><span>这一拜，朝哪儿？</span><small>把鱼灯拖到一处，或点选地名</small></div>';
  const scene=$('ritual'),fish=$('lantern');
  carp=fish.getContext('2d');drawLantern(carp,0);
  let drag=false;
  function salute(key){
    if(busy)return;busy=true;drag=false;state.bow=key;
    const hill=key==='hill';
    fish.className=hill?'west':'east';fish.style.left=hill?'21%':'77%';fish.style.top=hill?'25%':'50%';
    $(key).classList.add('selected');sound.step();
    setTimeout(()=>{sound.tick();fish.classList.add('nod')},470);
    setTimeout(()=>{carp=null;go('salute')},1320)
  }
  on('hill',()=>salute('hill'));on('river',()=>salute('river'));
  fish.onpointerdown=e=>{if(busy)return;drag=true;fish.setPointerCapture(e.pointerId);fish.style.transition='none'};
  fish.onpointermove=e=>{
    if(!drag)return;
    const box=scene.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
    fish.style.left=clamp(x,.05,.95)*100+'%';fish.style.top=clamp(y,.05,.95)*100+'%';fish.className=x<.46?'west':'east';
    $('hill').classList.toggle('selected',x<.38);$('river').classList.toggle('selected',x>.62);
  };
  fish.onpointerup=e=>{
    if(!drag)return;drag=false;fish.style.transition='';
    const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
    if(x<.38||x>.62)salute(x<.38?'hill':'river');
    else{fish.style.left='49%';fish.style.top='62%'}
  }
}
function startAtmosphere(){
  const layer=$('air'),c=layer.getContext('2d'),low=matchMedia('(prefers-reduced-motion: reduce)');
  const motes=Array.from({length:57},()=>[Math.random(),Math.random(),Math.random(),Math.random()*5]);
  let last=0,was=false;
  function loop(t){
    requestAnimationFrame(loop);
    if(document.hidden||t-last<33)return;
    last=t;
    if(mode==='bow'&&carp&&!low.matches)drawLantern(carp,t);
    if(low.matches||!['title','talk','choice','bow'].includes(mode)||bg==='together'||pause.open){
      if(was)c.clearRect(0,0,layer.width,layer.height);
      was=false;return
    }
    const w=app.clientWidth,h=app.clientHeight;
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
    c.clearRect(0,0,w,h);was=true;
    c.globalCompositeOperation='lighter';
    const sec=t/1000;
    for(const [u,v,s,p] of motes){
      const x=w*u+12*Math.sin(p+.53*sec),y=h*((v+1-(sec*(.008+s*.025))%1)%1);
      c.fillStyle='rgba(255,149,52,'+((1+Math.sin(p*8+sec*1.2))*(mode==='title'?.29:.17))+')';
      c.beginPath();c.arc(x,y,.48+s*1.3,0,Math.PI*2);c.fill()
    }
    if((bg==='cover'||bg==='pier')&&w>h){
      const phase=(sec+1)%5.4;
      if(phase<2.3){
        const x=w*(bg==='cover'?.407:.68),y=h*(bg==='cover'?.26:.17),k=phase/2.3;
        for(let i=0;i<80;i++){
          const a=i*2.4,r=h*.109*(1-Math.exp(-phase*3.3))*(.56+.44*Math.sin(i*31));
          c.strokeStyle='rgba(255,176,97,'+(1-k)*(i%5===0?.33:.83)+')';c.lineWidth=1.3;
          const fx=Math.cos(a)*r,fy=Math.sin(a)*r;
          c.beginPath();c.moveTo(x+fx,y+fy+k*k*66);c.lineTo(x+fx*(.78+.19*k),y+fy*(.78+.19*k)+k*k*58);c.stroke()
        }
      }
    }
  }
  requestAnimationFrame(loop)
}

startAtmosphere();title();window.addEventListener('load',preload);

})();