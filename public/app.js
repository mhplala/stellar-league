import {balls,gyms,total,titleOf,price,ancestor,levels,newGame,botMove,act,view,bagLimit,targetScore,roundLimit,gymAfterCatch} from './game.js'
import {icon,orb,amount,cost,back,avatar,symbols} from './art.js'
let scene,inspecting
import('./scene.js').then(mod=>{scene=mod;mod.sync()}).catch(err=>console.warn('使用平面视图',err))
const $=id=>document.getElementById(id)
const prefs=localStorage
const key=prefs.trainerKey ||= Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
let s,g,me,p,my,mode='',pick=[],pending,discards=[],busy=false,lost=false,retro=prefs.skin==='retro',sound=prefs.sound!=='off',timer,ctx
let nick=(prefs.nick||'小星').replace(/[^\p{L}\d_ -]/gu,''),face=Number(prefs.face||0)
const name=i=>titleOf(i,retro)
const el=(action,label,cl='',extra='')=>`<button class="${cl}" data-action="${action}" ${extra}>${label}</button>`
const ico=(action,k,title)=>el(action,icon(k),'iconbtn',`aria-label="${title}" title="${title}"`)
const points=n=>`<span class="points">${icon('star')}${n}</span>`
const who=i=>i===me?'你':s.players[i].name
const head=()=>`<header>
<div class="brand"><span class="logo">${orb(0)}</span><div>璀璨宝石<small>精 灵 对 决</small></div></div>
${g?`<div class="turn ${my?'active':''}"><span>第 ${g.round} 轮</span><i></i><strong>${g.winners?'对局结束':my?'你的回合':who(g.turn)+'的回合'}</strong>${g.last&&!g.winners?'<em>末轮</em>':''}<span class="deskgoal">${icon('trophy')} ${targetScore} 分</span></div>`:''}
<nav>${el('online',icon('users')+'<span>'+(isSolo()?'联机对战':'房间 '+s.code)+'</span>','online')}${ico('sound',sound?'sound':'mute','音效')}${ico('rules','book','玩法说明')}${ico('settings','settings','设置')}</nav></header>`
function isSolo(){return s?.demo||s?.players.length===2&&s.players[1].bot&&s.players[0].bot!==true}
const host=()=>me===s.players.findIndex(q=>!q.bot)
const link=()=> (s.local||location.origin)+'/?room='+s.code
function toast(t){
  $('toast').textContent=t
  $('toast').className='show'
  clearTimeout(timer)
  timer=setTimeout(()=>$('toast').className='',2400)
}
function tone(notes=[620],duration=.12){
  if(!sound||!ctx)return
  notes.forEach((freq,i)=>{
    const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*.085
    o.type='sine';o.frequency.value=freq
    v.gain.setValueAtTime(.0001,t)
    v.gain.exponentialRampToValueAtTime(.075,t+.01)
    v.gain.exponentialRampToValueAtTime(.0001,t+duration)
    o.connect(v).connect(ctx.destination);o.start(t);o.stop(t+duration)
  })
}
function dialog(title,body,type='info',canClose=true){
  mode=type
  $('shade').hidden=false
  $('dialog').className=type
  $('dialog').innerHTML=`<div class="modalhead"><h2>${title}</h2>${canClose?ico('close','close','关闭'):''}</div>${body}`
  $('dialog').scrollTop=0
}
function close(){
  $('shade').hidden=true;mode='';pending=null
}
function art(id){
  if(!retro)return `<span class="art clean" style="background-image:url(/art/mon${id}.webp)"></span>`
  const [x,y,w,h]=[[206,29,48,58],[265,29,48,58],[325,29,48,58],[466,57,51,59],[199,98,52,64],[324,98,52,64],[476,142,52,68],[389,98,51,65],[189,175,55,75],[259,175,54,75],[327,175,53,75],[262,98,51,64]][id%12]
  return `<svg class="art retro" viewBox="${x+10} ${y+15} ${w-12} ${h-25}" preserveAspectRatio="none"><image href="/art/table.png" width="637" height="358"/></svg>`
}
function card(c,display=false){
  if(!c)return '<div class="empty">已抽完</div>'
  const can=my&&!price(p,c).missing
  return el('card:'+c.id,`${art(c.art)}<span class="film"></span>${c.points?points(c.points):''}<span class="gain">${orb(c.bonus)}${c.t===3?'<i>×2</i>':''}</span>
  <div class="caption"><b>${name(c.art)}</b><div class="cost">${cost(c.cost)}</div></div>`,`card t${c.t} color${c.bonus} ${can&&!display?'can':''}`,`data-art="${c.art}" data-tier="${c.t}" data-gain="${c.bonus}" aria-label="${name(c.art)}，${c.points} 分，永久加成${balls[c.bonus]}" ${display?'disabled':''}`)
}
function player(q,i){
  return `<section class="player panel ${g.turn===i&&!g.winners?'current':''}">
    <button class="identity" data-action="team:${i}">${avatar(q.avatar)}
      <span><b>${q.name}</b><small>${!s.online[i]?'已掉线':i===me?'我方':q.bot?'电脑对手':'训练家'}${q.held.length?' · 预留 '+q.held.length:''} ${icon('next')}</small></span><strong>${icon('trophy')}${q.score}</strong></button>
    <div class="inventory"><div class="col labels"><span></span><small>持有</small><small>加成</small></div>
    ${balls.map((_,k)=>`<div class="col">${orb(k)}<b>${q.bag[k]}</b><span>${k===5?'–':'+'+q.bonus[k]}</span></div>`).join('')}</div>
    <div class="held"><span>预留</span>${[0,1,2].map(k=>q.held[k]?el((i===me?'card:'+q.held[k].id:'team:'+i),art(q.held[k].art),'mini '+(i===me&&my&&!price(p,q.held[k]).missing?'can':''),`title="${name(q.held[k].art)}"`):'<i>'+icon('ball')+'</i>').join('')}</div>
  </section>`
}
function gym(h){
  return el('gym:'+h.id,`${avatar(h.id+4)}<div><b>${gyms[h.id]}</b><div class="cost">${h.owner<0?cost(h.cost):who(h.owner)+' 已获得'}</div></div>${points(3)}`,'gym g'+h.id+(h.owner<0?'':' claimed'))
}
function eventText(e){
  const a=who(e.index)
  const text=e.type==='take'?'拿取 '+e.take.map(orb).join(''):e.type==='pass'?'跳过回合':e.type==='hold'?'预留 '+name(e.art)+(e.gold?' '+orb(5):''):(e.evolve?'进化收服 ':'收服 ')+name(e.art)+(e.points?' +'+e.points:'')
  return `<div class="event"><small>${e.round}</small><span><b>${a}</b> ${text}${e.gym!=null?' · '+gyms[e.gym]+' +3':''}</span></div>`
}
const history=()=>g.events.map(eventText).join('')||'<div class="event"><small>1</small>对局开始</div><div class="intro">先选 3 种不同的球，或点击卡牌查看收服条件。</div>'
function paint(){
  $('root').innerHTML=symbols()+head()+(g?`
    <main class="board">
    <div class="playfield" title="拖动调整桌面视角，双击复位"></div>
    <div class="lens">
      ${el('top','<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 14 12 9 22 14 12 20zM2 9l10-5 10 5"/></svg><span id="perspective">俯视</span>','','aria-label="切换俯视和斜视" title="切换视角"')}
      ${el('zoom','<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 21 21M7 10h6"/><path d="M10 7v6"/></svg>','','aria-label="切换放大视图" title="放大后拖动平移"')}
      ${el('reset',icon('reset'),'','aria-label="恢复视角" title="恢复视角"')}
    </div>
    <div class="shelf">${el('gyms',icon('gym')+'<span>道馆</span>','','aria-label="道馆挑战"')}${el('logs',icon('log')+'<span>记录</span>','','aria-label="对战记录"')}</div>
    <aside class="players n${g.players.length}">${[me,...g.players.map((_,i)=>i).filter(i=>i!==me)].map(i=>player(g.players[i],i)).join('')}
    <div class="target">${icon('trophy')} 目标 <b>15</b> 分</div></aside>
    <section class="center">
    <div class="market">${g.table.slice(0,3).map((r,t)=>back(t,g.decks[t])+r.map(c=>card(c)).join('')).join('')}</div>
    <div class="bank panel" id="bank"></div></section>
    <aside class="side"><div class="special">${[4,3].map(t=>`<div><h3>${icon('star')}${levels[t]} <small>余 ${g.decks[t]} 张</small></h3>${card(g.table[t]?.[0])}</div>`).join('')}</div>
    ${el('gyms',icon('gym')+'道馆挑战 <span>'+g.gyms.filter(h=>h.owner>=0).length+' / '+g.gyms.length+'</span>'+icon('next'),'panel gymbtn')}
    <section class="log panel"><h3>${icon('log')}对战记录${el('logs','全部'+icon('next'),'more')}</h3><div class="feed">${history()}</div></section>
    </aside></main>`:lobby())
  if(g)drawBank();scene?.sync()
}
function drawBank(){
  $('bank').innerHTML=balls.map((b,i)=>{
    const n=pick.filter(k=>k===i).length
    return el('ball:'+i,orb(i)+`<span>${g.bank[i]-n}</span>${n?'<b>+'+n+'</b>':''}`,'token '+(n?'picked':'')+(i===5?' wild':''),`title="${b}${i===5?' · 预留获得':''}" aria-label="${b} 剩余${g.bank[i]-n}"`)
  }).join('')+`<div class="action">${pick.length?ico('clear','reset','清空选择'):''}${el(g.winners?'result':pick.length?'take':'hint',g.winners?'查看结果':pick.length?'确认拿取':my?'点选精灵球或卡牌':'等待对手',pick.length||g.winners?'primary':'hint')}</div>`
  scene?.sync()
}
function lobby(){
  return `<main class="lobby panel"><h2>联机房间</h2><div class="code">${s.code}</div>
    <p>把链接分享给朋友，或在同一服务器输入房间号</p>
    <div class="invite"><input readonly value="${link()}">${el('copy',icon('copy')+' 复制邀请')}</div>
    <div class="seats">${[0,1,2,3].map(i=>s.players[i]?`<div>${avatar(s.players[i].avatar)}${s.players[i].name}<small>${s.online[i]?i?'已加入':'房主':'离线'}</small></div>`:'<div class="waiting">'+icon('users')+'等待加入</div>').join('')}</div>
    <div class="buttons">${el('leave','退出房间')}${el('start',host()?'开始对局':'等待房主开始','primary',host()&&s.players.length>=2?'':'disabled')}</div></main>`
}
function detail(id){
  const c=[...g.table.flat(),...p.held].find(c=>c?.id===id)
  if(!c)return
  inspecting=id
  const a=price(p,c),held=p.held.includes(c)
  const pre=ancestor(c),gym=gymAfterCatch(g,p,c)
  const status=a.overLimit?'最多持球 '+bagLimit+' 枚，还需用加成减免 '+a.overLimit+' 枚。'
    :a.missing?'还缺 '+a.missing+' 枚球':!my?'等待你的回合':a.pay[5]?'含 '+a.pay[5]+' 枚大师球':'可以收服'
  dialog(held?'预留的精灵':levels[c.t]+'精灵',`<div class="detail">${card(c,true)}
  <div><h2>${name(c.art)} ${points(c.points)}</h2><p>永久加成 ${amount(c.bonus,c.t===3?'+2':'+1')}</p>
  ${pre<0?'':'<p class="evo">'+(a.evolve?'进化生效 · 费用 −2':'拥有'+name(pre)+' 可减费 2')+'</p>'}
  <p>实际费用</p><div class="cost">${cost(a.due)||'免费收服'}</div>
  <p>${status}</p>${gym?'<p class="evo">收服可获'+gyms[gym.id]+' +3 分</p>':''}</div></div>
  <div class="buttons">${held?'':el('hold:'+id,'预留'+(g.bank[5]?' + '+orb(5):''),'',my&&p.held.length<3?'':'disabled')}
  ${el('catch:'+id,'确认收服','primary',!my||a.missing?'disabled':'')}</div>`,'inspect')
}
function team(i){
  const q=g.players[i]
  dialog(q.name+' 的队伍',`<p>持球 ${total(q.bag)} / ${bagLimit}　·　已收服 ${q.caught.length}　·　${q.score} 分</p>
  <div class="cost">${cost(q.bag)||'还没有精灵球'}</div>
  <h3>永久加成</h3><div class="cost">${cost(q.bonus)||'收服精灵获得加成'}</div>
  <h3>预留</h3><div class="album">${q.held.map(c=>card(c,i!==me)).join('')||'暂无'}</div>
  <h3>已收服</h3><div class="album">${q.caught.map(c=>card(c,true)).join('')||'暂无'}</div>
  ${!s.online[i]?el('replace:'+i,'掉线超过 30 秒，改由电脑接管'):''}`)
}
function guide(){
  dialog('玩法说明',`<p>每人各行动一次算一轮。有人达到 <b>${targetScore} 分</b> 时打完本轮，最高分获胜。同分时收服较少者胜，再相同则共享胜利。</p>
  <h3>牌桌操作</h3><p>拖动台呢可调整角度，双击复位。左下角切换俯视或放大，放大后可拖动查看。点击头像查看加成和预留卡。</p><h3>① 拿取精灵球</h3><p>点击下方的球，选 1–3 种各一枚，或连点同色拿两枚（库存至少 4 枚）。确认后结束回合，持球上限为 ${bagLimit} 枚。</p>
  <h3>② 收服精灵</h3><p>点击卡牌查看费用。左上角是分数，右上角是永久加成，以后每次收服都少花一枚对应的球。下方是原价，发光边框表示现在能收服。有对应前阶伙伴时额外减费 2 枚。</p>
  <h3>③ 预留</h3><p>锁定一张牌并获得一枚 ${orb(5)} 大师球（有库存时），可替代任意颜色。最多预留 3 张，之后点自己的头像或预留小卡收服。</p>
  <h3>稀有和传说</h3><p>稀有精灵提供双倍永久加成，传说精灵每只 6 分。实际费用超过 ${bagLimit} 枚时，可以先预留，再收服有对应颜色加成的精灵来减费。</p><h3>道馆挑战</h3><p>永久加成满足要求即可在收服时自动拿到 3 分。每个道馆仅奖励首位达成者，每次最多一个，按显示顺序结算。</p>
  <p>设置里可以跳过回合。所有人连续跳过或完成 ${roundLimit} 轮也会结算。</p>`)
}
function settings(){
  dialog('对战设置',`<h3>卡牌画风</h3><a href="/gallery.html" target="_blank" style="display:block;margin-top:1em;color:#ffe191">查看 90 只精灵 ↗</a><div class="buttons">${el('hd','清爽图鉴',retro?'':'selected')}${el('retro','截图原画',retro?'selected':'')}</div>
  <p>${retro?'从上传的缩略图中截取，只有 12 种图案，名称和画面会重复。':'90 款原创精灵，切换画风不会改变费用或对局。'}</p>
  <div class="buttons">${el('rules','玩法说明')}${el('logs','对战记录')}${el('pass','跳过回合','',my?'':'disabled')}</div>
  <div class="buttons">${isSolo()?el('practice',s.demo?'返回双人桌':'四人试玩'):''}${el('leave',isSolo()?'重新开局':'退出房间','primary')}</div>`)
}
function profile(){
  return `<div class="faces">${[0,1,2,3].map(i=>el('face:'+i,avatar(i),face===i?'chosen':'')).join('')}</div><input id="nick" maxlength="8" placeholder="训练家昵称" value="${nick}">`
}
function online(code=''){
  dialog('联机对战',`${profile()}<div class="buttons">${el('create','创建房间 · 2–4 人','primary')}</div>
  <div class="invite"><input id="room" inputmode="numeric" maxlength="6" placeholder="输入 6 位房间号" value="${code}">${el('join','加入房间')}</div><p>创建后复制邀请链接。朋友加入后，由房主开始对局。</p>`,'onlinebox')
}
function result(){
  const won=g.winners.includes(me)
  dialog(won?'恭喜获胜！':'对局结束',`<h3>${icon('trophy')} ${g.winners.map(who).join('、')} 获胜 · 共 ${g.round} 轮</h3>
  ${g.players.map(q=>`<p>${q.name}　${q.score} 分　收服 ${q.caught.length} 只</p>`).join('')}<div class="buttons">${el('close','查看牌桌')}${host()?el('again','再来一局','primary'):el('leave','退出房间')}</div>`,'results')
}
let pollId=0
// Local practice shares the rules with online rooms, without creating seats
// on the server or replacing a saved two-player match.
let practiceGame,practiceTimer
function practice(move){
  clearTimeout(practiceTimer)
  if(!move){
    close()
    const seats=[{name:nick,avatar:face},...['小葵','青竹','木木'].map((name,i)=>({name,avatar:(face+i+1)%4,bot:true}))]
    practiceGame=newGame(seats)
  }else act(practiceGame,practiceGame.turn,move)
  const game=structuredClone(view(practiceGame))
  update({code:'practice',seq:s?.demo?s.seq+1:1,me:0,players:game.players,online:[true,true,true,true],demo:true,game})
  if(!game.winners&&game.turn!==0)practiceTimer=setTimeout(()=>{
    if(s?.demo)practice(botMove(practiceGame))
  },1250)
}
async function api(op,data={}){
  const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key,seq:s?.seq,code:s?.code,...data}),signal:AbortSignal.timeout(12000)})
  const r=await res.json()
  if(r.error)throw Error(r.error)
  return r
}
function update(r){
  const same=s?.code===r.code
  if(same&&r.seq<=s.seq){
    if(r.seq===s.seq&&String(s.online)!==String(r.online)){s.online=r.online;paint()}
    return
  }
  const prev=g
  if(same&&prev&&r.game?.events[0])scene?.motion(r.game.events[0],me)
  s=r;g=s.game;me=s.me;p=g?.players[me];my=g&&g.turn===me&&!g.winners
  pick=[]
  const refreshInspect=same&&mode==='inspect'&&!g?.winners&&[...g.table.flat(),...p.held].some(c=>c?.id===inspecting)
  if(g?.winners||!same||mode==='inspect'||mode==='drop'||mode==='results'||!prev||mode==='confirm')close()
  if(!same&&!s.demo){
    clearTimeout(practiceTimer)
    const single=isSolo()
    historyURL(single?'/':'/?room='+s.code)
    if(single)prefs.solo=s.code
    poll(++pollId)
  }
  paint()
  if(refreshInspect)detail(inspecting)
  const e=g?.events[0]
  if(g?.winners){result();tone([440,554,659,880],.5)}
  else if(same&&e&&e!==prev?.events[0]){
    if(e.type==='catch'){
      tone([523,659,784,1046],.32)
      toast(who(e.index)+'收服了 '+name(e.art)+(e.gym!=null?' · 获得'+gyms[e.gym]+'徽章！':''))
    }else tone(my?[523,784]:[392,494])
    if(!scene&&e.index===me&&e.take)fly(e.take)
  }
}
function fly(take){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  for(const i of take){
    const b=document.querySelectorAll('.token')[i].getBoundingClientRect()
    const a=document.querySelectorAll('.player .col')[i+1].getBoundingClientRect()
    const x=document.createElement('div')
    x.className='flying';x.innerHTML=orb(i);document.body.append(x)
    x.animate([{transform:`translate(${b.x}px,${b.y}px)`},{transform:`translate(${a.x}px,${a.y}px) rotate(400deg) scale(.48)`}],{duration:520,easing:'ease-in-out'}).onfinish=()=>x.remove()
  }
}
function historyURL(path){window.history.replaceState(null,'',path)}
async function poll(id){
  while(id===pollId){
    try{
      const r=await api('poll')
      if(id!==pollId)return
      if(lost){lost=false;toast('已重新连接')}
      update(r)
    }catch(e){
      if(id!==pollId)return
      if(/已离开|已过期/.test(e.message)){
        dialog('对局已断开',el('solo','返回单人对战','primary'),'end',false)
        return
      }
      lost=true;toast('网络断开，正在重新连接…')
      await new Promise(done=>setTimeout(done,1700))
    }
  }
}
async function send(op,data={}){
  if(busy)return
  busy=true
  try{
    if(s?.demo&&['play','again','leave'].includes(op))return practice(data.move)
    const r=await api(op,data)
    if(op==='leave'){pollId++;delete prefs.solo;update(await api('solo',{name:nick,avatar:face}))}
    else {update(r);if(op==='join'||op==='create')close()}
  }catch(e){toast(e.message)}
  finally{busy=false}
}
function choose(i){
  if(i===5)return toast('预留精灵可获得大师球，能代替任意球')
  if(!my)return toast('请等待你的回合')
  if(!g.bank[i])return toast('这款球暂时取完了')
  const j=pick.indexOf(i)
  if(j>=0){
    if(pick.length===1&&g.bank[i]>=4)pick.push(i)
    else pick.splice(j,1)
  }else if(pick.length>=3||pick[0]===pick[1]&&pick.length===2)return toast('本回合已选满，可以确认拿取')
  else pick.push(i)
  tone([360+i*80]);drawBank()
}
function play(move){
  const bag=[...p.bag]
  for(const i of move.take||[])bag[i]++
  if(move.type==='hold'&&g.bank[5])bag[5]++
  const left=total(bag)-bagLimit-discards.length
  if(left>0){
    pending=move
    discards.forEach(i=>bag[i]--)
    dialog('归还多余的球',`<p>最多持有 10 枚，请再选 ${left} 枚归还</p><div class="buttons">${bag.map((n,i)=>n?el('drop:'+i,amount(i,n)):'').join('')}</div>`,'drop')
    return
  }
  close()
  send('play',{move:{...move,drop:discards}})
}
document.addEventListener('click',async e=>{
  if(!ctx&&window.AudioContext)ctx=new AudioContext()
  const b=e.target.closest('[data-action]')
  if(!b){
    if(e.target===$('shade')&&mode!=='end')close()
    return
  }
  const [action,arg]=b.dataset.action.split(':'),i=Number(arg)
  if(action!=='drop')discards=[]
  if(busy&&['card','take','pass','ball','hold','catch'].includes(action))return
  switch(action){
    case 'close':if(mode==='onlinebox'&&isSolo()&&!s.demo)historyURL('/');close();break
    case 'practice':location.href=s.demo?'/':'/?demo=4';break
    case 'rules':guide();break
    case 'top':case 'reset':case 'zoom':scene?.viewpoint(action);break
    case 'card':detail(i);tone();break
    case 'team':team(i);break
    case 'gyms':dialog('道馆挑战','<div class="gymgrid">'+g.gyms.map(gym).join('')+'</div><p>首位集齐对应永久加成，自动获得 3 分。</p>');break
    case 'gym':{
      const h=g.gyms[i]
      dialog(gyms[i],gym(h)+`<p>首位集齐下列永久加成的训练家获得 3 分。</p><div class="cost">${cost(h.cost)}</div><p>你还需要</p><div class="cost">${h.owner>=0?'挑战已结束':cost(h.cost.map((n,k)=>Math.max(0,n-p.bonus[k])))||'下一次收服自动挑战'}</div>`)
      break
    }
    case 'logs':dialog('对战记录',history());break
    case 'ball':choose(i);break
    case 'hint':toast(my?'点选 1–3 种不同的球，或连点同色拿两枚':'对手正在行动');break
    case 'clear':pick=[];drawBank();break
    case 'take':play({type:'take',take:pick});break
    case 'hold':case 'catch':play({type:action,id:i});break
    case 'drop':discards.push(i);play(pending);break
    case 'sound':sound=!sound;prefs.sound=sound?'on':'off';tone([550,740]);paint();toast(sound?'音效已开启':'音效已关闭');break
    case 'settings':settings();break
    case 'hd':case 'retro':retro=action==='retro';prefs.skin=action;paint();settings();break
    case 'online':if(isSolo())online();else if(g)dialog('房间 '+s.code,'<p>当前对局 · '+s.players.map(p=>p.name).join('、')+'</p>'+el('leave','退出房间'));else toast('复制下方链接邀请朋友');break
    case 'face':face=i;document.querySelectorAll('.faces button').forEach((f,k)=>f.classList.toggle('chosen',k===i));break
    case 'create':case 'join':{
      const code=$('room').value
      if(action==='join'&&!/^\d{6}$/.test(code))return toast('请输入 6 位房间号')
      const value=$('nick').value.replace(/[^\p{L}\d_ -]/gu,'').trim()
      nick=prefs.nick=value||'训练家'
      prefs.face=face
      await send(action,{name:nick,avatar:face,code})
      break
    }
    case 'copy':{
      const input=document.querySelector('.invite input')
      input.select()
      try{await navigator.clipboard.writeText(link());toast('邀请链接已复制')}catch{toast(document.execCommand('copy')?'邀请链接已复制':'已选中链接，请复制分享')}
      break
    }
    case 'start':case 'again':send(action);break
    case 'pass':dialog('跳过本回合？',el('skip','确认跳过','primary'));break
    case 'skip':close();play({type:'pass'});break
    case 'leave':dialog(isSolo()?'重新开局？':'退出房间？',`<p>${!g?'将离开等待中的房间。':isSolo()?'当前单人进度将被替换。':'离开后电脑会接替你的座位。'}</p><div class="buttons">${el('close','取消')}${el('confirm','确认','primary')}</div>`);break
    case 'confirm':send('leave');break
    case 'solo':delete prefs.solo;location.href='/';break
    case 'replace':close();send('replace',{move:i});break
    case 'result':result();break
  }
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mode!=='end'){if(mode)close();else if(g){pick=[];drawBank()}}
  if(e.key==='Enter'&&e.target.id==='room')document.querySelector('[data-action=join]').click()
})
async function init(){
  const query=new URLSearchParams(location.search),code=query.get('room')
  if(!code&&query.get('demo')==='4')return practice()
  try{
    if(code&&/^\d{6}$/.test(code)){
      try{update(await api('resume',{code}));return}catch{}
    }
    if(prefs.solo){
      try{update(await api('resume',{code:prefs.solo}))}catch{}
    }
    if(!s)update(await api('solo',{name:nick,avatar:face}))
    if(code&&/^\d{6}$/.test(code)){historyURL('/?room='+code);online(code)}
  }catch(e){$('root').textContent='正在连接牌桌…';setTimeout(init,2000)}
}
init()
