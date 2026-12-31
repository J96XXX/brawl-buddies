(() => {
  const {maps} = globalThis.BB
  // Coordinates use a 1200 × 660 board. Edges default to the next port.
  const docks = [
    [160,489,'start'], [98,394,'keys'], [135,290,'item'], [98,187,'valve'],
    [188,101,'land','a'], [310,113,'land','a'], [431,74,'hurt'], [550,113,'jet'],
    [663,83,'item'], [785,125,'keys'], [913,79,'heal'], [1021,128,'land','b'],
    [1101,213,'land','b'], [1058,311,'valve'], [1110,415,'keys'], [1041,514,'hurt'],
    [930,567,'item'], [809,535,'jet'], [694,584,'heal'], [574,542,'land','c'],
    [459,582,'land','c'], [354,511,'keys'], [263,585,'empty'],
    [249,246,'hurt'], [363,221,'jet'], [482,268,'keys'], [590,222,'empty'],
    [706,278,'valve'], [838,229,'item'], [957,260,'hurt'],
    [935,385,'keys'], [817,414,'heal'], [695,383,'hurt'], [567,411,'item'], [441,369,'jet'], [320,400,'valve']
  ]
  const extra = {2:[23],13:[30],27:[32],34:[25]}
  maps.port = {
    name:'汽泡星港', start:0, outer:23,
    chest:[5,8,11,15,18,20,24,26,29,31,35], supply:[2,7,10,14,17,21,25,28,33],
    event:{name:'汽阀换挡',advance:2,bonus:3},
    tiles:docks.map(([x,y,type,group],i)=>({
      x,y,type,group:group||'', next:[({22:0,29:13,35:21})[i] ?? i+1,...(extra[i]||[])]
    }))
  }
})();

