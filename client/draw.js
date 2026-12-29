(() => {
  const B=globalThis.BB, ink='#17133b', yellow='#ffdd48', aqua='#51ffff'
  const sprites=new Map(), positions=new Map(), particles=[], animations={}
  let ctx,clock,frame=0,shake=0,previousTick=-1,changedAt=0,fraction=0
  const previousActors=new Map()
  function sprite(p) {
    const key=[p.hero,p.color,p.hat].join()
    if(!sprites.has(key)){
      const image=new Image()
      const svg=B.art.svg('-180 -270 360 400',B.art.head(p)).replace('<svg ','<svg width="252" height="280" ')
      image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
      sprites.set(key,image)
    }
    return sprites.get(key)
  }
  function style(fill,stroke,w=3) {
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
  }
  function circle(x,y,r,fill,stroke,w,ry=r) {
    ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,Math.PI*2);style(fill,stroke,w)
  }
  function box(x,y,w,h,r,fill,stroke,lw=3) {
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);style(fill,stroke,lw)
  }
  function line(x,y,X,Y,w,color) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);style(null,color,w)
  }
  function text(label,x,y,size=20,color='white',stroke=ink,width) {
    ctx.font='1000 '+size+'px "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=size*.23;ctx.strokeText(label,x,y,width)}
    ctx.fillStyle=color;ctx.fillText(label,x,y,width)
  }
  function gradient(top,bottom,h=600) {
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,top);g.addColorStop(1,bottom)
    return g
  }
  function point(id,x,y,instant=false) {
    const last=positions.get(id)
    if(!last||instant||Math.hypot(x-last.x,y-last.y)>310) {
      const q={x,y,speed:0}
      positions.set(id,q)
      return q
    }
    const a=1-Math.exp(-frame*(mode==='board'?13:31))
    last.speed=Math.min(1,Math.hypot(x-last.x,y-last.y)/(mode==='board'?45:12))
    last.x+=(x-last.x)*a;last.y+=(y-last.y)*a
    return last
  }
  function actor(p,x,y,size,active=false,stun=false) {
    const a=point(p.id,x,y),im=sprite(p),c=B.colors[p.color]
    const bob=Math.sin(clock*5+p.id)*.05
    const bounce=animations[p.id]||0
    if(mode==='board'&&a.speed>.7&&Math.random()<.22)burst(a.x,a.y+10,'#f5ffe7ae',1)
    animations[p.id]=Math.max(0,bounce-frame*3)
    ctx.save();ctx.translate(a.x,a.y);ctx.scale(size/60,size/60)
    circle(0,17,27,'#1209428a',null,0,9)
    if(active)circle(0,15,32,'#fff34f61',yellow,3,11)
    ctx.translate(0,-Math.abs(Math.sin(clock*12))*7*a.speed)
    ctx.rotate(.05*Math.sin(clock*4+p.id)+Math.sin(clock*37)*.28*bounce)
    if(stun && Math.floor(clock*13)%2)ctx.globalAlpha=.46
    circle(-10,13+Math.sin(clock*21)*4*a.speed,8,c,ink,3,7)
    circle(10,13-Math.sin(clock*21)*4*a.speed,8,c,ink,3,7)
    circle(0,3,18,c,ink,3,12)
    circle(0,4,8,'#fff8ee')
    ctx.translate(0,bob*32)
    if(im.complete&&im.naturalWidth)ctx.drawImage(im,-36,-64,72,80)
    else circle(0,-14,22,c,ink)
    if(p.shield||p.sleep)circle(0,-9,44,'#adefff50',aqua,3)
    ctx.restore()
  }
  function burst(x,y,color,count=16) {
    for(let i=0;i<count && particles.length<130;i++){
      const a=Math.random()*Math.PI*2,v=80+Math.random()*235
      particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-75,t:.4+Math.random()*.36,color})
    }
  }
  function fx(){
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i]
      p.t-=frame
      if(p.t<0){particles.splice(i,1);continue}
      p.x+=p.vx*frame;p.y+=p.vy*frame;p.vy+=560*frame
      circle(p.x,p.y,p.t*9,p.color)
    }
  }
  const icons={tune:'◎',mail:'✉',chill:'❄',keys:'⚿',item:'?',land:'⚑',hurt:'ϟ',heal:'+',empty:'·',start:'★',valve:'⚙',jet:'»'}
  const fills={tune:'#4cfcdc',mail:'#ffad5c',chill:'#9affff',keys:'#ffd34c',item:'#ba87ff',land:'#4dd9ee',hurt:'#ff566d',heal:'#63efab',empty:'#8fa9e8',start:'#fff0b8',valve:'#ff98be',jet:'#5ca7ff'}
  function dock(s,a,i) {
    const {x,y,type,group}=a
    const owner=s.lands[group]?.owner
    const c=owner!=null?B.colors[s.players[owner].color]:fills[type]
    const near=s.phase==='route'&&B.maps[s.rules.map].tiles[B.active(s).pos].next.includes(i)
    const r=near?43+Math.sin(clock*8)*3:40
    circle(x,y+10,r,B.art.shade(c,-87),ink,5,r*.77)
    circle(x,y,r,c,near?'#fff':ink,near?7:4,r*.77)
    circle(x,y-2,r-6,null,'#ffffff90',3,r*.65)
    if(type==='keys'){
      circle(x-9,y-3,9,null,ink,6)
      line(x+1,y-1,x+19,y+5,6,ink);line(x+13,y+5,x+11,y+11,5,ink)
    }else text(owner!=null?'P'+(owner+1):icons[type],x,y-1,owner!=null?22:32,ink,null)
    if(s.drops[i]) text('+'+s.drops[i],x+22,y+31,17,yellow)
    if(s.clouds.some(a=>a.pos===i))circle(x,y,44,'#b5ec3688','#ceff3c',3,33)
    if(near)text('#'+i,x,y+38,20)
  }
  function prize(a,chest){
    const x=a.x,y=a.y-31+5*Math.sin(clock*4)
    circle(x,y,42,chest?'#ffbd3f55':'#f78dff55')
    if(chest){
      box(x-31,y-25,62,46,10,'#ee7429',ink,5)
      box(x-31,y-25,62,24,8,yellow,ink,4)
      box(x-24,y-21,48,7,3,'#fff399')
      box(x-8,y-7,16,16,4,'#fff8c9',ink,3)
      text('40',x,y+30,21,yellow)
    }else{
      box(x-22,y-23,44,43,9,'#fe61a5',ink,5)
      text('★',x,y-2,30,yellow)
    }
  }
  function board(s){
    const map=B.maps[s.rules.map],tiles=map.tiles
    // Floating island rims beneath the track.
    B.boardFX.prepare(s,frame)
    const {islands,sky,base,rim,floor}=map.art
    for(const [x,y,w,h] of islands) {
      circle(x,y+32,w,'#302375','#1b1451',7,h)
      circle(x,y+18,w,'#5141ae','#7e68db',4,h)
      circle(x,y,w,gradient(sky,base),rim,5,h)
    }
    for(const [x,y,w,h] of islands)circle(x,y,w-8,floor,null,0,h-8)
    B.boardFX.props(s)
    for(const [weight,color] of [[39,ink],[30,'#aaa4f0'],[19,'#665abe']]){
      for(const t of tiles)for(const id of t.next){
        const a=tiles[id]
        line(t.x,t.y,a.x,a.y,weight,color)
        if(weight===19){
          ctx.save();ctx.translate((t.x+a.x)/2,(t.y+a.y)/2);ctx.rotate(Math.atan2(a.y-t.y,a.x-t.x))
          line(-4,-5,2,0,3,'#e9fcff');line(2,0,-4,5,3,'#e9fcff')
          ctx.restore()
        }
      }
    }
    if(s.phase==='route'){
      const start=tiles[B.active(s).pos]
      for(const [i,id] of start.next.entries()){
        const dest=tiles[id],u=(clock*1.27)%1
        const c=i?'#66fcff':yellow
        line(start.x,start.y,dest.x,dest.y,11,c)
        circle(start.x+u*(dest.x-start.x),start.y+u*(dest.y-start.y),8,'white')
      }
    }
    tiles.forEach((t,i)=>dock(s,t,i))
    prize(tiles[s.chest],true);prize(tiles[s.supply],false)
    if(s.flash!=null){
      const t=tiles[s.flash]
      circle(t.x,t.y-23,53+Math.sin(clock*5)*3,null,aqua,4)
      prize(t,true)
      text('限时',t.x,Math.max(14,t.y-66),18,aqua)
    }
    B.boardFX.environment(s)
    if(s.beast){
      const t=tiles[s.beast.pos]
      circle(t.x,t.y,36,'#608dff',ink,4,23)
      circle(t.x+18,t.y-5,6,'#fff',ink,3)
      text('≈',t.x-31,t.y,31,aqua)
    }
    const list=s.players.filter(a=>a.hp).sort((a,b)=>(a.id===B.active(s).id)-(b.id===B.active(s).id))
    for(const p of list){
      const a=tiles[p.pos],others=list.filter(q=>q.pos===p.pos),n=others.length,index=others.indexOf(p)
      const x=a.x+(index%4-(Math.min(n,4)-1)/2)*(n>2?29:42)
      const y=a.y-18-37*Math.floor(index/4),current=p===B.active(s)
      actor(p,x,y,current?70:n>2?42:57,current)
      const pt=positions.get(p.id)
      if(current)text('▼ P'+(p.id+1),pt.x,Math.max(16,pt.y-72+4*Math.sin(clock*6)),20,yellow)
      else if(n<4)text('P'+(p.id+1),pt.x,pt.y+21,15)
    }
    if(s.rover){
      const {x,y}=s.rover
      circle(x,y,155,'#ff565b33','#fe536d',4);circle(x,y,22,'#413583',ink,4)
      text('!',x,y,27,yellow)
    }
    B.boardFX.finish(s)
  }
  function lane(y,c='#5546bd',h=56){
    box(12,y-h/2,976,h,12,c,'#16164b',3)
  }
  function ground() {
    box(0,0,1000,600,42,gradient('#413494','#233375'),'#8e80f8',6)
    ctx.save()
    for(let i=1;i<16;i++)line(i*62,15,i*62,585,1.6,'#a7deff29')
    for(let i=1;i<10;i++)line(15,i*60,985,i*60,1.6,'#a7deff29')
    ctx.restore()
  }
  const scenes=B.scenes={
    push(m) {
      const r=m.radius
      circle(500,310,r,'#692ca0',ink,7)
      circle(500,300,r,gradient('#21bce7','#5857c9'),aqua,7)
      circle(500,300,r-18,null,'#fbe2ff75',8)
      for(let i=0;i<12;i++){
        const a=clock*.6+i*Math.PI/6
        circle(500+Math.cos(a)*(r-19),300+Math.sin(a)*(r-19),7,'white')
      }
      text('★',500,300,106,'#9eeaff57',null)
      for(const a of m.actors) if(!a.out&&a.cooldown>12)circle(a.x,a.y,120-(a.cooldown-13)*14,'#ffffff25','#ffdc50',7)
    },
    pass(m) {
      ground()
      const h=m.actors.find(a=>a.id===m.holder)
      circle(h.x,h.y,153,'#ff39521f','#ff7899',3)
      circle(h.x,h.y,42+6*Math.sin(m.t*.9),'#fa3e5f',yellow,4)
      text('● '+(m.fuse/20).toFixed(1),h.x,Math.max(20,h.y-74),26,yellow)
    },
    traffic(m) {
      ground()
      lane(44,'#2abdac',70);lane(550,'#236ac0',76)
      text('▲     ▲     ▲      终 点      ▲     ▲     ▲',500,40,25)
      for(let i=0;i<5;i++){
        const y=132+84*i
        lane(y,'#31345b',82)
        for(let j=0;j<17;j++)line(j*60+20,y,j*60+45,y,4,'#aaa4d9')
      }
      for(const car of m.cars){
        const {x,y,v}=car
        ctx.save();ctx.translate(x+v*fraction,y);ctx.scale(Math.sign(v),1)
        box(-55,-26,110,52,13,v>0?yellow:'#ff6280',ink,5)
        box(-31,-22,56,44,9,'#363063',ink)
        box(6,-17,15,34,6,aqua);box(-25,-17,9,34,5,'#79afff')
        circle(46,13,5,'white');circle(46,-13,5,'white')
        ctx.restore()
      }
    },
    storm(m) {
      ground()
      for(const b of m.shots){
        ctx.save();ctx.translate(b.vx*fraction,b.vy*fraction)
        line(b.x,b.y,b.x-2*b.vx,b.y-2*b.vy,10,'#e14a9899')
        circle(b.x,b.y,12,'#ff578b',ink,3);circle(b.x,b.y,6,'#ffe9e9');ctx.restore()
      }
      for(const a of m.actors)if(a.life)text('♥'.repeat(a.life),a.x,a.y+37,18,'#ff739b')
    },
    race(m) {
      ground()
      for(const a of m.actors){
        lane(a.y,'#333378',500/m.actors.length-5)
        for(const x of [270,550,810]){
          box(x-43,a.y-25,86,50,8,'#ec972a')
          text('»',x,a.y-3,44,yellow)
        }
        if(a.cooldown)line(a.x-18,a.y,a.x-90,a.y,16,yellow)
        text(a.done?'✓':a.next===1?'←':'→',a.x+45,a.y,26)
      }
      line(936,42,936,560,6,'#fff')
    },
    dig(m,s){
      ground()
      m.cells.forEach((v,i)=>{
        const x=108+(i%8)*112,y=96+Math.floor(i/8)*104
        box(x-52,y-49,105,96,17,v?'#e2a26e':'#674269',ink,5)
        if(v){
          box(x-48,y-45,97,77,15,v>4?'#ffcf55':'#ffcb9a')
          for(let j=0;j<v;j++)circle(x-28+j%4*19,y-11+Math.floor(j/4)*19,6,'#fff5ce','#b27934',2)
        }
      })
      for(const a of m.actors){
        const x=108+a.cell%8*112,y=96+(a.cell>>3)*104
        box(x-47,y-44,95,85,15,null,B.colors[s.players[a.id].color],7)
        actor(s.players[a.id],x+(a.id%3-1)*13,y,53,a.cooldown>5)
        text('P'+(a.id+1),x,y+32,17)
      }
    },
    math(m,s){
      ground()
      text('第 '+(Math.floor(m.t/60)+1)+' 题',500,70,28,aqua)
      text(m.text,500,183,90)
      m.answers.forEach((v,i)=>{
        box(64+i*302,285,268,136,22,['#418ae7','#a457e1','#ec6293'][i],ink,7)
        text(['←','↑','→'][i]+'   '+v,198+i*302,349,46)
      })
      line(62,243,63+(60-m.t%60)*14.5,243,9,yellow)
      m.actors.forEach((a,i)=>{
        const x=60+(i+.5)*880/m.actors.length
        actor(s.players[a.id],x,506,66)
        text(a.answer<0?'…':a.right?'✓':'×',x,554,33,a.right?yellow:'#ff6884')
      })
    },
    beat(m,s){
      ground()
      lane(218,'#1b184a',116)
      for(let i=-4;i<=4;i++)line(500+i*100,182,500+i*100,255,2,'#484888')
      box(463,139,74,158,22,'#51ffff30',aqua,5)
      for(const t of m.notes){
        const x=500+(t-m.t-fraction)*12
        if(x>24&&x<976) {
          circle(x,218,26,t<m.t?'#8a66da':'#f75baf',ink,5)
          text('♪',x,216,30)
        }
      }
      text('▼   动作键   ▼',500,87,30,yellow)
      m.actors.forEach((a,i)=>{
        const x=60+(i+.5)*880/m.actors.length
        actor(s.players[a.id],x,461-a.cooldown*5,78)
        text(a.cooldown?(a.gain>0?'+':'')+a.gain:'P'+(a.id+1),x,525,27,a.cooldown?yellow:'white')
      })
    }
  }
  B.paint={get ctx(){return ctx},get clock(){return clock},get fraction(){return fraction},
    ink,yellow,aqua,circle,box,line,text,gradient,actor,point,burst,positions,ground,
    shake:power=>{shake=Math.max(shake,power)}}
  function mini(s) {
    const m=s.mini
    if(s.phase==='play'&&previousTick!==s.tick){
      let cue=''
      for(const a of m.actors){
        const old=previousActors.get(a.id),pt=positions.get(a.id)
        if(pt && a.cue && old?.cue!==a.cue.t && m.t-a.cue.t<=4){
          const damage=a.cue.type==='miss'
          burst(pt.x,pt.y,damage?'#ff424e':a.cue.type==='score'?yellow:aqua,damage?17:7)
          if(!s.players[a.id].bot){
            cue=damage?'hit':a.cue.type
            if(damage){shake=.43;animations[a.id]=1}
          }
        }
        if(!B.customScenes.has(m.id)&&old && pt && ((!old.out&&a.out)||a.cooldown>old.cooldown)){
          const damage=a.out||['storm','traffic'].includes(m.id)||a.score<old.score
          burst(pt.x,pt.y,damage?'#ff7494':yellow,damage?19:9)
          animations[a.id]=1
          if(!s.players[a.id].bot) {
            cue=damage?'hit':m.id==='dig'?'coin':'power'
            if(damage)shake=.44
          }
        }
        previousActors.set(a.id,{cue:a.cue?.t,cooldown:a.cooldown,score:a.score,out:a.out})
      }
      if(cue&&m.id!=='beat')B.sound.play(cue)
    }
    ctx.save();ctx.beginPath();ctx.roundRect(0,0,1000,600,36);ctx.clip()
    scenes[m.id](m,s)
    if(!B.customScenes.has(m.id)&&!['math','beat','dig'].includes(m.id)){
      for(const a of m.actors) if(!a.out) {
        const p=s.players[a.id]
        actor(p,a.x,a.y,55,a.id===m.holder,a.cooldown&&['traffic','storm'].includes(m.id))
        const pos=positions.get(a.id)
        text('P'+(p.id+1),pos.x,Math.max(13,pos.y-53),16,B.colors[p.color])
      }
    }
    ctx.restore()
    if(s.phase==='play'&&m.t<12){
      ctx.save();ctx.globalAlpha=1-m.t/12
      text('出 发 !',500,263-m.t*7,73+m.t*2,yellow);ctx.restore()
    }
    if(s.phase==='count'){
      circle(500,300,98+Math.sin(clock*6)*9,'#1b1353df',yellow,9)
      text(Math.ceil(s.left/20),500,293,117,yellow)
    }
  }
  let last=0,mode=''
  B.draw=(canvas,s,time,focus=[])=>{
    B.paint.focus=focus
    const isMini=['count','play','intro'].includes(s.phase)
    const w=isMini?1000:1200,h=isMini?600:660
    const tag=isMini?s.mini.id:'board'
    if(tag!==mode){positions.clear();previousActors.clear();particles.length=0;mode=tag}
    const ratio=Math.min(1.65,window.devicePixelRatio||1)
    const width=Math.round(canvas.clientWidth*ratio)
    if(!width)return
    if(canvas.width!==width){canvas.width=width;canvas.height=Math.round(width*h/w)}
    ctx=canvas.getContext('2d')
    clock=time*.001;frame=Math.min(.05,clock-last);last=clock
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.lineJoin=ctx.lineCap='round'
    if(shake>0){
      ctx.translate(Math.sin(clock*180)*shake*9,Math.cos(clock*124)*shake*7)
      shake-=frame*3
    }
    if(previousTick!==s.tick)changedAt=clock
    fraction=['walk','play'].includes(s.phase)?Math.min(1,(clock-changedAt)*20):0
    if(isMini)mini(s)
    else board(s)
    previousTick=s.tick
    fx()
  }
  B.effect=(id,sound)=>{
    const p=positions.get(id)
    if(p) {animations[id]=1;burst(p.x,p.y,sound==='hit'?'#ff735d':yellow)}
    if(sound==='hit')shake=1
    if(sound==='win')for(let i=0;i<7;i++)burst(130+i*120,180,B.colors[i],24)
  }
})()
