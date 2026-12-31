(() => {
  const B=globalThis.BB,D=B.paint
  const {circle,box,text,line,burst,ink,yellow,aqua}=D
  const live=[]
  let seen=0,lastTick=-1,roll=-1,contact=-1
  // Draw behind the islands. Keep high-contrast detail along the outside edge.
  const palettes={
    jet:['#191659','#4d359b','#1264a0','#78edff','#406bcb'],
    patrol:['#3452a1','#d995bd','#91679f','#fff6bc','#8667aa'],
    tide:['#592451','#fe805e','#6b2259','#ffddb1','#ae4971'],
    sonar:['#087997','#0a153c','#103069','#4de6e0','#106493']
  }
  function sky(type){
    const c=D.ctx,t=D.clock,[top,bottom]=palettes[type]
    c.save()
    c.beginPath();c.roundRect(1,1,1198,658,40);c.clip()
    box(0,0,1200,660,40,D.gradient(top,bottom,660))
    if(type==='jet'){
      for(let i=1;i<=56;i++){
        const x=i*317%1200,y=i*173%660
        circle(x,y,1+i%3,'#d0faff99')
        if(i%7===0){
          const r=7+2*Math.sin(t*2+i)
          line(x-r,y,x+r,y,2,aqua);line(x,y-r,x,y+r,2,'white')
        }
      }
      c.translate(106,83);c.rotate(-.38)
      circle(0,0,65,'#8d69f2','#ffd0f6',4)
      circle(-12,-9,52,'#f49fc3');circle(-27,-25,31,'#ffc28e')
      circle(0,1,110,null,'#fdd8a667',7,22)
      c.beginPath();c.ellipse(0,1,110,22,0,0,Math.PI)
      c.strokeStyle='#fff2a2';c.lineWidth=7;c.stroke()
    }else if(type==='patrol'){
      for(let i=0;i<20;i++){
        const x=i*67-26,y=620+18*Math.sin(i+t*.4)
        circle(x,y,89,'#ffdbc4')
        circle(x,y+24,86,'#fff6df')
      }
      for(const [x,y,r] of [[80,90,1],[1112,73,.76],[986,45,.43]]){
        c.save();c.translate(x,y+8*Math.sin(t+x));c.scale(r,r)
        for(const k of [-1,1])line(26*k,16,k*12,59,3,'#55345e')
        box(-15,54,30,19,6,'#f7975f','#573764')
        for(let j=0;j<3;j++)circle(0,-9,46-15*j,j%2?'#fff4cb':'#ff6a80',null,0,52)
        line(-10,42,10,42,6,'#ffbf54')
        c.restore()
      }
    }else if(type==='tide'){
      for(let i=0;i<26;i++){
        const x=i*49,y=18+(i*31)%34
        circle(x,y,36,'#ed896c',null,0,38)
        circle(x,y-9,36,'#ffdfad',null,0,36)
        line(x-9,y+3,x-3,y+10,5,i%2?'#ff6390':'#01aabe')
      }
      for(const x of [65,1132]){
        line(x,501,x,700,15,'#ffe7c1')
        circle(x,521,58,'#ff6f97','#ffe7c1',5)
        c.beginPath()
        for(let j=0;j<68;j++){
          const a=j*.22+t*.2
          c.lineTo(x+j*.74*Math.cos(a),521+j*.74*Math.sin(a))
        }
        c.lineWidth=10;c.strokeStyle='#fff4d6';c.stroke()
      }
    }else{
      for(let i=0;i<6;i++){
        const x=i*230+45+Math.sin(t*.51+i)*15
        line(x,-60,x-155,380,46,'#76ffeb17')
        line(x+48,-60,x-106,380,10,'#76ffeb21')
      }
      for(const [x,y] of [[95,89],[1114,534],[47,530],[1115,82]]){
        const h=y+9*Math.sin(t*1.5+x)
        for(let j=-2;j<=2;j++){
          c.beginPath();c.moveTo(x+j*11,h)
          const k=Math.sin(j+t*3)*13
          c.bezierCurveTo(x+j*10+k,h+21,x+j*10-k,h+33,x+j*11,h+55-j*j*6)
          c.lineWidth=4;c.strokeStyle='#70eaffac';c.stroke()
        }
        circle(x,h-7,34,'#9b88e9b5','#9deeff',3,23)
        circle(x-11,h-16,12,'#e5ffffa0',null,0,6)
        circle(x,h+6,28,'#79fff0ba',null,0,7)
      }
    }
    c.restore()
  }
  function islands(map){
    const {sky:light,base,rim,floor,islands}=map.art
    const type=map.event.type
    const [, ,wall,edge,road]=palettes[type]
    sky(type)
    for(const [x,y,w,h] of islands){
      circle(x,y+32,w,wall,ink,6,h)
      circle(x,y+19,w,base,edge+'90',4,h)
      const top=D.ctx.createLinearGradient(x-w*.3,y-h,x+w*.3,y+h)
      top.addColorStop(0,light);top.addColorStop(.61,floor);top.addColorStop(1,base)
      circle(x,y,w,top,rim,5,h)
      circle(x,y,w-9,null,'#ffffff38',4,h-9)
    }
    return [edge,road]
  }
  function prepare(s,reset){
    if(lastTick>s.tick||reset){seen=0;roll=contact=-1;live.length=0}
    lastTick=s.tick
    for(const e of s.cues||[]){
      if(e.n<=seen)continue
      seen=e.n
      if(s.tick-e.tick>21||e.kind==='step'||e.kind==='report')continue
      const colors={revive:'#7bfdb3',ko:'#ff6583',burst:'#f7b73c',explode:'#ff7b2e',nova:aqua,smash:'#ff719b'}
      const tint=colors[e.kind]||'#fc9994'
      if(!B.reduced)live.push({...e,tint,start:D.clock})
      burst(e.tx,e.ty-15,tint,e.kind==='hit'?7:15)
      if(e.kind==='ko'||e.kind==='hit')D.impact(e.id,e.kind==='ko'?.78:.39)
      if(!['hit','chest','sonar'].includes(e.kind))B.sound.play(e.kind)
    }
    // The entire circuit stays in frame, even while the actor is jumping.
    if(B.reduced)live.length=0
  }
  function props(s){
    const c=D.ctx,e=B.mapFor(s).event,t=D.clock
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
    const map=B.mapFor(s),t=D.clock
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
    }else if(['pull','swap','boost','wish','ink','cloud','beast','ward','heal','rover'].includes(e.kind)){
      const tint=['heal','ward','wish'].includes(e.kind)?'#59ffce':'#e6a5ff'
      const k=Math.min(1,t*2)
      const u=e.x+(x-e.x)*k,v=e.y-20+(y-e.y+20)*k-90*4*k*(1-k)
      line(e.x,e.y-16,u,v,10*(1-t)+1,tint)
      circle(u,v,22*(1-t)+5,'#fff',tint,6)
      for(let j=0;j<2;j++)circle(x,y-25*j*t,12+68*t,null,tint,6-4*t,8+38*t)
      if(e.kind==='heal')text('+',x,y-80*t,55,'#5eff9f')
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
  // Two short rebounds after the first ballistic arc. Freeze the face before walking.
  B.throwPose=(t,still=false)=>{
    const u=Math.min(1,t/.68),r=still?0:1-u
    const bounce=(a,b,h)=>t<a||t>b?0:h*4*(t-a)*(b-t)/(b-a)**2
    const lift=still?0:bounce(0,.42,172)+bounce(.42,.59,52)+bounce(.59,.68,15)
    return {x:600-212*r*r,y:344-lift+75*r*r,spin:r*(r+1)*Math.PI,settled:t>=.68}
  }
  // Reserve space for both cup markers, including the full arc and the result tag.
  B.throwCenter=(s,x)=>{
    const tiles=B.mapFor(s).tiles
    const safe=u=>Math.abs(tiles[s.chest].x-u)>=175&&
      (s.flash==null||Math.abs(tiles[s.flash].x-u)>=175)
    const center=safe(600)?600:safe(220)?220:980
    const distance=Math.min(center-132,600-x)
    const clearance=Math.min(Math.abs(tiles[s.chest].x-center),
      s.flash==null?Infinity:Math.abs(tiles[s.flash].x-center))
    return center-Math.min(distance,clearance-164)
  }
  function die(s){
    if(!B.rolling(s))return
    const c=D.ctx,t=B.throwProgress(s,D.fraction)
    const {x:trajectory,y,spin,settled}=B.throwPose(t,B.reduced)
    const x=B.throwCenter(s,trajectory)
    if(t>=.42&&contact!==s.since){
      contact=s.since;B.sound.play('bounce');burst(x,414,'#fff7be',10)
    }
    if(settled&&roll!==s.since){
      roll=s.since;burst(x,375,yellow,23);B.sound.play('land')
      if(D.focus.includes(B.active(s).id))D.shake(.31)
    }
    circle(x,422,94,'#070f3655',null,0,20)
    c.save();c.translate(x,y)
    c.rotate(spin*.4)
    // Project the three facing sides onto the canvas; the display cycles 1–8.
    const ax=spin*1.3-.16,ay=spin*1.76-.21
    const sx=Math.sin(ax),cx=Math.cos(ax),sy=Math.sin(ay),cy=Math.cos(ay)
    const axes=[[cy,sx*sy,-cx*sy],[0,cx,sx],[sy,-sx*cy,cx*cy]]
    const size=settled&&!B.reduced?1+.065*Math.sin(32*(t-.68))*Math.exp(-9*(t-.68)):1
    c.scale(size,size)
    for(let j=0;j<3;j++){
      const n=axes[j],u=axes[(j+1)%3],v=axes[(j+2)%3],d=Math.sign(n[2])
      if(Math.abs(n[2])<.005)continue
      c.save()
      c.transform(u[0]*d,u[1]*d,v[0],v[1],n[0]*d*67,n[1]*d*67)
      box(-69,-69,138,138,17,['#ffaa43','#ffdb70','#fff8e2'][j],ink,5)
      box(-59,-59,118,118,12,null,'#ffffffbf',4)
      const face=settled?s.die:B.reduced?'?':1+((Math.floor(t*22)+3*j)%8)
      text(face,0,2,87,ink,null)
      c.restore()
    }
    c.restore()
    if(settled){
      box(x-70,442,140,48,20,'#0b1737',yellow,3)
      text(s.die+' 步',x,466,31,yellow,null)
    }
  }
  function finish(s){
    for(let i=live.length-1;i>=0;i--){
      const e=live[i],t=(D.clock-e.start)/(e.kind==='ko'||e.kind==='revive'?1:.62)
      if(t>=1)live.splice(i,1)
      else effect(e,t)
    }
    die(s)
  }
  B.boardFX={prepare,islands,props,environment,finish}
})()
