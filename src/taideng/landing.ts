import {foremanPixels,workerPixels} from './people';
import {daylight,localMinute} from './sceneState';

// Three separately painted depth planes. Characters, the ferry, water, cloth and
// lanterns run on the same pixel grid, even on devices without a WebGL context.
const W=384,H=180,ink='#392837',pine='#23504a',wood='#76432f',oak='#ab6237',sun='#fbbe60';
const smooth=(n:number)=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
const round=Math.round;
function paint(c:CanvasRenderingContext2D){
  function rect(x:number,y:number,w:number,h:number,col:string){
    c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
  }
  function line(x:number,y:number,X:number,Y:number,size:number,col:string){
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
    for(let i=0;i<=steps;i++)rect(x+(X-x)*i/steps,y+(Y-y)*i/steps,size,size,col);
  }
  function oval(x:number,y:number,w:number,h:number,col:string){
    for(let i=-h;i<=h;i++){
      const r=round(w*Math.sqrt(1-(i/h)**2));
      rect(x-r,y+i,2*r+1,1,col);
    }
  }
  return {rect,line,oval};
}
function plane(){
  const el=document.createElement('canvas');el.width=W+32;el.height=H;
  const c=el.getContext('2d')!;c.imageSmoothingEnabled=false;c.translate(16,0);
  return {el,c,...paint(c)};
}
function scenery(){
  let seed=7971;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const hills=plane(),shore=plane(),pier=plane(),boat=plane(),near=plane();
  const {rect:r,line:l,oval:o}=pier;
  for(let i=0;i<80;i++)hills.rect(rand()*420-16,rand()*51,6+rand()*39,1+rand()*2,'#ffeabb87');
  for(let j=0;j<3;j++){
    for(let x=-16;x<400;x++){
      const y=36+j*13+12*Math.sin(x*.031+j*4)+5*Math.cos(x*.067+j)+Math.sin(x*.16)*2-rand()*3;
      hills.rect(x,y,1,80-y,['#a7bdad','#709d8e','#497b70'][j]);
    }
  }
  for(let x=-16;x<401;x+=3){
    const h=3+rand()*13,y=73+Math.sin(x*.05)*2;
    for(let j=0;j<h;j++)shore.rect(x-j*.22,y-h+j,1+j*.44,2,x%5?'#315d54':'#446847');
    shore.rect(x,73,3,9,'#496958');
    shore.rect(x,79+rand()*2,5,3,x%2?'#caa66d':'#867859');
  }
  for(const x of [165,192,211,321]){
    const y=70+rand()*4;
    shore.rect(x-9,y,18,9,'#d49960');
    for(let j=0;j<8;j++)shore.rect(x-j-4,y-7+j,9+j*2,1,j%3?'#803b32':'#bd633b');
    for(const dx of [-5,1,5])shore.rect(x+dx,y+2,2,5,'#623932');
    shore.rect(x+1,y+2,2,2,'#ffd36f');
    shore.rect(x+6,y-7,3,6,wood);
  }
  // Timber landing, board ends, lashings and a narrow gangway to the boat.
  r(-15,118,231,52,ink);
  for(let i=0;i<9;i++){
    const y=118+i*5;
    r(-16,y,221+i*3,4,i%2?'#b67146':'#bf8155');
    for(let k=0;k<23;k++)r(rand()*210-12,y+rand()*3,rand()*12,1,k%4?'#a36540':'#dc9c61');
    for(let x=16+i%3*27;x<195;x+=81){r(x,y,1,5,wood);r(x+3,y+2,1,1,ink)}
  }
  for(let i=0;i<8;i++){
    r(201+i*8,122,8,18,ink);r(202+i*8,122,7,15,i%2?'#cd8f56':'#b37145');r(202+i*8,122,7,1,'#f8c473');
  }
  for(const x of [18,91,153,215]){
    r(x,157,12,31,ink);r(x+2,157,7,31,wood);
    for(let j=0;j<3;j++)r(x-1,161+j*3,13,2,'#d19652');
  }
  function crate(x:number,y:number){
    r(x,y,26,24,ink);r(x+1,y+1,24,22,oak);
    for(let j=0;j<3;j++)r(x+3+j*7,y+3,6,18,wood);
    l(x+2,y+2,x+20,y+18,3,'#d28744');r(x+1,y+1,24,2,'#edac5e');
    r(x+10,y,5,6,'#4a4140');r(x+11,y+2,3,2,sun);
  }
  for(const x of [7,90,146,199]){
    r(x-4,97,8,29,ink);r(x-2,97,5,27,wood);r(x-4,96,8,3,'#d88a46');
    for(let j=0;j<3;j++)r(x-4,100+j*2,8,1,sun);
    if(x>7)for(let j=0;j<53;j++)r(x-j,103+6*Math.sin(Math.PI*j/53),2,2,'#754d32');
  }
  // Guild house with overlapping glazed tiles, a sun blind and window lattice.
  r(-16,37,109,84,ink);r(-16,48,106,69,'#ce8652');
  for(let i=0;i<10;i++)r(-16,55+i*6,103,2,wood);
  r(11,59,51,38,ink);r(14,62,45,32,'#f4a142');
  for(let i=0;i<4;i++)r(15+i*12,63,8,24,'#ffe699');
  for(let i=0;i<6;i++)r(15+i*8,61,2,33,wood);
  for(let i=0;i<3;i++)r(12,68+i*9,48,2,wood);
  for(const x of [0,69,87]){
    r(x,40,10,82,ink);r(x+1,40,6,80,wood);r(x+1,40,2,80,oak);r(x-1,108,12,14,'#4e4741');
  }
  for(let i=0;i<11;i++){
    const y=5+4*i;
    r(-16,y,96+3*i,6,ink);
    for(let j=0;j<8+i/3;j++){
      r(-14+j*12,y,11,4,['#376166','#346771','#274d53'][(j+i)%3]);
      r(-14+j*12,y,11,1,'#62928c');
    }
  }
  r(-16,49,131,5,ink);r(-16,50,130,2,oak);
  for(let i=0;i<4;i++){r(9+16*i,50,15,15,'#76362a');r(10+16*i,50,13,13,'#a43e2c');r(11+16*i,60,11,1,sun)}
  crate(0,113);crate(23,117);crate(8,90);
  // Registration counter with an open book and a brass seal.
  r(53,117,48,30,ink);r(56,120,42,25,wood);
  for(let i=0;i<4;i++)r(57+i*10,120,8,24,oak);
  r(49,113,56,8,ink);r(50,114,54,4,'#d28c44');
  for(const x of [62,76]){
    r(x,109,14,7,'#8b482d');r(x,108,13,6,'#ffe1a1');r(x+2,110,8,1,'#b6935c');
  }
  r(94,108,6,6,'#a53325');r(95,104,4,5,sun);
  for(let i=0;i<40;i++)o(rand()*60-12,147+rand()*40,round(4+rand()*7),6,i%3?pine:'#778738');
  const b=boat.rect;
  for(let i=0;i<16;i++){
    b(247+i,125+i,137-2*i,1,i<3?ink:i%4?wood:ink);
  }
  b(249,123,132,4,'#db934b');b(250,124,132,1,sun);
  for(const x of [275,350]){
    b(x,79,6,46,ink);b(x+1,79,3,45,oak);
    b(x-2,117,10,6,wood);
  }
  b(278,85,78,37,'#633334');
  for(let j=0;j<6;j++)b(282+j*12,88,8,25,j%2?'#a94a2c':'#963d28');
  for(let j=0;j<18;j++)b(286-j,65+j,60+2*j,2,j%4?'#b23f20':'#e1732e');
  b(264,83,103,4,ink);b(264,83,103,1,sun);
  for(let j=0;j<8;j++)b(270+j*12,87,10,9,'#c54a27');
  for(let j=0;j<4;j++)b(313,60-j,7,1,sun);
  b(258,116,9,8,'#d29d5e');b(343,115,24,8,oak);
  for(let j=0;j<64;j++){
    const x=rand()*70+318,y=rand()*28-4;
    near.oval(x,y,round(3+rand()*9),5,['#782f22','#ac4121','#ce5f23','#f4a12e'][j%4]);
    near.rect(x-3,y-4,4,2,'#ffcb5d');
  }
  for(let i=0;i<36;i++)near.oval(350+rand()*56,161+rand()*24,9,6,i%2?'#294739':'#557043');
  return {hills,shore,pier,boat,near};
}

