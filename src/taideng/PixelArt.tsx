import {portraits} from './portraits';

// Merge equal-colour horizontal runs, so each portrait needs one path per ink.
const faces=portraits.map(rows=>{
  const paths=new Map<string,string>();
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;){
      const color=row[x],start=x;
      while(row[x]===color)x++;
      if(color)paths.set(color,(paths.get(color)??'')+'M'+start+' '+y+'H'+x+'v1H'+start+'Z');
    }
  });
  return <svg viewBox="0 0 24 24" aria-hidden="true" shapeRendering="crispEdges">
    {[...paths].map(([fill,d])=><path key={fill} fill={fill} d={d}/>)}
  </svg>;
});
export function Face({id}:{id:number}){
  return <span className="face">{faces[id]}</span>;
}
function timber(x:number,y:number){
  return <g key={x} transform={'translate('+x+' '+y+')'}>
    <path fill="#502c23" d="M0 2h2V0h11v2h2v5h-2v2H2V7H0Z"/>
    <path fill="#96522c" d="M4 1h8v1h2v5h-2v1H4Z"/>
    <path fill="#da8341" d="M5 1h7v2H5zm4 3h5v1H9Z"/>
    <path fill="#4e2d25" d="M4 1h2v1h2v5H6v1H4Z"/>
    <path fill="#f0b967" d="M2 1h3v1h1v1h1v3H6v1H5v1H2V6H1V3h1Z"/>
    <path fill="#9d5226" d="M3 3h2v3H3Z"/>
  </g>;
}
function stone(x:number,y:number){
  return <g key={x} transform={'translate('+x+' '+y+')'}>
    <path fill="#3b3441" d="M0 5h1V3h2V1h2V0h5v2h2v3h1v6H2V9H0Z"/>
    <path fill="#aaaab1" d="M1 5h1V4h2V2h2V1h3v2h2v3h1v4H3V8H1Z"/>
    <path fill="#656479" d="M2 7h4V5h4V4h1v2h1v4H3V8H2Z"/>
    <path fill="#fff2df" d="M3 5h2V3h3v2H6v1H3Z"/>
  </g>;
}
function slab(y:number,brick=false){
  return <g key={y} transform={'translate(0 '+y+')'}>
    <path fill={brick?'#622b25':'#613323'} d="M2 3h2V1h2V0h17v5h-2v2h-2v1H2Z"/>
    <path fill={brick?'#af4323':'#b96d32'} d="M3 4h15v3H3Z"/>
    <path fill={brick?'#ec7540':'#edb261'} d="M5 3h2V1h14v1h-2v2H5Z"/>
    <path fill={brick?'#ffb179':'#ffe199'} d="M7 1h13v1H7Z"/>
    <path fill={brick?'#833024':'#8e4c29'} d="M19 4h2V3h1v2h-2v1h-1Z"/>
    {brick?<path fill="#692f21" d={'M'+(y%2?8:12)+' 3h1V1h2v2h-2v4H'+(y%2?8:12)+'Z'}/>:<path fill="#e89c46" d="M4 5h6v1H4zm9 0h4v1h-4Z"/>}
  </g>;
}
const supplies=[
  [timber(8,5),timber(5,12),timber(1,8)],
  [stone(8,2),stone(10,10),stone(1,8)],
  [slab(13),slab(8),slab(3)],
  [slab(13,true),slab(8,true),slab(3,true)],
  <g>
    <path fill="#462b2c" d="M1 7h2V5h5V2h8v3h5v2h2v13h-2v2H3v-2H1ZM10 4v1h4V4Z" fillRule="evenodd"/>
    <path fill="#306067" d="M2 8h20v11H2Z"/>
    <path fill="#71a39a" d="M3 6h18v2h1v2H2V8h1Z"/>
    <path fill="#422f2a" d="M2 11h20v2H2Zm3-5h3v15H5zm11 0h3v15h-3Z"/>
    <path fill="#dc8d34" d="M5 6h2v14H5zm11 0h2v14h-2Z"/>
    <path fill="#ffcf5a" d="M10 10h4v5h-4ZM4 6h3v4H4zm12 0h3v4h-3Z"/>
  </g>,
  <g>
    <path fill="#703c21" d="M2 7h2V4h3V2h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2Z"/>
    <path fill="#d57812" d="M3 8h2V5h3V3h8v2h3v3h2v8h-2v3h-3v2H8v-2H5v-3H3Z"/>
    <path fill="#ffcf28" d="M3 7h2V5h3V3h8v2h3v2h1v8h-2v2h-2v2H8v-2H5v-2H3Z"/>
    <path fill="#fff5a7" d="M5 7h2V5h7v1H9v2H7v4H5Z"/>
    <path fill="#ca6b15" d="M8 9h2V7h4v2h2v5h-2v2h-4v-2H8Z"/>
    <path fill="#ffea6f" d="M10 10h4v3h-4Z"/>
  </g>
];
export function Item({id}:{id:number}){
  return <svg className="item" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">{supplies[id]}</svg>;
}
