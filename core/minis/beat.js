(() => {
  const B=globalThis.BB
  B.register({
    id:'beat',name:'霓虹节拍',rule:'音符到中央判定线时点按动作键。越准加分越多，空拍扣 1 分。',time:360,
    init(m){
      m.notes=[30,45,60,80,90,100,120,135,150,160,180,195,210,230,240,250,270,285,300,310,330,340]
      m.actors.forEach(p=>p.last=-1)
    },
    ai(m,p,s){
      if(m.t-p.last<=7)return 0
      const window=B.level(s,3,2,1)
      return m.notes.some(t=>Math.abs(t-m.t)<=window)&&B.rand(s)<B.level(s,.14,.31,.68)?16:0
    },
    step(m){
      for(const p of m.actors) if(p.down&16) {
        const note=m.notes.find(t=>Math.abs(t-m.t)<=3 && t!==p.note)
        const gain=note ? 10-2*Math.abs(note-m.t):-1
        if(note) p.note=note
        p.score+=gain;p.last=m.t;p.gain=gain;p.cooldown=6
      }
    }
  })
})()
