'use strict';
// Eight-seat tactical espionage engine. No DOM or wall-clock dependency.
// Color codes: 0=红, 1=蓝, 2=黑, 3=红黑(双色), 4=蓝黑(双色)
const baseColors = ['红', '蓝', '黑'];
const colors = ['红', '蓝', '黑', '红黑', '蓝黑'];
const factions = ['潜伏', '军情', '酱油'];
const ways = ['文本', '密电', '直达'];
const names = ['', '锁定', '调虎离山', '烧毁', '识破', '破译', '截获', '博弈', '真伪莫辨', '转移', '调包', '权衡', '增援', '试探'];
const effects = [
 '',
 '指定一名对手，本回合情报到达其面前时必须接收。',
 '本回合情报传递跳过该座位，且无法拦截或调包。',
 '烧毁目标面前的一张黑情报（含红黑/蓝黑双色）。濒危时可自救。',
 '对手使用功能牌时抵消其效果，双方牌置入弃牌堆。',
 '情报到达时宣言一种颜色并检视；猜中可公开此情报并抽 1 张牌。',
 '他人传出情报时截到自己面前并强制接收。',
 '将牌库顶第一张牌直接放置到目标面前作为情报。',
 '所有存活玩家依次从牌库顶随机获得一张情报。',
 '情报到达时，转交给另一名玩家并锁定对方。',
 '在传递途中以此牌公开替换原情报，原情报置入弃牌堆。',
 '弃置所有剩余手牌并置入弃牌堆，重新抽取等量的牌。',
 '抽取 1 张牌，自己每有 1 张含黑情报再多抽 1 张。',
 '查验指定身份，命中后按牌面抽牌或弃牌。结算后移出本局。'
];
const paths = [
 '公开传给下家，桌面明牌可见，可依次拒收',
 '暗置传给下家，桌面卡背传递，可依次拒收',
 '暗置直达指定对手，被拒收后退回发送者'
];

const hasColor = (c, base) => base === 0 ? (c === 0 || c === 3) : base === 1 ? (c === 1 || c === 4) : (c === 2 || c === 3 || c === 4);
const isDual = c => c === 3 || c === 4;
const colorText = c => colors[c] || '未知';
const colorBases = c => c === 3 ? [0, 2] : c === 4 ? [1, 2] : [c];

// Pilot abilities for the 22 classic roles; full original archives stay in roles.js.
const ability = [null,
 ['就计', '被试探或锁定时自动抽两张牌。'],
 ['合谋', '与一名对手互相查验身份。', 'other'],
 ['弃卒保帅', '打出的功能牌被识破时自动补四张牌。'],
 ['声东击西', '让一名对手本回合进入调离状态。', 'other'],
 ['警觉', '每轮一次，可无牌识破一张功能牌。'],
 ['运筹帷幄', '每次收到情报后额外抽一张牌。'],
 ['阴谋', '你传出的黑情报生效时，抽走接收方一张手牌。'],
 ['英雄本色', '每次获得含黑情报时自动补两张牌。'],
 ['连击', '你传出的黑情报生效时抽两张牌，若未致命则追加一张纯黑情报。'],
 ['换日', '消耗一张含黑手牌锁定一名对手，并抽一张牌。', 'other'],
 ['潜藏伏击', '把目标最近一张情报放回牌库顶。', 'intel'],
 ['截上截', '每轮一次，无需手牌即可发动截获。'],
 ['联动', '成功锁定目标后额外抽两张牌。'],
 ['狙击', '移除对手最近一张情报；若为非黑情报则改放一张纯黑情报。', 'rivalIntel'],
 ['速译', '情报到达自己面前时，可免费检视并抽一张牌。'],
 ['真相', '他人成功使用试探时，你也会同步获知试探结果。'],
 ['英雄', '每次获得含黑情报后自动补两张牌。'],
 ['亮剑', '本回合免费锁定一名对手；所有含黑手牌均可作直达传出。', 'other'],
 ['偷龙转凤', '情报到达时，可将其与牌库顶第一张牌调换一次。'],
 ['血染玫瑰', '让目标直接获得一张纯黑情报，每局限用一次。', 'other'],
 ['攻守兼备', '使用锁定或调虎离山成功后补一张牌。'],
 ['收买', '送出两张手牌，拿走目标最近一张情报。', 'rivalIntel']
];

const missions = [
 '',
 '出局时手中至少有三张含红手牌',
 '收集三张红情报',
 '手中同时拥有三张纯红和三张纯蓝手牌',
 '无人出局时抢先截取他人的胜利',
 '累计五张红蓝情报',
 '收集三张蓝情报',
 '手牌数达到十张',
 '潜伏和军情各有一人出局',
 '亲手造成场上第二次或之后的出局',
 '手中同时拥有三张纯红和三张纯蓝手牌',
 '潜伏和军情各有一人出局',
 '收集三张蓝情报',
 '累计五张红蓝情报',
 '使已有三张红蓝情报的对手出局',
 '收集三张蓝情报',
 '收集三张红情报',
 '一名女性角色宣胜时协同获胜',
 '潜伏和军情各有一人出局',
 '收集三张红情报',
 '使已有三张红蓝情报的对手出局',
 '累计五张红蓝情报',
 '首位出局或任一大阵营全灭'
];

const DUAL_ELIGIBLE = new Set([1, 2, 4, 5, 6, 10]);

const shuffle = a => {
 a = a.slice();
 for (let i = a.length - 1; i > 0; i--) {
  let j = Math.floor(Math.random() * (i + 1));
  [a[i], a[j]] = [a[j], a[i]];
 }
 return a;
};
const pick = a => a[Math.floor(Math.random() * a.length)];
const prob = n => Math.random() < n;
const byScore = (a, f) => a.map(x => [x, f(x)]).sort((x, y) => y[1] - x[1])[0]?.[0];

