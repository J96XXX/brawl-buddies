(() => {
  const B=globalThis.BB,D=B.paint
  const {box,circle,line,gradient,actor,point,text,ink,yellow,aqua}=D
  const color=(s,a)=>s.rules.teams?B.teamColors[s.players[a.id].team]:B.colors[s.players[a.id].color]
  function field(top,bottom){
    box(2,2,996,596,36,gradient(top,bottom),'#abccff',4)
  }
  function polygon(coords,fill,edge=ink,w=3){
    const c=D.ctx
    c.beginPath()
    coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
    c.closePath();c.fillStyle=fill;c.fill()
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  }
  function player(a,s,x,y,size=46,glow=false){
    const p=s.players[a.id]
    actor(p,x,y,size,glow||D.focus.includes(a.id),a.cue?.type==='miss'&&s.mini.t-a.cue.t<8)
    const pos=D.positions.get(a.id)
    text('P'+(a.id+1),pos.x,Math.max(16,pos.y-size*.92),17,color(s,a))
  }
  function jewels(x,y,c){
    polygon([[x,y-21],[x+19,y-5],[x+13,y+12],[x,y+20],[x-13,y+12],[x-19,y-5]],c)
    line(x-10,y-4,x,y-14,5,'#ffffffbc')
    line(x-10,y+1,x+10,y+1,3,'#ffffff85')
  }
  const scenes={
    cloud(m,s){
      field('#487bcc','#94e2ff')
      for(let i=0;i<12;i++){
        const x=(i*321-D.clock*12)%1180,y=60+i*43
        circle(x,y,92,'#ffffff45',null,0,22)
        circle(x-20,y-11,40,'#ffffff55',null,0,28)
      }
      m.ledges.forEach(([x,y,w],i)=>{
        box(x,y,w,32,15,'#6048ad',ink,4)
        box(x,y-2,w,20,12,'#fff8ec',ink,3)
        for(let j=23;j<w-12;j+=28)circle(x+j,y+9,5,i===7?yellow:'#87c7ff')
        if(i===4||i===0)text(i===4?'←':'→',x+w/2,y+57,36,yellow)
      })
      line(212,80,212,16,6,ink)
      polygon([[212,16],[266,32],[212,48]],'#ff4468')
      for(const a of m.actors){
        if(!a.on&&D.focus.includes(a.id)){
          const ledge=m.ledges.slice(a.base,a.base+2).find(([x,y,w])=>a.x>=x&&a.x<=x+w&&y>=a.y)
          if(ledge){
            circle(a.x,ledge[1],14,'#49216f88',yellow,2,4)
            if(a.buffer)text('↑',a.x,ledge[1]+17,20,yellow)
          }
        }
        player(a,s,a.x,a.y-13,40,a.done)
      }
    },
    tank(m,s){
      field('#484969','#282640')
      for(let i=0;i<9;i++){
        for(let j=0;j<5;j++){
          box(7+i*110,8+j*117,104,111,9,'#ffffff09','#1218386b',2)
          circle(18+i*110,17+j*117,3,'#8894bc')
        }
      }
      for(const [x,y] of m.blocks){
        box(x-51,y-35,102,76,12,'#965236',ink,5)
        box(x-51,y-35,102,61,12,'#f1a34e',ink,4)
        for(let i=-33;i<25;i+=23)line(x+i,y+10,x+i+19,y-19,10,'#543657')
      }
      for(const a of m.actors){
        const c=D.ctx,tint=color(s,a)
        c.save();c.translate(a.x,a.y);c.rotate(a.angle)
        for(const dy of [-24,9]){
          box(-29,dy,58,15,6,'#55568c',ink,4)
          for(let x=-20;x<=20;x+=13)line(x,dy+3,x,dy+11,3,'#a0b3dc')
        }
        box(-25,-15,49,30,8,tint,ink,4)
        const recoil=a.cooldown>11&&!B.reduced
        box(8,-8,recoil?29:42,16,4,tint,ink,4)
        if(recoil){
          polygon([[37,-5],[51,-13],[48,-4],[67,0],[48,4],[51,13],[37,5]],yellow,'#ff733b')
          line(39,0,51,0,5,'white')
        }
        if(D.focus.includes(a.id)&&!a.cooldown){
          line(53,0,60,0,4,aqua)
          line(68,0,73,0,3,'white')
        }
        c.restore()
        if(a.guard)circle(a.x,a.y,39,'#ffffff2b','#c4eeff',3)
        player(a,s,a.x,a.y-6,32)
      }
      for(const b of m.shells){
        const x=b.x+D.fraction*b.dx,y=b.y+D.fraction*b.dy
        line(x,y,x-1.8*b.dx,y-1.8*b.dy,9,'#ff6f4e94')
        circle(x,y,10,yellow,'#fc583e',4)
      }
    },
    maze(m,s){
      field('#112a56','#134549')
      B.minis.maze.walls.split('').forEach((v,i)=>{
        const x=82+i%12*76,y=58+Math.floor(i/12)*69
        if(v==='#'){
          box(x-36,y-30,72,67,9,'#23437d',ink,4)
          box(x-36,y-33,72,54,9,'#286c89','#53c6d2',3)
          line(x-25,y-20,x+5,y-20,5,'#bceeff88')
        }else circle(x,y,3,'#65f1ff82')
      })
      m.gems.forEach((i,n)=>{
        const x=82+i%12*76,y=58+(i/12|0)*69+4*Math.sin(D.clock*4+n)
        circle(x,y,26,n?'#44e6ff36':'#ffe04b55')
        jewels(x,y,n?aqua:yellow)
      })
      for(const a of m.actors)player(a,s,a.x+(a.id%3-1)*8,a.y+7,44)
    },
    crown(m,s){
      field('#562589','#321957')
      for(let r=390;r>20;r-=65)circle(500,300,r,null,'#f2adff32',5,r*.7)
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8+D.clock*.18
        line(500+Math.cos(angle)*67,300+Math.sin(angle)*67,500+Math.cos(angle)*580,300+Math.sin(angle)*580,16,'#d67fff1f')
      }
      const holder=m.actors.find(a=>a.id===m.holder)
      for(const a of m.actors){
        if(a.rush)circle(a.x,a.y,57,'#ffd95b54','#fff',5)
        if(holder===a&&m.lock)circle(a.x,a.y,44,null,'white',4)
        player(a,s,a.x,a.y,53,holder===a)
      }
      const pos=holder?D.positions.get(holder.id):{x:500,y:355}
      const x=pos.x,y=Math.max(35,pos.y-75)+4*Math.sin(D.clock*7)
      polygon([[x-26,y-20],[x-12,y-7],[x,y-27],[x+12,y-7],[x+26,y-20],[x+21,y+13],[x-21,y+13]],yellow)
      circle(x,y,5,'#fc4885',ink,2)
      if(!holder)text('抢！',500,367,30,yellow)
    },
    laser(m,s){
      field('#160e44','#4c2480')
      for(const a of m.actors){
        line(75,a.y+17,925,a.y+17,3,'#a964f467')
        circle(a.x,a.y+13,39,'#492d9a','#d691ff',3,12)
        player(a,s,a.x,a.y-a.z,42,a.combo>=3)
        text(a.combo+' 连',840,a.y,21,yellow)
      }
      for(const b of m.beams){
        const x=500+(m.t+D.fraction-b.t)*b.dir*27
        if(x<5||x>995)continue
        const c=b.high?'#52baff':'#ff485f'
        line(x,14,x,586,34,c+'4f');line(x,14,x,586,14,c);line(x,14,x,586,4,'white')
        box(x-43,266,86,62,14,c,ink,4);text(b.high?'停':'跳',x,296,34)
      }
    },
    ski(m,s){
      field('#6693dd','#a3dcff')
      box(95,0,810,600,22,gradient('#c5ecff','#f5fbff'))
      for(let i=0;i<19;i++){
        const x=130+(i*79%740),y=(i*379+(m.t+D.fraction)*13)%670
        line(x,y,x,y-55,6,'#84b8e84d')
      }
      for(let i=0;i<9;i++)for(const x of [46,954]){
        const y=(i*86+(m.t+D.fraction)*13)%774-85
        polygon([[x,y-42],[x+38,y+39],[x-38,y+39]],'#338297','#2b527b')
        polygon([[x,y-49],[x+28,y+6],[x-28,y+6]],'white','#426192')
      }
      m.gates.forEach((x,i)=>{
        const y=470+(m.t+D.fraction-34-i*28)*13
        if(y<0||y>685)return
        line(x-135,y,x+135,y,10,'#40c498')
        for(const dx of [-135,135]){
          line(x+dx,y,x+dx,y-75,6,ink)
          polygon([[x+dx,y-75],[x+dx+50*Math.sign(dx),y-59],[x+dx,y-41]],'#ff5481')
        }
        text('◆',x,y,24,yellow)
      })
      for(const a of m.actors){
        // Offset overlapping skiers vertically, keeping the real gate crossing marked.
        const y=a.y+((a.id%4)-1.5)*21
        line(a.x,y,a.x,470,3,color(s,a))
        circle(a.x,470,7,color(s,a),ink,2)
        for(const dx of [-12,12])line(a.x+dx,y-18,a.x+dx-a.v*.9,y+25,7,color(s,a))
        player(a,s,a.x,y-5,39)
      }
    },
    echo(m,s){
      field('#382763','#614093')
      const t=m.t%110
      text(m.show?'记住顺序':'轮到你了',500,76,36,m.show?yellow:aqua)
      const l=m.show?1-t/48:(110-t)/62
      line(145,127,145+710*l,127,8,m.show?yellow:aqua)
      for(let i=0;i<m.length;i++){
        const x=500+(i-(m.length-1)/2)*143
        const c=({1:'#5dceff',2:'#fd7599',4:'#ffcb51',8:'#59dfb5'})[m.show?.[i]]
        box(x-61,172,122,160,17,c||'#251857',ink,6)
        box(x-51,181,102,140,12,null,'#ffffff55',4)
        text(m.show?({1:'←',2:'→',4:'↑',8:'↓'})[m.show[i]]:'✦',x,250,63,m.show?'white':'#9a82db')
      }
      m.actors.forEach((a,i)=>{
        const x=54+892*(i+.5)/m.actors.length
        player(a,s,x,462,52)
        text(a.failed?'×':a.progress+' / '+m.length,x,535,25,a.failed?'#ff87ae':aqua)
      })
    },
    gallery(m,s){
      field('#661e5a','#be4e65')
      for(let i=0;i<16;i++)box(i*63,-8,63,69,19,i%2?'#f45370':'#fff1c6',ink,3)
      for(const y of [133,265,399]){
        box(0,y+33,1000,36,4,'#682e4f',ink,4)
        line(0,y+40,1000,y+40,9,'#fdc57b')
      }
      for(const t of m.targets){
        const x=t.x+D.fraction*t.v,y=t.y
        circle(x,y,42,t.type==='jam'?'#ff486d':t.type==='gold'?yellow:'#55e5b6',ink,5)
        circle(x,y,29,null,'white',5)
        text(t.type==='jam'?'×':t.type==='gold'?'5':'2',x,y,28)
      }
      for(const a of m.actors){
        const {x,y}=point(a.id,a.x,a.y,true),c=color(s,a),r=26+a.cooldown
        circle(x,y,r,null,ink,7);circle(x,y,r,null,c,4)
        for(const d of [-1,1]){
          line(x+d*14,y,x+d*34,y,4,c)
          line(x,y+d*14,x,y+d*34,4,c)
        }
        text('P'+(a.id+1),x,y-39,18,c)
      }
    }
  }
  B.customScenes=new Set(Object.keys(scenes))
  for(const [id,draw] of Object.entries(scenes)){
    B.scenes[id]=(m,s)=>{
      draw(m,s)
      if(['echo','laser','gallery'].includes(id))return
      for(const a of m.actors)if(D.focus.includes(a.id)){
        const {x,y}=D.positions.get(a.id)
        const top=Math.max(19,y-65)
        const w=22
        box(x-w,top-13,w*2,26,9,yellow,ink,3)
        text('P'+(a.id+1),x,top,16,ink,null)
        polygon([[x-7,top+12],[x,top+20],[x+7,top+12]],yellow,ink,2)
      }
    }
  }
})()
