(() => {
  'use strict';

  // 每条声部只合成一次。有节奏的涨落和稀疏的瞬态都写进音频缓冲，
  // 由音频时钟播放，屏幕熄灭或浏览器降低 JS 定时器频率时也无需逐滴调度。
  const rate=22050, tau=2*Math.PI, {random,sin,cos,exp}=Math;
  const noise=()=>random()*2-1;
  function band(out,low,high,envelope) {
    const a=1-exp(-tau*low/rate), b=1-exp(-tau*high/rate);
    let bass=0,top=0,soft=0,level=envelope(0),slope=0;
    for(let i=0;i<out.length;i++) {
      if(i%64===0) slope=(envelope((i+64)/rate)-level)/64;
      const n=noise();
      bass+=(n-bass)*a;
      top+=(n-top)*b;
      soft+=(top-bass-soft)*b;
      out[i]+=soft*level;
      level+=slope;
    }
  }
  // 带起音的衰减共振。混入不同的噪声与滑音，分别模拟水滴、木柴和玻璃。
  function ring(out,start,freq,volume,life,grit=0,bend=0) {
    const first=Math.round(start*rate), end=Math.min(out.length,first+Math.ceil(6*life*rate));
    const decay=exp(-1/(life*rate)), speed=tau*freq/rate;
    const attack=Math.min(.012,life*.18)*rate;
    let phase=0,amp=1;
    for(let i=first;i<end;i++) {
      phase+=speed*(1+bend*amp);
      out[i]+=volume*amp*Math.min(1,(i-first)/attack)*((1-grit)*sin(phase)+grit*noise());
      amp*=decay;
    }
  }
  const voices=[
    // 屋檐细雨：连续雨幕上叠加高低不一的滴答。
    [13.6,.069,out=>{
      band(out,325,4300,t=>.24+.04*sin(t*.84)+.02*sin(t*1.65));
      band(out,130,760,t=>.5+.07*cos(t*1.3));
      for(let t=.05;t<13.6;t+=.004+random()*.052) {
        const size=random()**2;
        ring(out,t,470+random()*1520,.055+size*.31,.006+random()*.014,.66,-.18);
        ring(out,t+.006,310+random()*410,size*.12,.014,.34,-.31);
      }
    }],
    // 远雷：先低沉地滚过，山谷里再有两次稀薄的回声。
    [49,.065,out=>{
      const peaks=[.17,17,34.1];
      function roll(t) {
        if(t<0) return 0;
        return Math.min(1,t*1.7)*exp(-t*.52)*(.77+.15*sin(6*t)+.08*sin(17*t));
      }
      band(out,42,163,t=>peaks.reduce((v,p)=>v+roll(t-p)+.6*roll(t-p-1.2)+.44*roll(t-p-2.8),0));
      band(out,58,292,t=>peaks.reduce((v,p)=>v+.2*roll((t-p)*2),0));
    }],
    // 炉火：低沉的进气，间歇的微小噼啪。
    [16.9,.064,out=>{
      band(out,57,490,t=>.8+.16*sin(t*2)+.1*sin(t*11));
      band(out,300,1700,t=>.1+.03*sin(t*3.3));
      for(let t=.02;t<16.9;t+=.03+random()**2*.38) {
        const size=.055+random()**3*.47;
        ring(out,t,180+random()*540,size,.002+size*.011,.72,1.2);
        ring(out,t+random()*.068,400+random()*980,size*.48,.004,.7);
      }
    }],
    // 风铃：不等间隔的五声音阶，玻璃泛音的尾声比基音短。
    [34.7,.023,out=>{
      const notes=[783.99,880,1046.5,1174.66,1318.51];
      for(const t of [.32,.51,.94,8.54,12.8,13.1,20,21.28,28.66]) {
        const freq=notes[Math.floor(random()*notes.length)], strength=.36+.64*random();
        ring(out,t,freq,strength,.82);
        ring(out,t,freq*1.006,strength*.5,.44);
        ring(out,t,freq*2.74,strength*.48,.21);
        ring(out,t,freq*4.18,strength*.18,.15);
      }
    }],
    // 轻浪：先是低频水涌，岸边的泡沫稍晚才退。
    [21.8,.071,out=>{
      const wave=t=>(.5+.5*sin(t*1.14+.64*sin(t*.66)))**2;
      band(out,53,573,t=>.4+wave(t));
      band(out,470,2490,t=>.09+.27*wave(t-.79));
      for(let t=.09;t<21.8;t+=random()*.38+.08)
        ring(out,t,350+random()*510,.16*wave(t),.035,.18,-.45);
    }],
    // 树梢：缓慢的风压，树叶在风里短促地沙沙作响。
    [19.7,.065,out=>{
      const gust=t=>.6+.24*sin(t*.65)+.15*cos(t*1.91);
      band(out,80,358, gust);
      band(out,560,990,t=>.43*gust(t-.25));
      band(out,1270,4400,t=>.054*gust(t+.37)*(.9+.24*sin(13*t)+.18*sin(7*t)));
    }]
  ];

  function makeLoop(audio,[duration,target,fill]) {
    const length=Math.floor(duration*rate), overlap=Math.floor(rate*.25);
    const buffer=audio.createBuffer(1,length,rate);
    const samples=new Float32Array(length+overlap);
    fill(samples);
    let power=0,peak=0;
    for(let i=0;i<length;i++) {
      if(i<overlap) {
        const phase=i/overlap*Math.PI*.5;
        samples[i]=samples[i]*sin(phase)+samples[length+i]*cos(phase);
      }
      power+=samples[i]**2;
      peak=Math.max(peak,Math.abs(samples[i]));
    }
    const scale=Math.min(.35/peak,target/Math.sqrt(power/length));
    const result=buffer.getChannelData(0);
    for(let i=0;i<length;i++) result[i]=samples[i]*scale;
    return buffer;
  }
  function createMixer(audio) {
    const speaker=audio.createGain(), timer=audio.createGain(), limiter=audio.createDynamicsCompressor();
    speaker.gain.value=0;
    limiter.threshold.value=-14;
    limiter.ratio.value=5;
    limiter.knee.value=9;
    limiter.connect(timer).connect(speaker).connect(audio.destination);
    // 只在主动播放时生成听得到的声部，逐轨让出主线程，避免手机首播时拖住滑杆。
    const tracks=[];
    let levels,work;
    function build() {
      const i=levels.findIndex((value,index)=>value>0 && !tracks[index]);
      if(i===-1 || audio.state==='closed') return;
      const buffer=makeLoop(audio,voices[i]);
      const track=audio.createGain();
      track.gain.value=0;
      track.connect(limiter);
      // 两侧声场有不同的时间偏移和轻微速度差，避免六轨同时出现重复段。
      for(const side of [-1,1]) {
        const source=audio.createBufferSource();
        source.buffer=buffer;
        source.loop=true;
        source.playbackRate.value=side<0?1:i===3?1.002:.956;
        if(audio.createStereoPanner) {
          const pan=audio.createStereoPanner();
          pan.pan.value=side*.65;
          source.connect(pan).connect(track);
        } else source.connect(track);
        source.start(0,side<0?0:buffer.duration*.41);
      }
      tracks[i]=track;
      track.gain.setTargetAtTime(.64*levels[i]/100,audio.currentTime,.15);
      work=setTimeout(build,0);
    }
    function queue(active) {
      clearTimeout(work);
      if(active) work=setTimeout(build,0);
    }
    return {
      audio,
      mix(values) {
        levels=values;
        tracks.forEach((track,i)=>track.gain.setTargetAtTime(.64*levels[i]/100,audio.currentTime,.055));
        queue(playing);
      },
      listen(on) {
        speaker.gain.setTargetAtTime(on?1:0,audio.currentTime,on ? .22 : .025);
        queue(on);
      },
      fade(remaining) {
        // 独立于六轨和静音开关，直接在音频时间轴上安排最后 30 秒的淡出。
        const gain=timer.gain, now=audio.currentTime, value=gain.value;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(value,now);
        const ramp=Math.min(.2,remaining*.4);
        gain.linearRampToValueAtTime(Math.min(1,(remaining-ramp)/30),now+ramp);
        if(!Number.isFinite(remaining)) return;
        if(remaining>30+ramp) gain.setValueAtTime(1,now+remaining-30);
        gain.linearRampToValueAtTime(0,now+remaining);
      }
    };
  }

  const $=selector=>document.querySelector(selector);
  const listen=$('#listen'), count=$('#countdown');
  const inputs=[...document.querySelectorAll('.tracks input')];
  const presets=[...document.querySelectorAll('.presets button')];
  const timers=[...document.querySelectorAll('.timer button')];
  const recipes=[[64,12,0,0,18,12],[31,0,57,0,0,21],[18,0,0,26,62,39]];
  let mixer=null,playing=false,levels,deadline=0,tickId,suspendId;
  function applyMix(values) {
    levels=[...values];
    inputs.forEach((input,i)=>{
      const label=levels[i]+'%';
      input.value=levels[i];
      input.style.setProperty('--level',label);
      input.setAttribute('aria-valuetext',label);
      input.previousElementSibling.textContent=label;
    });
    presets.forEach((button,i)=>button.setAttribute('aria-pressed',recipes[i].every((n,j)=>n===levels[j])));
    mixer?.mix(levels);
  }
  function load() {
    const saved=XJJournal.readMix();
    if(saved) applyMix(saved.levels);
    else showToast('还没有保存过配方');
  }
  function refreshSaved() {
    $('#load').disabled=!XJJournal.readMix();
  }
  inputs.forEach(input=>input.oninput=()=>applyMix(inputs.map(el=>Number(el.value))));
  presets.forEach((button,i)=>button.onclick=()=>applyMix(recipes[i]));
  applyMix(recipes[0]);
  $('#save').onclick=()=>{
    if(!XJJournal.saveMix({levels})) return showToast('这次没能保存，请检查浏览器的本地存储');
    refreshSaved();
    showToast('已把这份配方存入本机手帐');
  };
  $('#load').onclick=load;
  refreshSaved();
  window.addEventListener('storage',refreshSaved);
  window.addEventListener('pageshow',refreshSaved);
  if(location.hash==='#saved') load();

  function setPlaying(on) {
    playing=on;
    listen.setAttribute('aria-pressed',on);
    listen.querySelector('span').textContent=on?'一键静音':'开始听雨';
    mixer?.listen(on);
  }
  function mute() {
    setPlaying(false);
    clearTimeout(suspendId);
    suspendId=setTimeout(()=>{
      if(mixer && !playing) mixer.audio.suspend().catch(()=>{});
    },240);
  }
  function remaining() { return deadline?Math.max(0,(deadline-Date.now())/1000):Infinity; }
  listen.onclick=async()=>{
    if(playing) { mute(); return; }
    if(!levels.some(Boolean)) return showToast('先把喜欢的声音调大一点吧');
    clearTimeout(suspendId);
    const Audio=window.AudioContext || window.webkitAudioContext;
    if(!Audio) return showToast('当前浏览器不支持声音，仍然可以画画');
    listen.disabled=true;
    let audio;
    try {
      audio=mixer?.audio || new Audio();
      if(!mixer) {
        mixer=createMixer(audio);
        mixer.mix(levels);
        audio.onstatechange=()=>{
          if(playing && audio===mixer?.audio && audio.state!=='running') mute();
        };
      }
      await audio.resume();
      if(audio!==mixer?.audio) return;
      if(audio.state!=='running') throw Error('Suspended');
      if(remaining()===0) { tick(); return; }
      mixer.fade(remaining());
      setPlaying(true);
    } catch {
      audio?.close().catch(()=>{});
      mixer=null;
      setPlaying(false);
      showToast('暂时没能出声，可以再试一次');
    } finally { listen.disabled=false; }
  };
  const pad=x=>String(x).padStart(2,'0');
  function tick() {
    clearTimeout(tickId);
    if(!deadline) {
      count.textContent='定时渐弱';
      return;
    }
    const seconds=Math.ceil(remaining());
    if(!seconds) {
      mute();
      chooseTimer(0);
      showToast('定时结束，声音已轻轻停下');
      return;
    }
    count.textContent=pad(Math.floor(seconds/60))+':'+pad(seconds%60);
    tickId=setTimeout(tick,Math.min(1000,deadline-Date.now()));
  }
  function chooseTimer(minutes) {
    deadline=minutes?Date.now()+minutes*60000:0;
    timers.forEach(button=>button.setAttribute('aria-pressed',Number(button.dataset.minutes)===minutes));
    if(playing) mixer.fade(remaining());
    tick();
  }
  timers.forEach(button=>button.onclick=()=>{
    const minutes=Number(button.dataset.minutes);
    chooseTimer(minutes);
    if(minutes) showToast(playing?'最后 30 秒会慢慢淡出':'已开始计时，点「开始听雨」播放');
  });
  chooseTimer(0);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden && deadline) {
      tick();
      if(playing) mixer.fade(remaining());
    }
  });
  window.addEventListener('pagehide',()=>{
    clearTimeout(suspendId);
    setPlaying(false);
    chooseTimer(0);
    mixer?.audio.close().catch(()=>{});
    mixer=null;
  });
})();
