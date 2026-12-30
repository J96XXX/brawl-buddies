(() => {
  const B=globalThis.BB
  B.storage={
    get(key,fallback){try{return JSON.parse(localStorage.getItem('bb.'+key))??fallback}catch{return fallback}},
    set(key,value){try{localStorage.setItem('bb.'+key,JSON.stringify(value))}catch{}}
  }
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  B.relayBase=value=>{
    if(typeof value!=='string'||!/^wss?:\/\/[^/]/i.test(value)||/[\s\\?#\x00-\x1f\x7f]/.test(value))return ''
    try{
      const u=new URL(value)
      if(!u.hostname||u.username||u.password)return ''
      return u.href.replace(/\/+$/,'')
    }catch{return ''}
  }
  B.newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>alphabet[v%alphabet.length]).join('')
  B.connect=({url,kind,code,profile,rules,token},onState,onStatus,onFail)=>{
    url=B.relayBase(url)
    let ws,seq=0,stopped=false,retry=0,timeout,attempt,seat=null,ready=false
    const send=p=>{
      if(stopped||ws?.readyState!==1||(!ready&&p.type!=='hello'))return false
      try{ws.send(B.wire.encode({...p,seq:++seq}));return true}
      catch{ws.close();return false}
    }
    function close(){
      stopped=true;clearTimeout(attempt);clearTimeout(timeout)
      ws?.close()
    }
    function fail(reason){close();onFail(reason)}
    function open(){
      if(stopped) return
      if(!url)return fail('中继地址无效')
      try{ws=new WebSocket(url+'/'+code)}
      catch{return fail('中继地址无效')}
      const socket=ws
      let welcomed=false,last=-1,epoch
      const retired=new Set()
      // Some mobile stacks never deliver close after a broken link.
      function watch(ms){
        clearTimeout(timeout)
        timeout=setTimeout(()=>{
          if(stopped||socket!==ws)return
          lost({code:1006})
          try{socket.close()}catch{}
        },ms)
      }
      watch(8500)
      ws.onopen=()=>ws===socket&&send({type:'hello',edition:2,stage:3,kind,code,profile,rules,token})
      ws.onmessage=e=>{
        if(stopped||socket!==ws) return
        const p=B.wire.decode(e.data,true)
        if(!p) return
        if(p.type==='error') return welcomed?onStatus(p.message):fail(p.message)
        if(p.type==='welcome'){
          if(welcomed)return
          welcomed=true;seat=p.id
          if(p.token){
            token=p.token;kind='resume'
            B.storage.set('resume',{url,code,token})
          }
        }
        if(p.type==='state'&&((p.code!=null&&p.code!==code)||retired.has(p.epoch)||(epoch&&!p.epoch)))return
        if(p.type==='state'&&welcomed&&p.epoch&&p.epoch!==epoch){
          if(epoch)retired.add(epoch)
          if(epoch)onStatus('房间已从检查点恢复')
          epoch=p.epoch;last=-1;ready=false
        }
        if(p.type==='state'&&welcomed&&p.seq>last){
          clearTimeout(timeout)
          if(p.game&&p.game.phase!=='end'&&p.members?.some(m=>m.online))watch(8000)
          const first=!ready
          if(first&&retry)onStatus('已重连 · '+(seat<0?'观战中':'P'+(seat+1)+' 已接管'))
          retry=0;ready=true;last=p.seq
          onState(p,seat,first)
        }
      }
      ws.onclose=lost
      function lost(e){
        if(stopped||socket!==ws)return
        ws=null;ready=false
        clearTimeout(timeout)
        if(e.reason==='Resumed elsewhere')return fail('此席位已在其他设备接管')
        if(e.code===1000 || e.code===1008 || (seat===null&&kind!=='resume') || ++retry>7) return fail('连接已关闭，请检查中继地址或重新加入')
        onStatus('连接中断，正在重连 · '+retry)
        attempt=setTimeout(open,Math.min(5000,500*2**retry))
      }
    }
    attempt=setTimeout(open,0)
    return {send,close}
  }
})()
