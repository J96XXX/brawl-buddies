(() => {
  const B=globalThis.BB
  function serve(a,s){
    a.x=115;a.y=182;a.dx=B.pick(s,[-3.5,3.5]);a.dy=-6;a.pad=115
  }
  B.register({
    id:'ricochet',name:'弹珠甜铺',rule:'左右接弹珠，靠挡板两侧能变向。接到时按住动作蓄能击穿一块糖砖，漏接扣 3 分，清盘加 10 分。',time:460,
    init(m,s){for(const a of m.actors){a.bricks=4095;serve(a,s)}},
    ai(m,a,s){
      if((m.t+a.id)%B.level(s,7,5,3))return a.k
      const offset=a.dy>0?B.level(s,0,14,23)*Math.sign(a.dx):0
      const d=a.x+a.dx*B.level(s,0,2,3)-a.pad-offset
      return B.rand(s)<B.level(s,.27,.12,.03)?0:(Math.abs(d)<9?0:d>0?2:1)|(B.rand(s)<B.level(s,.15,.4,.8)?16:0)
    },
    step(m,s){
      for(const a of m.actors)if(!a.cooldown){
        a.pad=B.clamp(a.pad+(!!(a.k&2)-!!(a.k&1))*8,36,194)
        a.x+=a.dx;a.y+=a.dy
        if(a.x<7||a.x>223){a.x=B.clamp(a.x,7,223);a.dx*=-1}
        if(a.y<7){a.y=7;a.dy=6}
        const k=Math.floor((a.y-17)/22)*4+Math.floor(a.x/57.5)
        if(k>=0&&k<12&&(a.bricks&(1<<k))){
          a.bricks^=1<<k;a.score+=k<4?4:2
          if(!a.power)a.dy*=-1
          a.power=false;B.pulse(m,a,'score')
          if(!a.bricks){a.score+=10;a.bricks=4095;serve(a,s);a.cooldown=8}
        }else if(a.dy>0&&a.y>=205&&a.y<211&&Math.abs(a.x-a.pad)<=39){
          a.dy=-6;a.dx=B.clamp((a.x-a.pad)*.15,-5.6,5.6)
          if(Math.abs(a.dx)<1)a.dx=a.dx>=0?1:-1
          a.power=!!(a.k&16);B.pulse(m,a,'land')
        }else if(a.y>230){
          a.power=false;a.score=Math.max(0,a.score-3);serve(a,s);a.cooldown=12;B.pulse(m,a,'miss')
        }
      }
    }
  })
})()
