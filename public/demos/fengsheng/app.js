'use strict';
let g, started = false, selected = null, mode = '', target = null, burnUid = null, subStep = '';
let paused = false, panel = '', seconds = 0, total = 0, lastFrame = performance.now(), alarm = 0, reward = 0;
let setup = {}, shopTab = 0, discardTab = 'all', peek = false, toastTimer;
let feedState = 'normal'; // 'normal' | 'open' | 'collapsed'
let popState = null;
const vertical=matchMedia('(orientation: portrait) and (max-width: 1024px), (orientation: portrait) and (pointer: coarse)');
function checkOrientation(){
 const hint=$('rotate');
 if(vertical.matches){
  $('rotationNote').textContent=g&&!g.end&&!stageName?'对局和倒计时已暂停，横屏后继续':'风声　·　八人身份局';
  if(!hint.open)hint.showModal();
 }else if(hint.open)hint.close();
 lastFrame=performance.now();
 syncMusic();
}
$('rotate').addEventListener('cancel',e=>e.preventDefault());
vertical.addEventListener('change',checkOrientation);

const skill = { skill: true };
const difficulties = ['简单', '普通', '困难'];
const shortFactions = ['潜', '军', '酱'];
const pad = n => String(n).padStart(2, '0');
const player = p => pad(p.i + 1) + ' ' + p.name;
const btn = (a, l, c = '', title = '') =>
 '<button data-act="' + a + '" class="' + c + '"' + (title ? ' title="' + title + '" aria-label="' + title + '"' : '') + '>' + l + '</button>';

function toast(s) {
 $('toast').textContent = s;
 $('toast').classList.add('show');
 clearTimeout(toastTimer);
 toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2200);
}

function clearChoice() {
 selected = null;
 mode = '';
 target = null;
 burnUid = null;
 subStep = '';
}

function closePopover() {
 popState = null;
 $('popover').hidden = true;
}

function pipsHtml(blackCount) {
 const cls = blackCount >= 2 ? 'pips danger' : 'pips';
 let s = '<span class="' + cls + '" title="黑情报警戒：' + blackCount + ' / 3">';
 for (let i = 0; i < 3; i++) s += '<i class="' + (i < blackCount ? 'on' : '') + '"></i>';
 return s + '</span>';
}

function infoCount(p) {
 return '<span class="intel-mini">' +
  [0, 1, 2].map(c => '<span class="ic c' + c + '" title="' + baseColors[c] + '情报"><i></i>' + g.count(p, c) + '</span>').join('') +
  '</span>';
}

function formatLogMsg(msg) {
 return msg
  .replace(/(红黑双色|红黑)/g, '<span class="tag-d">$1</span>')
  .replace(/(蓝黑双色|蓝黑)/g, '<span class="tag-d">$1</span>')
  .replace(/(红情报|红色|潜伏)/g, '<span class="tag-r">$1</span>')
  .replace(/(蓝情报|蓝色|军情)/g, '<span class="tag-b">$1</span>')
  .replace(/(黑情报|黑色)/g, '<span class="tag-k">$1</span>')
  .replace(/(濒危！|触发濒危！|再受伤将濒危！|出局)/g, '<span class="tag-w">$1</span>');
}

function topbar() {
 $('start').innerHTML = '八人身份局 <small>' + difficulties[g.diff] + '人机</small> ' + icon('down', 14);
 const totalDiscard = g.discard.length + g.probeDiscard.length;
 $('round').innerHTML =
  '<span class="stat-pill" title="存活人数">' + icon('users', 15) + '<b>' + g.live.length + '</b>/8</span>' +
  '<span class="stat-pill" title="当前轮次">第 <b>' + pad(g.round) + '</b> 轮</span>' +
  '<span class="stat-pill hide-sm" title="牌库剩余">' + icon('stack', 15) + '牌库 <b>' + g.deck.length + '</b></span>' +
  btn('discard', icon('trash', 15) + '弃牌 <b>' + totalDiscard + '</b>', 'stat-pill clickable', '查看弃牌堆与试探弃牌');
 $('toolbar').innerHTML =
  btn('shop', icon('palette', 16) + '<span>外观 DIY</span>', 'diy-btn', '外观 DIY 与商店') +
  btn('help', icon('book', 16), '', '行动手册') +
  btn('speed', pref.speed + '×', 'speed', '切换电脑行动速度') +
  btn('music',icon('music',16),'music'+(pref.music?' playing':''),pref.music?'关闭音乐':'开启音乐')+
  btn('sound', icon(pref.sound ? 'sound' : 'mute', 16), '', pref.sound ? '关闭音效' : '开启音效') +
  btn('pause', icon('pause', 16), '', '暂停游戏') +
  btn('settings', icon('gear', 16), '', '设置与重开');
}

function pilesWidget() {
 const topDisc = g.discard[0]?.card;
 const discTopHtml = topDisc
  ? '<div class="pile-stack discard-top c' + topDisc.c + '" style="background:var(--c-bg);border-color:var(--c-edge)">' + colorText(topDisc.c) + '</div>'
  : '<div class="pile-stack">空</div>';
 $('piles').innerHTML =
  '<div class="pile-box" title="剩余可抽牌数"><div class="pile-stack">' + g.deck.length + '</div><div class="pile-meta"><b>牌库</b><small>余 ' + g.deck.length + ' 张</small></div></div>' +
  '<button class="pile-box clickable" data-act="discard" title="点击查看弃牌堆（算牌）">' + discTopHtml + '<div class="pile-meta"><b>弃牌堆 ' + g.discard.length + '</b><small>试探移出 ' + g.probeDiscard.length + '</small></div></button>';
}

function feedWidget() {
 const el = $('feed');
 el.className = feedState === 'open' ? 'open' : feedState === 'collapsed' ? 'collapsed' : '';
 const toggleIcon = feedState === 'open' ? '收起' : '展开';
 const count = feedState === 'open' ? 24 : 4;
 el.innerHTML =
  '<div class="feed-head">'+btn('log',icon('log',14)+' 战报','feed-log','查看战报与应对说明')+'<div class="feed-acts">' +
  btn('feedToggle', toggleIcon, '', '展开或收起战报') +
  btn('log', '全部', '', '查看完整对局记录') +
  '</div></div>' +
  '<div class="feed-list">' +
  g.log.slice(0, count).map(l => '<div class="feed-item">' + formatLogMsg(l.msg) + '</div>').join('') +
  '</div>';
}

function possible() {
 if (g.phase === 'receive' && g.actor === 0 && subStep === 'transfer') return g.valid('other', g.me);
 if (!selected) return [];
 if (mode === 'send' && g.method(g.me, selected) === 2) return g.valid('other');
 if(mode==='play'||g.phase==='interrupt')return g.valid(g.targetKind(selected),g.me);
 return [];
}

function identityTagHtml(p) {
 const team = g.teamOf(p);
 if (team != null) {
  return '<button class="id-tag team' + team + '" data-act="pop:tag:' + p.i + '" title="已公开/查明身份">' + factions[team] + '</button>';
 }
 const note = g.notes[p.i];
 if (note != null && note !== '') {
  if (String(note).startsWith('!')) {
   const ex = Number(String(note).slice(1));
   return '<button class="id-tag excl" data-act="pop:tag:' + p.i + '" title="点击修改身份标记">非' + shortFactions[ex] + '</button>';
  }
  const t = Number(note);
  return '<button class="id-tag mark team' + t + '" data-act="pop:tag:' + p.i + '" title="点击修改身份标记">' + shortFactions[t] + '?</button>';
 }
 const exList = g.me.excluded[p.i];
 if (exList?.length) {
  return '<button class="id-tag excl" data-act="pop:tag:' + p.i + '" title="试探已排除：' + exList.map(k => factions[k]).join('、') + '（点击标记）">非' + shortFactions[exList[0]] + '</button>';
 }
 return '<button class="id-tag" data-act="pop:tag:' + p.i + '" title="点击快速标记推测身份">?</button>';
}

function seatClasses(p) {
 const curr = g.turn === p.i && !g.end && !!g.part;
 const rec = g.q?.to === p.i;
 const allow = possible().includes(p);
 const risk = !p.dead && g.count(p, 2) >= 2;
 return [
  curr ? 'current' : '',
  rec ? 'arrival' : '',
  p.dead ? 'dead' : '',
  allow ? 'allowed' : '',
  target === p.i ? 'chosen' : '',
  risk ? 'risk' : ''
 ].filter(Boolean).join(' ');
}

function seatStatusChip(p) {
 const chip=(label,short,kind='')=>'<span class="seat-status '+kind+'" data-short="'+short+'">'+label+'</span>';
 if (possible().includes(p)) return target===p.i ? chip('已选定','选中','pick') : chip('可指定','可选','pick');
 if (p.dead) return chip('已出局','出局','dead');
 if (g.danger?.t === p) return chip('濒危','濒危','warn');
 if (g.locked.has(p.i)) return chip('已锁定','锁定','lock');
 if (g.isAway(p.i)) return chip('已调离','调离','away');
 if (g.q?.to === p.i) return g.phase==='receive' ? chip('情报到达','到达') : chip('传递中','传递');
 if (g.turn === p.i && !g.end && g.part) return chip('回合中','回合');
 if (g.count(p, 2) >= 2) return chip('危险 2黑','2黑','warn');
 return '';
}

function deskIntelHtml(p) {
 const chips = p.intel.map(x =>
  '<button class="mini-chip c' + x.c + '" data-act="pop:intel:' + p.i + '" title="' + colorText(x.c) + '情报 · ' + names[x.id] + '">' + colorText(x.c) + '</button>'
 );
 if (g.q && g.q.to === p.i) {
  const known = g.seen(g.me);
  const lbl = known ? colorText(g.q.x.c) + '·到' : ways[g.q.m];
  chips.push('<span class="mini-chip transit-dock" title="情报正在此座位面前">' + lbl + '</span>');
 }
 const limit=[3,4,5].includes(p.i)?4:5;
 if(chips.length>limit)chips.splice(limit-1, chips.length-limit+1,btn('pop:intel:'+p.i,'+'+(chips.length-limit+1),'mini-chip more'));
 return chips.length ? '<div class="desk-intel">' + chips.join('') + '</div>' : '';
}

