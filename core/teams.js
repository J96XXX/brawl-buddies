(() => {
  const B=globalThis.BB
  B.teamNames=['烈阳','海盐','青柠','紫电']
  B.teamColors=['#ff947c','#7cddff','#afff86','#e0a2ff']
  B.allies=(s,a,b)=>!!s.rules.teams && a!==b && a%s.rules.teams===b%s.rules.teams
  B.protected=(s,a,b)=>a>=0 && !s.rules.friendly && B.allies(s,a,b)
  B.crew=(s,p)=>s.rules.teams?s.players.filter(a=>a.team===p.team):[p]
  // Compensate the missing partner's shared purse, without granting extra turns.
  B.startAid=s=>{
    if(!s.rules.fair||s.rules.mode!=='board'||s.rules.teams!==4||s.players.length%4===0)return
    for(const p of s.players)if(B.crew(s,p).length===1){
      p.keys+=6
      p.bag.unshift(p.bag[0]==='ward'?'heal':'ward')
    }
  }
  B.balance=(s,p)=>B.crew(s,p).reduce((sum,a)=>sum+a.keys,0)
  // Keep keys attributable to individual seats. A chest first charges its opener.
  B.payChest=(s,p)=>{
    if(B.balance(s,p)<40)return false
    let due=40
    for(const member of [p,...B.crew(s,p).filter(a=>a!==p)]){
      const amount=Math.min(member.keys,due)
      member.keys-=amount
      due-=amount
      if(!due)break
    }
    p.cups++
    return true
  }
  B.standings=s=>{
    const ranks=Array.from({length:s.rules.teams||0},(_,id)=>({id,ids:[],keys:0,cups:0,points:0}))
    if(!ranks.length)return []
    for(const p of s.players){
      const team=ranks[p.team]
      team.ids.push(p.id)
      for(const stat of ['keys','cups','points'])team[stat]+=p[stat]
    }
    const fair=s.rules.fair&&s.players.length%ranks.length!==0
    if(fair){
      const largest=Math.ceil(s.players.length/ranks.length)
      for(const team of ranks)team.goal=Math.ceil(s.rules.target*team.ids.length/largest)
    }
    const compare=(a,b,key)=>fair?b[key]*a.ids.length-a[key]*b.ids.length:b[key]-a[key]
    return ranks.sort((a,b)=>compare(a,b,'cups')||compare(a,b,'points')||compare(a,b,'keys')||a.id-b.id)
  }
})()
