(() => {
  const B=globalThis.BB
  B.register({
    id:'storm',name:'彗星雨',rule:'用方向键躲开粉色流星。有三颗护心，护心耗尽就出局，按生存时间和剩余护心计分。',time:380,
    init(m){m.shots=[]; m.actors.forEach(p=>p.life=3)},
    ai(m,p,s){
      if((m.t+p.id)%B.level(s,8,5,3)) return p.k
      const ahead=B.level(s,2,4,5)
      let dx=(500-p.x)*.12,dy=(300-p.y)*.12
      for (const b of m.shots) {
        const x=p.x-b.x-b.vx*ahead, y=p.y-b.y-b.vy*ahead, d=Math.hypot(x,y)
        if(d<100) {dx+=x*100/(d+1);dy+=y*100/(d+1)}
      }
      return B.rand(s)<B.level(s,.43,.25,.08) ? 0 : B.steer(p,p.x+dx,p.y+dy,20)
    },
    step(m,s){
      if(m.t%14===1) {
        const x=70+B.rand(s)*860,y=m.t%28===1?0:600
        for(let i=1;i<=9;i++) {
          const angle=i*Math.PI/10
          m.shots.push({x,y,vx:Math.cos(angle)*9,vy:Math.sin(angle)*(y?-9:9)})
        }
      }
      for(const b of m.shots) {b.x+=b.vx; b.y+=b.vy}
      m.shots=m.shots.filter(b=>b.x>=0&&b.x<=1000&&b.y>=0&&b.y<=600)
      for(const p of m.actors) if(!p.out) {
        B.move(p,8)
        if(!p.cooldown && m.shots.some(b=>B.distance(p,b)<27)) {
          p.life--;p.cooldown=23;p.out=!p.life
        }
        p.score=m.t+24*p.life
      }
      return m.actors.every(a=>a.out)
    }
  })
})()
