// 仅由首页和可主动收藏的游戏引入。每种记录显式挑选字段，不接收通用表单或游戏状态。
(() => {
  'use strict';
  const prefix = 'xje.journal.v1.';
  const mixKey = prefix+'mix';
  const islandPrefix = 'xje.island.v1.day.';
  const inkNames = {'#617AAA':'暮蓝','#488C87':'雨青','#BF7786':'胭粉','#8872AD':'藤紫'};
  const tracks = ['细雨','闷雷','炉火','风铃','轻浪','微风'];
  const valid = {
    ink: d => Array.isArray(d.colors) && d.colors.length>0 && d.colors.length<=4 &&
      d.colors.every(c=>typeof c==='string' && Object.prototype.hasOwnProperty.call(inkNames,c)),
    palette: d => Array.isArray(d.days) && d.days.length===7 && d.days.every(p=>
      p && typeof p.day==='string' && /^\d{4}-\d{1,2}-\d{1,2}$/.test(p.day) &&
      (p.color===null || (typeof p.color==='string' && /^#[\da-f]{6}$/i.test(p.color)))),
    photo: d => [1,2].includes(d.episode) && typeof d.title==='string' && d.title.length<=48 &&
      typeof d.image==='string' && d.image.length<400000 && /^data:image\/jpeg;base64,\/9j\/[A-Za-z\d+/]+=*$/.test(d.image),
    mix: d => Array.isArray(d.levels) && d.levels.length===6 &&
      d.levels.every(n=>Number.isInteger(n) && n>=0 && n<=100),
    island: d => IslandScene.valid(d)
  };
  function put(type, fields) {
    if (!valid[type](fields)) return false;
    const at = Date.now();
    const key = type==='mix' ? mixKey : prefix+type+'.'+at;
    try {
      localStorage.setItem(key,JSON.stringify({at,...fields}));
      return true;
    } catch { return false; }
  }
  function read(type,key) {
    try {
      const d = JSON.parse(localStorage.getItem(key));
      if (d && valid[type](d) && (type==='island' || (Number.isSafeInteger(d.at) && d.at>0 && d.at<1e13))) return d;
    } catch { /* 单条损坏不影响翻看其他记录。 */ }
    return null;
  }
  window.XJJournal = {
    saveInk: colors => put('ink',{colors}),
    savePalette: days => put('palette',{days:days.map(({day,color})=>({day,color}))}),
    savePhoto: ({episode,title,image}) => put('photo',{episode,title,image}),
    saveMix: ({levels}) => put('mix',{levels}),
    readMix() {
      const d = read('mix',mixKey);
      return d ? {levels:d.levels,at:d.at} : null;
    }
  };

  const $ = id => document.getElementById(id);
  const dialog = $('journal');
  if (!dialog) return;
  const list = $('journal-list');
  const opener = $('open-journal');
  const titles = {ink:'墨迹色卡',palette:'七天色彩轨迹',island:'心屿快照',photo:'湖畔三格',mix:'我的雨声配方'};
  const stamp = new Intl.DateTimeFormat('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
  const element = (tag,text,cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent=text;
    if (cls) el.className=cls;
    return el;
  };
  function link(label,number,hash) {
    const a = element('a',label,'journal-link');
    a.href = GAMES_REGISTRY.find(item=>item.path.startsWith('games/'+number+'-')).path+hash;
    return a;
  }
  function render({type,day,data:d}) {
    const article = element('article',null,'entry '+type);
    const heading = element('header');
    heading.append(element('h3',titles[type]),element('time',day || stamp.format(d.at)));
    article.append(heading);
    if (type==='ink' || type==='palette') {
      const colors = element('div',null,'swatches');
      const samples = type==='ink' ? d.colors.map(color=>({color})) : d.days;
      for (const {day,color} of samples) {
        const item = element('span',day ? day.split('-').slice(1).join('/') : inkNames[color]);
        if (color) item.style.setProperty('--sample',color);
        item.title=color || '这天留白';
        item.setAttribute('aria-label',item.textContent+' '+item.title);
        colors.append(item);
      }
      article.append(colors);
    } else if (type==='mix') {
      const levels = element('div',null,'levels');
      d.levels.forEach((value,i)=>{
        const level = element('span',tracks[i]+' '+value+'%');
        level.style.setProperty('--amount',value+'%');
        levels.append(level);
      });
      article.append(levels,link('去听这份配方 ›','09','#saved'));
    } else if (type==='island') {
      const canvas = element('canvas');
      const {W,H,prepare,paint} = IslandScene;
      canvas.width=W/2; canvas.height=H/2;
      const ctx=canvas.getContext('2d');
      ctx.scale(.5,.5);
      prepare(d);
      paint(ctx,d,0);
      const row = element('div',null,'snapshot');
      const detail = element('div');
      detail.append(element('p',['清晨暖阳','落日余晖','静谧微雨','星空月夜'][d.weather]),
        element('p',d.items.length+' 件小物 · '+d.strokes.length+' 道笔触'),link('回看这天的小岛 ›','07','#day='+day));
      row.append(canvas,detail);
      article.append(row);
    } else {
      const photo=element('img');
      photo.alt = ['被风吹走的草帽','最后一盏暖灯'][d.episode-1]+(d.title?' · '+d.title:'');
      photo.loading='lazy';
      photo.src=d.image;
      article.append(photo);
    }
    return article;
  }
  // 与时间轴共用用户主动留存的日期快照。永远不枚举其他键的内容，也不清空整个站点。
  function kind(key) {
    if (key===mixKey) return 'mix';
    if (key.startsWith(islandPrefix) && /^\d{4}-\d\d-\d\d$/.test(key.slice(islandPrefix.length))) return 'island';
    if (key.startsWith(prefix)) return /^(ink|palette|photo)\.\d{13}$/.exec(key.slice(prefix.length))?.[1];
  }
  let records=[], keys=[];
  function more() {
    for (const record of records.splice(0,8)) list.append(render(record));
    $('journal-more').hidden=!records.length;
  }
  function refresh() {
    list.replaceChildren();
    records=[]; keys=[];
    let message='';
    try {
      for (let i=0;i<localStorage.length;i++) {
        const key=localStorage.key(i), type=key && kind(key);
        if (!type) continue;
        keys.push(key);
        const data=read(type,key);
        if (!data) continue;
        const day=type==='island' ? key.slice(islandPrefix.length) : '';
        records.push({type,data,day,at:day?Date.parse(day+'T00:00:00'):data.at});
      }
      records.sort((a,b)=>b.at-a.at);
      if (records.length<keys.length) message='有些记录暂时无法读取。';
    } catch { message='这个浏览器暂时不允许读取本地记录。'; }
    $('journal-status').textContent=message;
    $('journal-empty').hidden=!!keys.length || !!message;
    $('journal-clear').hidden=!keys.length;
    more();
  }
  function confirmClear(confirming) {
    $('journal-body').hidden=confirming;
    $('journal-confirm').hidden=!confirming;
    $('journal-body').scrollTop=0;
  }
  opener.onclick=()=>{
    refresh();
    confirmClear(false);
    XJDialog.show(dialog);
    opener.setAttribute('aria-expanded','true');
  };
  $('journal-more').onclick=more;
  $('journal-close').onclick=()=>XJDialog.hide(dialog);
  $('journal-clear').onclick=()=>{
    confirmClear(true);
    $('journal-keep').focus();
  };
  $('journal-keep').onclick=()=>{
    confirmClear(false);
    $('journal-clear').focus();
  };
  $('journal-delete').onclick=()=>{
    let failed=false;
    try { for (const key of keys) localStorage.removeItem(key); }
    catch { failed=true; }
    refresh();
    confirmClear(false);
    $('journal-status').textContent=failed?'未能全部清空，请检查浏览器的存储权限。':'已清空本机手帐。';
    $('journal-close').focus();
  };
  dialog.addEventListener('close',()=>{
    list.replaceChildren();
    records=[]; keys=[];
    opener.setAttribute('aria-expanded','false');
    opener.focus({preventScroll:true});
  });
  function sync() {
    if (dialog.open) { confirmClear(false); refresh(); }
  }
  window.addEventListener('pageshow',sync);
  window.addEventListener('storage',e=>{ if (!e.key || kind(e.key)) sync(); });
})();
