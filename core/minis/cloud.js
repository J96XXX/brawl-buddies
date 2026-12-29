(() => {
  const B=globalThis.BB
  B.register({
    id:'cloud',name:'踏云邮差',rule:'左右助跑，点动作键起跳。逐台登顶把信送到红旗，失足回到上个落脚点。',time:400,
    init(m) {
      m.ledges=[[25,520,163],[235,452,110],[420,381,120],[610,320,110],
        [797,251,164],[610,175,110],[414,117,130],[189,80,143]]
      m.actors.forEach((a,i)=>Object.assign(a,{x:65+i*10,y:520,vy:0,base:0,on:true,grace:0,buffer:0}))
    },
    ai(m,a,s) {
      const next=m.ledges[a.base+1]
      if(!next||a.done)return 0
      const dx=next[0]+next[2]/2-a.x,dir=dx>0?2:1
      const [x,,width]=m.ledges[a.base]
      const gap=dx>0?x+width-a.x:a.x-x
      const timing=B.level(s,53,38,28)
      if(a.on && gap<timing && B.rand(s)<B.level(s,.18,.49,.86))return dir|16
      if(!a.on && Math.abs(dx)<12)return 0
      return dir
    },
    step(m){
      for(const a of m.actors)if(!a.done&&!a.cooldown){
        if(a.down&16)a.buffer=3
        if(a.on)a.grace=2
        if(a.buffer>0&&a.grace>0){
          a.vy=-19;a.on=false;a.grace=a.buffer=0;B.pulse(m,a,'jump')
        }else{
          if(!a.on&&a.grace>0)a.grace--
          if(a.buffer>0)a.buffer--
        }
        a.x=B.clamp(a.x+8*(!!(a.k&2)-!!(a.k&1)),15,985)
        const oldY=a.y
        a.vy+=1.45;a.y+=a.vy;a.on=false
        if(a.vy>=0){
          for(let i=a.base;i<=Math.min(a.base+1,m.ledges.length-1);i++){
            const [x,y,w]=m.ledges[i]
            if(oldY<=y&&a.y>=y&&a.x>=x&&a.x<=x+w){
              a.on=true;a.y=y;a.vy=0
              if(i>a.base){a.base=i;a.score=i*100;B.pulse(m,a,'land')}
              if(i===m.ledges.length-1){a.done=true;a.score+=400-m.t}
              break
            }
          }
        }
        if(a.y>m.ledges[a.base][1]+85){
          const [x,y,w]=m.ledges[a.base]
          Object.assign(a,{x:x+w/2,y,on:true,vy:0,cooldown:11,grace:0,buffer:0})
          B.pulse(m,a,'miss')
        }
      }
      return m.actors.every(a=>a.done)
    }
  })
})()
