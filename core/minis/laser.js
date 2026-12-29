(() => {
  const B=globalThis.BB
  B.register({
    id:'laser',name:'光栅蹦床',rule:'红色低光束到脚边时按动作键跳过，蓝色高光束扫过时留在地上。连过光束可叠加奖励。',time:400,
    init(m,s){
      m.beams=[]
      for(let t=43;t<398;t+=B.pick(s,[23,28,32]))m.beams.push({t,high:B.rand(s)<.32,dir:B.pick(s,[1,-1])})
      m.actors.forEach((a,i)=>Object.assign(a,{x:500,y:117+i*410/(m.actors.length-1),vy:0,z:0,combo:0}))
    },
    ai(m,a,s){
      const b=m.beams.find(b=>b.t>m.t)
      if(!b||a.z||a.cooldown)return 0
      if(b.t-m.t===10 && (b.high?B.rand(s)<B.level(s,.3,.15,.05):B.rand(s)<B.level(s,.45,.68,.90)))return 16
      return 0
    },
    step(m){
      const beam=m.beams.find(b=>b.t===m.t)
      for(const a of m.actors){
        if(!a.z&&!a.cooldown&&(a.down&16)){a.vy=10;B.pulse(m,a,'land')}
        a.z=Math.max(0,a.z+a.vy);a.vy=a.z?a.vy-1:0
        if(beam){
          if((beam.high&&a.z<20)||(!beam.high&&a.z>=26)){
            a.score+=5+Math.min(4,a.combo++);B.pulse(m,a,'score')
          }else{a.combo=0;a.cooldown=8;B.pulse(m,a,'miss')}
        }
      }
    }
  })
})()
