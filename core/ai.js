(() => {
  const B=globalThis.BB
  B.think=(s,p)=>{
    const send=c=>B.command(s,p.id,c)
    if(s.phase==='route') return send({type:'route',to:B.shortcut(s,p)})
    if(s.phase==='claim') return send({type:'claim',drain:p.hp<17?'hp':'keys'})
    if(p.bot && !p.used && !p.locked) {
      for(let i=p.bag.length-1;i>=0;i--){
        const key=p.bag[i]
        if(key==='heal'&&p.hp>21 || key==='swap'&&B.balance(s,p)>=40) continue
        const opts=B.options(s,p,key).filter(id=>id===p.id||typeof id!=='number'||!B.allies(s,p.id,id))
        if(!opts.length) continue
        const target=key==='wish'&&B.balance(s,p)>=40?'jump':B.pick(s,opts)
        if(send({type:'use',index:i,target})){
          if(s.phase==='turn') B.phase(s,'turn',200)
          return
        }
      }
    }
    send({type:'roll'})
  }
})()
