import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {newGame,act,botMove,price,total,view,names} from './public/game.js'
test('90 different illustrated cards and 14 face up',()=>{
 const g=newGame([{},{}],true)
 const cards=[...g.table.flat(),...g.decks.flat()]
 assert.equal(new Set(cards.map(c=>c.art)).size,90)
 assert.equal(new Set(cards.map(c=>names[c.art])).size,90)
 assert.equal(new Set(cards.map(c=>c.id)).size,90)
 assert.deepEqual(view(g).decks,[11,26,31,4,4])
 for(const c of cards){
  assert.ok(existsSync('public/art/mon'+c.art+'.webp'))
  assert.ok(Number.isInteger(c.bonus)&&c.bonus>=0&&c.bonus<5)
  assert.ok(c.cost.every(Number.isInteger)&&total(c.cost)>=3)
 }
})
test('invalid choices are atomic and verifiable',()=>{
 const g=newGame([{},{}])
 const before=structuredClone(g)
 for(const m of [[1,{type:'pass'}],[0,{type:'take',take:[1,1,3]}],[0,{type:'take',take:[5]}],[0,{type:'catch',id:g.table[4][0].id}]]){
  assert.throws(()=>act(g,...m))
  assert.deepEqual(g,before)
 }
 act(g,0,{type:'take',take:[2,2]})
 assert.throws(()=>act(g,1,{type:'take',take:[2,2]}))
 act(g,1,{type:'hold',id:g.table[3][0].id})
 assert.equal(g.players[1].bag[5],1)
})
test('two-point evolution, double bonus and discard limit',()=>{
 const g=newGame([{},{}],true),p=g.players[0]
 p.caught=[{art:22}]
 assert.equal(total(price(p,{art:16,t:1,cost:[2,2,0,0,0]}).due),2)
 const card=g.table[3][0]
 p.bag=[2,2,2,2,2,0]
 assert.throws(()=>act(g,0,{type:'take',take:[0]}))
 p.bag=[...card.cost,0]
 act(g,0,{type:'catch',id:card.id})
 assert.equal(p.bonus[card.bonus],2)
})
test('300 bot games conserve cards and tokens and end',()=>{
 for(let i=0;i<300;i++){
  const g=newGame(Array(i%3+2).fill({}),!i),start=[...g.bank]
  while(!g.winners){
   act(g,g.turn,botMove(g))
   assert.ok(g.round<=40)
   for(const p of g.players)assert.ok(total(p.bag)<=10&&p.bag.every(v=>v>=0))
   g.bank.forEach((v,k)=>assert.ok(v>=0&&v+total(g.players.map(p=>p.bag[k]))===start[k]))
   assert.equal(g.decks.flat().length+g.table.flat().filter(Boolean).length+total(g.players.map(p=>p.held.length+p.caught.length)),90)
  }
 }
})

test('the five colour bonuses have equal supply and equal score at each tier',()=>{
  const g=newGame([{},{}])
  for(const [i,row] of g.table.entries()){
    const cards=[...row,...g.decks[i]]
    const values=Array.from({length:5},(_,k)=>cards.filter(c=>c.bonus===k).map(c=>c.points).sort())
    for(const scores of values)assert.deepEqual(scores,values[0])
  }
})
test('a 12-orb legendary needs discounts before it can fit in a bag',()=>{
  const g=newGame([{},{}],true),p=g.players[0],c=g.table[4][0]
  assert.equal(total(c.cost),12)
  assert.equal(price(p,c).overLimit,2)
  const k=c.cost.indexOf(5)
  p.bonus[k]=2
  assert.equal(price(p,c).overLimit,0)
  p.bag=[...price(p,c).due,0]
  act(g,0,{type:'catch',id:c.id})
  assert.equal(p.score,6)
  assert.equal(total(p.bag),0)
})
test('the rare double bonus can complete a gym and start the last round early',()=>{
  const g=newGame([{},{},{},{}],true),p=g.players[0],c=g.table[3][0]
  assert.equal(c.bonus,4)
  assert.equal(total(g.gyms[0].cost),9)
  p.bonus=[4,0,2,0,1,0]
  p.score=11
  p.bag=[...c.cost,0]
  const e=act(g,0,{type:'catch',id:c.id})
  assert.equal(e.gym,0)
  assert.equal(p.score,15)
  assert.equal(g.last,true)
  for(let i=1;i<4;i++){
    assert.equal(g.winners,null)
    act(g,i,{type:'pass'})
  }
  assert.deepEqual(g.winners,[0])
})
test('a four-seat full match keeps the first move and ends on points',()=>{
  let seed=123
  const g=newGame([{},{},{},{}],false,()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296))
  while(!g.winners)act(g,g.turn,botMove(g))
  assert.ok(g.players.some(p=>p.score>=15))
  assert.ok(g.events.length>80)
  assert.equal(g.events.length,g.round*4)
  assert.equal(g.events.at(-1).round,1)
})
