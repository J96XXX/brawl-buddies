(() => {
  const B=globalThis.BB
  const blocked=(m,x,y,r)=>m.blocks.some(([u,v])=>Math.abs(x-u)<51+r&&Math.abs(y-v)<35+r)
  B.register({
    id:'tank',name:'罐头装甲营',rule:'方向键移动并转炮口，按住动作键连射。命中加 3 分，被击中扣 1 分。掩体能挡弹。',time:420,
    init(m){
      m.blocks=[[245,175],[755,175],[245,425],[755,425],[500,300]]
      m.shells=[]
      for(const a of m.actors)Object.assign(a,{angle:Math.atan2(300-a.y,500-a.x),guard:0})
    },
    ai(m,a,s){
      const delay=B.level(s,11,6,3)
      if((a.id+m.t)%delay)return a.k
      const q=m.actors.filter(b=>a!==b&&!B.allies(s,a.id,b.id)).sort((b,c)=>B.distance(a,b)-B.distance(a,c))[0]
      const angle=Math.round(Math.atan2(q.y-a.y,q.x-a.x)*4/Math.PI)*Math.PI/4
      const dx=Math.cos(angle),dy=Math.sin(angle)
      if(blocked(m,a.x+dx*24,a.y+dy*24,23)||B.rand(s)<B.level(s,.42,.22,.08))
        return B.pick(s,[1,2,4,8])|16
      if(B.distance(a,q)<100 && Math.abs(Math.sin(angle-a.angle))<.05)return 16
      return B.steer(a,a.x+dx*50,a.y+dy*50)|16
    },
    step(m,s){
      for(const a of m.actors){
        if(a.guard)a.guard--
        const x=a.x,y=a.y
        const dx=!!(a.k&2)-!!(a.k&1),dy=!!(a.k&8)-!!(a.k&4)
        if(dx||dy)a.angle=Math.atan2(dy,dx)
        B.move(a,5)
        // Resolve each axis separately so a diagonal input slides along cover.
        if(blocked(m,a.x,y,23))a.x=x
        if(blocked(m,a.x,a.y,23))a.y=y
        if((a.down&16)&&a.cooldown>0&&a.cooldown<=2)a.fireAt=m.t+a.cooldown
        if(((a.k&16)||a.fireAt===m.t)&&!a.cooldown){
          delete a.fireAt
          a.cooldown=14
          m.shells.push({x:a.x,y:a.y,dx:18*Math.cos(a.angle),dy:18*Math.sin(a.angle),id:a.id})
          B.pulse(m,a,'fire')
        }
      }
      m.shells=m.shells.filter(b=>{
        let target
        for(let i=0;i<3;i++){
          b.x+=b.dx/3;b.y+=b.dy/3
          if(b.x<0||b.y<0||b.x>1000||b.y>600||blocked(m,b.x,b.y,6))return false
          target=m.actors.find(a=>!a.guard&&a.id!==b.id&&!B.protected(s,b.id,a.id)&&B.distance(a,b)<32)
          if(target)break
        }
        if(!target)return true
        target.guard=14;target.score--
        const shooter=m.actors.find(a=>a.id===b.id)
        shooter.score+=B.allies(s,b.id,target.id)?-2:3
        B.pulse(m,target,'miss');B.pulse(m,shooter,'score')
        return false
      })
    }
  })
})()