function table() {
 $('seats').innerHTML = g.ps.slice(1).map(p =>
  '<div class="seat-wrap" data-seat="' + p.i + '">' +
   '<div id="p' + p.i + '" class="seat ' + seatClasses(p) + '" data-act="seat:' + p.i + '" role="button" tabindex="0" aria-label="' + player(p) + '">' +
    '<div class="seat-bust">' +
     (p.hidden?FACE(23):customArt('face'+p.r)?FACE(p.r):bodyCard(p.r))+(p.hidden?'<span class="hidden-num">'+pad(p.i+1)+'</span>':'')+
     '<span class="seat-num">' + pad(p.i + 1) + '</span>' +
     seatStatusChip(p) +
     identityTagHtml(p) +
     (p.dead&&originalSlot('frame')?'<i class="air-out" style="background-position:'+p.team*50+'% 0"></i>':'') +
     '<div class="seat-meta">' +
      '<strong class="seat-name">' + p.name + '</strong>' +
      '<span class="seat-hand" title="手牌数">' + icon('cards', 12) + p.hand.length + '</span>' +
     '</div>' +
    '</div>' +
    '<div class="seat-bar" role="button" tabindex="0" data-act="pop:intel:' + p.i + '" title="点击查看此玩家情报区">' +
     infoCount(p) + pipsHtml(g.count(p, 2)) +
    '</div>' +
    '<div class="seat-clock"><i data-seat="' + p.i + '"></i></div>' +
   '</div>' +
   deskIntelHtml(p) +
  '</div>'
 ).join('');

 // Self command panel (Left of Dock)
 const me = g.me, r = me.r;
 const myChips = me.intel.slice(0,4).map(x =>
  '<button class="mini-chip c' + x.c + '" data-act="pop:intel:0" title="' + colorText(x.c) + '情报 · ' + names[x.id] + '">' + colorText(x.c) + '</button>'
 ).join('');
 $('mine').innerHTML =
  '<button id="p0" data-act="seat:0" class="self ' + seatClasses(me) + '" title="点击查看角色档案">' +
   FACE(r) + '<span class="seat-num">01</span>' + seatStatusChip(me) + '<span class="seat-clock"><i data-seat="0"></i></span>'+ 
  '</button>' +
  '<div class="self-info">' +
   '<div class="self-top">' + btn('seat:0', me.name + ' <i>我</i>', 'myname', '查看个人档案') + '</div>' +
   '<div class="faction-row">' +
    '<span class="faction-pill team' + me.team + '">' + icon('mark', 12) + factions[me.team] + '</span>' +
    pipsHtml(g.count(me, 2)) +
   '</div>' +
   '<div class="self-goal" title="' + g.objective(me) + '">目标：' + (me.team === 2 ? missions[me.r] : '集齐 3 张' + baseColors[me.team] + '情报') + '</div>' +
   '<button data-act="pop:intel:0" class="self-intel-row">'+infoCount(me)+'<small>'+icon('cards',12)+me.hand.length+'</small></button>' +
   (myChips ? '<div class="my-desk-intel">' + myChips + '</div>' : '') +
  '</div>';

 // Dedicated Skill Rack (Right of Dock, original s1..s4 layout)
 const canSkill=g.canPlay(skill)&&!g.turn||g.actor===0&&(g.phase==='counter'&&g.blocker(me)==='skill'||g.phase==='interrupt'&&g.intercepts(me).some(c=>c.skill)||g.phase==='receive'&&!g.q.pendingReveal&&(r===15&&!g.seen(me)||r===19&&!g.q.exchanged));
 const skType = ability[r][2] ? (canSkill ? '可发动' : '主动') : ([5, 12, 15, 19].includes(r) ? '响应' : '被动');
 $('skills').innerHTML =
  '<button data-act="skill" class="skill-btn ' + (canSkill ? 'on' : '') + (selected?.skill ? ' picked' : '') + '" title="' + ability[r][1] + '">' +
   '<div class="sk-top"><strong>' + icon('bolt', 14) + ' ' + ability[r][0] + '</strong><span class="sk-tag">' + skType + '</span></div>' +
   '<small>' + ability[r][1] + '</small>' +
  '</button>' +
  btn('seat:0', '角色档案 & 任务 ' + icon('arrow', 13), 'skill-archive', '查看角色技能与原包对照');
}

function cardName(x) { return x?.skill ? ability[g.me.r][0] : names[x.id]; }

function playable(x) {
 if (g.actor !== 0) return false;
 if(g.phase==='play'||g.phase==='discard')return true;
 if(g.phase==='post')return g.canPlay(x);
 if (g.phase === 'interrupt') return g.intercepts(g.me).includes(x);
 if (g.phase === 'receive') {
  if (g.q?.pendingReveal) return false;
  return (x.id === 5 && !g.seen(g.me) && !g.q.decoded) || (x.id===9&&g.valid('other',g.me).length>0);
 }
 if (g.phase === 'rescue') return x.id === 3;
 return g.phase === 'counter' && x.id === 4;
}

// Keep the unscaled proportions of the AIR print. Live labels replace printed
// values only where the web deck (or a skill) changes what the player can do.
function airHand(x,m,extra=''){
 const {row,col,way,relabel}=originalPrint(x);
 const method=ways[m];
 const probe=x.id===13?'查'+factions[x.test]+(x.delta===1?' +1':' −1'):'';
 return '<span class="printed c'+x.c+' '+extra+(m!==way?' rerouted':'')+(relabel?' retinted':'')+(probe?' probe':'')+'">'+
  deckTile(row,col,'face-print')+
  '<span class="air-top"><span>'+colorText(x.c)+'</span><b>'+method+'</b></span>'+
  '<span class="air-name">'+names[x.id]+'</span>'+(probe?'<span class="air-probe">'+probe+'</span>':'')+
  '</span>';
}
function airMini(x,conceal=false){
 const print=originalPrint(x,conceal);
 return '<div class="tc-art air-window">'+deckTile(print.row,print.col)+'</div>';
}

function hand() {
 const n = g.me.hand.length;
 const el = $('hand');
 el.classList.toggle('dense',n>=8);el.classList.toggle('compact',n>=6);
 el.style.setProperty('--n', Math.max(n, 1));
 el.innerHTML = g.me.hand.map((x, i) => {
  const m = g.method(g.me, x);
  const sub = x.id === 13 ? '<span class="card-sub">查' + factions[x.test]+'<span class="delta">'+(x.delta===1?' +1':' −1') + '</span></span>' : '';
  return '<button data-act="hand:' + i + '" data-ix="' + i + '" class="card c' + x.c + (names[x.id].length > 2 ? ' long' : '') + (selected === x ? ' picked' : '') + (playable(x) ? ' available' : ' dim') + '" style="--index:' + i + '">' +
   (printedCard(x)?airHand(x,m):'<div class="card-head"><span class="card-col">' + colorText(x.c) + '</span><span class="card-name">' + names[x.id] + '</span></div>' +
   sub + ART(x.id) +
   '<div class="card-way">' + icon(['book', 'lock', 'send'][m], 13) + '<span>' + ways[m] + '</span></div>') +
   '</button>';
 }).join('') || '<span class="hand-empty">暂无手牌</span>';
}

function miniTableCardHtml(card, footText = '',conceal=false) {
 const sub = card.id === 13 ? ' · 查' + factions[card.test] : '';
 return '<div class="table-card c' + card.c + '">' +
  '<div class="tc-head"><span>' + colorText(card.c) + '</span><span>' + names[card.id] + '</span></div>' +
  (printedCard(card)?airMini(card,conceal):'<div class="tc-art'+(customArt('icon'+card.id)?' userArt':'')+'" style="'+(customArt('icon'+card.id)?'background-image:var(--custom-icon'+card.id+');':'')+'background-position:' + ((card.id - 1) % 4 * 100 / 3) + '% ' + Math.floor((card.id - 1) / 4) * 100 / 3 + '%"></div>') +
  '<div class="tc-foot">' + (footText || (ways[card.m] + sub)) + '</div>' +
  '</div>';
}

function sealedTableCardHtml(q) {
 const m = +$('game').dataset.fly || 0;
 const known = g.seen(g.me);
 const peekHtml = known
  ? '<div class="peek-badge c' + q.x.c + '">' + (q.decoded ? '已破译·' : '己见·') + colorText(q.x.c) + '</div>'
  : '';
 const body = customArt('back')?'<div class="envelope"></div>':m===ORIGINAL?airBack(q.m):m === 0
  ? '<img src="assets/seal.webp" alt="">'
  : m === 1
   ? '<span class="seal-label">机 密</span>'
   : icon('mail', 38);
 return '<div class="table-card sealed">' + peekHtml + body + '<span class="seal-way">' + ways[q.m] + (q.forced ? ' · 锁定' : '') + '</span></div>';
}

