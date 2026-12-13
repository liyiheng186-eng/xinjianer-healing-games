// 景物用 640 × 600 画纸坐标。底图只在天气或天空变化时重绘，沙纹单独缓存。
window.IslandScene = (() => {
  'use strict';
  const W = 640, H = 600, tau = Math.PI * 2;
  const moods = [
    // 天顶、天际、水面、深水、浅滩、沙心、沙岸、山、日月
    ['#98d5df','#fff1cc','#a2d7cd','#4aadaf','#b6efdc','#fff0ca','#eabd89','#609598','#ffe094'],
    ['#b1a7cc','#ffce92','#e5ada1','#716f97','#f7cab0','#ffe1b9','#d58c70','#986a84','#fff3ac'],
    ['#7f9eaf','#dce3dd','#8cbbb9','#537f8c','#b4d5cb','#e4d8bf','#b8a690','#577785','#dce9e4'],
    ['#172747','#645c86','#47567f','#102f51','#539593','#b7ac9f','#837684','#243254','#fff1be']
  ];
  const maxItems=80, maxStrokes=200, maxLength=3000;
  // 只接受本页产生的有限坐标和颜色。快照分日存放，平时画沙只写一份草稿。
  function valid(s) {
    const between=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
    return s && Number.isInteger(s.weather) && !!moods[s.weather] && (s.sky===null||typeof s.sky==='string' && /^#[\da-f]{6}$/i.test(s.sky)) &&
      Array.isArray(s.items) && s.items.length<=maxItems && s.items.every(i=>
        i && Number.isInteger(i.id) && !!IslandArt.names[i.id] && between(i.x,0,W) && between(i.y,0,H) &&
        between(i.size,46,208) && between(i.angle,0,360)) &&
      Array.isArray(s.strokes) && s.strokes.length<=maxStrokes && s.strokes.every(t=>
        t && typeof t.road==='boolean' && Array.isArray(t.points) && t.points.length>=2 &&
        t.points.length<=maxLength && !(t.points.length%2) && t.points.every(n=>between(n,-W,W*2)));
  }
  const shore = new Path2D('M52 279 C78 225 137 214 180 176 C228 132 271 135 329 153 C396 174 426 135 494 177 C544 209 531 238 575 287 C637 353 588 425 544 451 C509 471 488 526 424 539 C364 552 330 528 266 541 C192 557 121 519 105 474 C84 417 44 425 34 362 C29 329 35 309 52 279 Z');
  function random(seed) {
    return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
  }
  function buffer(width=W*2, height=H*2) {
    const el=document.createElement('canvas');
    el.width=width;
    el.height=height;
    return el;
  }
  function oval(c,x,y,w,h,fill,rotation=0) {
    c.beginPath();
    c.ellipse(x,y,w,h,rotation,0,tau);
    c.fillStyle=fill;
    c.fill();
  }
  function wash(c,x,y,w,h,color) {
    c.save();
    c.translate(x,y);
    c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  function gradient(c,top,bottom,a,b) {
    const g=c.createLinearGradient(0,top,0,bottom);
    g.addColorStop(0,a); g.addColorStop(1,b);
    return g;
  }
  function line(c,path,color,width=1) {
    c.lineWidth=width;
    c.strokeStyle=color;
    c.stroke(path);
  }
  function glint(c,x,y,r,alpha) {
    c.save();
    c.translate(x,y);
    c.scale(r,r);
    c.globalAlpha=alpha;
    c.fillStyle='#fffee1';
    c.fill(new Path2D('M0 -1 Q.07 -.09 .77 0 Q.07 .08 0 1 Q-.07 .1 -.77 0 Q-.07 -.09 0 -1'));
    c.restore();
  }
  function distant(c,colors,weather,sky,rnd) {
    const [top,horizon,sea,deep,,,,hill,sun]=colors;
    const dark=weather===3, rain=weather===2;
    c.fillStyle=gradient(c,0,112,sky||top,horizon);
    c.fillRect(0,0,W,112);
    c.fillStyle=gradient(c,110,H,sea,deep);
    c.fillRect(0,110,W,H-110);
    if (dark) {
      for(let i=0;i<100;i++) oval(c,rnd()*W,rnd()*100,rnd()*1.25+.25,1,'#fffee5b0');
      for(let i=0;i<9;i++) glint(c,rnd()*W,rnd()*91,rnd()*4+2,.94);
    }
    const x=weather===1?430:467, y=weather===1?83:54;
    if (!rain) {
      wash(c,x,y,135,128,sun+'bd');
      oval(c,x,y,weather===1?29:24,weather===1?29:24,sun);
      wash(c,x-3,y-4,26,24,'#fffefab5');
      for(let i=0;i<85;i++) {
        const t=rnd();
        oval(c,x+(rnd()-.5)*(32+145*t),110+t*78,1+rnd()*16,.4+rnd(),sun+'91');
      }
    }
    for(let i=0;i<14;i++) {
      const cx=rnd()*700, cy=8+rnd()*86;
      for(let j=0;j<9;j++) wash(c,cx+rnd()*100-50,cy+rnd()*13,30+rnd()*78,4+rnd()*15,dark?'#acc8fc0b':'#fffdf337');
    }
    // 远山分层罩染，留出中央一片反光。
    for(let layer=0;layer<3;layer++) {
      c.save();
      c.globalAlpha=.18+.15*layer;
      c.fillStyle=hill;
      c.beginPath(); c.moveTo(0,112);
      for(let i=0;i<=W;i+=2) {
        const rise=Math.abs(i-390)/360;
        const ridge=62+18*Math.sin(i*.024+layer)+11*Math.cos(.051*i+layer*2)+rnd()*6;
        c.lineTo(i,112-(rise*ridge*(1-layer*.3))+layer*4);
      }
      c.lineTo(W,112+layer*2);
      c.closePath(); c.fill(); c.restore();
    }
    wash(c,380,112,460,20,horizon+'8a');
    for(let i=0;i<4;i++) {
      c.save(); c.translate(237+32*i,53-13*Math.sin(i)+rnd()*8);
      const size=.46+rnd()*.45;
      c.scale(size,size);
      line(c,new Path2D('M-11 -4 Q-4 -5 0 2 Q3 -6 12 -7'),dark?'#efdfaabd':'#345662ae',2);
      c.restore();
    }
    for(let i=0;i<500;i++){
      const cy=115+rnd()*(H-115);
      oval(c,rnd()*W,cy,2+rnd()*23,.25+rnd()*1.45,i%4?'#ffffff32':deep+'59',rnd()*.13-.065);
    }
  }

  function shell(c,x,y,scale,angle) {
    c.save();
    c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
    c.fillStyle='#92604644';
    c.fill(new Path2D('M0 7 Q-18 -5 -6 -9 Q2 -12 10 -6 Q13 0 0 7'));
    c.fillStyle=gradient(c,-11,6,'#fff6dd','#ecad87');
    c.fill(new Path2D('M-1 6 Q-15 -1 -9 -6 Q-9 -10 -5 -9 Q-3 -13 0 -10 Q4 -12 5 -9 Q10 -9 9 -5 Q12 -1 1 6Z'));
    for(let i=-2;i<=2;i++) line(c,new Path2D('M0 5 L'+i*4+' '+(-9+Math.abs(i)*2)),'#b86f515d',.95);
    c.restore();
  }
  function grain(c,rnd) {
    const tile=buffer(257,257), ctx=tile.getContext('2d'), img=ctx.createImageData(tile.width,tile.height);
    for (let i=0;i<img.data.length;i+=4) {
      const light=rnd()>.45;
      img.data[i]=light?255:60; img.data[i+1]=light?251:46; img.data[i+2]=light?235:34;
      img.data[i+3]=rnd()*29;
    }
    ctx.putImageData(img,0,0);
    c.save(); c.scale(.72,.72);
    c.fillStyle=c.createPattern(tile,'repeat');
    c.fillRect(0,0,W/.72,H/.72);
    c.restore();
  }
  function landscape(c,scene) {
    const colors=moods[scene.weather], rnd=random(851), dark=scene.weather===3;
    const [,,sea,deep,shallow,center,rim]=colors;
    distant(c,colors,scene.weather,scene.sky,rnd);
    c.lineCap='round';
    // 浅水、碎浪与潮湿的沙岸
    for(let i=0;i<130;i++) wash(c,rnd()*W,115+rnd()*490,15+rnd()*75,5+rnd()*40,i%3?deep+'34':shallow+'b0');
    for(const [width,opacity] of [[94,'33'],[73,'54'],[50,'98'],[27,'c0']]) line(c,shore,shallow+opacity,width);
    c.save(); c.setLineDash([48,37,43,13,1,23]);
    line(c,shore,'#fffee741',43);
    c.restore();
    c.save(); c.translate(1,6); line(c,shore,deep+'92',11); c.restore();
    c.lineWidth=49;
    for(let i=0;i<1150;i++) {
      const x=rnd()*W,y=120+rnd()*480;
      if(c.isPointInPath(shore,x*2,y*2)) continue;
      const foam=c.isPointInStroke(shore,x*2,y*2);
      oval(c,x,y,1+rnd()*(foam?10:8),.45+rnd()*1.85,foam?'#fffdeaa0':sea+'80',rnd()*.5-.25);
    }
    const beach=c.createRadialGradient(300,337,40,320,357,280);
    beach.addColorStop(0,center);
    beach.addColorStop(.69,center);
    beach.addColorStop(1,rim);
    c.fillStyle=beach; c.fill(shore);
    line(c,shore,dark?'#d2f4e099':'#fffee6dc',5.5);
    c.save(); c.clip(shore);
    line(c,shore,rim+'80',38);
    line(c,shore,rim+'8f',13);
    for(let i=0;i<250;i++) wash(c,rnd()*W,rnd()*H,8+rnd()*90,4+rnd()*75,i%5?rim+'28':'#fffce453');
    for(let i=0;i<6900;i++) {
      const x=rnd()*W, y=140+rnd()*410, r=.15+rnd()**4*1.4;
      oval(c,x,y,r,r*.74,i%3===0?'#fffada9b':'#b96c342e');
    }
    c.lineWidth=56;
    for(let i=0;i<1700;i++) {
      const x=rnd()*W, y=140+rnd()*410;
      if(!c.isPointInStroke(shore,x*2,y*2)) continue;
      const r=.35+rnd()**3*3.8;
      oval(c,x,y,r,r*.7,'#8444234a');
      oval(c,x-.2*r,y-.5*r,r*.9,r*.57,i%2?'#fff6d6ae':'#c7895660');
    }
    shell(c,140,492,.92,-.69); shell(c,541,427,.69,.66); shell(c,81,260,.64,.31);
    if(dark) { c.fillStyle='#26365838'; c.fill(shore); }
    c.restore();
    grain(c,rnd);
  }
  // 将笔迹的切线转为法线，沿法线排开沙耙齿；二次曲线消除触控采样折角。
  function groove(c,stroke,night) {
    const {points,road}=stroke;
    if(!points.length) return;
    const normals=[];
    for(let i=0;i<points.length;i+=2) {
      const a=Math.max(0,i-4), b=Math.min(points.length-2,i+4);
      const dx=points[b]-points[a], dy=points[b+1]-points[a+1];
      const len=Math.hypot(dx,dy)||1;
      normals.push(-dy/len,dx/len);
    }
    c.save(); c.clip(shore); c.lineJoin=c.lineCap='round';
    const shade=night?'#3d344f':'#9e5f34', light=night?'#e4d5c4':'#fffee7';
    for(const offset of road?[0]:[-12,-6,0,6,12]) {
      const path=new Path2D();
      if(points.length===2) {
        if(offset<0) continue;
        path.arc(points[0],points[1],road?2:offset+1,0,tau);
      } else {
        let x0=0,y0=0;
        for(let i=0;i<points.length;i+=2) {
          const x=points[i]+normals[i]*offset, y=points[i+1]+normals[i+1]*offset;
          if(!i) path.moveTo(x,y);
          else path.quadraticCurveTo(x0,y0,(x0+x)/2,(y0+y)/2);
          x0=x; y0=y;
        }
        path.lineTo(x0,y0);
      }
      c.save(); c.translate(.5,road?2.7:1.6);
      line(c,path,light+'d4',road?22:2.3);
      c.restore();
      line(c,path,shade+'26',road?23:3.9);
      line(c,path,shade+'50',road?19:1.95);
      if(road) line(c,path,light+'66',15);
    }
    c.restore();
  }
  function objects(c,items,night,selected) {
    for(const item of items) {
      const {id,x,y,size,angle}=item;
      c.save(); c.translate(x,y); c.scale(size/100,size/100);
      if(![3,10,14].includes(id)) wash(c,5,34,52,12,night?'#19253a98':'#7b4d3273');
      c.rotate(angle*Math.PI/180);
      IslandArt.draw(c,id,night);
      c.restore();
      if(selected===item) {
        const ring=new Path2D(); ring.arc(x,y,size*.57+4,0,tau);
        c.save(); c.setLineDash([7,6]);
        line(c,ring,'#fffde4ef',4); line(c,ring,'#416957',2); c.restore();
      }
    }
  }
  function air(c,weather,t) {
    const rnd=random(191);
    if(weather===2) {
      c.save();
      c.lineCap='round';
      c.strokeStyle='#f1f9fff0';
      for(let i=0;i<135;i++) {
        const k=rnd(), x=(rnd()*W-t*.042+W*10000)%W, y=(rnd()*H+t*(.21+.22*k))%H;
        c.globalAlpha=.25+.36*k;
        c.beginPath(); c.moveTo(x,y); c.lineTo(x-2.5,y+6+13*k);
        c.lineWidth=.65+k; c.stroke();
      }
      c.restore();
    } else {
      for(let i=0;i<32;i++) {
        const x=rnd()*W, y=(weather===3 && i%2)?rnd()*90:116+rnd()*480;
        const alpha=.48+.46*Math.sin(t*.0024+i*71);
        if(y<100||!inside(x,y)) glint(c,x,y,1.7+6*alpha,alpha);
      }
    }
  }
  const hit=buffer(1,1).getContext('2d');
  const inside=(x,y)=>hit.isPointInPath(shore,x,y);
  let base, sand, bg, marks, key;
  function settle(stroke,night) {
    groove(marks,stroke,night);
  }
  function prepare(scene) {
    // 首页只有翻到快照时才需要这两张高清底图。
    if(!base) {
      base=buffer(); sand=buffer();
      bg=base.getContext('2d'); marks=sand.getContext('2d');
      bg.scale(2,2); marks.scale(2,2);
    }
    const next=scene.weather+':'+scene.sky;
    if(next!==key) { landscape(bg,scene); key=next; }
    marks.clearRect(0,0,W,H);
    for(const stroke of scene.strokes) settle(stroke,scene.weather===3);
  }
  function paint(c,scene,time,current,selected) {
    c.save();
    // 明信片上的画幅小于整张卡，限制雨丝、星光和旋转物件的绘制范围。
    c.beginPath();
    c.rect(0,0,W,H);
    c.clip();
    c.drawImage(base,0,0,W,H);
    c.drawImage(sand,0,0,W,H);
    if(current) groove(c,current,scene.weather===3);
    objects(c,scene.items,scene.weather===3,selected);
    air(c,scene.weather,time);
    c.restore();
  }
  return {W,H,valid,maxItems,maxStrokes,maxLength,inside,prepare,settle,paint};
})();
