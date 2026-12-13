(() => {
  'use strict';
  // 每句话连到自己的下一轮或结局。space 只表示这句回应里留出的距离，不累加、不打分。
  const turn = (line,...choices) => ({line,choices});
  const say = (reply,space,next) => ({reply,space,next});
  const end = (line,title,note) => ({line,title,note});
  const stories = [
    {
      title:'夜里十点的工作群', person:'小岑', time:'22:06',
      situation:'刚关掉电脑，群里有人喊你。',
      start:turn('睡了吗？明早要汇报，我这版改了四遍了，能帮我过一眼吗？',
        say('我今晚先休息了，明早八点半一起看？',4,
          turn('可九点就要讲了，我怕来不及。就帮我看一页，五分钟，行吗？',
            say('那你截个图给我，就看这一页。',2,
              turn('发了！第三行那个数我总觉得不对。你电脑里有底表，能对一下吗？',
                say('这会儿只看排版，数字等明早核。',4,
                  end('行，排版听你的。数字我先标个黄。','一处黄标','一页看完了，那个待核的数字还会跟你进梦里吗？')),
                say('等我开下电脑，把这个数查了。',1,
                  end('找到了！果然漏加了一行。谢谢你又开机。','重新亮起的屏幕','帮上忙的轻快，和又坐回桌前的疲倦，可以同时在。')))),
            say('我真的睁不开眼了。明早见吧。',5,
              turn('嗯……那我把文件放群里。你明早能再提早一点来吗？',
                say('我最早就八点半，你先把疑问标好。',5,
                  end('好，我把最不放心的三处圈出来，明早先看。','明早的三个圈','消息停下来了。刚才重复说出那个时间，对你来说容易吗？')),
                say('那我八点十分到，你给我留杯咖啡。',2,
                  end('成交，燕麦拿铁对吧？我去订。','早二十分钟','明早少睡一会儿，换来有人带杯咖啡。你愿意这样交换吗？')))))),
        say('我还有十分钟。最担心哪一段？',3,
          turn('开场。上回刚说两句就被打断了。方便接个语音吗？',
            say('打来吧，我听你讲一遍。',1,
              turn('刚才那遍是不是太快了？要不我把后面也讲给你听听？',
                say('先停在这儿吧。第一句慢一点就行。',4,
                  end('好，我在稿子上画个停顿。你早点睡。','一句话的停顿','你替对方留了一个停顿。自己的呼吸呢？')),
                say('好，再听一小段，讲到图表那儿。',2,
                  end('讲到图表顺多了。我自己接着练，晚安！','图表之前','这次多留了一小段时间。那一刻，你是想听，还是难开口停下？')))),
            say('家里人睡了，打字聊行吗？',4,
              turn('那我把头两段贴过来。你要是听众，会想先听哪句？',
                say('第二句。上来就说结果，我听得懂。',2,
                  end('那我把结果挪到前面，后面慢慢讲。','换个开头','没有通话，也一起挪动了一句话。这样的陪伴够不够？')),
                say('我看了两遍还是拿不准，明天听现场吧。',4,
                  end('唉，我也在这两句里来回转。算了，先睡。','悬着的开场白','带着一个没定下来的问题结束聊天，身体哪里最先有感觉？')))))),
        say('发来吧，我从头到尾看一遍。',1,
          turn('太好了，三十六页。我先去洗个澡，你直接在原稿上改行不行？',
            say('行，我改完发你一份。',1,
              turn('我回来了，看到你改的地方了。明早能陪我一起上台吗？',
                say('可以，图表那部分我来讲。',1,
                  end('那我讲开头和结尾，咱们早上碰一下。','两支话筒','从帮忙看稿到一起站上台，哪一步是你自己也期待的？')),
                say('上台还是你来吧，我坐台下。',4,
                  end('好，我讲得快了你就朝我摆摆手。','台下的手势','你愿意在台下回应一个眼神。这样的位置，坐着舒服吗？')))),
            say('没想到有这么多页。我先留几条批注吧。',3,
              turn('那能不能顺便把最后一页重写一下？我实在想不出怎么收尾。',
                say('我写一句开头，你接着往下说。',2,
                  end('有这句我就知道怎么接了。剩下的我来。','接上半句话','两个人写完一句话，有没有比独自想完整段轻一点？')),
                say('批注已经写完了，我今天就到这儿。',5,
                  end('收到了。我再自己想想。','最后一条批注','对方没有多说。看见这条短短的回复，你最想做什么？'))))))
      )
    },
    {
      title:'朋友突然的请求', person:'小满', time:'18:12',
      situation:'连上六天班，刚窝进沙发。',
      start:turn('朋友匀了张今晚的演出票！七点能来替我守会儿花店吗？九点就回来。拜托啦。',
        say('今晚我想歇着，你再问问别人？',5,
          turn('问了一圈都不行……我等这场巡演等了两年，你就坐店里刷刷手机也行。',
            say('我知道你很想去。今天我真出不了门。',5,
              turn('那我只好早点关门了。可还有束花没人来拿，怎么办啊？',
                say('要不寄放在隔壁咖啡店？我帮你问一声。',2,
                  end('他们愿意代收？太好了！回来我去买两杯咖啡。','隔壁的咖啡店','你没有出门，也帮朋友想了个办法。这份心力花得舒服吗？')),
                say('唉，真想帮到你。希望你能赶上开场。',4,
                  end('我再想想，你早点休息。','沙发上的晚上','还不知道她能不能赶上。你会在意自己没有帮上忙吗？')))),
            say('那我只帮你等最后一个客人，行吗？',3,
              turn('就剩一束白玫瑰，客人说八点前过来。要是迟了呢？',
                say('我等到八点。过了这个点你跟他约明天吧。',4,
                  end('刚联系上，他七点半就能到。钥匙放老地方。','一束白玫瑰','有了明确的时间，起身出门时是什么感觉？')),
                say('他来的路上给我发个消息就好，我等他。',1,
                  end('他刚出地铁，麻烦你多等一会儿。我给你点杯热的。','等花的人','有一杯热饮陪你等。你还惦记着沙发上的那块毯子吗？')))))),
        say('好啊，我七点来拿钥匙。',1,
          turn('谢谢！还有两张新订单，能顺手帮我包两束花吗？材料都配好了。',
            say('我来包，你拍个样子给我照着做。',1,
              turn('你包得真好看！下周六也来帮半天吧？最近单子多得接不完。',
                say('可以呀，先把时间和工钱说好？',2,
                  end('当然！我明天把排班和时薪一起发你。','一份新邀约','聊到工钱的时候，刚才那股开心有变化吗？')),
                say('偶尔玩一回挺好，下周我想睡个懒觉。',4,
                  end('懂了，下周我找个兼职。给你留两枝洋桔梗！','带两枝花回家','喜欢包花，也想要一个空白的周六。你先看见了哪个愿望？')))),
            say('我手生，只能替你看店。',4,
              turn('那我包完再走，可能会错过开场。你能提前二十分钟来吗？',
                say('我现在就出门，争取赶上。',1,
                  end('赶上了！我在检票口，今晚辛苦你了。','开场前一分钟','你替她抢回了二十分钟。此刻你想给自己留点什么？')),
                say('我得先把饭吃了，七点才能到。',4,
                  end('好，你慢慢吃。我把最后一束留到散场后再包。','一顿热饭','还在帮朋友的忙，也有时间吃完这顿饭。胃口怎么样？')))))),
        say('我没力气看店，帮你问问楼下的阿姨？',3,
          turn('她不太会用收银机。你能过去教她一下再走吗？',
            say('我在家跟她开个视频吧。',3,
              turn('她学会收钱了！要是有人来退单，还能随时找你吗？',
                say('让她先记下电话，等你回来处理吧。',5,
                  end('行，我跟她说一声。你也歇歇。','留一张便条','把接下来的事交回去之后，手机可以放远一点了吗？')),
                say('可以，我把铃声打开。',1,
                  end('那我放心了。她存了你号码，没事就不打扰。','铃声开着','人还在沙发上，耳朵会不会一直在等电话？')))),
            say('我去一趟，教完就回家。',2,
              turn('她说刚好要接孙子，得晚半小时。你已经到店了吗？',
                say('快到了，我替她顶这半小时。',1,
                  end('她接到孩子就过去。等我回来给你带夜宵。','半小时的花香','刚才答应多留半小时的时候，你有没有先问问自己？')),
                say('我还没出门。等她到了再教，你先安排吧。',4,
                  end('好，我把票给同事了。今晚先不折腾，改天再学。','转手的票','朋友改变了安排。看见这条消息，你想靠近一点，还是缓一缓？'))))))
      )
    },
    {
      title:'门两边的沉默', person:'阿禾', time:'21:23',
      situation:'晚饭时拌了嘴，两个人隔着一扇门。',
      start:turn('刚才我没再接话。\n我怕一开口，又吵起来。',
        say('我也有点乱，先各自安静一会儿吧。',5,
          turn('好。可上次说“一会儿”，我们两天都没讲话。这次要等多久？',
            say('等这壶水烧开，我就来敲门。',2,
              turn('水响了。我能先抱你一下吗？',
                say('嗯，我也很想抱抱你。',1,
                  end('门没锁。我把手里的杯子放下了。','杯子放下了','话还没说完，先有了一个拥抱。你想在这里停多久？')),
                say('先并排坐一会儿，我还不想被碰。',4,
                  end('好，我往边上挪了挪，给你留了个靠垫。','空出来的位置','有人坐在旁边，手臂之间留着一点空隙。这样近吗？')))),
            say('今晚先睡，明早一起吃早饭再说。',4,
              turn('我怕你明早又急着出门。能不能现在先说一句，你还愿意聊吗？',
                say('愿意。明早我把闹钟往前调一刻钟。',2,
                  end('那我起来煮面。咱们边吃边聊，晚安。','明早的一碗面','约在明早重提这件事，今晚的沉默听起来还一样吗？')),
                say('我愿意聊，但现在真的没有力气再解释。',5,
                  end('知道了。我还有点难过，先自己坐会儿。','隔门的晚安','两个人都还有没散去的情绪。现在你想怎样安顿自己？')))))),
        say('你一安静，我就以为你不想理我了。',2,
          turn('我是在忍眼泪。你刚才说“随便你”，我一下子就不知道怎么接了。',
            say('那句我说重了。你愿意告诉我听到了什么吗？',1,
              turn('像是我做什么都跟你没关系了。你当时真的这么想吗？',
                say('我其实想你留下，又说不出口。',1,
                  end('早知道我就不关门了。你愿意过来坐坐吗？','一句没说出口的话','终于说出“想你留下”的时候，胸口是什么感觉？')),
                say('我想停一下，没想到那句话让你那么难受。',3,
                  end('嗯。下回你说“停一下”，我就知道了。','换一个词','“随便你”和“停一下”，哪一句离当时的你更近？')))),
            say('我也委屈，今晚能不能先听我说？',3,
              turn('我可以听，但我现在还没法给你一个答复。这样行吗？',
                say('行，你听着就好。',2,
                  end('那我把门打开了。你慢慢讲，我在。','先听完','不用等一个回答，刚才堵在喉咙里的话好说些了吗？')),
                say('我想要个回应。等我们都缓过来再说吧。',4,
                  end('好。等我洗完澡，再来问问你想不想聊。','给回应一点时间','这次是你提议再等等。等待的感觉有没有不一样？')))))),
        say('我不想隔着门猜。现在能把事情说开吗？',1,
          turn('我还没准备好面对面。能不能先在这里打字？',
            say('可以。我们先说说晚饭时那句话。',2,
              turn('我写了又删了好几遍，还是不知道怎么开头。你先说好吗？',
                say('好。我当时想问，你是不是在生我的气？',1,
                  end('有一点。说出来好像轻了些，你呢？','屏幕上的问号','你问出了心里的猜测。读到“有一点”，你愿意再问下去吗？')),
                say('不用赶，我也想再想想。',4,
                  end('那我们各写一段，写好了再交换。','各写一段','打几个字，再删掉几个字。这一回你想把哪句话留下？')))),
            say('我还是希望当面谈，等你准备好吧。',4,
              turn('那我能先出来倒杯水吗？我怕一出来你就要接着问。',
                say('当然。要不要我帮你倒？',2,
                  end('好。少放点冰，跟平常一样。','和往常一样','冲突还在，两个人还记得彼此的小习惯。此刻你注意到了什么？')),
                say('你去吧，我到阳台吹会儿风。',5,
                  end('嗯。外面凉，外套在椅背上。','椅背上的外套','留出一点距离后，再听到这句关心，你想回头吗？'))))))
      )
    }
  ];

  const $ = id => document.getElementById(id);
  const modes = [...document.querySelectorAll('.modes button')];
  const scripts = [...document.querySelectorAll('.scripts button')];
  // 仅本页内存。path 是当前走到的节点，last / previous 是最近两次不同的完整对话。
  const sessions = stories.map(() => ({path:[],last:null,previous:null}));
  const tail=path => path[path.length-1];
  let active=0, timer;
  const thread=$('thread');
  function element(tag,cls,text) {
    const el=document.createElement(tag);
    if (cls) el.className=cls;
    if (text) el.textContent=text;
    return el;
  }
  function button(text,action,cls) {
    const el=element('button',cls,text);
    el.type='button';
    el.onclick=action;
    return el;
  }
  function select(items,index) {
    items.forEach((item,i) => item.setAttribute('aria-pressed',String(index===i)));
  }
  function message(line,mine=false,first=false) {
    const {person,time}=stories[active];
    const row=element('div',mine?'message mine':'message');
    const content=element('div');
    if (!mine) row.append(element('span','avatar'));
    content.append(element('span',mine?'sr-only':'sender',mine?'我':person+(first?' · '+time:'')));
    content.append(element('p','bubble',line));
    row.append(content);
    thread.append(row);
  }
  function showSpace() {
    const level=tail(sessions[active].path)?.space || 3;
    const position=['靠近','稍靠近','居中','稍留白','留白'][level-1];
    $('space').style.setProperty('--space', (level*22-16)+'%');
    $('space').setAttribute('aria-label','这句回应的情绪空间，'+position);
  }
  function send(choice) {
    if (timer || checkSafetyCrisis(choice.reply)) return;
    const state=sessions[active];
    state.path.push(choice);
    showSpace();
    for (const item of $('choices').children) item.disabled=true;
    message(choice.reply,true);
    const typing=element('span','',stories[active].person+' 正在输入');
    typing.id='typing';
    typing.append(element('i'),element('i'),element('i'));
    thread.append(typing);
    thread.scrollTop=thread.scrollHeight;
    timer=setTimeout(() => {
      timer=null;
      typing.remove();
      message(choice.next.line);
      thread.lastElementChild.classList.add('enter');
      showTurn(true);
    },matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 840);
  }
  function showTurn(move=false) {
    const state=sessions[active];
    const {path,last}=state;
    const current=tail(path)?.next || stories[active].start;
    $('composer').hidden=!current.choices;
    $('review').hidden=!!current.choices;
    thread.scrollTop=thread.scrollHeight;
    if (current.choices) {
      const previousChoice=last?.path[path.length];
      $('turn-label').textContent='第'+('一二三'[path.length])+'次回应 · '+(last?'也可以换一种说法':'选一句你想说的');
      $('choices').replaceChildren(...current.choices.map(choice =>
        button(choice.reply,() => send(choice),choice===previousChoice?'was':'')));
      if (move) {
        $('choices').firstElementChild.focus({preventScroll:true});
        $('composer').scrollIntoView({block:'nearest'});
      }
    } else {
      // 改到同一句结局时保留原感受，不拿相同的一条路径做对比。
      if (!last || current!==tail(last.path).next) {
        state.previous=last;
        state.last={path,feeling:''};
      }
      showReview();
      if (move) {
        $('reflections').focus({preventScroll:true});
        $('reflections').scrollIntoView({block:'nearest'});
      }
    }
  }
  function resume(move=false) {
    clearTimeout(timer);
    timer=null;
    const story=stories[active];
    $('chat').dataset.script=active;
    $('story-title').textContent=story.title;
    $('situation').textContent=story.situation;
    select(scripts,active);
    thread.replaceChildren();
    message(story.start.line,false,true);
    for (const choice of sessions[active].path) {
      message(choice.reply,true);
      message(choice.next.line);
    }
    showSpace();
    showTurn(move);
  }
  function rewind(index) {
    const state=sessions[active];
    state.path=state.last.path.slice(0,index);
    resume(true);
    $('chat').scrollIntoView({block:'nearest'});
  }
  function showReview() {
    const {last,previous}=sessions[active];
    const change=previous ? last.path.findIndex((choice,i)=>choice!==previous.path[i]) : -1;
    function reflection(run,label) {
      const {title,line,note}=tail(run.path).next;
      const block=element('article','reflection');
      block.append(element('p','caption',label),element('h3','',title));
      if (change!==-1) {
        block.append(element('p','turning','我说「'+run.path[change].reply+'」'));
        block.append(element('p','',stories[active].person+'说「'+line+'」'));
      }
      block.append(element('p','',note));
      if (run.feeling) block.append(element('p','feeling','感受 · '+run.feeling));
      return block;
    }
    const update = () => {
      const blocks=[reflection(last,previous?'这一次':'这一幕的结局')];
      if (previous) blocks.unshift(reflection(previous,'上一次'));
      $('reflections').replaceChildren(...blocks);
      select([...$('feelings').children],feelings.indexOf(last.feeling));
    };
    const feelings=['松了口气','还牵挂','有点累','说不清'];
    $('feelings').replaceChildren(...feelings.map(name => button(name,() => {
      last.feeling=last.feeling===name?'':name;
      update();
    },'chip')));
    update();
    $('timeline').replaceChildren(...last.path.map(({reply},i) => {
      const point=button(reply,() => rewind(i));
      point.dataset.step=i+1;
      point.setAttribute('aria-label','倒带到第'+(i+1)+'次回应之前，'+reply);
      return point;
    }));
  }

  // 直接绘制完整聊天记录，避免截屏滚动区遗漏消息或从 file:// 读取外部图片污染画布。
  function saveChat() {
    const {last}=sessions[active];
    const story=stories[active];
    const ending=tail(last.path).next;
    const lines=[story.start.line,...last.path.flatMap(choice => [choice.reply,choice.next.line])];
    const messages=lines.map(line => line.split('\n').flatMap(text => text.match(/.{1,19}(?![，。？！、”])/gu)));
    const artHeight=messages.reduce((sum,rows)=>sum+rows.length*35+44,0);
    exportHealingCard({
      kicker:'关系小剧场 · 边界对话', title:ending.title, accent:'#d59b76',
      subtitle:'《'+story.title+'》'+(last.feeling?' · '+last.feeling:''),
      artHeight, quote:ending.note, filename:'心尖儿-边界对话-'+ending.title,
      art(ctx,x,y,w) {
        const font=getComputedStyle(document.documentElement).getPropertyValue('--sans');
        messages.forEach((rows,i) => {
          const mine=i%2===1;
          const h=rows.length*35+24;
          ctx.font='24px '+font;
          const width=Math.min(w-78,Math.ceil(Math.max(...rows.map(row => ctx.measureText(row).width)))+40);
          const left=x+(mine?w-width-70:70);
          ctx.fillStyle=mine?'#deeddd':'#f9ede1';
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(left,y,width,h,19);
          else ctx.rect(left,y,width,h);
          ctx.fill();
          ctx.fillStyle=mine?'#2e5345':'#654736';
          ctx.textAlign='left';
          rows.forEach((row,j)=>ctx.fillText(row,left+20,y+30+35*j,width-40));
          ctx.font='21px '+font;
          ctx.textAlign='center';
          ctx.fillText(mine?'我':story.person,x+(mine?w-28:28),y+30);
          y+=h+20;
        });
      }
    });
  }

  $('restart-chat').onclick=() => rewind(0);
  $('save-chat').onclick=saveChat;
  scripts.forEach((item,i) => item.onclick=() => {
    if (active===i) return;
    active=i;
    resume();
  });
  modes.forEach((item,i) => item.onclick=() => {
    if (item.getAttribute('aria-pressed')==='true') return;
    select(modes,i);
    $('chat').hidden=i!==0;
    $('explore').hidden=i!==1;
    if (i===0) resume();
    else clearTimeout(timer);
  });
  resume();
})();
