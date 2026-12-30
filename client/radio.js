(() => {
  const B=globalThis.BB,{esc,btn,avatar}=B
  const bands=['#62e8ff','#ff947d','#9cffb6']
  const seat=id=>'P'+(id+1)
  B.isMeeting=s=>['signal','discuss','vote','verdict'].includes(s.phase)
  const echoGuide='单卧底有一次转频，红标可能是假线索。侦探屏蔽转入频道可追踪真实频道。单卧底连续干扰第二轮额外 +1。'
  B.radioGuide='每轮赛后密频行动，7 人起有两名卧底。卧底可干扰所在频道或潜伏。侦探各投一个频道，唯一最高票频道获屏蔽。干扰 +2，屏蔽抵消 1。总榜领跑者的屏蔽票或干扰多 1 点。'+echoGuide+'全体真人确认可提前结束讨论。匿名投票超时算弃票，唯一最高票揭晓，平票无人出局。清白者继续投票，落网卧底只参与常规比赛。投完先检查是否抓全卧底，再检查干扰是否达标。抓全或末轮守住电台即侦探胜。'
  const card=(s,id,role,cover)=>{
    const r=s.radio,signal=s.phase==='signal'
    const action=n=>s.phase+':'+id+':'+n
    const p=s.players[id]
    if(cover)return '<div class="handoff">'+avatar(p)+'<h3>请交给 '+seat(id)+' · '+esc(p.name)+'</h3><p>其他玩家请暂时转身。提交后自动盖住。</p>'+btn('uncover:'+id,'只有我在看','cta gold')+'</div>'
    const labels=role.spy?'卧底 · 隐藏身份，干扰电台':'侦探 · 保护频道，找出卧底'
    const controls=signal?role.spy?
      btn(action(1),'干扰 · '+B.bandNames[r.bands[id]],'cta pink')+btn(action(0),'潜伏 · 不留信号')+
      (role.echo?B.bandNames.slice(0,r.channels).map((name,i)=>i===r.bands[id]?'':btn(action(3+i),'转频干扰 · '+name)).join(''):''):
      B.bandNames.slice(0,r.channels).map((n,i)=>btn(action(i),'屏蔽 '+n)).join(''):
      s.players.filter(q=>q.id!==id&&!r.caught.includes(q.id)&&!r.cleared.includes(q.id))
        .map(q=>btn(action(q.id),seat(q.id)+' '+esc(q.name))).join('')+btn(action(-1),'弃票')
    return '<div class="ballot"><h3>'+seat(id)+'　'+labels+'</h3><div class="poll">'+controls+'</div></div>'
  }
  B.pendingSeat=(s,ids,online)=>ids.find(id=>!s.radio.caught.includes(id)&&
    (online?s.private:B.privateRadio(s,id))?.[s.phase]===null)
  B.airwaves=(s,ids,online,uncovered)=>{
    const r=s.radio,phase=s.phase,id=B.pendingSeat(s,ids,online)
    const verdict=phase==='verdict',action=phase==='signal'||phase==='vote'
    const message=verdict?r.expel<0?'平票或无人投票，本轮无人揭晓':seat(r.expel)+(r.caught.includes(r.expel)?' 是卧底！':' 身份清白'):''
    const name={signal:'秘密调频',discuss:'电台讨论',vote:'匿名指认',verdict:'验票揭晓'}[phase]
    const detail={signal:'侦探合力屏蔽一个频道。★ 行动效果多 1 点。'+(r.count===1?echoGuide:'红标指向干扰所在频道。'),
      discuss:r.trace>=0?'追踪成功！红标指向真实频道。':r.count===1?'红标可能来自转频，结合历轮涉频记录推理。':'对照历轮信号次数，聊聊谁可疑。',vote:'唯一最高票公开身份，平票无人揭晓。超时视作弃票。',verdict:message+' · 弃票 '+(r.abstain??0)+' 票'}[phase]
    const palette=B.contrast?B.teamColors:bands
    const rows=s.players.map(p=>{
      const i=p.id,b=r.bands[i],caught=r.caught.includes(i)
      const label=caught?'卧底落网':r.cleared.includes(i)?'已证清白':B.bandNames[b]
      return `<section style="--freq:${b<0?'#9993bb':palette[b]}" class="frequency ${r.jam.includes(b)?'hot':''}">${avatar(p)}
        <div><b>${seat(i)} ${esc(p.name)}</b><small>${r.jam.includes(b)?'⚠ ':''}${B.mark(b)}${label} ${i===r.leader?'★':''}</small>
        <small>${verdict?r.tally[i]+' 票':'涉频 '+r.heat[i]+' 次'}</small></div></section>`
    }).join('')
    const eligible=ids.some(i=>!r.caught.includes(i))
    const total=s.players.filter(p=>!p.bot&&!r.caught.includes(p.id)).length
    const wait=!eligible?'观战中':phase==='vote'?'已投票，等待其他席位':phase==='discuss'?'已确认，等待其他玩家':'已调频，等待其他席位'
    const privateCard=action&&id!=null?card(s,id,online?s.private:B.privateRadio(s,id),!online&&ids.length>1&&uncovered!==id):''
    return `<div class="finish"><section class="panel radioPanel">
      <div class="broadcast">● ON AIR　·　${r.final?'最后一轮':'第 '+s.round+' 轮'}　<span id="timer"></span></div>
      <h2>${name}</h2><p>干扰 ${r.noise} / ${r.target}　已抓 ${r.caught.length} / ${r.count} 名卧底</p>
      <div class="spectrum"><i style="width:${Math.min(100,r.noise/r.target*100)}%"></i></div>
      <div class="bands">${rows}</div>
      ${phase!=='signal'?'<p>干扰 +'+r.delta+' · '+(r.jam.map(i=>B.bandNames[i]).join('、')||'无信号')+'　屏蔽 · '+(B.bandNames[r.guard]||'无')+'</p>':''}
      <p class="sub">${detail}</p>
      ${action?(privateCard||'<h3>'+wait+'</h3>')+'<small>已提交 '+r.sent+' / '+(s.players.length-r.caught.length)+'</small>':''}
      ${phase==='discuss'?(id==null?'<h3>'+wait+'</h3>':btn('discuss:'+id+':0',seat(id)+' 确认跳过讨论','cta gold'))+'<small> 全员确认后进入投票 · '+r.sent+' / '+total+'</small>':''}
      ${online&&phase==='discuss'?btn('chat','打开房间频道','cta blue'):''}
      </section></div>`
  }
})()