class Match {
 constructor(role = 1, diff = 1, side = -1, sample = false) {
  this.diff = diff;
  this.round = 1;
  this.turn = 0;
  this.log = [];
  this.fx = [];
  this.deck = [];
  this.discard = [];
  this.probeDiscard = [];
  this.uid = 0;
  this.rev = 0;
  this.deaths = [];
  const options=typeof sample==='object'?sample:{};
  this.training=!!options.training;
  this.lap=new Set();
  this.locked=new Set();
  this.removed=new Set();
  this.notes = {};
  const pool=shuffle(ARCHIVE.map(x=>x.id).filter(id=>id!==role&&id!==options.omit));
  const ids=sample===true?[1,2,11,3,20,6,15,4]:[role,...Array.from({length:7},()=>pick(pool.splice(0,2)))];
  let teams = shuffle([0, 0, 0, 1, 1, 1, 2, 2]);
  if (side >= 0) {
   teams.splice(teams.indexOf(side), 1);
   teams.unshift(side);
  }
  this.ps = ids.map((r, i) => ({
   i, r, hidden:!!i&&!!ARCHIVE[r-1].hide&&sample!==true,
   get name(){return this.hidden?'未公开':ARCHIVE[this.r-1].name}, team: teams[i],
   hand: [], intel: [], dead: false,
   known: { [i]: teams[i] }, excluded: {},
   tells: Array(8).fill(0), skillRound: 0, once: false
  }));
  this.refill();
  this.say('八人就座，你的身份是' + factions[this.me.team] + '。');
  this.starter=options.first??(sample===true?0:Math.floor(Math.random()*8));
  this.turn=this.starter;
  this.set('deal',-1,650);
  if(sample===true){
   for(let p of this.ps)this.draw(p,3);
   this.begin(0);this.set('play',0);
   this.deck.unshift(...this.me.hand);
   // Showcase single-color & dual-color cards right from the first opening hand.
   this.me.hand = [
    [13, 1, 2, 1], // 蓝 直达 试探·军情
    [1, 3, 1, 0],  // 红黑双色 密电 锁定
    [5, 0, 0, 0],  // 纯红 文本 破译
    [6, 4, 1, 0],  // 蓝黑双色 密电 截获
    [3, 2, 2, 0],  // 纯黑 直达 烧毁
    [10, 0, 2, 0]  // 纯红 直达 调包
   ].map(([id, c, m, test]) => ({ ...this.card(id, c, m), test }));
  }
 }

 get me() { return this.ps[0]; }
 get owner() { return this.ps[this.turn]; }
 get live() { return this.ps.filter(p => !p.dead); }
 get winner() { return this.end?.winners.includes(0); }

 count(p, base) { return p.intel.filter(x => hasColor(x.c, base)).length; }
 blackIntel(p) { return p.intel.filter(x => hasColor(x.c, 2)); }
 redBlueCount(p) { return p.intel.filter(x => hasColor(x.c, 0) || hasColor(x.c, 1)).length; }
 teamOf(p) { return p.dead || this.end ? p.team : this.me.known[p.i]; }
 label(p) { return p.i ? (p.hidden?(p.i+1)+'号':p.name) : '你'; }

 say(msg, tone = '') {
  this.log.unshift({ round: this.round, who: this.turn, msg, tone });
  this.log.length = Math.min(this.log.length, 250);
  this.last = msg;
 }

 emit(type, params = {}) { this.fx.push({ type, ...params }); }
 // Keep sound events independent of the DOM. Never announce the color of a hidden card.
 speak(p,kind='skill',value=0) {
  if(kind==='skill' && p.hidden && p.i)return;
  this.emit('voice',{i:p.i,role:p.r,sex:p.hidden?0:ARCHIVE[p.r-1].sex,kind,value});
 }
 set(phase, actor, delay = 1000) { this.phase = phase; this.actor = actor; this.delay = delay; this.rev++; }

 card(id, c, m) { return { id, c, m, uid: ++this.uid, test: pick([0, 1, 2]), delta:pick([1,-1]) }; }

 discardCard(card, reason, by = this.turn) {
  if (!card || card.skill) return;
  const entry = { card, reason, by, round: this.round };
  if (card.id===13 && reason==='试探结算') this.probeDiscard.unshift(entry);
  else this.discard.unshift(entry);
 }

 refill() {
  const pool = [1, 1, 2, 3, 3, 4, 4, 5, 5, 6, 7, 7, 8, 9, 10, 11, 12, 13, 13, 13];
  const copies=Array(14).fill(0);
  const a = [];
  for (let i = 0; i < 120; i++) {
   const id = pool[i % 20];
   // Each eligible family gets at least one of each dual, independent of its index in pool.
   const copy=copies[id]++;
   const c=DUAL_ELIGIBLE.has(id)&&copy<2?3+copy:i%3;
   const m = pick([0, 1, 1, 2, 2, 2]);
   a.push(this.card(id, c, m));
  }
  this.deck = shuffle(a);
 }

 top() {
  if (!this.deck.length) {
   if (this.discard.length) {
    this.deck = shuffle(this.discard.splice(0).map(e => e.card));
    this.say('牌库已空，常规弃牌堆已重新洗入牌库。');
   } else {
    // With an exhausted library, return no card. Never manufacture a second deck.
    return null;
   }
  }
  return this.deck.pop();
 }

 draw(p, n) {
  for(let i=0;i<n;i++){const x=this.top();if(!x)break;p.hand.push(x)}
  this.trim(p);
 }
 trim(p){
  if (p.hand.length > 12) {
   const dropped = p.hand.splice(0, p.hand.length - 12);
   for (const c of dropped) this.discardCard(c, '手牌超限弃置', p.i);
  }
 }

 take(p, x) {
  let j = p.hand.indexOf(x);
  if (j >= 0) return p.hand.splice(j, 1)[0];
 }

 next(i, skip = -1) {
  for (let j = 1; j <= 8; j++) {
   let k = (i + j) % 8;
   if (!this.ps[k].dead && k !== skip && !this.isAway(k)) return k;
  }
  return i;
 }

 begin(i) {
  this.turn=i;
  this.lap.add(i);
  this.q=this.pending=null;
  this.lock=this.away=-1;
  this.locked.clear();this.removed.clear();
  this.usedSkill=false;this.played=0;this.part=1;
  this.queue=[];
  this.say(this.label(this.owner)+'的回合开始。');
  this.emit('turn',{i});this.set('start',-1,600);
 }