// Time zero is the successful contract, independent from the simulation clock.
export const welcomeMs=3050;
export function landing(canvas:HTMLCanvasElement){
  const c=canvas.getContext('2d')!;
  canvas.width=W;canvas.height=H;c.imageSmoothingEnabled=false;
  const {rect:r,oval:o,line:l}=paint(c);
  const {hills,shore,boat,pier,near}=scenery();
  const host=foremanPixels(),guests=new Map<number,HTMLCanvasElement>();
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,visible=true,selected=-1,started=-1,arrival=0,last=0;
  function lantern(x:number,y:number,time:number){
    const s=round(Math.sin(time*2+x)*2);
    l(x,y,x+s,y+8,1,ink);x+=s;
    o(x,y+14,6,8,'#a72e22');r(x-4,y+8,9,13,'#ff7831');r(x-2,y+9,4,11,'#ffe881');
    for(const dy of [6,21])r(x-4,y+dy,9,2,wood);
    r(x,y+23,1,5,sun);
    const g=c.createRadialGradient(x,y+14,1,x,y+14,24);
    g.addColorStop(0,'#ffcb659e');g.addColorStop(1,'#ffa34200');c.fillStyle=g;c.fillRect(x-24,y-10,48,48);
  }
  function person(src:HTMLCanvasElement,x:number,y:number,scale:number,stride:number,bob:number,face:number,reach:number,badge:boolean){
    const chief=src===host,legs=chief?26:33,w=src.width,h=src.height;
    o(x,y,round(10*scale),3,'#2c1c2566');
    c.save();c.translate(round(x),round(y));c.scale(scale*face,scale);
    for(const side of [-1,1]){
      const dx=side*stride;
      c.drawImage(src,side<0?0:w/2,legs,w/2,h-legs,(side<0?-w/2:0)+dx,legs-h-Math.max(0,dx),w/2,h-legs);
    }
    const top=-h+bob;
    c.drawImage(src,0,0,w,legs, -w/2,top,w,legs);
    if(reach>0){
      const arm=chief?7:10;
      const hx=arm+reach*6,hy=-12-reach*6+bob;
      l(arm-2,-16+bob,hx,hy,4,ink);l(arm-1,-15+bob,hx,hy,2,chief?'#358376':'#b56c38');
      r(hx,hy,5,5,ink);r(hx+1,hy+1,3,3,'#ffcf83');
    }
    if(badge){
      l(-6,top+22,0,top+27,1,'#fce990');l(6,top+22,0,top+27,1,'#fce990');
      r(-3,top+26,7,6,ink);r(-2,top+26,5,5,sun);r(-1,top+27,3,3,pine);r(0,top+28,1,1,'#fffcc5');
    }
    c.restore();
  }
  function render(now:number){
    if(selected<0)return;
    const t=still.matches?0:now*.001;
    const u=started<0?0:still.matches?1:Math.min(1,(now-started)/welcomeMs);
    const entry=still.matches?1:smooth((now-arrival)/420);
    const {day,warmth}=daylight(localMinute(new Date()));
    const walk=smooth((u-.02)/.39),reach=smooth((u-.37)/.12)-smooth((u-.61)/.1);
    const finish=smooth((u-.7)/.26),focus=smooth(u/.45)-smooth((u-.68)/.32);
    const zoom=1+.13*focus;
    c.save();c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-W/2+round(14*focus),-H/2);
    const sky=c.createLinearGradient(0,0,0,83);
    sky.addColorStop(0,day<.14?'#202649':warmth>.45?'#d58976':'#84c4d3');
    sky.addColorStop(1,day<.14?'#b78774':'#ffdb8f');c.fillStyle=sky;c.fillRect(0,0,W,H);
    o(230,27,14,14,day<.14?'#fff2cc':'#fff1ad');
    c.drawImage(hills.el,-16-round(10*focus),0);c.drawImage(shore.el,-16-round(6*focus),0);
    for(let j=0;j<4;j++){
      const x=round((t*5+126+j*17)%420),y=round(16+Math.cos(j*3)*6),a=round(Math.sin(t*4+j)*2);
      l(x-3,y-a,x,y,1,ink);l(x,y,x+3,y-a,1,ink);
    }
    r(0,83,W,97,'#328584');
    for(let i=0;i<430;i++){
      const y=84+i*17%96,x=(i*97+8*Math.sin(t+i)+W)%W;
      r(x,y,4+i%17,1+i%2,i%5?'#65b1a8':'#addacd');
      if(i%8===0)r(230+Math.sin(i+t)*12,y,9,1,'#ffe69d');
    }
    o(302,142,61,6,'#20474799');
    const sway=round(1.5*Math.sin(t*1.86));
    c.drawImage(boat.el,-16,sway);c.drawImage(pier.el,-16,0);
    // Garland between the two eaves.
    for(let x=103;x<319;x++){
      const y=13+.2*(x-103)+Math.sin(Math.PI*(x-103)/216)*15;
      r(x,y,1,2,wood);
      if(x%23<12)r(x,y+2,1,4+Math.min(x%23,11-x%23)+Math.sin(t*2+x),['#bf4b28','#d79736','#2b695a'][Math.floor(x/23)%3]);
    }
    const x=312+18*(1-entry)-139*walk+17*finish,y=124+sway*(1-walk)+11*walk+10*finish;
    const stride=u>.02&&u<.41?round(3*Math.sin(walk*8*Math.PI)):u>.7&&u<.96?round(2*Math.sin(finish*4*Math.PI)):0;
    const nod=round(3*Math.sin(Math.PI*smooth((u-.59)/.16)));
    person(host,130,136,1.85,0,round(Math.sin(t*3)) +nod,1,reach,false);
    person(guests.get(selected)!,x,y,1.25+.18*walk+.1*finish,stride,round(Math.sin(t*2.6))-Math.abs(stride)*.6+nod,-1,reach,u>=.68);
    if(u>.29&&u<.69){
      const pass=smooth((u-.32)/.18),pin=smooth((u-.55)/.14);
      const tx=round(139+14*pass+20*pin),ty=round(111-7*pass+20*pin);
      r(tx-5,ty-5,11,12,ink);r(tx-4,ty-4,9,10,'#ffd163');r(tx-3,ty-3,7,7,pine);
      r(tx-1,ty-2,3,4,'#fff3ae');r(tx-2,ty+1,5,1,sun);
    }
    if(u>.62&&u<.97){
      const p=(u-.62)/.35;
      for(let i=0;i<24;i++){
        const a=i*2.4,v=22+(i%6)*7;
        r(173+Math.cos(a)*v*p,111+Math.sin(a)*v*p-55*p+68*p*p,2,2,i%2?'#fffab5':'#ffc23c');
      }
    }
    if(warmth>.2)r(0,0,W,H,'rgba(255,134,64,'+warmth*.19+')');
    if(day<1)r(0,0,W,H,'rgba(16,21,65,'+(1-day)*.53+')');
    lantern(98,53,t);lantern(275,86+sway,t);lantern(358,85+sway,t);
    c.drawImage(near.el,-16+round(9*focus),0);
    for(let i=0;i<13;i++){
      const fy=(i*59+t*12)%190;
      r(20+(i*157%360)+Math.sin(fy*.09+i)*8,fy,3,1.6,i%2?sun:'#d6722c');
    }
    c.restore();
    canvas.dataset.stage=started<0?'waiting':u<.41?'landing':u<.7?'badge':u<1?'welcome':'joined';
  }
  function animate(now:number){
    if(now-last>=40){render(now);last=now}
    frame=requestAnimationFrame(animate);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!visible||document.hidden)return;
    render(performance.now());
    if(!still.matches)frame=requestAnimationFrame(animate);
  }
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()});
  observer.observe(canvas);still.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
  return {
    show(k:number,joined:boolean){
      if(!guests.has(k))guests.set(k,workerPixels(k));
      if(selected!==k){selected=k;arrival=performance.now()}
      if(joined&&started<0)started=performance.now();
      if(!joined)started=-1;
      refresh();
    },
    dispose(){
      cancelAnimationFrame(frame);observer.disconnect();still.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);
    }
  };
}
