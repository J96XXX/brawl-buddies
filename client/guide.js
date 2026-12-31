(() => {
  const B=globalThis.BB,{svg,g,oval,path,star,head,hero,ink,bolt}=B.art
  const tag=(x,y,label,size=20,c='#fff')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="1000" fill="${c}" stroke="${ink}" stroke-width="6" paint-order="stroke">${label}</text>`
  const body=(i,x,y,k,rot=0)=>g('translate('+x+' '+y+') rotate('+rot+') scale('+k+')',hero(B.profile({hat:i%3},i)))
  function chest(){
    return path('M-53 31V-16Q-53 -43 -30 -43H31Q53 -43 53 -15V32Q53 43 42 43H-42Q-53 43 -53 31','#ee7832',7)+
      path('M-53 -1V-16Q-53 -43 -30 -43H31Q53 -43 53 -15V-1Z','#ffdf4c',6)+
      path('M-41 -26Q-38 -34 -23 -34H11','none',6,'#fff7ae')+oval(0,4,14,14,'#fff4c1',5)+oval(0,5,4,5,ink)
  }
  const trophy=()=>path('M-31 -29H-59Q-63 13 -23 11 M31 -29H59Q63 13 23 11','none',10,'#ffae26')+
    path('M-38 -42H38Q40 12 10 19V35H30V49H-30V35H-10V19Q-40 12 -38 -42Z','#ffca2a',6)+
    star(0,-13,22,'#fffbd6')
  const steps=[
    ['走格夺杯','先掷骰，再沿箭头走。岔路口可以自己选方向。达到目标杯数或打完最后一轮，就进入颁奖。',()=>{
      const road=[62,140,218,296,374].map((x,i)=>{
        const y=103+Math.sin(i*1.4)*23
        return oval(x,y+6,36,23,'#5e45c7',5)+oval(x,y,36,22,['#8af4ee','#ffc849','#e7aeff','#65edb4','#ff8faa'][i],5)
      }).join('')
      return road+body(0,79,63,.19,-9)+g('translate(353 62) scale(.74)',trophy())+tag(196,90,'➜',36)
    }],
    ['攒够 40 把钥匙','金色钥匙格加 5。凑够 40 把，经过宝箱就能兑换奖杯。团队赛由全队一起支付。',()=>
      oval(52,65,22,22,'#ffcc41',5)+oval(52,65,8,8,ink)+path('M71 65H114V82H100V74H71Z','#ffcc41',4)+tag(80,129,'× 40',24)+
      g('translate(212 81)',chest())+tag(293,91,'➜',29)+g('translate(364 82)',trophy())],
    ['道具先手，留意体力','掷骰前能用一件道具。问号格给普通道具，粉色星箱给超级道具。体力归零会掉四分之一钥匙，下回合满血复活。',()=>
      body(1,88,66,.27,-8)+body(2,344,66,.27,12)+g('translate(212 69) scale(1.55)',bolt())+tag(212,145,'−10 ♥',24,'#ff8a9b')],
    ['每轮都上场','小游戏倒数三秒后开赛。方向键移动，空格执行动作，手机用下方按键。名次决定奖励和下一轮的行动顺序。',()=>
      [0,1,2].map((i)=>g('translate('+(116+i*98)+' '+[95,58,109][i]+')',
        oval(0,32,52,18,'#6750ce',5)+g('scale(.26)',head(B.profile(null,[1,0,2][i])))+tag(0,46,[2,1,3][i],24))).join('')],
    ['带上损友，一起出发','联机地址已预填。房主点「创建房间」，朋友在「加入房间」输入六位码。也可以单人挑战 AI 或本地同屏。',()=>
      body(2,69,65,.23,-14)+body(4,373,63,.22,12)+path('M122 51H302V110H122Z','#5736bf',6)+tag(212,92,'K7T9AX',32,'#ffdf45')]
  ]
  B.tutorial=i=>{
    const [title,detail,illustration]=steps[i]
    const art=svg('0 0 430 166',star(105,23,10)+star(330,135,12)+star(266,39,16,'#fff079')+illustration())
    return B.dialog('新手航线　'+(i+1)+' / 5',`<div class="guideArt">${art}</div>
      <div class="guideSteps">${steps.map((_,n)=>B.btn('guide:'+n,'','step'+(i===n?' lit':''))).join('')}</div>
      <h2>${title}</h2><p>${detail}</p><div class="options">
      ${B.btn('skip','跳过','plain')}${i?B.btn('guide:'+(i-1),'上一步'):''}
      ${B.btn(i===4?'skip':'guide:'+(i+1),i===4?'出发！':'下一步','cta gold')}</div>`,'guide')
  }
  B.mapCard=(id,selected,can)=>{
    const map=B.maps[id],{floor,rim}=map.art
    const lines=map.tiles.flatMap(t=>t.next.map(n=>path('M'+t.x+' '+t.y+'L'+map.tiles[n].x+' '+map.tiles[n].y,'none',29,rim))).join('')
    const points=map.tiles.map((t,i)=>oval(t.x,t.y,38,33,i%3===0?'#ffde53':'#fff8fc',12)).join('')
    return B.btn('map:'+id,`<span class="plan" style="background:${floor}">${svg('0 0 1200 660',lines+points+g('translate(606 319) scale(2.14)',chest()))}</span>
      <strong>${selected?'✓ ':''}${map.name}</strong>`,'mapCard chip'+(selected?' selected':''),!can)
  }
})()
;(() => {
  const B=globalThis.BB,{btn,icon}=B
  B.welcome=()=>B.dialog('走格夺杯',`<div class="tryout">
    <div class="demoTrack">${icon('dice')} <span>→</span> 40 钥匙 <span>→</span> ${icon('cup')}</div>
    <p>攒够 40 把钥匙，经过金杯格自动换一杯。每轮小游戏都能赚钥匙。</p>
    ${btn('learn','跟着玩一轮 '+icon('play'),'cta gold')}
    <small>单人练习 · 约 30 秒学会走格 · 开局送 40 钥匙</small>
    ${btn('skip','跳过练习，自己开局','chip')}</div>`,'guide')
  B.practice=p=>{
    // A reproducible short match. The player can still choose either legal exit.
    const s=B.create({rounds:1,enabled:['race']},[p],461)
    for(const q of s.players)q.bag=[]
    s.players[0].keys=40
    return s
  }
  B.lesson=s=>{
    if(s.phase==='intro')return ['4 / 4','看规则，准备比赛','ready']
    if(B.active(s).id!==0)return ['4 / 4','等所有人走完，接着比小游戏','']
    if(s.phase==='turn')return ['1 / 4','点掷骰，向金杯出发','roll']
    if(B.rolling(s))return ['1 / 4',B.revealed(s)?'已掷出 '+s.die+' 点':'等骰子落定','']
    if(s.phase==='route')return ['2 / 4','选主路，正好经过金杯','route:'+B.destination(s,B.active(s)).to]
    if(s.phase==='claim')return ['2 / 4','选收取钥匙，向路过的对手收费','claim:keys']
    if(s.phase==='pause')return ['3 / 4',s.players[0].cups?'已换 1 杯，交给下一位':'落格已结算，交给下一位','handoff']
    return ['2 / 4','跟着亮起的格子走','']
  }
  B.coach=s=>{
    const [step,caption,target]=B.lesson(s)
    return `<span>${step}</span><strong>${caption}</strong>${['ready','handoff'].includes(target)?
      btn(target,target==='ready'?'准备好了':'下一位','chip guidedAction'):''}${btn('leaveLesson','跳过','plain')}`
  }
  // Keep the rule, actual inputs and scoring criterion together during the preview.
  const cards={
    push:['把对手震出不断收缩的圆台','方向移动 · 动作震开','生存越久越好'],
    pass:['鼓球引爆前传给别人','方向靠近 · 动作传球','传球 +1，爆炸 −5'],
    traffic:['穿过车流，反复到达对岸','方向移动 · 撞车退回','过街 +100，拼剩余距离'],
    storm:['躲开流星，保护三颗心','方向移动','比生存时间与剩余护心'],
    race:['冲过三条金色加速带','从左开始，左右交替点按 · 金带上按动作','先冲线胜，未到看距离'],
    dig:['在亮点多的格子抢先挖矿','方向选格 · 动作挖矿','累计矿石价值最高胜'],
    math:['快速选出算式的正确答案','左、上、右分别选择三个答案','越快越高，答错 −2'],
    beat:['音符到中央时踩准拍点','在判定线上点动作','越准越高，空拍 −1'],
    cloud:['逐台跳向山顶的红旗','左右助跑 · 动作起跳','登得越高越好，争先到旗'],
    tank:['借掩体躲炮并击中对手','方向转炮和移动 · 按住动作射击','命中 +3，被击 −1'],
    maze:['穿过回廊收集萤石','方向移动 · 触碰拾取','金石 +5，蓝石 +2'],
    crown:['夺取皇冠并守住它','方向移动 · 动作冲刺抢冠','累计持冠时间最长胜'],
    laser:['跳过低光束，避开高光束','红光点动作跳 · 蓝光留在地面','连续躲过得分更高'],
    ski:['控制惯性滑过旗门','左右压刃 · 下键刹车','穿过门心多得分'],
    echo:['记住方向顺序，翻牌后复现','依次点按方向','每步答对加分，全对再 +5'],
    gallery:['瞄准移动靶，避开红叉','方向瞄准 · 动作射击','金靶 +5，绿靶 +2'],
    reel:['等浮标出现「咬！」再收线','按住动作收线 · 红区前松手','成功入篓累计得分'],
    stack:['让布丁尽量对齐，逐层叠高','点动作落下','叠放得分，对齐有加成'],
    hoop:['看落点光标，把球投进篮筐','按住动作蓄力 · 松手投球','入筐 +3，空心再 +2'],
    circuit:['翻转十字范围的灯，清空灯盘','方向选灯 · 动作翻转','每次全灭 +10'],
    glide:['穿过风铃，避开红色风洞','按住动作抬翼 · 松手俯冲 · 左右微调','风铃连击加分，红区扣分'],
    drift:['顺时针绕场，避免擦墙','左右转向 · 急弯按动作漂移','比完成圈数和赛道进度'],
    tow:['把同色货舱拖进标记圈','靠近后按住动作挂索 · 方向拖运','交货得分，同队合力提速'],
    ricochet:['用挡板接弹珠打碎糖砖','左右移动 · 接球时按住动作蓄能','漏接 −3，清盘 +10']
  }
  B.ruleCard=(s,keys)=>{
    const m=s.mini,[goal,input,score]=cards[m.id]
    return `<section class="intro panel pop"><small>${m.duel?'星杯单挑 · 胜者 +1 杯，平局无奖':'小游戏阶段 · '+(B.minis[m.id].time/20)+' 秒'}</small>
      <h2>${B.minis[m.id].name}</h2><p>${goal}</p><div><b>操作</b> ${input}</div>
      <div><b>获胜</b> ${score}${score.includes('胜')?'':' · 高分胜'}</div><strong>${keys}</strong></section>`
  }
})()
