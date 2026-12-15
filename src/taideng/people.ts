import {portraits} from './portraits';
function canvas(w:number,h:number){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d')!;
}
export function foremanPixels(){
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
  return c.canvas;
}
export function workerPixels(id:number){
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
  return ctx.canvas;
}
