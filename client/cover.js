(() => {
  const B=globalThis.BB
  const {path,oval,star,bolt,g,svg,hero,ink,white}=B.art
  const icons={
    play:'M8 5L20 12L8 19Z', users:'M10 13C4 13 2 16 2 20H18C18 16 16 13 10 13 M14 8A4 4 0 1 1 6 8A4 4 0 1 1 14 8 M17 5Q22 8 17 11 M19 14Q22 15 22 19',
    join:'M13 4H21V20H13 M2 12H15 M9 6L15 12L9 18',
    pad:'M9 6H15Q20 4 21 10L22 16Q22 22 16 17L14 15H10L7 18Q1 21 2 15L3 10Q4 4 9 6 M6 11H10 M8 9V13 M16 10H16.2 M18 12H18.2',
    next:'M8 5L15 12L8 19',back:'M14 5L7 12L14 19',close:'M6 6L18 18M6 18L18 6',
    help:'M7.7 8A4.4 4.4 0 1 1 14 11Q12 12 12 14 M12 18V18.4',
    audio:'M4 9H7L12 5V19L7 15H4Z M16 9Q19 12 16 15 M19 6Q24 12 19 18',
    mute:'M4 9H7L12 5V19L7 15H4Z M16 9L21 15M21 9L16 15',
    settings:'M10 2H14L15 5L18 5L21 9L19 12L21 15L18 19L15 19L14 22H10L9 19H6L3 15L5 12L3 9L6 5H9Z M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
    shirt:'M8 4Q12 10 16 4L22 7L20 12L17 11V20H7V11L4 12L2 7Z',
    chat:'M4 4H20Q22 4 22 6V16Q22 18 20 18H10L4 22V18Q2 18 2 16V6Q2 4 4 4 M7 10H7.1 M12 10H12.1 M17 10H17.1',
    cup:'M7 4H17V8Q17 15 12 15Q7 15 7 8Z M6 6H3Q3 12 8 12 M18 6H21Q21 12 16 12 M12 15V19 M8 20H16',
    dice:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3 M8 8H8.1 M12 12H12.1 M16 16H16.1 M8 16H8.1 M16 8H16.1',
    link:'M9 8L13 4Q21 -1 21 8L17 13 M15 16L11 20Q3 25 3 16L7 11 M8 16L16 8',
    code:'M9 4L6 20M18 4L15 20M4 9H21M3 15H20'
  }
  B.icon=(id,cls='icon')=>svg('0 0 24 24',path(icons[id],['play'].includes(id)?'currentColor':'none',id==='next'||id==='help'?3.4:2.5,'currentColor'),cls)
  const linear=(name,c1,c2,c3=c2)=>`<linearGradient id="${name}" x2="0" y2="1"><stop stop-color="${c1}"/><stop offset=".62" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>`
  const dust=(n,w,h,seed=53)=>{
    const s={seed},r=()=>B.rand(s)
    let out=''
    for(let i=0;i<n;i++) {
      const x=Math.round(r()*w),y=Math.round(r()*h),size=r()*2+.6
      out+=i%12===0?star(x,y,size*5,i%24?'#fff':'#8fecff'):oval(x,y,size,size,['#b5cfff9a','#ffffffa8','#787dff','#46abeb'][i%4])
    }
    return out
  }
  const planet=(x,y,a,r,c,d)=>g('translate('+x+' '+y+') rotate('+a+') scale('+r/100+')',
    oval(0,0,182,34,'none',13,d)+oval(0,0,100,100,c)+
    path('M-100 -11Q-69 21 92 -38Q86 -60 68 -72Q47 -40 -94 -37 M-88 44Q-7 73 98 14Q76 75 41 85Q6 100 -47 88',d)+
    path('M20 -97Q139 2 3 99Q89 98 100 6Q106 -80 20 -97','#28157777')+
    path('M-182 0C-180 51 180 51 182 0','none',15,'#bc8bff')+
    path('M-180 7Q-123 48 126 25','none',4,'#fbd6ff')+oval(-52,-61,14,7,'#ffa4ed'))
  B.sky=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice">
    <defs>
    <radialGradient id="skyblue" cx=".65" cy=".52" r=".74">
    <stop stop-color="#3b9fff"/><stop offset=".38" stop-color="#3546c4"/><stop offset=".75" stop-color="#25217b"/><stop offset="1" stop-color="#110f4b"/></radialGradient>
    ${linear('moon','#ac6afb','#6545d7','#331872')}
    ${linear('cloud','#7b52df','#392689','#231461')}
    <pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="2.5" fill="#fff" opacity=".16"/></pattern>
    </defs>
    <rect width="1600" height="960" fill="url(#skyblue)"/>
    ${path('M-10 444Q816 423 1580 -20H1239Q732 298 -10 444 M0 485Q1052 393 1630 -30V184Q1096 448 0 485','#7379ff2b')}
    ${path('M-50 453Q353 424 1015 200Q354 466 -50 453 M312 447Q1211 331 1660 60Q1216 395 312 447','#879aff30')}
    ${path('M-5 510Q1110 528 1640 158V406Q1029 620 -5 510','url(#dots)')}
    ${path('M0 961L1092 441L1601 595V960Z','#6131c440')}
    ${dust(320,1600,960)}
    ${planet(75,146,-26,76,'#9755e9','#5937b4')}
    ${planet(1553,466,-24,112,'#f890ac','#c458ac')}
    ${[[385,55,-18],[1328,76,-28],[867,103,-20],[135,730,-32],[1565,611,-25],[61,339,-20],[1148,181,-38]].map(([x,y,a])=>g('translate('+x+' '+y+') rotate('+a+')',path('M0 -3L200 0L0 3','#8fd9ffab')+star(0,0,9))).join('')}
    ${path('M-10 826Q168 764 367 901Q779 973 1080 839Q1367 683 1610 758V970H-10Z','url(#moon)')}
    ${path('M630 946Q1066 793 1338 889Q1401 821 1634 818V980H640Z','#402396')}
    ${path('M-10 813Q151 750 397 914L322 936Q162 821 -10 892 M678 947Q1205 673 1632 745Q1271 726 678 947','#b288ff')}
    ${path('M-10 882Q148 799 401 922Q618 973 736 894Q994 802 1170 905Q1469 751 1640 831V990H-10','url(#cloud)')}
    ${path('M-30 910Q209 819 434 983H-30M989 986Q1324 825 1655 883V980','#281867')}
    ${[[70,885,67,20],[850,905,73,20],[1020,952,49,18],[1556,857,66,23],[948,879,21,7],[266,937,38,11]].map(([x,y,w,h])=>oval(x,y,w,h,'#251663',7,'#8855e6')).join('')}
    </svg>`
  // Four custom block characters. Repeated silhouettes give the sign its bevel and extrusion.
  const glyphs=[
    'M7 27H21V2H43V27H53V47H43V64L52 60V82L43 86V119Q43 134 26 134H11L5 112H20V94L4 99L1 76L21 71V47H7Z M57 5H133V49H57Z M79 22V32H111V22Z M56 55H134V109H112V74H77V109H56Z M85 79H106V97L138 117L127 136L95 115Q83 129 56 136L45 117Q85 108 85 93Z',
    'M6 18H42L45 1L70 3L67 18H134V40H63L60 51H125V69Q119 88 104 103L138 113L128 136Q99 130 85 118Q65 132 43 136L32 116Q53 112 68 102L51 82Q40 112 16 132L1 112Q24 94 38 40H6Z M70 71L86 89L101 71Z',
    'M17 3L46 16L35 36L5 22Z M12 40L42 54L31 75L1 60Z M20 81L41 89L25 135L2 126Z M47 17Q91 14 124 1L138 22Q103 33 70 36V67Q70 109 56 135L34 124Q48 100 47 61Z M75 44Q106 39 129 30L138 49L110 57L114 73L128 62L140 81L122 94Q129 107 141 117L126 136Q102 114 96 62L95 133H74Z',
    'M3 19H59V38Q56 66 45 86L65 110L48 129L32 106L13 135L0 113L18 87L0 64L15 47L30 64L36 41H3Z M61 28H98V2H122V28H137V51H122V114Q122 134 104 134H79L71 110H98V51H61Z M75 58L94 92L73 103L55 69Z'
  ]
  function logo(){
    const letters=(fill,w=0,stroke)=>glyphs.map((d,i)=>g('translate('+i*142+' '+[0,-5,0,-2][i]+') rotate('+[-5,0,-3,4][i]+' 70 70)',
      `<g fill-rule="evenodd">${path(d,fill||(i<2?'url(#gold)':'url(#snow)'),w,stroke)}</g>`)).join('')
    const text=(color,w,stroke)=>`<text x="282" y="199" text-anchor="middle" font-family="Arial Black,DejaVu Sans,sans-serif" font-weight="1000" font-style="italic" font-size="44" textLength="433" lengthAdjust="spacingAndGlyphs" fill="${color}" stroke="${stroke}" stroke-width="${w}">BRAWL BUDDIES</text>`
    return svg('-75 -68 722 338',`<defs>${linear('gold','#fff88b','#ffda29','#ff9f0e')}${linear('snow','#ffffff','#fffdf8','#addaff')}</defs>`+
      g('rotate(-5 275 90) skewX(-7)',
      path('M-22 110L-46 38L16 58L-9 -28L89 31L353 67L564 -29L550 57L618 23L568 149L417 197L85 190Z','#ff5f40',16)+
      path('M-29 54L61 90L8 -7L116 77L536 59L559 -12L537 90L596 57L561 133Z','#ffd42c')+
      g('translate(0 17)',letters(ink,28))+letters(ink,28)+g('translate(0 11)',letters('#db5b31',6))+
      g('translate(0 5)',letters('#ec7946',5,'#9d3a55'))+letters(ink,7)+letters(null,1,'#fffbdc')+
      path('M32 149L544 148L522 215L54 215Z','#e4346e',14)+
      path('M45 157L535 155L523 191L55 201Z','#ff4c80')+text(ink,9,ink)+text('#fff',1,'white'))+
      g('translate(8 179) rotate(-16) scale(1.16)',bolt())+
      g('translate(579 145) rotate(16) scale(1.25)',bolt())+
      star(411,-11,29,'#fff',5)+star(299,144,21)+star(83,16,21)+star(-33,47,22), 'logo')
  }
  function die(){
    const pip=(x,y)=>oval(x,y,15,16,'#a85126')+oval(x,y+4,14,12,'#632d42')
    return g('rotate(-18)',path('M-88 -54Q-89 -69 -74 -76L0 -106Q13 -111 29 -101L93 -55Q101 -49 98 -32L84 55Q82 64 68 69L-9 99Q-21 102 -34 93L-82 44Q-90 38 -89 17Z','#ffb320',10)+
      path('M-79 -61L10 -98L87 -46L-7 -11Z','#fff487')+
      path('M-3 -6L91 -41L77 58L-13 92Z','#ffd029')+
      path('M-80 -48L-12 -4L-22 87L-79 32Z','#ff881b')+
      path('M-76 -56L-8 -8L87 -43M-8 -8L-19 83','none',7,'#fff6a8')+
      g('translate(2 -54) scale(1 .53)',pip(0,0))+
      g('translate(40 25) skewY(-22) skewX(-7) scale(.77)',pip(-29,-27)+pip(28,-27)+pip(-29,27)+pip(28,27)+pip(0,0))+
      g('translate(-49 16) skewY(34) scale(.53 .8)',pip(0,-28)+pip(0,28))+star(80,-48,33))
  }
  function bomb(){
    return g('rotate(24)',path('M0 -66Q-29 -133 29 -125T65 -165','none',16)+path('M0 -66Q-29 -133 29 -125T65 -165','none',7,'#ffe88e')+
      path('M-31 -57V-94H29V-57','#756aca',9)+oval(0,0,82,81,'#252348',10)+
      oval(-9,-12,68,63,'#494680')+oval(-10,0,57,57,'#373165')+
      path('M-61 -32Q-51 -64 -11 -59Q-43 -49 -48 -26','#a5a9ff')+
      g('rotate(-20) translate(10 13)',bolt('#ff738c'))+
      g('translate(63 -161)',path('M-38 -35L-5 -21L13 -50L19 -19L55 -20L28 2L44 31L13 18L2 50L-9 18L-47 33L-28 3L-57 -9L-23 -13Z','#ff963c',6)+star(0,0,34,'#fff9a0')))
  }
  function party(){
    let sparks=''
    const s={seed:9876}
    for(let i=0;i<64;i++){
      const x=B.rand(s)*1000,y=B.rand(s)*830
      const color=['#ff6795','#58f5ef','#ffd33c','#ab8afe'][i%4]
      sparks+=g('translate('+x+' '+y+') rotate('+i*53+') scale('+(B.rand(s)*.65+.5)+')',
        i%4===2?star(0,0,21,color):path('M-6 -9Q4 -1 -5 15H5Q15 -3 5 -11Z',color,2,'#222261'))
    }
    return svg('0 0 1000 880',
      path('M553 392L938 687L629 557L876 788L537 547L710 789L483 528L313 818L384 527L95 645L322 466L7 381L370 378L203 136L453 316L534 70L551 306L891 109L654 359L983 319Z','#47dff860')+
      path('M489 464L953 769L673 634L812 802L486 556L294 763L399 534L75 550L352 444L219 211L497 339L830 237Z','#76baff8c')+sparks+
      g('translate(242 225) rotate(-26) scale(.61)',g('',hero({hero:1,color:1,hat:0}),'float slow'))+
      g('translate(760 272) rotate(23) scale(-.62 .62)',g('',hero({hero:2,color:2,hat:0}),'float'))+
      g('translate(484 405) rotate(-13) scale(1.14)',g('',hero({hero:0,color:0,hat:1}),'float lead'))+
      g('translate(182 645) scale(.85)',g('',die(),'float'))+
      g('translate(812 668) scale(.79)',g('',bomb(),'float slow'))+
      star(248,486,24)+star(673,127,29)+star(700,601,25)+star(898,484,28)+star(352,702,18), 'party')
  }
  B.cover=()=>`<section id="home">
    <div class="coverArt">${party()}</div>
    <div class="brand" aria-label="损友派对 Brawl Buddies">${logo()}</div>
    <nav class="menu">${[['solo','play','单人开玩','gold'],['create','users','创建房间','blue'],['join','join','加入房间','purple'],['local','pad','本地同屏','pink']].map(([id,ic,label,c])=>
      `<button data-do="${id}" class="big ${c}">${B.icon(ic)}<span>${label}</span>${B.icon('next')}</button>`).join('')}</nav>
    <div id="wardrobe"></div>
    </section>`
})()