// A hand card has two independent uses. Describe the selected card only, never a sealed card on the table.
const quickUse = [
 '', '锁定一名对手，本回合情报到达时对方必须接收。',
 '本回合跳过一名玩家，对方不能拦截或调包。',
 '移除自己或他人的 1 张含黑情报。濒危时可自救。',
 '抵消刚打出的功能牌，双方的牌一起弃置。',
 '先猜颜色再看暗牌，猜中可公开并抽 1 张。',
 '截下传递中的情报，自己必须接收。',
 '将牌库顶的 1 张牌作为情报交给指定玩家。',
 '每名存活玩家随机获得 1 张情报。',
 '将面前的情报交给另一名玩家，并锁定对方。',
 '用这张牌替换在途情报，新情报公开传递。',
 '弃掉其余手牌，再抽取等量的牌。',
 '抽 1 张牌，自己每有 1 张含黑情报就多抽 1 张。'
];
const quickResponse = {1:'锁定对手，必须接收',2:'调离对手，跳过此人',3:'移除含黑情报，可自救',4:'抵消本次功能牌',5:'猜色看牌，猜中可公开抽 1 张',6:'截获后自己必须接收',9:'转交情报并锁定对方',10:'替换原情报并公开'};
const routeHelp = ['明牌交给下家，拒收则继续顺传。','暗置交给下家，拒收则继续顺传。','暗置交给指定玩家，拒收则退回给你。'];
function useText(x,full=false){
 if(x.id===13)return '查验对方是否属于'+factions[x.test]+'，命中时对方'+(x.delta===1?'抽':'弃')+' 1 张牌。'+(full?'结算后这张试探移出本局。':'');
 if(!full)return quickUse[x.id];
 if(x.id===3)return '移除自己或其他玩家面前的 1 张含黑情报。拿到第 3 张含黑情报时，也可以立即烧毁一张自救。若烧毁红黑或蓝黑，另一种颜色的进度也会一起扣除。';
 if(x.id===5)return '情报到达时先宣言红、蓝或黑，再私下检视。双色牌猜中任一色都算命中，可公开情报并抽 1 张，或保持暗置。';
 return effects[x.id];
}
function colorHelp(x,short=false){
 const score=colorBases(x.c).map(c=>baseColors[c]+' +1').join('、');
 const goal=hasColor(x.c,0)?'潜伏集齐 3 红获胜':hasColor(x.c,1)?'军情集齐 3 蓝获胜':'';
 const harm=hasColor(x.c,2)?'3 黑濒危':'';
 if(short)return score+' · '+(harm||goal);
 if(x.c===2)return '接收后黑 +1，累计 3 黑就会濒危。';
 return '接收后'+score+'。'+[goal,harm].filter(Boolean).join('，')+'。';
}
function cardGuideHtml(x,responding){
 const i=g.me.hand.indexOf(x);
 if(i<0)return '';
 const m=g.method(g.me,x);
 const row=(label,body,short,cls='')=>'<span class="guide-row"><b class="'+cls+'">'+label+'</b><span class="guide-full">'+body+'</span>'+
  (responding?'<span class="guide-brief">'+short+'</span>':'')+'</span>';
 return '<button class="card-guide'+(responding?' response-guide':'')+'" data-act="inspect:'+i+'" title="暂停并查看卡牌详情">'+
  row(icon('bolt',13)+names[x.id],useText(x),quickResponse[x.id])+
  row(colorText(x.c)+'情报',colorHelp(x),colorHelp(x,true),'intel-label c'+x.c)+
  '<span class="guide-bottom"><b>'+icon(['book','lock','send'][m],13)+ways[m]+'</b><span>'+routeHelp[m]+'</span><em>详情 ›</em></span>'+
  '<em class="guide-more" aria-hidden="true">›</em></button>';
}
function burnResult(p){
 const b=p.intel[g.pickBlackIndex(p,0,burnUid)];
 if(!b)return '';
 return '移除'+colorText(b.c)+'情报后　'+colorBases(b.c).map(c=>{
  const n=g.count(p,c);
  return baseColors[c]+' '+n+' → <b>'+(n-1)+'</b>';
 }).join('　');
}
function sendHint(x){
 if(g.canPlay(x))return '';
 if(x.id===3&&!g.valid('black').length)return '场上暂无含黑情报，可留作自救';
 const timing={2:'传递途中可调离玩家',4:'对手打出功能牌时可识破',5:'暗置情报到你面前时可破译',6:'他人向别处传情报时可截获',9:'情报到你面前时可转移',10:'传递途中可调包'};
 if(timing[x.id])return timing[x.id];
 if(g.me.hand.length===1&&x.id!==12)return '最后一张手牌须留作情报';
 return '暂无可用目标，可保留或传出';
}

// Build the live explanation from legal actions. Only public information goes into the log.
const explainedMoves=new WeakMap();
const seatRef=p=>p.i?player(p):'01 你';
function counterOptions(){
 const me=g.me;
 if(g.phase!=='counter'||me.dead||!g.blocker(me))return [];
 const options=[];
 if(g.blocker(me)==='skill')options.push({name:'警觉',how:'本轮消耗一次技能，免手牌抵消对方的功能牌。',act:'prepareCounter'});
 const cards=me.hand.filter(c=>c.id===4);
 if(cards.length)options.push({name:'识破',count:cards.length,how:'打出 1 张识破，抵消对方的牌。两张牌都进入常规弃牌堆。',act:'prepareCard'});
 return options;
}
function actionGuide(){
 const {p,t,x,extra,passed}=g.pending,me=g.me;
 const name=x.skill?ability[p.r][0]:names[x.id],all=x.id===8,affects=!me.dead&&(all||!t.i);
 const who=t.i?pad(t.i+1)+' 号':'你';
 const aim=all?'全体存活玩家':p===t?'自己':!t.i?'你':' '+seatRef(t);
 const title=seatRef(p)+' 对'+aim+'使用【'+name+'】';
 let impact='',more='',later='';
 const has=id=>me.hand.some(c=>c.id===id);
 if(x.skill){
  impact=({2:'双方互相查看身份',4:who+'本回合被跳过',10:who+'不能拒收，对方抽 1 张牌',11:who+'最新情报回到牌库顶',
   14:who+'失去最新情报，若不含黑则换成黑情报',18:who+'本回合不能拒收情报',20:who+'获得 1 黑',22:who+'收到 2 张手牌，最新情报交给对方'})[p.r]||ability[p.r][1];
  more=ability[p.r][1];
 }else switch(x.id){
  case 1:
   impact=who+'本回合不能拒收情报';
   more='锁定本身不增加黑情报。情报抵达被锁定的玩家面前时，该玩家不能拒收。';
   break;
  case 3:{
   const blacks=g.blackIntel(t);
   const burned=blacks.find(c=>c.uid===extra)||(blacks.length===1?blacks[0]:null);
   impact=who+'失去 1 张'+(burned?colorText(burned.c):'含黑')+'情报';
   more=burned?'移除后，'+colorBases(burned.c).map(c=>baseColors[c]+' '+g.count(t,c)+' → '+(g.count(t,c)-1)).join('，')+'。':'若烧毁双色情报，对应的红或蓝也会减少 1。';
   break;
  }
  case 7:impact=who+'直接获得 1 张随机情报';more='从牌库顶取牌，直接作为情报结算，不经过传递、破译、转移或拒收。';break;
  case 8:impact='每人直接获得 1 张随机情报';more='每名存活玩家各获得 1 张随机情报，无法拒收或转移。';break;
  case 11:impact='对方换掉剩余 '+p.hand.length+' 张手牌';more=effects[x.id];break;
  case 12:impact='对方抽 '+(1+g.count(p,2))+' 张牌';more=effects[x.id];break;
  case 13:
   if(!t.i||me.r===16){
    const result=x.delta===1?'抽 1 张牌':'弃 1 张牌';
    impact='查'+who+'是否为'+factions[x.test]+'，命中'+result;
    more='身份匹配时，'+who+'需'+result+'。结算后试探牌移出本局。';
    if(!t.i)more+='对方将获知你是否属于'+factions[x.test]+'。';
   }else{
    impact='查验'+who+'的阵营';more='查验的阵营对你保密，命中时目标按牌面抽牌或弃牌。';
   }
   break;
  default:impact=quickUse[x.id];more=effects[x.id];
 }
 if(affects){
  if((x.id===1||x.skill&&[10,18].includes(p.r))&&has(9)&&g.valid('other',me).length)later='情报到达时仍可用【转移】改交其他玩家。';
  if((x.id===1||x.id===13||x.skill&&[10,18].includes(p.r))&&[1,2].includes(me.r))later+='你的【就计】会自动抽 2 张牌。';
  if(([7,8].includes(x.id)||x.skill&&p.r===20)&&g.count(me,2)>=2)later='你已有 2 黑，再收含黑情报会濒危。'+(has(3)?'届时可用【烧毁】自救。':'你手里没有【烧毁】。');
 }
 const options=counterOptions();
 const answer=options.length?options.map(o=>o.name+(o.count?' ×'+o.count:'')).join(' / ')+' 可抵消'
  :passed?'已放行，等待结算':me.dead?'你已出局':x.skill?'角色技能无法识破':'没有识破，无法反制';
 const tip=later.split('。')[0]||(options.length?'选好应对方式后再确认':passed?'等待其他玩家响应':'点开查看本次结算说明');
 return {title,affects,impact,answer,options,more:more+later,kind:'功能',note:passed?'已放行':affects?'与你有关':'其他玩家',tip,name};
}
function receiveOptions(){
 const me=g.me,q=g.q;
 if(g.phase!=='receive'||g.actor!==0||q.pendingReveal)return [];
 const a=[];
 if(!g.seen(me)&&!q.decoded){
  if(me.r===15)a.push({name:'速译',how:'免费检视情报并抽 1 张牌。',act:'quickDecode'});
  if(me.hand.some(x=>x.id===5))a.push({name:'破译',how:quickUse[5],act:'startDecode'});
 }
 if(g.valid('other',me).length&&me.hand.some(x=>x.id===9))a.push({name:'转移',how:quickUse[9],act:'startTransfer'});
 if(me.r===19&&!q.exchanged)a.push({name:'偷龙转凤',how:ability[19][1],act:'exchange'});
 return a;
}
function transitGuide(){
 const q=g.q,me=g.me,affects=q.to===0,via=q.via,known=g.seen(me);
 const who=affects?'你':seatRef(g.ps[q.to]);
 const title=via?seatRef(g.ps[via.by])+' 使用【'+via.label+'】 · 情报交给'+who:
  seatRef(g.ps[q.from])+' 向'+who+'传递'+ways[q.m];
 let options=[],answer='',more='';
 if(g.phase==='interrupt'){
  for(const c of g.intercepts(me)){
   const name=cardName(c);
   if(!options.some(o=>o.name===name))options.push({name,how:c.skill?ability[me.r][1]:quickUse[c.id]});
  }
  answer=options.map(o=>o.name).join('、')||'无可用干预牌';
  more='现在可以干预传递。放行后情报继续传递。';
 }else if(g.phase==='receive'&&affects){
  options=receiveOptions();
  answer=options.map(o=>o.name).concat(g.forced()?[]:['拒收']).join('、')||'必须接收，暂无应对牌';
  more=g.forced()?'当前不能拒收。':q.m===2?'拒收后退给发送者。':'拒收后顺传给下一位。';
 }else{
  answer=via?'已生效，不能识破':g.forced()?'接收方不能拒收':g.phase==='receive'?'等待对方决定是否接收':'等待情报到达';
 }
 const delta=known?colorBases(q.x.c).map(c=>baseColors[c]+' +1').join('、'):'颜色未知';
 const impact=known?'接收后'+delta:'暗置情报，颜色未知';
 const caution=affects&&g.count(me,2)>=2&&(!known||hasColor(q.x.c,2));
 more+='情报按牌色结算，不会发动牌面功能。';
 if(caution)more+='你已有 2 黑，接收含黑情报会濒危。';
 return {title,affects,impact,answer,options,more,kind:'情报',note:via?via.label:affects?'传给你':ways[q.m],via:via?.effect};
}
function incomingGuide(){
 if(g.pending?.p.i)return actionGuide();
 if(g.q&&!g.q.pendingReveal&&['travel','interrupt','arrival','receive','swapped'].includes(g.phase)&&
    (g.q.via||g.phase==='interrupt'||g.q.to===0||g.q.from!==0))return transitGuide();
 if(g.phase==='afterAction'&&g.counterNotice)return g.counterNotice;
 return null;
}
function incomingHtml(a){
 const impact=a.via||a.impact;
 return '<button class="card-guide response-guide incoming-guide'+(a.affects?' aimed':'')+'" data-act="incoming" title="暂停并查看效果和应对">'+
  '<span class="guide-row"><b>'+(a.kind==='功能'?'若生效':a.kind==='情报'?(a.via?'变化':'接收'):'结果')+'</b><span>'+impact+'</span></span>'+
  '<span class="guide-row"><b>应对</b><span>'+a.answer+'</span></span>'+
  '<span class="guide-bottom"><b>'+(a.kind==='功能'?'提示':a.note)+'</b><span>'+(a.tip||a.title)+'</span><em>详情 ›</em></span><em class="guide-more">›</em></button>';
}
function explainBody(a,history=false){
 return '<h3>'+a.title+'</h3><p>'+(a.via?a.via+'。':'')+a.impact+'。'+a.more+'</p>'+
  '<h3>'+(history?'当时的应对方式':'你的应对方式')+'</h3>'+
  a.options.map(o=>'<p><b>【'+o.name+'】</b> '+o.how+'</p>').join('')+
  (!a.options.length?'<p>'+a.answer+'</p>':'')+
  (a.kind==='功能'&&a.options.length?'<p class="note">选择一种方式即可抵消。若放行，你将不再反制这张牌。</p>':'');
}

