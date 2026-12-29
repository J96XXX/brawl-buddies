(() => {
  const B=globalThis.BB
  B.register({
    id:'traffic',name:'穿梭快线',rule:'方向键穿过车道，抵达上方加 100 分并重新出发。撞车退回，离终点越近分越高。',time:360,
    init(m,s) {
      m.cars=[]
      for(let i=0;i<5;i++) {
        const v=(i%2?1:-1)*(6+Math.floor(B.rand(s)*7)), offset=Math.round(B.rand(s)*400)
        for(let j=0;j<3;j++) m.cars.push({x:offset+j*400,y:132+84*i,v})
      }
      m.actors.forEach((p,i)=>{p.x=140+(i+.5)*720/m.actors.length;p.y=550;p.laps=0})
    },
    ai(m,p,s){
      if(p.cooldown||B.rand(s)<B.level(s,.24,.13,.035))return 0
      // Test the full crossing window, not just the centre line.
      const horizon=B.level(s,4,8,12)
      for(const c of m.cars){
        const dy=p.y-c.y
        if(dy<33||dy>horizon*8.5+33)continue
        const enter=Math.max(0,(dy-33)/8.5),leave=Math.min(horizon,(dy+33)/8.5)
        const closest=B.clamp((p.x-c.x)/c.v,enter,leave)
        if(Math.abs(c.x+c.v*closest-p.x)<73)return 0
      }
      return 4
    },
    step(m){
      for(const c of m.cars) c.x=((c.x+c.v+1300)%1200)-100
      for(const p of m.actors) {
        if(!p.cooldown) B.move(p,8.5)
        if(m.cars.some(c=>Math.abs(p.x-c.x)<70 && Math.abs(p.y-c.y)<33)){
          p.y=550; p.cooldown=9
        }
        if(p.y<57) {p.laps++; p.y=550}
        p.score=p.laps*100+Math.max(0,Math.floor((550-p.y)/5))
      }
    }
  })
})()
