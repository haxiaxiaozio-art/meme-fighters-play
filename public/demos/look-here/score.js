// 以拨弦、低音与江水声作底。所有音色均在浏览器内合成。
const sound = (() => {
  let ctx, out, noiseBuf, bus, enabled=true, step=0, scene='cover', held=false;
  const melody=[0,4,7,9,7,null,4,null,2,4,7,12,9,null,7,null,4,2,0,-3,0,null,2,4,7,null,4,2,0,null,null,null];
  function note(f,h,v,kind='sine',delay=0,to=0) {
    if(!ctx||!enabled) return;
    const a=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=kind;o.frequency.value=f;
    if(to)o.frequency.exponentialRampToValueAtTime(to,a+h);
    g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.014);
    g.gain.exponentialRampToValueAtTime(.0001,a+h);
    o.connect(g);g.connect(out);o.start(a);o.stop(a+h+.04)
  }
  function noise(length, freq, vol, delay=0) {
    if(!ctx||!enabled)return;
    const a=ctx.currentTime+delay,n=ctx.createBufferSource(),eq=ctx.createBiquadFilter(),g=ctx.createGain();
    n.buffer=noiseBuf;n.loop=true;eq.type="lowpass";eq.frequency.value=freq;
    g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(vol,a+Math.min(.8,length*.16));g.gain.exponentialRampToValueAtTime(.0001,a+length);
    n.connect(eq);eq.connect(g);g.connect(out);n.start(a);n.stop(a+length+.01)
  }
  function beat() {
    if (!ctx||held||!enabled||document.hidden)return;
    const rally=['pier','group'].includes(scene), end=scene==='together';
    if(step%8===0) {
      const root=[130.81,110,87.31,98][step/8];
      note(root,4,.065);note(root*1.5,3,.035,'sine',.3);noise(4.5,550,.048)
    }
    const p=melody[step];
    if (p!==null) {
      const freq=(end?261.63:392)*Math.pow(2,p/12);
      note(freq,1.8,.05);note(freq*2.003,.56,.014,'triangle');note(freq,1.5,.012,'sine',.34)
    }
    if(rally){note(135,.22,step%2?.045:.12,'sine',0,66);if(step%4===3)noise(.17,6000,.03,.25)}
    step=(step+1)%32
  }
  function start(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC||!enabled)return;
    if(!ctx){
      ctx=new AC();out=ctx.createGain();out.gain.value=.62;
      bus=ctx.createDynamicsCompressor();out.connect(bus);bus.connect(ctx.destination);
      noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const b=noiseBuf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;
      beat();setInterval(beat,535)
    }
    if(ctx.state==='suspended'&&!document.hidden)ctx.resume().catch(()=>{})
  }
  document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():start()});
  return {
    start,get on(){return enabled},toggle(){enabled=!enabled;start();if(ctx)out.gain.setTargetAtTime(enabled?.62:0,ctx.currentTime,.03)},
    set scene(v){scene=v},set hold(v){held=v},
    tick(){note(1000,.08,.06,'sine',0,690)},
    click(){noise(.052,1500,.08);note(390,.08,.04,'triangle',0,220)},
    ok(){note(660,.36,.088);note(880,.45,.065,'sine',.094)},
    step(){noise(.35,690,.13);noise(.31,870,.14,.26)},
    shutter(){noise(.08,7900,.48);noise(.15,3500,.34,.094);note(248,.12,.26,'triangle',0,83);noise(.7,1150,.11,.33)},
    boom(){noise(2,490,.41);noise(1,5800,.075,.13);note(105,.65,.2,'sine',0,47)}
  }
})();