(() => {
  const B=globalThis.BB
  Object.assign(B.maps.port,{
    event:{...B.maps.port.event,type:'jet',hint:'停在粉色汽阀切换全场涡轮，经过蓝箭头加速或得钥匙。'},
    art:{sky:'#4942b7',base:'#2379b5',rim:'#51ffff',floor:'#3e53a8',
      islands:[[280,341,265,230],[897,344,272,228],[588,349,212,163]]}
  })
  function map(data,points,links){
    data.tiles=points.map(([x,y,type,group=''],i)=>({
      x,y,type,group,next:links[i]||[(i+1)%points.length]
    }))
    return data
  }
  B.maps.post=map({
    name:'云海邮局',start:0,outer:23,
    chest:[4,7,11,15,20,25,29],supply:[2,5,10,13,18,24,31],
    event:{type:'patrol',name:'巡航邮鸮',origin:6,steps:4,hint:'邮鸮每轮沿外环巡航四格，撞上击倒。停在信封格可令它掉头。'},
    art:{sky:'#6693ef',base:'#534cbc',rim:'#ffeeb5',floor:'#6c83cf',
      islands:[[256,318,207,213],[579,215,223,170],[943,315,198,217],[621,476,292,126]]}
  },[
    [113,421,'start'],[95,314,'item'],[155,216,'keys'],[250,139,'land','a'],
    [355,178,'land','a'],[455,110,'heal'],[570,74,'mail'],[689,105,'keys'],
    [792,176,'item'],[906,122,'hurt'],[1017,178,'keys'],[1102,277,'land','b'],
    [1087,389,'land','b'],[1015,485,'mail'],[916,557,'heal'],[806,509,'item'],
    [711,574,'hurt'],[592,545,'keys'],[481,583,'mail'],[380,524,'land','c'],
    [270,563,'land','c'],[194,487,'keys'],[231,391,'item'],
    [280,282,'hurt'],[401,283,'item'],[500,222,'keys'],[614,242,'heal'],
    [722,305,'hurt'],[848,260,'mail'],[956,320,'keys'],[849,399,'item'],
    [616,414,'keys'],[480,430,'hurt'],[364,373,'heal']
  ],{2:[3,23],12:[13,29],22:[0],25:[26,5],28:[9],29:[30],30:[15,27],17:[18,31],31:[32,27],33:[22,24]})
  B.maps.candy=map({
    name:'晶糖工厂',start:0,outer:24,
    chest:[3,8,12,16,20,25,28,31],supply:[2,7,10,14,19,23,27,33],
    event:{type:'tide',name:'沸糖浪潮',low:[1,4,7,10,13,16,19,22,24,27,30,33],damage:7,
      hint:'偶数轮糖浆淹没波纹格，涨潮和经过各扣 7 体力。停在雪花格可提前冷却。'},
    art:{sky:'#bd4889',base:'#823773',rim:'#ffd0af',floor:'#9c478a',
      islands:[[240,325,181,245],[600,161,253,107],[600,495,253,109],[960,325,181,245]]}
  },[
    [121,504,'start'],[117,384,'keys'],[110,261,'item'],[121,145,'heal'],
    [234,91,'hurt'],[349,103,'land','a'],[469,106,'land','a'],[589,111,'keys'],
    [710,103,'chill'],[832,98,'item'],[954,89,'keys'],[1077,145,'land','b'],
    [1085,264,'land','b'],[1082,383,'keys'],[1073,504,'item'],[962,566,'hurt'],
    [837,557,'keys'],[719,551,'heal'],[597,554,'chill'],[477,559,'keys'],
    [365,558,'hurt'],[245,567,'land','c'],[260,454,'land','c'],[254,333,'item'],
    [260,217,'keys'],[398,224,'chill'],[530,224,'item'],[665,224,'keys'],
    [797,224,'heal'],[936,219,'item'],[930,337,'keys'],[935,453,'hurt'],
    [780,422,'item'],[610,420,'keys'],[451,428,'heal']
  ],{2:[3,24],7:[8,27],12:[13,29],17:[18,32],22:[23,0],23:[0,24],26:[27,6],29:[30,11],30:[31,13],31:[32,15],33:[34,18],34:[23,20]})
  B.maps.radio=map({
    name:'深海电台',start:0,outer:22,
    chest:[3,6,9,13,16,19,24,28,32,35],supply:[1,4,7,10,15,18,22,25,29,33],
    event:{type:'sonar',name:'回音潮汐',hint:'换轮时金圈区受到声呐冲击，沿主路推两格，跳过沿途事件。停在 ◎ 格可把预警区切到另一环。'},
    art:{sky:'#095c92',base:'#122466',rim:'#3af5d4',floor:'#15507b',
      islands:[[600,330,571,302],[600,330,398,189],[600,330,203,111]]}
  },[
    [107,427,'start'],[83,323,'keys'],[113,221,'item'],[196,150,'land','a'],
    [306,108,'land','a'],[420,85,'tune'],[540,76,'heal'],[660,76,'item'],
    [781,85,'hurt'],[894,108,'keys'],[1004,150,'tune'],[1087,221,'item'],
    [1117,323,'keys'],[1093,427,'land','b'],[1009,505,'land','b'],[898,550,'heal'],
    [780,576,'hurt'],[660,584,'tune'],[540,584,'keys'],[420,574,'item'],
    [305,550,'hurt'],[191,505,'heal'],[232,416,'keys'],[208,320,'tune'],
    [280,248,'keys'],[405,212,'item'],[536,192,'land','c'],[666,192,'land','c'],
    [795,212,'heal'],[920,248,'item'],[980,334,'hurt'],[915,419,'keys'],
    [785,448,'tune'],[640,469,'keys'],[500,461,'heal'],[365,439,'hurt']
  ],{1:[2,23],7:[8,27],12:[13,30],18:[19,34],21:[0,22],25:[26,5],29:[30,10],32:[33,16],35:[22,20]})
  // Preserve legacy boards for old Workers, mixed rooms and saved matches.
  const classic={...B.maps}
  B.mapFor=s=>(s.rules.track===5?B.maps:classic)[s.rules.map]
  // One clockwise circuit and two express lanes. Their end points rejoin the
  // circuit before another choice. Tile IDs, hazards and paired plots survive.
  const plans={
    port: [13,30,21,  0,'跃迁桥','回港桥'],
    post: [13,29, 0,-26,'顺风线','返程线'],
    candy:[14,30, 0, 24,'冷凝带','装箱带'],
    radio:[12,29, 0,-36,'上行线','下行线']
  }
  for(const [key,[east,split,west,bend,upper,lower]] of Object.entries(plans)){
    const old=classic[key],{outer}=old
    const tiles=old.tiles.map((a,i)=>({...a,next:[(i+1)%outer]}))
    const set=(i,x,y)=>Object.assign(tiles[i],{x:Math.round(x),y:Math.round(y)})
    set(0,160,489);set(1,98,385);set(2,98,255);set(3,158,148)
    set(east-2,1042,148);set(east-1,1102,255);set(east,1102,395);set(east+1,1036,504)
    const span=(start,end,x1,x2,y,arc)=>{
      for(let i=start;i<=end;i++){
        const k=(i-start)/(end-start)
        set(i,x1+(x2-x1)*k,y+arc*Math.sin(Math.PI*k))
      }
    }
    span(4,east-3,266,934,106,bend*.46)
    span(east+2,outer-1,941,250,568,-bend*.46)
    const lanes=[]
    function lane(from,first,last,to,name,y,arc){
      const saved=(to-from+outer)%outer-(last-first+2)
      const lane={from,first,last,to,name,saved}
      lanes.push(lane)
      tiles[from].next.push(first)
      for(let i=first;i<=last;i++){
        tiles[i].next=[i===last?to:i+1]
        tiles[i].lane=lane
      }
      span(first,last,from===2?248:965,from===2?961:west?312:246,y,arc)
    }
    lane(2,outer,split-1,east,upper,250,bend*.6)
    lane(east,split,tiles.length-1,west,lower,405,-bend*.6)
    B.maps[key]={...old,tiles,lanes}
  }
  B.inPulse=(s,i)=>(i<B.maps.radio.outer)===s.sonar
  B.initEvent=s=>{
    if(s.rules.map==='radio')s.sonar=true
    const e=B.mapFor(s).event
    if(e.type==='patrol')s.patrol={pos:e.origin,dir:1}
    if(e.type==='tide')s.flood=false
  }
  B.roundEvent=s=>{
    const {event:e,outer}=B.mapFor(s)
    if(e.type==='sonar'){
      const tiles=B.mapFor(s).tiles
      let count=0
      for(const p of s.players){
        if(!p.hp||!B.inPulse(s,p.pos)||B.block(s,p))continue
        const from={pos:p.pos}
        p.pos=tiles[tiles[p.pos].next[0]].next[0]
        B.visual(s,'sonar',from,p)
        count++
      }
      s.sonar=!s.sonar
      B.note(s,'声呐推移 '+count+' 人 · 下次'+(s.sonar?'外':'内')+'环','sonar')
    }
    if(e.type==='patrol'){
      const patrol=s.patrol
      for(let i=0;i<e.steps;i++){
        patrol.pos=(patrol.pos+outer+patrol.dir)%outer
        for(const p of s.players)if(p.pos===patrol.pos)B.hit(s,p,30)
      }
      B.note(s,'邮鸮巡航至 #'+patrol.pos,'wing')
    }
    if(e.type==='tide'){
      s.flood=s.round%2===0
      if(s.flood)for(const p of s.players)if(e.low.includes(p.pos))B.hit(s,p,e.damage)
      B.note(s,s.flood?'糖浆涨潮 · 避开波纹格':'糖浆退去 · 全线畅行','wave')
    }
  }
  B.crossEvent=(s,p)=>{
    const e=B.mapFor(s).event
    if(s.patrol?.pos===p.pos)B.hit(s,p,30)
    if(s.flood&&e.low.includes(p.pos))B.hit(s,p,e.damage)
  }
  B.eventLabel=s=>s.rules.map==='radio'?'声呐预警 · '+(s.sonar?'外':'内')+'环下轮推两格':s.patrol?'邮鸮 #'+s.patrol.pos+(s.patrol.dir>0?' 顺行':' 逆行'):
    s.rules.map==='candy'?(s.flood?'沸糖 −7':'糖浆冷却'):'涡轮 '+(s.wind?'+2 步':'+3 钥匙')
})()
