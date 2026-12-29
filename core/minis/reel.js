(() => {
  const B=globalThis.BB
  function cast(a,s){
    a.wait=12+Math.floor(B.rand(s)*25)
    a.rare=B.rand(s)<.3
    a.line=0;a.load=0
  }
  B.register({
    id:'reel',name:'鳍光钓场',rule:'浮标下沉出现「咬！」时按动作键。按住收线，红区前松手降温。金鱼更难拉，断线会跑鱼。',time:440,
    init(m,s){for(const a of m.actors)cast(a,s)},
    ai(m,a,s){
      if(a.wait>0)return 0
      if(!a.line)return a.wait<=-B.level(s,8,5,2)&&B.rand(s)<B.level(s,.23,.46,.9)?16:0
      const cap=B.level(s,66,79,87)
      return a.load<cap && B.rand(s)>B.level(s,.36,.2,.05)?16:0
    },
    step(m,s){
      for(const a of m.actors){
        if(!a.line){
          if(--a.wait<-13||((a.down&16)&&a.wait>0)){
            B.pulse(m,a,'miss');cast(a,s)
          }else if(a.wait<=0&&(a.down&16)){
            a.line=1;B.pulse(m,a,'land')
          }
          continue
        }
        const pull=!!(a.k&16)
        a.load=Math.max(0,a.load+(pull?(a.rare?12:8):-14))
        a.line=Math.max(1,a.line+(pull?5:-1))
        if(a.load>=100||a.line>=100){
          if(a.load<100){a.score+=a.rare?9:5;B.pulse(m,a,'score')}
          else B.pulse(m,a,'miss')
          cast(a,s)
        }
      }
    }
  })
})()
