(() => {
  const B=globalThis.BB
  const offsets=[[-1,1],[1,2],[-3,4],[3,8]]
  const neighbor=(i,j)=>j>=0&&j<9&&Math.abs(j%3-i%3)<=1
  const masks=Array.from({length:9},(_,i)=>offsets.reduce((n,[d])=>neighbor(i,i+d)?n|1<<(i+d):n,1<<i))
  // Build the solution table once by breadth-first search from a dark board.
  const paths=[[]],queue=[0]
  for(const n of queue)masks.forEach((mask,i)=>{
    if(!paths[n^mask]){paths[n^mask]=[i,...paths[n]];queue.push(n^mask)}
  })
  function deal(a,s){
    a.cell=4;a.lights=B.pick(s,queue.slice(10,130))
  }
  B.register({
    id:'circuit',name:'熄灯技师',rule:'方向点按选灯，动作键同时翻转该灯和上下左右邻灯。全部熄灭得 10 分，接着修下一块。',time:440,masks,
    init(m,s){
      m.puzzles=Array.from({length:16},()=>{const panel={};deal(panel,s);return panel.lights})
      for(const a of m.actors){a.cell=4;a.lights=m.puzzles[0]}
    },
    ai(m,a,s){
      if((m.t+a.id)%B.level(s,10,7,5)||a.cooldown)return 0
      if(B.rand(s)<B.level(s,.22,.1,.035))return B.pick(s,[1,2,4,8,16])
      const options=paths[a.lights],i=options.includes(a.cell)?a.cell:options[0]
      return i===a.cell?16:i%3!==a.cell%3?i%3<a.cell%3?1:2:i<a.cell?4:8
    },
    step(m){
      for(const a of m.actors)if(!a.cooldown){
        const move=offsets.find(([d,k])=>a.down&k&&neighbor(a.cell,a.cell+d))
        if(move)a.cell+=move[0]
        if(a.down&16){
          a.lights^=masks[a.cell];B.pulse(m,a,'tap')
          if(!a.lights){
            a.score+=10;a.cooldown=9;a.cell=4
            a.lights=m.puzzles[(a.score/10)%m.puzzles.length]
            B.pulse(m,a,'score')
          }
        }
      }
    }
  })
})()
