(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  $('.xj-bar').append(...$('#head').children);
  $('#head').remove();
  const canvas = $('#rain'), ctx = canvas.getContext('2d',{alpha:false});
  const W = canvas.width, H = canvas.height, {sin,cos,random,PI} = Math;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const between = (a,b) => a + random()*(b-a);
  function layer(w=W,h=H) {
    const c = document.createElement('canvas');
    c.width=w;
    c.height=h;
    return c.getContext('2d');
  }
  function oval(c,x,y,w,h,color,angle=0) {
    c.beginPath();
    c.ellipse(x,y,w,h,angle,0,2*PI);
    c.fillStyle=color;
    c.fill();
  }
  function wash(c,x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function gradient(c,top,bottom,...colors) {
    const g=c.createLinearGradient(0,top,0,bottom);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function polygon(c,fill,points) {
    c.fillStyle=fill;
    c.beginPath();
    for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.fill();
  }
  // 借远处的湖光铺一层底色。静态景、雾、雨滴分开画，涂鸦不需要每帧重绘远景。
  function landscape(c) {
    const shore=493;
    c.fillStyle=gradient(c,0,shore,'#172a48','#43617c','#86939d','#f3ae80');
    c.fillRect(0,0,W,H);
    wash(c,745,415,479,'#f4ba9255');
    for(let i=0;i<370;i++){
      const y=random()*330;
      oval(c,random()*W,y,between(30,210),between(4,22),i%2?'#fbe6ce09':'#203a5407',-.06);
    }
    for(let i=0;i<4;i++) {
      const ridge=[0,shore];
      let noise=0;
      for(let x=0;x<=W;x+=3) {
        noise=(noise+between(-2.8,2.8))*.97;
        const y=287+i*51+sin(x*.006-i*2)*38+sin(x*.019+i)*9 + noise;
        ridge.push(x,y);
      }
      polygon(c,['#53698268','#3a546e86','#314962ae','#213c52'][i],[...ridge,W,shore]);
    }
    c.fillStyle=gradient(c,shore,H,'#ac9690','#53677a','#244159','#162f43');
    c.fillRect(0,shore,W,H-shore);
    function reflection(x,y,w,h,color) {
      for(let i=0;i<h;i++){
        const t=random();
        oval(c,x+between(-1,1)*(t*w*.8+4),y+t*h,(1-t)*between(.5,w)+1,between(.5,2),color);
      }
    }
    for(let i=0;i<2400;i++) oval(c,random()*W,between(shore,H),between(2,60),random()*1.7,i%2?'#bdd9dc19':'#222a4a24');
    // 山下的小镇。不同深度的灯影各自落在水上。
    function house(x,y,size,roof) {
      const top=y-size*between(.55,1.26);
      c.fillStyle=roof?'#364052':'#25334a';
      c.fillRect(x,top,size,y-top);
      polygon(c,roof?'#232f42':'#19283b',[x-6,top+1,x+size*.47,top-size*.43,x+size+5,top+1]);
      c.fillStyle='#1f2d40';
      c.fillRect(x+size*.72,top-size*.42,size*.09,size*.42);
      for(let v=top+.18*size;v<y-.08*size;v+=.3*size) {
        for(let u=x+.16*size;u<x+size;u+=.33*size) {
          if(random()<.48) continue;
          wash(c,u,v,size*.39,'#ffac56b0');
          c.fillStyle=random()<.7?'#fff2ae':'#ffa86b';
          c.fillRect(u-size*.063,v-size*.08,size*.126,size*.16);
        }
      }
    }
    for(let i=0;i<72;i++) {
      const x=between(0,W), y=between(420,482), r=between(2,7);
      wash(c,x,y,r*4,'#ff9335a1');
      oval(c,x,y,r,r,'#ffe8aa');
      reflection(x,shore,9,between(22,83),'#ffcc805c');
    }
    for(const [x,y,size] of [[0,500,152],[155,500,99],[253,500,85],[340,500,79],[432,500,70],[499,499,47],
                             [840,501,84],[940,501,105],[1040,504,88],[1115,503,116]]) {
      house(x,y,size,random()>.5);
      reflection(x+size*.5,y,16,size*1.65,'#ffb75b48');
    }
    // 岸边的灯与系在码头的小舟。
    polygon(c,'#182b3d',[0,486,520,496,373,516,0,534]);
    polygon(c,'#162734',[815,574,W,535,W,H,985,H]);
    for(let i=0;i<13;i++) {
      const y=574+i*18;
      polygon(c,'#73696777',[816+i*14,y,W,y-39,W,y-36,816+i*14,y+5]);
    }
    c.fillStyle='#182a36';
    c.fillRect(927,285,17,357);
    c.fillRect(922,568,28,79);
    polygon(c,'#172831',[882,245,936,201,991,245,977,254,894,254]);
    oval(c,936,206,8,13,'#192937');
    polygon(c,'#23313b',[894,248,978,248,964,331,908,331]);
    polygon(c,'#ffdd83',[902,255,970,255,957,321,915,321]);
    c.fillStyle='#654b39';
    c.fillRect(933,250,5,78);
    wash(c,936,289,237,'#ffa454cc');
    wash(c,936,289,111,'#ffaf57');
    wash(c,936,289,49,'#ffefa6');
    reflection(903,544,32,222,'#ffac395b');
    wash(c,973,615,210,'#ffb36146');
    oval(c,644,623,127,10,'#172e43b5');
    polygon(c,'#13283d',[533,583,746,583,709,618,573,617]);
    polygon(c,'#9c7660',[526,578,748,578,754,586,531,586]);
    polygon(c,'#192d3f',[583,581,610,546,680,546,695,581]);
    c.fillStyle='#ffd28a';
    c.fillRect(612,556,16,17);
    c.fillRect(633,556,15,17);
    wash(c,625,563,70,'#ffb557ad');
    reflection(625,624,13,70,'#ffba4a69');
    // 靠窗的一枝垂叶。
    for(let i=0;i<18;i++) {
      const x0=between(-35,502), y0=between(-55,5), len=between(110,325)-x0*.17;
      for(let j=0;j<44;j++) {
        const t=j/43, x=x0+t*len*.23+sin(t*5+i)*14, y=y0+t*len;
        oval(c,x,y,2,5,'#101e2f9c');
        if(j%3===0) oval(c,x+(j%2?10:-10),y,between(6,16),between(13,32),j%2?'#1a3439e0':'#0f2232c4',j%2?-.7:.52);
      }
    }
    for(let i=0;i<145;i++) {
      const x=random()*W, y=between(309,568), radius=between(3,27);
      const warm=random()>.4;
      wash(c,x,y,radius*2,warm?'#ffd67f3b':'#bbf6ff24');
      oval(c,x,y,radius,radius,warm?'#ffe3a42e':'#bcdcff22');
    }
    for(let i=0;i<1200;i++) {
      const x=random()*W,y=random()*H;
      polygon(c,'#d2effb27',[x,y,x+1.2,y,x-7,y+between(13,58)]);
    }
  }
  // 用缩小再重采样的方式散焦，兼容没有 Canvas filter 的浏览器。
  function soften(c,source,factor) {
    const tiny=layer(Math.ceil(W/factor),Math.ceil(H/factor));
    tiny.imageSmoothingQuality='high';
    tiny.drawImage(source,0,0,tiny.canvas.width,tiny.canvas.height);
    c.drawImage(tiny.canvas,0,0,W,H);
  }
  function grain(c,amount) {
    const pixels=c.getImageData(0,0,W,H);
    for(let i=0;i<pixels.data.length;i+=4) {
      const shade=(random()-.5)*amount;
      for(let k=i;k<i+3;k++) pixels.data[k]+=shade;
    }
    c.putImageData(pixels,0,0);
  }
  function beadSprite() {
    const b=layer(64,80);
    oval(b,31,45,23,30,'#14263248');
    oval(b,32,40,22,28,gradient(b,11,67,'#14233490','#1b293f45','#cfedfb50','#f8fdffcf'));
    oval(b,25,24,4,9,'#f4fffee8',.6);
    oval(b,43,57,4,3,'#f3fbffa1');
    return b.canvas;
  }
  const bead=beadSprite(), scene=layer(), mist=layer(), veil=layer();
  function prepare() {
    const raw=layer();
    landscape(raw);
    soften(scene,raw.canvas,5);
    grain(scene,12);
    soften(mist,raw.canvas,20);
    mist.fillStyle=gradient(mist,0,H,'#aed0de60','#d7ebe98e','#d9dfe976','#92aab32b');
    mist.fillRect(0,0,W,H);
    for(let i=0;i<120;i++) {
      wash(mist,random()*W,random()*H,between(40,320),i%2?'#edf6fd10':'#7b97ae0c');
    }
    wash(mist,935,286,188,'#ffb75dba');
    wash(mist,935,286,75,'#fff1ba');
    for(let i=0;i<12000;i++) {
      const x=random()*W,y=random()*H;
      const r=between(.2,1.6);
      oval(mist,x,y,r,r*1.4,i%2?'#f6ffff39':'#17243023');
    }
    grain(mist,20);
    for(let i=0;i<1350;i++) {
      const x=random()*W, y=random()*H, size=2+15*random()**4;
      for(const c of [scene,mist]) {
        c.globalAlpha=.68;
        c.drawImage(bead,x,y,size,size*1.2);
        c.globalAlpha=1;
      }
    }
    veil.drawImage(mist.canvas,0,0);
  }

  const drops=Array.from({length:47},()=>({
    x:random()*W,y:random()*H,size:between(10,31),speed:between(15,102),
    phase:between(0,2*PI),length:between(25,211)
  }));
  function rain(time,dt) {
    const xAt=(d,y)=>d.x+sin(y*.038+d.phase)*2+sin(y*.095)*.6;
    for(const d of drops) {
      const slip=Math.max(0,sin(time*1.65+d.phase));
      d.y+=d.speed*(.06+slip*slip)*dt;
      if(d.y>H+d.length) { d.y=-d.size; d.x=random()*W; }
      const w=d.size, h=w*(1.2+slip*.4);
      ctx.beginPath();
      for(let y=d.y-d.length;y<d.y;y+=5) ctx.lineTo(xAt(d,y),y);
      ctx.strokeStyle=gradient(ctx,d.y-d.length,d.y,'#1e384800','#1e38481c','#1e384842');
      ctx.lineWidth=w*.44;
      ctx.stroke();
      ctx.strokeStyle='#ecf9ff32';
      ctx.lineWidth=1;
      ctx.stroke();
      ctx.drawImage(bead,xAt(d,d.y)-w*.5,d.y-h*.5,w,h);
    }
  }
  let last=0,frame=0,clearTime=null,pen=null;
  function refill() {
    veil.drawImage(mist.canvas,0,0);
    clearTime=null;
  }
  // 按绝对时间覆盖雾层，避免低透明度在逐帧舍入后残留笔迹。
  // 再次落笔时先把当下的雾量合入画布，旧笔画不会突然重现。
  function diffuse(c,now) {
    if(clearTime===null || now<clearTime+3500) return;
    const fraction=Math.min(1,(now-clearTime-3500)/12000);
    c.globalAlpha=1-(1-fraction)**4;
    c.drawImage(mist.canvas,0,0);
    c.globalAlpha=1;
  }
  function paint(now) {
    const elapsed=Math.max(0,(now-last)/1000);
    last=now;
    if(clearTime!==null && !pen && now>=clearTime+15500) refill();
    if(clearTime!==null) ctx.drawImage(scene.canvas,0,0);
    ctx.drawImage(veil.canvas,0,0);
    if(!pen) diffuse(ctx,now);
    rain(reduced.matches?0:now/1000,reduced.matches?0:Math.min(.09,elapsed));
  }
  function loop(now) {
    frame=0;
    if(document.hidden) return;
    if(now-last>=40) paint(now);
    if(!reduced.matches || clearTime!==null) frame=requestAnimationFrame(loop);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    paint(performance.now());
    frame=requestAnimationFrame(loop);
  }
  function wipe(start,end) {
    veil.save();
    veil.globalCompositeOperation='destination-out';
    veil.lineCap='round';
    veil.beginPath();
    veil.moveTo(start.x,start.y);
    veil.lineTo(end.x+.05,end.y);
    for(const [width,alpha] of [[46,.2],[39,.43],[32,1]]) {
      veil.lineWidth=width;
      veil.globalAlpha=alpha;
      veil.stroke();
    }
    veil.restore();
    clearTime=performance.now();
    $('#hint').style.opacity=0;
    if(!frame) refresh();
  }
  function position(event) {
    const rect=canvas.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*W/rect.width,y:(event.clientY-rect.top)*H/rect.height,id:event.pointerId};
  }
  canvas.onpointerdown=e=>{
    if(pen || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    diffuse(veil,performance.now());
    pen=position(e);
    wipe(pen,pen);
  };
  canvas.onpointermove=e=>{
    if(pen?.id!==e.pointerId) return;
    const next=position(e);
    wipe(pen,next);
    pen=next;
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(pen?.id!==e.pointerId) return;
    pen=null;
    clearTime=performance.now();
  };
  let cursor={x:W/2,y:H/2};
  canvas.onkeydown=e=>{
    const move={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];
    if(!move) return;
    e.preventDefault();
    diffuse(veil,performance.now());
    const point={x:Math.min(W,Math.max(0,cursor.x+move[0])),y:Math.min(H,Math.max(0,cursor.y+move[1]))};
    wipe(cursor,point);
    cursor=point;
  };
  $('#clear').onclick=()=>{
    $('#hint').style.opacity=0;
    veil.clearRect(0,0,W,H);
    clearTime=performance.now();
    refresh();
  };
  $('#fog').onclick=()=>{
    refill();
    refresh();
  };
  $('#postcard').onclick=()=>{
    paint(performance.now());
    const date=new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'});
    exportHealingCard({
      filename:'心尖儿-今日雨窗明信片',kicker:'雨声馆',title:'今日雨窗明信片',
      subtitle:date,accent:'#7893a1',artHeight:395,
      art:(c,x,y,w,h)=>c.drawImage(canvas,x,y,w,h),
      quote:'窗外有雨，远处有一盏灯。'
    });
  };
  prepare();
  refresh();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {
      cancelAnimationFrame(frame);
      frame=0;
      pen=null;
    } else refresh();
  });
  window.addEventListener('pagehide',()=>{
    pen=null;
    refill();
    paint(performance.now());
  });
  reduced.addEventListener?.('change',refresh);
})();