 finishTurn() {
  if(this.end)return;
  this.away=-1;this.removed.clear();
  if(this.live.every(p=>this.lap.has(p.i))){this.round++;this.lap.clear()}
  this.begin(this.next(this.turn));
 }
 finishPlay(){
  if(this.phase!=='post')return;
  this.say(this.label(this.owner)+'的回合结束。');this.set('next',-1,550);
 }
 noCards(){const p=this.owner;p.dead=true;p.failed=true;this.reveal(p);this.clearCards(p,'无牌可传');this.say(this.label(p)+'无牌可传，宣告失败。');this.emit('out',{i:p.i});if(!this.check())this.set('next',-1,1100)}
 resume(){
  if(!this.owner.dead&&this.part===1&&!this.owner.hand.length)return this.noCards()
  if(this.owner.dead){this.set('next',-1,580);return}
  this.set(this.part===1?'play':'post',this.turn,780);
  if(this.part===2&&!this.owner.hand.some(c=>this.canPlay(c))&&!this.canPlay({skill:true})){
   this.say('出牌②没有可用功能，本回合结束。');this.set('next',-1,850);
  }
 }
 get playPhase(){return this.phase==='play'||this.phase==='post'}
 reveal(p){if(p.hidden){p.hidden=false;this.say(p.i+1+' 号亮出角色【'+p.name+'】。')}}
 isAway(i){return (this.removed.has(i)||i===this.away)&&!this.locked.has(i)}
 clearCards(p,reason){
  for(const card of [...p.hand.splice(0),...p.intel.splice(0)])this.discardCard(card,reason,p.i)
 }
 objective(p) {
  return p.team === 2 ? missions[p.r] : '任一' + factions[p.team] + '集齐 3 张' + baseColors[p.team] + '情报';
 }

 valid(kind, p = this.owner) {
  const live = this.live;
  if (kind === 'intel') return live.filter(v => v.intel.length);
  if (kind === 'rivalIntel') return live.filter(v => v !== p && v.intel.length);
  if (kind === 'other') return live.filter(v => v !== p && !this.isAway(v.i));
  if(kind==='lock')return live.filter(v=>v!==p&&!this.locked.has(v.i));
  if(kind==='away')return live.filter(v=>v!==p&&v!==this.owner&&!this.isAway(v.i)&&!this.locked.has(v.i));
  if (kind === 'black') return live.filter(v => this.count(v, 2) > 0);
  if (kind === 'all') return live;
  return [];
 }

 targetKind(x) {
  return x?.skill ? (x.id===6?null:({4:'away',10:'lock',18:'lock'})[this.owner.r]||ability[this.owner.r][2]) : ({ 1: 'lock', 2: 'away', 3: 'black', 7: 'all', 13: 'other' })[x?.id];
 }

 canPlay(x) {
  if (!this.playPhase || !x) return false;
  let p = this.owner;
  if (x.skill) {
   if (this.usedSkill || (this.part===2&&[4,10,18].includes(p.r)) || !ability[p.r][2] || (p.r === 20 && p.once) || (p.r === 22 && p.hand.length < (this.part===1?3:2)) || (p.r === 10 && !p.hand.some(k => hasColor(k.c, 2)))) return false;
  } else if (!p.hand.includes(x) || ![1,3,7,8,11,12,13].includes(x.id) || this.part===2&&x.id===1 || (this.part===1&&p.hand.length<2&&x.id!==12)) {
   return false;
  }
  let k = this.targetKind(x);
  return !k || this.valid(k).length > 0;
 }

 play(x, to, extra = null) {
  if (!this.canPlay(x)) return false;
  let k = this.targetKind(x), p = this.owner, t = k ? this.ps[to] : p;
  if (k && !this.valid(k).includes(t)) return false;
  if(x.id===3&&extra!=null&&!this.blackIntel(t).some(b=>b.uid===extra))return false;
  if(x.skill){this.usedSkill=true;this.reveal(p)}
  this.played++;
  this.pending = { p, t, x, extra };
  if (!x.skill) this.take(p, x);
  let title = x.skill ? ability[p.r][0] : names[x.id];
  this.say(this.label(p) + (k ? '对' + this.label(t) : '') + '使用【' + title + '】。');
  this.speak(p,x.skill?'skill':'card',x.skill?0:x.id);
  this.emit('action', { from: p.i, to: t.i, label: title });
  if (!x.skill && p.i && !this.me.dead && this.blocker(this.me)) this.set('counter', 0, 9000);
  else this.set('resolving', -1, 720);
  return true;
 }

 blocker(p) {
  return p.r === 5 && p.skillRound !== this.round ? 'skill' : p.hand.find(x => x.id === 4);
 }

 counter(doIt,chosen) {
  if (this.phase !== 'counter') return;
  if (doIt && this.blocker(this.me)) this.cancel(this.me,chosen);
  else {this.pending.passed=true;this.set('resolving', -1, 380)}
 }

 cancel(p,chosen) {
  const b=chosen?.id===4&&p.hand.includes(chosen)?chosen:this.blocker(p);
  if(b==='skill'){p.skillRound=this.round;this.reveal(p)}
  else {
   this.take(p, b);
   this.discardCard(b, '识破反制', p.i);
  }
  this.speak(p,b==='skill'?'skill':'card',b==='skill'?0:4);
  const orig = this.pending.x;
  this.discardCard(orig, '被识破', this.turn);
  this.say(this.label(p) + '使用【' + (b === 'skill' ? '警觉' : '识破') + '】，' + names[orig.id] + '失效。');
  if(this.owner.r===3){this.reveal(this.owner);this.speak(this.owner);this.draw(this.owner,4)}
  this.emit('action', { from:p.i, to:this.turn, label:'已识破', counterName:b==='skill'?'警觉':'识破', blocked:names[orig.id] });
  this.pending = null;
  this.set('afterAction', -1, 850);
 }

