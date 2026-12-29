(() => {
  const B=globalThis.BB,pi=Math.PI
  const radius=a=>Math.hypot((a.x-500)/369,(a.y-300)/198)
  const heading=a=>Math.atan2((a.y-300)/198,(a.x-500)/369)
  const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t))
  B.register({
    id:'drift',name:'环湾甩尾',rule:'赛车自动加速，左右转向，急弯按动作甩尾、松开回抓。顺时针过线计圈，撞护栏会掉速。',time:460,
    init(m){
      m.actors.forEach((a,i)=>Object.assign(a,{x:482-45*(i>>1),y:85+43*(i%2),angle:0,vx:0,vy:0,lap:0,arc:0}))
    },
    ai(m,a,s){
      if((m.t+a.id)%B.level(s,6,4,2))return a.k
      const t=heading(a)+B.level(s,.55,.42,.36)
      const want=Math.atan2(300+198*Math.sin(t)-a.y,500+369*Math.cos(t)-a.x)
      const d=wrap(want-a.angle)
      if(B.rand(s)<B.level(s,.16,.07,.02))return 0
      return (Math.abs(d)<.052?0:d<0?1:2)|(Math.abs(d)>.55?16:0)
    },
    step(m){
      for(const a of m.actors){
        const old=heading(a),drift=a.k&16
        a.angle=wrap(a.angle+(!!(a.k&2)-!!(a.k&1))*(drift?.177:.105))
        const force=a.cooldown?3:drift?8.8:11,grip=drift?.12:.3
        a.vx+=(Math.cos(a.angle)*force-a.vx)*grip
        a.vy+=(Math.sin(a.angle)*force-a.vy)*grip
        a.x+=a.vx;a.y+=a.vy
        const r=radius(a),t=heading(a)
        if(r<.762||r>1.238){
          const edge=B.clamp(r,.762,1.238)
          a.x=500+369*edge*Math.cos(t);a.y=300+198*edge*Math.sin(t)
          if(!a.cooldown){a.cooldown=8;B.pulse(m,a,'miss')}
          a.vx*=.3;a.vy*=.3
        }
        a.arc+=wrap(t-old)
        a.score=Math.round(a.arc*100)
        if(a.arc>=(a.lap+1)*2*pi){a.lap++;B.pulse(m,a,'score')}
      }
    }
  })
})()
