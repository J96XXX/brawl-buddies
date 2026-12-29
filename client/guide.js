(() => {
  const B=globalThis.BB,{svg,g,oval,path,star,head,hero,ink,bolt}=B.art
  const tag=(x,y,label,size=20,c='#fff')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="1000" fill="${c}" stroke="${ink}" stroke-width="6" paint-order="stroke">${label}</text>`
  const body=(i,x,y,k,rot=0)=>g('translate('+x+' '+y+') rotate('+rot+') scale('+k+')',hero(B.profile({hat:i%3},i)))
  function chest(){
    return path('M-53 31V-16Q-53 -43 -30 -43H31Q53 -43 53 -15V32Q53 43 42 43H-42Q-53 43 -53 31','#ee7832',7)+
      path('M-53 -1V-16Q-53 -43 -30 -43H31Q53 -43 53 -15V-1Z','#ffdf4c',6)+
      path('M-41 -26Q-38 -34 -23 -34H11','none',6,'#fff7ae')+oval(0,4,14,14,'#fff4c1',5)+oval(0,5,4,5,ink)
  }
  const trophy=()=>path('M-31 -29H-59Q-63 13 -23 11 M31 -29H59Q63 13 23 11','none',10,'#ffae26')+
    path('M-38 -42H38Q40 12 10 19V35H30V49H-30V35H-10V19Q-40 12 -38 -42Z','#ffca2a',6)+
    star(0,-13,22,'#fffbd6')
  const steps=[
    ['走格夺杯','先掷骰，再沿箭头走。岔路口可以自己选方向。达到目标杯数或打完最后一轮，就进入颁奖。',()=>{
      const road=[62,140,218,296,374].map((x,i)=>{
        const y=103+Math.sin(i*1.4)*23
        return oval(x,y+6,36,23,'#5e45c7',5)+oval(x,y,36,22,['#8af4ee','#ffc849','#e7aeff','#65edb4','#ff8faa'][i],5)
      }).join('')
      return road+body(0,79,63,.19,-9)+g('translate(353 62) scale(.74)',trophy())+tag(196,90,'➜',36)
    }],
    ['攒够 40 把钥匙','金色钥匙格加 5。凑够 40 把，经过宝箱就能兑换奖杯。团队赛由全队一起支付。',()=>
      oval(52,65,22,22,'#ffcc41',5)+oval(52,65,8,8,ink)+path('M71 65H114V82H100V74H71Z','#ffcc41',4)+tag(80,129,'× 40',24)+
      g('translate(212 81)',chest())+tag(293,91,'➜',29)+g('translate(364 82)',trophy())],
    ['道具先手，留意体力','掷骰前能用一件道具。问号格给普通道具，粉色星箱给超级道具。体力归零会掉四分之一钥匙，下回合满血复活。',()=>
      body(1,88,66,.27,-8)+body(2,344,66,.27,12)+g('translate(212 69) scale(1.55)',bolt())+tag(212,145,'−10 ♥',24,'#ff8a9b')],
    ['每轮都上场','小游戏倒数三秒后开赛。方向键移动，空格执行动作，手机用下方按键。名次决定奖励和下一轮的行动顺序。',()=>
      [0,1,2].map((i)=>g('translate('+(116+i*98)+' '+[95,58,109][i]+')',
        oval(0,32,52,18,'#6750ce',5)+g('scale(.26)',head(B.profile(null,[1,0,2][i])))+tag(0,46,[2,1,3][i],24))).join('')],
    ['带上损友，一起出发','联机先在设置填入中继地址。房主点「创建房间」，朋友在「加入房间」输入六位码。也可以单人挑战 AI 或本地同屏。',()=>
      body(2,69,65,.23,-14)+body(4,373,63,.22,12)+path('M122 51H302V110H122Z','#5736bf',6)+tag(212,92,'K7T9AX',32,'#ffdf45')]
  ]
  B.tutorial=i=>{
    const [title,detail,illustration]=steps[i]
    const art=svg('0 0 430 166',star(105,23,10)+star(330,135,12)+star(266,39,16,'#fff079')+illustration())
    return B.dialog('新手航线　'+(i+1)+' / 5',`<div class="guideArt">${art}</div>
      <div class="guideSteps">${steps.map((_,n)=>B.btn('guide:'+n,'','step'+(i===n?' lit':''))).join('')}</div>
      <h2>${title}</h2><p>${detail}</p><div class="options">
      ${B.btn('skip','跳过','plain')}${i?B.btn('guide:'+(i-1),'上一步'):''}
      ${B.btn(i===4?'skip':'guide:'+(i+1),i===4?'出发！':'下一步','cta gold')}</div>`,'guide')
  }
  B.mapCard=(id,selected,can)=>{
    const map=B.maps[id],{floor,rim}=map.art
    const lines=map.tiles.flatMap(t=>t.next.map(n=>path('M'+t.x+' '+t.y+'L'+map.tiles[n].x+' '+map.tiles[n].y,'none',29,rim))).join('')
    const points=map.tiles.map((t,i)=>oval(t.x,t.y,38,33,i%3===0?'#ffde53':'#fff8fc',12)).join('')
    return B.btn('map:'+id,`<span class="plan" style="background:${floor}">${svg('0 0 1200 660',lines+points+g('translate(606 319) scale(2.14)',chest()))}</span>
      <strong>${selected?'✓ ':''}${map.name}</strong>`,'mapCard chip'+(selected?' selected':''),!can)
  }
})()
