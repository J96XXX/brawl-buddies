(() => {
  const B=globalThis.BB
  function question(m,s) {
    const a=3+Math.floor(B.rand(s)*14), b=1+Math.floor(B.rand(s)*9), op=B.pick(s,['+','−','×'])
    const n=op==='+'?a+b:op==='−'?a-b:a*b
    m.text=a+' '+op+' '+b+' = ?'
    m.correct=Math.floor(B.rand(s)*3)
    m.answers=[n-1,n+2,n+5];m.answers[m.correct]=n
    m.actors.forEach(p=>{p.answer=-1;p.right=false;p.think=B.level(s,25,17,10)+Math.floor(B.rand(s)*B.level(s,31,30,19))})
  }
  B.register({
    id:'math',name:'闪电口算',rule:'左、上、右分别对应三个答案。每题一次机会，越快答对分越高，答错扣 2 分。',time:420,
    init:question,
    ai(m,p,s){return m.t%60===p.think?[1,4,2][B.rand(s)<B.level(s,.53,.74,.93)?m.correct:(m.correct+1)%3]:0},
    step(m,s){
      const t=m.t%60
      for(const p of m.actors) if(p.answer<0 && (p.down&7)){
        p.answer=[1,4,2].findIndex(mask=>mask&p.down)
        p.right=p.answer===m.correct
        p.score+=p.right?12-Math.floor((t||60)/6):-2
      }
      if(!t && m.t<420) question(m,s)
    }
  })
})()
