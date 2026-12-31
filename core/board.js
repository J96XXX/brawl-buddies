(() => {
  'use strict'
  const B=globalThis.BB
  const map=s=>B.mapFor(s)
  // Keep the wire phase "walk". A throw owns its first interval exclusively.
  B.throwTime=26
  B.strideTime=7
  B.rolling=s=>s.phase==='walk'&&s.rolledAt!=null&&s.since===s.rolledAt
  B.throwProgress=(s,fraction=0)=>B.rolling(s)?
    B.clamp((s.tick-s.since+fraction)/(s.tick-s.since+s.left),0,1):1
  B.revealed=s=>B.throwProgress(s)>=.68
  B.active=s=>s.players[s.order[s.cursor]]
  function refill(s,key) {
    const list=map(s)[key].filter(i=>i!==s[key]&&i!==s.chest&&i!==s.supply&&i!==s.flash)
    s[key]=B.pick(s,list)
  }
  B.create=(rules={},profiles=[],seed=1,roleSeed=0)=>{
    rules=B.rules(rules)
    const s={seed:(seed>>>0)||1,rules,tick:0,serial:0,log:[],round:1,cursor:0,
      order:[],players:[],inputs:Array(rules.size).fill(0),taps:Array(rules.size).fill(0),
      lands:{},drops:{},clouds:[],wind:false,pool:[],mini:null,steps:0,die:0}
    for(let id=0;id<rules.size;id++){
      const profile=profiles[id], bot=!profile||!!profile.bot
      const look=B.profile(profile,id)
      if(!profile) look.name+=' AI'
      s.players.push({...look,id,bot,team:rules.teams?id%rules.teams:-1,hp:30,keys:15,pos:map(s).start,bag:[B.pick(s,B.normal)],cups:0,
        ink:0,points:0,stats:{wins:0,taken:0,dealt:0}})
      s.order.push(id)
    }
    B.startAid(s)
    B.initRadio(s,roleSeed)
    B.initEvent(s)
    refill(s,'chest');refill(s,'supply')
    if(rules.mode==='mini') B.beginMini(s)
    else B.prepare(s)
    return s
  }
  const goal=s=>s.rules.mode==='board' && (s.rules.teams?B.standings(s):s.players).some(a=>a.cups>=(a.goal??s.rules.target))
  function mist(s,p) {
    for(const c of s.clouds) if(c.pos===p.pos) B.hit(s,p,6,c.owner,true)
  }
  B.prepare=s=>{
    const p=B.active(s)
    p.sleep=p.used=false
    p.locked=p.ink>0
    s.steps=s.die=0
    delete s.rolledAt;delete s.pendingStep
    if(!p.hp){
      p.hp=30;p.pos=map(s).start
      B.note(s,p.name+' 满血返航','revive',p.id)
      B.visual(s,'revive',p,p)
    }
    if(p.ink>0){p.ink--;B.hit(s,p,4,p.inker)}
    mist(s,p)
    B.phase(s,p.hp?'turn':'pause',p.hp?400:15)
  }
  B.cross=(s,p,claim=true)=>{
    const tile=map(s).tiles[p.pos],before=s.serial
    if(s.drops[p.pos]){
      p.keys+=s.drops[p.pos];delete s.drops[p.pos]
      B.note(s,p.name+' 捡起散落钥匙','coin',p.id)
    }
    if(B.isChest(s,p.pos)){
      if(B.payChest(s,p)){
        const flash=p.pos===s.flash
        B.highlight(s,'chest',p.id,p.cups,{at:p.pos,flash})
        if(flash)delete s.flash
        else refill(s,'chest')
        B.visual(s,'chest',p,p)
        B.note(s,p.name+(flash?' 抢下快闪箱！':' 开箱赢得奖杯！'),'win',p.id)
      } else B.note(s,'宝箱还差 '+(40-B.balance(s,p))+' 把钥匙')
    }
    if(p.pos===s.supply){
      const item=B.pick(s,B.special)
      B.give(p,item);refill(s,'supply')
      B.note(s,p.name+' 获得 '+B.items[item][0],'power',p.id)
    }
    B.crossEvent(s,p)
    mist(s,p)
    if(!p.hp||!claim){
      if(s.serial>before)B.report(s,p,B.tileLabel[tile.type],s.log.at(-1).msg,'cross')
      return
    }
    if(tile.type==='jet'){
      const e=map(s).event
      if(s.wind) s.steps+=e.advance
      else p.keys+=e.bonus
      B.note(s,s.wind?'涡轮加速 +'+e.advance+' 步':'涡轮 +'+e.bonus+' 钥匙','power',p.id)
    }
    if(tile.group){
      const land=s.lands[tile.group]
      if(!land) B.phase(s,'claim',180)
      else if(land.owner!==p.id&&!B.allies(s,land.owner,p.id)){
        const owner=s.players[land.owner]
        if(land.drain==='hp'){
          const n=B.hit(s,p,4,owner.id)
          if(owner.hp) owner.hp=Math.min(30,owner.hp+n)
        } else if(!B.block(s,p)) {
          const n=Math.min(4,p.keys)
          p.keys-=n;owner.keys+=n
          B.note(s,'领地收费 −'+n+' 钥匙','coin',p.id)
        }
      }
    }
    if(s.serial>before){
      const notes=s.log.filter(e=>e.n>before)
      B.report(s,p,B.tileLabel[tile.type],notes.map(e=>e.msg).join(' · '),'cross')
    }
  }
  function land(s,p) {
    const before=s.serial,type=map(s).tiles[p.pos].type
    switch(type){
      case 'hurt':B.hit(s,p,8);break
      case 'heal':
        B.note(s,p.hp===30?'体力已满':'维修站 +'+Math.min(10,30-p.hp)+' 体力','heal',p.id)
        p.hp=Math.min(30,p.hp+10);break
      case 'keys':p.keys+=5; B.note(s,'补给 +5 钥匙','coin',p.id);break
      case 'item':{
        const key=B.pick(s,B.normal)
        B.give(p,key); B.note(s,'获得 '+B.items[key][0],'power',p.id);break
      }
      case 'tune':s.sonar=!s.sonar;B.note(s,'电台调频 · '+(s.sonar?'外':'内')+'环预警','sonar',p.id);break
      case 'mail':
        s.patrol.dir*=-1;B.note(s,'邮鸮改变巡航方向','wing',p.id);break
      case 'chill':
        s.flood=false;B.note(s,'冷却完成 · 全场安全','wave',p.id);break
      case 'valve':
        s.wind=!s.wind
        B.note(s,'汽阀换挡 · '+(s.wind?'涡轮加速':'涡轮产钥匙'),'power',p.id);break
    }
    const msg=s.serial>before?s.log.at(-1).msg:'安全停靠'
    B.report(s,p,B.tileLabel[type],msg,'tile')
    B.phase(s,'pause',21)
  }
  function arrive(s,p){
    delete s.pendingStep
    B.cross(s,p)
    if(!p.hp) B.phase(s,'pause',21)
  }
  function advance(s,p,dest) {
    const from={pos:p.pos}
    p.pos=dest;s.steps--
    B.phase(s,'walk',B.strideTime)
    B.visual(s,'step',from,p)
    // Moves issued without a roll (legacy saves / direct board effects) resolve immediately.
    if(s.rolledAt==null)arrive(s,p)
    else s.pendingStep=true
  }
  B.command=(s,id,c)=>{
    if(!c||!Number.isInteger(id)||!s.players[id]||s.phase==='end') return false
    if(c.type==='signal'||c.type==='discuss'||c.type==='vote')return B.radioAct(s,id,c)
    const p=B.active(s)
    if(c.type==='key' && (s.phase==='play'||(s.phase==='remote'&&p.id===id))){
      const k=c.k
      if(!Number.isInteger(k)||k<0||k>31)return false
      if(s.phase==='play'&&s.mini.duel&&!s.mini.actors.some(a=>a.id===id))return false
      s.taps[id]|=k & ~s.inputs[id]
      s.inputs[id]=k
      return true
    }
    if(p.id!==id) return false
    if(s.phase==='turn'){
      if(c.type==='use') return B.use(s,p,c.index,c.target)
      if(c.type==='roll'){
        s.rolledAt=s.tick
        s.steps=s.die=1+Math.floor(B.rand(s)*8)
        B.note(s,p.name+' 掷出 '+s.die+' 点','roll',id)
        B.phase(s,'walk',B.throwTime)
        return true
      }
    }
    if(c.type==='route' && s.phase==='route' && map(s).tiles[p.pos].next.includes(c.to)){
      advance(s,p,c.to);return true
    }
    if(c.type==='claim' && s.phase==='claim' && ['hp','keys'].includes(c.drain)){
      s.lands[map(s).tiles[p.pos].group]={drain:c.drain,owner:id}
      B.report(s,p,'占领成功',c.drain==='keys'?'过路收取 4 钥匙':'过路吸取 4 体力','cross')
      B.phase(s,'walk',7);return true
    }
    return false
  }
  B.nextRound=s=>{
    if(s.rules.mode==='mini'){s.round++;B.beginMini(s);return}
    s.round++;s.cursor=0
    s.clouds=s.clouds.filter(c=>--c.life>0)
    if(s.beast) for(let i=0;i<3;i++){
      s.beast.pos=map(s).tiles[s.beast.pos].next[0]
      for(const p of s.players) if(p.pos===s.beast.pos) B.hit(s,p,30,s.beast.owner)
    }
    s.mini=null
    B.roundEvent(s)
    B.flashChest(s)
    B.prepare(s)
  }
  B.tick=s=>{
    if(s.phase==='end') return
    s.tick++;s.left--
    const p=B.active(s), elapsed=s.tick-s.since
    switch(s.phase){
      case 'signal':case 'discuss':case 'vote':case 'verdict':B.tickRadio(s);break
      case 'turn': case 'route': case 'claim':
        if(!s.left || (p.bot && elapsed>=13)) B.think(s,p)
        break
      case 'remote': B.steerMine(s,p);break
      case 'walk':
        if(s.left) break
        if(s.pendingStep){
          arrive(s,p)
          if(s.phase!=='walk')break
        }
        if(!s.steps) land(s,p)
        else {
          const next=map(s).tiles[p.pos].next
          if(next.length>1) B.phase(s,'route',200)
          else advance(s,p,next[0])
        }
        break
      case 'pause':
        if(s.left) break
        if(goal(s)) s.radio?B.meeting(s,true):B.award(s)
        else if(s.cursor+1<s.players.length){s.cursor++;B.prepare(s)}
        else B.beginMini(s)
        break
      case 'intro': if(!s.left) B.phase(s,'count',60);break
      case 'count': if(!s.left) B.phase(s,'play',B.minis[s.mini.id].time);break
      case 'play': B.playMini(s);break
      case 'rank':
        if(s.left) break
        if(goal(s)) s.radio?B.meeting(s,true):B.award(s)
        else if(s.mini.duel){s.mini=null;B.phase(s,'turn',300)}
        else if(s.radio) B.meeting(s,s.round>=s.rules.rounds)
        else if(s.round>=s.rules.rounds) B.award(s)
        else B.nextRound(s)
        break
    }
  }
})()