 pickBlackIndex(p, byIdx, cardUid = null) {
  if (cardUid != null) {
   const exact = p.intel.findIndex(x => x.uid === cardUid && hasColor(x.c, 2));
   return exact;
  }
  const blacks = p.intel.map((x, idx) => ({ x, idx })).filter(o => hasColor(o.x.c, 2));
  if (!blacks.length) return -1;
  const actor = this.ps[byIdx] || p;
  const friendly = byIdx === p.i || (actor.team !== 2 && actor.known[p.i] === actor.team);
  if (friendly) {
   // Preserve dual-color cards that help our own faction; burn pure black first.
   const pure = blacks.find(o => o.x.c === 2);
   if (pure) return pure.idx;
   const nonGoal = blacks.find(o => !hasColor(o.x.c, this.want(p)));
   return (nonGoal || blacks[0]).idx;
  }
  // Hostile burn: try to destroy enemy dual-color progress!
  const dual = blacks.find(o => isDual(o.x.c));
  return (dual || blacks[0]).idx;
 }

 removeBlack(p, cardUid = null, reason = '被烧毁', by = this.turn) {
  const i = this.pickBlackIndex(p, by, cardUid);
  if (i >= 0) {
   const [removed] = p.intel.splice(i, 1);
   this.discardCard(removed, reason, by);
   this.emit('heal', { i: p.i, n: this.count(p, 2), card: removed });
   return removed;
  }
  return null;
 }

 lockOn(t,source=this.owner) {
  this.lock=t.i;this.locked.add(t.i);
  this.emit('lock',{i:t.i,from:source.i});
  if([1,2].includes(t.r)){this.reveal(t);this.speak(t,'skill',3);this.draw(t,2)}
  if(source.r===13){this.speak(source);this.draw(source,2)}
 }

 resolve() {
  let { p, t, x, extra } = this.pending;
  if (!x.skill) {
   let b = this.live.find(v => v.i && v !== p && this.blocker(v) && ((v === t && [1, 2, 7, 13].includes(x.id)) || x.id === 8) && prob([.08, .34, .68][this.diff]));
   if (b) return this.cancel(b);
  }
  this.pending = null;
  let r = p.r;
  if (x.skill) {
   if (r === 2) {
    p.known[t.i] = t.team;
    t.known[p.i] = p.team;
    if (!p.i || !t.i) {
     let v = p.i ? p : t;
     this.say('合谋查明，' + v.name + '是' + factions[v.team] + '。');
    }
   }
   if(r===4){this.away=t.i;this.removed.add(t.i)}
   if (r === 10) {
    const bk = p.hand.find(y => hasColor(y.c, 2));
    if (bk) { this.take(p, bk); this.discardCard(bk, '换日消耗', p.i); }
    this.draw(p, 1);
    this.lockOn(t);
   }
   if (r === 11 && t.intel.length) this.deck.push(t.intel.pop());
   if (r === 14 && t.intel.length) {
    const removed = t.intel.pop();
    this.discardCard(removed, '狙击移除', p.i);
    if (!hasColor(removed.c, 2)) this.add(t, this.card(1, 2, 2), p);
   }
   if (r === 18) this.lockOn(t);
   if (r === 20) { p.once = true; this.add(t, this.card(1, 2, 2), p); }
   if (r === 22 && t.intel.length) {
    t.hand.push(...p.hand.splice(-2));this.trim(t);
    this.add(p, t.intel.pop(), p);
   }
  } else {
   this.discardCard(x, x.id === 13 ? '试探结算' : '打出功能', p.i);
   if (x.id === 1) this.lockOn(t);
   if (x.id === 2) this.away = t.i;
   if (x.id === 3) {
    const burned = this.removeBlack(t, extra, '被烧毁', p.i);
    if (burned) this.say(this.label(t) + '的一张' + colorText(burned.c) + '情报被烧毁。');
   }
   if (x.id === 7) this.add(t, this.top(), p);
   if(x.id===8){
    const cards=shuffle(this.live.map(()=>this.top()));
    for(let i=0;i<8;i++){const v=this.ps[(p.i+i)%8];if(!v.dead)this.add(v,cards.pop(),p)}
   }
   if (x.id === 11) {
    let n = p.hand.length;
    for (const c of p.hand.splice(0)) this.discardCard(c, '权衡弃置', p.i);
    this.draw(p, n);
   }
   if (x.id === 12) this.draw(p, 1 + this.count(p, 2));
   if (x.id === 13) {
    let yes = t.team === x.test;
    for (let v of this.live) if (v === p || v.r === 16 || v === t) {
     if(v.r===16 && v!==p)this.speak(v);
     if (yes) v.known[t.i] = x.test;
     else {
      let z = v.excluded[t.i] ??= [];
      if (!z.includes(x.test)) z.push(x.test);
      if (z.length === 2) v.known[t.i] = 3 - z[0] - z[1];
     }
     if (!v.i) this.say('试探结果：' + this.label(t) + (yes ? '属于' : '不属于') + factions[x.test] + '。');
    }
    if([1,2].includes(t.r)){this.reveal(t);this.speak(t,'skill',3);this.draw(t,2)}
    if(!yes)this.say(this.label(t)+'回应“我是一个好人”。');
    else if(x.delta===1){this.draw(t,1);this.say(this.label(t)+'按试探抽一张牌。')}
    else if(t.hand.length){
     if(!t.i){this.set('discard',0,12000);return}
     this.discardCard(this.take(t,pick(t.hand)),'试探弃置',t.i);this.say(this.label(t)+'按试探弃一张牌。')
    }
    if (p.r === 19){this.speak(p,'skill',59);this.draw(p, 1)}
   }
   if ([1, 2].includes(x.id) && r === 21){this.speak(p);this.draw(p, 1)}
  }
  this.drain('afterAction');
 }

 probeDrop(x){
  if(this.phase!=='discard'||!this.me.hand.includes(x))return;
  this.discardCard(this.take(this.me,x),'试探弃置',0);
  this.say('你按试探弃置了一张手牌。');this.drain('afterAction')
 }
 add(t, x, p, sent = false) { if (x&&!t.dead) this.queue.push({ t, x, p, sent }); }

