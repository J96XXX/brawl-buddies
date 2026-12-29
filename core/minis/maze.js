(() => {
  const B=globalThis.BB
  const walls=['............','.##..##..##.','....#..#....','.#.##..##.#.','.#........#.','...#.##.#...','.##......##.','............'].join('')
  const exits=i=>[[1,i-1],[2,i+1],[4,i-12],[8,i+12]].filter(([,j])=>walls[j]==='.'&&Math.abs(i%12-j%12)<=1)
  function locate(a){a.x=82+a.cell%12*76;a.y=58+Math.floor(a.cell/12)*69}
  function scatter(m,s){
    const spots=Array.from(walls,(_,i)=>i).filter(i=>walls[i]==='.'&&!m.gems.includes(i)&&!m.actors.some(a=>a.cell===i))
    while(m.gems.length<6)m.gems.push(spots.splice(Math.floor(B.rand(s)*spots.length),1)[0])
  }
  B.register({
    id:'maze',name:'萤石回廊',rule:'按住方向穿越迷宫，碰到萤石自动拾取。金色值 5 分，蓝色值 2 分。',time:400,
    init(m,s){
      m.gems=[]
      m.actors.forEach((a,i)=>{a.cell=[0,95,84,11,5,90,36,59][i];locate(a)})
      scatter(m,s)
    },
    ai(m,a,s){
      if(a.cooldown>1)return 0
      const queue=exits(a.cell),visited=new Set([a.cell])
      if(B.rand(s)<B.level(s,.45,.20,.05))return B.pick(s,queue)[0]
      if(B.rand(s)<B.level(s,.56,.34,.09))return 0
      for(const [dir,i] of queue){
        if(visited.has(i))continue
        visited.add(i)
        if(m.gems.includes(i))return dir
        for(const [,j] of exits(i))queue.push([dir,j])
      }
      return 0
    },
    step(m,s){
      for(const a of m.actors)if(!a.cooldown){
        const step=exits(a.cell).find(([dir])=>dir&a.k)
        if(!step)continue
        a.cell=step[1];a.cooldown=4;locate(a)
        const i=m.gems.indexOf(a.cell)
        if(i!==-1){
          a.score+=i===0?5:2
          m.gems.splice(i,1);scatter(m,s);B.pulse(m,a,'score')
        }
      }
    },
    walls
  })
})()
