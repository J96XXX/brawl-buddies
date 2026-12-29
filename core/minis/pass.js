(() => {
  const B=globalThis.BB
  function reset(m,s) {
    m.holder=B.pick(s,m.actors).id
    m.fuse=64+Math.floor(26*B.rand(s))
    m.lock=7
  }
  B.register({
    id:'pass',name:'烫手鼓球',rule:'抱球者靠近别人按动作键传球。鼓点越来越快，爆炸扣 5 分，传出加 1 分。',time:400,
    init(m,s){ reset(m,s); for (const p of m.actors) p.score=15 },
    ai(m,p,s){
      const h=m.actors.find(a=>a.id===m.holder)
      if(h===p){
        const q=m.actors.filter(a=>a!==p).sort((a,b)=>B.distance(p,a)-B.distance(p,b))[0]
        const toss=m.lock<=1&&B.distance(p,q)<B.level(s,111,141,157)
        return B.steer(p,q.x,q.y)|(toss&&B.rand(s)<B.level(s,.14,.35,.79)?16:0)
      }
      if((m.t+p.id)%B.level(s,8,4,2))return p.k&15
      const angle=Math.atan2(p.y-h.y,p.x-h.x)+Math.sin(m.t/25+p.id)*B.level(s,1.85,1.48,.95)
      return B.steer(p,500+440*Math.cos(angle),300+250*Math.sin(angle))
    },
    step(m,s){
      const h=m.actors.find(a=>a.id===m.holder)
      for (const p of m.actors) B.move(p,p===h?12:6)
      if(--m.lock<=0 && (h.down&16)) {
        const near=m.actors.filter(a=>a!==h&&B.distance(a,h)<153).sort((a,b)=>B.distance(a,h)-B.distance(b,h))
        if(near.length) {m.holder=near[0].id; m.lock=10; h.score++;h.cooldown=8}
      }
      if(--m.fuse<=0) {
        const v=m.actors.find(a=>a.id===m.holder)
        v.score-=5; v.cooldown=16
        reset(m,s)
      }
    }
  })
})()
