// 坐标以 960 × 800 的画纸为准。取景器和冲印用同一个时刻、同一组画笔。
const Lakeside = (() => {
  'use strict';
  const {sin,cos,PI} = Math;
  const mix = (a,b,k) => a+(b-a)*k;
  let seed, ctx;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pick = list => list[Math.floor(random()*list.length)];
  function layer(width,height) {
    const canvas = document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    return canvas;
  }
  function gradient(top,bottom,...colors) {
    const paint=ctx.createLinearGradient(0,top,0,bottom);
    colors.forEach((color,i)=>paint.addColorStop(i/(colors.length-1),color));
    return paint;
  }
  function glow(x,y,r,color) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color.slice(0,7)+'00');
    rect(x-r,y-r,r*2,r*2,g);
  }
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function oval(x,y,a,b,color,angle=0) {
    ctx.beginPath();
    ctx.ellipse(x,y,a,b,angle,0,2*PI);
    ctx.fillStyle=color;
    ctx.fill();
  }
  function path(d,fill,stroke,width=1) {
    const p=new Path2D(d);
    if(fill) {
      ctx.fillStyle=fill;
      ctx.fill(p);
    }
    if(stroke) {
      ctx.strokeStyle=stroke;
      ctx.lineWidth=width;
      ctx.stroke(p);
    }
  }
  function line(d,color,width) { path(d,null,color,width); }
  function at(x,y,s,angle,draw) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(s,s);
    draw();
    ctx.restore();
  }
  function paper() {
    seed=405;
    const sheet=layer(960,800), c=sheet.getContext('2d'), pixels=c.createImageData(960,800);
    for(let i=0;i<pixels.data.length;i+=4) {
      const tone=random()>.53?255:8;
      pixels.data[i]=tone;
      pixels.data[i+1]=tone*.97;
      pixels.data[i+2]=tone*.9;
      pixels.data[i+3]=random()*24;
    }
    c.putImageData(pixels,0,0);
    return sheet;
  }
  const fiber=paper();

  // 远景用同一颗种子晕染两次，暮色和夜景的屋脊、倒影能精确重合。
  function mountain(base,depth,hue,shadow) {
    const ridge=[];
    let d='M-8 410';
    const phase=random()*6;
    let noise=0;
    for(let x=-8;x<980;x+=4) {
      noise=noise*.92+random()*4-2;
      const y=base+depth*(sin(x/135+phase)+.4*sin(x/62+phase)+.14*sin(x/27))+noise;
      ridge.push([x,y]);
      d+=' L'+x+' '+y;
    }
    path(d+'V410Z',gradient(base-depth*1.4,410,hue,hue+'24'));
    for(const [x,y] of ridge) {
      for(let i=0;i<5;i++) oval(x+random()*8,y+random()*42,random()*20,random()*14,shadow+'11',random());
    }
  }
  function pine(x,y,h,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(h,h);
    path('M0 -1L.1 -.66 .065 -.68 .15 -.45 .1 -.47 .2 -.17 .14 -.21 .23 0H-.21L-.13 -.23 -.19 -.19 -.08 -.49 -.14 -.47 -.05 -.71 -.095 -.66Z',color);
    ctx.restore();
  }
  function cottage(x,y,s,night,hue) {
    at(x,y,s,0,()=>{
      const edge=night?'#273452':'#85615599';
      const wall=night?'#536082':hue;
      rect(-23,-86,10,40,edge);
      path('M-50 0V-52L-2 -88 48 -53V0Z',gradient(-84,0,wall,night?'#394969':'#cb9180'),edge);
      path('M-72 0V-54L-48 -54V0Z',night?'#32415d':'#c18a78');
      path('M-82 -51L-35 -92 -3 -92 57 -48 47 -47 -3 -84 -43 -48Z',night?'#263555':'#875664',edge,2);
      line('M-80 -52L-35 -92 -4 -92 55 -49',night?'#c9bed380':'#ffe4bbbd',2);
      for(let i=-68;i<=-42;i+=7) line('M'+i+' -56l38 -32','#ffe2bf36',1.2);
      for(const px of [-32,15]) {
        for(const py of [-44,-20]) {
          rect(px-2,py-2,18,21,edge);
          rect(px,py,14,17,night?'#222f49':'#594c5d');
          rect(px-4,py+17,22,2,wall);
        }
      }
      oval(-2,-60,7,7,edge);
      line('M-7 -1v-25H6v25',edge,3);
      rect(-5,-25,10,25,edge);
    });
  }
  const homes=[[40,392,.96],[147,399,1.32],[255,385,.7],[405,396,1.08],
    [495,390,.69],[573,396,.9],[648,386,.65],[730,388,.58],[859,399,1.15],[955,387,.95]];
  function town(night) {
    for(let i=0;i<80;i++) pine(random()*960,392,25+90*random(),night?'#283b59aa':'#666778a8');
    at(321,383,1,0,()=>{
      const color=night?'#35405f':'#c2897a';
      const deep=night?'#1c2b4b':'#684861';
      rect(-26,-130,52,139,color);
      rect(-26,-130,10,139,deep);
      path('M-37 -127L-14 -167 0 -225 13 -169 38 -127Z',deep);
      path('M-18 -129L-4 -167 0 -222 2 -167 17 -129Z','#e7cda54d');
      rect(-32,-125,64,4,deep);
      for(const x of [-14,0,14]) {
        rect(x-4,-111,8,25,deep);
        oval(x,-111,4,4,deep);
      }
      oval(0,-60,16,16,deep);
      oval(0,-60,13,13,'#ffe1a4');
      line('M0 -70v10l8 2',deep,2);
      line('M0 -217v-24',deep,2);
      path('M1 -236 Q12 -242 24 -232 Q13 -232 0 -227Z','#d97558');
    });
    for(const [i,house] of homes.entries()) cottage(...house,night,['#f5ccaa','#f2b888','#ead0c5'][i%3]);
    for(const x of [85,223,266,361,458,525,615,690,774,816,933]) {
      pine(x,402,42+random()*80,night?'#213450':'#414e60');
      pine(x+12,405,25+random()*62,night?'#253953':'#545565');
    }
    path('M0 389Q80 400 160 396T390 397T710 392T960 387V410H0Z',night?'#253451':'#57465a');
  }
  function background(time) {
    seed=96047;
    const day=time===0, night=time===2;
    const sheet=layer(1440,1200);
    ctx=sheet.getContext('2d');
    ctx.scale(1.5,1.5);
    const skies=[['#b8dbdf','#ffefd1','#ffce9c'],['#7776a3','#ffaf8c','#ffe7a1'],['#15234a','#354b7c','#947a98']];
    rect(0,0,960,410,gradient(0,408,...skies[time]));
    // 多重薄云，保留纸面水痕。
    for(let i=0;i<33;i++) {
      const x=random()*960,y=random()*293;
      for(let j=0;j<15;j++) oval(x+random()*185-95,y+random()*30-15,random()*90,3+random()*14,night?'#f0e0dc03':'#fff5dd0e',-.06);
    }
    if(day) {
      glow(240,197,155,'#fff1bcef');
      oval(240,197,43,43,'#f7ac71');
      oval(238,195,42,42,gradient(160,230,'#ffc586','#ffe5a9'));
    } else {
      if(night) {
        for(let i=0;i<310;i++) {
          const x=random()*960,y=random()*280,r=.28+random()**3*1.7;
          oval(x,y,r,r,'#fff7d8a8');
        }
      }
      glow(627,198,129,night?'#fff4c55e':'#ffc89569');
      path('M633 153A46 46 0 1 0 666 220A47 47 0 0 1 633 153',night?'#fff4bf':'#ffefd6c9');
    }
    seed=3721;
    mountain(263,52,['#7f9fab','#926e89','#454f73'][time],'#f5eeeb');
    mountain(295,41,['#83a99b','#8e6172','#425579'][time],'#394d61');
    mountain(349,28,['#6f9982','#846373','#334562'][time],'#fdf6cb');
    if(day) {
      for(let i=0;i<130;i++) {
        const x=random()*980-10;
        oval(x,389+sin(x*.04)*9,9+random()*30,6+random()*23,pick(['#65877488','#c4ba738a','#78968a91','#4f817699']));
      }
      for(const [x,y,s] of [[64,386,.28],[105,385,.32],[365,398,.4],[412,393,.3],[459,395,.22],[482,398,.31],[856,390,.39]]) {
        cottage(x,y,s,false,'#ffe9bd');
        pine(x-23,y,35+random()*28,'#557b6f');
      }
      rect(0,397,960,14,'#b5b077b8');
    } else town(night);
    const lake=[['#b2caba','#7cb6ba','#9ac6ba'],['#efa18c','#826f92','#46577a'],['#586695','#344678','#172b52']];
    rect(0,410,960,390,gradient(410,790,...lake[time]));
    ctx.globalAlpha=day ? .38 : .53;
    for(let i=0;i<135;i+=2) {
      // 将刚画好的岸线切成不齐的细条，向水下镜像扩散。
      const shift=(random()-.5)*(2+i*.32);
      ctx.drawImage(sheet,0,(408-i)*1.5,1440,3.2,shift,410+i*.83,960,2);
    }
    ctx.globalAlpha=1;
    for(let i=0;i<1200;i++) {
      const x=random()*960,y=410+random()*402;
      oval(x,y,1+random()**2*62,random()*2,random()>.42?'#fff4dc30':'#273b6424',random()*.055-.03);
    }
    if(day) {
      glow(248,486,185,'#ffebbb98');
      for(let i=0;i<150;i++) {
        const x=242+(random()-.5)*(50+random()*230);
        oval(x,409+random()*320,4+random()*26,random()*2.7,'#fffad4af');
      }
      meadow();
    } else dock(night);
    return sheet;
  }

  function daisy(x,y,r,color) {
    for(let i=0;i<8;i++) {
      const a=(i+random()*.38)*PI/4;
      oval(x+r*.54*cos(a),y+r*.43*sin(a),r*(.42+random()*.17),r*.24,color,a);
    }
    oval(x,y,r*.32,r*.25,'#bf7936');
    oval(x-r*.06,y-r*.08,r*.2,r*.15,'#ffcf5e');
  }
  function meadow() {
    path('M155 800Q293 757 403 660T695 566Q851 521 960 442V800Z',gradient(505,799,'#c6b56b','#e6c983','#819366'),'#f4d38c',10);
    for(let i=0;i<1250;i++) {
      const x=168+random()*830, y=795-(x-170)*.423+random()*345+16*sin(x/70);
      if(y>848) continue;
      const h=6+random()**2*90, sway=10+random()*34;
      const green=pick(['#d4ce83','#928f4b','#536f51','#cfa859','#798b59','#edcc84']);
      oval(x,y,5+random()*45,3+random()*16,green+'55',-.32);
      line('M'+x+' '+y+'q-5 -'+h*.56+' -'+sway+' -'+h,green,1+random());
      oval(x-sway*.44,y-h*.52,2+random()*2,7+random()*7,green+'dc',-.75);
      if(random()<.12) daisy(x-sway,y-h,3+random()*12,pick(['#ffefe0','#fffae5','#f49965','#f7ac69']));
    }
    // 岸边大树与逆光叶片。
    path('M905 563Q956 394 917 235Q901 105 692 67L600 24Q863 48 896 113L843 -10H960V543Z',
      gradient(0,581,'#887057','#644f40','#99784f'));
    path('M905 564Q953 383 912 211Q930 225 940 285T924 554Z','#efd68480');
    for(let i=0;i<20;i++) {
      line('M960 '+(300+random()*125)+'Q880 '+(random()*136)+' '+(500+random()*385)+' '+(random()*116),'#80613e',random()*7);
    }
    for(let i=0;i<105;i++) {
      const x=456+random()*560,y=random()*170-70+(x-470)*.21;
      const green=pick(['#dabf68','#b9b456','#788948','#9da465','#678551','#e7cf6e']);
      oval(x,y,42,30,green+'55',-.35);
      for(let j=0;j<19;j++) {
        const dx=x+random()*90-45,dy=y+random()*54-27,a=random()*2-.6;
        oval(dx,dy,7+random()*13,5+random()*5,green+'af',a);
        if(j%4===0) line('M'+dx+' '+dy+'l'+(-11*cos(a))+' '+(-11*sin(a)),'#f6e5ab84',1.4);
      }
    }
  }
  function dock(night) {
    const deep=night?'#132243':'#392e49';
    path('M580 663 L960 595 V800H649Z',gradient(619,800,night?'#595b79':'#9a6c61',deep),deep,3);
    for(let i=0;i<11;i++) {
      const x=590+i*39, y=664-i*7;
      line('M'+x+' '+y+'l70 134',deep,3);
      for(let j=0;j<8;j++) {
        const k=random()*.86;
        line('M'+(x+random()*32+k*70)+' '+(y+k*132)+'l13 25','#ffdab42e',1);
      }
    }
    path('M580 663L649 800H605L559 687Z',deep);
    for(const [x,y] of [[589,649],[928,587],[667,782]]) {
      rect(x-10,y-64,20,100,deep);
      oval(x,y-65,10,4,night?'#756986':'#c78560');
      rect(x-12,y-52,24,9,night?'#a9937f':'#d7b58c');
    }
    line('M590 600Q590 749 667 733',deep,6);
    line('M590 597Q590 746 667 730','#b490796e',2);
    // 晚归的人从水面上也能看见的码头灯。
    at(785,320,1,0,()=>{
      oval(0,347,55,9,'#251d384a');
      path('M-6 2L-11 295 -23 319 -23 335H23V319L11 295 6 2Z',deep);
      rect(-26,334,52,9,deep);
      rect(-14,43,28,12,deep);
      line('M-5 61V290L-16 318','#dcac816b',2.5);
      path('M-36 -66H36L23 9H-23Z',night?'#a68166':'#f1b480',deep,6);
      path('M-47 -67L-10 -91 0 -110 10 -91 47 -67Z',deep);
      oval(0,-108,6,7,deep);
      rect(-28,10,56,9,deep);
      line('M-10 -63L-7 8M10 -63L7 8',deep,4);
      line('M-2 90Q-76 81 -60 39C-53 20 -30 42 -47 51M2 90Q76 81 60 39C53 20 30 42 47 51',deep,6);
    });
    for(let i=0;i<140;i++) {
      const x=random()*218-30,y=840+random()*100-x*.43,h=20+random()*140;
      const color=pick([deep,'#484060','#364268']);
      line('M'+x+' '+y+'q7 -'+h*.51+' -23 -'+h,color,2+random()*3);
      if(i%4===1) oval(x-23,y-h,4,20,'#875b55',-.46);
    }
  }

  function straw(x,y,angle,t) {
    at(x,y,1,angle,()=>{
      const wave=sin(t*3)*10;
      path('M28 -9Q66 -5 82 -24T142 '+(wave-31)+'L133 '+(wave-21)+'Q108 -39 85 -14T27 -1Z','#d77553');
      path('M28 -8Q68 14 95 -7T150 '+(wave-7)+'L141 '+(wave+2)+'Q120 -10 98 4T25 0Z','#ed9b69');
      oval(0,2,77,20,'#a56237');
      oval(0,0,77,20,gradient(-19,19,'#e6ab56','#ffe7a5','#d98938'));
      for(let i=0;i<6;i++) {
        ctx.beginPath();
        ctx.ellipse(0,0,44+i*6,11+i*1.4,0,0,PI);
        ctx.strokeStyle='#fef1bca8';
        ctx.lineWidth=1.3;
        ctx.stroke();
      }
      path('M-43 0Q-43 -53 -6 -52Q39 -56 43 0Q-3 20 -43 0Z',gradient(-52,8,'#f9dc8b','#e5a242'),'#b07243',1.2);
      for(let i=0;i<6;i++) line('M-'+(22+i*3)+' '+(-46+i*5)+'q'+(21+i*3)+' 11 '+(45+i*6)+' 0','#b67e4077',1.2);
      path('M-42 -17Q0 2 41 -15L43 -3Q0 13 -42 -4Z','#cb6146');
      path('M40 -8Q17 -33 17 -14Q17 -2 39 -7Q63 8 63 -8T40 -8Z','#f59162','#ae5639',1.5);
      oval(39,-8,6,7,'#c9583a');
      line('M-30 -27Q-24 -44 -8 -45','#ffe6a0',4);
    });
  }
  function newspaper(x,y,fold,angle) {
    at(x,y,1,angle,()=>{
      const ink='#827e72', paper='#fff5de';
      if(fold<.5) {
        ctx.scale(1,1-fold*.7);
        path('M-53 -38L-2 -34 53 -38 49 21 0 27 -57 20Z',paper,ink,1.8);
        rect(-45,-30,34,6,ink);
        rect(6,-29,17,18,'#778f91');
        for(let i=0;i<7;i++) {
          rect(-44,-19+i*5,35,2,'#95978c');
          rect(i<3?28:7,-22+i*5,i<3?16:36,2,'#958c7f');
        }
        line('M-2 -33L0 25',ink,2);
      } else {
        ctx.scale(1,.62+.38*fold);
        path('M-54 14L0 -45 55 14Z',paper,ink,2);
        path('M0 -44L5 14 54 14Z','#ced2c8',ink,1.3);
        for(let i=0;i<6;i++) {
          const n=i*5+7;
          line('M-'+n+' '+(-29+i*6)+'h'+(n-4),'#848e8c',1.7);
          line('M9 '+(-29+i*6)+'h'+(n-5),'#889792',1.7);
        }
        path('M-63 7L62 7 53 25H-51Z',paper,ink,1.9);
        line('M-48 15H-21M17 14H46M-44 19H-25M17 18H43','#928677',1.5);
        path('M0 21C-19 9 -3 5 0 13C5 5 20 10 0 21','#df7959');
      }
    });
  }
  function girl(t,act,p,gift) {
    const wind=sin(t*2.1)*6;
    at(714,389,1,0,()=>{
      // 白棉裙在草地铺开，衣褶分三次上色。
      const rim='#ae805e', skin='#f7bc91';
      oval(8,215,181,22,'#6353384d');
      path('M-88 154Q-118 220 -151 218C-183 230 -166 238 -130 233L-57 175Z',skin,rim,1);
      path('M-23 114Q-91 37 -129 117L-154 197Q-120 211 -91 193L-42 137Z','#fff4d8',rim,2);
      path('M-22 114Q-84 61 -117 133L-151 194Q-128 207 -105 188Z','#e2cbb0');
      path('M-16 112Q-97 137 -113 203Q-128 226 -154 219Q-136 243 -61 227Q-31 245 32 226C120 251 145 208 225 213Q193 194 166 192C117 178 57 142 37 108Z',
        gradient(112,233,'#d3b8a0','#fff9df','#fff6db'),rim,1.6);
      path('M17 110Q101 192 191 203Q110 191 65 183T39 193Q67 220 148 221C68 240 23 211 9 157Q6 205 -42 229Q-9 184 -9 146Q-62 187 -98 224Q-53 137 -11 123Z','#e0c5a880');
      for(let i=0;i<7;i++) {
        line('M'+(-16+i*8)+' 125q'+(i*14-54)+' 65 '+(i*47-114)+' '+(101-i*3),'#ae906656',2);
      }
      path('M-26 38Q-46 79 -24 116Q11 133 42 113L49 56Q20 11 -26 38Z','#fff2d3',rim,2);
      path('M-23 110Q7 123 42 105L42 119Q7 134 -23 119Z','#da9b72',rim);
      const armX=act===0?-81-p*47:act===1?mix(-128,-85,p):mix(-85,-126,p);
      const armY=act===0?38-59*p:act===1?mix(-21,80,p):mix(80,gift?44:15,p);
      // 前臂与手指跟着草帽、报纸和小船移动。
      const reach='M-43 65Q-88 78 '+armX+' '+armY;
      line(reach,rim,19);
      line(reach,skin,16);
      oval(armX-5,armY-3,14,10,skin,-.2);
      path('M-14 37Q-41 33 -61 65Q-60 92 -38 91Q-8 90 2 61Z','#fff8df',rim,1.5);
      line('M-57 59Q-58 86 -32 87M-44 50Q-38 64 -22 66M-14 94L-13 107','#dfc099',2.5);
      if(act===1 && p>.35) {
        const lift=(p-.35)/.65;
        at(-96,140-71*lift,lift,0,()=>newspaper(0,0,.48*lift,-.15));
      }
      if(act===2) {
        if(gift) newspaper(mix(-96,-148,p),mix(69,32,p),Math.min(1,.48+p),-.15+.15*p);
        else newspaper(mix(-96,72,p),mix(69,245,p),.48,-.15+.41*p);
      }
      oval(armX+1,armY+3,10,4,'#ffcb9e',-.24);
      path('M-35 -18Q-37 1 -44 10L-38 14Q-39 39 -21 35L-20 44 8 47 17 5 0 -23Z',skin,rim,1.3);
      line('M-37 5q4 4 8 1M-37 22q5 4 10 0','#744136',1.7);
      oval(-25,14,9,5,'#eb886799');
      const hair=gradient(-43,108,'#372f2b','#634334','#986446');
      path('M-39 -7C-48 -52 21 -59 37 -21C57 21 24 32 78 64Q92 75 106 '+(70+wind)+'Q100 91 82 86Q99 106 118 '+(94+wind)+'Q83 127 53 98C31 119 -9 62 -14 34Q-20 49 -9 64Q-33 46 -23 18Q-24 -11 -32 -13Z',hair,'#53362d',1.2);
      for(let i=0;i<10;i++) {
        line('M'+(i*4-14)+' -28C'+(i*3+5)+' 3 '+(i*5-41)+' 97 '+(i*9+39)+' '+(95-i*3+wind),
          i%3?'#eac08954':'#4a3129cd',1.5);
      }
      line('M-28 -9Q-20 23 -28 31T-24 65','#553529',1.6);
      path('M13 7Q-4 -5 -1 11T14 13Q30 30 27 12T13 7','#d77b56','#9a543d');
      oval(13,11,4,5,'#f7af74');
    });
  }
  function rowboat(x,y,t,reach) {
    at(x,y,1,.015*sin(t*2.4),()=>{
      oval(0,4,149,12,'#295b6880');
      oval(-5,16,100,3,'#295b6859');
      path('M-116 -33Q-17 -71 143 -37Q0 22 -116 -33','#744b38');
      const skin='#f4b88e', blue='#416779';
      // 船上的人弯身拾帽，再抬手交还。
      const dy=reach*32;
      at(18+reach*18,-127+dy,.95,reach*.32,()=>{
        path('M-25 10Q-55 53 -42 99H40L19 24Z',gradient(12,90,'#7196a2',blue),'#3b5565',2);
        path('M-14 -23L22 -21Q22 -13 28 -4L23 -1Q25 18 6 17L4 25 -16 15Z',skin,'#ae7153',1);
        path('M21 -18Q15 -13 8 -16Q5 -1 -4 -2Q-11 -6 -7 5L-9 16Q-35 6 -28 -21Z','#664435');
        line('M14 0q3 4 5 0M12 9q5 3 8 0','#623e37',1.5);
        path('M-30 -23Q-29 -51 0 -48Q26 -43 23 -21L39 -15Q23 -12 -29 -21Z','#bb6243','#7d503d',2);
        line('M-21 -31Q-9 -28 17 -29','#e59467',3);
        line('M-20 14L9 27 21 17','#ffe4b5',6);
      });
      const sx=3+reach*15, sy=-91+dy;
      line('M51 '+(sy+19)+'L96 '+(-101+reach*57),skin,14);
      line('M'+sx+' '+sy+'Q27 '+(sy+27)+' 54 '+(sy+19),blue,23);
      line('M49 '+(sy+9)+'l3 21','#fff4d0',5);
      oval(96,-101+reach*57,11,7,skin,-.28);
      path('M-146 -55Q-32 -7 151 -48Q134 -10 82 0H-83Q-132 -12 -146 -55Z',
        gradient(-55,0,'#f2bf73','#c2774f','#784736'),'#794331',2);
      line('M-144 -51Q-29 -6 150 -44','#ffe6af',6);
      line('M-133 -34Q-20 4 138 -30M-117 -19Q-28 11 124 -18','#874b38',2);
      line('M-96 -25L-80 -2M69 -21L64 -3','#744736',3);
      at(-29,-43,1,-.55+sin(t)*.055,()=>{
        line('M-126 0H48','#744c38',8);
        line('M-126 -2H48','#e8be85',3);
        path('M-155 -10L-85 -5 -85 5 -155 10Z','#995c3c','#744c38',1.5);
      });
      line('M-158 6q44 7 77 2M58 5q76 3 97 -9','#fffee5b3',2);
    });
  }
  function dayStory(t,act,p,gift) {
    const x=act===0?195+27*p:act===1?222+48*p:270+168*p;
    const y=(act===2?525+4*p:525)+sin(t*2.3)*2.8;
    const reach=act===0 ? .26 : act===1?mix(.26,1,p):1-p;
    rowboat(x,y,t,reach);
    girl(t,act,p,gift);
    const drift=sin(t*1.5);
    if(act===0) {
      straw(mix(714,445,p)+drift*18*p,mix(363,243,p)-sin(p*PI)*75+10*drift*p,-.1-.22*p+drift*.13,t);
      for(let i=0;i<3;i++) {
        const dx=437+drift*17+i*23;
        line('M'+dx+' '+(327+i*5)+'q160 9 177 -63','#fff7e9aa',2);
      }
    } else if(act===1) {
      straw(mix(445+drift*18,379,p),mix(243+drift*10,y-51,p),-.3+.28*p,t);
      if(p>.95) line('M315 481Q358 493 413 484M400 489Q418 491 431 486','#fff4d1',2.8);
    } else {
      const handoff=gift?Math.max(0,(p-.51)/.49):0;
      straw(mix(x+109,714,handoff),mix(y-51-p*67,359,handoff)-sin(handoff*PI)*66,
        -.07+drift*.035-(gift?0:.22*p),t);
    }
    for(let i=0;i<16;i++) {
      const x=960-((t*(31+i%4*20)+i*157)%1010);
      const y=126+i*37+38*sin(t*.7+i);
      oval(x,y,4+i%5,2.5,i%3?'#ffe9cae0':'#e7925fa8',t+i);
    }
  }

  function reflected(x,y,t,r) {
    glow(x,y+11,r*1.4,'#ffb96c45');
    for(let i=0;i<24;i++) {
      const dx=sin(i*13+t*2)*r*.45,dy=i*r*.15;
      oval(x+dx,y+dy,r*(.29+.18*sin(i+t)),1+sin(i+t)*.55,'#ffd69073');
    }
  }
  function returningBoat(x,y,t) {
    at(x,y,1,.028*sin(t),()=>{
      const ink='#2c2948';
      oval(0,0,136,10,'#09133066');
      path('M-117 -38Q-39 -18 132 -42Q93 -6 61 -2H-60Q-84 -6 -117 -38',ink);
      line('M-107 -32Q-29 -14 121 -38','#e78e5a',3);
      line('M-12 -23V-211',ink,5);
      path('M-20 -192Q-38 -86 -102 -45Q-61 -52 -18 -42Z',gradient(-184,-40,'#fff2c6','#db8f68'),ink,1.8);
      path('M-3 -174Q67 -125 87 -57Q33 -65 -3 -42Q19 -118 -3 -174Z',gradient(-170,-45,'#f5af8a','#a65c55'),ink,2);
      path('M-14 -211Q-43 -222 -64 -205Q-48 -208 -14 -193Z','#df695d');
      line('M-18 -165L-87 -51M-1 -152Q54 -120 79 -61','#ffedb99c',2);
      line('M100 -39V-80H82V-67',ink,4);
      glow(81,-60,54,'#ffae47a6');
      oval(81,-60,6,10,'#fff3a1');
      line('M-127 0Q-46 8 17 4M29 3L118 -2','#f7debd85',3);
    });
    reflected(x+80,y+10,t,26);
  }
  function eveningStory(t,act,p,night) {
    for(const [i,[x,y,s]] of homes.entries()) {
      at(x,y,s,0,()=>{
        for(let j=0;j<4;j++) {
          const when=((i*13+11*j)%19)/20;
          const light=Math.max(0,Math.min(1,(night+.1-when)*10));
          if(!light) continue;
          ctx.globalAlpha=light;
          const px=j%2?15:-32, py=j<2?-44:-20;
          glow(px+7,py+9,32,'#ffb7548a');
          rect(px,py,14,17,(i+j)%4?'#ffdf88':'#ffb14c');
          rect(px+6,py,1.5,17,'#986154');
          rect(px,py+7,14,1.5,'#986154');
        }
      });
      if(night>.24 || i%2===0) reflected(x,412,t+i,20+s*25);
    }
    if(night>.2) {
      for(let i=0;i<15;i++) {
        const x=(i*71+89)%950,y=(i*43+87)%218;
        const r=(sin(t+i)+1)*night*3;
        line('M'+(x-r)+' '+y+'h'+2*r+'M'+x+' '+(y-r)+'v'+2*r,'#ffefdba8',1.5);
      }
    }
    returningBoat([169,314,452][act]+p*[145,138,104][act],514+(act+p)*26+3*sin(t*2),t);
    if(act===2) {
      ctx.globalAlpha=p;
      glow(785,293,182,'#ff963196');
      glow(785,291,88+sin(t*2)*4,'#ffe772e0');
      oval(785,293,13,25,'#fffbd3');
      rect(777,631,14,31,'#e8a57690');
      oval(787,659,42,6,'#ffd38a70');
      glow(780,658,122,'#ffb25959');
      ctx.globalAlpha=1;
    }
    for(let i=0;i<23;i++) {
      const x=(i*158)%940+20*sin(t*.64+i),y=520+(i*139)%262+17*cos(t+i);
      const r=1.6+sin(i+t)*1.45;
      glow(x,y,r*5,'#ffcd6099');
      oval(x,y,r,r,'#fff8aa');
    }
  }

  function ripples(t,day) {
    for(let i=0;i<95;i++) {
      const x=(i*137)%946,y=417+(i*153)%350;
      if(day?y>775-x*.39:x>560&&y>600) continue;
      const wave=sin(t*1.6+i*2);
      oval(x+12*wave,y+2*cos(i+t),10+wave*9,1.2,day?'#fffce79a':'#ffcfa96e');
    }
    if(!day) return;
    for(let i=0;i<5;i++) {
      at(500-i*54-40*sin(t*.25),120+20*sin(i)+18*cos(t*.35),.5+.5*sin(i*17)**2,-.1,()=>{
        const d=-9-6*sin(t*3+i);
        line('M-18 '+d+'Q-4 -10 0 0Q4 -12 18 '+d,'#795e48b8',2.6);
      });
    }
  }
  let daylight,dusk,midnight;
  function draw(context,episode,act,t,p,gift) {
    if(episode===1) daylight??=background(0);
    else {
      dusk??=background(1);
      midnight??=background(2);
    }
    ctx=context;
    ctx.save();
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.drawImage(episode===1?daylight:dusk,0,0,960,800);
    if(episode===1) {
      ripples(t,true);
      dayStory(t,act,p,gift);
    } else {
      const night=[0,.14,.57][act]+p*[.14,.43,.43][act];
      ctx.globalAlpha=night;
      ctx.drawImage(midnight,0,0,960,800);
      ctx.globalAlpha=1;
      ripples(t,false);
      eveningStory(t,act,p,night);
    }
    ctx.drawImage(fiber,0,0);
    ctx.restore();
  }
  return {draw,layer,fiber};
})();
