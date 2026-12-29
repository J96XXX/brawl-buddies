(() => {
  const B=globalThis.BB
  const docks=[[845,108],[154,483],[840,480],[148,103],[500,305]]
  B.register({
    id:'tow',name:'磁索快递',rule:'靠近同色货舱，按住动作挂索，方向拖进同标记的圈。组队共拖一箱，同向合拉更快，反向会抵消。',time:440,docks,
    init(m,s){
      const count=s.rules.teams||m.actors.length
      m.boxes=Array.from({length:count},(_,i)=>{
        const t=Math.PI*2*i/count
        return {x:500+240*Math.cos(t),y:300+143*Math.sin(t),vx:0,vy:0,dock:i%4}
      })
      for(const a of m.actors){
        a.box=s.rules.teams?s.players[a.id].team:a.id
        const b=m.boxes[a.box]
        a.x=b.x+(a.id%2?26:-26);a.y=b.y+(a.id<4?-22:22)
      }
    },
    ai(m,a,s){
      if((m.t+a.id)%B.level(s,9,5,3))return a.k
      const b=m.boxes[a.box],[x,y]=docks[b.dock]
      if(B.rand(s)<B.level(s,.3,.15,.05))return B.pick(s,[1,2,4,8])
      return B.distance(a,b)>82?B.steer(a,b.x,b.y):B.steer(b,x-b.vx*3,y-b.vy*3,10)|16
    },
    step(m){
      for(const a of m.actors){
        const b=m.boxes[a.box]
        a.hooked=!!(a.k&16)&&B.distance(a,b)<(a.hooked?143:84)
        if(!a.hooked)B.move(a,11)
      }
      m.boxes.forEach((b,i)=>{
        let dx=0,dy=0
        const crew=m.actors.filter(a=>a.box===i)
        for(const a of crew)if(a.hooked){
          const x=!!(a.k&2)-!!(a.k&1),y=!!(a.k&8)-!!(a.k&4),len=Math.hypot(x,y)||1
          dx+=x/len;dy+=y/len
        }
        const power=1.56/Math.sqrt(crew.length)
        b.vx=B.clamp(b.vx*.81+dx*power,-13,13);b.vy=B.clamp(b.vy*.81+dy*power,-13,13)
        b.x=B.clamp(b.x+b.vx,55,945);b.y=B.clamp(b.y+b.vy,66,534)
        const [x,y]=docks[b.dock],arrived=Math.hypot(x-b.x,y-b.y)<58
        for(const a of crew){
          if(a.hooked){
            a.x=B.clamp(a.x+(b.x+8*b.vx-a.x)*.35,35,965)
            a.y=B.clamp(a.y+(b.y+8*b.vy-a.y)*.35,45,555)
          }
          if(arrived){a.score+=10+(a.hooked?2:0);B.pulse(m,a,'score')}
        }
        if(arrived){b.dock=(b.dock+1)%docks.length;b.vx*=.32;b.vy*=.32}
      })
    }
  })
})()
