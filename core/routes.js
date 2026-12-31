(() => {
  const B=globalThis.BB
  // Each distance counts edges. An occupied chest must be crossed again.
  const distances=new Map()
  function matrix(map){
    if(distances.has(map))return distances.get(map)
    const d=map.tiles.map((tile,i)=>{
      const steps=map.tiles.map(()=>Infinity),queue=[i]
      steps[i]=0
      for(const j of queue)for(const k of map.tiles[j].next)if(!Number.isFinite(steps[k])){
        steps[k]=steps[j]+1
        queue.push(k)
      }
      return steps
    })
    distances.set(map,d)
    return d
  }
  B.tileLabel={start:'出发站',empty:'休息站',item:'道具站',keys:'钥匙站',hurt:'放电区',heal:'维修站',
    jet:'涡轮',valve:'汽阀',land:'领地',tune:'调频台',mail:'转向站',chill:'冷却站'}
  B.isChest=(s,pos)=>pos===s.chest||pos===s.flash
  const chests=s=>s.flash==null?[s.chest]:[s.chest,s.flash]
  B.routeInfo=(s,p)=>{
    const map=B.mapFor(s),d=matrix(map),targets=chests(s)
    return map.tiles[p.pos].next.map(to=>{
      const t=map.tiles[to],land=s.lands[t.group],toll=land&&land.owner!==p.id&&!B.allies(s,p.id,land.owner)
      const danger=(s.patrol?.pos===to?30:0)+(s.flood&&map.event.low.includes(to)?map.event.damage:0)+
        s.clouds.filter(c=>c.pos===to&&!B.protected(s,c.owner,p.id)).length*6+
        (toll&&land.drain==='hp'?4:0)+(s.steps===1&&t.type==='hurt'?8:0)
      const keys=(s.drops[to]||0)+(s.steps===1&&t.type==='keys'?5:0)+
        (t.type==='jet'&&!s.wind?map.event.bonus:0)-(toll&&land.drain==='keys'?4:0)
      const chest=Math.min(...targets.map(i=>1+d[to][i]))
      const a=map.tiles[p.pos]
      const direction=['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(Math.atan2(t.y-a.y,t.x-a.x)*4/Math.PI))%8]
      const lane=map.lanes?.find(l=>l.first===to)
      const goal=targets.find(i=>1+d[to][i]===chest)
      return {to,chest,goal,lane,direction,toll:toll?land.drain:null,supply:1+d[to][s.supply],keys,danger,heal:t.type==='heal'&&s.steps===1,
        jet:t.type==='jet'&&s.wind,claim:!!t.group&&!land}
    })
  }
  B.destination=(s,p)=>B.routeInfo(s,p.hp?p:{...p,pos:B.mapFor(s).start})
    .reduce((best,r)=>r.chest<best.chest?r:best)
  B.rankOf=(s,p)=>1+(s.rules.teams?B.standings(s).findIndex(t=>t.id===p.team):
    s.players.filter(a=>a.cups>p.cups||a.cups===p.cups&&(a.points>p.points||
      a.points===p.points&&(a.keys>p.keys||a.keys===p.keys&&a.id<p.id))).length)
  B.shortcut=(s,p)=>{
    const funds=B.balance(s,p)
    let best=-Infinity,next
    for(const r of B.routeInfo(s,p)){
      const canPay=funds+(s.drops[r.to]||0)>=40
      const prize=canPay?r.chest:r.supply
      const risk=p.sleep||p.shield?0:r.danger
      const value=(prize===1?canPay?65:16:0)-2*prize+(r.jet?4:0)+(r.claim?3:0)+
        Math.min(14,r.keys)*(canPay?.4:1)+(r.heal?Math.min(10,30-p.hp):0)-
        risk-(risk>=p.hp?38:0)
      if(value>best){best=value;next=r.to}
    }
    return next
  }
  // One extra claim per round, on the approach of a trailing seat. Never on its tile.
  B.flashChest=s=>{
    const old=s.flash
    delete s.flash
    if(!s.rules.flash||s.round<2)return
    const map=B.mapFor(s),d=matrix(map)
    const candidates=map.chest.filter(i=>i!==s.chest&&i!==s.supply&&i!==old)
    if(!candidates.length)return
    const totals=B.standings(s)
    const score=p=>{
      if(!totals.length)return p.cups
      const t=totals.find(t=>t.id===p.team)
      return t.goal?t.cups/t.ids.length:t.cups
    }
    const order=s.players.slice().sort((a,b)=>score(a)-score(b)||b.keys-a.keys||a.points-b.points||a.id-b.id)
    const lead=score(order.at(-1))
    const behind=order.filter(q=>score(q)<lead)
    const target=behind.length?behind:order
    const p=target.find(q=>B.balance(s,q)>=40)||target.find(q=>B.balance(s,q)>=32)||target[0]
    const at=p.hp?p.pos:map.start
    const near=candidates.filter(i=>d[at][i]>=1&&d[at][i]<=6)
    const pool=near.length?near:candidates.filter(i=>i!==at)
    // Prefer an approach where a funded leader has no shorter or equal path.
    const rivals=behind.length?order.filter(q=>score(q)===lead&&B.balance(s,q)>=40):[]
    const clear=near.filter(i=>rivals.every(q=>d[q.hp?q.pos:map.start][i]>d[at][i]))
    if(pool.length)s.flash=B.pick(s,clear.length?clear:pool)
  }
})()