function renderStageAndBanner() {
 const phaseNames=['开始','抽牌','出牌①','传递','到达','接收',g.part===2&&g.phase!=='next'?'出牌②':'结算'];
 const phIdx=['deal','dealt','start'].includes(g.phase)?0:g.phase==='draw'?1:
  ['travel','interrupt','swapped'].includes(g.phase)?3:g.phase==='arrival'||subStep||g.q?.pendingReveal?4:g.phase==='receive'?5:
  g.part===2||['settle','danger','rescue','postReady','next','end'].includes(g.phase)?6:2;
 const ownerLabel = !g.part?'全体发牌':g.end ? '行动结束' : (g.turn === 0 ? '你的回合' : player(g.owner) + '的回合');
 $('turn-banner').innerHTML =
  '<strong>' + ownerLabel + '</strong><span class="sep">·</span><span>' + phaseNames[phIdx] + '</span>' +
  (g.lock >= 0 ? '<span class="sep">·</span><span class="sub">锁定 ' + player(g.ps[g.lock]) + '</span>' : '') +
  (g.away >= 0 ? '<span class="sep">·</span><span class="sub">调离 ' + player(g.ps[g.away]) + '</span>' : '');

 $('phasebar').innerHTML =
  '<span class="ph-owner">当前：<b>' + ownerLabel + '</b></span>' +
  '<div class="ph-steps">' + phaseNames.map((n, i) => '<span class="ph-step' + (i === phIdx ? ' here' : '') + '" data-ph="' + i + '">' + n + '</span>').join('<span class="ph-sep" data-ph="sep">›</span>') + '</div>' +
  '<span class="ph-hint">快捷键：1-9 选牌 · Esc 取消 · 空格暂停</span>';

 // Clean Central Tactical Stage: ONLY shows active card/stack or in-transit intel!
 let stageHtml = '';
 if (g.pending) {
  const { p, t, x } = g.pending;
  const cardEl = x.skill
   ? '<div class="table-card sealed"><span class="seal-label">' + ability[p.r][0] + '</span><span class="seal-way">角色技能</span></div>'
   : miniTableCardHtml(x, x.id===13&&(!p.i||!t.i||g.me.r===16)?'试探·'+factions[x.test]:'功能牌',!!(p.i&&t?.i&&g.me.r!==16));
  stageHtml =
   '<span class="actor-pill">' + player(p) + '</span>' +
   '<span class="stage-arrow">' + icon('arrow', 16) + '</span>' +
   cardEl +
   '<span class="stage-arrow">'+icon('arrow',16)+'</span><span class="actor-pill target">'+(x.id===8?'全体存活者':seatRef(t))+'</span>';
 } else if (g.q) {
  const q = g.q;
  const faceUp = q.open;
  const openTag = q.changed ? '已调包·公开' : q.decodeInfo?.revealed ? ('破译公开·' + ways[q.m]) : '公开文本';
  const cardEl = faceUp
   ? miniTableCardHtml(q.x, openTag)
   : sealedTableCardHtml(q);
  stageHtml =
   '<span class="actor-pill">' + player(g.ps[q.from]) + '</span>' +
   '<span class="stage-arrow">' + ways[q.m] + ' ' + icon('arrow', 16) + '</span>' +
   cardEl +
   '<span class="stage-arrow">' + icon('arrow', 16) + '</span>' +
   '<span class="actor-pill target">' + player(g.ps[q.to]) + '</span>';
 } else if(g.phase==='rescue'&&g.danger){
  stageHtml=miniTableCardHtml(g.danger.x,'触发濒危');
 }
 if(selected&&!selected.skill&&g.me.hand.includes(selected)){
  const responding=!!stageHtml;
  if(!responding)stageHtml=miniTableCardHtml(selected,ways[g.method(g.me,selected)]);
  stageHtml+=cardGuideHtml(selected,responding);
 }else{
  const incoming=incomingGuide();
  if(incoming)stageHtml+=incomingHtml(incoming);
 }
 $('stage').innerHTML = stageHtml;
 if(g.pending?.p.i||g.q){
  const face=$('stage').querySelector('.table-card');
  if(face&&incomingGuide()){
   face.dataset.act='incoming';face.tabIndex=0;face.setAttribute('role','button');
   face.setAttribute('aria-label','查看对方行动和应对方式');face.title='查看效果与应对';
  }
 }
}

function burnPickerHtml(targetPlayer) {
 const blacks = g.blackIntel(targetPlayer);
 if(blacks.length<2)return '';
 if (!blacks.some(c => c.uid === burnUid)) {
  const defIdx = g.pickBlackIndex(targetPlayer, 0);
  burnUid = defIdx >= 0 ? targetPlayer.intel[defIdx].uid : blacks[0].uid;
 }
 return '<div class="burn-picker"><small style="color:var(--muted)">选择烧毁：</small>' +
  blacks.map(c => btn('burnPick:' + c.uid, colorText(c.c) + ' · ' + names[c.id], 'burn-opt c' + c.c + (burnUid === c.uid ? ' active' : ''))).join('') +
  '</div>';
}

