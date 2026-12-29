(() => {
  const B=globalThis.BB
  B.wire={
    code:/^[A-HJ-NP-Z2-9]{6}$/,
    emotes:['👏','🚀','😜','🔥','💫','😱'],
    encode(packet){return JSON.stringify({...packet,v:1})},
    decode(data,fromServer=false){
      if(typeof data!=='string'||data.length>(fromServer?65536:2048)) return null
      let p
      try {p=JSON.parse(data)} catch {return null}
      if(p?.v!==1 || !Number.isSafeInteger(p.seq)||p.seq<0) return null
      if(fromServer) return ['welcome','state','error'].includes(p.type)?p:null
      switch(p.type){
        case 'hello': return typeof p.code==='string' && this.code.test(p.code) &&
          ['create','join','watch','resume'].includes(p.kind) ? p:null
        case 'config':return p.rules && typeof p.rules==='object' && !Array.isArray(p.rules)?p:null
        case 'look':return p.profile && typeof p.profile==='object'?p:null
        case 'act':return ['use','roll','claim','route','key','signal','discuss','vote'].includes(p.action?.type)?p:null
        case 'chat':return typeof p.text==='string'&&p.text.trim()&&[...p.text].length<=80?p:null
        case 'emote':return this.emotes.includes(p.text)?p:null
        case 'start':case 'again':return p
        default:return null
      }
    }
  }
})()
