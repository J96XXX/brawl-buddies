(() => {
  const B=globalThis.BB
  // A bounded event reel plus a short 10 Hz recording of a winning play.
  B.highlight=(s,kind,id,n=0,extra={})=>{
    const list=s.reel??=[]
    const e={kind,id,n,round:s.round,tick:s.tick,...extra}
    list.push(e)
    if(list.length>9){
      const dupe=list.findIndex((a,i)=>list.some((b,j)=>j>i&&a.kind===b.kind&&a.kind!=='reveal'))
      list.splice(Math.max(0,dupe),1)
    }
  }
  B.recordFrame=s=>{
    const m=s.mini
    if(m.t%2)return
    const frames=s.frames??=[]
    frames.push(m.actors.map(a=>{
      let x=a.x,y=a.y-(a.z||0)
      if(m.id==='ricochet'){x*=4.3;y*=2.5}
      if(m.id==='dig'){x=108+a.cell%8*112;y=96+(a.cell>>3)*104}
      if(m.id==='circuit'){x=180+a.cell%3*320;y=100+Math.floor(a.cell/3)*200}
      if(m.id==='stack'){x=500+a.offset*4;y=550-a.slabs.length*60}
      if(m.id==='reel'){x=a.load*10;y=550-5*a.line}
      return [Math.round(x),Math.round(y),Math.round(a.score)]
    }))
    if(frames.length>16)frames.shift()
  }
  B.recordFinish=(s,sorted)=>{
    const m=s.mini,w=sorted[0]
    const tie=m.duel&&w.score===sorted[1].score
    const kind=tie?'tie':m.duel?'duel':s.round>1&&s.order.at(-1)===w.id?'comeback':'race'
    B.highlight(s,kind,w.id,Math.round(w.score),{game:m.id})
    if(s.frames?.length){
      const i=m.actors.indexOf(w)
      s.clip={id:w.id,tick:s.tick,game:m.id,path:s.frames.map(f=>f[i])}
    }
    delete s.frames
  }
})()