 drain(next) {
  if (this.end) return;
  this.after = next;
  let z = this.queue.shift();
  if (!z) {
   if (!this.check()) this.set(next, -1, next === 'afterAction' ? 650 : 950);
   return;
  }
  if(z.t.dead){this.discardCard(z.x,'目标出局',z.p.i);return this.drain(next)}
  let { t, x, p, sent } = z;
  t.intel.push(x);
  const gotBlack = hasColor(x.c, 2);
  const gotRed = hasColor(x.c, 0);
  const gotBlue = hasColor(x.c, 1);
  const bn = this.count(t, 2);
  const rn = this.count(t, 0);
  const bln = this.count(t, 1);

  let deltaText = '';
  if (isDual(x.c)) {
   const primaryTxt = gotRed ? '红 ' + (rn - 1) + '→' + rn : '蓝 ' + (bln - 1) + '→' + bln;
   deltaText = '收到' + colorText(x.c) + '双色情报（' + primaryTxt + '，黑 ' + (bn - 1) + '→' + bn + '）';
  } else {
   const n = this.count(t, x.c);
   deltaText = '收到' + colorText(x.c) + '情报（' + (n - 1) + '→' + n + '）';
  }
  if (gotBlack && bn >= 2) deltaText += bn === 2 ? '，再受伤将濒危！' : '，触发濒危！';
  this.say(this.label(t) + deltaText, gotBlack ? 'black' : gotRed ? 'red' : 'blue');
  this.emit(gotBlack ? 'hit' : 'gain', { i: t.i, c: x.c, n: gotBlack ? bn : (gotRed ? rn : bln), from: p.i });

  if (t.r === 6){this.speak(t);this.draw(t, 1)}
  if (gotBlack) {
   if ([8, 17].includes(t.r)){this.speak(t);this.draw(t, 2)}
   if (sent && p !== t && p.r === 7 && t.hand.length) {this.speak(p);p.hand.push(t.hand.pop());this.trim(p)}
   if (sent && p !== t && p.r === 9) {
    this.speak(p);
    this.draw(p, 2);
    if (bn < 3) this.add(t, this.card(1, 2, 2), p);
   }
  }
  if (sent && (gotRed || gotBlue)) {
   for (let v of this.live) v.tells[p.i] += gotRed ? 1 : -1;
  }
  if (gotBlack && bn >= 3) {
   this.danger = z;
   if (!t.i && t.hand.some(y => y.id === 3)) {
    this.set('rescue', 0, 12000);
    return;
   }
   this.set('danger', t.i||-1, 1250);
   return;
  }
  if (!this.check(t, p)) this.set('settle', -1, gotBlack ? 1540 : 1120);
 }

 rescue(save, cardUid = null,chosen) {
  if (!['danger', 'rescue'].includes(this.phase)) return;
  let { t, p } = this.danger;
  let b=chosen?.id===3&&t.hand.includes(chosen)?chosen:t.hand.find(x=>x.id===3);
  if(save&&b&&cardUid!=null&&!this.blackIntel(t).some(c=>c.uid===cardUid))return;
  if (save && b) {
   this.speak(t,'card',3);
   this.take(t, b);
   this.discardCard(b, '烧毁自救', t.i);
   const burned = this.removeBlack(t, cardUid, '自救烧毁', t.i);
   this.say(this.label(t) + '紧急烧毁一张' + (burned ? colorText(burned.c) : '黑') + '情报，脱离濒危。');
  } else {
   this.reveal(t);t.dead = true;
   this.deaths.push(t);
   t.killer = p.i;
   this.say(this.label(t) + '出局，公开身份为' + factions[t.team] + '。');
   this.emit('out', { i: t.i });
  }
  this.danger = null;
  if (!this.check(t, p)) this.set('settle', -1, 1500);
  if(t.dead)this.clearCards(t,'出局弃置');
 }

 task(p, t, k) {
  let red = this.count(p, 0), blue = this.count(p, 1), d = this.deaths, r = p.r;
  if (p.failed||p.dead && p !== t) return false;
  if (r === 1) return p.dead && p.hand.filter(x => hasColor(x.c, 0)).length >= 3;
  if (r === 22) return d[0] === p || [0, 1].some(c => !this.live.some(v => v.team === c));
  if ([8, 11, 18].includes(r)) return [0, 1].every(c => d.some(v => v.team === c));
  if (p.dead) return false;
  if ([2, 16, 19].includes(r)) return red >= 3;
  if ([6, 12, 15].includes(r)) return blue >= 3;
  if ([3, 10].includes(r)) return p.hand.filter(x => x.c === 0).length >= 3 && p.hand.filter(x => x.c === 1).length >= 3;
  if ([5, 13, 21].includes(r)) return this.redBlueCount(p) >= 5;
  if (r === 7) return p.hand.length >= 10;
  if (r === 9) return d.length >= 2 && t?.dead && t !== p && p === k;
  if ([14, 20].includes(r)) return t?.dead && t !== p && p === k && this.redBlueCount(t) >= 3;
  return false;
 }

 check(t, k) {
  if (this.end) return true;
  const spy = this.ps.find(p => p.team === 2 && this.task(p, t, k));
  const team = this.live.find(p => p.team !== 2 && this.count(p, p.team) >= 3);
  let win = spy || team;
  if(!this.live.length)return this.over([],'场上无人存活。');
  if(win)this.reveal(win);
  let reason = win ? win.name + '完成目标，' + this.objective(win) : '';
  if (!win && this.live.length === 1) { win = this.live[0]; reason = win.name + '成为最后一名存活者'; }
  if (!win && this.live.every(v => v.team === this.live[0].team) && this.live[0].team !== 2) {
   win = this.live[0];
   reason = '场上仅剩' + factions[win.team];
  }
  if (!win) return false;
  let snake = this.live.find(p => p.team === 2 && p.r === 4);
  if (snake && !this.deaths.length && snake !== win) {
   win = snake;
   reason = '无人出局，蝮蛇截取胜利';
  }
  let ws = this.ps.filter(p =>
   p === win ||
   (win.team !== 2 && p.team === win.team) ||
   (p.team === 2 && p.r === 17 && !ARCHIVE[win.r - 1].sex)
  );
  this.over(ws.filter(v=>!v.failed).map(v => v.i), reason);
  return true;
 }