function actionDisplay() {
 let prompt = '', actions = '', extraHtml = '', timeout = '', isAlert = false;
 const x = selected, p = g.me, q = g.q, who = g.ps[g.actor];
 const pri = (a, l) => btn(a, l, 'btn-pri');
 const sec = (a, l) => btn(a, l, 'btn-sec');
 const dan = (a, l) => btn(a, l, 'btn-danger');
 const back = sec('cancel', '取消');

 switch (g.phase) {
  case 'discard':
   timeout='超时弃第一张';
   prompt=x?'弃置【'+names[x.id]+'】？':'试探命中，请选一张手牌弃置';
   if(x)actions=back+pri('drop','确认弃置');break;
  case 'post':
  case 'play': {
   const post=g.phase==='post';
   if(g.turn){prompt=player(g.owner)+(post?' 正在出牌②':' 正在选择手牌')+'…';break}
   timeout=post?'超时结束回合':'超时自动传出';
   if(!x){
    prompt=post?'可继续使用功能牌或技能':'请选择手牌，用作功能牌或传出情报';
    if(post)actions=pri('endTurn','结束回合');
   } else if (!mode) {
    prompt = x.id===3?'用来救人可减 <b>1 黑</b>。若传作情报，接收者会增加 <b>'+colorBases(x.c).map(c=>'1 '+baseColors[c]).join('、')+'</b>。'
     :'选择这张牌的用途。传作情报时按牌色结算，不发动 <b>【'+names[x.id]+'】</b>。';
    actions = back +
     (g.canPlay(x) ? sec('use', icon('bolt', 15) + (x.id===3?'烧毁情报':'使用功能')) : '') +
     pri('send', icon('send', 15) + '传' + colorText(x.c) + '情报（' + ways[g.method(p, x)] + '）');
   } else {
    const need = possible().length > 0;
    const isSend = mode === 'send';
    const dest = need ? target : (isSend ? g.next(0) : null);
    if (isSend) {
     const m = g.method(p, x);
     const hint=sendHint(x);
     prompt = (hint?hint+'　·　':'')+(need && target === null ? '要传出，请点亮框座位' :
      '传'+colorText(x.c)+'情报'+(dest!==null?' → <b>'+player(g.ps[dest])+'</b>':''));
     actions = back + (need && target === null
      ? '<button class="btn-pri" disabled>请选择目标</button>'
      : pri('confirm', '确认传出' + ways[m]));
    } else {
     const label = cardName(x) + (x.id === 13 ? '·查' + factions[x.test] : '');
     prompt = '发动 <b>【' + label + '】</b>' +
      (need && target === null ? ' · 点击高亮头像指定目标' : dest !== null ? ' → <b>' + player(g.ps[dest]) + '</b>' :
       x.skill?' · '+ability[p.r][1]:x.id===12?' · 本次抽 '+(1+g.count(p,2))+' 张牌':x.id===11?' · 弃掉其余 '+(p.hand.length-1)+' 张手牌并重抽':' · 影响所有存活玩家');
     if (x.id === 3 && target !== null) {
      const t=g.ps[target];
      extraHtml=burnPickerHtml(t);
      prompt='<b>'+player(t)+'</b>　'+burnResult(t);
     }
     actions = back + (need && target === null
      ? '<button class="btn-pri" disabled>请选择目标</button>'
      : pri('confirm', '确认发动'));
    }
   }
   break;
  }

  case 'counter': {
   const a=actionGuide();
   prompt='<b>'+a.title+'</b>'+(x?' · '+a.impact:'');
   isAlert=a.affects;
   timeout='超时放行';
   actions=x?back+pri('counter',x.skill?'确认发动警觉':'确认识破'):sec('pass','放行')+a.options.map(o=>
    pri(o.act,o.act==='prepareCounter'?'警觉 · 免手牌':'选择识破')).join('');
   break
  }
  case 'resolving':{
   if(!g.pending?.p.i){prompt=g.last;break}
   const a=actionGuide();
   isAlert=a.affects;
   prompt='<b>'+a.title+'</b>'+(g.pending.passed?' · 已放行':' · 点说明可暂停查看');
   break;
  }
  case 'interrupt':{
   timeout='超时放行';
   if(x){
    const need=possible().length>0;
    prompt='<b>【'+cardName(x)+'】</b> '+(need?(target==null?'请指定亮框座位':'→ '+player(g.ps[target])):x.id===6?'截获后必须接收':'改为公开的'+colorText(x.c)+'情报');
    if(x.id===3&&target!=null){
     const t=g.ps[target];
     extraHtml=burnPickerHtml(t);
     prompt='<b>'+player(t)+'</b>　'+burnResult(t);
    }
    actions=back+(need&&target==null?'<button disabled class="btn-pri">请选择目标</button>':pri('confirmCut','确认'+cardName(x)));
   }else{
    prompt=transitGuide().title+' · 点选亮起的手牌，或放行';
    actions=(g.intercepts(p).some(t=>t.skill)?sec('cutSkill','截上截'):'')+sec('ignore','本次不再提示')+pri('pass','放行');
   }
   break
  }
  case 'receive': {
   if (g.actor !== 0) {
    prompt = '等待 <b>' + player(who) + '</b> ' + (g.forced() ? '接收情报' : '决定是否接收');
    break;
   }
   const must = g.forced();
   const known = g.seen(p);
   const knownBlack = known && hasColor(q.x.c, 2);
   const atRisk = g.count(p, 2) >= 2;
   const lethal = atRisk && (!known || knownBlack);
   timeout = must ? '超时接收' : '超时拒收';

   if (q.pendingReveal) {
    timeout='超时保持暗置';
    prompt = '破译猜中！此情报为 <b>' + colorText(q.x.c) + '情报</b>，是否公开并抽 1 张牌？';
    actions = sec('reveal:0', '保持暗置') + pri('reveal:1', '公开情报并抽 1 张牌');
    break;
   }
   if (subStep === 'decode') {
    prompt = '破译 · 猜一种颜色，猜中可公开并抽牌';
    actions = back +
     btn('decodeGuess:0', '宣言红色', 'btn-color g0') +
     btn('decodeGuess:1', '宣言蓝色', 'btn-color g1') +
     btn('decodeGuess:2', '宣言黑色', 'btn-color g2');
    break;
   }
   if (subStep === 'transfer') {
    if (target === null || !possible().includes(g.ps[target])) target = g.next(0);
    prompt = '发动【转移】· 点击任意其他玩家头像并锁定移交 → <b>' + player(g.ps[target]) + '</b>';
    actions = back + pri('transferGo', '确认转移给 ' + g.ps[target].name);
    break;
   }

   isAlert = lethal;
   prompt = (must
    ? (q.to === q.origin ? '情报已退回，必须接收' : '你已被锁定，必须接收')
    : '情报到达你面前，决定是否接收') +
    (known ? '（已看清：<b>' + colorText(q.x.c) + '情报</b>）' : '') +
    (lethal ? ' · 接收含黑情报将触发濒危！' : '');

   const toolNames={quickDecode:'发动速译(+1牌)',startDecode:icon('search',14)+'破译猜色',startTransfer:icon('swap',14)+'转移锁定',exchange:'偷龙转凤'};
   const tools=receiveOptions().map(o=>sec(o.act,toolNames[o.act])).join('');

   // Danger-safe CTA weighting: NEVER paint lethal black acceptance as gold recommended button!
   if (knownBlack && atRisk && !must) {
    actions = tools + pri('reject', '安全拒收') + dan('accept', '硬接（濒危）');
   } else if(knownBlack&&atRisk&&must){actions=tools+dan('accept','强制接收（濒危）');
   } else if (knownBlack && !must) {
    actions = tools + pri('reject', '拒收黑情报') + dan('accept', '接收' + colorText(q.x.c) + '情报');
   } else {
    actions = tools + (must ? '' : sec('reject', '拒收')) + pri('accept', known ? '接收' + colorText(q.x.c) + '情报' : '接收情报');
   }
   break;
  }

  case 'rescue': {
   isAlert = true;
   prompt = '已累积 <b>3 张黑情报</b> 触发濒危，立即使用【烧毁】自救！';
   timeout = '超时自动自救';
   extraHtml = burnPickerHtml(p);
   if(x)prompt='<b>濒危自救</b>　'+burnResult(p);
   actions=dan('giveup','放弃自救')+pri(x?'save':'selectRescue',icon('flame',15)+(x?'确认烧毁自救':'选择烧毁'));
   break;
  }

  case 'end': {
   prompt = '<b>' + g.end.reason + '</b>';
   actions = pri('result', '查看结算') + sec('new', '再来一局');
   break;
  }

  default:
   prompt = g.last || '结算中…';
 }

 const showWait = !actions && g.phase !== 'end' && g.actor !== 0;
 $('intent').innerHTML =
  '<div class="prompt' + (isAlert ? ' alert' : '') + '">' + prompt + '</div>' +
  extraHtml +
  (actions || showWait ? '<div class="buttons">' + (actions || '<span class="waiting"><i></i><i></i><i></i></span>') + '</div>' : '');

 if (timeout) {
  if (!$('expiry')) {
   $('timer').innerHTML = '<span class="t-left">' + icon('clock', 15) + '<b id="clockNum"></b></span><div class="meter"><i></i></div><small id="expiry"></small>';
  }
  $('expiry').textContent = started ? timeout : '首次操作后开始计时';
  clockFace(seconds, total, g.actor);
 } else {
  $('timer').innerHTML = '';
  clockFace(seconds, total, g.actor);
 }
}

function render() {
 topbar();
 pilesWidget();
 feedWidget();
 table();
 hand();
 renderStageAndBanner();
 actionDisplay();
 $('tip').hidden = true;
}

function startTime() { started = true; lastFrame = performance.now(); }

function update(action, keep = false) {
 const old=g.rev,prior=g.pending,oldEntry=g.log[0],oldVia=g.q?.via;
 action();
 if (old === g.rev) return;
 g.counterNotice=null;
 const blocked=g.fx.find(e=>e.counterName&&e.from!==0);
 if(blocked){
  const subject=seatRef(g.ps[blocked.from]);
  g.counterNotice={kind:'反制',title:subject+' 发动【'+blocked.counterName+'】',note:'已抵消',
   impact:'【'+blocked.blocked+'】失效',answer:'不能再次识破',affects:g.turn===0,more:'本局仅结算一次反制，原牌不会生效。',options:[]};
 }
 const intervention=g.q?.via&&oldVia!==g.q.via&&g.q.via.by!==0;
 if(g.log[0]!==oldEntry&&(g.pending?.p.i||blocked||intervention)){
  const a=incomingGuide();
  if(a){
   const entry=g.log[0];
   if(blocked)entry.who=blocked.from;
   if(intervention)entry.who=g.q.via.by;
   explainedMoves.set(entry,a);
  }
 }
 clearChoice();
 closePopover();
 const mine = g.actor === 0;
 if (!keep) {
  seconds = total = mine
   ? (g.playPhase ? pref.seconds * 1000 : g.phase === 'receive' ? 18000 : g.delay)
   : g.delay / pref.speed;
  // Give unopposed plays a readable window. A passed response still resolves immediately.
  if(g.phase==='resolving'&&g.pending?.p.i&&g.pending!==prior){
   seconds=total=(actionGuide().affects?3600:2100)/pref.speed;
  }
  if(blocked)seconds=total=2300/pref.speed;
  if(intervention&&!mine)seconds=total=Math.max(seconds,1950/pref.speed);
  alarm = 0;
 }
 lastFrame = performance.now();
 render();
 for (let e of g.fx.splice(0)) feedback(e);
 if (g.end) {
  reward = g.winner ? 240 : 120;
  pref.coins += reward;
  save();
  sound(g.winner ? 'win' : 'out');
  syncMusic();showPanel('result');
 }
}

function deal(id = 1, diff = 1, team = 0, first = false) {
 g = new Match(id, diff, team, first);
 g.fx = [];
 reward = 0;
 clearChoice();
 closePopover();
 seconds = total = pref.seconds * 1000;
 alarm = 0;
 $('layer').replaceChildren();
 started = !first;
 lastFrame = performance.now();
 render();
}

function pickSkill() {
 if(g.actor===0){
  if(g.phase==='interrupt'&&g.intercepts(g.me).some(c=>c.skill))return clicked('cutSkill');
  if(g.phase==='receive'&&!g.q.pendingReveal){
   if(g.me.r===15&&!g.seen(g.me))return clicked('quickDecode');
   if(g.me.r===19&&!g.q.exchanged)return clicked('exchange')
  }
  if(g.phase==='counter'&&g.blocker(g.me)==='skill')return clicked('prepareCounter')
 }
 if(g.turn||!g.canPlay(skill))return showPanel('person',0);
 startTime();
 if (selected?.skill) { clearChoice(); return render(); }
 selected = skill;
 mode = 'play';
 target = null;
 render();
}

