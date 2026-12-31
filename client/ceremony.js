(() => {
  const B=globalThis.BB,{esc,btn,avatar}=B
  const quotes=['爪印盖章，这座归我！','背鳍都在发光！','耳朵先到，也算我赢。','充完电，再来一轮！','把掌声装进口袋。','今天的浪花听我的。','两只手都快抱不下啦！','头顶又冒出一颗星。']
  B.victory=p=>`<div class="salute pose${p.hero}">
    ${B.art.svg('-340 -295 720 625',B.art.hero({...p,mood:"joy"}))}</div>
    <div class="quip">${quotes[p.hero]}</div>`
  const seat=i=>'P'+(i+1)
  B.faction=s=>{
    const r=s.radio,labels=ids=>ids.map(seat).join(' · ')
    return `<div class="factions"><b>胜方　${labels(r.winners)}</b><p>卧底揭晓　${labels(r.reveal)}　·　干扰 ${r.noise} / ${r.target}</p></div>`
  }
  function caption(e){
    switch(e.kind){
      case 'ko':return (e.from>=0?seat(e.from)+' 击倒 '+seat(e.id):seat(e.id)+' 倒地')+' · 掉落 '+e.n+' 钥匙'
      case 'chest':return '在 #'+e.at+(e.flash?' 抢快闪箱 · 第 ':' 开箱 · 第 ')+e.n+' 杯'
      case 'reveal':return '卧底揭晓 · 制造 '+e.n+' 点干扰'
      case 'caught':return e.n+' 票锁定 · 卧底落网'
      case 'clear':return e.n+' 票验明 · 侦探清白'
      case 'tie':return '擂台平手 · '+e.n+' 分'
      case 'duel':return '擂台夺杯 · '+e.n+' 分'
      default:return (e.kind==='comeback'?'末位逆袭 · ':'夺魁 · ')+B.minis[e.game].name+' '+e.n+' 分'
    }
  }
  function trace(s,e){
    const clip=s.clip
    if(!clip||clip.tick!==e.tick||clip.game!==e.game||clip.path.length<2)return ''
    const {path}=clip
    const points=path.map(([x,y],i)=>[14+198*i/(path.length-1),B.clamp(80-y*.11,6,80)])
    const trail=path.some(([x,y])=>x!==path[0][0]||y!==path[0][1])
    if(trail)for(const [i,[x,y]] of path.entries())points[i][0]=B.clamp(x*.202+8,6,216)
    else{
      const scores=path.map(p=>p[2]),max=Math.max(...scores),min=Math.min(...scores)
      scores.forEach((v,i)=>points[i][1]=68-49*(v-min)/(max-min||1))
    }
    return `<div class="trace"><svg viewBox="0 0 226 90"><polyline fill="none" stroke="#57efd5" stroke-width="4" points="${points.join(' ')}"/>
      ${B.reduced?`<circle r="6" fill="#ffda56" cx="${points.at(-1)[0]}" cy="${points.at(-1)[1]}"/>`:`<circle r="6" fill="#ffda56"><animateMotion dur="2s" fill="freeze" calcMode="linear" values="${points.join(';')}"/></circle>`}</svg>
      <small>${trail?'位置轨迹':'得分变化'} · ${path[0][2]} → ${path.at(-1)[2]}</small></div>`
  }
  B.reelCard=(s,index)=>{
    const e=s.reel[index],p=s.players[e.id]
    return `<div class="reelCard">${avatar(p)}<div><small>精彩回放　${index+1} / ${s.reel.length}　·　第 ${e.round} 轮</small>
      <h3>${seat(p.id)} ${esc(p.name)}</h3><b>${caption(e)}</b></div>${trace(s,e)}</div>`
  }
  B.replay=s=>!s.reel?.length?'':`<div class="reel">
    ${btn('clip:-1','‹','round')}<div id="clip">${B.reelCard(s,0)}</div>${btn('clip:1','›','round')}
    ${btn('replay',B.reduced?'播放':'暂停','plain')}</div>`
})()
