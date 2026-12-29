(() => {
  const B=globalThis.BB
  B.register({
    id:'push',name:'气垫大碰撞',rule:'方向移动，按动作键震开身边对手。圆台逐渐缩小，留到最后！',time:400,
    init(m){m.radius=273; for(const p of m.actors) p.vx=p.vy=0},
    ai(m,p,s){
      if(p.out)return 0
      const q=m.actors.filter(a=>a!==p&&!a.out).sort((a,b)=>B.distance(a,p)-B.distance(b,p))[0]
      if (!q) return 0
      const focus=B.distance(p,{x:500,y:300})<m.radius*B.level(s,.8,.74,.68)
      const pulse=!p.cooldown&&B.distance(p,q)<B.level(s,94,98,103)&&B.rand(s)<B.level(s,.18,.24,.34)
      return B.steer(p,focus?q.x:500,focus?q.y:300)|(pulse?16:0)
    },
    step(m){
      m.radius=273-m.t*.39
      const live=m.actors.filter(a=>!a.out)
      for(const p of live){
        B.move(p,5.4,false)
        p.x+=p.vx; p.y+=p.vy
        p.vx*=.85; p.vy*=.85
        p.score=m.t
        if(B.distance(p,{x:500,y:300})>m.radius)p.out=true
      }
      // Gather all positions before applying impulses. Every seat feels them next tick.
      for(const p of live)if(!p.out){
        const hit=(p.down&16)&&!p.cooldown
        if(hit) p.cooldown=19
        for (const a of live) {
          if(p===a||a.out) continue
          const d=B.distance(p,a)||1
          const force=(hit && d<122?21:0)+Math.max(0,40-d)*.09
          a.vx+=(a.x-p.x)/d*force
          a.vy+=(a.y-p.y)/d*force
        }
      }
      const left=live.filter(a=>!a.out)
      if(left.length===1)left[0].score++
      return left.length<=1
    }
  })
})()
