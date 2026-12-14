import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {randomInt} from 'node:crypto'
import {networkInterfaces} from 'node:os'
import {newGame,act,botMove,view} from './public/game.js'

const rooms=new Map(),port=Number(process.env.PORT||4173)
const address=Object.values(networkInterfaces()).flat().find(a=>a.family==='IPv4'&&!a.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)&&!a.address.endsWith('.1'))?.address
const local=address?'http://'+address+':'+port:''
const fail=msg=>{throw Error(msg)}
function info(r,key){
  const me=r.keys.indexOf(key)
  if(me<0)fail('你已离开房间')
  return {code:r.code,seq:r.seq,me,players:r.players,game:r.game?view(r.game):null,
    online:r.keys.map((k,i)=>r.players[i].bot||Date.now()-r.seen[i]<12500)}
}
function changed(r){
  r.seq++
  r.updated=Date.now()
  for(const done of [...r.wait])done()
  const g=r.game
  if(g&&!g.winners&&g.players[g.turn].bot){
    const seq=r.seq
    setTimeout(()=>{
      if(seq!==r.seq)return
      act(g,g.turn,botMove(g))
      changed(r)
    },1350)
  }
}
async function api(body,req){
  let data=''
  for await (const b of req){
    data+=b
    if(data.length>3500)fail('请求过长')
  }
  const {op,key,code,name,seq,move,avatar}=JSON.parse(data)
  if(typeof key!=='string'||!/^[a-f0-9]{32}$/.test(key))fail('会话无效')
  let r=rooms.get(code)
  if(op==='create'||op==='solo'){
    if(rooms.size>=1000)fail('房间已满')
    let c
    do{c=String(randomInt(100000,1000000))}while(rooms.has(c))
    r={code:c,seq:0,keys:[],seen:[],players:[],wait:new Set()}
    rooms.set(c,r)
  }
  if(!r)fail('房间不存在或已过期')
  if(!['solo','create','join','resume','poll','play','start','leave','again','replace'].includes(op))fail('无效操作')
  let me=r.keys.indexOf(key)
  if(['join','create','solo'].includes(op)&&me<0){
    if(r.game)fail('对局已开始')
    if(r.keys.length>=4)fail('房间已满')
    const player=String(name||'').replace(/[^\p{L}\d_ -]/gu,'').trim().slice(0,8)||'训练家'+(r.keys.length+1)
    const used=r.players.map(p=>p.avatar)
    const a=[avatar,0,1,2,3].find(v=>[0,1,2,3].includes(v)&&!used.includes(v))
    me=r.keys.push(key)-1
    r.players.push({name:player,avatar:a})
    r.seen.push(Date.now())
    if(op==='solo'){
      r.keys.push(null)
      r.players.push({name:'小葵',avatar:a===1?3:1,bot:true})
      r.game=newGame(r.players,true)
    }
    changed(r)
  }
  if(me<0)fail('你已离开房间')
  const offline=Date.now()-r.seen[me]>=12500
  r.seen[me]=Date.now()
  if(op==='poll'&&seq===r.seq&&!offline){
    if(r.wait.size>=18)fail('连接过多')
    await new Promise(resolve=>{
      function done(){clearTimeout(timer);r.wait.delete(done);resolve()}
      const timer=setTimeout(done,4000)
      r.wait.add(done)
      body.on('close',done)
    })
  }
  if(['start','play','leave','replace','again'].includes(op)){
    if(r.seq!==seq)fail('局面已更新，请重试')
    if(op==='play'){
      if(!r.game)fail('对局尚未开始')
      act(r.game,me,move)
    }else if(op==='leave'&&!r.game){
      for(const a of [r.keys,r.players,r.seen])a.splice(me,1)
      changed(r)
      if(!r.keys.length)rooms.delete(code)
      return {}
    }else if(op==='replace'||op==='leave'){
      const seat=op==='leave'?me:move
      if(!r.game||!Number.isInteger(seat)||!r.players[seat]||r.players[seat].bot)fail('座位无效')
      if(op==='replace'&&(Date.now()-r.seen[seat]<30000||seat===me))fail('掉线 30 秒后可由电脑接管')
      r.players[seat].bot=r.game.players[seat].bot=true
      r.keys[seat]=null
      if(r.keys.every(k=>!k)){rooms.delete(code);r.seq++;return {}}
      changed(r)
      if(op==='leave')return {}
      return info(r,key)
    }else{
      if(me!==r.keys.findIndex(Boolean)||r.keys.length<2)fail('需要房主和至少 2 位训练家')
      if(r.game&&!r.game.winners)fail('对局进行中')
      r.game=newGame(r.players)
    }
    changed(r)
  }
  return info(r,key)
}
const types={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',webp:'image/webp',svg:'image/svg+xml'}
createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('X-Content-Type-Options','nosniff')
  if(path==='/api'){
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','application/json')
    try{
      if(req.method!=='POST'||req.headers['content-type']!=='application/json')fail('无效请求')
      const state=await api(res,req)
      if(req.headers.host==='localhost:'+port||req.headers.host==='127.0.0.1:'+port)state.local=local
      res.end(JSON.stringify(state))
    }catch(e){res.end(JSON.stringify({error:e.message.slice(0,100)}))}
    return
  }
  const file=path==='/'?'index.html':path.slice(1)
  const mime=types[file.split('.').pop()]
  try{
    if(!mime||!/^([a-z]+\/)?[a-z0-9-]+\.[a-z]+$/i.test(file))throw Error()
    const content=await readFile(new URL('public/'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':mime,'Cache-Control':mime.startsWith('image/')?'max-age=86400':'no-cache'})
    res.end(content)
  }catch{res.writeHead(404);res.end()}
}).listen(port,process.env.HOST||'0.0.0.0',()=>console.log('http://localhost:'+port,local))
setInterval(()=>{for(const [code,r] of rooms)if(Date.now()-r.updated>6*3600000)rooms.delete(code)},60000).unref()
