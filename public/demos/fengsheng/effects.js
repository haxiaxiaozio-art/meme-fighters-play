'use strict';
const $ = id => document.getElementById(id);
const designNames = ['沪上暗影', '旧案卷宗', '零点信号', '黑名单原版'];
const ORIGINAL=3, shopOrder=[ORIGINAL,0,1,2];
const originalSlot=k=>+$('game').dataset[k]===ORIGINAL;
const designParts = {
 scene: '牌桌背景',
 frame: '角色与边框',
 card: '手牌样式',
 turn: '回合标识',
 fly: '情报传递',
 hit: '受伤反馈',
 clock: '倒计时',
 skin: '界面配色'
};
const styles = [
 ['外滩夜色', '黄铜相框', '金边信笺', '鎏金标尺', '火漆密信', '赤金裂痕', '怀表刻度', '墨绿鎏金'],
 ['密室地图', '泛黄拍立得', '牛皮卷宗', '档案红章', '机密卷宗', '朱砂盖印', '机械读秒', '琥珀书房'],
 ['情报中枢', '电子取景框', '战术蓝卡', '战术信号', '加密脉冲', '信号过载', '电子分段', '冷蓝终端'],
 ['黑名单牌桌','原版角色牌','原版功能牌','行动箭头','暗置牌背','弹孔冲击','原版进度条','黑名单界面']
];
const keys = Object.keys(designParts);
const defaults = {
 coins: 1800,
 artVersion: 1,
 useCustom: false,
 owned: keys.map(k => k + ORIGINAL),
 parts: Object.fromEntries(keys.map(k => [k, ORIGINAL])),
 music:true,
 sound: true,
 voices: true,
 speed: 1,
 auto: false,
 seconds: 30,
 light: false
};
let pref;
try {
 const saved = JSON.parse(localStorage.getItem('fs-demo3'));
 // IDs 0–2 stay stable. Only the old free grant (0) retires on the first upgrade.
 const upgrade=saved?.artVersion!==defaults.artVersion;
 const old=new Set(Array.isArray(saved?.owned)?saved.owned:[]);
 const owned=shopOrder.flatMap(i=>keys.map(k=>k+i).filter(tag=>i===ORIGINAL||((!upgrade||i!==0)&&old.has(tag))));
 const parts={...defaults.parts};
 if(!upgrade) for(const k of keys){
  const i=saved.parts?.[k];
  if(shopOrder.includes(i)&&owned.includes(k+i))parts[k]=i;
 }
 pref={...defaults,...saved,artVersion:defaults.artVersion,useCustom:!upgrade&&!!saved.useCustom,owned,parts};
 if(upgrade)save();
} catch {
 pref = structuredClone(defaults);
}
function save() { try { localStorage.setItem('fs-demo3', JSON.stringify(pref)); } catch {} }
function wear(o = pref.parts) { for (let key of keys) $('game').dataset[key] = o[key]; }

const icons = {
 music:'M9 18V5l12-3v13M9 9l12-3M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12-3a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 cards: 'M8 5h12v16H8z M5 18l-3-14 11-2 M11 9h6 M11 12h4',
 users: 'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M8.5 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8 M16 4a4 4 0 0 1 0 7 M18 15q4 1 4 6',
 bag: 'M4 8h16l1 13H3z M8 10V7a4 4 0 1 1 8 0v3 M9 14l3 3 3-3',
 palette: 'M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a2 2 0 0 1-2-2 2 2 0 0 1 2-2h6a3 3 0 0 0 3-3A6 6 0 0 0 12 3z M7.5 10.5h.01 M10.5 7.5h.01 M15.5 7.5h.01',
 book: 'M12 6Q6 1 2 4v15q5-3 10 1 5-4 10-1V4q-5-2-10 2v14',
 gear: 'M9 3l1-2h4l1 3 2 1 3-1 2 4-2 2v4l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-4L2 8l2-4 3 1z M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 sound: 'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q6 7 0 14',
 mute: 'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
 pause: 'M7 5v14M16 5v14',
 play: 'M6 3l14 9-14 9z',
 down: 'M6 9l6 6 6-6',
 up: 'M6 15l6-6 6 6',
 mail: 'M2 5h20v14H2z M2 6l10 8L22 6',
 arrow: 'M3 12h17 M13 5l7 7-7 7',
 clock: 'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6l3 2M9 1h6',
 log: 'M5 3h14v18H5z M8 8h8M8 12h8M8 16h5',
 close: 'M5 5l14 14M19 5L5 19',
 redo: 'M4 3v6h6 M4 9a9 9 0 1 1 0 7',
 eye: 'M1 12q11-16 22 0-11 16-22 0zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 coin: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6l5 6-5 6-5-6z',
 mark: 'M6 4l6-2 8 3v7q0 6-8 10-8-4-8-10V5z M9 11l2 2 5-5',
 send: 'M2 10L22 2l-8 20-3-9z M11 13L22 2',
 bolt: 'M14 2L3 14h8l-1 8 11-13h-8z',
 stack: 'M2 8l10-5 10 5-10 5z M2 12l10 5 10-5M2 16l10 5 10-5',
 trash: 'M4 7h16 M9 7V4h6v3 M7 7l1 13h8l1-13 M10 11v6 M14 11v6',
 lock: 'M5 10h14v11H5z M8 10V6a4 4 0 1 1 8 0v4M12 14v3',
 alert: 'M12 3L2 20h20z M12 9v4M12 16v.4',
 flame: 'M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 1-5 1-7z',
 swap: 'M4 8h15l-4-4 M20 16H5l4 4',
 search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M20 20l-4.2-4.2'
};

