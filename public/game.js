export const balls = ['精灵球','超级球','高级球','甜蜜球','先机球','大师球']
export const gyms = ['烈焰道馆','潮汐道馆','翠林道馆','星月道馆']
export const names = ['焰冠狮','沧海龙','星月枭','森岳熊','赤枫猞','浪花獭','弦月鸮','青竹熊','火绒喵','小水獭','月绒球','竹叶仔','熔岩飞龙','水晶巨龟','金辉术士','霜羽凰','赤岩蜥','岩拳猿','珊瑚龙','涟漪蛙','花芽芽','茸角虫','焰尾仔','琥珀茧']
names.push(...('雷角王 雪尾仙 赤铠王 花翎王 金角鹿 双尾狐 独角将 蔷薇鸟 光斑鹿 雪绒狐 红盔虫 玫瑰啾 玉霄龙 夜翼豹 日耀鹰 浮岛鲸 青溪蛟 暗影猫 焰隼 海音豚 翠苗蛇 墨小狸 暖羽啾 飞鳍鱼 晶母后 锈甲蟹 竹刀螳 云角羊 电栗鼠 樱舞兔 枫叶狸 冰卫鹅 松果鼠 桃桃兔 小花狸 冰团鹅 碧玉龟 金鳍鲸 暮翼蝠 森翼马 炽角牛 极地熊 破浪鱼 青叶猬 顽石龟 圆圆鲸 夜绒蝠 小青驹 灯笼蜇 寄居仔 豆苗螳 棉云羊 红焰犊 小雪熊 泡泡鱼 嫩芽猬 眠树熊 杏子螈 紫绸蛾 风车鼠 天光狮 星夜狼 翠羽神 绯羽鹤 曜金龙 霜花海豹 围巾犬 梦树懒 银甲蜥 月光蛾').split(' '))
export const spriteOrder=[12,13,2,15,4,19,18,7,11,21,22,10,0,1,14,3,5,6,16,17,8,9,20,23,...Array.from({length:70},(_,i)=>i+24)]
export const levels=['三阶','二阶','一阶','稀有','传说']
export const pool=[
[12,13,2,15,0,1,14,3,24,25,26,27,36,37,38],
[4,19,18,7,5,6,16,17,28,29,30,31,40,41,42,43,48,49,50,51,52,53,54,55,60,61,62,63,64,65],
[11,21,22,10,8,9,20,23,32,33,34,35,44,45,46,47,56,57,58,59,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82],
[89,90,91,92,93],[84,85,86,87,88]]
export const classics = ['喷火龙','水箭龟','胡地','急冻鸟','火恐龙','豪力','拉普拉斯','蚊香君','喇叭芽','独角虫','小火龙','铁壳蛹']
export const titleOf=(id,retro)=>retro?classics[id%12]:names[id]
export const total=a=>a.reduce((x,y)=>x+y,0)
const five=[0,1,2,3,4]
const empty=()=>[0,0,0,0,0,0]
function mix(a,random){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
// Each row is [score, cost in colour A, B, ...]. The 3/6/7 patterns
// cycle evenly across the five bonus colours of their tier.
const patterns=[
  [[3,5,3,2],[4,5,4,3],[3,5,4,2]],
  [[1,4,3],[2,4,3,2],[1,3,3,2],[2,5,3],[1,4,2,1],[2,4,4,1]],
  [[0,2,2,1],[0,3,1],[1,3,3],[0,3,2],[0,3,1,1],[1,3,2],[0,2,2,1]],
  [[1,4,2,2]],
  [[6,5,4,3]]
]
export const bagLimit=10, targetScore=15, roundLimit=40
const bonusFor=c=>c.t===3?2:1
export function deck(t,opening,random=Math.random){
  const cards=[]
  for(let i=0;i<pool[t].length;i++){
    const bonus=(i+[0,2,1,4,2][t])%5
    const cost=[0,0,0,0,0]
    const colors=i<4?[1,2,3,4].map(n=>(n+bonus)%5):mix(five.filter(n=>n!==bonus),random)
    const [points,...fees]=patterns[t][i%patterns[t].length]
    fees.forEach((amount,j)=>cost[colors[j]]=amount)
    cards.push({id:t*100+i,art:pool[t][i],t,bonus,cost,points})
  }
  if(opening)return [...cards.slice(0,4),...mix(cards.slice(4),random)]
  const rest=mix(cards,random),front=[]
  while(front.length<4){
    const i=rest.findIndex(c=>front.every(k=>k.art!==c.art&&k.bonus!==c.bonus))
    if(i<0)break
    front.push(...rest.splice(i,1))
  }
  return [...front,...rest]
}
export function newGame(players,opening=false,random=Math.random){
  const decks=[0,1,2,3,4].map(t=>deck(t,opening,random))
  const stock=[0,0,4,5,7][players.length]
  const table=decks.map((d,t)=>d.splice(0,t<3?4:1))
  return {decks,table,bank:[stock,stock,stock,stock,stock,5],
    gyms:[[4,0,2,0,3],[0,4,3,2,0],[2,3,0,4,0],[0,0,4,2,3]].slice(0,players.length===4?4:3).map((cost,id)=>({id,cost,owner:-1})),
    players:players.map(p=>({...p,bag:empty(),bonus:empty(),score:0,caught:[],held:[]})),
    turn:0,round:1,last:false,winners:null,events:[],passes:0}
}
export function view(g){
  return {...g,decks:g.decks.map(d=>d.length)}
}
export function ancestor(c){
  const i=c.art
  const prev={0:4,1:18,2:6,3:7,4:8,5:9,6:10,7:11,12:16,13:60,14:17,15:55,16:22,17:58,18:47,19:20,39:43,64:76,65:77}
  if(i in prev)return prev[i]
  if((i>=24&&i<=31)||(i>=36&&i<=43)||(i>=52&&i<=55))return i+4
  if(i>=48&&i<=51)return i+24
  if(i>=60&&i<=63)return i+8
  return -1
}
export function price(p,c){
  const evolve=p.caught.some(k=>k.art===ancestor(c))
  const due=c.cost.map((v,i)=>Math.max(0,v-p.bonus[i]))
  if(evolve){
    for(let j=0;j<2;j++){
      const diff=due.map((v,i)=>v-p.bag[i])
      const a=Math.max(...diff)>0?diff:due
      if(!Math.max(...a))break
      due[a.indexOf(Math.max(...a))]--
    }
  }
  const pay=due.map((v,i)=>Math.min(p.bag[i],v))
  pay.push(total(due)-total(pay))
  return {due,pay,evolve,missing:Math.max(0,pay[5]-p.bag[5]),overLimit:Math.max(0,total(due)-bagLimit)}
}
export function gymAfterCatch(g,p,card){
  return g.gyms.find(h=>h.owner===-1&&h.cost.every((v,i)=>v<=p.bonus[i]+(i===card.bonus?bonusFor(card):0)))
}
function check(ok,msg='操作无效'){if(!ok)throw Error(msg)}
function transfer(g,p,delta,drop){
  const bag=p.bag.map((n,i)=>n+delta[i])
  const excess=Math.max(0,total(bag)-bagLimit)
  check(Array.isArray(drop)&&drop.length===excess,'最多保留 10 枚球，请归还多余的球')
  for(const i of drop)check(Number.isInteger(i)&&--bag[i]>=0)
  g.bank=g.bank.map((n,i)=>n+p.bag[i]-bag[i])
  p.bag=bag
}
export function act(g,index,{type,id,take,drop=[]}){
  check(!g.winners&&index===g.turn,'请等待你的回合')
  const p=g.players[index],event={type,index,round:g.round}
  if(type==='take'){
    check(Array.isArray(take)&&take.length>0&&take.length<=3&&take.every(i=>five.includes(i)&&g.bank[i]>0))
    check(new Set(take).size===take.length||(take.length===2&&take[0]===take[1]&&g.bank[take[0]]>=4),'同色取两枚时库存至少为 4')
    const delta=empty()
    for(const i of take)delta[i]++
    transfer(g,p,delta,drop)
    event.take=take
  }else if(type==='catch'||type==='hold'){
    const c=[...g.table.flat(),...p.held].find(k=>k&&k.id===id)
    check(c,'卡牌已经移动')
    const slot=g.table[c.t].indexOf(c)
    event.art=c.art
    if(type==='hold'){
      check(slot>=0&&p.held.length<3,'最多预留 3 张')
      const delta=empty()
      delta[5]=Math.min(g.bank[5],1)
      transfer(g,p,delta,drop)
      p.held.push(c)
      event.gold=delta[5]
    }else{
      const {pay,evolve,missing}=price(p,c)
      check(!missing,'精灵球不足')
      transfer(g,p,pay.map(n=>-n),[])
      const gym=gymAfterCatch(g,p,c)
      p.bonus[c.bonus]+=bonusFor(c)
      p.score+=c.points
      p.caught.push(c)
      event.points=c.points
      event.evolve=evolve
      if(slot<0)p.held.splice(p.held.indexOf(c),1)
      if(gym){gym.owner=index;p.score+=3;event.gym=gym.id}
    }
    if(slot>=0){
      const row=g.table[c.t],d=g.decks[c.t]
      let next=d.findIndex(card=>!row.some(k=>k?.art===card.art))
      row[slot]=d.length?d.splice(Math.max(next,0),1)[0]:null
    }
  }else check(type==='pass')
  g.passes=type==='pass'?g.passes+1:0
  event.drop=drop
  g.events.unshift(event)
  g.last ||= p.score>=targetScore||g.round>=roundLimit
  g.turn=(g.turn+1)%g.players.length
  if((g.last&&!g.turn)||g.passes>=g.players.length){
    const top=Math.max(...g.players.map(q=>q.score))
    const count=Math.min(...g.players.filter(q=>q.score===top).map(q=>q.caught.length))
    g.winners=g.players.flatMap((q,i)=>q.score===top&&q.caught.length===count?[i]:[])
  }else if(!g.turn)g.round++
  return event
}
export function botMove(g){
  const p=g.players[g.turn],board=g.table.flat().filter(Boolean),size=total(p.bag)
  const opts=[...board,...p.held].map(c=>{
    const {missing,due,evolve,overLimit}=price(p,c)
    const need=due.map((n,i)=>Math.max(0,n-p.bag[i]))
    const gain=c.points+(gymAfterCatch(g,p,c)?3:0)
    // Don't hoard tokens for a card that still needs more than a full bag.
    const blocked=need.reduce((v,n,i)=>v+Math.max(0,n-g.bank[i]),0)>p.bag[5]
    const wins=!missing&&p.score+gain>=targetScore
    let value=(gain+1.25+(evolve ? .4:0)+(c.t===3 ? .25:0))/(1+.7*missing)
    if(overLimit)value=0
    else if(blocked)value*=.7
    if(wins)value=100+gain
    return {c,missing,need,due,value}
  }).sort((a,b)=>b.value-a.value)
  if(!opts.length)return {type:'pass'}
  const can=opts.find(x=>!x.missing)
  if(can&&(can===opts[0]||can.c.points||size>=7||can.value>=opts[0].value*.68))return {type:'catch',id:can.c.id}
  const {need,due}=opts[0]
  const ranked=five.filter(i=>g.bank[i]).sort((a,b)=>need[b]-need[a]||p.bag[a]-p.bag[b])
  const i=ranked[0]
  const drop=()=>five.filter(k=>p.bag[k]).sort((a,b)=>p.bag[b]-due[b]-p.bag[a]+due[a]).slice(0,1)
  if((!need[i]||size>=bagLimit-1)&&g.bank[5]&&p.held.length<3){
    const target=opts.find(o=>board.includes(o.c))
    if(target)return {type:'hold',id:target.c.id,drop:size===bagLimit?drop():[]}
  }
  if(i===undefined)return can?{type:'catch',id:can.c.id}:{type:'pass'}
  const room=bagLimit-size
  const take=need[i]>=2&&g.bank[i]>=4&&room>=2?[i,i]:ranked.slice(0,Math.max(1,Math.min(3,room)))
  return {type:'take',take,drop:room?[]:drop()}
}