function selectCard(i) {
 let x = g.me.hand[i];
 if (!x) return;
 closePopover();
 if (!playable(x)) {
  return showPanel('card', i);
 }
 startTime();
 // Unified anti-misclick: clicking a playable card selects/previews first; second click confirms (or opens sub-picker)
 if(g.phase==='counter'||g.phase==='interrupt'||g.phase==='rescue'||g.phase==='discard'){
  if(selected===x){
   if(g.phase==='interrupt'&&possible().length&&target==null)return toast('请先指定目标');
   return clicked(({counter:'counter',interrupt:'confirmCut',rescue:'save',discard:'drop'})[g.phase])
  }
  const uid=burnUid;clearChoice();selected=x;
  if(g.phase==='rescue')burnUid=uid;
  return render()
 }
 if(g.phase==='receive'){
  if(selected===x&&subStep==='transfer')return clicked('transferGo');
  clearChoice();selected=x;
  if(x.id===5)subStep='decode';
  if(x.id===9){subStep='transfer';target=g.next(0)}
  return render()
 }
 // Play phase
 if (selected === x) {
  clearChoice();
 } else {
  selected = x;
  target = null;
  burnUid = null;
  mode=g.phase==='post'?'play':!g.canPlay(x)?'send':'';
 }
 render();
}

function tick(now) {
 let dt = Math.max(0, now - lastFrame);
 lastFrame = now;
 if (!vertical.matches&&!stageName&&!paused && started && !g.end && !document.hidden) {
  seconds -= dt;
  clockFace(seconds, total, g.actor);
  if (g.actor === 0 && $('clockNum') && seconds <= 5000 && alarm !== Math.ceil(seconds / 1000)) {
   alarm = Math.ceil(seconds / 1000);
   sound('warning');
  }
  if (seconds <= 0) {
   update(() => {
    if (g.phase==='post'&&!g.turn)return g.finishPlay();
    if (g.phase === 'play' && !g.turn) {
     const x = g.me.hand.includes(selected) ? selected : (g.me.hand.find(c => !hasColor(c.c, 2)) ?? g.me.hand[0]);
     const to = mode === 'send' && g.valid('other').some(p => p.i === target) ? target : g.next(0);
     g.send(x, to);
    } else {
     g.step();
    }
   });
  }
 }
 requestAnimationFrame(tick);
}

// Inline non-blocking popover (7-state identity tagger OR seat intel preview)
function openPopover(kind, seatIdx, anchorEl) {
 const p = g.ps[seatIdx];
 if (!p) return;
 popState = { kind, seat: seatIdx };
 const pop = $('popover');
 if (kind === 'tag') {
  const cur = g.notes[seatIdx] ?? '';
  const opts = [
   ['0', '潜伏?', 't0'], ['1', '军情?', 't1'], ['2', '酱油?', 't2'],
   ['!0', '非潜伏', 't0'], ['!1', '非军情', 't1'], ['!2', '非酱油', 't2']
  ];
  const exInfo = g.me.excluded[seatIdx]?.length
   ? '<div style="font-size:11px;color:var(--muted);margin-bottom:6px">试探排除：' + g.me.excluded[seatIdx].map(k => factions[k]).join('、') + '</div>'
   : '';
  pop.innerHTML =
   '<div class="pop-title"><span>标记 ' + player(p) + '</span>' + btn('popClose', icon('close', 14), '', '关闭') + '</div>' +
   exInfo +
   '<div class="pop-grid">' +
    opts.map(([val, lbl, cls],j) => btn('tagSet:' + seatIdx + ':' + val, (originalSlot('frame')?'<i class="air-flag" style="background-position:'+j*100/6+'% 0"></i>':'')+lbl, cls + (String(cur) === val ? ' active' : ''))).join('') +
    btn('tagSet:' + seatIdx + ':', '清除标记', 'pop-clear') +
   '</div>';
 } else {
  const list = p.intel.length
   ? p.intel.map(x => '<span class="mini-chip c' + x.c + '">' + (printedCard(x)?airMini(x):'') + colorText(x.c) + ' · ' + names[x.id] + '</span>').join('')
   : '<span style="font-size:12px;color:var(--muted)">面前暂无情报</span>';
  pop.innerHTML =
   '<div class="pop-title"><span>' + player(p) + ' 情报区（' + p.intel.length + '张）</span>' + btn('popClose', icon('close', 14), '', '关闭') + '</div>' +
   '<div class="pop-intel-list">' + list + '</div>' +
   '<div class="pop-foot">' + btn('person:' + seatIdx, '查看完整档案') + '</div>';
 }
 pop.hidden = false;
 const rect = anchorEl.getBoundingClientRect();
 const pw = pop.offsetWidth || 210, ph = pop.offsetHeight || 150;
 let left = rect.left + rect.width / 2 - pw / 2;
 let top = rect.bottom + 6;
 if (top + ph > innerHeight - 12) top = rect.top - ph - 6;
 left = Math.max(10, Math.min(innerWidth - pw - 10, left));
 top = Math.max(52, Math.min(innerHeight - ph - 10, top));
 pop.style.left = left + 'px';
 pop.style.top = top + 'px';
}

function closePanel() {
 stopVoices();
 $('dialog').close();
 paused = false;
 panel = '';
 lastFrame = performance.now();
 peek = false;
 syncMusic();wear();
 $('layer').getAnimations({ subtree: true }).forEach(a => a.play());
}