function icon(s, w = 18) {
 return '<svg width="' + w + '" height="' + w + '" viewBox="0 0 24 24" stroke="currentColor" stroke-width="' + (s === 'pause' ? 3.2 : 1.75) + '" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (icons[s] || icons.alert) + '"/></svg>';
}

function originalPortrait(id,half=false){
 const n=id===23?0:id;
 return '<div class="photo air-portrait'+(half?' half':'')+'" data-role="'+n+'" style="--portrait-ratio:'+278/390+';background-position:'+((n%6)*20)+'% '+(Math.floor(n/6)*100/3)+'%"></div>';
}
// Act*_1 .. Act*_5 use blue, red, black, red-black, blue-black.
// The embedded trial prints alternate draw/discard for 军情, 潜伏, 酱油.
function originalPrint(x,privateTest=false){
 const row=x.id===13 ? 13+[1,0,2][x.test??1]*2+(x.delta===-1?1:0) : x.id;
 const tone=[1,0,2,3,4][x.c]??2;
 const col=(row===7||row===11)?2:(row===8?Math.min(tone,1):tone);
 const way=[0,1,1,2,2,1,2,2,0,2,0,2,1,1,1,1,1,1,1][row];
 // Never put a hidden probe target or reward into the rendered markup.
 if(privateTest&&x.id===13)return {row:0,col:3};
 return {row,col,way,relabel:tone!==col};
}
function deckTile(row,col,cls=''){
 return '<span aria-hidden="true" class="air-print '+cls+'" data-print="'+row+'-'+col+'" style="background-position:'+(col*25)+'% '+(row*100/18)+'%"></span>';
}
const airBack=m=>deckTile(0,m===2?2:m===1?1:0,'air-back');
const printedCard=x=>originalSlot('card')&&!customArt('icon'+x.id);
const FACE = id => {
 if(customArt('face'+id))return '<div class="photo userArt" style="background-image:var(--custom-face'+id+')"></div>';
 if(originalSlot('frame'))return originalPortrait(id);
 let k = (id - 1) % 12;
 return '<div class="photo" style="background-image:url(assets/agents'+(id<=12?1:2)+'.webp);background-position:' + (k % 4 * 100 / 3) + '% ' + Math.floor(k / 4) * 50 + '%"></div>';
};
const ART = id => customArt('icon'+id)?'<div class="art userArt" style="background-image:var(--custom-icon'+id+')"></div>':originalSlot('card')?deckTile(originalPrint({id,c:1}).row,originalPrint({id,c:1}).col,'air-sample'):'<div class="art" style="background-position:' + ((id - 1) % 4 * 100 / 3) + '% ' + Math.floor((id - 1) / 4) * 100 / 3 + '%"></div>';

