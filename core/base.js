(() => {
  'use strict'
  const B = globalThis.BB = { minis: Object.create(null), maps: Object.create(null), stepMs: 50 }
  B.rand = s => {
    let x = s.seed | 0
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    s.seed = x >>> 0
    return s.seed / 4294967296
  }
  B.pick = (s, list) => list[Math.floor(B.rand(s) * list.length)]
  B.clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  B.num = (n, min, max, fallback = min) => Number.isInteger(n) ? B.clamp(n, min, max) : fallback
  B.distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y)
  B.steer = (p,x,y,tolerance=8) => (x < p.x-tolerance ? 1 : x > p.x+tolerance ? 2 : 0) |
    (y < p.y-tolerance ? 4 : y > p.y+tolerance ? 8 : 0)
  B.move = (p, speed, bounds=true) => {
    const dx = !!(p.k&2) - !!(p.k&1), dy = !!(p.k&8) - !!(p.k&4)
    const stride = dx && dy ? speed * Math.SQRT1_2 : speed
    p.x += dx*stride
    p.y += dy*stride
    if (bounds) {
      p.x = B.clamp(p.x,35,965)
      p.y = B.clamp(p.y,45,555)
    }
  }
  B.level=(s,easy,normal,hard)=>s.rules.difficulty===0?easy:s.rules.difficulty===2?hard:normal
  B.pulse=(m,a,type)=>{a.cue={t:m.t,type}}
  B.register = plugin => { B.minis[plugin.id] = plugin }
  B.names = ['橘力','薄荷','桃桃','伏特','阿莓','墨团','啵比','栗宝']
  B.colors = ['#ff913a','#35e2bf','#ff79ab','#ffdc43','#b494ff','#6f9bff','#ff5b5d','#beed52']
  B.profile = (raw, i=0) => {
    const p = raw || {}
    const hero = B.num(p.hero,0,7,i)
    return {hero, color:B.num(p.color,0,7,hero), hat:B.num(p.hat,0,3),
      name:typeof p.name === 'string' && p.name.trim() ? [...p.name.trim()].slice(0,10).join('') : B.names[hero]}
  }
  B.classic=['push','pass','traffic','storm','race','dig','math','beat']
  B.second=[...B.classic,'cloud','tank','maze','crown','laser','ski','echo','gallery']
  B.rules = (raw={}) => {
    const available = Object.keys(B.minis)
    const enabled = available.filter(id=>Array.isArray(raw.enabled) && raw.enabled.includes(id))
    return {size:B.num(raw.size,4,8), rounds:B.num(raw.rounds,1,30,5), target:B.num(raw.target,1,10,3),
      flash:raw.flash!==false,fair:raw.fair!==false,spy:raw.spy===true,teams:!raw.spy&&[2,4].includes(raw.teams)?raw.teams:0,friendly:!raw.spy&&raw.friendly===true,
      difficulty:B.num(raw.difficulty,0,2,1),mode:raw.mode==='mini'?'mini':'board', map:typeof raw.map==='string'&&Object.hasOwn(B.maps,raw.map)?raw.map:'port',
      enabled:enabled.length ? enabled : available}
  }
  B.note = (s, msg, sound='ding', id=-1) => {
    s.log.push({n:++s.serial,msg,sound,id})
    if (s.log.length>5) s.log.shift()
  }
  B.phase = (s, phase, time) => {
    s.phase=phase
    s.left=time
    s.since=s.tick
  }
})()