 over(winners, reason) {
  for(const p of this.ps)p.hidden=false;
  this.end = { winners, reason };
  this.q = null;
  this.say(reason);
  this.set('end', -1, 0);
  return true;
 }

 method(p, x) { return p.r === 18 && hasColor(x.c, 2) ? 2 : x.m; }

 send(x, to) {
  let p = this.owner;
  if (this.phase !== 'play' || !p.hand.includes(x)) return;
  let m = this.method(p, x);
  if (m !== 2) to = this.next(this.turn);
  const options=this.valid('other');
  if(!options.length)to=p.i;
  else if(!options.includes(this.ps[to]))return;
  this.take(p, x);
  this.q = {
   s: p.i, x, m, open: m === 0, seen: [p.i], to, origin: p.i,
   forced: false, decoded: false, changed: false, exchanged: false,
   pendingReveal: false, decodeInfo: null
  };
  this.speak(p,'info',m);
  this.fly(p.i, to, '传出' + ways[m], true);
 }

 fly(from, to, what, first = false) {
  const q = this.q;
  q.from = from;
  q.to = to;
  q.decoded = false;
  q.pendingReveal = false;
  q.decodeInfo = null;
  q.first = first;
  q.via=null;
  this.say(this.label(this.ps[from]) + what + ' → ' + this.label(this.ps[to]) + '。');
  this.emit('fly', { from, to, open: q.open, c: q.x.c, m: q.m, card:q.open?q.x:null });
  this.set('travel', -1, 1050);
 }

 seen(p) { return this.q && (this.q.open || this.q.seen.includes(p.i)); }
 forced() { let q = this.q; return q.forced || this.locked.has(q.to) || q.to === q.origin; }

 intercepts(p) {
  const q=this.q;
  if(!q||p.dead||this.isAway(p.i))return [];
  const cut=p!==this.owner&&p.i!==q.to&&!q.cut;
  let a=p.hand.filter(x=>x.id===10&&!q.changed||x.id===6&&cut||
    x.id===1&&p===this.owner&&this.valid('lock',p).length||
    x.id===2&&this.valid('away',p).length||
    x.id===3&&this.valid('black',p).length);
  if(p.r===12&&p.skillRound!==this.round&&cut)a.push({skill:true,id:6});
  return a;
 }

 interrupt(p,x,to,which) {
  if(!['travel','interrupt'].includes(this.phase)||!this.q)return;
  const q=this.q;
  if(x){
   const kind=this.targetKind(x),t=this.ps[to];
   if(!this.intercepts(p).some(k=>k===x||x.skill&&k.skill)||kind&&!this.valid(kind,p).includes(t))return;
   if(x.id===3&&which!=null&&!this.blackIntel(t).some(c=>c.uid===which))return;
   if(x.skill){p.skillRound=this.round;this.reveal(p)}
   else this.take(p,x);
   this.speak(p,x.skill?'skill':'card',x.skill?0:x.id);
   if(kind){
    this.discardCard(x,'传递中使用',p.i);
    if(x.id===1)this.lockOn(t,p);
    if(x.id===2){this.away=t.i;this.removed.add(t.i)}
    if(x.id===3)this.removeBlack(t,which,'被烧毁',p.i);
    if(p.r===21&&x.id!==3){this.speak(p);this.draw(p,1)}
    this.say(this.label(p)+'对'+this.label(t)+'使用【'+names[x.id]+'】。');
    this.emit('action',{from:p.i,to:t.i,label:names[x.id]});
    if(this.isAway(q.to)){
     q.forced=false;
     this.fly(q.to,q.m===2?q.origin:this.next(q.to),'被调离');
     q.via={by:p.i,label:names[x.id],effect:this.label(t)+'被跳过，情报改道'};return
    }
    q.via={by:p.i,label:names[x.id],effect:this.label(t)+({1:'本回合被锁定',2:'本回合被调离',3:'失去 1 张含黑情报'})[x.id]};
    this.set('swapped',-1,700);return
   }
   if (x.id === 6) {
    if (!x.skill) this.discardCard(x, '截获', p.i);
    q.forced = true;q.cut=true;this.emit('action',{to:p.i,label:'截获'});
    this.fly(q.to, p.i, '被截获');
    q.via={by:p.i,label:x.skill?'截上截':'截获',effect:'情报改交给截获者，必须接收'};
    return;
   }
   if (x.id === 10) {
    this.discardCard(q.x, '被调包替换', p.i);
    q.x = x;
    q.s = p.i;
    q.open = true;
    q.seen = [];
    q.changed = true;
    q.via={by:p.i,label:'调包',effect:'原情报已弃置，换成公开的'+colorText(x.c)+'情报'};
    this.say(this.label(p) + '调包，改为公开的' + colorText(x.c) + '情报。');
    this.emit('action', { to: q.to, label: '调包' });
    this.set('swapped', -1, 900);
    return;
   }
  }
  for (const b of shuffle(this.live.filter(v => v.i))) {
   const a = this.intercepts(b);
   if (!a.length) continue;
   const want = this.want(b);
   const good = q.open && want >= 0 && hasColor(q.x.c, want) && !(hasColor(q.x.c, 2) && this.count(b, 2) >= 2);
   let y = a.find(z => z.id === 6 && good) || a.find(z => z.id === 10 && this.enemy(b, this.ps[q.to]) && hasColor(z.c, 2));
   if(!y&&b.i!==q.to&&this.enemy(b,this.ps[q.to])&&good&&this.valid('away',b).includes(this.ps[q.to]))y=a.find(c=>c.id===2);
   if (y && prob([.12, .4, .74][this.diff])) return this.interrupt(b,y,q.to);
  }
  this.arrive(true);
 }

 arrive(animate=false) {
  const q = this.q;
  this.say('情报到达' + this.label(this.ps[q.to]) + '面前' + (this.forced() ? '，必须接收。' : '。'));
  if(animate)this.set('arrival',-1,480);else this.set('receive',q.to,1150);
 }

