(() => {
  const B=globalThis.BB
  function goal(a,s){
    a.hoop=510+Math.floor(B.rand(s)*391)
    a.charge=0;a.x=104;a.y=478;a.flying=false
  }
  B.register({
    id:'hoop',name:'月面投篮',rule:'按住动作蓄力，松手抛球。光点预测下落位置，入筐得 3 分，空心加 2 分。每球换篮位。',time:430,
    init(m,s){for(const a of m.actors)goal(a,s)},
    ai(m,a,s){
      if(a.flying||a.cooldown)return 0
      if(!a.charge)a.aim=a.hoop+(B.rand(s)-.5)*B.level(s,248,138,64)
      return a.charge===0||104+(9+a.charge*.9)*24<a.aim?16:0
    },
    step(m,s){
      for(const a of m.actors){
        if(a.cooldown)continue
        if(!a.flying){
          if(a.k&16&&a.charge<32){a.charge++;continue}
          if(!a.charge)continue
          a.flying=true;a.vx=9+a.charge*.9;a.vy=-36
          B.pulse(m,a,'fire')
        }
        a.x+=a.vx;a.y+=a.vy;a.vy+=2.5
        if(a.vy>0&&a.y>=304){
          // y = 478 - 36*24 + 1.25*24*23 = 304 at the rim.
          const dx=Math.abs(a.hoop-a.x)
          if(dx<51){a.score+=dx<17?5:3;B.pulse(m,a,'score')}
          else B.pulse(m,a,'miss')
          a.shot=[a.x,a.hoop];a.cooldown=6;goal(a,s)
        }
      }
    }
  })
})()
