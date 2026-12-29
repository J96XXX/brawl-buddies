(() => {
  const B=globalThis.BB
  const keys=[1,4,8,2]
  function deal(m,s){
    m.length=3+m.stage
    s.pattern=Array.from({length:m.length},()=>B.pick(s,keys))
    m.show=s.pattern.slice()
    for(const a of m.actors){a.progress=0;a.failed=false}
  }
  B.register({
    id:'echo',name:'星纹回声',rule:'记住彩色符号的方向顺序。牌面翻转后按顺序点方向，逐个得分，全部答对再加 5 分。',time:440,
    init(m,s){m.stage=0;deal(m,s)},
    ai(m,a,s){
      if(m.show||a.failed||a.progress===m.length)return 0
      const gap=B.level(s,9,7,5)
      if((m.t+a.id)%gap)return 0
      return B.rand(s)<B.level(s,.56,.78,.94)?s.pattern[a.progress]:B.pick(s,keys)
    },
    step(m,s){
      const t=m.t%110
      if(!t){
        if(m.t<440){m.stage++;deal(m,s)}
        return
      }
      if(t===48)m.show=null
      if(m.show)return
      for(const a of m.actors)if(!a.failed&&a.progress<m.length&&(a.down&15)){
        const key=keys.find(k=>a.down&k)
        if(key===s.pattern[a.progress]){
          a.progress++;a.score+=2+(a.progress===m.length?5:0)
          B.pulse(m,a,'score')
        }else{a.failed=true;B.pulse(m,a,'miss')}
      }
    }
  })
})()
