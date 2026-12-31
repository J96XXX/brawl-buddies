(() => {
  const B=globalThis.BB
  let ctx, master, playing=0, music=0, last=0, beats=0
  let scene=''
  const recent=new Map()
  const tracks={
    home:[.205,220,[0,7,12,null,16,14,7,12,5,12,17,null,21,17,12,14,9,16,21,null,19,16,12,7,7,14,19,null,23,19,14,11]],
    port:[.186,196,[0,4,9,12,7,null,14,11,5,9,12,17,14,9,7,null]],
    post:[.23,247,[0,7,14,19,12,null,9,11,5,12,16,21,19,14,11,null]],
    candy:[.163,174,[0,12,7,15,12,19,15,12,5,null,17,12,8,15,12,7]],
    radio:[.226,147,[0,14,10,null,19,17,7,14,5,17,null,20,12,7,15,null]],
    council:[.181,165,[0,null,7,13,12,null,3,10,5,null,12,8,3,15,null,10]],
    arcade:[.136,196,[0,7,12,7,15,null,12,19,3,15,19,15,10,17,14,7]],
    medal:[.245,262,[0,4,7,12,16,19,24,null,5,9,12,17,19,null,12,null]]
  }
  const effects={bounce:[172,112],step:[262,389],click:[540,815],coin:[855,1180,1710],ding:[640,815],hit:[164,80,42],roll:[242,336,281,533],
    power:[292,440,660,880],win:[440,554,660,880,1108,1320],shield:[800,1000,770],heal:[330,440,494,660],
    jump:[383,529,738],sonar:[1117,558,279],land:[310,650],miss:[240,91],score:[670,925],fire:[285,98],dash:[494,756],
    ko:[367,245,123,62],revive:[392,494,587,784],explode:[149,85,55,44],nova:[1020,710,405,141],
    smash:[170,62,98],burst:[127,94,123,74],wing:[880,734,880],wave:[313,466,294,385],
    ready:[440,440,660],go:[880,1320],beat:[215,430],tap:[360]}
  function tone(freq,duration,delay=0,volume=.1,type='triangle'){
    if(!ctx||!B.sound.on||playing>=24) return
    const a=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+delay
    playing++
    a.type=type
    a.frequency.value=freq
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.exponentialRampToValueAtTime(volume,t+.009)
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
    a.connect(gain);gain.connect(master)
    a.start(t);a.stop(t+duration+.01)
    a.onended=()=>{playing--;a.disconnect(); gain.disconnect()}
  }
  B.sound={
    on:true,music:true,
    wake(){
      if(!window.AudioContext||!this.on)return
      if(!ctx){ctx=new AudioContext(); master=ctx.createGain();master.gain.value=.56;master.connect(ctx.destination)}
      if(ctx.state==='suspended') ctx.resume().catch(()=>{})
    },
    play(name){
      if(!ctx||!this.on)return
      const t=ctx.currentTime
      if(t-(recent.get(name)??-1)<.065)return
      recent.set(name,t)
      if(name==='step'){tone(184,.074,0,.086);tone(368,.06,.018,.046);return}
      if(name==='hit'||name==='ko'||name==='explode')tone(name==='hit'?86:58,.18,0,.24,'sine')
      const seq=effects[name]||effects.ding
      seq.forEach((f,i)=>tone(f,name==='win'?.34:name==='tap'?.055:.14,i*(name==='win'?.091:.044),name==='tap'?.075:.145,['hit','explode','smash','burst','fire'].includes(name)?'sawtooth':'triangle'))
    },
    update(s){
      if(!ctx || !this.on) return
      const t=ctx.currentTime
      if(s?.phase==='play' && s.mini.id==='beat'){
        // A network snapshot can cross a hit without landing on the exact tick.
        const now=s.mini.t
        if(now!==last){
          const from=Math.max(last>now?0:last,now-4)
          if(s.mini.notes.some(n=>n>from&&n<=now)){tone(140,.22,0,.36);tone(780,.09,0,.11)}
          if(Math.floor(now/5)>Math.floor(from/5))tone(224,.15,0,.12)
          last=now
        }
        return
      }
      last=0
      if(!this.music||t<music||document.hidden) return
      const next=!s?'home':['rank','end'].includes(s.phase)?'medal':
        ['intro','count','play'].includes(s.phase)?'arcade':['signal','discuss','vote','verdict'].includes(s.phase)?'council':s.rules.map
      if(next!==scene){scene=next;beats=0}
      const [speed,root,seq]=tracks[scene]||tracks.home
      music=t+speed
      const n=beats++%seq.length
      if(n%4===0)tone(root*.5*Math.pow(2,seq[n-n%8]/12),speed*2.4,0,.086,'sine')
      if(seq[n]!=null)tone(root*Math.pow(2,seq[n]/12),speed*1.52,0,.048,['post','radio','council'].includes(scene)?'sine':'triangle')
      if(scene==='arcade'&&n%4===2)tone(75,.12,0,.092)
    }
  }
})()