 // Original decode rule: card 破译 declares a base color (0=红,1=蓝,2=黑).
 // Always privately inspects; if matched (dual cards match both constituent colors),
 // player may reveal the intel face-up and draw 1 card.
 // Role 15 (译电员 速译) directly inspects and draws 1 without consuming a card.
 decode(guessColor = null,chosen) {
  if (this.phase !== 'receive' || !this.q) return;
  let q = this.q, t = this.ps[q.to], x = chosen?.id===5&&t.hand.includes(chosen)?chosen:t.hand.find(k=>k.id===5);
  if (q.decoded || this.seen(t)) return;
  if (t.r === 15 && guessColor === null) {
   this.reveal(t);
   this.speak(t);
   q.seen.push(t.i);
   q.decoded = true;
   this.draw(t, 1);
   this.say(this.label(t) + '发动速译' + (t.i ? '并抽 1 张牌。' : '：此为' + colorText(q.x.c) + '情报，抽 1 张牌。'));
   if(t.i)q.via={by:t.i,label:'速译',effect:'对方查看情报并抽 1 张牌'};
   this.emit('action', { to: t.i, label: '速译' });
   this.rev++;
   return;
  }
  if(!x||![0,1,2].includes(guessColor))return;
  const guess=guessColor;
  this.speak(t,'decode',guess);
  this.take(t, x);
  this.discardCard(x, '破译', t.i);
  q.seen.push(t.i);
  q.decoded = true;
  const hit = hasColor(q.x.c, guess);
  q.decodeInfo = { by: t.i, guess, hit, revealed: false };
  if(t.i)q.via={by:t.i,label:'破译',effect:'对方私下查看情报'};
  if (hit) {
   if (!t.i) {
    q.pendingReveal = true;
    this.say('你破译宣言【' + baseColors[guess] + '色】猜中！情报为' + colorText(q.x.c) + '色，可选择公开并抽 1 张牌。');
    this.emit('action', { to: 0, label: '破译猜中' });
    this.rev++;
   } else {
    const wantReveal = hasColor(q.x.c, 2) || t.hand.length <= 4 || prob(.72);
    this.revealDecoded(wantReveal);
   }
  } else {
   this.say(t.i
    ? (this.label(t) + '破译宣言【' + baseColors[guess] + '色】，未公开情报。')
    : ('你破译宣言【' + baseColors[guess] + '色】未中，私下检视为' + colorText(q.x.c) + '情报。')
   );
   this.emit('action', { to: t.i, label: '已破译' });
   this.rev++;
  }
 }

 revealDecoded(yes) {
  if(this.phase!=='receive'||!this.q?.decodeInfo?.hit||this.q.decodeInfo.decided)return;
  this.q.decodeInfo.decided=true;
  const q = this.q, t = this.ps[q.to];
  q.pendingReveal = false;
  if (yes && q.decodeInfo.hit) {
   q.open = true;
   q.decodeInfo.revealed = true;
   if(t.i)q.via={by:t.i,label:'破译',effect:'对方公开情报并抽 1 张牌'};
   this.draw(t, 1);
   this.say(this.label(t) + '破译猜中【' + baseColors[q.decodeInfo.guess] + '色】，公开' + colorText(q.x.c) + '情报并抽 1 张牌。');
   this.emit('action', { to: t.i, label: '公开+1牌' });
  } else {
   this.say(this.label(t) + '破译后选择保持暗置。');
  }
  this.rev++;
 }

 exchange() {
  let q = this.q;
  if (this.phase !== 'receive' || !q || q.pendingReveal || this.ps[q.to].r !== 19 || q.exchanged) return;
  let old = q.x;
  const fresh=this.top();if(!fresh){q.exchanged=true;this.rev++;return}q.x=fresh;
  this.deck.push(old);
  q.open = false;
  q.seen = [];
  q.decoded = false;
  q.pendingReveal = false;
  q.decodeInfo = null;
  q.exchanged = true;
  q.via={by:q.to,label:'偷龙转凤',effect:'情报已换成新的暗牌'};
  this.speak(this.ps[q.to]);
  this.say('情报处长调换了传递中的情报，颜色重新未知。');
  this.rev++;
 }

 accept(yes) {
  if (this.phase !== 'receive' || !this.q) return;
  let q = this.q, t = this.ps[q.to];
  q.pendingReveal = false;
  if (!yes) {
   if (this.forced()) return;
   const n = q.m === 2 ? q.origin : this.next(q.to);
   this.fly(q.to, n, n === q.origin ? '拒收，退回' : '拒收，顺传');
   return;
  }
  this.add(t, q.x, this.ps[q.s], true);
  this.q = null;
  this.drain('postReady');
 }

 transfer(toIdx = null,chosen) {
  if(this.phase!=='receive'||!this.q||this.q.pendingReveal||!this.valid('other',this.ps[this.q.to]).length)return;
  let q=this.q,t=this.ps[q.to],x=chosen?.id===9&&t.hand.includes(chosen)?chosen:t.hand.find(k=>k.id===9);
  if (!x) return;
  const targets = this.valid('other', t);
  if(toIdx!=null&&!targets.includes(this.ps[toIdx]))return;
  let dest = targets.find(v => v.i === toIdx)?.i ?? this.next(t.i);
  if (dest === t.i && targets.length) dest = targets[0].i;
  q.pendingReveal = false;
  this.take(t, x);
  this.speak(t,'card',9);
  this.discardCard(x, '转移', t.i);
  q.forced = true;
  this.lockOn(this.ps[dest],t);
  this.fly(t.i, dest, '转移并锁定');
  q.via={by:t.i,label:'转移',effect:this.label(this.ps[dest])+'被锁定，无法拒收'};
 }

 want(p) {
  return p.team !== 2 ? p.team : ([6, 12, 15].includes(p.r) ? 1 : [2, 16, 19].includes(p.r) ? 0 : -1);
 }

 enemy(p, v) {
  if (p.known[v.i] != null) return p.known[v.i] !== p.team || p.team === 2;
  if (this.diff === 2 && p.tells[v.i] && p.team !== 2) return (p.tells[v.i] > 0 ? 0 : 1) !== p.team;
  return false;
 }