function showPanel(kind, v) {
 closePopover();
 const d = $('dialog');
 $('tip').hidden = true;
 if (!paused) { $('layer').getAnimations({ subtree: true }).forEach(a => a.pause()); paused = true; }
 
 if (panel !== kind && kind === 'shop') shopTab = +pref.parts.scene;
 panel = kind;syncMusic();
 const idx = Number(v);
 let title = '', body = '', foot = '';
 const tabs = (arr, key, current) =>
  '<div class="opts">' + arr.map((n, i) => btn(key + ':' + i, n, +current === i ? 'active' : '')).join('') + '</div>';

 if(kind==='enlarge'){
  title=pad(idx)+'　'+ARCHIVE[idx-1].name;body=portraitCard(idx,false,true)
 }else if(kind==='diy'){
  title='自定义图片';body=diyBody();foot=btn('export','导出方案','btn-sec')+btn('import','导入方案','btn-sec')+primary('close','完成')
 } else if (kind === 'person') {
  let p = g.ps[idx], r = ARCHIVE[p.r - 1], known = g.teamOf(p);
  title = '角色档案 · ' + player(p);
  body = '<div class="person"><div class="portraitBox">' + FACE(r.id) + '</div><div>' +
   '<h3>' + player(p) + ' · ' + (known == null ? '身份未知' : factions[known]) + '</h3>' +
   '<p>' + infoCount(p) + '　手牌 ' + p.hand.length + ' 张　黑情报 ' + g.count(p, 2) + '/3</p>' +
   '<h3>本局技能 · ' + ability[r.id][0] + '</h3><p>' + ability[r.id][1] + '</p>' +
   '<h3>酱油任务</h3><p>' + missions[r.id] + '</p></div></div>' +
   '<p><b>情报区：</b>' + (p.intel.map(x => '<span class="mini-chip c' + x.c + '" style="display:inline-block;margin:2px">' + colorText(x.c) + '·' + names[x.id] + '</span>').join(' ') || '暂无情报') + '</p>';
  if(p.hidden)body='<div class="person"><div class="portraitBox">'+FACE(23)+'</div><p>隐藏角色尚未翻开。手牌 '+p.hand.length+' 张。</p></div>'+infoCount(p);
  if (p.i && known == null) {
   const cur = g.notes[p.i] ?? '';
   const opts = [['', '清除'], ['0', '潜伏?'], ['1', '军情?'], ['2', '酱油?'], ['!0', '非潜伏'], ['!1', '非军情'], ['!2', '非酱油']];
   body += '<div class="option"><b>身份标记</b><div class="opts">' +
    opts.map(([val, lbl]) => btn('mark:' + p.i + ':' + val, lbl, String(cur) === val ? 'active' : '')).join('') +
    '</div></div>';
   if (g.me.excluded[idx]?.length) body += '<p class="note">已通过试探排除：' + g.me.excluded[idx].map(i => factions[i]).join('、') + '</p>';
  }
  if (!idx) body += '<p class="goal"><b>你的胜利目标：</b>' + g.objective(p) + '</p>';
  if(!p.hidden)body += '<details><summary>原包《风声·黑名单》完整技能对照</summary>' + r.skills.map(x => '<p><b>' + x.name + '</b>　' + x.desc + '</p>').join('') + '</details>';
 } else if(kind==='incoming'){
  const a=incomingGuide();
  title='行动说明 · '+a.note;
  body=explainBody(a);
  foot='<small>已暂停倒计时</small>'+btn('close','返回牌桌','btn-pri');
 } else if (kind === 'card') {
  let x = g.me.hand[idx];
  const m = g.method(g.me, x);
  title = names[x.id] + ' · ' + colorText(x.c) + '色';
  body = '<div class="person">' + miniTableCardHtml(x, ways[m]) + '<div>' +
   '<h3>用作功能牌</h3><p>' + useText(x,true) + '</p>' +
   '<h3>传作'+colorText(x.c)+'情报</h3><p>'+colorHelp(x)+'</p><p>'+ways[m]+' · '+routeHelp[m]+'</p>'+
   '</div></div><p class="note">查看时已暂停。直接传作情报只按颜色结算，不发动【'+names[x.id]+'】。</p>';
  foot = btn('close',selected?'返回当前选择':'返回牌桌','btn-pri');
 } else if (kind === 'discard') {
  title = '弃牌堆与算牌记录';
  const fTabs = [
   ['all', '常规弃牌 (' + g.discard.length + ')'],
   ['red', '含红 (' + g.discard.filter(e => hasColor(e.card.c, 0)).length + ')'],
   ['blue', '含蓝 (' + g.discard.filter(e => hasColor(e.card.c, 1)).length + ')'],
   ['black', '含黑 (' + g.discard.filter(e => hasColor(e.card.c, 2)).length + ')'],
   ['dual', '双色 (' + g.discard.filter(e => isDual(e.card.c)).length + ')'],
   ['probe', '试探移出 (' + g.probeDiscard.length + ')']
  ];
  let list = discardTab === 'probe' ? g.probeDiscard : g.discard;
  if (discardTab === 'red') list = list.filter(e => hasColor(e.card.c, 0));
  if (discardTab === 'blue') list = list.filter(e => hasColor(e.card.c, 1));
  if (discardTab === 'black') list = list.filter(e => hasColor(e.card.c, 2));
  if (discardTab === 'dual') list = list.filter(e => isDual(e.card.c));
  body =
   '<div class="opts" style="margin-bottom:12px">' + fTabs.map(([k, lbl]) => btn('discTab:' + k, lbl, discardTab === k ? 'active' : '')).join('') + '</div>' +
   '<p class="note" style="margin-bottom:10px">牌库耗尽时仅将常规弃牌堆重新洗回；试探结算后移出本局，不再洗入牌库。</p>' +
   (list.length
    ? '<div class="discard-grid">' + list.map(e =>
      '<div class="disc-item">' + (printedCard(e.card)?airMini(e.card):'') +
       '<div class="di-top"><span class="mini-chip c' + e.card.c + '">' + colorText(e.card.c) + '</span><span class="di-name">' + names[e.card.id] + (e.card.id === 13 ? '·' + factions[e.card.test] : '') + '</span></div>' +
       '<small>' + ways[e.card.m] + ' · ' + e.reason + '</small>' +
       '<small>第 ' + pad(e.round) + ' 轮 · ' + pad(e.by + 1) + '号</small>' +
      '</div>').join('') + '</div>'
    : '<p class="note">当前分类暂无弃牌记录。</p>');
 } else if (kind === 'shop') {
  let i = shopTab;
  title = '外观 DIY 工坊';
  const cost = k => pref.owned.includes(k + i) ? 0 : 100;
  let sum = keys.reduce((s, k) => s + cost(k), 0);
  const currentSummary = keys.map((k, j) => '<span>' + designParts[k] + '：<b>' + styles[pref.parts[k]][j] + '</b></span>').join('');
  body =
   '<div class="diy-summary">' + currentSummary + '</div>' +
   '<div class="option"><div class="opts themes">'+shopOrder.map(n=>btn('tab:'+n,designNames[n],n===i?'active':'')).join('')+'</div>' + '<b class="coins">' + icon('coin', 16) + ' ' + pref.coins + ' 风币</b></div>' +
   '<div class="samples">' +
    keys.map((k, j) =>
     '<section><b>' + designParts[k] + '</b><span>' + styles[i][j] + '</span>' +
     btn('buy:' + k, cost(k) ? '100 币 · 解锁' : pref.parts[k] === i ? '已装配' : '装配', cost(k) ? 'buy' : pref.parts[k] === i ? 'active' : '') +
     '</section>').join('') +
   '</div>' +
   '<p class="note">黑名单原版免费。三套变体可按部件解锁，支持混搭。完成对局 +120 风币，胜利 +240。</p>';
  foot = btn('diy','自定义图片','btn-sec')+btn('preview', icon('eye', 15) + ' 实景试穿全套', 'btn-sec') +
   btn('bundle', sum ? '解锁并装配全套 · ' + sum + ' 币' : i===ORIGINAL?'恢复原版全套':'一键装配全套', 'btn-pri');
 } else if (kind === 'log') {
  title = '完整战报记录';
  body='<div class="history">'+g.log.map(l=>{
   const a=explainedMoves.get(l);
   const text='<small>第 '+pad(l.round)+' 轮 · '+pad(l.who+1)+'号</small> <span>'+formatLogMsg(l.msg)+'</span>';
   return a?'<details class="move-record"><summary>'+text+'　查看应对</summary>'+explainBody(a,true)+'</details>':'<p>'+text+'</p>';
  }).join('')+'</div>';
 } else if (kind === 'pause' || kind === 'settings') {
  title = kind === 'pause' ? '对局已暂停' : '对局设置';
  body =
   '<div class="option"><b>电脑速度</b>' + tabs(['1×', '2×', '4×'], 'tempo', [1, 2, 4].indexOf(pref.speed)) + '</div>' +
   '<div class="option"><b>决策倒计时</b>' + tabs(['20 秒', '30 秒', '60 秒'], 'limit', [20, 30, 60].indexOf(pref.seconds)) + '</div>' +
   '<div class="option"><b>减少动效</b>' + tabs(['关', '开'], 'light', Number(pref.light)) + '</div>' +
   '<div class="option"><b>背景音乐</b>'+tabs(['关','开'],'bgm',Number(pref.music))+'</div>'+
   '<div class="option"><b>原包语音</b>'+tabs(['关','开'],'voices',Number(pref.voices))+'</div>'+
   (pref.voices?'<div class="option"><b>原声试听</b>'+tabs(['宣言红色','宣言蓝色','宣言黑色',g.me.name+' · '+ability[g.me.r][0]],'listen',-1)+'</div>':'')+
   '<div class="option"><b>游戏音效</b>' + tabs(['关', '开'], 'audio', Number(pref.sound)) + '</div>' +
   '<p class="note">决策时限从下一回合起生效。打开弹窗或切出页面时自动暂停。</p>';
  foot = btn('new', icon('redo', 15) + ' 重新开局', 'btn-sec') + btn('close', g.end ? '返回牌桌' : '继续对局', 'btn-pri');
 } else if (kind === 'help') {
  title = '行动手册 · 规则与操作';
  body =
   (stageName?'<h3>胜利条件</h3><p>':'<h3>你的身份 · '+factions[g.me.team]+'</h3><p>'+g.objective(g.me)+'。')+'八人局含三潜伏、三军情、两酱油。任一潜伏收齐 3 红或军情收齐 3 蓝即同阵营获胜；酱油按角色独立任务结算。</p>' +
   '<h3>开局与行动</h3><p>标准局随机二选一、随机先手。练习可选全角色和身份，你先手，起手包含两种双色。每人发三张，轮到自己抽两张。在出牌①可多次用牌，保留一张传情报。选择手牌后按提示指定目标，再确认。响应牌只作情报时直接进入传递预览。情报结算后有可用功能时进入出牌②，然后结束回合。</p>'+
   '<h3>传递与接收</h3><p>文本明传、密电暗传，均按座号从小到大顺传。直达暗传给指定目标，拒收退回。锁定、截获或退回时必须接收，可先用转移改交他人。玩家技能为试玩版，每人一项，角色档案内可对照原包。</p>'+
   '<h3>双色情报与烧毁选择</h3><p>牌库含红黑、蓝黑双色情报：获得红黑同时 +1 红与 +1 黑，获得蓝黑同时 +1 蓝与 +1 黑。黑情报达 2 张触发红色警戒，3 张濒危。发动【烧毁】或濒危自救时，若目标有多种黑情报，可直接指定烧毁哪一张。</p>' +
   '<h3>破译猜色与弃牌算牌</h3><p>暗置情报到达面前时使用【破译】，先宣言红/蓝/黑颜色并私下检视；若猜中（双色牌同时匹配两色），可选择公开此情报并抽 1 张牌。点击顶部或左上「弃牌堆」可按颜色筛选算牌，试探结算后移入独立试探弃牌堆不再洗回。</p>' +
   '<h3>紧凑牌桌快捷交互</h3><p>点击对手右上角「?」可原地标记 7 态身份（含非红/非蓝/非绿），不暂停牌局；点击对手情报条可原地查看已获情报。数字键 1–9 选牌，Esc 取消，空格暂停。</p>' +
   '<details><summary>全部 13 种卡牌效果表</summary>' + names.slice(1).map((n, i) => '<p><b>' + n + '</b>　' + effects[i + 1] + '</p>').join('') + '</details>';
 } else if (kind === 'result' && g.end) {
  title = !g.end.winners.length ? '平局' : g.winner ? '行动成功' : '行动失利';
  body = (originalSlot('skin')&&g.end.winners.length?'<div class="air-win" style="background-position:'+g.ps[g.end.winners[0]].team*50+'% 0"></div>':'')+'<h3>' + g.end.reason + '</h3><p>完成对局奖励：风币 +' + reward + '</p><div class="results">' +
   g.ps.map(p =>
    '<div class="person"><div class="photo-box">' + FACE(p.r) + '</div><div><b>' + player(p) + '</b><p class="ic c' + p.team + '">' + factions[p.team] + ' · ' + (g.end.winners.includes(p.i) ? '胜利' : p.dead ? '出局' : '存活') + '</p>' + infoCount(p) + '</div></div>'
   ).join('') + '</div>';
  foot = btn('log', '复盘战报', 'btn-sec') + btn('new', '再来一局', 'btn-pri');
 }

 d.className = kind==='card'?'card-details':kind;
 d.innerHTML = '<div class="dialogHead"><h2>' + title + '</h2>' + btn('close', icon('close', 20), '', '返回牌桌') + '</div>' +
  '<div class="body">' + body + '</div>' +
  (foot ? '<div class="dialogFoot">' + foot + '</div>' : '');
 if (!d.open) d.showModal();
 d.scrollTop = 0;
}

function shopAction(key) {
 let a = key ? [key] : keys;
 let cost = a.filter(k => !pref.owned.includes(k + shopTab)).length * 100;
 if (pref.coins < cost) return toast('风币不足，完成对局可获得风币');
 pref.coins -= cost;
 for (let k of a) {
  if (!pref.owned.includes(k + shopTab)) pref.owned.push(k + shopTab);
  pref.parts[k] = shopTab;
 }
 if(!key&&shopTab===ORIGINAL)pref.useCustom=false;
 save();
 wear();syncBackdrop();
 if(stageName)lobby();else render();
 showPanel('shop');
 $('dialog').querySelector('.note').textContent = '已装配 ' + (key ? styles[shopTab][keys.indexOf(key)] : designNames[shopTab] + '全套') + '，本次消耗 ' + cost + ' 风币。';
}

