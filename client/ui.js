(() => {
  'use strict'
  const B=globalThis.BB, {icon,avatar,colors}=B
  const esc=B.esc=v=>String(v).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[s])
  const btn=B.btn=(key,label,cls='chip',disabled=false)=>`<button class="${cls}" data-do="${key}" ${disabled?'disabled':''}>${label}</button>`
  const pick=(key,label,active,disabled=false)=>btn(key,label,'chip'+(active?' selected':''),disabled)
  const range=(min,max)=>Array.from({length:max-min+1},(_,i)=>i+min)
  const select=(id,label,value,min,max,disabled=false)=>`<label>${label}<select id="${id}" ${disabled?'disabled':''}>${range(min,max).map(i=>`<option ${i===value?'selected':''}>${i}</option>`).join('')}</select></label>`
  const group=(text,body)=>`<section class="group"><h3>${text}</h3>${body}</section>`
  B.dialog=(title,content,extra='')=>`<div class="veil"><section class="panel pop ${extra}" role="dialog" aria-label="${title}">
    <header><h2>${title}</h2>${btn('close',icon('close'),'round')}</header>${content}</section></div>`
  B.outfit=(p)=>`<div class="outfit">
    <div class="model">${B.art.svg('-320 -270 665 590',B.art.hero(p))}</div>
    <div class="custom"><input id="name" maxlength="20" value="${esc(p.name)}" aria-label="玩家昵称" placeholder="昵称 · 最多 10 字">
    <div class="heroes">${B.names.map((n,i)=>pick('hero:'+i,avatar(B.profile(null,i))+n,p.hero===i)).join('')}</div>
    <div class="palette">${colors.map((c,i)=>btn('color:'+i,`<i style="background:${c}" aria-label="配色 ${i+1}">${i===p.color?'✓':''}</i>`,'swatch')).join('')}</div>
    <div class="options">${['原装','风镜','皇冠','耳机'].map((n,i)=>pick('hat:'+i,n,p.hat===i)).join('')}</div>
    ${btn('saveLook','保存造型','cta gold')}</div></div>`
  const original=colors.slice(),teams=B.teamColors.slice()
  const contrast=['#ffa900','#65cfff','#ff9fd5','#fff073','#b8a5ff','#70efcf','#ff8056','#fff9e9']
  const marks=['●','▲','◆','■','✚','☾','✿','★']
  B.mark=id=>B.contrast?marks[id]||'':''
  const team=id=>B.mark(id)+B.teamNames[id]
  B.palette=on=>{
    B.contrast=on
    colors.splice(0,8,...(on?contrast:original))
    B.teamColors.splice(0,4,...(on?contrast.slice(0,4):teams))
  }
  const display={contrast:'色盲友好配色与图标',reduced:'减少动效',large:'大号文字'}
  B.displayLabel=k=>display[k]+'　'+(B[k]?'开启':'关闭')
  B.settings=(url,inGame)=>`<div class="stack">
    ${btn('music','背景音乐　'+(B.sound.music?'开启':'关闭'))}
    ${Object.keys(display).map(k=>`<button class="chip" id="${k}" data-do="display:${k}" aria-pressed="${B[k]}">${B.displayLabel(k)}</button>`).join('')}
    <small>显示设置仅保存在本机。减少动效也会跟随系统设置。</small>
    ${!inGame?'<label>联机中继地址<input id="url" type="url" value="'+esc(url)+'" placeholder="wss://…workers.dev"></label>'+btn('saveSettings','保存设置','cta gold'):btn('confirmExit','离开对局','cta pink')}
    </div>`
  B.connectUI=(url,create,resume)=>`<div class="stack">
    ${!create?`<label>六位房间码<input id="code" maxlength="6" placeholder="输入房间码" autocomplete="off" spellcheck="false"></label>`:''}
    <label>联机中继地址<input id="url" type="url" value="${esc(url)}" placeholder="wss://…workers.dev"></label>
    <p class="sub">${url?'所有玩家需连接同一中继。':'尚未设置中继。请填写已部署的 Worker 地址。离线模式无需配置。'}</p>
    ${create?btn('online:create','创建房间','cta gold'):btn('online:join','加入派对','cta gold')+btn('online:watch','仅观战')}
    ${resume?.token?btn('online:resume','重回房间 '+esc(resume.code)):''}
    </div>`
  B.help=()=>`<div class="manual">
    ${btn('guide:0','重看图文教程 '+icon('play'),'cta gold')}
    ${group('认路','<p>沿亮色外环顺时针前进。双箭头标出捷径，标注节省的格数。金色光柱是奖杯位置，粉色星箱送超级道具。站在已错过的杯格上，需要再次经过才能兑换。</p>')}
    ${group('地图事件',Object.values(B.maps).map(m=>'<p><b>'+m.name+'</b>　'+m.event.hint+'</p>').join(''))}
    ${group('卧底赛','<p>'+B.radioGuide+'</p>')}
    ${group('组队规则','<p>按席位循环分队。全队合计钥匙、奖杯和积分，个人背包和体力独立。友伤默认关闭，同队领地始终免费。人数不均可选人均排名，按人均杯数、积分、钥匙依次比较。满编队用设定杯数，小队收官目标等比例向上取整。5–7 人分四队且启用人均排名时，图板单人队额外获 6 把钥匙和一面晶壳盾，已有盾则补苏打补剂。每轮仍只行动一次。</p>')}
    ${group('01　登上汽泡星港','<p>常规赛每人 30 体力、15 把钥匙。按顺序掷 1–8 点，沿箭头前进，遇岔路选高亮的编号。经过金杯格（金箱）自动花 40 钥匙得 1 杯，经过粉色星箱得超级道具。开启快闪箱时，从第 2 轮起每轮另有一只限时金箱，开一次即消失。岔路提示从当前位置走该出口到最近宝箱及星箱的最少格数，不计算涡轮加步；红字是下一格潜在伤害。</p>')}
    ${group('02　巧用格子','<p>金钥匙 +5，绿十字 +10 体力，闪电 −8 体力，问号送道具。经过连片旗帜可占领收取体力或钥匙。粉色齿轮格切换汽阀，经过蓝色 » 获得 3 把钥匙或多走 2 步。</p><p>受伤掉钥匙，体力清零掉四分之一，下次行动满血回码头。每回合投骰前可用一件道具，背包满 5 件后新道具替换最早一件。</p>')}
    ${group('03　争夺星杯','<p>每轮小游戏按名次发钥匙，前两名得道具。比赛名次决定下轮顺序。奖杯达标或轮数用尽时按胜场、输出、承伤追加成就杯，同杯比积分和钥匙。小游戏模式只比积分。</p>')}
    ${group('04　操作','<p>单人用 WASD 或方向键移动，空格执行动作，回车掷骰。触屏使用下方按键。同屏按各自键位操作。联机掉线后 AI 暂代，可从加入房间重连。</p>')}
    ${group('普通道具',catalog(B.normal))}${group('超级道具',catalog(B.special))}
    ${group('竞技项目',Object.values(B.minis).map(m=>'<p><b>'+m.name+'</b>　'+m.rule+'</p>').join(''))}
    </div>`
  const catalog=list=>list.map(k=>'<p><b>'+B.items[k][0]+'</b>　'+B.items[k][1]+'</p>').join('')
  B.layoutKeys=[
    ['KeyA','KeyD','KeyW','KeyS','Space'],['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'],
    ['KeyJ','KeyL','KeyI','KeyK','KeyO'],['KeyF','KeyH','KeyT','KeyG','KeyY'],
    ['Numpad4','Numpad6','Numpad8','Numpad5','Numpad0'],['Digit1','Digit3','Digit2','KeyQ','KeyE'],
    ['KeyV','KeyN','KeyB','KeyM','KeyC'],['Digit7','Digit9','Digit8','Digit0','Minus']
  ]
  B.keyNames=['WASD · 空格','方向键 · 回车','IJKL · O','TFGH · Y','小键盘 8456 · 0','上2 左1 下Q 右3 · E','上B 左V 下M 右N · C','上8 左7 下0 右9 · −']
  B.lobby=({kind,me,room,rules:r,profiles,humans})=>{
    const online=!!room,can=!online||room.host===me
    const classic=online&&(room.classic||r.teams==null)
    const season=!online||room.stage===3
    const pool=classic?B.classic:season?Object.keys(B.minis):B.second
    const teams=r.teams||0
    const name=online?'联机房间':kind==='solo'?'单人派对':'本地同屏'
    const members=range(0,r.size-1).map(id=>{
      const m=room?.members.find(q=>q.id===id)
      const p=online?m?.profile:id<humans?profiles[id]:null
      const editable=online?id===me:!!p
      return btn('edit:'+id,avatar(p||B.profile(null,id))+`<span>${teams?'<b style="color:'+B.teamColors[id%teams]+'">'+team(id%teams)+' </b>':''}${teams?'':B.mark(id)}P${id+1} · ${esc(p?.name??B.names[id])}</span><small>${online?(m?(m.online?(id===room.host?'房主':'已入座'):'离线代打'):'待加入 · AI'):p?B.keyNames[id]:'AI 补位'}</small>`,'member'+(editable?' mine':''),!editable)
    }).join('')
    return `<section class="page"><header class="pageTitle">${btn('exit',icon('back'),'round')}<h2>${name}</h2>
      ${kind==='solo'?btn('learn','新手练习'):''}${online?btn('copy','房间码 '+room.code+' '+icon('link'),'chip code'):''}</header>
      <div class="panel lobby">
        <section class="seats"><h3>参赛阵容 <small>${online?'你的席位可换装':'点击真人头像换装'}</small></h3>
          <div class="members">${members}</div>
          ${kind==='local'?select('humans','同屏玩家',humans,2,r.size):''}
          ${!classic?`<h3>分队与难度</h3>
          <div class="options">${[0,2,4].map(n=>pick('teams:'+n,n?n+' 组':'个人',teams===n&&!r.spy,!can)).join('')}${season?pick('spy','卧底赛',r.spy,!can):''}</div>
          ${r.spy?'<p class="desc">每轮调频、讨论、匿名指认。'+(r.size>=7?'两名':'一名')+'卧底干扰达标且未全部落网即胜。★ 领跑者行动增强。'+(kind==='local'?'同屏请轮流私看。':'')+'</p>':''}
          ${!season?'<small>兼容房间 · 16 项，升级中继与客户端可用深海赛季。</small>':''}
          ${teams?`<div class="teamRule">${pick('friendly','道具友伤 · '+(r.friendly?'开':'关'),r.friendly,!can)}
            ${r.size%teams&&season?pick('fair',r.fair?'人均排名':'总量排名',r.fair,!can):''}
            <small>${r.size%teams&&r.fair?teams===4&&r.mode==='board'?'小队目标折算，单人队 +6 钥匙和防具或补剂':'小队杯数目标按人数折算':'队伍按席号轮流分配'}<br>全队合计钥匙、奖杯与积分</small></div>`:''}
          <div class="options difficulty"><small>小游戏 AI</small>${['轻松','标准','高手'].map((v,n)=>pick('difficulty:'+n,v,r.difficulty===n,!can)).join('')}</div>`:'<p class="sub">兼容房间 · 第一季八项个人赛</p>'}
          ${online?'<div id="chatLog">'+B.chat(room)+'</div>'+btn('chat',icon('chat')+' 聊天 / 表情'):''}
        </section>
        <section class="rules">
          <h3>比赛模式</h3>
          <div class="options modes">${pick('mode:board',icon('dice')+'图板夺杯',r.mode==='board',!can)}${pick('mode:mini',icon('pad')+'小游戏积分',r.mode==='mini',!can)}</div>
          ${!classic&&r.mode==='board'?`<div class="options maps">${Object.keys(B.maps).filter(id=>season||id!=='radio').map(id=>B.mapCard(id,r.map===id,can)).join('')}</div>`:''}
          <p class="desc">${r.mode==='board'?B.maps[r.map].event.hint:'连玩选中的竞技项目，按名次累积积分'}</p>
          ${season&&r.mode==='board'?'<div class="teamRule">'+pick('flash','快闪箱 · '+(r.flash?'开':'关'),r.flash,!can)+'<small>第 2 轮起每轮再投放 1 箱 · 40 钥匙开箱</small></div>':''}
          <div class="options numbers">${select('size','总人数',r.size,4,8,!can)}${r.mode==='board'?select('target','目标奖杯',r.target,1,10,!can):''}${select('rounds','轮次上限',r.rounds,1,30,!can)}</div>
          <h3>小游戏池 <small>${r.enabled.length} / ${pool.length} 已选</small> ${btn('toggleAll',r.enabled.length===pool.length?'只留首项':'全选','plain',!can)}</h3>
          <div class="minis">${pool.map(id=>pick('enable:'+id,(r.enabled.includes(id)?'✓ ':'○ ')+B.minis[id].name,r.enabled.includes(id),!can)).join('')}</div>

        </section>
      </div>
          <div class="launch">${btn('start',!can?'等待房主开始':'开始派对 '+icon('play'),'cta gold',!can)}</div>
    </section>`
  }
  B.chat=room=>room?.chat.slice(-4).map(o=>`<p><b>${Number.isInteger(o.id)?'P'+(o.id+1)+' · ':''}${esc(o.name)}</b>　${esc(o.text)}</p>`).join('')||'<p class="sub">还没有消息</p>'
  B.chatBox=(room,me)=>`<div class="stack"><div id="messages">${B.chat(room)}</div>
    ${me===-1?'观战中':`<input id="chat" maxlength="160" aria-label="聊天内容" placeholder="最多 80 字"><small>6 秒最多 4 条，含表情，请勿重复发送。</small><div class="options">${B.wire.emotes.map((e,i)=>btn('emoji:'+i,e,'plain')).join('')}</div>${btn('send','发送','cta blue')}`}</div>`
  B.teamStrip=s=>B.standings(s).map(t=>`<span style="--team:${B.teamColors[t.id]}">${team(t.id)}
    ${s.rules.mode==='board'?' ⚿ '+t.keys+' ★ '+t.cups+(t.goal?'/'+t.goal:''):''} · ${t.points}分</span>`).join('')
  B.badges=s=>{
    const mini=['intro','count','play'].includes(s.phase)
    return s.players.map(p=>{
      const a=mini?s.mini.actors.find(a=>a.id===p.id):null
      const mood=p.hp<=8||a?.out?'hurt':!mini&&p===B.active(s)?'focus':p.cups?'joy':'calm'
      const val=mini?(a?(a.out?'出局':Math.round(a.score)+' 分'):'观战'):`<i>♥${p.hp}</i> <b>⚿${p.keys}</b> <span>★${p.cups}</span>`
      return `<div style="--p:${colors[p.color]}" class="badge ${!mini&&B.active(s)===p?'current':''}">${avatar({...p,mood})}
        <section><strong>${s.rules.teams?'':B.mark(p.id)}P${p.id+1} ${s.rules.teams?'<b style="color:'+B.teamColors[p.team]+'">'+team(p.team)+'</b> ':''}${esc(p.name)}</strong><small>${val}</small></section></div>`
    }).join('')
  }
  B.phaseTitle=s=>['intro','count','play'].includes(s.phase)?'小游戏阶段':
    s.phase==='pause'||s.phase==='rank'?'结算阶段':s.phase==='remote'?'道具阶段':
    s.phase==='turn'||B.rolling(s)?'投骰阶段':'移动阶段'
  B.progressBar=(s,p,own,seat)=>{
    const me=s.players[seat],who=me||p
    const actor='P'+(p.id+1)
    const prompt=s.phase==='route'?'选方向':s.phase==='claim'?'选收费':s.phase==='remote'?'遥控星雷':
      s.phase==='pause'?'结算':B.rolling(s)?'投骰中':s.phase==='walk'?'剩 '+s.steps+' 步':
      p.used||p.locked||!p.bag.length?'掷骰':'道具或掷骰'
    const turn=s.mini?(s.mini.duel?'星杯单挑':'全员竞技')+
      (s.phase==='intro'?' · 看规则':s.phase==='count'?' · 倒计时':' · 比赛中'):
      (s.cursor+1)+'/'+s.order.length+'　'+(p.bot?'AI ':own?'轮到 ':'等待 ')+actor+' · '+prompt
    const panel='<div class="phaseLine"><strong>'+B.phaseTitle(s)+'</strong><span>'+turn+'</span></div>'
    if(s.rules.mode!=='board')return panel+'<span>P'+(who.id+1)+' · '+who.points+' 分</span>'
    const approaching=s.phase==='walk'&&p===who&&B.isChest(s,p.pos)&&
      s.cues?.some(e=>e.kind==='step'&&e.tick===s.since&&e.id===who.id)
    const r=approaching?{chest:0,goal:who.pos}:B.destination(s,who)
    const purse=s.rules.teams?team(who.team)+'队':''
    return panel+'<div class="statLine"><span class="funds">'+purse+'钥匙 '+B.balance(s,who)+'/40</span>'+
      '<span class="distance">'+icon('cup')+'P'+(who.id+1)+' '+(r.goal===s.flash?'限时':'')+'距杯 '+r.chest+' 格</span>'+
      '<span>'+(s.rules.teams?'队':'')+'第 '+B.rankOf(s,who)+' 名</span></div>'
  }
  B.actions=(s,p,own,guide='')=>{
    const action=(k,label,cls='chip')=>btn(k,label,cls+(guide===k?' guidedAction':''))
    const a=avatar({...p,mood:p.hp<=8?'hurt':'focus'})+`<div class="turn"><strong>P${p.id+1} · ${esc(p.name)}</strong><small>${p.bot?'AI 行动中':!own?'观看行动':'你的回合'}${p.locked?' · 封印中':''}</small></div>`
    let choices=''
    if(s.phase==='turn'&&own) {
      choices=`<div class="bag">${p.bag.map((k,i)=>btn('item:'+i,B.items[k][0],'chip '+(B.special.includes(k)?'rare':''),p.used||p.locked)).join('')}</div>`+action('roll',icon('dice')+'掷骰','cta gold')
    } else if(s.phase==='claim'&&own) choices='占领领地 '+action('claim:hp','抽取体力')+action('claim:keys','收取钥匙')
    else if(s.phase==='route') {
      const info=B.routeInfo(s,p)
      choices='<div class="fork">'+info.map((r,i)=>{
        const effect=[r.keys?(r.keys>0?'+':'')+r.keys+' 钥匙':'',r.jet?'加 2 步':'',r.claim?'可占领':'',r.heal?'回血':''].filter(Boolean)
        if(r.danger)effect.push('<em>潜伤 '+r.danger+'</em>')
        const lane=r.lane
        const route=r.direction+' '+(lane?lane.name+' · 省'+lane.saved+'格':i?'支线':'主路')
        const reaches=s.steps>=r.chest&&B.balance(s,p)>=40
        if(r.toll==='keys'&&r.keys!==-4)effect.push('含收费 4')
        const price=effect.join(' ')||(reaches?'可达金杯':'免费')
        const tag=p.bot&&B.shortcut(s,p)===r.to?'AI 选 ':''
        return btn('route:'+r.to,'<b>'+tag+route+' #'+r.to+'</b><small>'+(r.goal===s.flash?'限时':'')+'金箱 '+r.chest+' 格 · 星箱 '+r.supply+' 格</small>'+
          '<small>'+price+(lane?' · 汇入 #'+lane.to:'')+'</small>','chip'+(tag?' chosen':'')+(guide==='route:'+r.to?' guidedAction':''),!own)
      }).join('')+'</div>'
    } else if(s.phase==='walk')choices=!B.revealed(s)?'投骰中…':'掷出 '+s.die+'　·　剩 '+s.steps+' 步'
    else if(s.phase==='turn')choices=p.used?'已用道具 · 等待掷骰':p.bot?'准备投骰':'正在选择道具或掷骰'
    else if(s.phase==='claim')choices='正在选择领地收费方式'
    else if(s.phase==='pause')choices='行动结束 · '+(s.cursor+1<s.order.length?'下一位 P'+(s.order[s.cursor+1]+1):'准备小游戏')
    else choices=esc(s.log.at(-1)?.msg??'准备出发')
    return a+'<div class="choices">'+choices+'</div>'
  }
  B.itemBox=(s,p,i)=>{
    const item=p.bag[i],opts=B.options(s,p,item),kind=B.items[item][2]
    const ordered=kind==='wish'?[...opts.slice(1),'rest']:opts
    const cost=item==='swap'?'换位后结束本次行动':item==='wish'?'飞到箱前仍需投骰 · 休眠会结束本次行动':'本回合仅能使用一件'
    return B.dialog(B.items[item][0],`<div class="stack itemMenu"><p>${B.items[item][1]}</p><small>${cost}</small>
      ${ordered.length?ordered.map(t=>{
        const label=kind==='wish'?(t==='rest'?'休眠至下轮 · 放弃投骰':t==='jump'?'飞往常驻箱前':t==='blink'?'飞往快闪箱前':'指定 · '+B.minis[t].name):
          t===p.id?'立即使用':'P'+(t+1)+' · '+esc(s.players[t].name)+'　♥ '+s.players[t].hp
        return btn('use:'+i+':'+t,label+(item==='swap'?' · 跳过掷骰':''),t==='rest'||item==='swap'?'chip finalAction':'chip')
      }).join(''):'<p class="sub">射程内没有对手。</p>'}</div>`)
  }
  B.pads=(ids,local)=>{
    return ids.map(id=>`<div class="pad" data-seat="${id+1}" data-id="${id}">
      <div class="arrows">${[[1,'←'],[4,'↑'],[8,'↓'],[2,'→']].map(([mask,arrow])=>`<button data-k="${mask}" aria-label="P${id+1} ${arrow}">${arrow}</button>`).join('')}</div>
      <span>P${id+1} · ${B.keyNames[local?id:0]}</span>
      <button class="fire" data-k="16">动作</button></div>`).join('')
  }
  function confetti(){
    const pieces=Array.from({length:52},(_,i)=>
      `<i style="left:${i*47%101}%;background:${colors[i%8]};animation-delay:-${i*.36}s;animation-duration:${3+i%6*.45}s"></i>`)
    return '<div class="confetti" aria-hidden="true">'+pieces.join('')+'</div>'
  }
  function teamTable(s,end){
    if(!s.rules.teams||s.mini?.duel&&!end)return ''
    const rows=end?s.teamPodium:B.standings(s)
    return `<div class="teamTable"><h3>${end?'团队冠军 · '+team(rows[0].id)+'队':'团队总榜'}${rows[0].goal?' · 按人均排名':''}</h3>
      ${rows.map((t,i)=>`<div style="--team:${B.teamColors[t.id]}"><b>${i+1} · ${team(t.id)}</b><small>${t.ids.map(n=>'P'+(n+1)).join(' ')}</small>
      <span>${s.rules.mode==='board'?t.cups+' 杯　'+t.keys+' 钥匙　':''}${t.points} 积分${t.goal?' · 人均 '+(t.points/t.ids.length).toFixed(1)+' 分':''}</span></div>`).join('')}</div>`
  }
  B.results=(s,host)=>{
    const end=s.phase==='end',duel=s.mini?.duel
    const spy=end&&s.radio
    const title=spy?'电台授勋 · '+(spy.winner==='crew'?'侦探守台成功':'卧底截获电台'):end?'星港颁奖典礼':duel?'单挑结果':B.minis[s.mini.id].name+' · 排名'
    const rows=end?s.podium.map(id=>({id})):s.results
    const champ=s.players[spy?spy.mvp:end&&s.rules.teams?s.podium.find(id=>s.teamPodium[0].ids.includes(id)):rows[0].id]
    const board=s.rules.mode==='board'
    return `<div class="finish ${end?'finale':'podium'}">${!B.reduced?confetti():''}<section class="panel pop result">${!end?'<small class="stageBadge">第 '+s.round+' / '+s.rules.rounds+' 轮 · 结算阶段 · '+(duel?'单挑颁奖':'本轮颁奖')+'</small>':''}<h2>${icon('cup')}${title}</h2>
      ${spy?B.faction(s):teamTable(s,end)}${end?B.replay(s):''}<div class="summary"><div class="winner">${end?B.victory(champ):B.art.svg('-320 -270 665 590',B.art.hero({...champ,mood:"joy"}))}
      <h3>${!end&&duel&&!rows[0].cup?'平局 · 不加杯':esc(champ.name)+(spy?' · 胜方之星':s.rules.teams?(end?' · 冠军队代表':' · 个人第一'):'　冠军')}</h3>
      ${end?s.awards.map(a=>`<p>${a.name} · ${a.ids.map(i=>'P'+(i+1)).join(' / ')} ${spy?' · '+a.value+a.unit:board?' +1 杯':''}</p>`).join(''):''}
      </div>
      <div class="records">${spy?'<h3>竞技记录 · 不影响阵营结算</h3>':s.rules.teams?'<h3>个人榜</h3>':''}${rows.map((r,i)=>{
        const p=s.players[r.id]
        const score=end?(board?p.cups+' 杯 · ':'')+p.points+' 积分':r.score+' 分'
        const reward=end?(board?p.keys+' 钥匙':'胜场 '+p.stats.wins):duel?(r.cup?'+1 杯':''):board?'+'+r.keys+' 钥匙 '+(r.item?B.items[r.item][0]:''):'+'+r.points+' 积分'
        return `<div style="--delay:${i*45}ms"><b>${i+1}</b>${avatar(p)}<span>P${p.id+1} · ${esc(p.name)}</span><section>${score}<small>${reward}</small></section></div>`
      }).join('')}</div></div>
      ${end?'<div class="options">'+btn('exit','返回主页')+btn('again',host?'再来一局':'等待房主','cta gold',!host)+'</div>':'<div class="sub">'+(duel?'返回 P'+(B.active(s).id+1)+' 的回合':s.radio?'进入电台':s.round>=s.rules.rounds?'即将总颁奖':board?'下轮先手 P'+(s.order[0]+1):'准备下一轮')+'　<span id="timer"></span></div>'}
      </section></div>`
  }
})()
