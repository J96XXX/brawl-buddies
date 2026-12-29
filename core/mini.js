(() => {
  'use strict'
  const B = globalThis.BB
  B.beginMini = (s,duel=null) => {
    if (!s.pool.length) s.pool=s.rules.enabled.slice()
    const id=duel?'traffic':s.chosen || B.pick(s,s.pool)
    if (!duel) {
      s.pool=s.pool.filter(k=>k!==id)
      s.chosen=null
    }
    delete s.pattern
    const m = s.mini={id,t:0,duel:!!duel, actors:(duel || s.order).map((id,i)=>({
      id,x:500+190*Math.cos(i*2*Math.PI/s.players.length),y:300+190*Math.sin(i*2*Math.PI/s.players.length),
      k:0, down:0, score:0, cooldown:0
    }))}
    s.inputs.fill(0)
    s.taps.fill(0)
    B.minis[id].init(m,s)
    B.phase(s,'intro',duel?70:100)
    B.note(s,duel?'星际擂台 · 一杯定胜负':B.minis[id].name,'ready')
  }
  B.playMini = s => {
    const m=s.mini, plugin=B.minis[m.id]
    m.t++
    for (const a of m.actors) {
      if(s.players[a.id].bot){
        const k=plugin.ai(m,a,s)
        a.down=k & ~a.k
        a.k=k
      }else{
        // A release and re-press between ticks is a new edge, even when k ends unchanged.
        const held=s.inputs[a.id],edges=s.taps[a.id]
        a.down=edges
        a.k=held|edges
        if(held&3)a.k=(a.k&~3)|(held&3)
        if(held&12)a.k=(a.k&~12)|(held&12)
      }
      if (a.cooldown>0) a.cooldown--
    }
    s.taps.fill(0)
    const done=plugin.step(m,s)
    B.recordFrame(s)
    if (done || m.t>=plugin.time) B.rankMini(s)
  }
  B.rankMini = s => {
    const {actors,duel}=s.mini
    const sorted=actors.slice().sort((a,b)=>b.score-a.score || a.id-b.id)
    B.recordFinish(s,sorted)
    s.results=sorted.map((a,i)=>({
      id:a.id,score:Math.round(a.score*10)/10, points:duel?0:actors.length-i,
      keys:duel||s.rules.mode==='mini'?0:[15,11,8,6,5,4,3,2][i], item:null
    }))
    if (duel) {
      if (sorted[0].score!==sorted[1].score) {
        s.players[sorted[0].id].cups++
        s.results[0].cup=true
      }
    } else {
      s.order=s.results.map(a=>a.id)
      s.results.forEach((r,i)=>{
        const p=s.players[r.id]
        p.keys+=r.keys
        p.points+=r.points
        if (!i) p.stats.wins++
        if (i<2 && s.rules.mode==='board') {
          r.item=B.pick(s,B.normal)
          B.give(p,r.item)
        }
      })
    }
    B.phase(s,'rank',110)
    B.note(s,'成绩出炉','win')
  }
  B.award = s => {
    if(s.phase==='end')return
    s.awards=[]
    for (const [stat,name] of [['wins','赛场明星'],['dealt','冲击之王'],['taken','钢铁意志']]) {
      const max=Math.max(...s.players.map(p=>p.stats[stat]))
      if (!max) continue
      const ids=s.players.filter(p=>p.stats[stat]===max).map(p=>p.id)
      if (!s.radio&&s.rules.mode==='board') ids.forEach(i=>s.players[i].cups++)
      s.awards.push({name,ids,value:max})
    }
    s.podium=s.players.slice().sort((a,b)=>b.cups-a.cups || b.points-a.points || b.keys-a.keys || a.id-b.id).map(p=>p.id)
    if(s.rules.teams)s.teamPodium=B.standings(s)
    if(s.radio)B.radioAwards(s)
    B.phase(s,'end',0)
    B.note(s,'星港加冕','win',s.radio?.mvp??s.podium[0])
  }
})()
