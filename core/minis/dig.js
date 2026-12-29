(() => {
  const B=globalThis.BB
  function fill(m,s) {
    m.cells=Array.from({length:40},()=>B.pick(s,[1,1,2,2,3,5,8]))
  }
  B.register({
    id:'dig',name:'星砂矿场',rule:'方向键选格，按动作键挖矿。亮点越多价值越高，抢在对手前开采！矿少时刷新。',time:320,
    init(m,s){fill(m,s);m.actors.forEach((p,i)=>{p.cell=(i*11)%40})},
    ai(m,p,s){
      if (B.rand(s)>B.level(s,.16,.24,.4) || p.cooldown||p.k) return 0
      if(m.cells[p.cell]) return 16
      const value=i=>m.cells[i]-Math.abs(i%8-p.cell%8)-Math.abs((i>>3)-(p.cell>>3))
      const dest=m.cells.reduce((a,v,i)=>v && (!m.cells[a]||value(i)>value(a))?i:a,0)
      return dest%8!==p.cell%8 ? dest%8<p.cell%8?1:2 : dest<p.cell?4:8
    },
    step(m,s){
      for(const p of m.actors){
        const k=p.down
        if(k&1 && p.cell%8) p.cell--
        if(k&2 && p.cell%8<7) p.cell++
        if(k&4 && p.cell>7) p.cell-=8
        if(k&8 && p.cell<32) p.cell+=8
        if(k&16 && !p.cooldown && m.cells[p.cell]){
          p.score+=m.cells[p.cell]; m.cells[p.cell]=0;p.cooldown=9
        }
      }
      if(m.cells.filter(Boolean).length<6) fill(m,s)
    }
  })
})()
