// Independent stage sets for the work areas. All coordinates are in
// the same units as the valley. The open foreground is the actors' work lane.
type Box=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,rz?:number,ry?:number,rx?:number)=>void;
type Tree=(type:number,x:number,z:number,h:number,y?:number)=>void;
type Props={box:Box,tree:Tree,pebble:Box,rand:()=>number,lantern:(x:number,z:number,y?:number)=>void,
  glow:(x:number,y:number,z:number,size:number)=>void,fence:(x:number,z:number,n:number)=>void,
  roof:(x:number,y:number,z:number,w:number,d:number,h:number,blue?:boolean)=>void};
export function workLot(site:number,{box,tree,pebble,rand,lantern,glow,fence,roof}:Props){
  const oak='#8f4b2c',dark='#522e26',trim='#b87539',cut='#ffcb77',iron='#384550',lit='#ef9b37';
  function timber(x:number,y:number,z:number,length:number){
    box(x,y,z,length,.35,.37,oak);
    box(x,y+.17,z,length,.05,.22,trim);
    for(const sign of [-1,1])box(x+sign*length*.5,y,z,.026,.28,.3,cut);
  }
  function stack(x:number,z:number,n:number){
    for(let i=0;i<n;i++){
      const y=.19+i*.36;
      timber(x+rand()*.28,y,z,2.24+rand()*.58);
      box(x-1.33,y,z+.02,.12,.37,.42,dark);
      box(x+.96,y,z+.02,.12,.37,.42,dark);
      for(let j=0;j<5;j++)box(x-1.12+rand()*2,y+rand()*.28-.14,z+.19,.09+rand()*.24,.035,.025,trim);
    }
  }
  function crate(x:number,z:number,y=0){
    box(x,y+.45,z,.9,.9,.9,trim);
    for(const sign of [-1,1]){
      box(x+sign*.37,y+.44,z+.46,.09,.78,.06,dark);
      box(x,y+.44+sign*.41,z+.46,.92,.1,.06,oak);
    }
    box(x,y+.46,z+.5,.99,.095,.07,cut,.8);
  }
  function bench(x:number,z:number){
    for(const i of [-1,1])for(const j of [-1,1])box(x+i*.71,.37,z+j*.28,.13,.74,.13,oak,.13*i);
    box(x,.36,z,1.55,.1,.15,dark);
    for(let i=-1;i<=1;i++)box(x,.74,z+.31*i,2.01,.15,.29,trim);
    box(x,.79,z+.47,2.04,.055,.05,cut);
  }
  for(let i=0;i<51;i++)tree([2,0,1,2,0,3][i%6],(rand()-.5)*29,-5.9-rand()*5,4.6+rand()*5);
  for(const sign of [-1,1]){
    for(let i=0;i<7;i++)tree([0,2,1][i%3],sign*(6.4+rand()*2.5),-5+rand()*4,4+rand()*4);
    for(let i=0;i<4;i++)tree(i%2?0:2,sign*(6.05+rand()*3),6.7+rand()*2,1.6+rand()*2.3);
    for(let i=0;i<27;i++){
      const x=(4.2+rand()*3.4)*sign,z=rand()*7-3;
      for(let j=0;j<3;j++)box(x+j*.06,.14,z,.08,.21+rand()*.22,.06,j%2?'#66934a':'#97b749',.38*(1-j));
      if(i%3===0)box(x,.34,z,.11,.11,.09,cut);
    }
  }
  for(let j=0;j<62;j++){
    const x=(rand()-.5)*14,z=rand()*5-1.8;
    box(x,.014,z,.09+rand()*.23,.026,.075+rand()*.1,site===1?'#847761':'#bf9666',0,rand()*.7);
  }
  if(site===0){
    for(const x of [-6,-4,-3,2.4,4.9,6])tree(x<0?2:0,x,-3-rand()*1.6,5+rand()*2);
    tree(1,-.57,-5.4,6.4);
    fence(-6,-2.1,12);
    stack(-3.78,-1.06,4);stack(-3.74,-.5,2);
    crate(3.65,-.69);crate(4.7,-.87);crate(4.3,-.73,.9);
    // The cut round is held between the roots of a mature tree.
    tree(3,2.34,-1.34,6.5);
    for(const dx of [-1,1]){
      box(2.34+dx*.27,1.88,-1.36,.29,3.8,.55,oak,dx*.04);
      box(2.34+dx*.53,.23,-1.3,.24,.92,.34,dark,dx*.96);
    }
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      box(.93+.43*Math.cos(a),.35,.2+.43*Math.sin(a),.2,.7,.31,j%2?dark:oak,0,-a);
    }
    box(.93,.7,.2,.87,.08,.88,cut);
    box(.93,.97,.2,.44,.51,.48,oak);box(.93,1.24,.2,.43,.045,.46,cut);
    for(const x of [-2.57,2.64]){
      box(x,.33,1.07,.71,.66,.64,oak);box(x,.69,1.07,.76,.09,.7,cut);
      box(x,.87,1.07,.4,.34,.4,trim);box(x,1.05,1.07,.38,.04,.37,cut);
    }
    lantern(-2.05,-1.39);
    for(let i=0;i<40;i++)box(.8+(rand()-.5)*3,.04,.5+rand()*1.45,.07+rand()*.16,.046,.055,rand()>.5?cut:trim,0,rand()*3);
  }else if(site===1){
    for(let i=0;i<88;i++){
      const x=rand()*18-9,y=rand()*3.6;
      pebble(x,y,-4.4+rand()*.85,1+rand(),1.5+rand(),1+rand(),['#565263','#766b69','#645965','#8f8780'][i%4]);
    }
    box(-2.82,1.46,-1.48,3.45,3.14,.49,'#1c1a2b');
    for(const x of [-4.47,-1.13]){
      box(x,1.67,-1.12,.41,3.33,.53,oak);
      box(x,2.59,-.92,.24,1.38,.25,trim,x<-3?-.78:.78);
      for(const y of [.38,2.89])box(x,y,-1.11,.45,.22,.57,iron);
    }
    box(-2.8,3.23,-1.13,4.51,.46,.66,trim);
    for(let i=0;i<4;i++)box(-2.8,3.89+i*.24,-1.45,4.36-i*.37,.22,.4,i%2?dark:oak);
    for(let i=0;i<10;i++)box(-2.85,.06,-1.05+i*.54,1.93,.09,.24,oak);
    for(const x of [-3.51,-2.18])box(x,.13,1.1,.105,.075,5.35,'#8a939d');
    for(let i=0;i<5;i++)pebble(-2.65+rand()*.9,.99,.44,.39,.41,.43,i%2?iron:'#797c86');
    for(let i=0;i<3;i++)box(-2.85,.51+i*.22,.47,1.5+i*.13,.205,1.05,i%2?oak:trim);
    for(const x of [-3.45,-2.25]){
      box(x,.71,1.01,.11,.72,.08,iron);box(x,.32,1.03,.43,.38,.12,iron);box(x,.32,1.1,.15,.16,.06,'#99928d');
    }
    for(let i=0;i<19;i++){
      pebble(2.28+rand()*3.3,.31+rand()*.69,-.9+rand()*.45,.67+rand(),.7+rand(),.6+rand(),i%2?'#797c86':'#a39b92');
    }
    pebble(1.19,.44,.11,.91,.76,.79,'#676674');
    for(let j=0;j<6;j++){
      const x=1.07+(j%3)*.15,z=.61-j*.063;
      box(x,.8+j*.063,z,.19,.4,.19,j%2?'#a5cfc3':'#d4e8dc',.51-j*.21,.2);
    }
    for(const x of [-2.52,2.61]){
      pebble(x,.35,1.18,.73,.59,.49,'#656673');
      box(x,.78,1.16,.18,.49,.24,'#a2c6bf',.41);
    }
    lantern(-1.13,-.65,.98);lantern(4,.63);
  }else if(site===3){
    // The first bench and clay oven sit outside, beside the unfinished mill.
    fence(-6,-2.8,12);
    for(const x of [-5.2,-3.6,3.6,5.5])tree(x<0?0:2,x,-4.2,4.9+rand()*2.8);
    stack(-4.03,-1.51,3);stack(-4.22,-.93,2);crate(-3.7,.16);
    lantern(-2.17,-.47);lantern(4.84,-1.54);
    bench(.24,.01);timber(.32,.98,.01,2.54);
    for(let k=0;k<4;k++)box(-.5,.1+k*.17,-1.74,3.02,.15,.51,k%2?oak:trim,0,.14);
    for(let j=0;j<40;j++)box(rand()*2.45-.57,.045,.59+rand()*.76,.05+rand()*.17,.036,.061,j%2?trim:cut,0,rand()*3);
    for(let j=0;j<3;j++)box(3.4,.25+j*.43,-.32,1.85-j*.29,.46,1.54-j*.16,j%2?'#b76037':'#9b472d');
    box(3.4,1.39,-.31,.76,.28,.67,oak);
    box(3.4,.49,.42,1.04,.76,.18,dark);
    for(let i=0;i<7;i++)box(3.04+i*.12,.35,.54,.13,.21+rand()*.36,.08,i%2?lit:'#ff6c2c');
    glow(3.4,.5,.61,2.7);
    for(let i=0;i<6;i++)box(4.67+i%2*.43,.12+Math.floor(i/2)*.24,.54,.41,.22,.64,i%2?'#a5472f':'#cd693a');
  }else{
    // Workshop back wall, rafters, open shelves, kiln and three work surfaces.
    box(0,1.45,-3.5,11.8,2.92,.2,'#c18f5b');
    for(let i=0;i<10;i++)box(0,.14+i*.28,-3.32,11.8,.036,.15,oak);
    for(const x of [-5.4,-2,1.96,5.4])box(x,1.57,-3.1,.25,3.15,.37,dark);
    roof(0,3.07,-3.53,12.1,2.25,1.01,true);
    for(const x of [-3.69,.07,3.53]){
      for(const y of [1.02,2.11])box(x,y,-2.92,2.92,.15,.63,dark);
      for(let j=0;j<6;j++)box(x-1.22+j*.41,1.36,-2.93,.33,.54,.28,j%3===0?cut:j%2?'#975132':'#395654');
      lantern(x-1.42,-2.57,1.04);
    }
    bench(-2.97,.01);bench(.24,.01);
    timber(.32,.98,.01,2.54);box(-3.01,1.06,.04,.98,.49,.69,'#326264');
    for(const x of [-3.35,-2.67])box(x,1.06,.04,.12,.57,.75,lit);
    crate(-4.93,.5);stack(-5.1,-1.46,3);
    box(3.49,.83,-.67,2.07,1.63,1.85,'#944027');
    box(3.49,1.89,-.67,1.52,.53,1.38,'#ad5530');
    box(3.49,2.55,-.67,.76,.96,.7,oak);box(3.49,3.1,-.67,1.04,.17,1,iron);
    box(3.49,.8,.27,1.38,1.25,.12,dark);box(3.49,.77,.34,1.05,.95,.12,'#3c2430');
    for(let i=0;i<8;i++)box(3.05+i*.125,.52,.41,.13,rand()*.49+.24,.1,i%2?'#ff6c2c':lit);
    glow(3.5,.66,.52,3.38);
    for(let i=0;i<12;i++)box(4.76+i%3*.47,.135+Math.floor(i/3)*.28,.5,.44,.25,.7,i%2?'#a5472f':'#cd693a');
  }
}
