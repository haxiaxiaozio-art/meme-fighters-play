import * as T from 'three';
import {siteOf,type Shift,type Strike} from './sceneState';

// A cutout rig keeps the feet planted. Head, legs and jointed working arm are
// drawn on a pixel grid. The tool follows the grip, not the camera.
const ink='#332031',steel='#9bbcc6',edge='#fff2c9',wood='#bd7335';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
function actor(source:HTMLCanvasElement,leader:boolean){
  const sheet=document.createElement('canvas');
  sheet.width=76;sheet.height=58;
  const c=sheet.getContext('2d')!;
  c.imageSmoothingEnabled=false;
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;
  map.minFilter=map.magFilter=T.NearestFilter;map.generateMipmaps=false;
  const mat=new T.MeshLambertMaterial({map,alphaTest:.45,side:T.DoubleSide,emissive:0x281810});
  const mesh=new T.Mesh(new T.PlaneGeometry(76/20,58/20),mat);
  // Contact shadows travel with the feet and leave no stale silhouette in the baked sun map.
  const shadow=new T.Mesh(new T.CircleGeometry(.5,16),new T.MeshBasicMaterial({color:0x261c27,opacity:.32,transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;
  function pixel(x:number,y:number,w:number,h:number,color:string){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function line(x:number,y:number,X:number,Y:number,w:number,color:string){
    const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));
    for(let k=0;k<=n;k++)pixel(x+(X-x)*k/n-w/2,y+(Y-y)*k/n-w/2,w,w,color);
  }
  let pose='';
  function draw(item:number,frame:number,walk:boolean){
    const key=item+'-'+frame+'-'+walk;
    if(pose===key)return;
    pose=key;
    c.clearRect(0,0,76,58);
    const u=frame/12,striking=item>=0&&!walk;
    const swing=striking?Math.sin(Math.PI*clamp((u-.08)/.87))**2:0;
    const lean=Math.round(4*swing);
    const bob=walk?Math.abs(Math.round(2*Math.sin(4*Math.PI*u))):striking?-Math.round(3*swing):Math.round(Math.sin(u*6.28)*.6);
    const dx=walk?Math.round(3*Math.sin(u*6.28)):0;
    const h=leader?39:37,w=leader?29:28;
    const shoe=leader?26:33;
    for(const side of [-1,1]){
      const foot=side*dx;
      c.drawImage(source,side<0?0:source.width/2,shoe,source.width/2,source.height-shoe,
        38+(side<0?-w/2:0)+foot,49-Math.max(0,foot),w/2,8);
    }
    const top=58-h-bob;
    c.drawImage(source,0,0,source.width,shoe,38-w/2+lean,top,w,h-7);
    if(striking){
      const cx=45+lean,cy=42-bob;
      const push=item===2||item===3;
      const handX=push?49+6*swing:cx+4+2*swing;
      const handY=push?42+(item===3?1:-1)*swing:cy-4+3*swing;
      const a=push?(item===3?.11:-.02):(-1.73+1.6*swing);
      const ux=Math.cos(a),uy=Math.sin(a);
      const X=handX+ux*(push?16:13),Y=handY+uy*(push?16:13);
      if(item===2){
        line(handX,handY,X,Y,6,ink);line(handX,handY,X,Y,4,steel);
        for(let i=2;i<17;i+=3)pixel(handX+i,handY+2,2,2,ink);
        pixel(handX-1,handY-5,6,10,wood);
      }else{
        line(handX-ux*4,handY-uy*4,X,Y,5,ink);
        line(handX-ux*4,handY-uy*4,X,Y,3,wood);
        const cross=(r:number,b:number,d:number,color:string)=>{
          line(X-uy*r+ux*b,Y+ux*r+uy*b,X+uy*r+ux*b,Y-ux*r+uy*b,d,color);
        };
        if(item===0){
          cross(4,0,7,ink);cross(3,0,5,steel);
          line(X-uy*5-ux*4,Y+ux*5-uy*4,X-uy*5+ux*4,Y+ux*5+uy*4,4,ink);
          line(X-uy*5-ux*3,Y+ux*5-uy*3,X-uy*5+ux*3,Y+ux*5+uy*3,2,edge);
        }else if(item===1){
          for(const sign of [-1,1]){
            line(X,Y,X-uy*sign*9-ux*3,Y+ux*sign*9-uy*3,4,ink);
            line(X,Y,X-uy*sign*9-ux*3,Y+ux*sign*9-uy*3,2,steel);
          }
          cross(2,0,5,steel);
        }else if(item===3){
          pixel(X-2,Y-3,7,8,ink);pixel(X-1,Y-2,5,6,steel);
          pixel(X-1,Y-3,4,3,'#ffa133');
        }else{cross(5,0,8,ink);cross(4,0,6,'#eaab50');cross(4,2,2,edge);}
      }
      line(cx,cy,handX,handY,6,ink);line(cx,cy,handX,handY,4,'#43858b');
      pixel(handX-2,handY-2,5,5,'#ffd68d');
    }
    map.needsUpdate=true;
  }
  return {mesh,shadow,draw,dispose(){mesh.geometry.dispose();mat.dispose();map.dispose();shadow.material.dispose();shadow.geometry.dispose()}};
}

const colors=[
  ['#ffd176','#d78f43','#a35b28'],['#b5dce5','#697692','#fff4bb'],
  ['#ffe596','#e9a959','#fff0bc'],['#ff702b','#ffd452','#ff5225'],['#ffe985','#d8f5d1','#ffc63a']
];
export function workActors(world:T.Scene,sources:HTMLCanvasElement[]){
  const people=sources.map((source,k)=>{
    const rig=actor(source,k===0);
    world.add(rig.mesh,rig.shadow);
    return {...rig,x:0,z:0,tx:0,tz:0,task:-1,fromX:0,fromZ:0,moveAt:-1,duration:0,visible:false,previous:0,previousHit:-1000};
  });
  const bits=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),180);
  bits.frustumCulled=false;world.add(bits);
  const matrix=new T.Object3D(),color=new T.Color();
  type Burst={x:number,z:number,y:number,at:number,item:number,scale:number};
  let effects:Burst[]=[],site=-2,serial=0,manual=-1,started=-5000;
  let lastTap=-5000,tempo=520;
  function chips(x:number,z:number,y:number,at:number,item:number,scale:number){
    effects.push({x,z,y,at,item,scale});if(effects.length>15)effects.shift();
  }
  function update(next:number,team:Shift[],strike:Strike,now:number,still:boolean){
    const changed=site!==next;
    const canWork=(id:number)=>site===siteOf(id)||site===3&&(id===2||id===3);
    site=next;
    if(changed)effects=[];
    const wide=site<0,counts=[0,0,0,0,0,0];
    if(strike.seq!==serial){
      const gap=strike.at-lastTap;
      const repeat=manual===strike.item&&gap>0&&gap<500&&!changed;
      serial=strike.seq;manual=strike.item;lastTap=strike.at;
      tempo=repeat?Math.max(140,Math.min(390,gap*1.28)):520;
      // Fast taps alternate wind-up and impact instead of holding the first frame.
      started=lastTap-(repeat?70+(serial%2===0?.48:.11)*tempo:0);
      if(!still&&manual>=0&&now-lastTap<600&&canWork(manual)){
        const x=[.9,1.1,.68,3.4,-2.8][manual];
        chips(x,.92,1,lastTap+(repeat?28:285),manual,1);
      }
    }
    function move(k:number,x:number,z:number,task:number,visible=true){
      const a=people[k];
      if(!visible){a.visible=false;a.mesh.visible=false;return;}
      if(changed||!a.visible||still){
        a.x=x;a.z=z;a.duration=0;
      }else if(x!==a.tx||z!==a.tz){
        a.fromX=a.x;a.fromZ=a.z;a.moveAt=now;
        a.duration=Math.min(k===0?195:1150,Math.hypot(x-a.x,z-a.z)*155);
      }
      a.tx=x;a.tz=z;a.task=task;a.visible=true;a.mesh.visible=true;
      a.mesh.scale.setScalar(wide?(k===0?1:.83):k===0?1.18:1.02);
    }
    const chosen=site===3?(manual===3?3:2):site===2&&manual>=2?manual:site;
    const hand=chosen<0?[-1.34,.66]:[[-.74,.91],[-.62,1.02],[-.98,.98],[1.78,1.12],[-4.52,1.11]][chosen];
    move(0,hand[0],hand[1],canWork(manual)&&now-lastTap<750?manual:-1);
    const roster=new Map(team.map(w=>[w.id,w]));
    let queue=0;
    for(let i=1;i<people.length;i++){
      const p=people[i],w=roster.get(i-1);
      if(!w){move(i,0,0,-1,false);continue;}
      const job=siteOf(w.item);
      const n=counts[w.item+1]++;
      let x=0,z=0;
      if(wide){
        if(job<0){x=-3.66+(n%6)*1.21;z=1.72-Math.floor(n/6)*1.29;}
        else {
          x=[-6.68,7.66,-4.25,5.97,-.35][w.item]+(n%3)*(job===1?-.98:1.07);
          z=.39+Math.floor(n/3)*.58;
        }
      }else if(job===site){
        if(job===2){
          x=[1.69,4.94,-1.96][w.item-2];
          z=1.59;
          if(!w.working&&(n>0||team.some(other=>other.working&&other.item===w.item))){
            x=-4.45+(queue%6)*1.66;
            z=3.65+Math.floor(queue/6);
            queue++;
          }
        }else{
          x=[-3.93,3.99,-2.3,2.53,-4.24,4.37,-1.24,1.17,.04][n];
          z=n<2?1.48:n<4?2.56:3.82;
        }
      }else if(job<0){
        // The crew leaves the close-up when its last paid batch ends.
        if(!p.visible||changed||still){move(i,0,0,-1,false);continue;}
        x=p.tx<0?-10:10;z=2.26;
      }else {move(i,0,0,-1,false);continue;}
      if(!changed&&!still&&w.count>p.previous&&p.task>=0&&p.visible)chips(p.x+.34,p.z,.84,now,p.task,.7);
      p.previous=w.count;
      move(i,x,z,w.working?w.item:-1);
    }
  }
  function draw(t:number,angle:number,still:boolean){
    for(const [i,p] of people.entries()){
      p.shadow.visible=false;
      if(!p.visible)continue;
      if(still&&site>=0&&Math.abs(p.tx)>=10){p.mesh.visible=false;continue;}
      const u=p.duration&&!still?clamp((t-p.moveAt)/p.duration):1;
      const walking=u<1;
      p.x=walking?p.fromX+(p.tx-p.fromX)*u:p.tx;
      p.z=walking?p.fromZ+(p.tz-p.fromZ)*u:p.tz;
      if(!walking&&site>=0&&Math.abs(p.tx)>=10){p.visible=p.mesh.visible=false;continue;}
      const elapsed=t-started;
      const task=walking||(!i&&elapsed>tempo+180)?-1:p.task;
      const cycle=walking?320:task<0?2640:1130;
      const phase=still?.5:!i&&task>=0?clamp((elapsed-70)/tempo):((t+i*318)%cycle)/cycle;
      p.draw(task,Math.round(phase*12),walking);
      const scale=p.mesh.scale.y;
      p.mesh.rotation.y=angle;
      p.mesh.scale.x=(walking?p.tx<p.fromX:i>0&&(site===2&&task===4||p.x>0))?-scale:scale;
      p.mesh.position.set(p.x,1.45*scale,p.z);
      p.shadow.visible=true;
      p.shadow.scale.set(1.04*scale,.49*scale,1);
      p.shadow.position.set(p.x,.039,p.z);
      if(!still&&i&&task>=0&&phase>=.49&&phase<.65&&t-p.previousHit>640){
        p.previousHit=t;
        chips(p.x+Math.sign(p.mesh.scale.x)*.98*scale,p.z,.83,t,task,.56);
      }
    }
    effects=effects.filter(f=>t-f.at<600&&!still);
    let count=0;
    for(const b of effects){
      const age=(t-b.at)/1000;
      if(age<0)continue;
      for(let j=0;j<12;j++){
        const seed=j*2.4+b.item,h=b.item===3?5:3.5;
        matrix.position.set(b.x+Math.sin(seed)*age*3.4*b.scale,b.y+age*(h+j%4*.65)-age*age*10,b.z+age*Math.cos(seed)*1.9);
        if(matrix.position.y<0)continue;
        const size=.116*b.scale*(1-age/.64);
        matrix.scale.set(size*(b.item===0?2:1),size,size*.8);
        matrix.rotation.set(age*9,j,seed+age*13);matrix.updateMatrix();
        bits.setMatrixAt(count,matrix.matrix);bits.setColorAt(count,color.set(colors[b.item][j%3]));count++;
      }
    }
    bits.count=count;bits.instanceMatrix.needsUpdate=true;
    if(bits.instanceColor)bits.instanceColor.needsUpdate=true;
  }
  return {update,draw,dispose(){
    for(const p of people){world.remove(p.mesh,p.shadow);p.dispose();}
    world.remove(bits);bits.geometry.dispose();bits.material.dispose();bits.dispose();
  }};
}
