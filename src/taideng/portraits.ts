// Layered pixel portraits. Coordinates are shared by the roster and the
// smaller, full-length worker sprites in the valley.
const colors=[
  ['#603d30','#ba7136','#579455','#b9cf52','#ffe5ae'],
  ['#394156','#6b6679','#43669a','#98c8ce','#edbb82'],
  ['#8c4227','#d47438','#229683','#c9dd68','#ffe6b9'],
  ['#5b3f3e','#895545','#355966','#edaa49','#f2c18b'],
  ['#2d3042','#4f5872','#3374a2','#f4d779','#ffd597'],
  ['#913029','#e05c30','#b4392d','#ffbd36','#e6a06c'],
  ['#663536','#975043','#a94853','#ffd248','#ffdfb2'],
  ['#37434a','#566568','#33787d','#f7c077','#dda171'],
  ['#334233','#588055','#29846a','#ed8266','#ffe3ae'],
];
export function portrait(id:number){
  const [hair,shine,coat,scarf,skin]=colors[id],ink='#30202b';
  const cells=Array.from({length:24},()=>Array<string>(24).fill(''));
  function rect(x:number,y:number,w:number,h:number,c:string){
    for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++)cells[i][j]=c;
  }
  function tile(x:number,y:number,w:number,h:number,c:string){
    rect(x+1,y,w-2,h,ink);rect(x,y+1,w,h-2,ink);rect(x+1,y+1,w-2,h-2,c);
  }
  if(id===2||id===6||id===8){
    tile(1,8,7,13,hair);tile(16,8,7,13,hair);
    rect(2,13,4,2,scarf);rect(18,13,4,2,scarf);
  }
  if(id===3||id===5||id===6)tile(8,0,9,6,shine);
  tile(4,18,16,6,coat);rect(4,22,16,2,coat);
  rect(6,21,2,3,scarf);rect(16,21,2,3,scarf);
  tile(3,4,18,13,hair);tile(5,3,14,9,hair);
  tile(3,11,18,5,skin);tile(5,8,14,10,skin);
  rect(7,17,10,2,ink);rect(7,16,10,2,skin);
  rect(7,19,10,2,scarf);rect(9,21,5,1,scarf);
  rect(6,6,12,4,hair);rect(5,7,2,6,hair);rect(17,7,2,6,hair);
  rect(6,5,8,1,shine);rect(6,6,3,1,shine);
  for(let i=0;i<3;i++)rect(7+i*3,9,2,1+(i+id)%3,hair);
  for(const x of [8,14]){
    rect(x,12,2,3,ink);rect(x,12,1,1,'#fff8df');
  }
  rect(6,15,3,1,'#ec9163');rect(15,15,3,1,'#ec9163');
  rect(11,16,2,1,'#9c4e38');
  if(id===0){
    tile(4,2,16,7,coat);tile(2,6,15,4,coat);
    rect(6,3,10,1,scarf);rect(10,7,5,1,scarf);
    rect(17,1,1,4,ink);rect(18,1,3,2,'#bce166');
  }
  if(id===1||id===5){
    tile(4,2,16,6,id===1?scarf:hair);tile(2,6,20,4,coat);
    rect(6,4,6,1,id===1?'#f4fffd':shine);tile(9,4,6,6,scarf);
    rect(11,5,2,2,'#fffcca');
  }
  if(id===3){
    rect(5,12,14,1,ink);
    for(const x of [6,13]){
      rect(x,11,5,1,ink);rect(x,15,5,1,ink);rect(x,11,1,4,ink);rect(x+4,11,1,4,ink);
      rect(x+1,12,1,1,'#fff6c4');
    }
  }
  if(id===4||id===7){
    rect(4,6,16,3,coat);rect(4,6,16,1,scarf);rect(2,5,3,2,scarf);
    if(id===7){rect(6,16,3,2,hair);rect(15,16,3,2,hair);rect(8,17,8,2,shine);}
  }
  if(id===2||id===6||id===8){
    const x=id===6?5:17;
    rect(x-1,5,3,5,scarf);rect(x-2,6,5,3,scarf);rect(x,7,1,1,'#fff6d1');
    if(id===8){rect(8,3,8,2,coat);rect(11,1,2,3,shine);rect(13,1,4,2,coat);}
  }
  return cells;
}
export const portraits=colors.map((_,id)=>portrait(id));
