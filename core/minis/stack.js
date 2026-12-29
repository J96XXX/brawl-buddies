(() => {
  const B=globalThis.BB
  B.register({
    id:'stack',name:'布丁天梯',rule:'点动作键落下布丁，悬空的边会被切掉。对齐可拓宽并加分，落空则从宽底重建。',time:380,
    init(m,s){
      for(const a of m.actors)Object.assign(a,{slabs:[[0,84]],slide:B.pick(s,[1,-1]),offset:0,height:0})
    },
    ai(m,a,s){
      const error=a.offset-a.slabs.at(-1)[0]
      if(a.cooldown||Math.abs(error)>B.level(s,38,24,12))return 0
      return B.rand(s)<B.level(s,.12,.27,.58)?16:0
    },
    step(m){
      for(const a of m.actors){
        const [x,w]=a.slabs.at(-1)
        if(a.cooldown)continue
        if(a.down&16){
          const d=Math.abs(a.offset-x),perfect=d<=6
          if(d>=w-3){
            a.slabs=[[0,84]];a.height=0
            B.pulse(m,a,'miss')
          }else{
            const width=perfect?Math.min(96,w+10):w-d
            const center=perfect?B.clamp(x,-110+width/2,110-width/2):(a.offset+x)/2
            a.slabs.push([center,width])
            if(a.slabs.length>8)a.slabs.shift()
            a.score+=perfect?6:2;a.height++
            B.pulse(m,a,perfect?'score':'land')
          }
          a.offset=-a.slide*(110-a.slabs.at(-1)[1]/2)
          a.cooldown=4
        }else{
          const limit=110-w/2
          a.offset+=a.slide*Math.min(11,5+a.height*.45)
          if(Math.abs(a.offset)>=limit){a.offset=limit*Math.sign(a.offset);a.slide*=-1}
        }
      }
    }
  })
})()
