(() => {
  const B=globalThis.BB
  B.register({
    id:'glide',name:'风铃翼队',rule:'按住动作抬翼，松开俯冲。红色风洞会扣分，穿过洞心的风铃连击加分。左右微调机位。',time:420,
    init(m,s){
      let y=300
      m.rings=Array.from({length:12},()=>y=B.clamp(y+B.pick(s,[-155,-108,108,155]),145,455))
      m.actors.forEach((a,i)=>Object.assign(a,{x:112+i*28,y:300,vy:0,gate:0,combo:0}))
    },
    ai(m,a,s){
      if((m.t+a.id)%B.level(s,8,5,3))return a.k
      const goal=m.rings[a.gate]??300
      return B.rand(s)<B.level(s,.24,.1,.02)?a.k:a.y+a.vy*4>goal?16:0
    },
    step(m){
      for(const a of m.actors){
        a.x=B.clamp(a.x+(!!(a.k&2)-!!(a.k&1))*6,90,320)
        a.vy=B.clamp(a.vy*.9+(a.k&16?-2:1.8),-13,13)
        a.y+=a.vy
        if(a.y<42||a.y>558){a.y=B.clamp(a.y,42,558);a.vy*=-.3}
        if(a.gate<m.rings.length&&838+612*a.gate-m.t*18<=a.x){
          const error=Math.abs(a.y-m.rings[a.gate++])
          if(error<=91){
            a.score+=error<=38?6+Math.min(4,a.combo++):3
            B.pulse(m,a,'score')
          }else{a.score-=2;a.combo=0;B.pulse(m,a,'miss')}
        }
      }
      return m.actors.every(a=>a.gate===m.rings.length)
    }
  })
})()
