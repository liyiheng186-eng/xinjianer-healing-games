// 每条记录对应一个独立的游戏页面。路径以项目首页为基准。
const GAMES_REGISTRY = [
  { title:'墨迹心象', subtitle:'滴一滴墨，对折看心象', tag:'自我探索', minutes:3, moods:['想表达','想放空'],
    path:'games/01-inkblot/index.html', art:'shared/art/01.png', color:'#716591', wash:'#efebf6' },
  { title:'情绪调色盘', subtitle:'搅一搅此刻与期待', tag:'情绪觉察', minutes:2, moods:['想表达','有点烦'],
    path:'games/02-mood-palette/index.html', art:'shared/art/02.png', color:'#48786f', wash:'#e4f2ee' },
  { title:'烦恼碎纸机', subtitle:'撕掉烦恼，或收封回信', tag:'压力释放', minutes:3, moods:['有点烦','想表达'],
    path:'games/03-worry-shredder/index.html', art:'shared/art/03.png', color:'#aa6045', wash:'#fcebe1' },
  { title:'关系小剧场', subtitle:'倒带，换一句话试试', tag:'关系探索', minutes:4, moods:['理关系','看故事'],
    path:'games/04-boundary-theater/index.html', art:'shared/art/04.png', color:'#96614b', wash:'#f8eadd' },
  { title:'停止内耗', subtitle:'解开毛线，给念头松绑', tag:'思维松绑', minutes:2, moods:['有点烦','理关系'],
    path:'games/05-mind-untangle/index.html', art:'shared/art/05.png', color:'#4a7359', wash:'#e8f0e2' },
  { title:'听见涟漪', subtitle:'在荷叶间弹一曲湖水', tag:'自然音乐', minutes:null, moods:['想放空'],
    path:'games/06-ripple-pond/index.html', art:'shared/art/06.png', color:'#386f75', wash:'#def1f0' },
  { title:'我的心屿', subtitle:'画一道沙纹，安放小屋', tag:'私人沙盘', minutes:null, moods:['想放空','想表达'],
    path:'games/07-my-island/index.html', art:'shared/art/07.png', color:'#86603b', wash:'#f9edd7' },
  { title:'湖畔照相馆', subtitle:'用三张照片讲个故事', tag:'取景故事', minutes:3, moods:['看故事','想表达'],
    path:'games/08-lakeside-photo/index.html', art:'shared/art/08.png', color:'#945733', wash:'#fae8d0' },
  { title:'心尖儿雨声馆', subtitle:'听雨，在雾窗上画画', tag:'自然声景', minutes:null, moods:['想放空','有点烦'],
    path:'games/09-rain-window/index.html', art:'shared/art/09.png', color:'#506584', wash:'#e6edf6' }
];

