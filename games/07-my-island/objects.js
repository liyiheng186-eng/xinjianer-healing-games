// 岛上的水彩小物。坐标以物件中心为原点，图形约 100 × 100，光晕另留出边距。
(() => {
  'use strict';
  const names = ['松树','花丛','青石','小溪','木屋','灯塔','木桥','围栏','长椅','橘猫',
    '飞鸟','小舟','月亮灯','纸船','热气球','樱花树','蘑菇','风车','信箱','篝火'];
  const size = 120, resolution = 3;
  const sprites = new Map();
  function draw(ctx, index, night = false) {
    if (!Number.isInteger(index) || !names[index]) return;
    const key = index + (night ? names.length : 0);
    if (!sprites.has(key)) {
      const tile = document.createElement('canvas');
      tile.width = tile.height = size * resolution;
      const brush = tile.getContext('2d');
      brush.scale(resolution, resolution);
      brush.translate(size / 2, size / 2);
      paint(brush, index, night);
      sprites.set(key, tile);
    }
    ctx.drawImage(sprites.get(key), -size/2, -size/2, size, size);
  }

  // 纸纹透明叠在颜料上。复用同一张纸，重绘与导出时颗粒保持不动。
  let paper;
  function grain() {
    if (paper) return paper;
    const random = seeded(81);
    paper = document.createElement('canvas');
    paper.width = paper.height = size * resolution;
    const ctx = paper.getContext('2d');
    const data = ctx.createImageData(paper.width, paper.height);
    for (let i = 0; i < data.data.length; i += 4) {
      const light = random() < .5;
      data.data[i] = light ? 255 : 83;
      data.data[i+1] = light ? 253 : 68;
      data.data[i+2] = light ? 223 : 60;
      data.data[i+3] = random() ** 2 * 47;
    }
    ctx.putImageData(data, 0, 0);
    // 大小不同的浅色水痕与颜料沉积，边缘留一点浓色。
    for (let i=0; i<425; i++) {
      const x = random()*paper.width, y = random()*paper.height;
      const radius = 3+random()**3*24;
      const rgb = random()>.45 ? '#fffddc' : '#703b3d';
      const stain = ctx.createRadialGradient(x,y,0,x,y,radius);
      stain.addColorStop(0,rgb+'07');
      stain.addColorStop(.77,rgb+'13');
      stain.addColorStop(1,rgb+'00');
      ctx.fillStyle = stain;
      ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    return paper;
  }

  function seeded(seed) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  }

  function paint(c, index, night) {
    c.lineCap = c.lineJoin = 'round';
    const random = seeded(4379 + index);
    const pick = colors => colors[Math.floor(random() * colors.length)];
    const sienna = '#87593e', pencil = '#81583d9c', gleam = '#fff9d9', cream = '#fff0cb';
    const pine = '#426961', sage = '#84975e', moss = '#647747';
    const grad = (x,y,u,v,...colors) => {
      const wash = c.createLinearGradient(x,y,u,v);
      colors.forEach((color,i) => wash.addColorStop(i / (colors.length - 1), color));
      return wash;
    };
    function shape(path, fill, ink = pencil, width = .8) {
      const p = typeof path === 'string' ? new Path2D(path) : path;
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (ink) { c.strokeStyle = ink; c.lineWidth = width; c.stroke(p); }
    }
    const line = (path, ink = pencil, width = 1) => shape(path, null, ink, width);
    function oval(x,y,a,b,fill,angle = 0,ink = null) {
      const p = new Path2D();
      p.ellipse(x,y,a,b,angle,0,Math.PI*2);
      shape(p, fill, ink);
    }
    function at(x,y,s,angle,work) {
      c.save();
      c.translate(x,y);
      c.rotate(angle);
      c.scale(s,s);
      work();
      c.restore();
    }
    // 以有透明度的斑点叠出疏密不一的花叶和颜料积边。
    function dabs(x,y,w,h,r,count,colors) {
      for (let i=0; i<count; i++) {
        const a = random()*Math.PI*2, d = Math.sqrt(random());
        const b = r * (.25 + random()*.75);
        oval(x+w*d*Math.cos(a), y+h*d*Math.sin(a), b, b*.72, pick(colors), a);
      }
    }
    function leaf(x,y,s,a,color) {
      at(x,y,s,a,() => {
        shape('M0 0Q-7-11 1-19Q9-10 0 0',color,null);
        line('M0 0L1-14','#fff3c794',.65);
      });
    }
    function tuft(x,y,s) {
      at(x,y,s,0,() => {
        [-1.23,-.65,-.12,.6,1.1].forEach((a,i) =>
          leaf(0,0,.55+random()*.38,a,[moss,sage,'#b8bf66',moss,sage][i]));
      });
    }
    function bloom(x,y,s,color,petals=6) {
      at(x,y,s,.5,() => {
        for(let i=0; i<petals; i++) {
          c.rotate(Math.PI*2 / petals);
          oval(0,-5.2,2.9,5,color,0,'#c17b5e55');
          line('M0-2v-5','#ffefcfba',.7);
        }
        oval(0,0,3.4,3.3,'#d98737');
        oval(-.6,-.8,2.6,2,'#ffda67');
      });
    }
    function pebble(x,y,s) {
      at(x,y,s,0,() => {
        shape('M-14 3Q-15-3-8-7Q-1-12 5-9Q10-8 14 0Q16 6 9 7Q-2 10-10 8Z',
          grad(-4,-9,3,9,'#c9c8ac','#889898','#4c6767'),'#536760aa');
        line('M-10-1Q-6-7 0-7','#fff7d9a6',1.6);
      });
    }
    function sparkle(x,y,s) {
      at(x,y,s,0,() => shape('M0-9Q1-1 6 0Q1 1 0 9Q-1 1-6 0Q-1-1 0-9',gleam,'#f2b54f'));
    }
    function glow(x,y,r) {
      const g = c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#ffed95e3');
      g.addColorStop(.33,'#ffc45978');
      g.addColorStop(1,'#ff952000');
      oval(x,y,r,r,g);
    }
    function windowPane(x,y,w,h,tilt=0) {
      at(x,y,1,0,() => {
        c.transform(1,tilt,0,1,0,0);
        c.fillStyle = '#724f3d';
        c.fillRect(-w/2-1.5,-h/2-1.5,w+3,h+3);
        c.fillStyle = night ? grad(0,-h/2,0,h/2,'#ffac4b','#fffcb1') :
          grad(0,-h/2,0,h/2,'#55747a','#c8d6bb');
        c.fillRect(-w/2,-h/2,w,h);
        line('M0 '+(-h/2)+'v'+h+'M'+(-w/2)+' 0h'+w,'#90613e',1.4);
        line('M'+(-w/2-2)+' '+(h/2+1)+'h'+(w+4),cream,1.4);
      });
    }

    function pineTree() {
      shape('M-13 43Q-2 38-5 20Q-8 7-2-4L4-33L5-6Q0 7 3 20Q3 37 14 43L4 42L1 45L-4 42Z',
        grad(-6,18,5,18,'#c79a63','#825a3f','#604a38'));
      line('M-2 21Q-16 7-30 7M-2 13Q15 13 24 0M-1 2Q-7-8-19-13M4-10L20-20',sienna,2.9);
      line('M-6 40Q-2 34-3 16','#ecbe79',1.3);
      function cloud(x,y,s) {
        at(x,y,s,0,() => {
          shape('M-19 3Q-25 0-19-6Q-15-13-8-12Q-1-20 7-14Q17-14 17-7Q26-5 22 2Q18 7 8 6Q-7 11-19 3',
            grad(-3,-14,2,7,'#9caa5f','#54825d','#305a50'), '#35574870');
          dabs(0,-1,23,7,5,46,['#345c54a6','#55805e99','#79955287']);
          dabs(-3,-9,16,5,4,42,['#c0c4688e','#d9d77278','#a5c07ea7']);
          for(let i=0;i<14;i++) {
            const x = random()*36-18, y = random()*11-9;
            line('M'+x+' '+y+'l-2-2m2 2l1-3m-1 3l3-2','#ebe68674',.7);
          }
        });
      }
      cloud(21,2,1.05); cloud(-21,8,1.06); cloud(-3,-2,.9);
      cloud(-13,-13,.86); cloud(16,-14,.8); cloud(3,-29,.85);
      tuft(-11,42,.73); pebble(11,41,.46);
    }
    function flowers() {
      for(let i=0;i<23;i++) {
        const x = random()*68-34, y = random()*35-25;
        line('M'+(x*.75)+' 29Q'+(x*.78)+' 14 '+x+' '+y,sage,1.3);
        leaf(x*.86,12,.8+random()*.6,random()*2-1,pick([sage,moss,'#557959']));
      }
      for(let i=-3;i<=3;i++) tuft(i*10,25+random()*8,.97);
      [[-31,-6,.78,gleam],[-18,-21,.91,'#ef967d'],[1,-29,.77,gleam],[15,-19,1.04,'#e77569'],
        [33,-6,.84,'#ffc178'],[-6,-4,1.31,'#f6978c'],[18,1,.84,gleam],[-26,8,.99,'#ffb15b'],
        [31,13,.66,'#f68d7c'],[-10,20,.85,gleam],[8,15,.95,'#ffbc6c']].forEach(
          ([x,y,s,f])=>bloom(x,y,s,f,f===gleam?10:6));
      dabs(0,18,38,12,2.4,29,['#fff8bf','#f7b753']);
    }
    function rock() {
      shape('M-35 12Q-37 3-26-17Q-22-23-6-26Q7-30 13-23L29-6L35 12L20 22L-15 25Q-32 25-35 12Z',
        grad(-12,-24,10,22,'#c7c8ae','#799094','#455f64'),'#465a5380');
      shape('M-35 12L-25-15L-9-22L-18-2L-16 15L-23 19Z','#cedbc05e',null);
      shape('M4-13L12-22L29-6L35 12L13 14L-4 19L7 4Z','#41576373',null);
      line('M-30-9L-23-18L-8-24L5-25M-20 6L-14-4L-6-6M-9 16L6 7L9 0','#f8f3d782',1.5);
      dabs(-6,-5,20,13,5,32,['#e0f0cb35','#4259633c']);
      dabs(-11,-20,13,5,4,26,['#617b49cc','#9eaa59c9','#c1c28198']);
      tuft(29,20,.95); pebble(-31,20,.96); pebble(-14,27,.51); pebble(27,22,.88);
    }
    function brook() {
      shape('M17-40C-29-42 26-6-7-4S-43 18-33 37Q-25 51-12 42C-26 18-8 21 13 15S36-3 21-18Q14-25 29-30Q37-41 17-40',
        grad(-28,0,25,12,'#addbca','#529997','#7cbfc5','#c9efdb'),'#6e9784');
      line('M22-36C-16-32 33-4 3 1S-39 14-23 40M-18 36Q-27 19-8 15T26 4','#fbfff0be',1.8);
      line('M24-30Q9-27 18-16T18 4M-31 12Q-39 22-31 31','#f5f6d0',1.3);
      tuft(-23,0,.78); tuft(30,-6,.8); tuft(6,25,.72);
      pebble(-24,3,.62); pebble(-31,7,.46); pebble(28,-4,.62); pebble(3,23,.48);
      dabs(5,6,15,4,1.6,11,['#fffcef']); sparkle(-2,8,.68); sparkle(5,-19,.52);
    }

    function cottage() {
      // 山墙、侧墙和屋顶沿同一条透视线。
      shape('M-36-5L-14-32L9-2V38L-36 32Z', grad(-33,-18,6,37,'#ffeaba','#edbb7c','#c88551'));
      shape('M9-2L38-9V29L9 38Z',grad(19,-9,27,34,'#88573e','#b77549','#d09965'));
      for (let i=0; i<6; i++) line('M-35 '+(i*6-3)+'l44 5 28-8','#9e61336e',1.1);
      shape('M-24 33V14C-25 3-10 4-10 14V35Z',grad(-24,18,-11,18,'#967052','#6e4a35'));
      line('M-20 10V32M-15 9V33','#bc8861');
      oval(-13,23,1.3,1.3,'#ffdb78');
      shape('M-25 33L-7 35L-12 39L-30 37Z','#c0aa8a');
      windowPane(1,17,9,12,.1); windowPane(24,13,13,14,-.25);
      oval(-15,-7,5,5,night?'#fff1a5':'#517878',0,sienna);
      line('M-15-12v10M-20-7h10','#edd59e',1.25);
      shape('M-43-4L-16-39L18-42L44-11L9 0L-16-31L-39 0Z',
        grad(-8,-37,0,0,'#e39c70','#c66b4e','#913e35'));
      line('M-40-5L-16-37L10-3L42-12','#ffd098',1.7);
      for(let i=0;i<5;i++) line('M'+(-9+6*i)+' '+(-36-i)+'l22 29','#943f365e',1.1);
      line('M-6-26l31-5M3-15l31-7','#ffe2b675',1);
      shape('M12-28v-14l8-1v13l-4 3Z','#93634f');
      shape('M10-41v-4l12-1v4Z','#b98068');
      tuft(-35,34,.9); tuft(33,34,1.03);
      bloom(35,23,.56,'#f49a84'); bloom(-37,25,.48,gleam,9);
      dabs(28,29,8,5,1.7,10,['#ffe99f','#ed8859']);
    }
    function lighthouse() {
      shape('M-21 36L-10-22H10L21 36Q0 44-21 36',grad(-18,8,20,8,'#f9d5ac','#fff7d9','#ddc9b1','#887986'));
      const red = grad(-15,0,15,0,'#da7953','#ef8864','#c8564b','#933e41');
      shape('M-15 5Q0 10 15 5L17 17Q0 22-17 17ZM-10-22H10L12-11Q0-8-12-11Z',red,null);
      shape('M-6 40V29A6 6 0 0 1 6 29V40Z','#455966');
      windowPane(1,-2,5,8);
      shape('M-11-20V-34H11V-20Z',grad(-10,-29,12,-25,night?'#ffb241':'#699da1',night?'#fffacc':cream,'#b28256'));
      line('M-8-34V-20M8-34V-20M0-35V-46','#495859',2);
      oval(0,-46,2.2,2.2,'#f9c359',0,pencil);
      shape('M-16-33Q-13-41 0-43Q12-42 16-33Z',red);
      shape('M-16-21H16L12-17H-12Z','#3a565d');
      line('M-16-21V-26H16V-21M-8-26v5M8-26v5','#42585f',1.4);
      tuft(-20,40,.87); pebble(18,39,.99); pebble(29,43,.59); pebble(-18,42,.62);
    }
    function bridge() {
      for(const y of [-23,5]) {
        line('M-43 '+(y+19)+'q43-27 86 0','#784e36',3);
        line('M-43 '+(y+18)+'q43-27 86 0','#f3c184',1.5);
        for(let i=-2; i<=2; i++) {
          const x = i*20, top = y+2+i*i*3;
          shape('M'+(x-3)+' '+top+'h6v24h-6Z',grad(x-3,0,x+3,0,'#e6ab6e','#754127'));
          oval(x,top,3.5,1.8,cream,0,pencil);
        }
        if(y>0) break;
        shape('M-44 13Q0-17 44 13L47 34Q0 6-47 34Z',grad(0,-5,0,34,'#875338','#dba76b','#f1c689'));
        for(let x=-40;x<=40;x+=8) {
          const top = -1.7+x*x*.0077;
          line('M'+x+' '+top+'l'+(x*.095)+' 19','#99633f',1.3);
          line('M'+(x+1)+' '+top+'l'+(x*.095)+' 18','#f4d296');
        }
        line('M-46 34Q0 6 46 34','#8a5335',4);
      }
    }
    function fence() {
      for (const y of [-12,13]) {
        line('M-44 '+y+'l88 6','#915943',8);
        line('M-44 '+(y-2)+'l88 6','#c58055',3);
      }
      for(let i=-2; i<=2; i++) at(i*18,i*1.2,1,i*.019,()=>{
        shape('M-6 29V-24L0-32L6-24V30Z',grad(-6,0,6,1,'#ffe1aa','#e2ac72','#c88858'));
        line('M-4 17V-18M0 7q3-3 1-12','#fff1c986');
        for (const y of [-9,16]) oval(0,y,1.5,1.5,'#825e4f');
      });
      tuft(-34,29,.9); tuft(31,33,.85); bloom(26,22,.61,'#e08163');
    }
    function bench() {
      line('M-32 23L-28-25M32 23L28-25M-32 10L-38 35M32 10L38 35',pine,5);
      const slat=grad(0,-27,0,20,'#eda965','#b66a41','#edb779');
      for (const y of [-27,-14]) {
        shape('M-39 '+y+'h78v11h-78Z',slat);
        line('M-38 '+(y+1)+'h75','#fada9c',1.5);
        for(const x of [-29,29]) oval(x,y+5,1.2,1.2,sienna);
      }
      shape('M-36 0H36L45 17V21H-45V17Z',slat);
      line('M-39 6H39M-42 12H42M-44 18H44',sienna,1.6);
      line('M-34 14V-2Q-33-8-29-10M34 14V-2Q33-8 29-10',pine,3.5);
      tuft(-34,34,.76); tuft(38,36,.48);
    }
    function cat() {
      const fur=grad(-22,-25,25,25,'#fac479','#f6ae59','#d37438');
      shape('M9 20C42 29 24-9 36-9C50-10 48 34 17 35Z',fur);
      line('M31 12l10 3M32 2l10 1M26 20l8 6','#bb622f',3.6);
      shape('M-23 22Q-26-9 6-4Q28-2 29 24Q31 39 3 38L-21 34Z',fur);
      shape('M-19 4Q-2 1 4 20L1 34L-18 32Z','#fff0cc',null);
      for (const x of [-17,-4]) {
        shape('M'+(x-5)+' 17v12q-5 9 4 9q8 0 6-6v-9','#ffebc2');
      }
      oval(12,34,12,5,'#f8cb84',0,pencil);
      line('M17 6l8 3M19 14l8 3','#ae592f',3.7);
      at(-9,-12,1,-.13,()=>{
        shape('M-27-6L-26-26Q-23-29-11-18Q0-22 12-17Q22-29 25-25L27-6C38 30-40 29-27-6',fur);
        shape('M-23-21L-16-15L-23-10ZM22-21L16-15L23-10Z','#dc8265',null);
        shape('M0-6Q-4 4-12 7Q-21 15 0 17Q19 16 14 9Q2 3 0-6','#fff3d8',null);
        line('M0-18v8M-9-16l3 5M9-16l-3 5','#bc652c',3.4);
        line('M-17 0q4 6 8 0M9 0q4 6 8 0','#67472e',2.4);
        line('M0 6q-2 5-5 3M0 6q2 5 5 3',sienna,1.4);
        shape('M-3 4Q0 2 3 4L0 7Z','#ae5b51');
        line('M-15 6l-18-3M-15 9l-15 3M15 6l17-3M15 9l16 3',sienna);
      });
    }

    function birds() {
      const gull = () => {
        const white = grad(-16,-27,8,14,gleam,'#f7efd7','#88a6a5');
        shape('M-1 5Q-1-30 38-24Q19-19 10 6Z',white,'#647f81');
        shape('M-20 3Q-13-8 0 1L25 4L40 0L36 6L42 10L23 10Q-8 22-20 3Z',white,'#647f81');
        shape('M-21 2L-30 6L-19 6Z','#e19b3b');
        oval(-14,3,1.4,1.4,'#635449');
        shape('M-3 7Q-8-20-43-22Q-24-13-21-6L-14-5L-15-1L-11 0L-10 4Z',white,'#647f81');
        line('M-42-22Q-29-20-23-13M22-20Q29-23 37-24','#526e78',2.1);
      };
      at(-2,19,.98,-.12,gull); at(16,-25,.59,.11,gull);
    }
    function boat() {
      shape('M-46 10Q-16-12 43-8L46-1Q36 28-28 33Z',grad(-4,0,1,30,'#e4a969','#ab6947','#74412c'));
      shape('M-46 10Q-20-21 43-8Q25 12-40 18Z',grad(-4,-11,-2,16,'#744633','#d58b57'),cream,2.3);
      line('M-37 23Q21 20 43-3','#f2c188',1.9);
      line('M-16-6l7 19M9-10l9 17','#ffcf93',5.4);
      line('M16-29L-16 29','#774631',3.7);
      line('M16-29L-16 29','#edbf8a',1.7);
      shape('M-10 17L-5 20L-12 39L-22 33Z','#dda665');
      line('M23-3Q36 6 41 20','#87684d',1.6);
    }
    function moon() {
      line('M1 19V36',sienna,4);
      shape('M-17 37Q-15 32 2 33T18 37V42Q0 47-17 42Z',grad(-15,34,14,44,'#efbd75','#925b36'));
      oval(1,37,16,3.5,'#fbd68b',0,pencil);
      shape('M7-37C-46-39-50 28 0 25Q26 24 34 0C11 21-25-11 7-37',
        grad(-32,-24,0,20,'#e79439','#ffcf58','#fff89c','#ffc550'),'#cd8440',1.3);
      line('M-22-19Q-40 15-3 21','#fffdd4',2.4);
      dabs(-19,-4,9,13,2.8,22,['#ffd66c99','#ffa9386a','#ffffd878']);
      sparkle(12,-13,1.34); sparkle(29,-27,.65); sparkle(-34,-27,.54);
    }
    function paperBoat() {
      shape('M-46-4L-16-22L46-4L14 27L-26 23Z',grad(-23,-16,-8,22,'#f5c49b','#db8c70','#fff5d2'));
      shape('M-31 9L1-35L28 7L-11 21Z',grad(-13,-10,26,-3,gleam,'#f4cfac'));
      shape('M1-35L28 7L-6 18Z','#d987728c',null);
      shape('M-46-4L15 27L-26 23Z',grad(-26,2,-29,23,'#fff8e1','#f8c792'));
      shape('M-26 23L46-4L14 27Z',grad(17,8,24,28,'#fff9df','#ffebc9','#edb188'));
      line('M-23 21L44-4M-45-4L-7 15',gleam,1.3);
      shape('M12 21C-3 12 8 7 11 13C16 6 23 11 12 21','#ce6150',null);
    }
    function balloon() {
      line('M-14 15L-6 36H6L14 15M-6 19L-3 35M6 19L3 35',sienna,1.3);
      shape('M-10 31H10L7 45Q0 48-7 45Z',grad(-8,33,9,44,'#e0a853','#956031'));
      line('M-9 35h18M-8 40H8M-3 35l1 9M3 35l-1 9','#f3c881',1.1);
      const red = grad(-20,-39,19,15,'#f5ae83','#e17d67','#be5149');
      shape('M-10 21C-55-25-25-46 0-46S55-25 10 21Z',red);
      shape('M-8 21C-37-22-18-46 0-46S37-22 8 21Z',grad(-22,-29,15,15,'#fff8dc','#f6d9a7','#daae68'));
      shape('M-2 21Q-17-41 0-46Q17-41 2 21Z',red);
      line('M-31-13Q-26-6-21-11Q-13-2-6-9Q0-2 6-9Q13-2 21-11Q26-6 31-13','#ffe190',1.6);
      for(const x of [-21,-6,6,21]) oval(x,x*x*-.006-7,1.8,2.7,'#ffda71',0,pencil);
      shape('M-11 18H11L9 24H-9Z',pine);
      line('M-20-35Q-27-29-27-22','#fff6c699',2.3);
    }
    function cherry() {
      shape('M-19 43Q-2 35-7 9L-22-10L-5 2L-7-21L2-5L19-20L6 3Q0 36 17 43L4 41L0 46L-8 42Z',
        grad(-9,8,6,8,'#c78e69','#8a5948','#734935'));
      line('M1 17L22 4L27-8M-5 16L-25 4M-1 24L-5 37','#995c47',3.1);
      for(const [x,y,r] of [[-21,1,18],[23,-3,16],[-19,-17,17],[4,-24,19],[1,-8,19]]) {
        oval(x,y,r,r*.86,grad(x,y-r,x,y+r,'#fed9b6','#faac9e','#cb6b77'));
        dabs(x,y,r+1,r*.85,5,65,['#e98084ba','#f5b9a5da','#ef9d8dcc']);
        dabs(x-2,y-7,r*.95,r*.59,4,51,['#ffe1c3ad','#fff7dfad','#ffb7b099']);
        bloom(x-6,y-4,.56,'#ffe3cb',5);
      }
      tuft(9,44,.7);
      dabs(-5,41,27,4,2.4,15,['#fb9a8d','#fdb3b0','#ed8c7e']);
      for(const [x,y] of [[-28,15],[33,19],[26,30],[-18,27]]) oval(x,y,3.3,1.8,'#e68a85',-.57);
    }
    function mushrooms() {
      const mushroom = () => {
        shape('M-8-1Q-5 14-11 29C-17 43 17 40 12 29Q7 12 9-1Z',grad(-9,20,12,21,gleam,'#ead2a6','#b58662'));
        oval(0,1,31,7,'#e4b078',0,pencil);
        for(let i=-2;i<=2;i++) line('M'+(i*6)+' 0l'+(i*5)+' 5','#ffe8bc',1.1);
        shape('M-34 1C-34-21-5-51 15-32Q34-18 33 1Q0-6-34 1Z',
          grad(-12,-35,8,-1,'#ffb16c','#e47549','#bc4436'));
        for(const [x,y,s] of [[-21,-12,3.6],[-9,-26,4.4],[5,-14,5],[13,-27,2.5],[23,-10,3.1]]) oval(x,y,s,s*.87,gleam);
        line('M-25-17Q-19-28-8-32','#ffddb0',2);
      };
      at(-10,-2,1,-.14,mushroom); at(24,18,.59,.22,mushroom);
      tuft(-24,38,.93); tuft(6,42,1.17); tuft(30,38,.96); bloom(4,29,.52,gleam,9);
    }
    function windmill() {
      shape('M-22 40L-14-16H14L22 40Q0 45-22 40Z',grad(-22,30,22,30,'#f8dbaa','#fff1d5','#cf926f'));
      shape('M-19-14L0-33L19-14Z','#bf6748');
      shape('M-5 42V31A5 5 0 0 1 5 31V42Z',sienna);
      windowPane(0,15,7,9); tuft(-17,42,.98); tuft(19,42,.75);
      at(0,-10,.91,.62,() => {
        for(let i=0;i<4;i++) {
          c.rotate(Math.PI/2);
          shape('M0-12L-1-42L-12-40L-8-14Z',grad(-1,-12,-8,-40,'#f3be79',gleam),sienna,1.4);
          line('M0 0V-43',sienna,2.7);
          line('M-1-20H-8M-1-26H-9M-1-32H-10M-1-37H-11','#bd8357',1.35);
        }
        oval(0,0,6,6,'#a6583d',0,sienna); oval(-1,-1,2,2,'#fec665');
      });
    }
    function mailbox() {
      shape('M-7 42V-3H6V42Z',grad(-7,6,7,6,'#efbe78','#976347'));
      line('M-4 37V14','#ffe6ae');
      shape('M-33 5V-17Q-33-29-21-30L13-36Q30-38 32-20V0L-5 8Z',
        grad(15,-37,21,3,'#f8a083','#dc6c5e','#a64a3f'));
      shape('M-33 5V-17C-33-37-5-34-5-15V8Z','#cc5b4b');
      line('M-28-12l18 2','#843a2c',4.5);
      shape('M-28-10L-11-8L-13 5L-30 3Z',gleam);
      line('M-27-9L-20-2L-12-7','#cba181');
      line('M8-10V-43',sienna,2.8);
      shape('M9-44L26-46V-35L9-33Z','#f1bb4d');
      oval(8,-10,3.3,3.3,'#ffc957',0,pencil);
      line('M-29-20Q-27-28-20-26','#fac692',2);
      tuft(-9,41,1.1); tuft(11,40,.92); bloom(12,26,.66,'#f6897e');
    }
    function fire() {
      for (const a of [-.35,.35]) at(0,26,1,a,() => {
        shape('M-34-6H32V6H-34Z',grad(0,-6,0,6,'#bd8851','#784631'));
        oval(32,0,5.8,6.3,'#ffc784',0,sienna); oval(32,0,3,3.5,'#d48a54');
        line('M-28-2H22','#eab07c');
      });
      shape('M-16 22Q-38 11-24-20Q-22-9-14-9Q-2-20-8-42Q15-26 11-5Q17-7 23-19Q37 22 6 24Z',
        grad(0,-30,0,23,'#fdad4e','#ea6744','#c94d35'),'#d76532');
      shape('M-10 20Q-21 15-16-2L-9 4Q0 0-1-19Q13-3 8 8L17 1Q19 29-10 20Z','#ffcb55',null);
      shape('M-3 21Q-8 14 1 4Q12 24-3 21Z',gleam,null);
      sparkle(15,-33,.76); sparkle(-28,-29,.57);
      dabs(9,-24,24,14,1.6,13,['#ffb12d','#ffca70']);
    }

    const painters = [pineTree,flowers,rock,brook,cottage,lighthouse,bridge,fence,bench,cat,
      birds,boat,moon,paperBoat,balloon,cherry,mushrooms,windmill,mailbox,fire];
    painters[index]();
    c.globalCompositeOperation = 'source-atop';
    c.drawImage(grain(),-size/2,-size/2,size,size);
    if(night) {
      c.fillStyle = '#263f6a65';
      c.fillRect(-size/2,-size/2,size,size);
      c.globalCompositeOperation = 'screen';
      if(index===4) { glow(-15,-7,13); glow(1,17,19); glow(24,13,20); }
      if(index===5) { glow(0,-27,31); glow(1,-2,13); }
      if(index===12) glow(-6,-6,47);
      if(index===17) glow(0,15,16);
      if(index===19) glow(0,3,43);
    }
  }

  window.IslandArt = { names, draw };
})();
