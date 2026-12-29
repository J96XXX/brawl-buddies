(() => {
  const B=globalThis.BB,D=B.paint
  const {circle,box,text,line,burst,ink,yellow,aqua}=D
  const live=[]
  let seen=0,lastTick=-1,zoom=1,focusX=600,focusY=330,roll=-1
  function prepare(s,dt){
    const p=B.active(s),map=B.maps[s.rules.map]
    if(lastTick>s.tick){seen=0;roll=-1;live.length=0;zoom=1;focusX=600;focusY=330}
    lastTick=s.tick
    for(const e of s.cues||[]){
      if(e.n<=seen)continue
      seen=e.n
      if(s.tick-e.tick>21)continue
      const colors={revive:'#7bfdb3',ko:'#ff6583',burst:'#f7b73c',explode:'#ff7b2e',nova:aqua,smash:'#ff719b'}
      const tint=colors[e.kind]||'#fc9994'
      live.push({...e,tint,start:D.clock})
      burst(e.tx,e.ty-15,tint,e.kind==='hit'?8:21)
      if(!['revive','chest','sonar'].includes(e.kind))D.shake(['ko','explode','nova'].includes(e.kind)?1.24:.61)
      if(!['hit','chest','sonar'].includes(e.kind))B.sound.play(e.kind)
    }
    const walking=s.phase==='walk'&&s.left<=6
    const target=map.tiles[p.pos]
    const factor=1-Math.exp(-dt*7)
    focusX+=(target.x-focusX)*factor;focusY+=(target.y-focusY)*factor
    zoom+=((walking?1.13:s.phase==='route'?1.04:1)-zoom)*factor
    const c=D.ctx
    c.save()
    c.translate(-(zoom-1)*focusX,-(zoom-1)*focusY)
    c.scale(zoom,zoom)
  }
  function props(s){
    const c=D.ctx,e=B.maps[s.rules.map].event,t=D.clock
    if(e.type==='sonar'){
      c.save();c.translate(600,330)
      for(let i=0;i<5;i++){
        const k=(t*.25+i/5)%1
        c.globalAlpha=1-k
        circle(0,0,540*k,null,aqua,4,285*k)
      }
      c.globalAlpha=1
      for(let i=0;i<28;i++){
        const x=i*11-149,h=6+22*(1+Math.sin(i*.8+t*4))*.5
        line(x,-h,x,h,5,'#37f7cf90')
      }
      circle(0,0,64,'#082348',aqua,4)
      circle(0,0,49,null,'#24aeb7',2)
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6)
        line(0,-54,0,-60,3,'white')
      }
      c.rotate(t*1.75);line(0,0,0,-48,5,yellow);circle(0,0,9,'white')
      c.restore()
    }else if(e.type==='patrol'){
      for(let i=0;i<11;i++){
        const x=60+(i*263+t*13)%1060,y=83+(i*173)%475
        circle(x,y,64,'#d2eeff70',null,0,15)
        circle(x-14,y-11,29,'#f5fbff62',null,0,20)
        circle(x+27,y-4,21,'#fff7da73',null,0,19)
      }
      for(const [x,y] of [[161,91],[575,331],[1020,535]]){
        c.save();c.translate(x,y+Math.sin(t*3+x)*5);c.rotate(.18*Math.sin(t+x))
        box(-29,-19,58,39,7,'#f9f2dd','#3b3873',4)
        for(const k of [-1,1]){
          line(k*26,-14,0,4,3,'#905a6d')
          line(k*29,-3,k*43,-11,5,'#ffeeaa')
          line(k*28,7,k*38,3,4,'#ffeeaa')
        }
        circle(0,4,6,'#fe6589',ink,2);c.restore()
      }
    }else if(e.type==='tide'){
      for(const [x,y,r] of [[475,315,39],[555,315,28],[721,314,55],[877,157,31]]){
        c.save();c.translate(x,y);c.rotate((r%2?1:-1)*t*.53)
        for(let i=0;i<10;i++){
          c.rotate(Math.PI/5)
          box(-r*.16,-r*1.2,r*.32,r*.5,4,'#fc9288','#642551',4)
        }
        circle(0,0,r,'#e26080','#692758',5)
        circle(0,0,r*.67,s.flood?'#ff9b37':'#64d9ec','#742652',5)
        line(0,0,0,-r*.48,6,'#fff6d4')
        circle(0,0,7,'#ffe589',ink,2);c.restore()
      }
      if(s.flood)for(let i=0;i<18;i++){
        const u=(i*.83+t*.44)%1
        circle(90+i*60,442-215*u,4+6*u,'#ffa1415e','#ffda728a',2)
      }
    }else{
      for(let i=0;i<21;i++){
        const u=(i*.25+t*.32)%1
        circle(130+i*46,500-335*u,5+u*9,'#6ec8ff25','#83eeff59',2)
      }
    }
  }
  function environment(s){
    const map=B.maps[s.rules.map],t=D.clock
    if(s.patrol){
      const {x,y}=map.tiles[s.patrol.pos],c=D.ctx
      let pos=s.patrol.pos
      for(let i=0;i<map.event.steps;i++){
        pos=(pos+s.patrol.dir+map.outer)%map.outer
        const tile=map.tiles[pos]
        circle(tile.x,tile.y,44,null,'#ff914d',4,35)
      }
      c.save();c.translate(x,y-36+Math.sin(t*5)*6)
      for(const k of [-1,1]){
        line(k*21,9,k*55,Math.sin(t*10)*18,23,ink)
        line(k*21,9,k*55,Math.sin(t*10)*18,16,'#fff2ce')
      }
      circle(0,0,35,'#e88439',ink,5,32)
      for(const d of [-1,1]){
        circle(14*d,-6,15,'white',ink,4)
        circle(d*14+3*s.patrol.dir,-5,6,ink)
      }
      text('▼',0,9,16,yellow)
      box(-18,16,36,24,4,'#fffce4',ink,3)
      line(-15,20,0,30,3,'#dc6d4f');line(0,30,15,20,3,'#dc6d4f')
      c.restore()
    }
    if(map.event.type==='sonar')map.tiles.forEach(({x,y},i)=>{
      if(B.inPulse(s,i))circle(x,y,45+2*Math.sin(t*5),null,'#ffde62',4,36)
    })
    if(map.event.type==='tide'){
      for(const i of map.event.low){
        const {x,y}=map.tiles[i]
        if(s.flood)circle(x,y,45+3*Math.sin(t*5+i),'#ff6a242f','#ff863b',5,36)
        text('≈',x+26,y+18,26,s.flood?'#ff8745':aqua)
      }
    }
  }
  function effect(e,t){
    const c=D.ctx,x=e.tx,y=e.ty-21
    c.save()
    c.globalAlpha=Math.min(1,2*(1-t))
    if(e.kind==='chest'){
      const cy=Math.max(35,y-72*t)
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5,r=60*t+26
        line(x+Math.cos(a)*r,cy+Math.sin(a)*r,x+Math.cos(a)*(r+17),cy+Math.sin(a)*(r+17),5,yellow)
      }
      circle(x,cy,36,'#e17824',ink,5)
      circle(x,cy-4,32,yellow,'#fffb99',5)
      text('★',x,cy-3,36,ink,null)
      text('+1 杯',x,cy+49,25,yellow)
    }else if(e.kind==='sonar'){
      line(e.x,e.y,x,y,9*(1-t)+2,aqua)
      circle(x,y,26+t*75,null,aqua,6)
      text('» +2',x,y-48*t,27,yellow)
    }else if(e.kind==='nova'||e.kind==='comet'){
      const start=e.kind==='nova'?x:e.x
      line(start,0,x,y,53*(1-t)+3,'#65baff8a')
      line(start,0,x,y,24*(1-t)+3,e.tint)
      line(start,0,x,y,8,'white')
      circle(x,y,t*110,null,aqua,8,53*t)
    }else if(e.kind==='burst'){
      const theta=Math.atan2(y-e.y,x-e.x),r=Math.max(95,Math.hypot(x-e.x,y-e.y))
      for(let j=-3;j<=3;j++){
        const angle=theta+j*.092
        const u=Math.cos(angle)*r,v=Math.sin(angle)*r
        const z=Math.min(1,t*3)
        line(e.x+u*(z-.25),e.y+v*(z-.25),e.x+u*z,e.y+v*z,6,e.tint)
        circle(e.x+u*z,e.y+v*z,7,'#fffbea')
      }
    }else if(e.kind==='smash'){
      const f=Math.min(1,t*4)
      c.translate(e.x+(x-e.x)*f,e.y+(y-e.y)*f)
      c.rotate(-1.25+f*1.6+t*.23)
      box(-8,-8,20,91,7,'#c693ff',ink,6)
      box(-60,-48,121,58,14,'#ff5675',ink,7)
      box(-43,-39,87,19,9,'#ffb780')
      text('ϟ',0,-13,40,yellow)
    }else if(e.kind==='explode'){
      for(let i=0;i<9;i++){
        const a=i*2*Math.PI/9,r=t*140
        circle(x+Math.cos(a)*r,y+Math.sin(a)*r,54*(1-t)+3,i%2?'#ff5932':'#ffcc31')
      }
      circle(x,y,155*Math.min(1,t*2),null,'#fff7a2',12*(1-t)+1)
    }else if(e.kind==='ko'){
      c.translate(x,y-130*t)
      c.rotate(t*4)
      circle(0,0,37*(1-t)+7,'#fff9e7',ink,4)
      text('× ×',0,0,22,ink,null)
    }else if(e.kind==='revive'){
      for(let j=0;j<3;j++)circle(x,y+20-100*t-j*17,46+22*t,null,e.tint,6,17)
      text('满血返航',x,y-46-85*t,23,e.tint)
    }else{
      circle(x,y,15+52*t,null,e.tint,7*(1-t)+1)
    }
    c.restore()
  }
  function finish(s){
    for(let i=live.length-1;i>=0;i--){
      const e=live[i],t=(D.clock-e.start)/(e.kind==='ko'||e.kind==='revive'?1:.62)
      if(t>=1)live.splice(i,1)
      else effect(e,t)
    }
    const c=D.ctx
    c.restore()
    if(s.phase!=='walk'||s.left>15||s.steps!==s.die||s.left<=0||s.tick-s.since>14)return
    if(s.rolledAt!=null&&s.since!==s.rolledAt)return
    const t=B.clamp((s.tick-s.since+D.fraction)/14,0,1)
    const face=t<.6?1+(Math.floor(t*17)%8):s.die
    const y=320-Math.sin(Math.min(1,t*1.6)*Math.PI)*103
    if(t>=.6&&roll!==s.since){
      roll=s.since;burst(600,337,yellow,24);B.sound.play('land');D.shake(.54)
    }
    circle(600,397,76+16*t,'#1b0b4566',null,0,22)
    c.save();c.translate(600,y)
    c.rotate(Math.max(0,1-t/.6)*Math.PI*1.8)
    const scale=.75+Math.min(.32,t)+Math.sin(Math.max(0,t-.57)*16)*.1
    c.scale(scale,scale)
    box(-69,-49,138,133,26,'#fa942d',ink,8)
    box(-69,-67,138,135,26,'#fff8cf',ink,8)
    box(-57,-55,114,110,19,null,'#ffd75b',5)
    text(face,0,-6,79,ink,null)
    c.restore()
  }
  B.boardFX={prepare,props,environment,finish}
})()