(() => {
  'use strict';
  const disclaimer = '心尖儿 · 仅用于自我觉察与情绪陪伴，不替代专业心理咨询与医疗诊断';
  const aiKey = 'xinjianer.ai.v1';
  const svg = (paths, size=20) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
  const star = svg('<path d="M10 4q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9Z"/><path d="M18 1v7m-3.5-3.5h7M20 16v4m-2-2h4"/>',18);
  const logo = `<svg width="43" height="44" aria-hidden="true" viewBox="0 0 52 52">
    <path fill="#91aa8b" d="M26 48C10 44 2 36 2 20c13 1 22 9 24 28Z"/>
    <path fill="#547c67" d="M26 48c1-17 8-26 24-29-1 18-10 25-24 29Z"/>
    <path fill="#efae88" d="M26 30C21 24 11 19 12 11 13 4 22 3 26 10 32-1 46 6 39 17c-3 5-8 9-13 13Z"/>
    <path d="M10 29q11 8 16 20 5-12 17-21" fill="none" stroke="#f9f6ef" stroke-width="1.6" stroke-linecap="round"/>
  </svg>`;
  const closeIcon = svg('<path d="M6 6l12 12M6 18 18 6"/>');
  const game = document.body.dataset.game;
  document.body.insertAdjacentHTML('afterbegin',`
    <header class="xj-bar">
      ${game ? `<a href="../../index.html" class="back-link">${svg('<path d="M19 12H4m6-6-6 6 6 6"/>')}返回心尖儿空间</a>`
        : `<div class="wordmark">${logo}<strong>心尖儿</strong><span>心理疗愈互动空间</span></div>`}
      <button type="button" class="ai-trigger" aria-haspopup="dialog" aria-label="AI 深度模式设置" aria-expanded="false">
        ${star}AI 深度模式${svg('<path d="m6 9 6 6 6-6"/>',15)}
      </button>
    </header>`);
  document.body.insertAdjacentHTML('beforeend',`
    <footer class="xj-foot">${svg('<path d="M12 21 3.7 12.8C-1.8 7 6 0 12 6.5 18 0 25.8 7 20.3 12.8Z"/>',16)}${disclaimer.replace('，','，<br>')}</footer>
    <div class="xj-toast" role="status" hidden></div>`);
  const toast = document.querySelector('.xj-toast');
  let toastTimer;
  function showToast(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = setTimeout(() => { toast.hidden=true; }, 3000);
  }

  // 只传入程序内固定的标记；输入与服务响应一律经 value 或 textContent 展示。
  function modal(id, markup) {
    const el = document.createElement('dialog');
    el.id = id;
    el.className = 'xj-modal';
    el.setAttribute('aria-labelledby', id+'-heading');
    el.setAttribute('aria-modal','true');
    el.innerHTML = markup;
    document.body.append(el);
    el.addEventListener('click', e => {
      if (e.target.closest('[data-close]')) hide(el);
    });
    return el;
  }
  function show(el) {
    if (el.hasAttribute('open')) return;
    if (el.showModal) el.showModal();
    else {
      el.classList.add('fallback');
      el.setAttribute('role','dialog');
      el.setAttribute('open','');
      el.querySelector('button,a,input').focus();
    }
  }
  function hide(el) {
    if (el.close) el.close();
    else {
      el.removeAttribute('open');
      el.dispatchEvent(new Event('close'));
    }
  }

  // 本地双击时清单留在 template 内，避免浏览器从 file:// 发起跨域请求。
  if (/^https?:$/.test(location.protocol)) {
    const manifest = document.getElementById('app-manifest');
    const install = document.getElementById('install');
    const standalone = matchMedia('(display-mode: standalone)');
    const inApp = () => standalone.matches || navigator.standalone === true;
    if (install) setupInstall(install, standalone, inApp);
    if (manifest) manifest.replaceWith(manifest.content);

    if (window.isSecureContext && 'serviceWorker' in navigator) {
      // 以 shared/core.js 为基准，直接从游戏进入或部署到子目录时也能覆盖整个项目。
      const worker = new URL('../sw.js', document.currentScript.src);
      const firstLaunch = inApp() && navigator.serviceWorker.controller?.scriptURL !== worker.href;
      const failed = () => showToast('这次没能保存小游戏，请联网后重新打开');
      navigator.serviceWorker.register(worker).then(registration => {
        if (!firstLaunch) return;
        // 注册成功时预缓存可能还没完成。安装失败时 ready 不会拒绝，需观察实际状态。
        const pending = registration.active || registration.installing || registration.waiting;
        if (!pending) return failed();
        function checkState() {
          if (pending.state === 'activated') showToast('小游戏已保存，离线也可以玩了');
          else if (pending.state === 'redundant') failed();
          else return;
          pending.removeEventListener('statechange', checkState);
        }
        pending.addEventListener('statechange', checkState);
        checkState();
      }).catch(() => {
        if (firstLaunch) failed();
      });
    }
  }

  function setupInstall(button, standalone, inApp) {
    const ua = navigator.userAgent;
    const wechat = /MicroMessenger/i.test(ua);
    const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    let promptEvent;
    let installed = false;
    let guide;
    function update() {
      button.hidden = installed || inApp();
      if (button.hidden && guide?.open) hide(guide);
    }
    update();
    standalone.addEventListener?.('change', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('appinstalled', () => {
      installed = true;
      promptEvent = null;
      update();
    });
    window.addEventListener('beforeinstallprompt', event => {
      if (wechat || inApp()) return;
      event.preventDefault();
      promptEvent = event;
    });
    button.addEventListener('click', async () => {
      if (promptEvent) {
        // 事件只能用一次，且 prompt 必须直接由用户手势触发。
        const event = promptEvent;
        promptEvent = null;
        button.disabled = true;
        try {
          await event.prompt();
          const choice = await event.userChoice;
          if (choice?.outcome === 'accepted') button.hidden = true;
          return;
        } catch { /* 系统弹窗不可用时，继续展示手动添加方法。 */ }
        finally { button.disabled = false; }
      }
      if (!guide) {
        guide = modal('xj-install', `
          <button class="icon-btn" type="button" data-close aria-label="关闭指引">${closeIcon}</button>
          <h2 id="xj-install-heading">把心尖儿放在手边</h2>
          ${installInstructions(wechat, ios)}
          <div class="actions"><button type="button" class="btn primary" data-close>知道了</button></div>`);
        guide.addEventListener('close', () => button.focus({preventScroll:true}));
      }
      show(guide);
    });
  }

  function installInstructions(wechat, ios) {
    if (wechat) return '<p class="install-note">点右上角 ··· 选择在浏览器打开，即可一键添加到手机桌面。</p>';
    if (!window.isSecureContext) return '<p class="install-note">请用 HTTPS 网址打开，再添加到桌面。现在也可以直接玩。</p>';
    if (ios) return `
      <ol class="install-steps">
        <li>${svg('<path d="M8 9H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-3M12 15V2m-4 4 4-4 4 4"/>')}
          <div><strong>1. 轻点底部的「分享」</strong><p>找不到时，先点 Safari 的「···」。</p></div>
        </li>
        <li>${svg('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>')}
          <div><strong>2. 选择「添加到主屏幕」</strong><p>如果有「作为网页 App 打开」选项，请开启它，再点「添加」。</p></div>
        </li>
      </ol>
      <p>首次从桌面打开时，请联网保存小游戏。</p>`;
    return '<p class="install-note">打开浏览器菜单，选择「安装应用」或「添加到主屏幕」。如果没有这些选项，可以用 Chrome 或 Edge 打开试试。</p>';
  }

  const care = modal('xj-care',`
    <h2 id="xj-care-heading">先停一停，我在这里</h2>
    <p>谢谢你愿意说出来。你不用一个人扛着。可以先去一个有人陪伴的地方，告诉信任的人「我现在很难受，能陪我一会儿吗？」</p>
    <p class="urgent fine-print">如果你已经受伤，或担心自己随时会受到伤害，请立即联系当地急救服务，或请身边的人陪你去最近的急诊。</p>
    <a class="call-help" href="tel:12356">${svg('<path d="M3 5c0-2 5-3 6-1l1 4-2 2a16 16 0 0 0 6 6l2-2 4 1c2 1 1 6-1 6C11 21 3 13 3 5Z"/>',26)}
      <div><b>12356</b><span>中国大陆 · 全国统一心理援助热线</span></div></a>
    <a class="call-help" href="tel:4001619995">${svg('<path d="M3 5c0-2 5-3 6-1l1 4-2 2a16 16 0 0 0 6 6l2-2 4 1c2 1 1 6-1 6C11 21 3 13 3 5Z"/>',26)}
      <div><b>400-161-9995</b><span>希望24热线 · 24 小时心理援助</span></div></a>
    <p class="fine-print">可寻求免费心理支持，通话资费和接听情况以当地为准。身处其他地区，请联系当地的危机援助服务。</p>
    <div class="actions"><button class="btn secondary" data-close>我知道了，先缓一缓</button></div>`);

  const simplified = {
    傷:'伤',殘:'残',殺:'杀',絕:'绝',還:'还',沒:'没',結:'结',開:'开',離:'离',輕:'轻',
    個:'个',這:'这',無:'无',來:'来',氣:'气',義:'义',過:'过',樓:'楼',橋:'桥',藥:'药',
    尋:'寻',遺:'遗',書:'书',撐:'撑',繼:'继',續:'续',愛:'爱',著:'着',遠:'远'
  };
  function isCrisis(text) {
    const value = String(text ?? '').normalize('NFKC').toLowerCase()
      .replace(/[\u4e00-\u9fff]/g, ch => simplified[ch] || ch)
      .replace(/[\s\p{P}\p{S}\u200b-\u200f\ufeff]/gu,'');
    return /自杀|自残|自伤|轻生|寻死|想(要|去|一心求)?死|去死|一死了之|死(了|掉)算了|死了就好|不如死|不想(再|继续|要|再继续)?(活|醒来|存在)|活不下去|活着(已经|也|都)?没(有)?(任何|什么)?(意义|意思|希望)|想永远消失|永远离开|结束(我|自己|我自己)?的?(生命|人生|一切)|想离开这个世界|了结自己|伤害(我)?自己|杀(死|了|掉)?(我)?自己|割腕|跳楼|跳河|跳桥|上吊|吞药|服毒|遗书|生无可恋|绝望|撑不下去|没(有)?活下去的(理由|希望|勇气)|活不成了|suicid|killmyself|endmylife|selfharm|hurtmyself|wanttodie|dontwanttolive/.test(value);
  }
  function checkSafetyCrisis(text) {
    if (!isCrisis(text)) return false;
    show(care);
    return true;
  }
  // 输入法合成结束再看完整内容。关闭后允许修改，提交时各页面仍会再次检查。
  const warned = new WeakSet();
  function checkField(event) {
    const el = event.target;
    if (event.isComposing || !el.matches('input,textarea')) return;
    if (warned.has(el) && isCrisis(el.value)) return;
    if (checkSafetyCrisis(el.value)) warned.add(el);
    else warned.delete(el);
  }
  ['input','change','compositionend'].forEach(type => document.addEventListener(type,checkField,true));

  function endpoint(base) {
    const url = new URL(base);
    const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
    if ((url.protocol !== 'https:' && !(local && url.protocol==='http:')) ||
        url.username || url.password || url.search || url.hash) throw Error('invalid base URL');
    url.pathname = url.pathname.replace(/\/+$/, '');
    if (!url.pathname.endsWith('/chat/completions')) {
      url.pathname = (url.pathname === '/' ? '/v1' : url.pathname) + '/chat/completions';
    }
    return url.href;
  }
  function readConfig() {
    try {
      const config = JSON.parse(localStorage.getItem(aiKey));
      if (config && ['baseURL','apiKey','model'].every(k=> typeof config[k]==='string' && config[k].trim())) {
        endpoint(config.baseURL);
        return config;
      }
    } catch { /* 存储不可用时仍可离线玩 */ }
    return null;
  }
  const isAIEnabled = () => Boolean(readConfig());
  const trigger = document.querySelector('.ai-trigger');
  const settings = modal('xj-ai',`
    <button class="icon-btn" type="button" data-close aria-label="关闭设置">${closeIcon}</button>
    <h2 id="xj-ai-heading">AI 深度模式设置</h2>
    <p class="ai-state"></p>
    <form autocomplete="off" novalidate>
      <label for="xj-base">服务地址 · Base URL</label>
      <input id="xj-base" name="baseURL" type="url" maxlength="400" placeholder="https://api.openai.com/v1" autocapitalize="none" spellcheck="false">
      <label for="xj-key">密钥 · API Key</label>
      <input id="xj-key" name="apiKey" type="password" maxlength="1024" placeholder="输入你自己的 API Key" autocomplete="new-password">
      <label for="xj-model">模型 · Model</label>
      <input id="xj-model" name="model" type="text" maxlength="120" placeholder="服务商提供的模型名称" autocapitalize="none" spellcheck="false">
      <p class="fine-print">启用后，生成解读会将选项、感受标签或归纳的话题发送给上述服务，手写内容原文留在本页。服务商可能收费。密钥以明文保存在此浏览器，请仅在私人设备上使用可信服务。</p>
      <p class="fine-print error" role="alert" hidden></p>
      <div class="actions">
        <button type="button" class="btn secondary local-only">保持本地模式</button>
        <button class="btn primary" type="submit">保存并启用</button>
      </div>
    </form>`);
  const form = settings.querySelector('form');
  const localButton = form.querySelector('.local-only');
  function refresh() {
    const enabled = isAIEnabled();
    trigger.classList.toggle('on',enabled);
    trigger.title = enabled ? 'AI 深度模式已启用' : '当前为本地模式';
    window.dispatchEvent(new Event('healing-settings'));
  }
  function settingsError(text) {
    const error = form.querySelector('.error');
    error.hidden = !text;
    error.textContent = text;
  }
  trigger.addEventListener('click', () => {
    const current = readConfig();
    settings.querySelector('.ai-state').textContent = current
      ? '已启用 AI 深度模式。服务不可用时会自动切回本地解读。'
      : '当前为本地模式，无需配置就能体验全部游戏。可选填 OpenAI 兼容服务，获取个性化解读。';
    for (const field of form.querySelectorAll('input')) field.value = current ? current[field.name] : '';
    localButton.textContent = current ? '关闭并清除配置' : '保持本地模式';
    settingsError('');
    trigger.setAttribute('aria-expanded','true');
    show(settings);
  });
  settings.addEventListener('close', () => {
    form.reset();
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
  });
  localButton.addEventListener('click', () => {
    if (readConfig()) {
      try { localStorage.removeItem(aiKey); }
      catch { return settingsError('浏览器限制了本地存储，请在浏览器设置中清除此站点的数据。'); }
      showToast('已清除 AI 配置，恢复本地模式');
      refresh();
    }
    hide(settings);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = {};
    for (const field of form.querySelectorAll('input')) {
      if (checkSafetyCrisis(field.value)) return;
      data[field.name] = field.value.trim();
    }
    if (Object.values(data).some(s => !s)) return settingsError('开启前请填好服务地址、密钥和模型名称。');
    try { endpoint(data.baseURL); }
    catch { return settingsError('请填写可信的 HTTPS 服务地址或本机地址，不含账号、查询参数或锚点。'); }
    try { localStorage.setItem(aiKey,JSON.stringify(data)); }
    catch { return settingsError('此浏览器无法保存配置，可关闭设置继续使用本地模式。'); }
    hide(settings);
    refresh();
    showToast('AI 深度模式已启用');
  });
  window.addEventListener('storage',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();

  async function askHealingAI(systemPrompt, userPrompt, fallbackFn, timeout=8000) {
    if (checkSafetyCrisis(userPrompt)) return null;
    const config = readConfig();
    if (!config || navigator.onLine===false) return fallbackFn();
    let timer;
    try {
      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), timeout);
      const response = await fetch(endpoint(config.baseURL), {
        method:'POST', signal:controller.signal, credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json', Authorization:'Bearer '+config.apiKey},
        body: JSON.stringify({model:config.model, stream:false, messages:[
          {role:'system',content:systemPrompt+' 不诊断或暗示疾病，不给医疗建议，不提供链接或联系方式。'},
          {role:'user',content:userPrompt}
        ]})
      });
      if (response.ok) {
        const value = (await response.json())?.choices?.[0]?.message?.content;
        if (typeof value==='string' && value.trim() && value.length<=3000 && !isCrisis(value) &&
            !/https?:|<[^>]*>|确诊|你患有|你有病|停药|加药/i.test(value)) return value.trim();
      }
    } catch { /* 超时、离线、CORS 和无效响应都走本地文案 */ }
    finally { clearTimeout(timer); }
    return fallbackFn();
  }
  async function askHealingJSON(systemPrompt,userPrompt,fallbackFn,validate,timeout) {
    const result = await askHealingAI(systemPrompt,userPrompt,() => '',timeout);
    if (result===null) return null;
    if (result) {
      try {
        const parsed = JSON.parse(result.replace(/^```(?:json)?\s*|\s*```$/gi,''));
        if (validate(parsed)) return parsed;
      } catch { /* 模型没有按指定格式回答 */ }
    }
    return fallbackFn();
  }

  // 先测量文字与图形的完整高度，再一次性绘制。所有坐标都以 720 逻辑像素为基准。
  function wrapLines(ctx, text, width) {
    const lines = [];
    const graphemes = typeof Intl.Segmenter === 'function' ?
      new Intl.Segmenter('zh',{granularity:'grapheme'}) : null;
    const normalized = String(text).replace(/\s+/g,' ').trim();
    const chars = graphemes ? Array.from(graphemes.segment(normalized),x=>x.segment) : Array.from(normalized);
    let line = '';
    for (const char of chars) {
      if (line && ctx.measureText(line+char).width > width) {
        const tail = Array.from(line);
        const move = /^[，。、！？；：）》」”’】…,.!?]/.test(char) || /[（《「“‘【]$/.test(line);
        const carry = move && tail.length>1 ? tail.pop() : '';
        lines.push(tail.join(''));
        line = carry;
      }
      line += char;
    }
    if (line) lines.push(line);
    return lines;
  }
  function sprig(ctx,x,y,angle,accent) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.strokeStyle='#789888';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.quadraticCurveTo(18,-49,80,-84);
    ctx.stroke();
    for (const [px,py,r,color] of [[15,-29,-1.8,'#88a38d'],[33,-49,-1.3,accent],[48,-62,-.05,'#6f937f'],[18,-28,.05,'#b5bd9c'],[67,-75,-.56,'#91a486']]) {
      ctx.save();
      ctx.translate(px,py);
      ctx.rotate(r);
      ctx.fillStyle=color;
      ctx.globalAlpha=.7;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.quadraticCurveTo(13,-18,43,-1);
      ctx.quadraticCurveTo(20,17,0,0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function renderCard({kicker,title,subtitle,accent='#7A9A8B',art,artHeight=214,sections=[],quote}) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const serif = css.getPropertyValue('--serif').trim() || 'serif';
    const sans = css.getPropertyValue('--sans').trim() || 'sans-serif';
    const blocks = [];
    let y = 70;
    function text(value,font,step,{color='#3D3835',center=false,width=592}={}) {
      ctx.font=font;
      const lines=wrapLines(ctx,value,width);
      blocks.push({lines,step,font,color,center,y});
      y+=step*lines.length;
    }
    text(kicker,'500 23px '+sans,36,{center:true,color:'#557865',width:370});
    y+=18;
    text(title,'bold 43px '+serif,60,{center:true});
    if (subtitle) {
      y+=10;
      text(subtitle,'23px '+sans,36,{center:true,color:'#70675f'});
    }
    if (art) {
      y+=24;
      blocks.push({art,y});
      y+=artHeight;
    }
    y+=34;
    for (const part of sections) {
      if (part.label) text(part.label,'600 24px '+sans,42,{color:'#496c5b'});
      text(part.text,(art ? '25px '+sans : '28px '+serif),art ? 43 : 52);
      y+=24;
    }
    if (quote) {
      y+=4;
      const mark = {quote:true,y};
      blocks.push(mark);
      y+=20;
      text(quote,'bold 27px '+serif,44,{width:526,center:true,color:'#40594f'});
      y+=20;
      mark.height = y-mark.y;
      y+=20;
    }
    const height = Math.max(1030, y+166);
    // 长文案仍保持竖版比例，避免移动端 canvas 超过常见尺寸上限。
    const scale = Math.min(2, 4096/height);
    canvas.width=Math.ceil(720*scale);
    canvas.height=Math.ceil(height*scale);
    ctx.scale(scale,scale);
    ctx.fillStyle='#fffdf8';
    ctx.fillRect(0,0,720,height);
    function glow(x,y,r) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,accent);
      g.addColorStop(1,'#fffdf8');
      ctx.globalAlpha=.25;
      ctx.fillStyle=g;
      ctx.fillRect(x-r,y-r,2*r,2*r);
      ctx.globalAlpha=1;
    }
    glow(40,4,344);
    glow(715,height,315);
    ctx.lineWidth=1.6;
    ctx.strokeStyle='#dfd9cd';
    ctx.strokeRect(26,26,668,height-52);
    ctx.strokeStyle='#ede6d9';
    ctx.strokeRect(32,32,656,height-64);
    sprig(ctx,64,146,-.08,accent);
    ctx.save();
    ctx.translate(656,height-154);
    ctx.scale(.56,.56);
    sprig(ctx,0,0,Math.PI-.08,accent);
    ctx.restore();
    ctx.textBaseline='middle';
    const extra = height-166-y;
    for (const block of blocks) {
      // 短笺的富余留白分配在题头、正文与落款之间。
      const top = block.y + extra * (.22 + .5*block.y/y);
      if (block.art) {
        ctx.save();
        block.art(ctx,64,top,592,artHeight);
        ctx.restore();
      } else if (block.quote) {
        ctx.fillStyle=accent;
        ctx.globalAlpha=.15;
        ctx.fillRect(64,top,592,block.height);
        ctx.globalAlpha=1;
      } else {
        ctx.font=block.font;
        ctx.textAlign=block.center ? 'center':'left';
        ctx.fillStyle=block.color;
        block.lines.forEach((line,i) => ctx.fillText(line, block.center ? 360:64, top+(i+.5)*block.step));
      }
    }
    ctx.fillStyle=accent;
    ctx.fillRect(310,height-148,100,3);
    ctx.textAlign='center';
    ctx.fillStyle='#486b5a';
    ctx.font='bold 26px '+serif;
    ctx.fillText('心尖儿 · '+kicker,360,height-108);
    ctx.font='17px '+sans;
    ctx.fillStyle='#777169';
    ctx.fillText(disclaimer,360,height-64,610);
    return canvas;
  }

  const preview = modal('xj-preview',`
    <h2 class="sr-only" id="xj-preview-heading">保存分享卡</h2>
    <img alt="心尖儿竖版分享卡">
    <p>长按图片保存到相册，或点击下载。</p>
    <div class="actions"><button type="button" class="btn secondary" data-close>返回</button>
    <a class="btn primary">下载 PNG</a></div>`);
  preview.classList.add('preview');
  preview.addEventListener('close', () => {
    preview.querySelector('img').removeAttribute('src');
    preview.querySelector('a').removeAttribute('href');
  });
  function exportHealingCard(options) {
    try {
      const canvas = options.canvas || renderCard(options);
      const url = canvas.toDataURL('image/png');
      if (url==='data:,') throw Error('Empty PNG');
      const link = preview.querySelector('a');
      link.href=url;
      link.download=(options.filename || '心尖儿')+'.png';
      const mobile = /MicroMessenger|Android|iPhone|iPad/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints>1 && matchMedia('(pointer: coarse)').matches);
      if (mobile || !('download' in link)) {
        preview.querySelector('img').src=url;
        show(preview);
      } else {
        link.click();
        link.removeAttribute('href');
      }
    } catch { showToast('这次没能生成图片，请稍后再试。'); }
  }
  Object.assign(window, {GAMES_REGISTRY,showToast,checkSafetyCrisis,isAIEnabled,askHealingAI,askHealingJSON,exportHealingCard,
    XJDialog:{show,hide}});
})();
