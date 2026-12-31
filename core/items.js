(() => {
  'use strict'
  const B=globalThis.BB
  // The target selector and AI both enumerate legal options from this catalogue.
  B.items={
    smash:['脉冲锤','前方直线两格内击倒一人','line'],
    burst:['彩糖霰炮','向前四格散射，距离每增一格减少 7 点伤害','cone'],
    rover:['遥控星雷','方向键遥控 10 秒，动作键引爆，波及范围内所有人 14 点','self'],
    comet:['落星签','指定对手受到 10 点伤害','enemy'],
    cloud:['酸泡罐','在对手脚下留三轮酸雾，经过或开局接触扣 6 点，不掉钥匙','enemy'],
    pull:['涡流环','吸走前方扇区内各对手最多 7 把钥匙和一件道具','cone'],
    swap:['错位镜','与对手换位，跳过本次掷骰，不触发落点','enemy'],
    boost:['彗尾靴','沿主路冲 6 格，撞击造成 15 点伤害，箱前刹车','self'],
    heal:['苏打补剂','恢复 25 点体力','self'],
    ward:['晶壳盾','抵挡一次伤害或道具，使用其他道具时消散','self'],
    wish:['许愿匣','任选休眠免伤、指定下场比赛或飞到箱前','wish'],
    nova:['天顶闪光','全图锁定并击倒一名对手','enemy'],
    ink:['黏液墨水','封锁道具四次行动，每次扣 4 点体力','enemy'],
    duel:['擂台票','指定对手单挑穿梭快线，胜方加一杯，平局无奖','enemy'],
    beast:['星鲸哨','召唤星鲸每轮巡游三格，撞见即击倒，再次召唤替换','self']
  }
  B.normal=Object.keys(B.items).slice(0,11)
  B.special=Object.keys(B.items).slice(11)
  B.give=(p,id)=>{
    if(p.bag.length>=5) p.bag.shift()
    p.bag.push(id)
  }
  // Compact transient cues are separate from the rules and survive sparse snapshots.
  B.visual=(s,kind,source,target,x,y)=>{
    const tile=B.mapFor(s).tiles
    const from=tile[source.pos],to=tile[target.pos]
    s.cues??=[]
    s.cues.push({kind,n:(s.cueId=(s.cueId||0)+1),tick:s.tick,id:target.id,
      x:from.x,y:from.y,tx:x??to.x,ty:y??to.y})
    if(s.cues.length>12)s.cues.shift()
  }
  // Public outcome only. Never include unused items, a wished-for game or private choices.
  B.report=(s,p,title,detail,category)=>{
    B.visual(s,'report',p,p)
    Object.assign(s.cues.at(-1),{title,detail,category})
  }
  B.block = (s,p)=>{
    if(!p.shield&&!p.sleep) return false
    p.shield=false
    B.note(s,p.name+' 挡住了！','shield',p.id)
    return true
  }
  B.hit = (s,p,amount,source=-1,dry=false) => {
    if(!p.hp || B.protected(s,source,p.id) || B.block(s,p)) return 0
    const n=Math.min(amount,p.hp)
    p.hp-=n
    p.stats.taken+=n
    if(source>=0 && source!==p.id) s.players[source].stats.dealt+=n
    const loss=!p.hp?Math.floor(p.keys/4):dry?0:Math.min(p.keys,Math.ceil(n/2))
    p.keys-=loss
    s.drops[p.pos]=(s.drops[p.pos]||0)+loss
    B.note(s,p.name+(p.hp?' −'+n+' 体力':' 被击倒')+(loss?' · 掉落 '+loss+' 钥匙':''),'hit',p.id)
    B.visual(s,p.hp?'hit':'ko',p,p)
    if(!p.hp){
      p.shield=false
      B.highlight(s,'ko',p.id,loss,{from:source,at:p.pos})
    }
    return n
  }
  B.reach=(s,p,spread=false)=>{
    const tiles=B.mapFor(s).tiles
    let layer=[p.pos]
    const result=new Map([[p.pos,0]])
    for(let n=1;n<=(spread?4:2);n++) {
      layer=layer.flatMap(i=>spread?tiles[i].next:[tiles[i].next[0]])
      for(const i of layer) if(!result.has(i)) result.set(i,n)
    }
    return result
  }
  B.options=(s,p,key)=>{
    const kind=B.items[key]?.[2]
    if(kind==='wish') return ['rest','jump',...(s.flash!=null?['blink']:[]),...s.rules.enabled]
    if(kind==='self') return [p.id]
    const area=B.reach(s,p,kind==='cone')
    const targets=s.players.filter(a=>a.id!==p.id && a.hp && !B.protected(s,p.id,a.id) && (kind==='enemy'||area.has(a.pos))).map(a=>a.id)
    return kind==='cone'?(targets.length?[p.id]:[]):targets
  }
  B.use=(s,p,index,target)=>{
    const item=p.bag[index]
    if(p.used || p.locked || !Number.isInteger(index) || !item || !B.options(s,p,item).includes(target)) return false
    const q=Number.isInteger(target)?s.players[target]:null, tiles=B.mapFor(s).tiles
    const area=B.reach(s,p,true)
    p.used=true
    p.shield=false
    p.bag.splice(index,1)
    const before=s.players.map(a=>[a.hp,a.keys,a.bag.length]),from={pos:p.pos}
    B.note(s,p.name+' · '+B.items[item][0],'power',p.id)
    if(['smash','nova','comet'].includes(item))B.visual(s,item,p,q)
    if(B.items[item][2]==='enemy' && B.block(s,q)){
      B.report(s,p,B.items[item][0],'P'+(q.id+1)+' 抵挡了攻击','item')
      return true
    }
    switch(item){
      case 'smash': case 'nova': B.hit(s,q,30,p.id);break
      case 'burst':
        for(const a of s.players) if(a!==p && a.hp && area.has(a.pos)&&!B.protected(s,p.id,a.id)){
          B.visual(s,'burst',p,a)
          B.hit(s,a,30-7*Math.max(0,area.get(a.pos)-1),p.id)
        }
        break
      case 'comet': B.hit(s,q,10,p.id);break
      case 'rover':
        s.rover={x:tiles[p.pos].x,y:tiles[p.pos].y}
        s.inputs.fill(0);s.taps.fill(0);B.phase(s,'remote',200)
        break
      case 'cloud':
        s.clouds.push({pos:q.pos,owner:p.id,life:3});B.hit(s,q,6,p.id,true);break
      case 'pull':
        for(const a of s.players) if(a!==p && a.hp && area.has(a.pos) && !B.protected(s,p.id,a.id) && !B.block(s,a)) {
          const n=Math.min(a.keys,7)
          a.keys-=n;p.keys+=n
          if(a.bag.length) B.give(p,a.bag.splice(Math.floor(B.rand(s)*a.bag.length),1)[0])
        }
        break
      case 'swap': [p.pos,q.pos]=[q.pos,p.pos];B.phase(s,'pause',17);break
      case 'boost':
        for(let i=0;i<6;i++){
          const next=tiles[p.pos].next[0]
          if(B.isChest(s,next)) break
          p.pos=next
          for(const a of s.players) if(a!==p && a.pos===next) B.hit(s,a,15,p.id)
          B.cross(s,p,false)
          if(!p.hp) break
        }
        break
      case 'heal': p.hp=Math.min(p.hp+25,30);break
      case 'ward': p.shield=true;break
      case 'wish':
        if(target==='rest') {p.sleep=true;B.phase(s,'pause',15)}
        else if(target==='jump'||target==='blink'){
          const dest=target==='blink'?s.flash:s.chest
          p.pos=tiles.findIndex(t=>t.next.includes(dest))
        }
        else s.chosen=target
        break
      case 'ink': q.ink=4;q.inker=p.id;break
      case 'duel': B.beginMini(s,[p.id,q.id]);break
      case 'beast': s.beast={pos:p.pos,owner:p.id};break
    }
    const changes=[]
    for(const a of s.players){
      const [hp,keys,n]=before[a.id]
      const delta=(v,u)=>v?(v>0?'+':'−')+Math.abs(v)+u:''
      const diff=[a.hp===0&&hp?'击倒':delta(a.hp-hp,'体力'),delta(a.keys-keys,'钥匙'),
        item==='pull'&&a!==p&&n>a.bag.length?'失去道具':''].filter(Boolean)
      if(diff.length)changes.push('P'+(a.id+1)+' '+diff.join(' '))
    }
    const result={ward:'获得一次防护',heal:'体力已满',ink:'封印 P'+(Number(target)+1)+' 四次行动',
      swap:'与 P'+(Number(target)+1)+' 换位 · 行动结束',boost:'冲至 #'+p.pos,rover:'方向移动 · 动作引爆',
      beast:'已召唤巡游星鲸',duel:'挑战 P'+(Number(target)+1),pull:'没有吸到资源',
      wish:p.sleep?'休眠免伤':p.pos!==from.pos?'传送到 #'+p.pos:'愿望已生效'}
    if(!['smash','nova','burst','comet'].includes(item))B.visual(s,item,from,item==='swap'?p:q||p)
    if(item!=='duel')B.report(s,p,B.items[item][0],changes.slice(0,2).join(' · ')+
      (changes.length>2?' 等 '+changes.length+' 人':'')||(result[item]||'攻击被抵挡'),'item')
    if(!p.hp) B.phase(s,'pause',19)
    return true
  }
  B.steerMine=(s,p)=>{
    const r=s.rover, tiles=B.mapFor(s).tiles
    let k=s.inputs[p.id]|s.taps[p.id]
    s.taps[p.id]=0
    if(p.bot){
      const q=s.players.find(a=>a.hp&&a!==p&&!B.allies(s,a.id,p.id))
      const t=tiles[q?q.pos:p.pos]
      k=B.distance(r,t)<30?16:B.steer(r,t.x,t.y)
    }
    const dx=!!(k&2)-!!(k&1),dy=!!(k&8)-!!(k&4)
    const stride=dx&&dy?11*Math.SQRT1_2:11
    r.x=B.clamp(r.x+stride*dx,0,1200)
    r.y=B.clamp(r.y+stride*dy,0,660)
    if((k&16)||!s.left){
      B.visual(s,'explode',p,p,r.x,r.y)
      const hits=[]
      for(const a of s.players)if(B.distance(tiles[a.pos],r)<155){
        const damage=B.hit(s,a,14,p.id)
        if(damage)hits.push('P'+(a.id+1)+(a.hp?' −'+damage:' 击倒'))
      }
      B.report(s,p,'星雷引爆',hits.length?hits.join(' · '):'无人受伤','item')
      s.rover=null
      B.phase(s,p.hp?'turn':'pause',p.hp?300:18)
    }
  }
})()
