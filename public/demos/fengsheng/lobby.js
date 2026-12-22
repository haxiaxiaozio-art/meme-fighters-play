'use strict';
const primary=(a,l)=>btn(a,l,'btn-pri gold');
let stageName='',draft=[],pendingMatch,backupMatch;
const banner=()=>'<div class="screenHead">'+btn('back','‹　返回')+'<div><span>01　选择角色</span><i>›</i><span>02　确认身份</span><i>›</i><span>03　发牌</span></div>'+btn('help',icon('book')+' 规则')+'</div>';
function bodyCard(id){
 if(customArt('body'+id))return '<div class="photo userArt" style="background-image:var(--custom-body'+id+')"></div>';
 if(originalSlot('frame'))return originalPortrait(id,true);
 const [cols,rows]=bodyBounds[id>12?1:0],i=(id-1)%12,c=i%4,r=Math.floor(i/4);
 const w=cols[4],h=rows[3],cw=cols[c+1]-cols[c]-3,ch=rows[r+1]-rows[r]-3;
 return '<div class="photo half half'+(id>12?2:1)+'" style="--portrait-ratio:'+(cw/ch)+';background-size:'+w*100/cw+'% '+h*100/ch+'%;background-position:'+(cols[c]+1.5)*100/(w-cw)+'% '+(rows[r]+1.5)*100/(h-ch)+'%"></div>'
}
const bodyBounds=[[[0,266,559,829,1122],[0,467,934,1402]],[[0,280,561,841,1122],[0,467,934,1402]]];
function portraitCard(id,show=true,waist=false){
 let r=ARCHIVE[id-1];
 return '<div class="poster'+(waist?' waist':'')+'">'+(waist?bodyCard(id):FACE(id))+(show?'<b>'+r.name+'</b><small>'+pad(id)+'</small>':'')+'</div>'
}
function home(){
 pendingMatch=null;stageName='home';$('cover').hidden=false;closePopover();$('tip').hidden=true;
 syncMusic();setup={id:0,team:-1,waist:true,diff:g?.diff??setup.diff??1,free:false};
 lobby()
}
function lobby(){
 const cover=$('cover');cover.className=stageName;
 if(stageName==='home'){
  cover.innerHTML='<section class="splash"><div class="spies">'+[2,11,1].map(i=>portraitCard(i,false)).join('')+'</div>'+
  '<div class="homeCopy"><div class="brand">风声<span>密</span></div><h2>八人身份局</h2><p>离线对局　 /　 你与 7 名电脑玩家</p>'+
  '<div class="levels">'+difficulties.map((n,i)=>btn('diff:'+i,n,setup.diff===i?'active':'')).join('')+'</div>'+
  '<p class="hint">'+['电脑较少干预，适合熟悉流程','电脑会权衡情报收益和受伤风险','电脑会根据传递记录推断阵营'][setup.diff]+'</p>'+
  primary('startGame','开始游戏　'+icon('arrow',24))+
  (g&&!g.end?btn('resume','继续上局','secondary'):'')+
  '<div class="links">'+btn('help',icon('book')+' 规则')+btn('diy',icon('palette')+' 自定义图片')+btn('shop',icon('bag')+' 商店')+'</div></div></section>';return
 }
 if(stageName==='pick'){
  let ids=setup.free?ARCHIVE.map(x=>x.id):draft,id=setup.id,r=ARCHIVE[id-1];
  let chosen=r?'<div class="folio">'+btn('enlarge',portraitCard(id,false,true)+'<span>'+icon('eye',16)+' 放大</span>','enlarge')+'<div><h2>'+r.name+'</h2><p>'+(r.hide?'隐藏角色':'公开角色')+'　/　'+(r.sex?'男':'女')+'</p></div></div>'+
   '<div class="trait"><b>试玩技能　'+ability[id][0]+'</b><p>'+ability[id][1]+'</p><b>酱油任务</b><p>'+missions[id]+'</p></div>':'<div class="nothing">'+icon('users',46)+'<h2>选择一名角色</h2><p>点选肖像，查看本局技能和任务</p></div>';
  cover.innerHTML=banner()+'<section class="pickBody"><div class="pickHead"><h2>选择角色</h2><div class="toggle shots">'+btn('framing:1',originalSlot('frame')?'原画':'半身',setup.waist?'active':'')+btn('framing:0','近景',!setup.waist?'active':'')+'</div><div class="toggle">'+btn('pool:0','标准 · 二选一',setup.free?'':'active')+btn('pool:1','练习 · 全部 22 人',setup.free?'active':'')+'</div></div>'+
   '<div class="cast '+(setup.free?'full':'duo')+(setup.waist?' bodies':'')+'">'+ids.map(i=>btn('role:'+i,portraitCard(i,true,setup.waist)+(i===id?'<i>✓</i>':''),i===id?'on':'')).join('')+'</div>'+
   '<aside>'+chosen+'<div class="choiceBottom">'+(setup.free?'<p>你先手 · 含双色示例牌 · 可指定身份</p><div class="toggle">'+['随机',...factions].map((n,i)=>btn('side:'+i,n,setup.team===i-1?'active':'')).join('')+'</div>':'<p>身份和首位行动者随机分配</p>')+
   (r?primary('lockRole','确认角色　'+icon('arrow')):'<button disabled class="gold">确认角色</button>')+'</div></aside></section>';return
 }
 const m=pendingMatch,p=m.me;
 cover.innerHTML=banner()+'<section class="identitySheet">'+portraitCard(p.r,true,true)+
 '<div>'+(originalSlot('card')?'<div class="air-team" style="background-position:'+(50*p.team)+'% 0"></div>':'')+'<p>你的秘密身份</p><h1 class="team'+p.team+'">'+factions[p.team]+'</h1><h3>胜利条件</h3><p>'+m.objective(p)+'</p><hr><p>潜伏 3 人　·　军情 3 人　·　酱油 2 人</p><p>每人先发 3 张，'+(m.turn?pad(m.turn+1)+' 号':'你')+'先手，回合开始抽 2 张。</p>'+
 primary('deal','确认身份 · 发牌')+(g&&!g.end?'<small>发牌后将替换上一局</small>':'')+'</div></section>'
}
function lobbyClick(s,i){
 if(s==='diff')setup.diff=i;
 else if(s==='startGame'){draft=shuffle(ARCHIVE.map(r=>r.id)).slice(0,2);stageName='pick'}
 else if(s==='pool'){setup.free=!!i;setup.team=-1;if(!i&&!draft.includes(setup.id))setup.id=0}
 else if(s==='role')setup.id=i;
 else if(s==='framing')setup.waist=!!i;
 else if(s==='enlarge')return showPanel('enlarge',setup.id);
 else if(s==='side')setup.team=i-1;
 else if(s==='lockRole'&&setup.id){
  pendingMatch=new Match(setup.id,setup.diff,setup.team,setup.free?{first:0,training:true}:{omit:draft.find(n=>n!==setup.id)});stageName='identity'
 }else if(s==='back'){
  if(stageName==='identity'){stageName='pick';pendingMatch=null}
  else return home()
 }else if(s==='deal'||s==='resume'){
  if(s==='deal'){
   g=pendingMatch;pendingMatch=null;reward=0;clearChoice();seconds=total=g.delay/pref.speed;alarm=0;$('layer').replaceChildren()
  }
  stageName='';$('cover').hidden=true;$('cover').replaceChildren();paused=false;startTime();render();syncMusic();return
 }else return;
 lobby()
}
