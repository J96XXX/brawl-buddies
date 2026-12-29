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
      if (B.rand(s)<.13) return 0
      const c=m.cars.find(c=>c.y<p.y && p.y-c.y<88 && Math.abs(c.x+c.v*5-p.x)<94)
      return c ? (p.x>825?1:p.x<175?2:c.v>0?1:2) : 4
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