 botPlay() {
  let p = this.owner, d = this.diff;
  if(!p.hand.length){if(this.part===2)return this.finishPlay();return this.noCards()}
  const h = p.hand, foes = this.valid('other');
  const op = byScore(foes, t => (this.enemy(p, t) ? 6 : 0) + this.count(t, 2) + Math.random() * 2);
  if (this.played<3 && prob([.25,.66,.94][d]*(this.played?.52:1))) {
   const pool = [...h, { skill: true }].filter(x => this.canPlay(x));
   let x = byScore(pool, x =>
    Math.random() * 3 +
    (x.id === 3 && this.count(p, 2) ? 6 : x.skill ? 3 : x.id === 1 && h.some(y => this.method(p, y) === 2 && hasColor(y.c, 2)) ? 3 : 0)
   );
   if (x) {
    let v = this.valid(this.targetKind(x));
    let t = x.id === 3 && v.includes(p) ? p : v.includes(op) ? op : pick(v);
    if (x.id !== 3 || t === p || p.known[t.i] === p.team || (t && t.intel.some(k => isDual(k.c)))) {
     if (this.play(x, t?.i)) return;
    }
   }
  }
  if(this.part===2)return this.finishPlay();
  if(!foes.length)return this.send(h[0],p.i)
  let target = foes.find(v => v.i === this.lock) || op, goal = this.want(p);
  let x = pick(h);
  if (d && target) {
   let ally = goal >= 0 && p.known[target.i] === goal;
   x = byScore(h, y =>
    Math.random() * (d === 1 ? 4 : 1.5) +
    (goal >= 0 && hasColor(y.c, goal) ? 2 : 0) +
    (hasColor(y.c, 2) && this.method(p, y) === 2 && !ally ? 3 : 0) +
    (hasColor(y.c, 2) && p.team !== 2 && this.enemy(p, target) ? 2 : 0) +
    (hasColor(y.c, 2) && this.count(p, 2) >= 2 && this.lock < 0 ? -5 : 0) +
    (goal >= 0 && y.c === goal && y.m === 0 ? 1.4 : 0)
   );
   if (goal >= 0 && hasColor(x.c, goal) && !hasColor(x.c, 2)) {
    target = foes.find(v => p.known[v.i] === goal) || pick(foes);
   }
  }
  this.send(x, target.i);
 }

 botReceive() {
  const q = this.q, t = this.ps[q.to], d = this.diff;
  if (!q.decoded && !this.seen(t) && (t.r === 15 || t.hand.some(x => x.id === 5)) && prob([.18, .75, 1][d])) {
   if (t.r === 15) return this.decode(null);
   const sender = this.ps[q.s];
   let guess = 2;
   if (sender && this.enemy(t, sender)) guess = 2;
   else if (sender && t.known[sender.i] != null && t.known[sender.i] !== 2) guess = t.known[sender.i];
   else guess = pick([0, 1, 2]);
   return this.decode(guess);
  }
  let known = this.seen(t), risk = this.count(t, 2), c = known ? q.x.c : -1;
  const isBlk = known && hasColor(c, 2);
  const want = this.want(t);
  const helpsWin = known && want >= 0 && hasColor(c, want);
  if (known && isBlk && !helpsWin && t.r === 19 && !q.exchanged) return this.exchange();
  if (this.valid('other',t).length && !this.forced() && known && isBlk && !(helpsWin && risk < 2) && t.hand.some(k => k.id === 9) && d) {
   const foes = this.valid('other', t);
   const target = byScore(foes, v => (this.enemy(t, v) ? 5 : 0) + this.count(v, 2) * 3 + Math.random());
   return this.transfer(target?.i);
  }
  if (this.forced()) return this.accept(true);
  let best;
  if (!known) best = risk >= 2 ? .14 : this.enemy(t, this.owner) ? .19 : .56;
  else if (isBlk && risk >= 2) best = (helpsWin && t.hand.some(k => k.id === 3)) ? .85 : .02;
  else if (isBlk && helpsWin) best = .72;
  else if (isBlk) best = .04;
  else if (helpsWin || t.team === 2) best = .98;
  else best = .32;
  this.accept(prob(d === 0 ? .63 : d === 1 ? best : (isBlk && !helpsWin) ? 0 : best));
 }

 step() {
  switch (this.phase) {
   case 'deal':
    // Reserve training examples before dealing the other seven hands.
    if(this.training){
     for(const [id,c] of [[6,4],[1,3]]){
      const i=this.deck.findIndex(x=>x.id===id&&x.c===c);
      if(i>=0)this.deck.push(...this.deck.splice(i,1));
     }
    }
    for(const p of this.ps)this.draw(p,3);
    this.say('全体发牌，每人各 3 张。');this.set('dealt',-1,950);break;
   case 'dealt':this.begin(this.starter);break;
   case 'start':this.draw(this.owner,2);this.say(this.label(this.owner)+'抽 2 张牌。');if(!this.check())this.set('draw',-1,760);break;
   case 'draw':this.resume();break;
   case 'play':case 'post': this.botPlay(); break;
   case 'counter': this.counter(false); break;
   case 'resolving': this.resolve(); break;
   case 'afterAction':this.resume();break;
   case 'postReady':this.part=2;this.played=0;this.resume();break;
   case 'discard':this.probeDrop(this.me.hand[0]);break;
   case 'arrival':this.set('receive',this.q.to,1050);break;
   case 'travel':
    if(!this.q.ignoreMe&&this.intercepts(this.me).length)this.set('interrupt',0,9000);
    else this.interrupt(null,null);
    break;
   case 'interrupt': this.interrupt(null, null); break;
   case 'swapped': this.arrive(true); break;
   case 'receive':
    if (!this.actor) {
     if (this.q?.pendingReveal) this.revealDecoded(false);
     else this.accept(this.forced());
    } else this.botReceive();
    break;
   case 'danger': case 'rescue': this.rescue(true); break;
   case 'settle': this.drain(this.after); break;
   case 'next': this.finishTurn(); break;
  }
 }
}
