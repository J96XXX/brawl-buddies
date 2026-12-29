(() => {
  const B=globalThis.BB
  B.register({
    id:'crown',name:'流光加冕',rule:'抢到中央皇冠后持续得分。方向移动，按动作键冲刺，撞到持冠者夺冠。白圈代表短暂无敌。',time:400,
    init(m){
      m.holder=-1;m.lock=0
      for(const a of m.actors)a.rush=0
    },
    ai(m,a,s){
      const h=m.actors.find(b=>b.id===m.holder)||{x:500,y:300}
      const wait=B.level(s,9,5,3)
      if((m.t+a.id)%wait)return a.k&15
      if(B.rand(s)<B.level(s,.35,.12,.05))return B.pick(s,[1,2,4,8])
      const phase=m.t*.046+a.id
      const k=h===a?B.steer(a,500+385*Math.cos(phase),300+205*Math.sin(phase)):B.steer(a,h.x,h.y,3)
      return k|((h===a||B.distance(a,h)<B.level(s,92,138,162))&&B.rand(s)<B.level(s,.4,.72,.95)?16:0)
    },
    step(m,s){
      if(m.lock)m.lock--
      const holder=m.actors.find(a=>a.id===m.holder)
      for(const a of m.actors){
        if((a.down&16)&&!a.cooldown&&(a.k&15)){
          a.rush=5;a.cooldown=28;a.heading=a.k&15
          B.pulse(m,a,'dash')
        }
        const k=a.k
        if(a.rush)a.k=a.heading
        B.move(a,a.rush?26:holder===a?6:8)
        a.k=k
      }
      const winner=m.actors.filter(a=>a!==holder&&(!holder||a.rush)&&!m.lock&&B.distance(a,holder||{x:500,y:300})<53)
      if(winner.length){
        const next=B.pick(s,winner)
        m.holder=next.id;m.lock=22
        if(holder)B.pulse(m,holder,'miss')
        B.pulse(m,next,'score')
      }
      for(const a of m.actors){
        if(a.rush)a.rush--
        if(a.id===m.holder)a.score++
      }
    }
  })
})()
