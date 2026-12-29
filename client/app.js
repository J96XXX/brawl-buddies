(() => {
  'use strict'
  const B=globalThis.BB, $=q=>document.querySelector(q)
  const app=$('#app'),modal=$('#modal'),bar=$('#toolbar')
  const {btn,icon,esc,dialog,storage}=B
  const profiles=B.names.map((_,i)=>B.profile(storage.get('look'+i,i?null:{hat:1}),i))
  let rules=B.rules(storage.get('rules',{})),url=storage.get('relay',B.relayURL)
  let kind='',game=null,room=null,net=null,humans=1,me=0,editing=0,draft
  let stage='',stamp='',lastSound=0,lastBeat='',toastId,lastMsg='',lastPhase=''
  const held=new Map(), sent=new Map()
  B.sound.on=storage.get('sound',true)
  B.sound.music=storage.get('music',true)
  $('#sky').innerHTML=B.sky()
  function notify(message) {
    $('#toast').textContent=message
    clearTimeout(toastId)
    toastId=setTimeout(()=>$('#toast').textContent='',2300)
  }
  function show(html=''){modal.innerHTML=html}
  const ids=()=>net?(me<0?[]:[me]):Array.from({length:humans},(_,i)=>i)
  const mine=p=>ids().includes(p.id)&&!p.bot
  function toolbar(){
    bar.innerHTML=(room?btn('chat',icon('chat'),'round'):'')+
      ['audio','help','settings'].map((id,i)=>`<button aria-label="${['声音','游戏说明','设置'][i]}" data-do="${id}" class="round">${icon(!i&&!B.sound.on?'mute':id)}</button>`).join('')
  }
  function reset(){
    stage=stamp=lastPhase=lastBeat='';lastSound=0
    held.clear();sent.clear()
    show()
  }
  function home(){
    net?.close()
    net=room=game=null;me=0;kind='';humans=1
    document.body.className=''
    reset()
    rules=B.rules(storage.get('rules',{}))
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
  }
  function setRules(delta){
    const next=B.rules({...rules,...delta})
    if(net) return net.send({type:'config',rules:next})
    rules=next
    humans=Math.min(rules.size,humans)
    storage.set('rules',rules)
    lobby()
  }
  function state(r,seat){
    if(!net) return
    const old=game
    if(old?.phase==='end' && room?.host!==r.host)stage=''
    me=seat;room=r;rules=r.rules;game=r.game
    if(!!old!==!!game || stage==='connecting') reset()
    if(!game)lobby()
    else {
      if(!old)toolbar()
      render()
      const msg=r.chat.at(-1)
      if(msg && JSON.stringify(msg)!==lastMsg){
        lastMsg=JSON.stringify(msg)
        if(!$('#messages'))notify(msg.name+'　'+msg.text)
      }
    }
    if($('#messages'))$('#messages').innerHTML=B.chat(room)
  }
  function online(which){
    const previous=storage.get('resume',{})
    const resume=which==='resume'
    const address=resume?previous.url:$('#url').value.trim()
    const code=resume?previous.code:which==='create'?B.newCode():$('#code').value.toUpperCase().trim()
    if(!/^wss?:\/\/[^\s/?#]+\/?$/.test(address))return notify('请填写中继地址，如 wss://你的域名')
    if(!B.wire.code.test(code))return notify('请输入六位房间码，字母不含 I、O，数字 2–9')
    storage.set('relay',url=address)
    kind='online';stage='connecting'
    show(dialog('正在连接','<p>房间码　'+esc(code)+'</p>'))
    net=B.connect({url,kind:which,code,rules,profile:profiles[0],token:resume?previous.token:null},state,notify,msg=>{home();notify(msg)})
  }
  function action(cmd,id=me) {
    if(!game)return
    if(net)net.send({type:'act',action:cmd})
    else if(B.command(game,id,cmd)&&cmd.type!=='key') render()
  }
  function edit(index){
    editing=net?0:index
    draft={...profiles[editing]}
    paintDraft()
  }
  function paintDraft(){show(dialog('角色装扮',B.outfit(draft),'wide'))}
  function close(){
    if(stage==='connecting') home()
    else show()
  }
  function click(value){
    const [key,index,arg]=value.split(':')
    const i=Number(index),p=game?B.active(game):null
    switch(key) {
      case 'solo':case 'local':
        kind=key;humans=key==='local'?2:1;lobby();break
      case 'exit':home();break
      case 'close':close();break
      case 'audio':
        storage.set('sound',B.sound.on=!B.sound.on)
        B.sound.wake();toolbar();break
      case 'help':show(dialog('星港指南',B.help(),'wide'));break
      case 'settings':show(dialog('设置',B.settings(url,!!game)));break
      case 'music':
        storage.set('music',B.sound.music=!B.sound.music)
        $('.stack button').textContent='背景音乐　'+(B.sound.music?'开启':'关闭')
        break
      case 'saveSettings':
        storage.set('relay',url=$('#url').value.trim())
        close();notify('设置已保存');break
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
      case 'emoji':net.send({type:'emote',text:B.wire.emotes[i]});break
      case 'send':
        if($('#chat').value.trim())net.send({type:'chat',text:$('#chat').value})
        $('#chat').value='';break
      case 'edit':edit(i);break
      case 'hero':
        if(draft.name===B.names[draft.hero])draft.name=B.names[i]
        draft.hero=i;draft.color=i;paintDraft();break
      case 'color':case 'hat':draft[key]=i;paintDraft();break
      case 'saveLook':
        profiles[editing]=B.profile(draft)
        storage.set('look'+editing,profiles[editing]);close()
        if(net)net.send({type:'look',profile:profiles[0]})
        else if(kind)lobby()
        else home()
        break
      case 'map':setRules({map:index});break
      case 'mode':setRules({mode:index});break
      case 'enable':{
        const enabled=new Set(rules.enabled)
        if(enabled.has(index)) enabled.delete(index)
        else enabled.add(index)
        if(!enabled.size)return notify('至少保留一个项目')
        setRules({enabled:[...enabled]});break
      }
      case 'toggleAll':
        setRules({enabled:rules.enabled.length===Object.keys(B.minis).length?[rules.enabled[0]]:Object.keys(B.minis)});break
      case 'start':
        if(net) return net.send({type:'start'})
        reset()
        game=B.create(rules,profiles.slice(0,humans),crypto.getRandomValues(new Uint32Array(1))[0])
        render();break
      case 'again':
        if(net)return net.send({type:'again'})
        game=null;reset();lobby();break
      case 'roll':if(p&&mine(p))action({type:'roll'},p.id);break
      case 'claim':if(p&&mine(p))action({type:'claim',drain:index},p.id);break
      case 'route':if(p&&mine(p))action({type:'route',to:i},p.id);break
      case 'item':if(p&&mine(p))show(B.itemBox(game,p,i));break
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
    const info=mini?rule:'汽阀 · '+(s.wind?'加速 +2 步':'补给 +3 钥匙')
    const spectator=me===-1?'观战 · ':net?'P'+(me+1)+' · ':''
    return `<section class="match ${mini?'arena':''}">
      <div class="hud"><h2>${title}</h2><span>${spectator}第 ${s.round} / ${s.rules.rounds} 轮</span>
        <b id="timer"></b>${!mini?'<span class="goal">★ '+s.rules.target+' 杯</span>':''}</div>
      <div id="badges" style="--count:${s.players.length}"></div>
      <div class="field"><canvas aria-label="${title}"></canvas>
      ${s.phase==='intro'?`<section class="intro panel pop"><small>${s.mini.duel?'星杯单挑':'竞技项目'}</small><h2>${title}</h2><p>${rule}</p>
      <strong>${pads.length?pads.map(id=>'P'+(id+1)+'　'+B.keyNames[kind==='local'?id:0]).join('　·　'):'本场观战'}</strong></section>`:''}
      </div>
      <div id="hint">${esc(info)}</div>
      ${mini||s.phase==='remote'?`<div class="pads" style="--n:${Math.max(1,pads.length)}">${B.pads(pads,kind==='local')}</div>`:'<div id="actions"></div>'}
    </section>`
  }
  function render(){
    const s=game
    if(!s)return
    const p=B.active(s),mini=['intro','count','play'].includes(s.phase),finish=['rank','end'].includes(s.phase)
    const view=finish?s.phase:mini?'mini'+s.mini.id+(s.phase==='intro'?'intro':''):s.phase==='remote'?'remote':'board'
    const phase=s.phase+':'+p.id+':'+s.round
    if(lastPhase!==phase){
      if(lastPhase.startsWith('turn:') && modal.querySelector('[data-do^="use:"]'))show()
      if(s.phase==='play')B.sound.play('go')
      lastPhase=phase
    }
    if(stage!==view){
      document.body.className='playing'
      stage=view;stamp=''
      held.clear();sent.clear()
      app.innerHTML=finish?B.results(s,!net||room.host===me):playView(s,mini)
    }
    if($('#timer'))$('#timer').textContent=Math.ceil(s.left/20)+'s'
    if(s.phase==='count'){
      const marker=Math.ceil(s.left/20)
      if(lastBeat!==marker){lastBeat=marker;B.sound.play('beat')}
    }
    for(const e of s.log) if(e.n>lastSound){
      lastSound=e.n;B.sound.play(e.sound);B.effect(e.id,e.sound)
    }
    if(finish)return
    const nameplate=[phase,s.serial,s.steps,s.mini?.actors.map(a=>a.score).join(','),s.wind,s.players.map(p=>[p.pos,p.hp,p.keys,p.cups,p.bot].join('.')).join('/')].join('|')
    if(nameplate!==stamp){
      if(!stamp || !mini) $('#badges').innerHTML=B.badges(s)
      else for(const a of s.mini.actors) {
        const label=$('#badges').children[a.id].querySelector('small')
        const value=a.out?'出局':Math.round(a.score)+' 分'
        if(label.textContent!==value)label.textContent=value
      }
      if($('#actions'))$('#actions').innerHTML=B.actions(s,p,mine(p))
      if(!mini)$('#hint').textContent=s.phase==='remote'?'遥控星雷 · 方向移动，动作引爆':
        '涡轮 '+(s.wind?'+2 步':'+3 钥匙')+'　·　'+(s.log.at(-1)?.msg||'经过宝箱消耗 40 钥匙兑换奖杯')
      stamp=nameplate
    }
  }
  function sync(){
    if(!game||!['play','remote'].includes(game.phase))return
    for(const id of ids()){
      let k=0
      for(const press of held.values()) if(press.id===id)k|=press.mask
      if(k!==(sent.get(id)||0)){
        action({type:'key',k},id);sent.set(id,k)
        if(k&16)B.sound.play('tap')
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
      if(e.code==='Enter' && $('#chat'))click('send')
      else if(e.code==='Enter' && $('#code'))click('online:join')
      return
    }
    if(!game||e.repeat)return
    if(game.phase==='turn'&&e.code==='Enter'){e.preventDefault();click('roll');return}
    for(const id of ids()){
      const slot=kind==='local'?id:0
      let bit=B.layoutKeys[slot].indexOf(e.code)
      if(kind!=='local' && bit<0)bit=B.layoutKeys[1].indexOf(e.code)
      if(bit>=0){e.preventDefault();held.set(e.code,{id,mask:1<<bit});sync()}
    }
  })
  document.addEventListener('keyup',e=>{held.delete(e.code);sync()})
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest('[data-k]')
    if(!el)return
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    held.set(e.pointerId,{id:Number(el.closest('.pad').dataset.id),mask:Number(el.dataset.k)})
    sync()
  })
  for(const type of ['pointercancel','pointerup'])document.addEventListener(type,e=>{held.delete(e.pointerId);sync()})
  window.addEventListener('blur',()=>{held.clear();sync()})
  let time=performance.now(),lag=0
  function frame(now){
    lag+=Math.min(250,now-time);time=now
    if(game){
      while(lag>=B.stepMs){
        lag-=B.stepMs
        if(!net&&game.phase!=='end'&&!modal.querySelector('.manual')&&!modal.querySelector('[data-do="confirmExit"]')){
          B.tick(game);render()
        }
        sync()
      }
      const canvas=$('canvas')
      if(canvas)B.draw(canvas,game,now)
    } else lag=0
    B.sound.update(game)
    requestAnimationFrame(frame)
  }
  home()
  requestAnimationFrame(frame)
})()
