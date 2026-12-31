(() => {
  'use strict'
  const B=globalThis.BB, $=q=>document.querySelector(q)
  const app=$('#app'),modal=$('#modal'),bar=$('#toolbar')
  const {btn,icon,esc,dialog,storage}=B
  const profiles=B.names.map((_,i)=>B.profile(storage.get('look'+i,i?null:{hat:1}),i))
  let rules=B.rules(storage.get('rules',{})),url=B.relayBase(storage.get('relay',''))||B.relayURL
  let kind='',game=null,room=null,net=null,humans=1,me=0,editing=0,draft
  let fastBots=storage.get('fastBots',false),badgeKey='',progressKey=''
  let clip=0,nextClip=0,auto=false
  function stepClip(delta){
    if(!game?.reel?.length||!$('#clip'))return
    clip=(clip+delta+game.reel.length)%game.reel.length
    $('#clip').innerHTML=B.reelCard(game,clip)
    nextClip=performance.now()+3250
    B.sound.play('score')
  }
  let uncovered=-1,recentChat=[]
  let guided=storage.get('guided',false),tour=false,practice=false,handed=false,lastHint=''
  let stage='',stamp='',lastSound=0,lastBeat='',toastId,lastMsg='',lastPhase=''
  const held=new Map(), sent=new Map()
  B.sound.on=storage.get('sound',true)
  B.sound.music=storage.get('music',true)
  const systemMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const display=storage.get('display',{})
  const prefs={contrast:display.contrast===true,large:display.large===true,reduced:display.reduced===true}
  function applyDisplay(){
    B.palette(prefs.contrast)
    B.large=prefs.large
    B.reduced=prefs.reduced||!!systemMotion?.matches
    for(const key of Object.keys(prefs)) {
      document.documentElement?.classList.toggle(key,B[key])
      const control=$('#'+key)
      if(control){
        control.textContent=B.displayLabel(key)
        control.setAttribute?.('aria-pressed',String(B[key]))
      }
    }
    if(B.reduced)auto=false
  }
  applyDisplay()
  systemMotion?.addEventListener?.('change',()=>{applyDisplay();refreshView()})
  $('#sky').innerHTML=B.sky()
  function notify(message) {
    $('#toast').textContent=message
    clearTimeout(toastId)
    toastId=setTimeout(()=>$('#toast').textContent='',2300)
  }
  function release(){held.clear();sync()}
  function show(html=''){
    if(html)release()
    modal.innerHTML=html
  }
  const ids=()=>net?(me<0?[]:[me]):Array.from({length:humans},(_,i)=>i)
  const mine=p=>ids().includes(p.id)&&!p.bot
  function toolbar(){
    bar.innerHTML=(room?btn('chat',icon('chat'),'round'):'')+
      ['audio','help','settings'].map((id,i)=>`<button aria-label="${['声音','游戏说明','设置'][i]}" data-do="${id}" class="round">${icon(!i&&!B.sound.on?'mute':id)}</button>`).join('')
  }
  function reset(){
    uncovered=-1
    stage=stamp=lastPhase=lastBeat='';lastSound=0
    held.clear();sent.clear()
    tour=practice=handed=false;lastHint='';show()
  }
  function home(){
    net?.close()
    net=room=game=null;me=0;kind='';humans=1;recentChat=[]
    document.body.className=''
    reset()
    rules=B.rules(storage.get('rules',{}))
    paintHome()
  }
  function paintHome(){
    app.innerHTML=B.cover()
    $('#wardrobe').innerHTML=btn('edit:0',B.avatar(profiles[0])+'角色装扮'+icon('shirt'),'dress')
    toolbar()
  }
  function lobby(){
    document.body.className='inLobby'
    const scroll=$('.lobby')?.scrollTop||0
    app.innerHTML=B.lobby({kind,room,me,rules,profiles,humans})
    $('.lobby').scrollTop=scroll
    toolbar()
    if(!guided&&!tour&&kind==='solo'){tour=true;show(B.welcome())}
  }
  function refreshView(){
    if(game){
      if(game.phase==='end'){
        app.innerHTML=B.results(game,!net||room.host===me)
        if($('#clip'))$('#clip').innerHTML=B.reelCard(game,clip)
        const replay=$('[data-do="replay"]')
        if(replay)replay.textContent=auto?'暂停':'播放'
      }else if(B.isMeeting(game)||game.phase==='rank'){
        stage='';render(true)
      }else {stamp='';render(true)}
    }else if(stage!=='connecting'){
      if(kind)lobby()
      else paintHome()
    }
  }
  function setRules(delta){
    const next=B.rules({...rules,...delta})
    if(net) return net.send({type:'config',rules:next})
    rules=next
    humans=Math.min(rules.size,humans)
    storage.set('rules',rules)
    lobby()
  }
  function state(r,seat,first){
    if(!net) return
    const old=game
    const same=first&&old&&r.game&&seat===me&&old.phase===r.game.phase&&old.since===r.game.since&&
      old.round===r.game.round&&old.mini?.id===r.game.mini?.id&&old.mini?.duel===r.game.mini?.duel&&
      (old.phase!=='remote'||B.active(old).id===B.active(r.game).id)
    if(first){
      sent.clear()
      if(old){
        stage=stamp=lastPhase='';uncovered=-1
        if(modal.querySelector('[data-do^="use:"]'))show()
      }
    }
    if(old?.phase==='end' && room?.host!==r.host)stage=''
    me=seat;room=r;rules=r.rules;game=r.game
    if(!!old!==!!game || stage==='connecting') reset()
    if(!game)lobby()
    else {
      if(!old)toolbar()
      if(first)lastSound=game.serial||0
      render(!!same)
      if(first)sync()
      const msg=r.chat.at(-1)
      if(msg && JSON.stringify(msg)!==lastMsg){
        lastMsg=JSON.stringify(msg)
        if(!$('#messages'))notify('P'+(msg.id+1)+' · '+msg.name+'　'+msg.text)
      }
    }
    if($('#messages'))$('#messages').innerHTML=B.chat(room)
  }
  function relayAddress(value){
    const address=B.relayBase(value)
    if(!address)notify('中继地址需以 wss:// 或 ws:// 开头，可带路径，不能含空格、? 或 #')
    return address
  }
  function online(which){
    const previous=storage.get('resume',{})
    const resume=which==='resume'
    const address=relayAddress(resume?previous.url:$('#url').value)
    if(!address)return
    const code=resume?previous.code:which==='create'?B.newCode():$('#code').value.toUpperCase().trim()
    if(!B.wire.code.test(code))return notify('请输入六位房间码，字母不含 I、O，数字 2–9')
    storage.set('relay',url=address)
    kind='online';stage='connecting'
    show(dialog('正在连接','<p>房间码　'+esc(code)+'</p>'))
    net=B.connect({url,kind:which,code,rules,profile:profiles[0],token:resume?previous.token:null},state,notify,msg=>{home();notify(msg)})
  }
  function action(cmd,id=me) {
    if(!game)return
    if(net)return net.send({type:'act',action:cmd})
    else if(B.command(game,id,cmd)&&cmd.type!=='key') render()
  }
  function edit(index){
    editing=net?0:index
    draft={...profiles[editing]}
    paintDraft()
  }
  function paintDraft(){show(dialog('角色装扮',B.outfit(draft),'wide'))}
  function close(){
    if(tour){storage.set('guided',true);guided=true;tour=false}
    if(stage==='connecting') home()
    else show()
  }
  function speak(type,value){
    if(!net||me<0)return false
    const text=B.wire.message(type,value)
    if(!text){notify('请发送 1 至 80 个可见字符');return false}
    const next=B.wire.chatWindow(recentChat,text,performance.now())
    if(!next){notify('发言过快或内容重复，请稍后再试');return false}
    if(!net.send({type,text})){notify('连接恢复后再发送');return false}
    recentChat=next
    return true
  }
  function click(value){
    const [key,index,arg]=value.split(':')
    const i=Number(index),p=game?B.active(game):null
    switch(key) {
      case 'solo':case 'local':
        kind=key;humans=key==='local'?2:1;lobby();break
      case 'exit':home();break
      case 'learn':
        if(net||game)break
        close();reset();practice=true;kind='solo';humans=1
        game=B.practice(profiles[0]);render();break
      case 'leaveLesson':
        if(practice){game=null;reset();lobby()}
        break
      case 'pace':
        if(!net&&p?.bot&&!game.mini&&!practice){
          storage.set('fastBots',fastBots=!fastBots)
          stamp='';render()
        }
        break
      case 'handoff':
        if(practice&&game.phase==='pause'){handed=true;game.left=1}
        break
      case 'ready':
        if(practice&&game.phase==='intro')game.left=1
        break
      case 'guide':tour=true;show(B.tutorial(i));break
      case 'skip':case 'close':close();break
      case 'audio':
        storage.set('sound',B.sound.on=!B.sound.on)
        B.sound.wake();toolbar();break
      case 'help':show(dialog('星港指南',B.help(),'wide'));break
      case 'settings':show(dialog('设置',B.settings(url,!!game)));break
      case 'display':
        if(!Object.hasOwn(prefs,index))break
        if(index==='reduced'&&systemMotion?.matches&&!prefs.reduced){
          notify('系统已启用减少动效');break
        }
        prefs[index]=!prefs[index]
        storage.set('display',prefs)
        applyDisplay()
        refreshView()
        break
      case 'music':
        storage.set('music',B.sound.music=!B.sound.music)
        $('.stack button').textContent='背景音乐　'+(B.sound.music?'开启':'关闭')
        break
      case 'saveSettings':{
        const address=relayAddress($('#url').value)
        if(!address)return
        storage.set('relay',url=address)
        close();notify('设置已保存');break
      }
      case 'confirmExit':
        show(dialog('离开派对？','<div class="stack"><p>'+(net?'断开后由 AI 暂代，可从主页重连。':'本局进度不会保留。')+'</p>'+btn('exit','确认离开','cta pink')+'</div>'));break
      case 'create':case 'join':
        show(dialog(key==='create'?'创建房间':'加入房间',B.connectUI(url,key==='create',storage.get('resume',null))))
        $('#code')?.focus();break
      case 'online':online(index);break
      case 'copy':{
        const code=room.code
        if(!navigator.clipboard)notify(code)
        else navigator.clipboard.writeText(code).then(()=>notify('房间码已复制')).catch(()=>notify(code))
        break
      }
      case 'chat':show(dialog('房间频道',B.chatBox(room,me)));break
      case 'emoji':speak('emote',B.wire.emotes[i]);break
      case 'send':
        if($('#chat')&&speak('chat',$('#chat').value))$('#chat').value=''
        break
      case 'edit':edit(i);break
      case 'hero':
        if(draft.name===B.names[draft.hero])draft.name=B.names[i]
        draft.hero=i;draft.color=i;paintDraft();break
      case 'color':case 'hat':draft[key]=i;paintDraft();break
      case 'saveLook':
        if([...B.cleanText(draft.name)].length>10)return notify('昵称最多 10 个字符')
        if(draft.name.trim()&&!B.nickname(draft.name))return notify('该昵称不可用，请换一个')
        profiles[editing]=B.profile(draft)
        storage.set('look'+editing,profiles[editing]);close()
        if(net)net.send({type:'look',profile:profiles[0]})
        else if(kind)lobby()
        else home()
        break
      case 'map':setRules({map:index});break
      case 'teams':setRules({teams:i,friendly:false,spy:false});break
      case 'spy':setRules({teams:0,friendly:false,spy:true});break
      case 'uncover':
        if(game&&B.isMeeting(game)&&B.pendingSeat(game,ids(),!!net)===i){uncovered=i;render()}
        break
      case 'signal':case 'discuss':case 'vote':
        if(!game||game.phase!==key||B.pendingSeat(game,ids(),!!net)!==i)return
        if(key!=='discuss'&&!net&&humans>1&&uncovered!==i)return
        uncovered=-1
        action({type:key,round:game.round,target:Number(arg)},i)
        break
      case 'flash':setRules({flash:!rules.flash});break
      case 'fair':setRules({fair:!rules.fair});break
      case 'friendly':setRules({friendly:!rules.friendly});break
      case 'difficulty':setRules({difficulty:i});break
      case 'mode':setRules({mode:index});break
      case 'enable':{
        const enabled=new Set(rules.enabled)
        if(enabled.has(index)) enabled.delete(index)
        else enabled.add(index)
        if(!enabled.size)return notify('至少保留一个项目')
        setRules({enabled:[...enabled]});break
      }
      case 'toggleAll':{
        const pool=room&&(room.classic||rules.teams==null)?B.classic:room&&room.stage!==3?B.second:Object.keys(B.minis)
        setRules({enabled:rules.enabled.length===pool.length?[rules.enabled[0]]:pool});break
      }
      case 'start':
        if(net) return net.send({type:'start'})
        reset()
        game=B.create(rules,profiles.slice(0,humans),crypto.getRandomValues(new Uint32Array(1))[0])
        render();break
      case 'again':
        if(net)return net.send({type:'again'})
        game=null;reset();lobby();break
      case 'clip':stepClip(i);break
      case 'replay':{
        auto=!auto
        if(auto&&clip===game.reel.length-1)stepClip(1)
        nextClip=performance.now()+3250
        const control=$('[data-do="replay"]')
        if(control)control.textContent=auto?'暂停':'播放'
        break
      }
      case 'roll':if(p&&mine(p))action({type:'roll'},p.id);break
      case 'claim':if(p&&mine(p))action({type:'claim',drain:index},p.id);break
      case 'route':if(p&&mine(p))action({type:'route',to:i},p.id);break
      case 'item':if(p&&mine(p)&&game.phase==='turn'&&p.bag[i]&&!p.used&&!p.locked)show(B.itemBox(game,p,i));break
      case 'use':
        close()
        if(p&&mine(p))action({type:'use',index:i,target:/^\d+$/.test(arg)?Number(arg):arg},p.id)
        break
    }
  }
  function playView(s,mini){
    const p=B.active(s)
    const pads=s.phase==='remote'?(mine(p)?[p.id]:[]):ids().filter(id=>mini&&s.mini.actors.some(a=>a.id===id))
    const title=mini?B.minis[s.mini.id].name:B.maps[s.rules.map].name
    const rule=mini?B.minis[s.mini.id].rule:''
    const info=mini?rule:B.eventLabel(s)
    const spectator=me===-1?'观战 · ':net?'P'+(me+1)+' · ':''
    return `<section class="match ${mini?'arena':''}">
      <div class="hud"><h2>${title}</h2><span>${spectator}第 ${s.round} / ${s.rules.rounds} 轮</span>
        <b id="timer"></b>${!mini?'<span class="goal">★ '+(s.rules.teams&&s.rules.fair&&s.players.length%s.rules.teams?'分队目标':s.rules.target+' 杯')+'</span>':''}</div>
      <div id="progress" aria-live="polite"></div>
      <div id="badges" style="--count:${s.players.length}"></div>
      ${s.rules.teams?'<div id="teamStrip"></div>':''}
      <div class="field"><canvas aria-label="${title}"></canvas>
      ${s.phase==='intro'?B.ruleCard(s,pads.length?pads.map(id=>'P'+(id+1)+'　'+B.keyNames[kind==='local'?id:0]).join('　·　'):'本场观战'):''}
      </div>
      <div id="hint" role="status">${esc(info)}</div>
      ${practice?'<div id="coach"></div>':''}
      ${mini||s.phase==='remote'?`<div class="pads" style="--n:${Math.max(1,pads.length)}">${B.pads(pads,kind==='local')}</div>`:'<div id="actions"></div>'}
    </section>`
  }
  function render(thisResume=false){
    const s=game
    if(!s)return
    const p=B.active(s),mini=['intro','count','play'].includes(s.phase),finish=['rank','end'].includes(s.phase)
    const meeting=B.isMeeting(s)
    if(practice&&s.phase==='count')practice=false
    const view=meeting?[s.phase,s.round,s.radio.sent,uncovered,s.private?.vote,s.private?.signal,s.private?.discuss,s.players.map(a=>+a.bot).join('')].join('/'):finish?s.phase:mini?'mini'+s.mini.id+(s.phase==='intro'?'intro':''):s.phase==='remote'?'remote':'board'
    const phase=s.phase+':'+p.id+':'+s.round
    if(lastPhase!==phase){
      if(practice&&s.phase==='pause'&&!handed&&p.id===0)s.left=80
      if(meeting){uncovered=-1;if(s.phase!=='discuss')show()}
      if(lastPhase.startsWith('turn:') && modal.querySelector('[data-do^="use:"]'))show()
      if(s.phase==='play'&&!thisResume)B.sound.play('go')
      if(s.phase==='rank'||s.phase==='end'){tour=false;show()}
      lastPhase=phase
    }
    if(stage!==view){
      document.body.className='playing'
      stage=view;stamp='';lastHint=''
      if(!thisResume)held.clear()
      sent.clear()
      if(s.phase==='end'){
        clip=0;auto=!B.reduced&&!!s.reel?.length;nextClip=performance.now()+3250
      }
      app.innerHTML=meeting?B.airwaves(s,ids(),!!net,uncovered):finish?B.results(s,!net||room.host===me):playView(s,mini)
    }
    if(s.phase==='play'&&held.size)sync()
    const timer=$('#timer')
    if(timer){
      const automatic=p.bot&&['turn','route','claim'].includes(s.phase)
      const label=automatic||s.phase==='walk'||s.phase==='pause'?'':Math.ceil(s.left/20)+'s'
      if(timer.textContent!==label){
        timer.textContent=label
        const urgent=s.phase!=='count'&&s.left>0&&s.left<=60
        timer.className=urgent?'urgent':''
        if(urgent&&!thisResume&&['route','turn','claim'].includes(s.phase)&&mine(p))B.sound.play('beat')
      }
    }
    if(s.phase==='count'){
      const marker=Math.ceil(s.left/20)
      if(lastBeat!==marker){lastBeat=marker;B.sound.play('beat')}
    }
    for(const e of s.log) if(e.n>lastSound){
      lastSound=e.n;B.sound.play(e.sound);B.effect(e.id,e.sound)
    }
    if(finish||meeting)return
    const lesson=practice?B.lesson(s)[2]:''
    const nameplate=[phase,s.serial,s.steps,B.rolling(s),B.revealed(s),s.chest,s.flash,s.supply,lesson,s.mini?.actors.map(a=>a.score).join(','),s.wind,s.players.map(p=>[p.pos,p.hp,p.keys,p.cups,p.bot].join('.')).join('/')].join('|')
    if(nameplate!==stamp){
      const roster=p.id+'|'+s.players.map(a=>[a.hp,a.keys,a.cups,a.points,a.bot].join('.')).join('/')
      if(!stamp||roster!==badgeKey){
        badgeKey=roster
        if(s.rules.teams)$('#teamStrip').innerHTML=B.teamStrip(s)
        $('#badges').innerHTML=B.badges(s)
      }else if(mini)for(const a of s.mini.actors) {
        const label=$('#badges').children[a.id].querySelector('small')
        const value=a.out?'出局':Math.round(a.score)+' 分'
        if(label.textContent!==value)label.textContent=value
      }
      if($('#actions')){
        const pace=!net&&p.bot&&!practice?btn('pace',fastBots?'恢复 1×':'快看 2×','chip pace'):''
        $('#actions').innerHTML=B.actions(s,p,mine(p),lesson)+pace
      }
      if(practice&&$('#coach'))$('#coach').innerHTML=B.coach(s)
      // A shared screen and spectators follow the actor. Each remote seat keeps its own purse.
      const focus=kind==='local'&&!mini?p.id:me
      if(!mini||!stamp||progressKey!==phase){
        $('#progress').innerHTML=B.progressBar(s,p,mine(p),focus)
        progressKey=phase
      }
      stamp=nameplate
    }
    if(!mini) {
      const reports=(s.cues||[]).filter(e=>e.kind==='report'&&s.tick-e.tick<=21&&e.id===p.id)
      const last=reports.at(-1)
      const fallback=!s.rules.track&&s.log.at(-1)
      const log=fallback&&['power','heal','coin','hit','win','wave','sonar','wing'].includes(fallback.sound)?fallback:null
      const key=last?'receipt/'+last.n:log?'legacy/'+log.n:
        [phase,s.steps,p.used,s.wind,s.flood,s.sonar,s.patrol?.dir].join('/')
      if(lastHint!==key){
        lastHint=key
        const info=practice?'':s.phase==='remote'?'遥控星雷 · 方向移动，动作引爆':
          s.phase==='route'?'剩 '+s.steps+' 步 · '+(B.balance(s,p)>=40?'钥匙够开箱':'开箱还差 '+(40-B.balance(s,p))+' 钥匙')+' · 下一格效果':
          s.phase==='turn'&&mine(p)?(p.used||p.locked||!p.bag.length?'现在掷骰':'投骰前可用 1 件道具')+' · 经过金杯格自动付 40 钥匙':
          s.phase==='claim'?'经过对手领地要支付 4 钥匙或 4 体力':B.eventLabel(s)
        if(last||log){
          const detail=last?reports.filter(e=>e.tick===last.tick&&e.category!=='item'&&last.category!=='item'||e===last)
            .map(e=>e.detail).filter((d,i,list)=>list.length===1||d!=='安全停靠').join(' · '):log.msg
          $('#hint').innerHTML='<span class="receipt"><b>'+esc(last?.title||'行动结果')+'</b>'+esc(detail)+'</span>'
        }else $('#hint').textContent=info
      }
    }
  }
  function sync(){
    if(!game||!['play','remote'].includes(game.phase))return
    for(const id of ids()){
      if(game.phase==='remote'?B.active(game).id!==id:game.mini.duel&&!game.mini.actors.some(a=>a.id===id))continue
      let k=0
      for(const press of held.values()) if(press.id===id)k|=press.mask
      if(k!==(sent.get(id)||0)){
        const was=sent.get(id)||0
        if(action({type:'key',k},id)===false)continue
        sent.set(id,k)
        if(k&16&&!(was&16))B.sound.play('tap')
        for(const button of document.querySelectorAll?.('.pad[data-id="'+id+'"] [data-k]')||[]){
          button.classList.toggle('pressed',!!(k&Number(button.dataset.k)))
        }
      }
    }
  }
  document.addEventListener('click',e=>{
    const control=e.target.closest('[data-do]')
    if(control&&!control.disabled){
      B.sound.wake();B.sound.play('click')
      click(control.dataset.do)
    }
    if(e.target.classList.contains('veil'))close()
  })
  document.addEventListener('input',e=>{if(e.target.id==='name')draft.name=e.target.value})
  document.addEventListener('change',e=>{
    const id=e.target.id
    if(id==='humans'){humans=Number(e.target.value);lobby()}
    else if(['size','rounds','target'].includes(id))setRules({[id]:Number(e.target.value)})
  })
  document.addEventListener('keydown',e=>{
    if(e.code==='Escape'){modal.firstChild?close():click('settings');return}
    if(modal.firstChild){
      if(e.isComposing||e.repeat)return
      if(e.code==='Enter' && $('#chat'))click('send')
      else if(e.code==='Enter' && $('#code'))click('online:join')
      return
    }
    if(!game||e.repeat||e.target?.tagName==='SELECT')return
    if(game.phase==='turn'&&e.code==='Enter'&&e.target?.tagName!=='BUTTON'){e.preventDefault();click('roll');return}
    for(const id of ids()){
      const slot=kind==='local'?id:0
      let bit=B.layoutKeys[slot].indexOf(e.code)
      if(kind!=='local' && bit<0)bit=B.layoutKeys[1].indexOf(e.code)
      if(bit>=0){e.preventDefault();held.set(e.code,{id,mask:1<<bit});sync()}
    }
  })
  document.addEventListener('keyup',e=>{held.delete(e.code);sync()})
  function direction(e,rect,previous=0){
    const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5
    // Hysteresis avoids repeated taps when a thumb rests on a sector boundary.
    if(Math.hypot(x,y)<(previous ? .09 : .115))return 0
    const dx=Math.abs(x),dy=Math.abs(y)
    return (dx>dy*(previous&3 ? .38 : .44)?(x<0?1:2):0)|(dy>dx*(previous&12 ? .38 : .44)?(y<0?4:8):0)
  }
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest('[data-k]')||e.target.closest('.arrows')
    if(!el)return
    const pad=el.closest('.pad'),arrows=el.closest('.arrows')
    const rect=arrows?.getBoundingClientRect?.()
    const area=rect&&rect.height>rect.width*.65?rect:null
    if(!area&&!el.dataset.k)return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    const mask=area&&Number.isFinite(e.clientX)?direction(e,area):Number(el.dataset.k)
    held.set(e.pointerId,{id:Number(pad.dataset.id),mask,area})
    sync()
  })
  // Keep the same captured pointer while a thumb slides through a diagonal.
  document.addEventListener('pointermove',e=>{
    const press=held.get(e.pointerId)
    if(!press?.area)return
    const mask=direction(e,press.area,press.mask)
    if(press.mask!==mask){press.mask=mask;sync()}
  })
  for(const type of ['pointercancel','pointerup','lostpointercapture'])document.addEventListener(type,e=>{held.delete(e.pointerId);sync()})
  window.addEventListener('blur',release)
  window.addEventListener('resize',release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
  let time=performance.now(),lag=0
  function frame(now){
    const watching=!net&&game&&!game.mini&&!B.isMeeting(game)&&B.active(game).bot
    const speed=watching?(practice?1.5:fastBots?2:1):1
    lag+=Math.min(250,(now-time)*speed);time=now
    if(game){
      while(lag>=B.stepMs){
        lag-=B.stepMs
        const passing=!net&&humans>1&&['signal','vote'].includes(game.phase)&&B.pendingSeat(game,ids(),false)!=null
        if(!passing&&!net&&!tour&&game.phase!=='end'&&!modal.querySelector('.manual')&&!modal.querySelector('[data-do="confirmExit"]')){
          B.tick(game);render()
        }
        sync()
      }
      if(game.phase==='end'&&auto&&now>=nextClip){
        if(clip+1<game.reel.length)stepClip(1)
        else{
          auto=false
          const control=$('[data-do="replay"]')
          if(control)control.textContent='重播'
        }
      }
      const canvas=$('canvas')
      if(canvas)B.draw(canvas,game,now,ids(),net?1:speed)
    } else lag=0
    B.sound.update(game)
    requestAnimationFrame(frame)
  }
  home()
  requestAnimationFrame(frame)
})()
