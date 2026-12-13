(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {W,H,inside,prepare,settle,paint}=IslandScene;
  const canvas=$('island'), ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/W,canvas.height/H);
  const weather=[...$('weather').children];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const press=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
  const color=value=>typeof value==='string' && /^#[\da-f]{6}$/i.test(value);
  const prefix='xje.island.v1.', draftKey=prefix+'draft';
  const snapshotKey=prefix+'day.';
  const today=()=>{
    const date=new Date();
    return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  };
  const sizes=[126,80,84,143,138,134,126,105,102,76,85,97,90,78,125,142,78,124,83,93];
  const maxItems=80, maxStrokes=200, maxLength=3000;
  const inspirations=[
    '给自己建一个不用解释的地方。',
    '如果风也会累，它会停在哪棵树下？',
    '给想念的人留一盏小小的灯。',
    '画一条不赶时间的小路，看看它通向哪里。',
    '留一块空地，等明天的自己。'
  ];
  function firstVisit() {
    const points=[];
    for(let i=0;i<=88;i++) {
      const a=i/88*Math.PI*2;
      points.push(Math.round(450+Math.cos(a)*81),Math.round(399+Math.sin(a)*53));
    }
    const items=[[0,181,198,150],[4,276,225,148],[1,194,258,72],[2,450,388,80],[13,79,510,74],[9,352,281,69]]
      .map(([id,x,y,size])=>({id,x,y,size,angle:0}));
    return {weather:0,sky:null,strokes:[{points,road:false}],items};
  }

  // 只接受本页产生的有限坐标和颜色。快照分日存放，平时画沙只写一份草稿。
  function valid(s) {
    const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
    return s && Number.isInteger(s.weather) && !!weather[s.weather] && (s.sky===null||color(s.sky)) &&
      Array.isArray(s.items) && s.items.length<=maxItems && s.items.every(i=>
        i && Number.isInteger(i.id) && !!sizes[i.id] && between(i.x,0,W) && between(i.y,0,H) &&
        between(i.size,46,208) && between(i.angle,0,360)) &&
      Array.isArray(s.strokes) && s.strokes.length<=maxStrokes && s.strokes.every(t=>
        t && typeof t.road==='boolean' && Array.isArray(t.points) && t.points.length>=2 &&
        t.points.length<=maxLength && !(t.points.length%2) && t.points.every(n=>between(n,-W,W*2)));
  }
  function load(key) {
    try {
      const value=JSON.parse(localStorage.getItem(key));
      if(valid(value)) return value;
    } catch { /* 受限存储仍可创作和导出。 */ }
    return null;
  }
  function save(key,scene) {
    try {
      localStorage.setItem(key,JSON.stringify(scene));
      return true;
    } catch {
      $('status').textContent='浏览器存储受限或已满，改动只在本页保留。可以存一张明信片。';
      return false;
    }
  }
  let mood=null;
  function readMood() {
    mood=null;
    try {
      const days=JSON.parse(localStorage.getItem('xje.palette.days.v1'));
      const value=days?.[today().split('-').map(Number).join('-')];
      if(color(value)) mood=value;
    } catch { /* 没有记录时提供操作指引。 */ }
    const sample=draft.sky||mood;
    if(sample) $('borrow').style.setProperty('--sample',sample);
    else $('borrow').style.removeProperty('--sample');
    press('borrow',!!draft.sky);
    $('borrow').querySelector('span').textContent=draft.sky?'还原天空':'借用今日心情色做天空';
  }
  const draft=load(draftKey)||firstVisit();
  let unsaved=false;
  let dates=[], viewing=null, scene=draft;
  let selected=null, gesture=null, placing=false, road=false, erased=null;
  let frame=0, last=0, dirty=true;
  function requestDraw() {
    dirty=true;
    if(!frame) frame=requestAnimationFrame(render);
  }
  function render(t) {
    frame=0;
    if(document.hidden) return;
    if(dirty||t-last>(scene.weather===2?33:70)) {
      last=t; dirty=false;
      paint(ctx,scene,motion.matches?0:t,gesture?.stroke,selected);
    }
    if(!motion.matches) frame=requestAnimationFrame(render);
  }
  function update(rebuild=false) {
    if(rebuild) prepare(scene);
    weather.forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',String(i===scene.weather));
      btn.disabled=viewing!==null;
    });
    $('undo').disabled=!draft.strokes.length&&!erased;
    $('smooth').disabled=!draft.strokes.length;
    $('rotate').disabled=$('remove').disabled=!selected;
    $('smaller').disabled=!selected||selected.size<=46;
    $('larger').disabled=!selected||selected.size>=208;
    $('instruction').textContent=placing ?
      (selected?'已选中'+IslandArt.names[selected.id]+' · 拖动调整位置，或用上方按钮编辑':'左右翻看物件，轻点添加或向上拖到岛上') :
      (road?'用手指在沙上划出一条小路':'用手指在沙上慢慢划，留下一圈一圈的纹路');
    requestDraw();
  }
  function commit(rebuild=false) {
    unsaved=!save(draftKey,draft);
    if(!unsaved) $('status').textContent='已自动保存到此浏览器。想留下今天的样子，可以保存快照。';
    update(rebuild);
  }
  // 从其他标签页或浏览器的返回缓存恢复时，避免旧画面覆盖较新的小岛。
  function refreshLocal() {
    if(!gesture&&!unsaved) {
      const fresh=load(draftKey);
      if(fresh&&JSON.stringify(fresh)!==JSON.stringify(draft)) {
        Object.assign(draft,fresh);
        selected=null; erased=null;
        if(viewing===null) update(true);
      }
    }
    readMood();
  }
  const header=document.querySelector('.xj-bar');
  header.append(...$('head').children);
  $('head').remove();
  header.querySelector('.back-link').setAttribute('aria-label','返回心尖儿空间');
  $('guideBtn').onclick=()=>$('guide').showModal();
  let idea=-1;
  $('idea').onclick=()=>{
    idea=idea===inspirations.length-1?-1:idea+1;
    $('prompt').hidden=idea<0;
    $('prompt').textContent=inspirations[idea]||'';
    $('idea').setAttribute('aria-expanded',String(idea>=0));
    $('idea').querySelector('span').textContent=idea<0?'找点灵感':idea===4?'收起灵感':'换一句';
  };
  $('borrow').onclick=()=>{
    readMood();
    if(!draft.sky&&!mood) return showToast('先去「情绪调色盘」调好今天的颜色，再回来借用。');
    draft.sky=draft.sky?null:mood;
    readMood(); commit(true);
  };
  weather.forEach((button,i)=>button.onclick=()=>{
    if(viewing!==null||draft.weather===i) return;
    draft.weather=i;
    commit(true);
  });

  // 只在沙面手势后创建音频上下文；噪声经带通滤波，停止移动后自行淡出。
  let audio,gain,idle,muted=false;
  function rustle() {
    if(muted) return;
    try {
      if(!audio) {
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio) return;
        audio=new Audio();
        const source=audio.createBufferSource(), filter=audio.createBiquadFilter();
        source.buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
        const samples=source.buffer.getChannelData(0);
        for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
        filter.type='bandpass'; filter.frequency.value=1250; filter.Q.value=.75;
        const output=audio.createGain();
        gain=output.gain; gain.value=0;
        source.loop=true;
        source.connect(filter); filter.connect(output); output.connect(audio.destination); source.start();
      }
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      const t=audio.currentTime;
      gain.cancelScheduledValues(t);
      gain.setTargetAtTime(.084,t,.028);
      gain.setTargetAtTime(0,t+.042,.062);
      clearTimeout(idle);
      idle=setTimeout(()=>audio.suspend().catch(()=>{}),660);
    } catch { /* 静音设备不影响画沙。 */ }
  }
  $('mute').onclick=()=>{
    muted=!muted; press('mute',muted);
    $('mute').title=muted?'开启沙沙声':'静音';
    if(muted) audio?.suspend().catch(()=>{});
  };

  // 每次只捕获一根手指。盒子将横滑交给浏览器，向上拖才转为放置。
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return {x:Math.round((e.clientX-r.left)*W/r.width),y:Math.round((e.clientY-r.top)*H/r.height)};
  }
  function fit(item,x,y) {
    const margin=Math.ceil(item.size*.49);
    item.x=clamp(x,margin,W-margin); item.y=clamp(y,margin,H-margin);
  }
  function add(id,x,y) {
    if(draft.items.length>=maxItems) return showToast('岛上有点挤，先移走一件小物吧。');
    selected={id,size:sizes[id],angle:0};
    fit(selected,x,y); draft.items.push(selected); commit();
  }
  function addNearCenter(id) {
    let x=W/2,y=H*.59;
    for(let n=1;n<35;n++) {
      if(!draft.items.some(i=>Math.hypot(i.x-x,i.y-y)<(i.size+sizes[id])*.4)) break;
      x=Math.round(W/2+Math.sin(n*2.4)*42*Math.sqrt(n));
      y=Math.round(H*.57+Math.cos(n*2.4)*32*Math.sqrt(n));
    }
    add(id,x,y);
  }
  function capture(e,data) {
    gesture={pointer:e.pointerId,sx:e.clientX,sy:e.clientY,...data};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function start(e) {
    if(gesture||e.button!==0||!e.isPrimary) return;
    if(viewing!==null) return capture(e,{kind:'swipe'});
    const {x,y}=point(e);
    if(placing) {
      selected=[...draft.items].reverse().find(i=>Math.hypot(i.x-x,i.y-y)<=Math.max(32,i.size*.51))||null;
      if(selected) capture(e,{kind:'object',x:selected.x,y:selected.y,dx:selected.x-x,dy:selected.y-y});
      update();
    } else if(inside(x,y)) {
      if(draft.strokes.length>=maxStrokes) return showToast('沙纹已经很密了，可以存张快照，再抚平重画。');
      capture(e,{kind:'draw',stroke:{road,points:[x,y]}});
      rustle(); requestDraw();
    }
  }
  function move(e) {
    const g=gesture;
    if(!g||e.pointerId!==g.pointer) return;
    const {x,y}=point(e);
    if(g.kind==='draw') {
      const p=g.stroke.points;
      if(p.length>=maxLength||Math.hypot(x-p[p.length-2],y-p[p.length-1])<3) return;
      p.push(clamp(x,-W,2*W),clamp(y,-W,2*W));
      if(inside(x,y)) rustle();
    } else if(g.kind==='object') {
      fit(selected,x+g.dx,y+g.dy);
    } else if(g.kind==='box') {
      const dx=e.clientX-g.sx, dy=e.clientY-g.sy;
      if(!g.axis&&Math.hypot(dx,dy)>7) g.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
      if(g.axis==='x'&&e.pointerType==='mouse') $('tray').scrollLeft=g.left-dx;
      if(g.axis!=='y') return;
      const ghost=$('ghost');
      ghost.hidden=false;
      ghost.style.left=e.clientX+'px'; ghost.style.top=e.clientY+'px';
    }
    requestDraw();
  }
  function finish(e) {
    const g=gesture;
    if(!g||g.pointer!==e.pointerId) return;
    move(e);
    gesture=null;
    $('ghost').hidden=true;
    if(g.kind==='swipe') {
      const delta=e.clientX-g.sx;
      if(Math.abs(delta)>35&&Math.abs(delta)>Math.abs(e.clientY-g.sy)) browse(viewing+(delta<0?1:-1));
    } else if(g.kind==='draw') {
      draft.strokes.push(g.stroke);
      settle(g.stroke,draft.weather===3);
      commit();
    } else if(g.kind==='object') {
      if(g.x!==selected.x||g.y!==selected.y) commit();
    } else if(g.kind==='box') {
      if(!g.axis) return addNearCenter(g.id);
      const {x,y}=point(e);
      if(g.axis==='y' && x>=0&&x<=W&&y>=0&&y<=H) add(g.id,x,y);
    }
  }
  function cancel(e) {
    if(!gesture || (e?.pointerId!=null && e.pointerId!==gesture.pointer)) return;
    if(gesture.kind==='object') fit(selected,gesture.x,gesture.y);
    gesture=null; $('ghost').hidden=true; requestDraw();
  }
  function bind(el,down) {
    el.addEventListener('pointerdown',down);
    el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',finish);
    el.addEventListener('pointercancel',cancel);
    el.addEventListener('lostpointercapture',cancel);
    el.oncontextmenu=e=>e.preventDefault();
  }
  bind(canvas,start);
  function icon(tile,id) {
    const c=tile.getContext('2d');
    c.clearRect(0,0,tile.width,tile.height);
    c.save();
    c.translate(tile.width/2,tile.height/2); c.scale(tile.width/111,tile.height/111);
    IslandArt.draw(c,id,false);
    c.restore();
  }
  function fillTray() {
    IslandArt.names.forEach((name,id)=>{
      const button=document.createElement('button'), tile=document.createElement('canvas');
      tile.width=tile.height=130;
      icon(tile,id);
      button.append(tile,name);
      $('tray').append(button);
      bind(button,e=>{
        if(gesture||!e.isPrimary||e.button!==0) return;
        icon($('ghost'),id);
        capture(e,{kind:'box',left:$('tray').scrollLeft,id});
      });
      button.onclick=e=>{if(e.detail===0&&!gesture) addNearCenter(id);};
    });
  }
  function shift(dir) {
    const tray=$('tray');
    tray.scrollBy({left:dir*tray.clientWidth*.82,behavior:motion.matches?'instant':'smooth'});
  }
  $('left').onclick=()=>shift(-1);
  $('right').onclick=()=>shift(1);
  function mode(on) {
    cancel(); placing=on; selected=null;
    $('box').hidden=$('tune').hidden=!on;
    $('sandTools').hidden=on;
    document.body.classList.toggle('placing',on);
    press('draw',!on); press('place',on);
    if(on&&!$('tray').childElementCount) fillTray();
    update();
  }
  $('draw').onclick=()=>mode(false);
  $('place').onclick=()=>mode(true);
  function brush(on) {
    road=on; press('rake',!on); press('road',on); update();
  }
  $('rake').onclick=()=>brush(false);
  $('road').onclick=()=>brush(true);
  $('undo').onclick=()=>{
    if(draft.strokes.length) draft.strokes.pop();
    else if(erased) { draft.strokes=erased; erased=null; }
    commit(true);
  };
  $('smooth').onclick=()=>{
    erased=draft.strokes;
    draft.strokes=[];
    commit(true);
    showToast('沙面抚平了，点撤回可以恢复。');
  };
  function resize(delta) {
    if(!selected) return;
    selected.size=clamp(selected.size+delta,46,208);
    fit(selected,selected.x,selected.y);
    commit();
  }
  $('smaller').onclick=()=>resize(-14);
  $('larger').onclick=()=>resize(14);
  $('rotate').onclick=()=>{ if(selected) {selected.angle=(selected.angle+15)%360; commit();} };
  $('remove').onclick=()=>{
    cancel();
    if(!selected) return;
    draft.items.splice(draft.items.indexOf(selected),1);
    selected=null; commit();
  };
  canvas.onkeydown=e=>{
    const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!v) return;
    if(viewing!==null) { e.preventDefault(); browse(viewing+v[0]); }
    else if(selected) { e.preventDefault(); fit(selected,selected.x+v[0]*6,selected.y+v[1]*6); commit(); }
  };

  function storeDay(date) {
    if(save(snapshotKey+date,draft)) showToast('已收进时间轴 · '+date);
    else showToast('快照未能保存，可以先存一张明信片。');
  }
  $('snap').onclick=()=>{
    const date=today();
    const previous=load(snapshotKey+date);
    if(!previous) return storeDay(date);
    if(JSON.stringify(previous)===JSON.stringify(draft)) return showToast('今天的样子已经在时间轴里了。');
    const dialog=$('replace');
    dialog.returnValue='';
    dialog.onclose=()=>{ if(dialog.returnValue==='ok') storeDay(date); };
    dialog.showModal();
  };
  function browse(index) {
    if(index<0||index>=dates.length) return;
    const saved=load(snapshotKey+dates[index]);
    if(!saved) {
      if(viewing===null) timeline(false);
      return showToast('这张快照暂时读不到，其他日期仍可回看。');
    }
    cancel(); selected=null;
    viewing=index; scene=saved;
    $('dateTitle').textContent=dates[index];
    $('prev').disabled=!index;
    $('next').disabled=index===dates.length-1;
    const strip=$('dates');
    [...strip.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
    const current=strip.children[index];
    strip.scrollLeft=current.offsetLeft-strip.offsetLeft-(strip.clientWidth-current.offsetWidth)/2;
    update(true);
  }
  function timeline(open) {
    cancel();
    if(open) {
      dates=[];
      try {
        for(let i=0;i<localStorage.length;i++) {
          const key=localStorage.key(i);
          if(key?.startsWith(snapshotKey) && /^\d{4}-\d{2}-\d{2}$/.test(key.slice(snapshotKey.length)))
            dates.push(key.slice(snapshotKey.length));
        }
      } catch { return showToast('浏览器暂时无法读取本地快照。'); }
      if(!dates.length) return showToast('还没有快照，点「保存快照」留下今天的小岛。');
      // 只过滤时间轴，不改写存储。即便个别日期损坏，也能连续翻看其余画面。
      dates=dates.filter(date=>load(snapshotKey+date)).sort();
      if(!dates.length) return showToast('暂时读不到已保存的快照，小岛仍可以继续编辑。');
      $('dates').replaceChildren(...dates.map((date,i)=>{
        const b=document.createElement('button');
        b.textContent=date; b.onclick=()=>browse(i);
        return b;
      }));
    }
    $('archive').hidden=!open;
    $('snap').hidden=$('edit').hidden=open;
    $('timeline').textContent=open?'回到小岛':'时间轴';
    if(open) browse(dates.length-1);
    else {
      viewing=null; scene=draft; readMood(); update(true);
    }
  }
  $('timeline').onclick=()=>timeline($('archive').hidden);
  $('prev').onclick=()=>browse(viewing-1);
  $('next').onclick=()=>browse(viewing+1);
  $('post').onclick=()=>{
    const date=viewing===null?today():dates[viewing];
    const stamp=weather[scene.weather].textContent;
    const t=motion.matches?0:performance.now();
    exportHealingCard({
      filename:'心尖儿-我的心屿-'+date,kicker:'我的心屿',title:'留给自己的一座岛',
      subtitle:date+'   ·   '+stamp,accent:scene.sky||['#86b3a4','#df946a','#83a5b4','#707999'][scene.weather],
      artHeight:592*H/W,
      art(c,x,y,w,h) {
        c.translate(x,y); c.scale(w/W,h/H);
        paint(c,scene,t,null,null);
      }
    });
  };
  window.addEventListener('blur',()=>cancel());
  window.addEventListener('storage',refreshLocal);
  window.addEventListener('pageshow',refreshLocal);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) { cancel(); audio?.suspend().catch(()=>{}); }
    else { refreshLocal(); requestDraw(); }
  });
  motion.addEventListener?.('change',requestDraw);
  readMood(); update(true);
})();
