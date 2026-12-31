(() => {
  const B=globalThis.BB
  const ink='#151337', white='#fff9ec'
  const path=(d,f,w=0,s=ink)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
  const oval=(x,y,rx,ry,f,w=0,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
  const g=(transform,inside,cls='')=>`<g transform="${transform}" class="${cls}">${inside}</g>`
  const svg=(box,body,cls='')=>`<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="${box}" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
  const shade=(hex,n)=>'#'+hex.slice(1).match(/../g).map(v=>B.clamp(parseInt(v,16)+n,0,255).toString(16).padStart(2,'0')).join('')
  const star=(x,y,r,c='#fff',w=0)=>g(`translate(${x} ${y}) scale(${r/50})`,path('M0 -55 Q5 -7 42 0 Q6 5 0 55 Q-5 7 -42 0 Q-6 -5 0 -55',c,w))
  const bolt=(f='#ffdf43')=>path('M7 -32L-23 4H-3L-8 31L24 -8H3Z',f,5)
  const both=(f)=>f(1)+g('scale(-1 1)',f(-1))
  const lens=()=>oval(0,0,50,38,'#60418b',7)+oval(0,-3,46,34,'#ffd148',4)+oval(0,-4,37,26,'#2c2970',5)+
    path('M-34 -4Q-30 -31 7 -27L-21 15Q-32 10 -34 -4 M-13 17L13 -26L22 -22L-4 20','#42d9ff')+
    path('M-31 -9Q-17 -27 10 -25L2 -17Q-15 -17 -31 -9','#f6fdff')+oval(21,-11,6,5,'white')
  function hat(id) {
    switch(id) {
      case 1:return g('translate(0 -108)',path('M-145 36Q-125 -36 -15 -28L118 0L143 28L121 38L-108 57Z','#6d3450',8)+
        path('M-24 -11 Q0 -24 24 -11L24 12H-24Z','#ffe960',6)+both(()=>g('translate(66 4) rotate(9)',lens())))
      case 2:return g('translate(0 -114)',path('M-70 12L-93 -68L-40 -40L0 -94L38 -40L90 -70L69 11Q-4 -7 -70 12','#ffb329',8)+
        path('M-74 -44L-34 -23L0 -72L37 -23L73 -44L63 -7Q0 -21 -62 -6','#ffec58')+oval(0,-30,12,15,'#fa4571',5)+both(()=>oval(87,-71,11,11,'#ffe36c',5)))
      case 3:return path('M-130 9Q-175 -179 8 -168Q174 -160 128 17','none',21)+path('M-130 9Q-175 -179 8 -168Q174 -160 128 17','none',9,'#53d7ff')+
        both(()=>oval(135,19,30,51,'#6452d7',8)+oval(145,14,21,38,'#58e5ff',5)+oval(145,10,9,18,'#fff'))
      default:return ''
    }
  }
  function head(p) {
    const i=p.hero,c=B.colors[p.color],shadow=shade(c,-44),light=shade(c,51),cream='#fff6d9'
    let back='',detail='',front=''
    const ears=path('M44 -98Q125 -198 141 -147Q159 -93 141 -30Z',c,10)+path('M75 -94Q124 -155 126 -125L128 -49Z','#ff837e',5)
    if(i===0) {
      back=both(()=>ears)
      detail=both(()=>path('M140 -18L100 -9L142 4 M143 11L106 19L137 34',shadow,3,shadow))+
        path('M-40 -108L-28 -64Q-26 -55 -21 -62L-14 -110M-8 -108L4 -54Q10 -44 15 -55L22 -106M27 -111L36 -68Q40 -61 44 -69L54 -105',shadow)
    }else if(i===1){
      back=[-57,-20,20,58].map(a=>g('rotate('+a+')',path('M-27 -100L-21 -157Q-14 -174 3 -160L40 -103','#f8cf38',8))).join('')
      detail=both(()=>oval(110,0,14,10,shadow)+oval(120,-26,9,9,shadow)+oval(91,-29,6,6,shadow))
      front=both(()=>path('M63 62L57 79L45 66Z',white,4))
    } else if(i===2) {
      back=both(d=>g('translate(66 -70) rotate('+(d<0?6:24)+')',oval(0,-77,40,114,c,10)+oval(0,-85,21,82,'#ffb9c7')+oval(-13,-153,8,17,'white')))
      front=g('translate(92 -87) rotate(19)',bolt())
    } else if(i===3) {
      back=path('M0 -99V-161','none',12)+oval(0,-171,18,18,'#ff646f',8)+both(()=>oval(136,2,27,40,'#6556bb',8))
      detail=path('M-115 -16Q-108 -55 0 -51Q110 -54 116 -14L106 41L-106 39Z','#5854ad',5)
    }else if(i===4){
      back=both(()=>path('M70 -82Q139 -166 196 -103L148 -77L181 -55L121 -1Z',c,9))
      detail=both(()=>oval(91,-47,13,20,light))
    }else if(i===5){
      back=path('M-83 -84Q-67 -181 48 -166Q17 -123 87 -77Z',c,10)+both(()=>path('M109 11L187 -34Q203 24 140 60Z',c,8))
      front=path('M-22 -97L-3 -68L16 -98',cream,3,cream)
    }else if(i===6){
      back=both(()=>oval(91,-96,57,53,c,10)+oval(91,-96,35,33,'#ffaea4',5))
      detail=both(()=>oval(53,6,43,51,shadow))
    }else {
      back=path('M-8 -96Q-112 -110 -71 -186Q-7 -176 -8 -96M0 -106Q-7 -189 97 -173Q92 -91 0 -106','#64df78',9)
      detail=both(()=>oval(89,-45,13,14,light)+oval(113,-20,8,9,light))
    }
    const outline='M-145 4Q-146 -50 -113 -83Q-78 -123 0 -123Q85 -124 123 -76Q151 -43 147 19Q148 68 105 92Q56 121 -40 111Q-136 104 -145 41Z'
    const face=path(outline,c,11)+path('M-139 22Q-116 85 4 83Q127 88 141 -7Q150 79 75 99Q-1 119 -80 99Q-138 86 -139 22',shadow)+
      path('M-133 -21Q-110 -119 12 -117Q92 -114 119 -69Q-6 -136 -133 -21',light)+detail+
      path('M-103 69Q-90 38 -57 41Q-26 43 -6 27Q5 21 21 32Q38 42 62 39Q97 38 108 69Q94 105 14 107Q-76 111 -103 69',i===3?'#ccc6ef':cream)+
      both(d=>g('translate(59 3)',(
        p.mood==='hurt'?path('M18 -11L-14 1L17 14','none',10):
        p.mood==='joy'?path('M-19 4Q0 -29 19 4','none',11):
        oval(0,1,16,24,ink)+oval(-5,-8,6,7,'#fff')+oval(5,11,6,4,'#8798ff'))+
        path(p.mood==='focus'?'M-26 -21L20 -41':p.mood==='hurt'?'M-24 -42L15 -27':'M-15 -34Q4 -42 20 -35','none',8)))+
      (i===0||i===6?path('M-8 16Q0 10 9 16L1 24Z','#66304b',4):'')+
      (p.mood==='joy'?path('M-35 38Q0 47 35 38Q30 77 0 77Q-31 76 -35 38','#702045',7)+
        path('M-21 62Q0 52 20 62Q2 82 -21 62','#ff7893'):
        path(p.mood==='hurt'?'M-24 61Q0 40 24 61':p.mood==='focus'?'M-28 50L25 46':'M-30 42Q2 67 36 36','none',8))+front+
      g('translate(-110 -60) rotate(37)',oval(0,0,7,15,'#ffffffad'))+hat(p.hat)
    return back+face
  }
  function paw(c) {
    return path('M-61 24Q-94 7 -78 -17Q-74 -26 -59 -29Q-70 -58 -46 -70Q-29 -79 -14 -64Q-2 -90 20 -80Q34 -75 36 -57Q59 -67 70 -45Q79 -27 62 -10Q91 1 77 26Q67 39 52 40Q40 75 -5 70Q-47 72 -61 24',c,9)+
      path('M-56 18Q-3 67 70 4Q84 28 49 34Q32 75 -2 64Q-40 65 -56 18',shade(c,-40))+
      [[-54,-5,-22],[-35,-43,-13],[8,-52,8],[47,-32,30]].map(([x,y,a])=>g('translate('+x+' '+y+') rotate('+a+')',oval(0,0,11,14,'#fd8884',4))).join('')+
      path('M-28 23Q-30 2 -6 -11Q6 -17 23 -2Q42 15 25 32Q-15 51 -28 23','#ff9691',5)+oval(-8,6,7,4,'#ffc2b0')
  }
  function hero(p) {
    const c=B.colors[p.color],suit=['#243e70','#115067','#564987','#324488'][p.hero%4], trim=shade(c,25)
    const boot=g('rotate(-22)',path('M-42 -29L36 -44L53 24Q54 66 0 67Q-58 68 -60 32Q-62 6 -42 -29',suit,10)+
      path('M-54 32Q-26 64 49 20L50 37Q21 78 -42 58Z',trim,6)+path('M-57 22Q-56 -22 0 -5L4 22Q-45 40 -57 22',white,5))
    const scarf=path('M84 122Q164 79 235 95Q303 105 343 53L325 110L354 116Q306 179 200 148Q153 135 94 153Z','#fa3a5e',10)+
      path('M123 119Q169 90 238 102Q291 113 322 83Q295 122 235 117Q184 109 123 119','#ff9670')
    const tail=p.hero===0?path('M85 185Q201 266 223 168Q252 134 268 166Q284 261 186 275Q112 280 52 222',c,10)+path('M222 210Q231 144 257 163Q275 171 260 216Z',white,5)+path('M171 226L187 271L203 264L190 221',shade(c,-40)):''
    return tail+scarf+g('translate(104 212) rotate(65)',boot)+
      path('M-82 79Q-148 125 -105 211Q-81 254 34 238Q128 241 103 141L78 76Z',suit,10)+
      path('M-88 104Q-142 194 -29 212Q79 229 89 134L74 92Z',white,8)+
      path('M-95 164Q-6 229 89 144Q61 216 -4 206Q-73 203 -95 164','#a39be3')+
      g('translate(-5 161)',oval(0,0,36,36,'#544dc7',7)+oval(0,-1,29,28,trim,4)+g('scale(.76)',bolt()))+
      g('translate(-92 219) rotate(-17) scale(1.12)',boot)+
      path('M-105 60Q21 127 105 48Q143 114 59 132Q-75 150 -112 100Z','#fa3a62',9)+
      path('M-76 112Q-11 131 62 112','none',7,'#ffae65')+
      path('M94 97Q130 75 174 133L131 179Q82 156 94 97',white,9)+
      g('translate(165 147) rotate(110) scale(.64)',paw(c))+
      path('M-65 121L-106 161Q-171 152 -193 66L-127 24Z',white,9)+
      g('translate(-170 74) rotate(-32)',oval(0,0,65,41,suit,9)+oval(0,-13,67,42,trim,7))+
      path('M-80 207L-73 230L29 235L39 211Z',suit,6)+
      path('M-19 211H26V232H-19Z',trim,5)+path('M-4 216H16V224H-4Z',ink)+
      path('M-78 142L-49 185M67 142L46 176','none',9,suit)+
      path('M-117 115L-100 130L-115 142L-138 126Z',trim,4)+
      g('translate(0 11) scale(.82)',head(p))+g('translate(-178 28) rotate(-21) scale(.78)',paw(c))
  }
  B.art={ink,white,path,oval,g,svg,star,bolt,both,head,hero,shade}
  // Allow for tall ears, wide fins and the crown's stroke.
  B.avatar=(p,cls='avatar')=>svg(p.hero===2?'-210 -272 420 394':
    p.hero===4||p.hero===5?'-205 -224 410 367':'-182 -218 364 342',head(p),cls)
})()
