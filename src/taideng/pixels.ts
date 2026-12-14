// Small, original pixel cutouts for the river diorama. Each crown is built
// from lit clusters around a branching trunk, then alpha-tested in the 3D scene.
import * as T from 'three';
import {portraits} from './portraits';
export function dice(seed:number){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function canvas(w:number,h:number){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d')!;
}
function sprite(ctx:CanvasRenderingContext2D){
  const map=new T.CanvasTexture(ctx.canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.NearestFilter;map.minFilter=T.NearestMipmapLinearFilter;
  return map;
}
export function foliage(seed:number,kind:number){
  const rand=dice(seed),ctx=canvas(80,100);
  const colors=[
    ['#173633','#205346','#387352','#659751','#9eba54','#d7d975','#fff0a6'],
    ['#682d34','#9e3e2c','#cb5222','#e97b27','#ffa835','#ffd661','#fff3a1'],
    ['#142f36','#18403b','#216059','#38806a','#63a271','#b0c564','#f3dc8c'],
    ['#4c3544','#784540','#a75b39','#c77b28','#e5a62c','#ffda5d','#fff4ac'],
  ][kind];
  function dot(x:number,y:number,w:number,h:number,c:string){
    ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h);
  }
  const pine=kind===2;
  for(let y=98;y>12;y--){
    const x=40+Math.floor(Math.sin(y*.143)*.7),r=Math.floor(1+y/31+Math.max(0,y-93)*1.25);
    dot(x-r,y,r*2,1,'#382523');dot(x-r+1,y,r,1,'#795033');
    if(rand()>.35)dot(x-r+1,y,1,1,'#ab7944');
    if(y%10===0&&y<85)for(let j=0;j<17;j++)dot(x+j*(y%20===0?-1:1),y-j,3,3,'#533529');
  }
  function clump(cx:number,cy:number,r:number,shade:number){
    for(let j=0;j<19;j++){
      const a=j*2.4,d=Math.sqrt(rand())*.88*r,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.84;
      const rr=r*(.26+rand()*.32);
      for(let iy=Math.ceil(-rr);iy<=rr;iy++)for(let ix=Math.ceil(-rr);ix<=rr;ix++){
        if(ix*ix+iy*iy*1.5>rr*rr*(.78+rand()*.44))continue;
        const sun=shade-(ix+iy*1.4)/rr+(rand()-.54)*1.4;
        dot(x+ix,y+iy,1,1,colors[Math.min(6,Math.max(0,Math.floor(sun)))]);
      }
    }
    for(let i=0;i<42;i++){
      const u=rand()*2-1,v=rand()*2-1;
      if(u*u+v*v<1)dot(cx+u*r*1.35,cy+v*r,1+Math.floor(rand()*2),1,colors[Math.max(0,Math.min(6,Math.round(shade-u-v+rand())))]);
    }
  }
  if(pine){
    for(let j=0;j<8;j++){
      const y=75-j*9,r=26-j*2.8;
      for(let k=-3;k<=3;k++)clump(40+k*r*.29,y+Math.abs(k)*2,Math.max(2.5,r*.36),1.7+rand()*1.5-k*.17);
    }
    clump(40,8,4,4);
  }else{
    for(let y=3;y>=0;y--)for(let x=-2;x<=2;x++){
      if(y===0&&Math.abs(x)>1)continue;
      const cx=40+x*(y===3?9:11)+rand()*4-2,cy=17+y*14+x*x*2+rand()*5;
      clump(cx,cy,10+rand()*4,4.05-y*.93-x*.38+rand()*.75);
    }
  }
  return sprite(ctx);
}
export function foreman(){
  const c=canvas(24,32),palette:Record<string,string>={o:'#302636',r:'#b34129',a:'#f88529',s:'#ffd58b',h:'#794237',
    g:'#23515b',b:'#317581',t:'#fceaae',w:'#fffbe9',d:'#523042',y:'#ebb943'};
  const rows=[
    '       ooooooo','      oyttyyyyo','     otyssssayyo','    otyyyyyyaaayo',
    '    orrrrrrrrrrro','  ooyaaaaaaayyyyyo',' oottttyyyyyyyyyyyoo','oyyyyyyyyaaaaaaaaaayo',
    ' ooooohhhhhhhhoooooo','    ohhssshsssoo','    ohhssosssoso','    ohhssosssoso',
    '     ohsssssasoo','     oroooooooro','    oarrrraaaaro','   oggtttrrrttggo',
    '  oggbtwwrtwwtbgoo','  oggbtwwrtwwtbgo','  ottoabbbbbbooto','  ossogbyybbgosso',
    '   ooooggggggooo','     obbbbbbggo','     oggggggggo','     ogggoogggo',
    '     ohhhoohhho','    ohhhhoohhhho','    ooooo  ooooo'
  ];
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(palette[ch]){c.fillStyle=palette[ch];c.fillRect(x+2,y+4,1,1);}}));
  return sprite(c);
}
export function worker(id:number){
  const ctx=canvas(32,42);
  const head=portraits[id];
  const ink='#30202b',shirt=head[23][11],belt=head[19][10];
  function fill(x:number,y:number,w:number,h:number,color:string){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  for(const x of [8,17]){
    fill(x,32,7,9,ink);fill(x+1,33,5,5,'#405165');fill(x+1,38,5,2,'#95533a');
  }
  fill(6,22,20,13,ink);fill(7,23,18,10,shirt);fill(7,30,18,2,belt);
  for(const x of [4,23]){
    fill(x,22,5,10,ink);fill(x+1,23,3,5,shirt);fill(x+1,28,3,3,'#ffcc86');
  }
  head.forEach((row,y)=>row.forEach((color,x)=>{if(color)fill(x+4,y+1,1,1,color);}));
  return sprite(ctx);
}
export function groundMap(){
  const c=canvas(1024,1024),rand=dice(6124),g=c.createImageData(1024,1024);
  for(let i=0;i<1024*1024;i++){
    const x=(i%1024-512)/25.6,z=(Math.floor(i/1024)-512)/25.6;
    const patch=Math.sin(x*1.5+z*.8)+Math.sin(x*2.37-z*1.4)+Math.cos(z*3.6);
    const shade=rand()*14+patch*4+Math.sin(x*.64+z*.45)*10;
    const path=Math.min(Math.abs(z-(.8+Math.sin(x*.96)*.36))-.56,Math.abs(x-(2+Math.sin(z*1.7)*.3))-.67,
      Math.hypot(x,z+2.3)-3.55,Math.hypot(x+5,z+.4)-2,Math.hypot(x-7.8,z)-2.3);
    const dirt=path+.24*(rand()-.5)<0;
    let rgb=dirt?[178,136,86]:[106,135,60];
    if(!dirt&&rand()<.055)rgb=[154,154,64];
    if(dirt&&rand()<.03)rgb=[212,181,129];
    for(let n=0;n<3;n++)g.data[i*4+n]=rgb[n]+shade;
    g.data[i*4+3]=255;
  }
  c.putImageData(g,0,0);
  for(let i=0;i<8400;i++){
    const x=rand()*1024,y=rand()*1024;
    c.fillStyle=rand()>.3?'#55391322':'#fff8a52e';c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(rand()*6),2);
  }
  return sprite(c);
}
