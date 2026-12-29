(() => {
  const B=globalThis.BB
  B.storage={
    get(key,fallback){try{return JSON.parse(localStorage.getItem('bb.'+key))??fallback}catch{return fallback}},
    set(key,value){try{localStorage.setItem('bb.'+key,JSON.stringify(value))}catch{}}
  }
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  B.newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>alphabet[v%alphabet.length]).join('')
  B.connect=({url,kind,code,profile,rules,token},onState,onStatus,onFail)=>{
    let ws,seq=0,stopped=false,retry=0,timeout,attempt,seat=null
    const send=p=>{
      if(ws?.readyState===1) ws.send(B.wire.encode({...p,seq:++seq}))
    }
    function close(){
      stopped=true;clearTimeout(attempt);clearTimeout(timeout)
      ws?.close()
    }
    function fail(reason){close();onFail(reason)}
    function open(){
      if(stopped) return
      try{ws=new WebSocket(url.replace(/\/+$/,'')+'/'+code)}
      catch{return fail('中继地址无效')}
      timeout=setTimeout(()=>ws.close(),8500)
      ws.onopen=()=>send({type:'hello',edition:2,kind,code,profile,rules,token})
      ws.onmessage=e=>{
        if(stopped) return
        const p=B.wire.decode(e.data,true)
        if(!p) return
        if(p.type==='error') return seat===null?fail(p.message):onStatus(p.message)
        if(p.type==='welcome'){
          clearTimeout(timeout)
          retry=0;seat=p.id
          if(p.token){
            token=p.token;kind='resume'
            B.storage.set('resume',{url,code,token})
          }
        }
        if(p.type==='state') onState(p,seat)
      }
      ws.onclose=e=>{
        if(stopped)return
        clearTimeout(timeout)
        if(e.code===1000 || e.code===1008 || seat===null || ++retry>7) return fail('连接已关闭，请检查中继地址或重新加入')
        onStatus('连接中断，正在重连 · '+retry)
        attempt=setTimeout(open,Math.min(5000,500*2**retry))
      }
    }
    attempt=setTimeout(open,0)
    return {send,close}
  }
})()
