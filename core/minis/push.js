(() => {
  const B=globalThis.BB
  B.register({
    id:'push',name:'气垫大碰撞',rule:'方向移动，按动作键震开身边对手。圆台逐渐缩小，留到最后！',time:400,
    init(m){m.radius=273; for(const p of m.actors) p.vx=p.vy=0},
    ai(m,p,s){
      const q=m.actors.filter(a=>a!==p&&!a.out).sort((a,b)=>B.distance(a,p)-B.distance(b,p))[0]
      if (!q) return 0
      const focus=B.distance(p,{x:500,y:300})<m.radius*0.74
      return B.steer(p,focus?q.x:500,focus?q.y:300) | (B.distance(p,q)<95 && B.rand(s)<.22?16:0)
    },
    step(m){
      m.radius=273-m.t*.39
      const live=m.actors.filter(a=>!a.out)
      for(const p of live){
        B.move(p,5.4,false)
        p.x+=p.vx; p.y+=p.vy
        p.vx*=.85; p.vy*=.85
        const hit=(p.down&16)&&!p.cooldown
        if(hit) p.cooldown=19
        for (const a of live) {
          if(p===a) continue
          const d=B.distance(p,a)||1
          const force=(hit && d<122?21:0)+Math.max(0,40-d)*.09
          a.vx+=(a.x-p.x)/d*force
          a.vy+=(a.y-p.y)/d*force
        }
        p.score=m.t
        if(B.distance(p,{x:500,y:300})>m.radius) p.out=true
      }
      return live.length<=1
    }
  })
})()