function clicked(a, el) {
 const [s, v, w] = a.split(':'), i = Number(v);
 if (peek) { stopPreview(); return; }
 sound('click');
 if(s==='new'){if(paused)closePanel();return home()}
 if(panel==='diy'&&diyAction(s,i,v))return;
 if (s === 'popClose') return closePopover();
 if (s === 'pop') return openPopover(v, Number(w), el);
 if (s === 'tagSet') {
  const seatIdx = Number(v);
  if (w) g.notes[seatIdx] = w;
  else delete g.notes[seatIdx];
  closePopover();
  table();
  return;
 }
 if (s === 'person') return showPanel('person', i);
 if(s==='feedToggle'){feedState=feedState==='open'?'collapsed':'open'; return feedWidget(); }
 if (s === 'discTab') { discardTab = v; return showPanel('discard'); }
 if (['diy', 'pause', 'shop', 'settings', 'help', 'log', 'result', 'discard'].includes(s)) return showPanel(s);
 if (s === 'close') return closePanel();
 if (s === 'tab'&&shopOrder.includes(i)) { shopTab = i; return showPanel('shop'); }
 if (s === 'preview') {
  $('dialog').close();
  peek=true;
  if(stageName){backupMatch=g;g=new Match(1,1,0,true);$('cover').hidden=true}
  wear(Object.fromEntries(keys.map(k => [k, shopTab])));
  syncBackdrop();render();
  previewFx();
  $('game').insertAdjacentHTML('beforeend', '<button id="preview" data-act="return">实景试穿 · ' + designNames[shopTab] + '　点击返回 DIY 工坊</button>');
  return;
 }
 if(panel==='shop'&&(s==='bundle'||(s==='buy'&&keys.includes(v))))return shopAction(v);
 if(stageName&&!paused)return lobbyClick(s,i);
 if (s === 'mark') {
  if (w) g.notes[i] = w;
  else delete g.notes[i];
  table();
  return showPanel('person', i);
 }
 if(s==='listen'&&['pause','settings'].includes(panel)){
  const role=g.me.r;
  queueVoice({kind:i===3?'skill':'decode',value:i===3?0:i,role,sex:ARCHIVE[role-1].sex},true);
  return;
 }
 if (['voices','bgm','audio', 'light', 'tempo', 'limit'].includes(s)) {
  if(s==='bgm'){pref.music=!!i;syncMusic()}
  if(s==='voices'){pref.voices=!!i;if(!i)stopVoices()}
  if (s === 'audio') pref.sound = !!i;
  if (s === 'light') pref.light = !!i;
  if(s==='tempo')pref.speed=[1,2,4][i];
  if (s === 'limit') pref.seconds = [20, 30, 60][i];
  save();
  topbar();
  return showPanel(panel);
 }
 if (paused) return;
 if(s==='music'){pref.music=!pref.music;save();syncMusic();return topbar()}
 if (s === 'sound' || s === 'speed') {
  if (s === 'sound') pref.sound = !pref.sound;
  else pref.speed = pref.speed === 4 ? 1 : pref.speed * 2;
  save();
  topbar();
  return;
 }
 if(s==='seat'){ 
  closePopover();
  if (possible().includes(g.ps[i])) {
   target=target===i&&subStep!=='transfer'?null:i;
   burnUid = null;
   return render();
  }
  if (possible().length) return toast('请选择带高亮边框的有效目标');
  if(selected)return toast('本次操作无需指定座位');
  return showPanel('person', i);
 }
 if(s==='incoming'&&incomingGuide())return showPanel('incoming');
 if (s === 'inspect') return showPanel('card',i);
 if (s === 'hand') return selectCard(i);
 if (s === 'skill') return pickSkill();
 if (s === 'burnPick') { burnUid = i; return render(); }
 if (g.actor !== 0) return;
 startTime();
 switch (s) {
  case 'send': mode = 'send'; target = null; return render();
  case 'use': mode = 'play'; target = null; burnUid = null; return render();
  case 'cancel': clearChoice(); return render();
  case 'confirm': return update(() => mode === 'send' ? g.send(selected, target) : g.play(selected, target, burnUid));
  case 'selectRescue':return selectCard(g.me.hand.findIndex(c=>c.id===3));
  case 'save': return update(() => g.rescue(true, burnUid, selected));
  case 'giveup': return update(() => g.rescue(false));
  case 'accept': case 'reject': return update(() => g.accept(s === 'accept'));
  case 'pass': return update(() => g.step());
  case 'counter': return update(() => g.counter(true,selected));
  case 'cutSkill':clearChoice();selected=g.intercepts(g.me).find(t=>t.skill);return render();
  case 'confirmCut':return update(()=>g.interrupt(g.me,selected,target,burnUid));
  case 'prepareCard':return selectCard(g.me.hand.findIndex(c=>c.id===4));
  case 'prepareCounter':clearChoice();selected=g.blocker(g.me)==='skill'?skill:g.blocker(g.me);return render();
  case 'ignore':g.q.ignoreMe=true;return update(()=>g.step());
  case 'drop':return update(()=>g.probeDrop(selected));
  case 'endTurn':return update(()=>g.finishPlay());
  case 'quickDecode': return update(() => g.decode(null), true);
  case 'startDecode':return selectCard(g.me.hand.findIndex(c=>c.id===5));
  case 'decodeGuess':return update(()=>g.decode(i,selected));
  case 'reveal': return update(() => g.revealDecoded(!!i), true);
  case 'startTransfer':return selectCard(g.me.hand.findIndex(c=>c.id===9));
  case 'transferGo': return update(() => g.transfer(target,selected));
  case 'exchange': return update(() => g.exchange(), true);
 }
}

document.addEventListener('click', e => {
 // Close inline popover if clicking outside popover & its triggers
 if (!$('popover').hidden && !e.target.closest('#popover') && !e.target.closest('[data-act^="pop:"]')) {
  closePopover();
 }
 let actEl = e.target.closest('[data-act]');
 if (actEl && !actEl.disabled) {
  e.stopPropagation();
  clicked(actEl.dataset.act, actEl);
 }
});

$('dialog').addEventListener('cancel', e => { e.preventDefault(); closePanel(); });

document.addEventListener('keydown', e => {
 if(vertical.matches)return;
 if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
 if (peek && e.key === 'Escape') { clicked('return'); return; }
 if(stageName){if(!paused&&e.key==='Escape'&&stageName!=='home')lobbyClick('back');return}
 if(e.key==='Enter'&&!paused&&e.target.matches('[role=button][data-act]')){e.preventDefault();e.target.click();return}
 if (e.code === 'Space') {
  e.preventDefault();
  if (!paused) showPanel('pause');
  else if (panel === 'pause') closePanel();
  return;
 }
 if (paused) return;
 if (e.key === 'Escape') {
  if (!$('popover').hidden) return closePopover();
  clearChoice();
  render();
 }
 if (/^[1-9]$/.test(e.key)) selectCard(+e.key - 1);
});

document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();syncMusic()});
document.addEventListener('contextmenu',e=>{if(!paused&&!stageName&&selected){e.preventDefault();clearChoice();render()}});
window.addEventListener('resize',()=>{closePopover();$('tip').hidden=true});

// Anchored card tooltip: opens directly ABOVE hovered card, clamped cleanly within viewport
$('hand').addEventListener('pointerover', e => {
 let b = e.target.closest('.card');
 if (!b || paused || selected || e.pointerType === 'touch'||innerWidth<=920) return;
 let x = g.me.hand[+b.dataset.ix];
 if (!x) return;
 let m = g.method(g.me, x);
 let t = $('tip');
 t.innerHTML =
  '<b>' + names[x.id] + (x.id === 13 ? ' · 查' + factions[x.test] : '') + '</b><br>' +
  useText(x) +
  '<div class="tip-meta"><span class="mini-chip c' + x.c + '">' + colorText(x.c) + (isDual(x.c) ? '双色' : '色') + '</span><span>' + ways[m] + '</span></div>';
 t.hidden = false;
 const r = b.getBoundingClientRect();
 const tw = t.offsetWidth || 248, th = t.offsetHeight || 96;
 const left = Math.max(10, Math.min(innerWidth - tw - 10, r.left + r.width / 2 - tw / 2));
 const top = Math.max(54, r.top - th - 22);
 t.style.left = left + 'px';
 t.style.top = top + 'px';
});
$('hand').addEventListener('pointerout', e => {
 if (!e.relatedTarget?.closest?.('.card')) $('tip').hidden = true;
});

wear();home();readArt();checkOrientation();
requestAnimationFrame(tick);

// Live DIY Skin Preview
let previewTimer;
function previewFx() {
 renderStageAndBanner();
 const layer = $('layer');
 for (let el of layer.children) el.hidden = true;
 let t = performance.now(), fired = -1, struck = -1;
 $('timer').innerHTML = '<span class="t-left">' + icon('clock', 15) + '<b id="clockNum"></b></span><div class="meter"><i></i></div><small>外观试穿</small>';
 $('intent').innerHTML = '<div class="prompt">实景试穿：<b>' + designNames[shopTab] + '</b> · 演示传递、受伤与倒计时</div><div class="buttons"></div>';
 function frame(now) {
  if (!peek) return;
  let lap = Math.floor((now - t) / 3200), ms = (now - t) % 3200;
  if (lap !== fired) { fired = lap; flight({ from: 7, to: 1, open: false, c: 3, m: 2 }); }
  if (ms > 900 && struck !== lap) { struck = lap; feedback({ type: 'hit', i: 1, c: 3, n: 2 }); }
  clockFace(10000 - ms * 3.1, 10000, 1);
  previewTimer = requestAnimationFrame(frame);
 }
 previewTimer = requestAnimationFrame(frame);
}

function stopPreview() {
 cancelAnimationFrame(previewTimer);
 peek = false;
 $('preview')?.remove();
 wear();
 for (let el of [...$('layer').children]) {
  if (el.hidden) el.hidden = false;
  else el.remove();
 }
 syncBackdrop();
 if(stageName){g=backupMatch;backupMatch=null;$('cover').hidden=false;lobby()}else render();
 showPanel('shop');
}
