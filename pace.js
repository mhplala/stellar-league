import {newGame,act,botMove,roundLimit,targetScore,total} from './public/game.js'
import assert from 'node:assert/strict'

// Identical seeds make edits to the game economy easy to compare.
function shuffleSeed(seed){
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}
const count=Number(process.argv[2]||1000)
assert.ok(Number.isSafeInteger(count)&&count>=1,'请指定正整数局数')
for(const [seats,opening] of [[2,false],[3,false],[4,false],[2,true]]){
  let within=0,short=0,scoreEnds=0,limit=0,winnerCards=0,legends=0,legendWins=0
  const rounds=[],wins=Array(seats).fill(0)
  for(let j=0;j<count;j++){
    const random=shuffleSeed(0x4f5abc37+Math.imul(j,0x9e3779b9))
    const game=newGame(Array.from({length:seats},()=>({bot:true})),opening,random)
    while(!game.winners)act(game,game.turn,botMove(game))
    const {players,winners,round}=game
    rounds.push(round)
    if(round>=24&&round<=30)within++
    if(round<24)short++
    if(round===roundLimit)limit++
    if(players.some(p=>p.score>=targetScore))scoreEnds++
    if(players.some(p=>p.caught.some(c=>c.t===4)))legends++
    for(const i of winners){
      const weight=1/winners.length
      wins[i]+=weight
      winnerCards+=weight*players[i].caught.length
      if(players[i].caught.some(c=>c.t===4))legendWins+=weight
    }
  }
  rounds.sort((a,b)=>a-b)
  const avg=v=>+(v/count).toFixed(3)
  const pct=v=>+(100*v/count).toFixed(2)
  console.log(JSON.stringify({seats,opening,count,mean:avg(total(rounds)),p10median90:[.1,.5,.9].map(q=>rounds[Math.floor(q*count)]),
    inRangePct:pct(within),early:short,late:count-within-short,limit,scoreEnds,winnerCards:avg(winnerCards),
    legendGamePct:pct(legends),legendWinnerPct:pct(legendWins),seatWinPct:wins.map(pct)}))
  if(count>=500){
    assert.ok(within/count>.90,'24–30 轮内结束的对局比例过低')
    assert.ok(scoreEnds/count>.99,'过多对局在达到目标分之前结束')
  }
}