let ac,musicBus,effectBus,voiceBus,musicLoop,nextBeat=0,beatIndex=0;
const reduced=()=>pref.light||matchMedia('(prefers-reduced-motion: reduce)').matches;
function audioReady(){
 if(!ac){
  if(!navigator.userActivation?.hasBeenActive)return false;
  ac=new AudioContext();
  effectBus=ac.createGain();musicBus=ac.createGain();
  effectBus.gain.value=.62;musicBus.gain.value=0;
  const comp=ac.createDynamicsCompressor();
  voiceBus=ac.createGain();voiceBus.gain.value=.8;voiceBus.connect(comp);
  effectBus.connect(comp);musicBus.connect(comp);comp.connect(ac.destination);
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{});
 return true;
}
function note(bus,time,freq,tail,volume,wave='sine',end=freq,attack=.008){
 const o=ac.createOscillator(),env=ac.createGain(),g=env.gain;
 o.type=wave;o.frequency.setValueAtTime(freq,time);
 if(end!==freq)o.frequency.exponentialRampToValueAtTime(end,time+tail);
 g.setValueAtTime(.00001,time);g.exponentialRampToValueAtTime(volume,time+attack);
 g.exponentialRampToValueAtTime(.00001,time+tail);
 o.connect(env).connect(bus);o.start(time);o.stop(time+tail+.02)
}
function rustle(at,len,cutoff,gain){
 const b=ac.createBuffer(1,Math.ceil(len*ac.sampleRate),ac.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(i/d.length*Math.PI)**2;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=b;f.type='bandpass';f.frequency.value=cutoff;f.frequency.exponentialRampToValueAtTime(cutoff*.34,at+len);g.gain.value=gain;
 s.connect(f).connect(g).connect(effectBus);s.start(at);
}
// Original 16-bar score, eight pulses per bar. Schedule ahead against the audio clock.
const chords=[[38,53,57,64],[34,50,57,60],[31,50,55,58],[33,49,55,58],[38,53,57,60],[36,52,55,62],[34,50,53,57],[33,49,52,55]];
const theme=[[69,0,0,72,0,69,65,0],[0,0,62,0,64,65,0,0],[67,0,0,0,65,0,62,0],[61,0,0,64,0,0,0,0],
 [0,69,0,72,74,0,0,0],[72,0,67,0,64,0,0,0],[65,0,0,62,0,57,0,0],[61,0,0,0,0,0,0,0]];
function scoreTick(){
 if(!ac||ac.state!=='running')return;
 const hz=n=>440*2**((n-69)/12),beat=60/76/2;
 if(nextBeat<ac.currentTime)nextBeat=ac.currentTime+.03;
 while(nextBeat<ac.currentTime+.2){
  let t=nextBeat,j=beatIndex%8,bar=Math.floor(beatIndex/8)%16,c=chords[bar%8],mel=theme[bar%8][j];
  if(j===0||j===4)note(musicBus,t,hz(c[0]+(j===4?12:0)),1.8,.12,'triangle');
  if(j===0)for(let n of c.slice(1))note(musicBus,t,hz(n),4.1,.05,'sine',hz(n)*1.002,.43);
  if([1,3,6].includes(j))note(musicBus,t,hz(c[j===1?1:j===3?3:2]),1.4,.043,'triangle');
  if(mel){
   const pitch=hz(mel+(bar>=8?12:0));
   note(musicBus,t,pitch,2.8,.09);note(musicBus,t,pitch*2.001,1.1,.018);
   note(musicBus,t+.245,pitch,1.6,.018)
  }
  if(j%2===0)note(musicBus,t,90,.17,.049,'sine',44);
  nextBeat+=beat;beatIndex++;
 }
}
function syncMusic(){
 if(vertical.matches||stageName||document.hidden||paused||!pref.voices)stopVoices();
 const on=pref.music&&!vertical.matches&&!stageName&&!document.hidden&&!g?.end&&!paused;
 if(!on&&!ac)return;
 try{
  if(!audioReady())return;
  musicBus.gain.setTargetAtTime(on?.32:0,ac.currentTime,.08);
  clearInterval(musicLoop);
  if(on){scoreTick();musicLoop=setInterval(scoreTick,100)}
 }catch{}
}
function sound(type){
 if(!pref.sound||document.hidden||vertical.matches)return;
 try{
  if(!audioReady())return;
  const t=ac.currentTime,play=(at,f,d,v,w='sine',to=f)=>note(effectBus,t+at,f,d,v,w,to);
  if(type==='flight'){rustle(t,.32,3400,.17);play(.03,300,.3,.04,'sine',850);return}
  if(type==='hit'||type==='out'){rustle(t,.18,1900,.3);play(0,185,.47,.23,'triangle',40);play(.08,86,.6,.16,'sine',31);if(type==='hit')return}
  if(type==='lock'){rustle(t,.07,5200,.45);rustle(t+.12,.08,2400,.4);play(.11,1200,.32,.086,'triangle',630);play(.12,132,.26,.12);return}
  if(type==='heal'){rustle(t,.52,2400,.23)}
  if(type==='click'){play(0,585,.075,.049,'triangle',360);return}
  const seq={warning:[880],turn:[294,440,587],heal:[440,554,659],gain:[523,784],out:[247,185,124],win:[294,370,440,587,880],
    '破译猜中':[523,659,784],'已破译':[784,523],'已识破':[988,247],'调包':[494,330,494],'截获':[262,392,523],'试探':[732,732],'调虎离山':[523,392,330]}[type]||[392,523];
  seq.forEach((f,i)=>play(i*.093,f,type==='warning'?.15:.39,.083,'triangle'))
 }catch{}
}
function pos(i) {
 const a = $('game').getBoundingClientRect();
 const el = $('p' + i);
 if (!el) return { x: a.width / 2, y: a.height / 2, w: 120, h: 120 };
 const b = el.getBoundingClientRect();
 return { x: b.left + b.width / 2 - a.left, y: b.top + b.height / 2 - a.top, w: b.width, h: b.height };
}

function overlay(cls, html, x, y) {
 const el = document.createElement('div');
 el.className = cls;
 el.innerHTML = html;
 el.style.left = x + 'px';
 el.style.top = y + 'px';
 $('layer').append(el);
 return el;
}

function dissolve(el, ms) {
 const a = el.animate([
  { opacity: 0, transform: 'translate(-50%, -18%) scale(.92)' },
  { opacity: 1, offset: .14, transform: 'translate(-50%, -50%) scale(1)' },
  { opacity: 1, offset: .76, transform: 'translate(-50%, -68%) scale(1)' },
  { opacity: 0, transform: 'translate(-50%, -92%) scale(.96)' }
 ], { duration: ms, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
 a.onfinish = () => el.remove();
}

function flight(f) {
 if(reduced())return;
 const a = pos(f.from), b = pos(f.to);
 const m = +$('game').dataset.fly || 0;
 const duration = Math.max(220, 860 / pref.speed);
 const gameW = $('game').clientWidth, gameH = $('game').clientHeight;
 let cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
 cx += (gameW / 2 - cx) * .42;
 cy += (gameH * .40 - cy) * .48;

 for (const p of [a, b]) {
  const dx = cx - p.x, dy = cy - p.y;
  const rx = Math.max(44, p.w * .46), ry = Math.max(44, p.h * .46);
  const shift = Math.min(.55, 1 / Math.max(Math.abs(dx) / rx, Math.abs(dy) / ry, 1));
  p.x += dx * shift;
  p.y += dy * shift;
 }

 const line = overlay('line', '<svg width="100%" height="100%"><path fill="none" stroke-width="2.5" stroke="currentColor" stroke-dasharray="' + ['8 5', '3 6', '16 4', '6 3'][m] + '" d="M' + a.x + ' ' + a.y + ' Q' + cx + ' ' + cy + ' ' + b.x + ' ' + b.y + '"/></svg>', 0, 0);
 let tokenHtml;
 if (f.open && m===ORIGINAL && f.card && printedCard(f.card)) {
  tokenHtml=airHand(f.card,f.m,'flight-print');
 } else if (f.open) {
  tokenHtml = '<div class="fly-card c' + f.c + '"><span>' + colorText(f.c) + '</span><b>公开</b></div>';
 } else if(customArt('back')){tokenHtml='<div class="envelope"></div>'}else if(m===ORIGINAL){tokenHtml=airBack(f.m)}else if (m === 0) {
  tokenHtml = '<img src="assets/seal.webp" alt="">';
 } else if (m === 1) {
  tokenHtml = '<b>机 密</b>';
 } else {
  tokenHtml = '<span class="fly-pulse">' + icon('mail', 32) + '</span>';
 }
 const o = overlay('flying', tokenHtml, 0, 0);
 const k = [];
 for (let i = 0; i <= 24; i++) {
  const t = i / 24, u = 1 - t;
  const x = u * u * a.x + 2 * t * u * cx + t * t * b.x;
  const y = u * u * a.y + 2 * t * u * cy + t * t * b.y;
  k.push({
   transform: 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%) scale(' + (.76 + Math.sin(Math.PI * t) * .36) + ')',
   opacity: Math.min(1, u * 8, t * 8)
  });
 }
 const anim = o.animate(k, { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
 anim.onfinish = () => { line.remove(); o.remove(); };
}

function feedback(f) {
 if(f.type==='voice'){queueVoice(f);return}
 if(f.type==='action'&&['锁定','亮剑','换日'].includes(f.label))return;
 sound(f.type==='fly'?'flight':f.type==='action'?f.label:f.type);
 if (f.type === 'fly') { if (!pref.light) flight(f); return; }
 if(f.type==='turn'){
  if(!reduced())$('turn-banner').animate([{opacity:.3,translate:'0 -5px'},{opacity:1,translate:'0 0'}],{duration:320});return
 }
 let i = f.i ?? f.to;
 let pt = pos(i);
 let h = f.type === 'hit';
 let t = $('p' + i);
 if(!reduced())animateBadge(f,pt);
 if (h && t && !reduced()) {
  t.animate([
   { transform: 'translateX(0)' },
   { transform: 'translateX(-6px)', filter: 'brightness(1.25)' },
   { transform: 'translateX(5px)' },
   { transform: 'translateX(-2px)' },
   { transform: 'translateX(0)' }
  ], { duration: 320, easing: 'ease-out' });
 }
 // Offset burst slightly toward upper edge of seat so it NEVER obscures character names at the bottom.
 const oy = pt.y-pt.h/2-5;
 let txt = f.type === 'out'
  ? '已出局'
  : f.type === 'heal'
   ? '烧毁 · 黑 -1'
   : f.type === 'action'
    ? f.label
    : f.type==='lock'?'已锁定':h
     ? (isDual(f.c) ? colorText(f.c) + ' +1 · 受伤' : '受伤 +1')
     : colorText(f.c) + '情报 +1';
 let sub = h ? '<small>黑情报 ' + Math.max(0, f.n - 1) + ' → ' + f.n + '</small>' : '';
 let o = overlay('burst ' + f.type, txt + sub, Math.max(72,Math.min(innerWidth-72,pt.x)),Math.max(54,oy));
 if(reduced()){o.style.transform='translate(-50%,-50%)';setTimeout(()=>o.remove(),720)}else dissolve(o,Math.max(720,1280/pref.speed));
}

function clockFace(time, total, actorIdx = -1) {
 const left = total > 0 ? Math.max(0, Math.min(1, time / total)) : 0;
 const n = Math.max(0, Math.ceil(time / 1000));
 const timerEl = $('timer');
 if (timerEl) {
  timerEl.classList.toggle('urgent', n <= 5 && total > 0);
  timerEl.style.setProperty('--left', left);
 }
 if ($('clockNum')) $('clockNum').textContent = n + 's';
 // Update per-seat live countdown bar
 document.querySelectorAll('.seat-clock i').forEach(el => {
  const seatIdx = Number(el.dataset.seat);
  if (seatIdx === actorIdx && total > 0) {
   el.style.transform = 'scaleX(' + left + ')';
   el.parentElement.classList.add('active');
   el.parentElement.classList.toggle('urgent', n <= 5);
  } else {
   el.style.transform = 'scaleX(0)';
   el.parentElement.classList.remove('active', 'urgent');
  }
 });
}

function animateBadge(f,pt){
 const hit=f.type==='hit',lock=f.type==='lock',label=f.label||'';
 const size=Math.min(92,pt.w*.8,pt.h*.71);
 const glyph=lock?'lock':hit?'alert':f.type==='heal'?'flame':f.type==='gain'?'mail':
  /识破|警觉/.test(label)?'mark':/调包|调离|转移/.test(label)?'swap':/破译|试探|速译/.test(label)?'search':'bolt';
 const line=hit?'<path d="M12 0L9 10 2 7l6 6-7 7 10-4 4 7v-9l8-6-9 2Z" fill="#ffe2c8"/>':'';
 const stamp=hit?'wound':lock?'lock':glyph==='swap'?'swap':glyph==='mark'?'deny':glyph==='search'?'aim':'';
 const art=stamp&&originalSlot(hit?'hit':'skin')?'<i class="air-fx '+stamp+'"></i>':hit?'<svg viewBox="0 0 24 24" width="100%" height="100%">'+line+'</svg>':icon(glyph,Math.round(size*.54));
 const o=overlay('fx-sigil '+f.type,art,pt.x,pt.y-pt.h*.1);
 o.style.setProperty('--size',size+'px');
 const dur=Math.max(440,850/pref.speed);
 const k=lock?[1.7,.84,1.06,1]:hit?[.35,1.24,1.07,1.45]:[.54,1,.94,1.15];
 const anim=o.animate(k.map((v,i)=>({opacity:[0,1,.94,0][i],offset:[0,.19,.62,1][i],transform:'translate(-50%,-50%) scale('+v+') rotate('+(lock?[35,-4,0,0][i]:0)+'deg)'})),{duration:dur,easing:'ease-out'});
 anim.onfinish=()=>o.remove();
 if(hit||f.type==='heal'){
  for(let i=0;i<10;i++){
   const angle=i*.628,dx=Math.cos(angle)*size*.8,dy=Math.sin(angle)*size*.7;
   let s=overlay('spark '+f.type,'',pt.x,pt.y-pt.h*.12);
   s.animate([{opacity:1,transform:'scale(1.3)'},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.25)'}],{duration:dur*.78,easing:'ease-out'}).onfinish=()=>s.remove()
  }
 }
}

// Original AIR calls. The announcement follows the player's guess, never the private result.
const voiceCache=new Map(), voiceQueue=[];
let speaking=null;
function voiceKey(f){
 if(f.kind==='skill')return 'skill/'+f.role+'/'+(f.value||voiceSkills[f.role]);
 if(f.kind==='decode')return 'decode'+f.sex+[2,1,3][f.value]; // 红、蓝、黑
 if(f.kind==='info')return 'info/'+f.sex+[2,3,1][f.value]; // 文本、密电、直达
 return 'card/'+f.value+'/'+f.sex;
}
function stopVoices(){
 voiceQueue.length=0;
 const prev=speaking; speaking=null;
 if(prev?.src){prev.src.onended=null;prev.src.stop()}
}
function queueVoice(f,preview=false){
 if(!pref.voices||vertical.matches||document.hidden||(!preview&&(paused||stageName))||!audioReady())return;
 if(preview)stopVoices();
 const key=voiceKey(f),bank=voiceBank[key];
 if(!bank)return;
 const priority=f.kind==='decode'?3:f.kind==='skill'?2:1;
 const line={key,variant:Math.floor(Math.random()*bank.length),priority,at:performance.now()};
 // Do not play a backlog of outdated calls when the AI is fast-forwarding.
 if(priority===3 && speaking?.priority===1)stopVoices();
 if(priority>1||pref.speed>1)for(let i=voiceQueue.length-1;i>=0;i--)if(voiceQueue[i].priority===1)voiceQueue.splice(i,1);
 if(voiceQueue.length>=2&&priority===1)return;
 voiceQueue.push(line);
 voiceQueue.sort((a,b)=>b.priority-a.priority);
 playNextVoice();
}
async function playNextVoice(){
 if(speaking)return;
 while(voiceQueue.length&&performance.now()-voiceQueue[0].at>(voiceQueue[0].priority===1?1150:3200))voiceQueue.shift();
 if(!voiceQueue.length)return;
 const line=speaking=voiceQueue.shift(),id=line.key+'#'+line.variant;
 const finish=()=>{if(speaking===line){speaking=null;playNextVoice()}};
 try{
  if(!voiceCache.has(id)){
   const bytes=Uint8Array.from(atob(voiceBank[line.key][line.variant]),c=>c.charCodeAt(0));
   if(voiceCache.size>=24)voiceCache.delete(voiceCache.keys().next().value);
   voiceCache.set(id,ac.decodeAudioData(bytes.buffer));
  }
  const buffer=await voiceCache.get(id);
  if(speaking!==line)return;
  const src=line.src=ac.createBufferSource();src.buffer=buffer;src.connect(voiceBus);
  src.onended=finish;src.start();
 }catch(err){voiceCache.delete(id);console.warn('语音解码失败',id,err);finish()}
}
