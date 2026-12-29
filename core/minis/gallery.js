(() => {
  const B=globalThis.BB
  function target(m,s,x){
    return {x,y:B.pick(s,[133,265,399]),v:B.pick(s,[-1,1])*(3+Math.floor(B.rand(s)*5)),
      type:B.pick(s,['mint','mint','mint','gold','jam'])}
  }
  B.register({
    id:'gallery',name:'糖豆飞靶',rule:'方向移动准星，点动作键击落移动靶。金靶 5 分、绿靶 2 分，避开红色叉号靶！',time:360,
    init(m,s){
      m.targets=Array.from({length:8},(_,i)=>target(m,s,i*119+75))
      m.actors.forEach((a,i)=>{a.x=80+i*840/(m.actors.length-1);a.y=510})
    },
    ai(m,a,s){
      const delay=B.level(s,7,4,2)
      if((m.t+a.id)%delay)return a.k&15
      if(B.rand(s)<B.level(s,.37,.2,.07))return 0
      const t=m.targets.filter(v=>v.type!=='jam').sort((u,v)=>B.distance(a,u)-B.distance(a,v))[0]
      if(!t)return 0
      if(B.distance(a,t)<B.level(s,66,48,39))return 16
      return B.steer(a,t.x+t.v*delay,t.y,12)
    },
    step(m,s){
      for(const t of m.targets){
        t.x+=t.v
        if(t.x>950||t.x<50)t.v*=-1
      }
      m.targets.forEach((t,i)=>{
        if(t.type==='jam'&&m.t%80===i)m.targets[i]=target(m,s,t.x)
      })
      for(const a of m.actors){
        B.move(a,17)
        if(!(a.down&16)||a.cooldown)continue
        a.cooldown=6
        const t=m.targets.slice().sort((u,v)=>B.distance(a,u)-B.distance(a,v))[0]
        if(B.distance(a,t)>45){B.pulse(m,a,'fire');continue}
        a.score+=t.type==='gold'?5:t.type==='mint'?2:-3
        B.pulse(m,a,t.type==='jam'?'miss':'score')
        m.targets[m.targets.indexOf(t)]=target(m,s,B.pick(s,[58,942]))
      }
    }
  })
})()
