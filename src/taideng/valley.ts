import * as T from 'three';
import {dice,foliage,foreman,groundMap,worker} from './pixels';

import {workLot} from './lots';
import {workActors} from './actors';
import {daylight,opening,type Shift,type Strike} from './sceneState';

export type ValleyView={stage:number,progress:number,clock:number,yaw:number,site:number,strike:Strike,team:Shift[],cargo?:number[]};
const vertex=`
varying vec2 vUv;
void main(){ vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const river=`
varying vec2 vUv;
uniform float clock;
uniform float night;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 p=floor(vUv*vec2(930.,64.));float x=p.x,y=p.y;
  float wind=sin(x*.07+y*.33+clock*.85)+sin(x*.042-y*.39-clock*.6);
  float f=hash(floor(vec2(x/8.-clock*.7+wind*.7,y/1.6)));
  float glint=smoothstep(.91,.99,f)*(.4+.6*sin(y+clock)*sin(y+clock));
  float shore=min(y,64.-y);
  vec3 color=mix(vec3(.095,.41,.42),vec3(.26,.67,.61),.38+.14*wind+.3*f);
  color+=vec3(.23,.26,.19)*smoothstep(6.,10.,10.-shore+wind);
  color+=vec3(.55,.46,.27)*glint;
  color+=vec3(.65,.40,.19)*pow(max(0.,1.-abs(x-351.+wind*7.)/30.),2.)*(.2+f*.6);
  gl_FragColor=vec4(color*mix(vec3(1.),vec3(.36,.52,.8),night),1.);
}`;
const finish=`
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 px;
uniform float dark;
void main(){
  vec2 p=vUv;
  float blur=smoothstep(.78,1.,p.y)+.75*smoothstep(.82,1.,1.-p.y);
  vec3 orig=texture2D(source,p).rgb, b=vec3(0.), glow=vec3(0.);
  for(int i=0;i<8;i++){
    float a=float(i)*.785398;
    vec2 dir=vec2(cos(a),sin(a))*px;
    b+=texture2D(source,p+dir*blur*3.).rgb;
    vec3 l=texture2D(source,p+dir*5.).rgb;
    glow+=max(vec3(0.),l-.65);
  }
  vec3 c=mix(orig,b*.125,blur*.84)+glow*.125*(.55+dark);
  c*=1.-.32*dot((p-.5)*1.15,(p-.5)*1.15);
  c+=vec3(.085,.05,.002)*max(0.,.95-p.x)*p.y*(1.-dark);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`;
const pi=Math.PI;
export function createValley(canvas:HTMLCanvasElement){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'low-power',preserveDrawingBuffer:true});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const world=new T.Scene(),camera=new T.OrthographicCamera(-12,12,6,-6,.1,110);
  world.background=new T.Color('#a6cac2');
  const mist=new T.FogExp2(0xffdeb0,.007);world.fog=mist;
  const sky=new T.HemisphereLight(0xffefca,0x83727f,1.94);
  const sun=new T.DirectionalLight(0xffdfa4,2.55);
  sun.position.set(-11,17,8);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:.1,far:50});
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.025;sun.shadow.bias=-.0004;
  world.add(sky,sun);
  const rand=dice(42866);
  const grass=groundMap(),textures=[foliage(13,0),foliage(27,1),foliage(54,2),foliage(75,3),foreman(),...Array.from({length:9},(_,i)=>worker(i))];
  const cutouts=textures.map(map=>new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.42}));
  const plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1,0);
  const wood=new T.MeshLambertMaterial(),stone=new T.MeshLambertMaterial({flatShading:true});
  const light=new T.MeshBasicMaterial({color:new T.Color(2.3,1.05,.23)});
  const groups:T.Group[]=[],sprites:T.Mesh[]=[],fires:T.Sprite[]=[],huts:T.Group[]=[];
  const tmp=new T.Object3D();
  type Piece={matrix:T.Matrix4,color:T.Color};
  let parts:Piece[][]=[[],[],[]];
  function piece(type:number,x:number,y:number,z:number,w:number,h:number,d:number,c:string,rz=0,ry=0,rx=0){
    tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
    parts[type].push({matrix:tmp.matrix.clone(),color:new T.Color(c)});
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,rz=0,ry=0,rx=0){
    piece(0,x,y,z,w,h,d,c,rz,ry,rx);
  }
  function pebble(x:number,y:number,z:number,w:number,h:number,d:number,c:string){
    piece(1,x,y,z,w,h,d,c,rand(),rand()*pi,rand()*.45);
  }
  const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
  const ctx=glowCanvas.getContext('2d')!,gradient=ctx.createRadialGradient(32,32,1,32,32,32);
  gradient.addColorStop(0,'rgba(255,224,121,1)');gradient.addColorStop(.22,'rgba(255,156,53,.39)');
  gradient.addColorStop(.56,'rgba(252,130,40,.12)');gradient.addColorStop(1,'rgba(255,112,0,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const halo=new T.CanvasTexture(glowCanvas);
  function build(fn:()=>void){
    const g=new T.Group();groups.push(g);world.add(g);parts=[[],[],[]];fn();
    parts.forEach((p,i)=>{
      if(!p.length)return;
      const mesh=new T.InstancedMesh(i===1?rock:cube,[wood,stone,light][i],p.length);
      p.forEach((o,j)=>{mesh.setMatrixAt(j,o.matrix);mesh.setColorAt(j,o.color)});
      mesh.castShadow=i!==2;mesh.receiveShadow=true;g.add(mesh);
    });
    return g;
  }
  function glow(x:number,y:number,z:number,size=1.5){
    const g=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending}));
    g.scale.setScalar(size);g.position.set(x,y,z);groups.at(-1)!.add(g);fires.push(g);
  }
  function tree(type:number,x:number,z:number,h:number,y=0){
    const s=new T.Mesh(plane,cutouts[type]);s.position.set(x,y+h*.5,z);
    s.scale.set(h*(type===2?.72:type>=4?.75:.94),h,1);s.castShadow=true;s.receiveShadow=type<4;
    sprites.push(s);groups.at(-1)!.add(s);return s;
  }
  const bark='#6e3b25',beam='#92603a',trim='#512c24',deck='#ce9554',pale='#f8d693',gray='#817866',iron='#384550',red='#a64124';
  function lantern(x:number,z:number,y=0){
    box(x,y+.65,z,.105,1.3,.105,bark);box(x,y+1.4,z,.37,.09,.36,trim);
    box(x,y+1.06,z,.29,.06,.28,trim);piece(2,x,y+1.23,z,.21,.3,.21,'#ffdf85');glow(x,y+1.21,z+.12,1.4);
  }
  function fence(x:number,z:number,n:number,y=0){
    for(let i=0;i<=n;i++){box(x+i*.85,y+.33,z,.125,.7,.125,beam);box(x+i*.85,y+.69,z,.14,.045,.14,deck);}
    for(const j of [.23,.51])box(x+n*.425,y+j,z,n*.85+.1,.085,.07,beam);
  }
  function foundation(x:number,z:number,w:number,d:number){
    box(x,.13,z,w,.34,d,gray);
    for(let i=0;i<Math.round(w/.57);i++)box(x-w/2+.29+i*.57,.22,z+d/2,.54,.26,.15,i%2?'#ada284':'#887967');
  }
  function roof(x:number,y:number,z:number,w:number,d:number,h:number,blue=false){
    const cols=blue?['#264651','#346271','#417081','#365363']:['#9e3924','#b54723','#c1522a','#d1632a'];
    for(let i=0;i<2;i++){
      const side=i?1:-1,a=Math.atan(h/(d*.5)),r=Math.hypot(h,d*.5);
      box(x,y+h/2,z+side*d/4,w,.19,r+.15,trim,0,0,side*a);
      for(let j=0;j<9;j++){
        const f=(j+.5)/9;
        box(x,y+.14+h*(1-f),z+side*d*.5*f,w+.08,.11,r/9+.055,cols[(j+1)%4],0,0,side*a);
        for(let k=0;k<w/.36-1;k++){
          box(x-w*.5+.21+(k+j%2*.45)*.36,y+.195+h*(1-f),z+side*(d*.5*f+.018),.32,.04,r/9+.02,cols[Math.floor(rand()*4)],0,0,side*a);
        }
      }
      for(const dx of [-w*.5,w*.5])box(x+dx,y+.16+h/2,z+side*d/4,.13,.18,r+.15,blue?iron:bark,0,0,side*a);
      box(x,y-.08,z+side*d/2,w+.18,.18,.14,beam);
    }
    box(x,y+h+.21,z,w+.3,.18,.23,blue?iron:'#87351d');
    for(let i=0;i<10;i++)box(x,y+h*(i+.5)*.1,z,w-.82,h*.103,(d-.58)*(1-i*.1),bark);
  }
  function windowPane(x:number,y:number,z:number,size:number){
    box(x,y,z,size+.14,size+.21,.12,trim);
    piece(2,x,y,z+.07,size,size+.06,.04,'#ffdf8a');
    box(x,y,z+.11,.052,size+.15,.06,bark);box(x,y+.08,z+.11,size+.1,.056,.05,bark);
    box(x,y-size*.54,z+.11,size+.26,.09,.19,beam);glow(x,y,z+.2,size*2.15);
  }
  function house(x:number,z:number,w:number,d:number,h:number,blue=false,y=.3){
    const front=z+d*.5;
    box(x,y+h*.5,z,w,h,d,pale);
    for(let i=0;i<=4;i++)for(const side of [-1,1])box(x-w*.5+i*w/4,y+h*.5,z+side*d*.5,.14,h+.1,.16,bark);
    for(const off of [0,h*.18,h-.1])box(x,y+off,z,w+.2,.13,d+.18,beam);
    for(const sign of [-1,1])windowPane(x+sign*w*.37,y+h*.55,front+.08,Math.min(w*.17,.71));
    box(x,y+.72,front+.09,.98,1.53,.17,trim);
    for(let j=-2;j<=2;j++)box(x+j*.16,y+.67,front+.19,.149,1.32,.08,j%2?beam:bark);
    box(x,y+.64,front+.25,.81,.075,.045,trim);
    box(x-.26,y+.77,front+.26,.07,.07,.07,'#ffc45e');
    for(let i=1;i<=2;i++)box(x,y-i*.09,front+.17+i*.23,1.43,.15,.34,gray);
    roof(x,y+h,z,w+.85,d+.92,d*.39+.23,blue);
  }
  const terrainMat=new T.MeshLambertMaterial({map:grass});
  function bank(min:number,max:number) {
    const geo=new T.PlaneGeometry(40,max-min);
    const uv=geo.getAttribute('uv');
    for(let j=0;j<uv.count;j++)uv.setY(j,1-(min+20+(1-uv.getY(j))*(max-min))/40);
    const mesh=new T.Mesh(geo,terrainMat);mesh.rotation.x=-pi/2;mesh.position.z=(min+max)/2;mesh.receiveShadow=true;valleyGround.add(mesh);
  }
  const valleyGround=new T.Group();world.add(valleyGround);
  bank(-20,2.35);bank(5.6,20);
  const water=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:river,uniforms:{clock:{value:0},night:{value:0}}});
  const stream=new T.Mesh(plane,water);stream.scale.set(40,3.4,1);stream.position.set(0,-.29,4);stream.rotation.x=-pi/2;world.add(stream);

  const common=build(()=>{
    for(const z of [2.3,5.65]){
      box(0,-.32,z,40,.62,.3,gray);
      for(let i=0;i<92;i++){
        const x=-16+i*.36;
        pebble(x,-.14,z+rand()*.25-.12,.24+rand()*.25,.22+rand()*.2,.22+rand()*.12,rand()>.5?'#827862':'#524e46');
        if(rand()>.72)box(x,.13,z-.13,.09,.34,.12,'#949334');
      }
    }
    // A broken quay and two stone abutments remain when the valley opens.
    for(const x of [-3.6,-2])for(const z of [2.5,3.5])box(x,.03,z,.17,.83,.17,bark,0,0,.1);
    for(const z of [2.44,5.52])for(const x of [1.55,3.05]){
      box(x,.03,z,.45,.77,.48,gray);box(x,.4,z,.52,.12,.56,'#a79677');
    }
    for(let i=0;i<82;i++){
      const x=(rand()-.5)*34,z=-8-rand()*10;
      tree(rand()>.22?2:0,x,z,4.5+rand()*6);
    }
    for(const side of [-1,1])for(let j=0;j<15;j++){
      tree([0,2,2,1][j%4],side*(8.9+rand()*5.5),-9+rand()*10,3+rand()*4.5);
    }
    tree(1,-6.65,-4.5,5.8);tree(0,5.9,-6,5.2);tree(3,7.35,-4.8,4.8);
    tree(2,-8.2,-2,5.2);tree(3,-9.2,1,4.5);tree(2,10,-3,5.7);
    for(const x of [-12,-10.6,-8.6,-6.8,-5.9,8.45,10,11,12,13.2]){
      tree(rand()>.5?0:2,x,8+rand()*2.6,3+rand()*3.4);
    }
    for(let j=0;j<22;j++)pebble(8.7+rand()*2,.28,-2.3+rand()*3,.6+rand(),.5+rand()*1.4,.6+rand(),j%2?'#69656a':'#8c8791');
    for(let i=0;i<460;i++){
      const x=(rand()-.5)*26,z=rand()*18-8;
      if((z>1.85&&z<6)||Math.abs(z-.8)<.85||Math.abs(x-2.2)<1.2||Math.hypot(x,z+2)<4.5)continue;
      const h=.09+rand()*.19;
      for(let j=0;j<3;j++)box(x+j*.055,h*.47,z,.055,h,.045,j%2?'#7f9b30':'#527132',j*.36-.34);
      if(i%3===0)box(x+.05,h,z,.074,.06,.075,i%2?'#ffe483':'#fff7de');
    }
    for(let i=0;i<68;i++){
      const x=(rand()-.5)*21;
      box(x,.023,.82+Math.sin(x)*.3+(rand()-.5)*.98,.15+rand()*.24,.042,.15+rand()*.13,
        rand()>.4?'#c49f72':'#d5b78e',0,rand()*.7);
    }
    fence(-9,1.93,5);fence(4.8,1.93,4);
  });
  const uprights=build(()=>{
    for(const x of [-7,-4.35])for(const z of [-2.4,-.4])box(x,1.09,z,.16,2.18,.17,bark);
  });
  const canopy=build(()=>roof(-5.67,2.06,-1.38,3.46,2.77,.87,true));
  const bankTools=build(()=>{
    box(-5.6,.67,-1,2,.16,.85,deck);
    for(const x of [-6.4,-4.8])box(x,.32,-1,.16,.64,.7,bark);
    for(let i=0;i<9;i++)box(-7.4+(i%3)*.29,.15+Math.floor(i/3)*.28,-.12,.26,.26,1.2,beam,0,.1);
    box(6.9,.46,-1.45,1.4,.92,1.55,'#914932');box(6.9,1.16,-1.45,1.02,.6,1.15,red);
    box(6.9,1.73,-1.45,.48,.68,.51,'#8e5440');box(6.9,2.1,-1.45,.63,.14,.62,gray);
    box(6.9,.37,-.64,.85,.66,.15,trim);piece(2,6.9,.24,-.52,.62,.28,.04,'#ff8128');glow(6.9,.3,-.35,2.4);
    for(let i=0;i<12;i++)box(7.68+i%4*.34,.09+Math.floor(i/4)*.19,-.46,.325,.18,.42,i%2?red:'#d46d37');
    lantern(-4.1,.67);lantern(5.14,.62);

  });
  const ruins=build(()=>{
    // The old hearth and a few rafters mark the footprint of the house.
    for(let j=0;j<7;j++)for(let i=0;i<4;i++){
      if(j>3&&i>=7-j)continue;
      box(-1.52+i*.38+(j%2)*.12,.125+j*.25,-3.84,.36,.239,.56,j%2?gray:'#948070');
    }
    box(-.57,.44,-3.26,3.32,.21,.28,bark,-.22,.23);
    for(const x of [-2.23,1.83])box(x,.58,-2.25,.19,1.16,.22,beam,.13);
    for(let i=0;i<4;i++)box(.26+i*.27,.21,-2.58,.25,.23,1.54,i%2?bark:beam,0,.45);
    tree(0,1.37,-3.67,2.62);tree(3,-1.45,-2.82,1.27);
    for(let i=0;i<20;i++)box((rand()-.5)*4,.12,-1.2-rand()*3,.36,.19,.28,gray,rand()*.25,rand()*pi);
    for(const x of [-2.4,2.4])box(x,.32,-3.2,.29,.6,.29,gray);
  });
  const mill=build(()=>{
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      box(.74*Math.cos(a),.74*Math.sin(a),0,.14,.41,.48,bark,a);
      box(.42*Math.cos(a),.42*Math.sin(a),0,.84,.07,.12,beam,a);
      box(.73*Math.cos(a),.73*Math.sin(a),.27,.1,.4,.11,deck,a);
    }
    box(0,0,0,.27,.27,.9,iron);
  });
  mill.position.set(-5.33,.6,2.67);
  const wreck=build(()=>{
    for(const x of [-6.26,-4.64])box(x,.32,2.45,.19,.84,.24,bark,x<-5?.18:-.28);
    for(let i=0;i<7;i++){
      const a=i*pi/6+.15;
      box(-5.4+.74*Math.cos(a),.24+.74*Math.sin(a),2.66,.14,.41,.29,bark,a);
      if(i%3)box(-5.4+.42*Math.cos(a),.24+.42*Math.sin(a),2.66,.84,.07,.12,beam,a);
    }
    box(-5.96,.14,1.24,2.6,.17,.33,deck,-.09,.49);
    box(-6.34,.26,1.06,2.23,.19,.29,bark,.18,-.28);
  });
  const footings=build(()=>{
    for(const x of [-7,-4.35])for(const z of [-2.4,-.4])box(x,.15,z,.41,.3,.43,gray);
    for(const x of [-5.92,-4.74])box(x,.42,2.32,.26,1.1,.49,bark);
    box(-5.33,.75,2.32,1.58,.16,.21,beam);
    for(let j=0;j<9;j++)box(-5.33,.13,.03+j*.24,1.24,.14,.22,j%2?deck:beam);
  });
  const workshopRebuild=[footings,uprights,canopy];
  const quay=[
    build(()=>{for(const x of [-3.62,-2])box(x,.17,3.31,.16,.18,2.3,bark);}),
    build(()=>{for(let i=0;i<9;i++)box(-2.81,.29,2.24+i*.26,2,.12,.246,i%2?deck:'#b17640');}),
    build(()=>{
      lantern(-3.6,3.35,.34);
      for(let i=0;i<3;i++)box(-3.25,.46+i*.19,2.65,.58,.19,.61,beam);
    })
  ];
  const ferry=build(()=>{
    for(let i=-4;i<=4;i++)box(i*.33,.08*Math.abs(i)**1.29,0,.35,.21,1.18-Math.abs(i)*.115,bark);
    for(const z of [-.49,.49])box(0,.28,z,2.38,.13,.095,deck);
    for(const x of [-.54,.54])for(const z of [-.38,.38])box(x,.6,z,.065,1,.065,bark);
    for(let j=-3;j<=3;j++)box(0,1.17-Math.abs(j)*.09,j*.18,1.55,.12,.2,j%2?red:'#dd7b38');
    glow(.7,.67,.1,.87);
  });
  // Each visible piece is on hand. Work in progress stays at the workshop.
  const cargo=[
    Array.from({length:8},(_,i)=>build(()=>{
      const x=3.95+(i%2)*.04,y=.11+.155*Math.floor(i/2),z=1.32+(i%2)*.37;
      box(x,y,z,1.43,.145,.345,i%3?'#ca7e37':'#b16232');
      box(x,y+.06,z,1.43,.024,.352,'#edbd71');
      for(const edge of [-.49,.49])box(x+edge,y,z,.062,.157,.36,bark);
    })),
    Array.from({length:5},(_,i)=>build(()=>{
      const x=3.74+(i%2)*.5,y=.16+.24*Math.floor(i/2);
      box(x,y,2.03,.477,.234,.36,i%2?'#ae4527':'#c45030');
      box(x,y+.104,2.03,.48,.032,.365,'#ef8950');
    })),
    Array.from({length:3},(_,i)=>build(()=>{
      const x=3.8+i*.59,y=.26,z=.68;
      box(x,y,z,.55,.46,.45,iron);
      box(x,y+.1,z,.56,.16,.47,'#397780');
      for(const edge of [-.17,.17])box(x+edge,y,z,.062,.474,.48,'#efae42');
      box(x,y+.025,z+.245,.104,.12,.05,pale);
      box(x,y+.255,z,.22,.068,.105,bark);
    }))
  ];
  const bridge=[
    build(()=>{for(const x of [1.64,2.96])box(x,.23,4,.18,.23,4.12,bark);}),
    build(()=>{for(let i=0;i<=17;i++)box(2.3,.13+.35*Math.sin(i*pi/17),1.87+i*.248,1.74,.13,.25,i%2?deck:'#b77742',0,0,-Math.cos(i*pi/17)*.241);}),
    build(()=>{
      for(const x of [1.49,3.11]){
        for(let i=0;i<=4;i++){
          const y=.28+.36*Math.sin(i*pi/4),z=1.9+i*1.04;
          box(x,y+.21,z,.13,.8,.13,bark);box(x,y+.63,z,.18,.1,.18,pale);
          if(i<4)box(x,y+.49+.125*Math.cos((i+.5)*pi/4),z+.52,.1,.11,1.09,red,0,0,-Math.cos((i+.5)*pi/4)*.258);
        }
      }
      lantern(1.45,6.24);lantern(3.18,6.24);
    })
  ];
  huts.push(build(()=>{
    foundation(0,-2.92,5.55,3.5);
    foundation(3.16,-3.64,2.45,2.92);
    for(let i=0;i<4;i++)box(0,.08+i*.07,-.35-i*.23,2.6-i*.17,.14,.29,'#c4b18c');
  }));
  huts.push(build(()=>{
    for(const x of [-2.53,-1.27,0,1.27,2.53])for(const z of [-4.4,-1.42]){
      box(x,1.61,z,.15,2.73,.15,bark);
    }
    for(const z of [-4.4,-1.42])box(0,2.97,z,5.55,.19,.18,beam);
    for(const x of [-2.53,0,2.53])for(const i of [-1,1])box(x,3.52,-2.91+i*.81,.18,.15,2.16,bark,0,0,i*.68);
  }));
  huts.push(build(()=>{
    house(0,-2.92,5.05,2.94,2.62);
    house(3.31,-3.55,2.4,2.66,2.12,true);
    house(-2.01,-1.91,2.24,2.92,2.04,true);
    box(1.86,4.04,-3.36,.49,1.86,.59,'#8c4930');box(1.86,5,-3.36,.68,.17,.79,gray);
    // Roof dormer and entrance canopy.
    box(-.12,3.68,-1.69,1.31,1.12,.88,bark);windowPane(-.12,3.66,-1.2,.66);
    roof(-.12,4.2,-1.69,1.68,1.21,.4,true);
    box(0,2.02,-.87,2.1,.15,1.2,red,0,0,.24);
    for(const x of [-.81,.81])box(x,1.07,-.44,.12,1.78,.12,beam);
    for(const side of [-1,1])lantern(side*1.33,-.04);
    fence(3.3,-1.55,2);fence(-4,-.43,1);
    for(let i=0;i<23;i++)box(2.49+rand()*1.81,.18+rand()*.18,-1.59+rand()*.38,.18,.28,.18,i%3?'#69833b':'#d78028');
  }));
  const tower=[
    build(()=>foundation(5.11,-4,1.6,1.65)),
    build(()=>{box(5.11,2.08,-4,1.43,3.86,1.43,pale);for(const x of [4.45,5.77])for(const z of [-3.31,-4.69])box(x,2.8,z,.15,5.15,.15,bark);}),
    build(()=>{
      box(5.11,4,-4,1.82,.2,1.82,beam);
      box(5.11,5.2,-4,.11,.32,.11,trim);
      for(let i=0;i<6;i++){
        const w=.54+i*i*.018;
        piece(2,5.11,5.07-i*.115,-4,w,.13,w,i===5?'#d99639':'#ffd168');
      }
      box(5.11,4.32,-4,.15,.18,.14,trim);glow(5.11,4.76,-3.5,3.5);
      for(const y of [1.36,2.85])windowPane(5.11,y,-3.23,.51);
      for(const y of [.46,2.06,3.67])box(5.11,y,-4,1.53,.12,1.58,beam);
      for(const y of [1,2.49]){
        box(5.85,y,-4,.09,.68,.31,trim);
        piece(2,5.87,y,-4,.1,.58,.21,'#ffcc71');
      }
      roof(5.11,5.33,-4,2.09,2.21,1.29,true);
      box(5.11,6.93,-4,.08,.93,.08,trim);box(5.57,7.18,-4,.85,.43,.054,red);
      for(const x of [-4.32,4.76])box(x,1.64,.17,.07,3.28,.07,bark);
      for(let i=0;i<34;i++){
        const x=-4.23+i*.27;
        box(x,2.49+.041*x*x,.17,.28,.036,.04,trim,.082*x);
      }
      for(let i=0;i<9;i++){const x=-4.2+i*1.1;piece(2,x,2.31+.041*x*x,.17,.16,.22,.18,'#ffa83a');glow(x,2.31+.041*x*x,.2,.6);}
    })
  ];

  const actors=workActors(world,textures.slice(4).map(map=>map.image as HTMLCanvasElement));
  const lots=[0,1,2,3].map(i=>build(()=>workLot(i,{box,tree,pebble,rand,lantern,glow,fence,roof})));
  const floor=new T.Mesh(plane,terrainMat);
  floor.rotation.x=-pi/2;floor.scale.set(40,40,1);floor.receiveShadow=true;world.add(floor);
  const chimney=Array.from({length:6},()=>{
    const puff=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xe5e5cc,transparent:true,depthWrite:false}));
    huts[2].add(puff);return puff;
  });
  const motes=new T.BufferGeometry(),dust=new Float32Array(68*3);
  const seeds=Array.from({length:68},()=>[rand()*24-12,rand()*4,rand()*13-6]);
  motes.setAttribute('position',new T.BufferAttribute(dust,3));
  const sparks=new T.Points(motes,new T.PointsMaterial({color:0xffeda0,size:.07,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  sparks.frustumCulled=false;world.add(sparks);
  // Keep the world and its pixel sprites on the same pixel grid, then soften
  // the foreground and the far treetops in a separate pass.
  const target=new T.WebGLRenderTarget(1,1);
  const post=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:finish,
    uniforms:{source:{value:target.texture},px:{value:new T.Vector2()},dark:{value:0}}});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),post);
  const screen=new T.OrthographicCamera(-1,1,1,-1,0,2);screen.position.z=1;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,onscreen=true,last=0,width=0,height=0,disposed=false;
  let view:ValleyView={stage:0,progress:0,clock:750,yaw:0,site:-1,strike:opening,team:[]};
  function cameraPose(){
    const local=view.site>=0;
    const ratio=width/height,angle=(local?.105:.22)+view.yaw*(local?.6:1),elevation=local?.41:.57;
    const high=view.stage>=5||view.stage===4&&view.progress>=.68;
    // Fit the tip of the bell tower and the near end of the bridge at every angle.
    const leftTurn=Math.max(0,.22-angle);
    const span=local?Math.max(7.2,12.55/ratio):Math.max(high?14.35+leftTurn*3.7:13.6,22.8/ratio);
    const center=local?1.37:high?1.61+leftTurn*.52:.84;
    camera.left=-span*ratio/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top;
    camera.position.set(Math.sin(angle)*Math.cos(elevation)*32,center+Math.sin(elevation)*32,Math.cos(angle)*Math.cos(elevation)*32);
    camera.lookAt(0,center,0);camera.updateProjectionMatrix();
    for(const s of sprites)s.rotation.y=angle;
  }
  let day=1;
  function draw(t:number){
    const time=motion.matches?0:t*.001;
    water.uniforms.clock.value=time;
    mill.rotation.z=view.stage>=2?-time*.64:0;
    ferry.position.set(-2.71+.11*Math.sin(time),-.11+.043*Math.sin(time*2),4.81);
    ferry.rotation.x=.04*Math.sin(time*1.36);
    for(let i=0;i<chimney.length;i++){
      const puff=chimney[i],t=(time*.23+i/6)%1;
      puff.position.set(1.86+t*t*1.24,5.16+1.87*t,-3.36);
      puff.scale.setScalar(.17+.57*t);puff.rotation.y=t*3;
      puff.material.opacity=(.2+day*.26)*(1-t);
    }
    actors.draw(t,sprites[0].rotation.y,motion.matches);
    for(let j=0;j<seeds.length;j++){
      const [x,y,z]=seeds[j],i=j*3;
      dust[i]=x+.47*Math.sin(time*.54+j);dust[i+1]=y+.39*Math.cos(time*.8+j*2);dust[i+2]=z;
    }
    motes.attributes.position.needsUpdate=true;
    for(const fire of fires)fire.material.opacity=(.94-day*.47)+Math.sin(time*4+fire.position.x)*.08;
    renderer.setRenderTarget(target);renderer.render(world,camera);
    renderer.setRenderTarget(null);renderer.render(quad,screen);
    if(canvas.dataset.ready!=='true')canvas.dataset.ready='true';
  }
  function animate(t:number){
    if(disposed||motion.matches||!onscreen||document.hidden)return;
    frame=requestAnimationFrame(animate);
    if(t-last<40)return;
    last=t;draw(t);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(disposed||!onscreen||document.hidden)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const scale=Math.min(devicePixelRatio,1080/w);
    width=Math.round(w*scale);height=Math.round(h*scale);
    if(target.width!==width||target.height!==height){
      target.setSize(width,height);renderer.setSize(width,height,false);
      post.uniforms.px.value.set(1/width,1/height);
    }
    cameraPose();
    renderer.shadowMap.needsUpdate=true;
    draw(performance.now());
    if(!motion.matches)frame=requestAnimationFrame(animate);
  }
  const resize=new ResizeObserver(refresh);
  const visibility=new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;refresh()});
  resize.observe(canvas);visibility.observe(canvas);
  document.addEventListener('visibilitychange',refresh);motion.addEventListener('change',refresh);
  let settle=0;
  function set(v:ValleyView){
    const newAction=v.strike.seq!==view.strike.seq;
    view=v;
    if(newAction){
      clearTimeout(settle);
      if(motion.matches&&v.strike.item>=0)settle=window.setTimeout(refresh,800);
    }
    const wide=v.site<0;
    cargo.forEach((stack,i)=>stack.forEach((piece,j)=>piece.visible=wide&&j<(v.cargo?.[i]??0)));
    common.visible=stream.visible=valleyGround.visible=bankTools.visible=wide;
    floor.visible=!wide;
    lots.forEach((lot,i)=>lot.visible=i===v.site);
    [quay,workshopRebuild,bridge,huts,tower].forEach((parts,i)=>parts.forEach((g,j)=>{
      g.visible=wide&&(v.stage>i||v.stage===i&&v.progress>=[0,.30,.68][j]);
    }));
    wreck.visible=wide&&!footings.visible;
    mill.visible=canopy.visible;
    ruins.visible=wide&&!huts[0].visible;
    ferry.visible=wide&&v.stage>=1;
    actors.update(v.site,v.team,v.strike,performance.now(),motion.matches);
    const lightState=daylight(v.clock),{warmth,azimuth}=lightState;
    day=lightState.day;
    sky.color.set(0x869bef).lerp(new T.Color(0xffefca),day);
    sky.intensity=.91+day*1.03;
    sun.color.set(0xa4c6ff).lerp(new T.Color(0xffdfa4),day).lerp(new T.Color(0xff9853),warmth);
    sun.intensity=.96+day*1.59;
    sun.position.set(azimuth*15-3,10+day*8-warmth*4,8);
    mist.color.set(0x36416a).lerp(new T.Color(0xffdeb0),day).lerp(new T.Color(0xffbb7b),warmth*.52);
    water.uniforms.night.value=post.uniforms.dark.value=1-day;
    sparks.material.opacity=1-day*.49;
    canvas.dataset.stage=String(v.stage);
    canvas.dataset.site=String(v.site);
    refresh();
  }
  return {set,dispose(){
    disposed=true;clearTimeout(settle);cancelAnimationFrame(frame);resize.disconnect();visibility.disconnect();
    document.removeEventListener('visibilitychange',refresh);motion.removeEventListener('change',refresh);
    actors.dispose();
    const geometries=new Set<T.BufferGeometry>();
    world.traverse(o=>{
      if(o instanceof T.InstancedMesh)o.dispose();
      if(o instanceof T.Mesh)geometries.add(o.geometry);
    });
    for(const g of geometries)g.dispose();
    for(const fire of fires)fire.material.dispose();
    for(const puff of chimney)puff.material.dispose();
    for(const obj of [...textures,...cutouts,grass,halo,wood,stone,light,terrainMat,water,motes,sparks.material,
      sun.shadow,post,quad.geometry,target,renderer])obj.dispose();
  }};
}
