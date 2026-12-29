(() => {
  const B=globalThis.BB
  let ctx, master, playing=0, music=0, last=0, beats=0
  const effects={click:[540,815],coin:[855,1180,1710],ding:[640,815],hit:[164,80,42],roll:[242,336,281,533],
    power:[292,440,660,880],win:[440,554,660,880,1108,1320],shield:[800,1000,770],heal:[330,440,494,660],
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
      const seq=effects[name]||effects.ding
      seq.forEach((f,i)=>tone(f,name==='win'?.34:.16,i*(name==='win'?.091:.05),.18,name==='hit'?'sawtooth':'triangle'))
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
      music=t+.205
      const seq=[0,7,12,0,16,14,7,12,5,12,17,0,21,17,12,14,9,16,21,0,19,16,12,7,7,14,19,0,23,19,14,11]
      const n=beats++%seq.length
      if(n%4===0) tone(110*Math.pow(2,seq[n-n%8]/12),.49,0,.085,'sine')
      if(n%8!==3)tone(220*Math.pow(2,seq[n]/12),.29,0,.048)
    }
  }
})()
