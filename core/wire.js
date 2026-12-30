(() => {
  const B=globalThis.BB
  function fits(raw,limit){
    if(raw.length>limit)return false
    // ASCII is one byte. Count longer code points only near the limit.
    if(raw.length*3<=limit)return true
    let bytes=0
    for(const ch of raw){
      const v=ch.codePointAt(0)
      bytes+=v<128?1:v<2048?2:v<65536?3:4
      if(bytes>limit)return false
    }
    return true
  }
  B.wire={
    code:/^[A-HJ-NP-Z2-9]{6}$/,
    emotes:['👏','🚀','😜','🔥','💫','😱'],
    message(type,value){
      if(type==='emote')return this.emotes.includes(value)?value:''
      if(type!=='chat'||typeof value!=='string'||value.length>160||[...value].length>80)return ''
      const text=B.cleanText(value)
      return [...text].length<=80&&/[\p{L}\p{N}\p{P}\p{S}]/u.test(text)?text:''
    },
    chatWindow(history,text,now){
      const recent=(history||[]).filter(m=>now-m.at<6000)
      const key=B.textKey(text)||text.normalize('NFKC')
      if(recent.length>=4||recent.some(m=>now-m.at<400||m.key===key))return null
      return [...recent,{at:now,key}]
    },
    encode(packet){return JSON.stringify({...packet,v:1})},
    decode(data,fromServer=false){
      if(typeof data!=='string'||!fits(data,fromServer?65536:2048)) return null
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
        case 'chat':case 'emote':
          p.text=this.message(p.type,p.text)
          return p.text?p:null
        case 'start':case 'again':return p
        default:return null
      }
    }
  }
})()
