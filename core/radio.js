// Only the authority owns secret. Every public clue is a consequence of a broadcast.
(() => {
  'use strict'
  const B=globalThis.BB
  B.bandNames=['鲸蓝','珊瑚','青藻']
  const spies=s=>s.players.length>=7?2:1
  const target=(s,n)=>Math.min(n,5)+(spies(s)-1)*Math.ceil(Math.min(n,5)/2)
  B.initRadio=(s,roleSeed)=>{
    if(!s.rules.spy)return
    const bag=s.order.slice(),rng=roleSeed?{seed:roleSeed}:s
    const hidden=[]
    while(hidden.length<spies(s))hidden.push(bag.splice(Math.floor(B.rand(rng)*bag.length),1)[0])
    s.secret={hidden,echo:hidden.length===1,signals:{},votes:{},hits:s.order.map(()=>0),damage:s.order.map(()=>0)}
    s.radio={noise:0,target:target(s,s.rules.rounds),caught:[],cleared:[],heat:s.order.map(()=>0),count:hidden.length,streak:0,history:[]}
  }
  B.privateRadio=(s,id)=>{
    if(!s.secret||!Number.isInteger(id)||!s.players[id]||s.phase==='end')return null
    const {hidden,signals,votes}=s.secret
    const role={spy:hidden.includes(id),signal:signals[id]??null,vote:votes[id]??null}
    if(s.phase==='discuss')role.discuss=s.secret.ready?.[id]??null
    if(role.spy&&s.secret.echo)role.echo=true
    return role
  }
  const live=s=>s.players.filter(p=>!s.radio.caught.includes(p.id))
  B.meeting=(s,final)=>{
    const r=s.radio
    r.final=final
    if(final)r.target=target(s,s.round)
    s.secret.signals={};s.secret.votes={};s.secret.ready={}
    delete r.abstain
    const seats=live(s).map(p=>p.id)
    r.channels=seats.length>=6?3:2
    r.bands=s.players.map(()=>-1)
    // Avoid singleton bands. Seats marked clear may still repair the station.
    let i=0
    while(seats.length)r.bands[seats.splice(Math.floor(B.rand(s)*seats.length),1)[0]]=i++%r.channels
    const ranks=s.players.slice().sort((a,b)=>b.cups-a.cups||b.points-a.points||b.keys-a.keys||a.id-b.id)
    r.leader=ranks.find(p=>!r.caught.includes(p.id)).id
    r.sent=0;r.jam=[];r.trace=-1;r.guard=-1;r.delta=0;r.expel=null;r.tally=[]
    B.phase(s,'signal',300)
    B.note(s,'密频接通 · 请选择行动','sonar')
  }
  B.radioAct=(s,id,c)=>{
    const r=s.radio
    if(!r||r.caught.includes(id)||!Number.isInteger(c.target)||c.round!==s.round)return false
    const {signals,votes,hidden}=s.secret
    if(s.phase==='signal'&&c.type==='signal'&&signals[id]==null){
      // 0/1 retain their original meaning. 3 + channel routes a single-use echo.
      const band=c.target-3
      if(hidden.includes(id)){
        if(![0,1].includes(c.target)&&!(s.secret.echo&&band>=0&&band<r.channels&&band!==r.bands[id]))return false
      }else if(c.target<0||c.target>=r.channels)return false
      signals[id]=c.target
    }else if(s.phase==='discuss'&&c.type==='discuss'&&c.target===0){
      const ready=s.secret.ready??={}
      if(s.players[id].bot||ready[id])return false
      ready[id]=true
    }else if(s.phase==='vote'&&c.type==='vote'&&votes[id]==null){
      const n=c.target
      if(n!==-1&&(!s.players[n]||n===id||r.caught.includes(n)||r.cleared.includes(n)))return false
      votes[id]=n
    }else return false
    r.sent++
    return true
  }
  const top=counts=>{
    const max=Math.max(...counts)
    return max&&counts.indexOf(max)===counts.lastIndexOf(max)?counts.indexOf(max):-1
  }
  function tune(s){
    const r=s.radio,{signals,hidden,damage}=s.secret
    const votes=Array(r.channels).fill(0)
    for(const p of live(s)){
      if(!hidden.includes(p.id)&&signals[p.id]!=null)votes[signals[p.id]]+=p.id===r.leader?2:1
    }
    r.guard=top(votes)
    for(const id of hidden)if(signals[id]>0){
      const real=r.bands[id],echo=signals[id]>=3,band=echo?signals[id]-3:real
      const blocked=r.guard===band
      const gain=2+(id===r.leader?1:0)+(r.count===1&&r.streak===1?1:0)-(blocked?1:0)
      if(echo)s.secret.echo=false
      if(echo&&blocked)r.trace=real
      const shown=blocked?real:band
      if(!r.jam.includes(shown))r.jam.push(shown)
      damage[id]+=gain;r.delta+=gain
    }
    r.jam.sort()
    r.noise+=r.delta
    r.streak=r.delta?(r.streak||0)+1:0
    const involved=live(s).filter(p=>r.jam.includes(r.bands[p.id])).map(p=>p.id)
    for(const id of involved)r.heat[id]++
    ;(r.history??=[]).push({round:s.round,ids:involved,trace:r.trace>=0})
    r.sent=0
    const humans=live(s).filter(p=>!p.bot).length
    B.phase(s,'discuss',humans===0?20:humans===1?120:humans<5?440:560)
    B.note(s,r.delta?'发现干扰 +'+r.delta:'频道安静','wave')
  }
  function resolve(s){
    const r=s.radio,{votes,hidden,hits}=s.secret
    const counts=s.players.map(()=>0)
    for(const [v,x] of Object.entries(votes))if(x!==-1){
      counts[x]++
      if(hidden.includes(x)&&!hidden.includes(+v))hits[v]++
    }
    const id=top(counts)
    r.tally=counts;r.expel=id
    if(id>=0){
      const caught=hidden.includes(id)
      r[caught?'caught':'cleared'].push(id)
      B.highlight(s,caught?'caught':'clear',id,counts[id])
    }
    r.winner=r.caught.length===r.count?'crew':r.noise>=r.target?'spy':r.final?'crew':null
    B.phase(s,'verdict',90)
    B.note(s,id<0?'无人被指认':r.caught.includes(id)?'查获卧底！':'已确认清白',id<0?'ding':'sonar')
  }
  // Bots consult the same public evidence and their own role only.
  function decide(s,id){
    const r=s.radio,role=B.privateRadio(s,id)
    if(s.phase==='signal'){
      if(role.spy&&role.echo&&(r.final||r.streak||B.rand(s)<.5)){
        const other=B.bandNames.slice(0,r.channels).map((_,i)=>i).filter(i=>i!==r.bands[id])
        return 3+B.pick(s,other)
      }
      if(role.spy&&r.count===1)return 1
      if(role.spy)return +(r.final||r.noise+2>=r.target||!r.heat[id]||B.rand(s)<.85)
      const danger=Array(r.channels).fill(0)
      for(const p of live(s))if(!r.cleared.includes(p.id))danger[r.bands[p.id]]+=r.heat[p.id]+B.rand(s)
      return danger.indexOf(Math.max(...danger))
    }
    const options=live(s).filter(p=>p.id!==id&&!r.cleared.includes(p.id))
    if(!options.length)return -1
    let best=-Infinity,n=-1
    for(const p of options){
      const weight=r.heat[p.id]+(r.jam.includes(r.bands[p.id])?1:0)+B.rand(s)*B.level(s,4,1.8,.95)
      if(weight>best){best=weight;n=p.id}
    }
    return n
  }
  B.tickRadio=s=>{
    const r=s.radio
    if(s.phase==='discuss'){
      const people=live(s).filter(p=>!p.bot)
      r.sent=people.filter(p=>s.secret.ready?.[p.id]).length
      if(!s.left||(people.length&&r.sent===people.length)){
        r.sent=0
        B.phase(s,'vote',360)
      }
      return
    }
    if(s.phase==='verdict'){
      if(!s.left)r.winner?B.award(s):B.nextRound(s)
      return
    }
    const phase=s.phase,actions=phase==='signal'?s.secret.signals:s.secret.votes,people=live(s)
    for(const p of people)if(p.bot&&actions[p.id]==null&&s.tick-s.since>=12+p.id*3){
      B.radioAct(s,p.id,{type:phase,round:s.round,target:decide(s,p.id)})
    }
    if(!s.left||r.sent===people.length){
      if(phase==='signal')tune(s)
      else{
        // A missed ballot is an abstention, never an inferred accusation.
        for(const p of people)if(actions[p.id]==null)actions[p.id]=-1
        r.abstain=people.filter(p=>actions[p.id]===-1).length
        resolve(s)
      }
    }
  }
  B.radioAwards=s=>{
    const r=s.radio,{hidden,hits,damage}=s.secret
    const best=ids=>ids.slice().sort((a,b)=>damage[b]-damage[a]||s.podium.indexOf(a)-s.podium.indexOf(b))[0]
    const crew=s.podium.filter(id=>!hidden.includes(id))
    const detective=crew.slice().sort((a,b)=>hits[b]-hits[a])[0]
    const spy=best(hidden)
    r.reveal=hidden.slice().sort()
    r.mvp=r.winner==='spy'?spy:detective
    r.winners=r.winner==='spy'?r.reveal:crew
    s.awards=[{name:'最佳侦探',ids:[detective],value:hits[detective],unit:'次命中'},
      {name:'最佳卧底',ids:[spy],value:damage[spy],unit:'点干扰'}]
    for(const id of r.reveal)B.highlight(s,'reveal',id,damage[id])
  }
})()
