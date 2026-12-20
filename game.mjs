export const toys = [
  {name:'Teddy', pattern:'1 any way', drift:0, tint:'#ffdfcf'},
  {name:'Blocks', pattern:'2 then turn 1', drift:1, tint:'#c9f1df'},
  {name:'Duck', pattern:'Diagonal 1–3', drift:1, tint:'#fff0ab'},
  {name:'Ball', pattern:'Straight 1–4', drift:2, tint:'#dcd6ff'}
]
export const turns=7, target=10, door=-3, center=12
export const tiles=Array.from({length:25},(_,i)=>i)
export const col=i=>(i+5)%5
export const row=i=>Math.floor(i/5)
function towardDoor(i){
  if(row(i)>0)return i-5
  return i===2 ? door : i+Math.sign(2-col(i))
}
// All motion, animation and previews use the same immutable route geometry.
function route(a,b,type){
  const dx=col(b)-col(a),dy=row(b)-row(a)
  const u=Math.abs(dx),v=Math.abs(dy),n=Math.max(u,v),m=Math.min(u,v)
  if(!n||![n===1,n===2&&m===1,n<=3&&n===m,m===0][type])return null
  let path=[]
  if(type===1){
    const d=u>v?Math.sign(dx):5*Math.sign(dy)
    path=[a+d,a+2*d,b]
  }else{
    const d=Math.sign(dx)+5*Math.sign(dy)
    for(let j=1;j<=n;j++)path.push(a+d*j)
  }
  const drift=[]
  let end=b
  while(drift.length<toys[type].drift && end!==door){
    end=towardDoor(end)
    drift.push(end)
  }
  return {type,tile:b,path,drift,end,mask:path.reduce((s,i)=>s|(1<<i),0)}
}
const routes=tiles.map(a=>toys.map((_,t)=>tiles.map(b=>route(a,b,t))))
const safe=routes.map(types=>types.flat().filter(r=>r&&r.end!==door))
export const hasStar=(g,i)=>!!(g.stars&(1<<i))
export function count(mask){
  let n=0
  while(mask){mask&=mask-1;n++}
  return n
}
// Check the actual opening deal, including the one-turn cooldown. A search
// budget may reject a difficult deal but never accepts one without a solution.
export function solution(at,stars,rest,left,budget=3000){
  const visited=new Set()
  function search(a,s,off,n){
    if(!s)return []
    if(--budget<0||!n||count(s)>4*n)return null
    const key=((s*25+a)*4+off)*8+n
    if(visited.has(key))return null
    visited.add(key)
    const choices=safe[a].filter(r=>r.type!==off)
    choices.sort((x,y)=>count(y.mask&s)-count(x.mask&s))
    for(const r of choices){
      if(budget<=0)break
      const tail=search(r.end,s&~r.mask,r.type,n-1)
      if(tail)return [r,...tail]
    }
    return null
  }
  return search(at,stars,rest,left)
}
export function deal(rng=Math.random){
  const rest=Math.floor(rng()*4)
  for(let attempt=0;attempt<12;attempt++){
    const pool=tiles.filter(i=>i!==center)
    let stars=0
    for(let j=0;j<target;j++){
      const [i]=pool.splice(Math.floor(rng()*pool.length),1)
      stars|=1<<i
    }
    if(solution(center,stars,rest,turns))return {stars,rest}
  }
  // A fixed, tested fallback also bounds runtime for a degenerate RNG.
  return {stars:0b1111100000000000000011111,rest:0}
}
export function round(layout=deal()){
  return {layout,at:center,stars:layout.stars,rest:layout.rest,
    hand:[0,1,2,3].filter(t=>t!==layout.rest),left:turns,phase:'choose',
    active:null,index:0,elapsed:0}
}
export function preview(g,slot,tile){
  if(g.phase!=='choose'||!Number.isInteger(slot)||!Number.isInteger(tile))return null
  const r=routes[g.at]?.[g.hand[slot]]?.[tile]
  return r?{...r,gain:count(r.mask&g.stars)}:null
}
export function play(g,slot,tile){
  const r=preview(g,slot,tile)
  if(!r||r.end===door)return false
  g.active=r
  g.hand[slot]=g.rest
  g.rest=r.type
  g.phase='chase'
  g.left--
  g.index=g.elapsed=0
  return true
}
export const interval=g=>({chase:.245,play:.65,drift:.36})[g.phase]
export function destination(g){
  if(g.phase==='chase')return g.active.path[g.index]
  if(g.phase==='drift')return g.active.drift[g.index]
  return g.at
}
function finish(g){
  g.active=null
  g.phase=!g.stars?'won':g.left?'choose':'lost'
}
export function advance(g,dt,emit=()=>{}){
  while(dt>0&&g.active){
    const delay=interval(g),delta=Math.min(dt,delay-g.elapsed)
    g.elapsed+=delta
    dt-=delta
    if(g.elapsed<delay-1e-8)break
    g.elapsed=0
    if(g.phase==='chase'){
      g.at=destination(g)
      if(hasStar(g,g.at)){
        g.stars&=~(1<<g.at)
        emit('star')
      }
      if(++g.index===g.active.path.length)g.phase='play'
    }else if(g.phase==='play'){
      g.index=0
      if(g.active.drift.length)g.phase='drift'
      else finish(g)
    }else{
      g.at=destination(g)
      if(++g.index===g.active.drift.length)finish(g)
    }
    emit(g.phase)
  }
}
