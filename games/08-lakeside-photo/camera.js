(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const {draw,layer,fiber}=Lakeside;
  const bar=document.querySelector('.xj-bar');
  const pause=$('pause'), shutter=$('shutter'), lake=$('lake'), print=$('print'), zoom=$('zoom');
  const stories=[...$('stories').children], frames=[...$('film').children];
  const titles=[...document.querySelector('.titles').children];
  const screen=lake.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
  const fresh=()=>({shots:[],lens:{x:480,y:389,z:1},time:0,elapsed:0,choice:0,saved:new Set()});
  // 两卷胶片分别保存在内存里。切换故事时保留原来的取景和照片。
  const rolls=[fresh(),fresh()];
  let episode=1, roll=rolls[0], pointer, paused=reduced.matches, last=0, request=0;
  bar.append(document.querySelector('h1'),pause);
  const descriptions=[
    ['草帽离开女孩，飘在小船上方','船上有人伸手去捡草帽，女孩在折报纸','船上的人把草帽递给女孩','女孩戴上草帽，回赠一顶报纸帽'],
    ['黄昏的湖畔小镇，窗户亮起','月色里，一艘小帆船向岸边驶来','深夜的码头亮起最后一盏路灯']
  ];
  function progress() {
    const u=paused?1:Math.min(1,roll.elapsed/(episode===1?1.65:2.1));
    return u*u*(3-2*u);
  }
  function bounds() {
    const lens=roll.lens;
    const w=830/lens.z, h=w*.6;
    lens.x=clamp(lens.x,w/2,960-w/2);
    lens.y=clamp(lens.y,h/2,800-h/2);
    return {x:lens.x-w/2,y:lens.y-h/2,w,h};
  }
  function render() {
    const act=roll.shots.length;
    if(act===3) return;
    const p=progress();
    draw(screen,episode,act,roll.time,p,roll.gift);
    shutter.disabled=p<1;
    const {x,y,w,h}=bounds();
    screen.save();
    screen.beginPath();
    screen.rect(0,0,960,800);
    screen.rect(x,y,w,h);
    screen.fillStyle='rgba(30,39,41,.27)';
    screen.fill('evenodd');
    screen.strokeStyle='#fff9e5b5';
    screen.lineWidth=2;
    screen.strokeRect(x,y,w,h);
    screen.shadowColor='#283a32aa';
    screen.shadowBlur=5;
    screen.strokeStyle='#fffefa';
    screen.lineWidth=6;
    screen.lineCap='round';
    for(const dx of [0,w]) for(const dy of [0,h]) {
      screen.beginPath();
      screen.moveTo(x+dx+(dx?-41:41),y+dy);
      screen.lineTo(x+dx,y+dy);
      screen.lineTo(x+dx,y+dy+(dy?-41:41));
      screen.stroke();
    }
    const {x:cx,y:cy}=roll.lens;
    screen.lineWidth=2;
    screen.beginPath();
    screen.moveTo(cx-13,cy); screen.lineTo(cx+13,cy);
    screen.moveTo(cx,cy-13); screen.lineTo(cx,cy+13);
    screen.stroke();
    screen.restore();
  }
  function animate(now) {
    request=requestAnimationFrame(animate);
    if(now-last<40) return;
    const dt=Math.min((now-last)/1000,.16);
    last=now;
    roll.time+=dt;
    roll.elapsed+=dt;
    render();
  }
  function motion() {
    cancelAnimationFrame(request);
    pause.setAttribute('aria-label',paused?'播放画面':'暂停画面');
    pause.querySelector('path').setAttribute('d',paused?'M7 5L18 12 7 19Z':'M8 5v14M16 5v14');
    if(roll.shots.length===3) return;
    if(paused) roll.elapsed=3;
    render();
    if(!paused && !document.hidden) {
      last=performance.now();
      request=requestAnimationFrame(animate);
    }
  }
  pause.onclick=()=>{ paused=!paused; motion(); };
  document.addEventListener('visibilitychange',motion);
  reduced.addEventListener?.('change',()=>{ paused=reduced.matches; motion(); });

  function changeZoom(value) {
    zoom.value=Math.round(clamp(value,100,240));
    roll.lens.z=Number(zoom.value)/100;
    $('power').textContent=roll.lens.z.toFixed(2).replace(/0$/,'')+'×';
    zoom.setAttribute('aria-valuetext',roll.lens.z+' 倍');
    $('in').disabled=roll.lens.z>=2.4;
    $('out').disabled=roll.lens.z<=1;
  }
  zoom.oninput=()=>{ changeZoom(zoom.value); render(); };
  $('out').onclick=()=>{ changeZoom(Number(zoom.value)-20); render(); };
  $('in').onclick=()=>{ changeZoom(Number(zoom.value)+20); render(); };
  function point(e) {
    const r=lake.getBoundingClientRect();
    return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*800/r.height};
  }
  lake.onpointerdown=e=>{
    if(pointer || e.button!==0) return;
    lake.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,start:point(e),lens:{...roll.lens}};
  };
  lake.onpointermove=e=>{
    if(pointer?.id!==e.pointerId) return;
    const {x,y}=point(e);
    const dx=x-pointer.start.x,dy=y-pointer.start.y;
    if(Math.hypot(dx,dy)>8) pointer.drag=true;
    if(!pointer.drag) return;
    roll.lens.x=pointer.lens.x+dx;
    roll.lens.y=pointer.lens.y+dy;
    render();
  };
  lake.onpointerup=e=>{
    if(pointer?.id!==e.pointerId) return;
    if(!pointer.drag) Object.assign(roll.lens,point(e));
    pointer=null;
    render();
  };
  lake.onlostpointercapture=lake.onpointercancel=e=>{
    if(pointer?.id===e.pointerId) pointer=null;
  };
  lake.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' ') shutter.click();
    else if(e.key==='+'||e.key==='=') $('in').click();
    else if(e.key==='-') $('out').click();
    else if(e.key==='ArrowLeft') roll.lens.x-=24;
    else if(e.key==='ArrowRight') roll.lens.x+=24;
    else if(e.key==='ArrowUp') roll.lens.y-=24;
    else if(e.key==='ArrowDown') roll.lens.y+=24;
    else return;
    e.preventDefault();
    render();
  };

  function expose(c,shot,x,y,width) {
    const k=width/shot.rect.w;
    c.save();
    c.beginPath();
    c.rect(x,y,width,width*.6);
    c.clip();
    c.translate(x,y);
    c.scale(k,k);
    c.translate(-shot.rect.x,-shot.rect.y);
    draw(c,episode,shot.act,shot.time,1,shot.gift);
    c.restore();
  }
  function update() {
    const count=roll.shots.length;
    pointer=null;
    document.body.classList.toggle('evening',episode===2);
    stories.forEach((button,i)=>button.setAttribute('aria-pressed',episode===i+1));
    $('finder').hidden=count===3;
    $('result').hidden=count!==3;
    pause.style.visibility=count===3?'hidden':'visible';
    $('undo').disabled=count===0;
    $('tip').textContent=episode===1?'拖动取景，滑动变焦。跟着草帽，或留在她身边。':'拖动取景，滑动变焦。找一找窗灯、归舟和路灯。';
    frames.forEach((frame,i)=>{
      frame.className=i<count?'exposed':i===count?'current':'';
      frame.replaceChildren(roll.shots[i]?.thumb || String(i+1));
    });
    if(count===3) {
      $('status').textContent='三格明信片已完成，可以选标题或留白。';
      compose();
    } else {
      changeZoom(roll.lens.z*100);
      const label=descriptions[episode-1][count===2 && roll.gift?3:count];
      $('status').textContent=label+'。第 '+(count+1)+' 格，共三格。';
      lake.setAttribute('aria-label',label+'。拖动或按方向键移动，加减键变焦，空格拍照。');
      shutter.setAttribute('aria-label','拍照，第 '+(count+1)+' 格');
    }
    motion();
  }
  stories.forEach((button,i)=>{
    button.onclick=()=>{
      episode=i+1;
      roll=rolls[i];
      update();
    };
  });
  // 两次快门都参与叙事。焦点越靠近主体、镜头推得越近，取景偏好越强。
  function focus(shot) {
    const {x,y,z}=shot.lens;
    const [hx,hy]=shot.act===0?[445+18*Math.sin(shot.time*1.5),243]:[379,475];
    const [gx,gy]=shot.act===0?[694,400]:[647,444];
    return z*(Math.hypot(x-hx,y-hy)-Math.hypot(x-gx,y-gy));
  }
  shutter.onclick=()=>{
    const act=roll.shots.length;
    if(act>=3 || progress()<1) return;
    const shot={act,lens:{...roll.lens},rect:bounds(),time:roll.time,gift:roll.gift,thumb:layer(160,96)};
    expose(shot.thumb.getContext('2d'),shot,0,0,160);
    roll.shots.push(shot);
    if(act===1 && episode===1) {
      roll.gift=focus(roll.shots[0])+focus(shot)>0;
      // 最后一幕两人相遇，移向交接点，保留变焦倍率，玩家仍可完全重构画面。
      roll.lens.x=roll.gift?601:527;
      roll.lens.y=427;
    }
    roll.elapsed=0;
    if(act<2) lake.parentElement.classList.add('flash');
    else roll.date=new Date();
    update();
    if(act===2) titles[0].focus({preventScroll:true});
  };
  lake.parentElement.onanimationend=()=>lake.parentElement.classList.remove('flash');
  function undo() {
    const previous=roll.shots.pop();
    if(!previous) return;
    roll.lens=previous.lens;
    roll.gift=previous.gift;
    roll.time=previous.time;
    roll.elapsed=3;
    roll.saved.clear();
    update();
    shutter.focus({preventScroll:true});
  }
  $('undo').onclick=$('redo').onclick=undo;
  $('again').onclick=()=>{
    roll=rolls[episode-1]=fresh();
    update();
  };

  // 冲印时从帧参数重绘原始画面，取景框、手势提示和过场遮罩都不会入镜。
  function compose() {
    const words=episode===2?['灯火等归舟','给夜晚留一盏灯','']:
      [roll.gift?'一顶帽子换一顶':'风送来的善意','今天的风很轻',''];
    const title=words[roll.choice];
    titles.forEach((button,i)=>{
      button.textContent=words[i]||'留白';
      button.setAttribute('aria-pressed',roll.choice===i);
    });
    const saved=roll.saved.has(roll.choice);
    $('save').disabled=saved;
    $('save').textContent=saved?'已存入手帐':'存入心情手帐';
    print.width=1440;
    print.height=2670;
    const c=print.getContext('2d');
    const css=getComputedStyle(document.documentElement);
    const serif=css.getPropertyValue('--serif').trim() || 'serif';
    const sans=css.getPropertyValue('--sans').trim() || 'sans-serif';
    const accent=episode===1?'#566c57':'#445574';
    c.fillStyle='#fff8e8';
    c.fillRect(0,0,1440,2670);
    c.globalAlpha=.66;
    c.fillStyle=c.createPattern(fiber,'repeat');
    c.fillRect(0,0,1440,2670);
    c.globalAlpha=1;
    c.textAlign='center';
    c.fillStyle=accent;
    c.font='bold 66px '+serif;
    c.fillText(title,720,111);
    c.fillStyle='#ceb898';
    for(const x of [28,1378]) for(let i=0;i<53;i++) c.fillRect(x,167+i*44,34,24);
    roll.shots.forEach((shot,i)=>{
      const y=160+i*780;
      expose(c,shot,90,y,1260);
      c.strokeStyle='#866f513d';
      c.lineWidth=3;
      c.strokeRect(90,y,1260,756);
    });
    c.font='bold 39px '+serif;
    c.fillStyle=accent;
    c.textAlign='left';
    c.fillText('心尖儿 · 湖畔照相馆',90,2560);
    c.textAlign='right';
    c.font='31px '+sans;
    c.fillText(roll.date.toLocaleDateString('zh-CN')+'   /   0'+episode,1350,2560);
    c.textAlign='center';
    c.fillStyle='#796f63';
    c.font='27px '+sans;
    c.fillText('仅用于自我觉察与情绪陪伴，不替代专业心理咨询与医疗诊断',720,2625);
    print.setAttribute('aria-label',(title||'无题')+'，'+roll.shots.map(s=>descriptions[episode-1][s.gift?3:s.act]).join('，'));
    roll.title=title;
  }
  titles.forEach((button,i)=>{
    button.onclick=()=>{ roll.choice=i; compose(); };
  });
  $('export').onclick=()=>exportHealingCard({canvas:print,filename:'心尖儿-湖畔照相馆-'+(roll.title||'三格明信片')});
  $('save').onclick=()=>{
    try {
      const small=layer(480,890);
      small.getContext('2d').drawImage(print,0,0,480,890);
      const image=small.toDataURL('image/jpeg',.82);
      if(window.XJJournal.savePhoto({episode,title:roll.title,image})) {
        roll.saved.add(roll.choice);
        $('save').disabled=true;
        $('save').textContent='已存入手帐';
        return showToast('已把三格明信片存入本机手帐');
      }
    } catch { /* 限制存储时仍可导出原图。 */ }
    showToast('这次没能存入手帐，可以先导出 PNG。');
  };
  update();
})();
