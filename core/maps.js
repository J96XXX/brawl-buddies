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
})()
