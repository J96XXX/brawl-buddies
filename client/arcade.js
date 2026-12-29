(() => {
  'use strict'
  const B=globalThis.BB,D=B.paint
  const {circle,box,text,line,ink,aqua,yellow,gradient}=D
  const tint=(s,a)=>s.rules.teams?B.teamColors[s.players[a.id].team]:B.colors[s.players[a.id].color]
  const field=(top,bottom)=>box(1,1,998,598,35,gradient(top,bottom),'#96bcfc',5)
  function pilot(s,a,x,y,r){
    const c=tint(s,a),mine=D.focus.includes(a.id)
    D.actor(s.players[a.id],x,y,r,mine,a.cue?.type==='miss'&&s.mini.t-a.cue.t<7)
    text('P'+(a.id+1),x,Math.max(14,y-r*.98),17,mine?yellow:c)
  }
  function panels(draw,top,bottom){
    return (m,s)=>{
      field(top,bottom)
      const cols=Math.ceil(m.actors.length/2),w=980/cols
      m.actors.forEach((a,i)=>{
        const x=10+(i%cols+.5)*w,y=11+(i<cols?0:1)*293,c=tint(s,a)
        const mine=D.focus.includes(a.id)
        const ctx=D.ctx
        ctx.save();ctx.translate(x,y)
        const l=Math.min(w-8,368)
        box(-l/2,0,l,282,20,'#0d153eb8',mine?yellow:c,mine?6:3)
        box(-l/2+4,3,l-8,32,13,c+'47')
        text('P'+(a.id+1)+'    '+a.score,0,18,21,mine?yellow:'white')
        if(a.cue&&m.t-a.cue.t<5)text(a.cue.type==='miss'?'×':'✦',l*.33,19,23,a.cue.type==='miss'?'#ff5368':yellow)
        D.point(a.id,x,y+127,true)
        ctx.translate(-115,40)
        ctx.beginPath();ctx.roundRect(0,0,230,235,14);ctx.clip()
        draw(a,c,m)
        ctx.restore()
      })
    }
  }
  const scenes={
    reel:panels((a,c,m)=>{
      box(0,0,230,235,15,'#106989')
      for(let k=0;k<9;k++){
        const y=202-(k*41+m.t*.8)%200
        circle((k*87)%230,y,3+k%5,null,'#9feaff77',2)
      }
      const x=116+5*Math.sin(D.clock*5),y=a.line?126-a.line*.78:a.wait<=0?93:63
      line(12,24,x,-12,7,'#ffbb76');line(x,0,x,y,2,'#dffcff')
      for(let k=0;k<10;k++)circle(k*26,58+4*Math.sin(k+D.clock*4),15,'#48dde466',null,0,7)
      circle(x,y,11,'#ff486b','white',3,17)
      line(x-11,y,x+11,y,5,'white')
      const u=a.line||a.wait<=0?x:112+Math.sin(m.t*.11)*65,v=a.line||a.wait<=0?y+23:132+12*Math.sin(m.t*.3)
      const color=a.rare?yellow:'#75ffc5'
      circle(u-35,v,11,color,ink,3,18);circle(u,v,29,color,ink,3,17)
      circle(u+13,v-5,6,'white',ink,2);circle(u+14,v-5,3,ink)
      if(!a.line)text(a.wait<=0?'咬！':'等浮标…',115,30,a.wait<=0?32:20,yellow)
      else{
        text(a.load>75?'松手！':'收线',115,25,23,a.load>75?'#ff7885':aqua)
        for(const [y,v,label,col] of [[184,a.line,'线',aqua],[215,a.load,'热',a.load>74?'#ff4f60':yellow]]){
          text(label,19,y,18);line(45,y,211,y,13,ink);line(45,y,45+1.66*v,y,10,col)
        }
      }
    },'#207bc5','#154174'),
    stack:panels((a,c)=>{
      for(let i=0;i<12;i++)circle(14+i*19,44+i*73%185,i%3+2,'#fff5b087')
      const slab=(x,y,w,color)=>{
        box(x-w/2,y,w,18,6,color,ink,2)
        line(x-w*.31,y+4,x+w*.31,y+4,3,'#fff9')
        if(w>30){circle(x-6,y+11,2,ink);circle(x+6,y+11,2,ink)}
      }
      circle(115,217,98,'#ffd1f5',ink,4,14)
      a.slabs.forEach(([dx,w],i)=>slab(115+dx,200-i*19,w,[c,'#ff977a','#89e3fa',yellow][i%4]))
      const [x,w]=a.slabs.at(-1),y=200-19*a.slabs.length
      box(115+a.offset-w/2,29,w,Math.max(1,y-14),5,'#fff2')
      line(115+x,y-16,115+x,y+8,2,yellow)
      slab(115+a.offset,16,w,'#fff2aa')
    },'#9b4583','#5d2586'),
    hoop:panels((a,c)=>{
      const hoop=(a.cooldown?a.shot[1]:a.hoop)*.23
      for(let i=0;i<4;i++)line(6,167+i*15,224,167+i*15,3,'#ed826f6b')
      line(hoop+14,60,hoop+14,162,6,'#6867cc')
      box(hoop+10,59,7,37,3,'#d3faff')
      for(const dx of [-11,-4,4,11])line(hoop+dx,90,hoop+dx*.6,111,2,'#ddf4ff')
      line(hoop-15,90,hoop+14,90,6,'#ff5848')
      if(a.charge){
        for(let t=1;t<=24;t+=2)circle((104+(9+a.charge*.9)*t)*.23,(478-36*t+1.25*t*(t-1))*.295,2.5,aqua)
        circle((104+(9+a.charge*.9)*24)*.23,90,5,yellow)
      }
      const x=(a.cooldown?a.shot[0]:a.x)*.23,y=a.cooldown?93+(6-a.cooldown)*9:a.y*.295
      circle(x,y,10,'#ff983e',ink,2)
      line(x-8,y,x+8,y,2,ink);line(x,y-8,x,y+8,2,ink)
      line(14,209,214,209,17,ink);line(14,209,14+6.25*a.charge,209,12,c)
      text(a.flying?'飞行中':a.cooldown?(a.cue.type==='score'?'入筐！':'再来'):'按住蓄力',115,181,17,yellow)
    },'#6754c6','#392470'),
    circuit:panels((a,c)=>{
      for(let i=0;i<9;i++){
        const x=45+i%3*70,y=45+Math.floor(i/3)*70,on=a.lights&(1<<i)
        box(x-31,y-31,62,62,13,on?'#db772f':'#17385b',i===a.cell?'white':ink,i===a.cell?6:3)
        circle(x,y,20,on?yellow:'#0e1a38',on?'#fff9da':'#428099',3)
        if(on){circle(x-6,y-7,6,'white');line(x,y+2,x,y+11,5,'#f3a333')}
        if(B.minis.circuit.masks[a.cell]&(1<<i))circle(x,y+25,3,c)
      }
    },'#216a84','#322566'),
    ricochet:panels((a,c)=>{
      for(let i=0;i<12;i++)if(a.bricks&(1<<i)){
        const x=i%4*57.5,y=17+Math.floor(i/4)*22
        box(x+1,y,55,21,7,[yellow,'#ff657a',aqua][i>>2],ink,2)
        line(x+10,y+5,x+36,y+5,3,'#fffd')
      }
      const x=a.x+a.dx*D.fraction,y=a.y+a.dy*D.fraction
      line(x,y,x-a.dx*3,y-a.dy*3,8,a.power?'#ff743c':'#b3ffff66')
      circle(x,y,7,a.power?yellow:'white',ink,2)
      box(a.pad-35,212,70,14,7,c,ink,3)
      line(a.pad-24,215,a.pad+24,215,3,'white')
    },'#ab4c84','#512966')
  }
  scenes.glide=(m,s)=>{
    field('#5e4eaa','#fcaa9e')
    circle(790,184,108,'#ffeaae','#ffda9a77',20)
    for(let i=0;i<16;i++){
      const x=(i*353+1240-(m.t+D.fraction)*1.7)%1240-120
      circle(x,128+i*33,114,'#fff6f655',null,0,26)
      circle(x-19,115+i*33,55,'#ffefeb66',null,0,32)
    }
    m.rings.forEach((y,i)=>{
      const x=838+612*i-(m.t+D.fraction)*18
      if(x<-40||x>1040)return
      for(const side of [-1,1]){
        const v=y+side*91
        line(x,v,x,v+side*600,40,'#7f265c')
        line(x,v,x,v+side*600,27,'#db4770')
        for(let k=28;k<500;k+=41)line(x-8,v+k*side,x+8,v+(k+8)*side,8,'#ff9090')
        box(x-31,v+(side<0?-22:0),62,22,8,'#ffdcaa',ink,4)
      }
      circle(x,y,22,'#fff6a744',yellow,5,38)
      text('♪',x,y,30,yellow)
    })
    for(const a of m.actors){
      const x=a.x,y=a.y
      line(x,y+5,x-68,y+6*a.vy,5,tint(s,a))
      line(x-29,y-21,x+22,y+5,10,'#fff3c7')
      pilot(s,a,x,y,36)
      if(a.combo>1)text('×'+a.combo,x,y+28,16,yellow)
    }
  }
  scenes.drift=(m,s)=>{
    field('#2f6e80','#16284d')
    for(const [r,fill] of [[1.37,ink],[1.33,'#ff6993'],[1.29,'#384361'],[.71,'#76f1ff'],[.67,ink],[.63,'#166777']])
      circle(500,300,369*r,fill,null,0,198*r)
    for(let j=0;j<54;j++){
      const t=j*Math.PI/27
      for(const r of [.68,1,1.32])line(500+369*r*Math.cos(t),300+198*r*Math.sin(t),
        500+369*r*Math.cos(t+.055),300+198*r*Math.sin(t+.055),r===1?3:7,'#ffffffa8')
    }
    text('环 湾   »',500,291,44,aqua);text('顺时针 · 动作甩尾',500,338,21)
    for(let i=0;i<9;i++)for(let j=0;j<2;j++)box(500+j*12,49+i*12,12,12,0,(i+j)%2?'white':ink)
    for(const a of m.actors){
      const {x,y}=a,c=D.ctx
      c.save();c.translate(x,y);c.rotate(a.angle)
      for(const d of [-1,1]){
        line(-12,d*11,-18-3*Math.hypot(a.vx,a.vy),d*11,6,'#0d0c265e')
        box(-19,d*11-4,38,8,3,ink)
      }
      box(-21,-12,45,24,9,tint(s,a),ink,3)
      line(15,-6,15,6,4,a.cooldown?'#ff7342':'white');c.restore()
      pilot(s,a,x,y-2,27)
    }
  }
  scenes.tow=(m,s)=>{
    field('#174069','#177985')
    for(let i=0;i<19;i++){
      const x=50+i*50,y=150+54*Math.sin(i+2*D.clock)
      line(x,y,x+23,y,3,'#a3f9ff4d')
      line(x,600-y,x+23,600-y,3,'#a3f9ff4d')
    }
    const docks=B.minis.tow.docks
    docks.forEach(([x,y],i)=>{
      const ids=m.boxes.map((b,j)=>b.dock===i?j:-1).filter(j=>j>=0)
      circle(x,y,58,'#0b2947a8',ids.length?aqua:'#21436e',5)
      circle(x,y,48,null,'#47ddeb7b',4)
      ids.forEach((j,k)=>{
        const a=m.actors.find(a=>a.box===j)
        text((s.rules.teams?'队':'P')+(j+1),x+((k%3)-Math.min(2,ids.length-1)/2)*34,y+Math.floor(k/3)*23,19,tint(s,a))
      })
    })
    for(const a of m.actors)if(a.hooked){
      const b=m.boxes[a.box]
      line(a.x,a.y,b.x,b.y,8,ink);line(a.x,a.y,b.x,b.y,4,yellow)
    }
    m.boxes.forEach(({x,y},i)=>{
      const col=tint(s,m.actors.find(a=>a.box===i))
      circle(x,y,84,null,col+'68',2)
      box(x-27,y-21,54,54,9,B.art.shade(col,-68),ink,4)
      box(x-27,y-28,54,48,9,col,ink,4)
      line(x-18,y-19,x+18,y+12,5,'#fff8')
      text((s.rules.teams?'队':'P')+(i+1),x,y-3,21,'white')
    })
    for(const a of m.actors)pilot(s,a,a.x,a.y,40)
  }
  for(const [id,scene] of Object.entries(scenes)){
    B.customScenes.add(id)
    B.scenes[id]=scene
  }
})()
