(() => {
  const B=globalThis.BB
  B.register({
    id:'ski',name:'极光雪道',rule:'按左右压刃滑向旗门，松手仍会漂移，按 ↓ 刹车。穿门提速，越贴近门心加分越多。',time:420,
    init(m,s){
      m.gates=[]
      let x=500
      for(let i=0;i<29;i++){
        x=B.clamp(x+B.pick(s,[-265,-155,155,265]),212,788)
        m.gates.push(x)
      }
      m.actors.forEach((a,i)=>Object.assign(a,{x:430+i*140/(m.actors.length-1),y:470,v:0,pace:9,next:0}))
    },
    ai(m,a,s){
      if((m.t+a.id)%B.level(s,10,6,3))return a.k
      const goal=m.gates[a.next],diff=goal-a.x-a.v*B.level(s,1,3,5)
      if(B.rand(s)<B.level(s,.35,.15,.04))return 0
      return Math.abs(diff)<34?8:diff<0?1:2
    },
    step(m){
      for(const a of m.actors){
        const dir=!!(a.k&2)-!!(a.k&1)
        a.v=B.clamp(a.v*((a.k&8) ? .56 : .88)+dir*2.75,-17,17)
        a.x=B.clamp(a.x+a.v,102,898)
        a.score+=a.pace
        a.y=470
        if(m.t===34+28*a.next){
          const error=Math.abs(a.x-m.gates[a.next++]),good=error<135
          if(good)a.score+=Math.round(135-error)
          a.pace=B.clamp(a.pace+(good?1:-3),8,15)
          B.pulse(m,a,good?'score':'miss')
        }
      }
    }
  })
})()
