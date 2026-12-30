(() => {
  const B=globalThis.BB
  B.register({
    id:'race',name:'脉冲冲刺',rule:'交替点按左、右推进飞船。踩中金色加速带时按动作键额外冲刺。先冲线得高分！',time:320,
    init(m){m.actors.forEach((p,i)=>{p.x=65;p.y=50+(i+.5)*500/m.actors.length;p.next=1;p.v=0})},
    ai(m,p,s){
      const near=[270,550,810].some(x=>Math.abs(x-p.x)<43)
      const boost=near&&!p.cooldown&&B.rand(s)<B.level(s,.036,.13,.49)
      return (B.rand(s)<B.level(s,.105,.184,.29)?p.next:0)|(boost?16:0)
    },
    step(m){
      for(const p of m.actors) if(!p.done) {
        if(p.down&p.next) {
          if(p.v<10)p.v=Math.min(10,p.v+1.85)
          p.next=3-p.next
        }
        // Count a tap on the tick in which the nose crosses into a boost strip.
        if((p.down&16)&&!p.cooldown && [270,550,810].some(x=>p.x<x+43&&p.x+p.v>x-43)){
          p.v=14;p.cooldown=20;B.pulse(m,p,'dash')
        }
        p.x+=p.v; p.v*=.92
        if(p.x>=936){p.x=936;p.done=true;p.score=1000+320-m.t}
        else p.score=Math.round(p.x-65)
      }
      return m.actors.every(p=>p.done)
    }
  })
})()
