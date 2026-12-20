export const toys = [
  {name:'Teddy', range:1, play:5, tint:'#ffdfcf'},
  {name:'Blocks', range:2, play:4, tint:'#c9f1df'},
  {name:'Duck', range:3, play:3, tint:'#fff0ab'},
  {name:'Ball', range:4, play:2, tint:'#dcd6ff'}
]
export const size = 5, duration = 60, bonus = 2, door = -3
export const tiles = Array.from({length:size*size}, (_,i)=>i)
export const col = i => (i+size)%size
export const row = i => Math.floor(i/size)
export const distance = (a,b) => Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b))
export function step(a,b) {
  return col(a)===col(b) ? a+size*Math.sign(b-a) : a+Math.sign(col(b)-col(a))
}
function shuffle(a,rng) {
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
function stars(g,exclude){
  return shuffle(tiles.filter(i=>i!==exclude && i!==g.at && i!==g.active?.tile),g.rng).slice(0,3)
}
export function round(rng=Math.random) {
  const deck=shuffle([0,1,2,3],rng).concat(shuffle([0,1,2,3],rng))
  const g={rng,deck,hand:deck.splice(0,3),at:12,phase:'ready',time:0,elapsed:0,
    active:null,next:null,bonusCount:0,used:0}
  g.stars=stars(g,12)
  return g
}
export const origin = g=>g.active?.tile ?? g.at
export function legal(g,slot,tile){
  const card=toys[g.hand[slot]]
  const d=distance(origin(g),tile)
  return !!card && !g.next && !['won','lost'].includes(g.phase)
    && tiles.includes(tile) && d>0 && d<=card.range
}
function start(g,toy) {
  g.active=toy
  g.phase='walking'
  g.elapsed=0
}
export function place(g,slot,tile){
  if(!legal(g,slot,tile)) return false
  const type=g.hand[slot], star=g.stars.includes(tile)
  const toy={type,tile,star,length:toys[type].play+(star?bonus:0)}
  g.used++
  if(star) g.bonusCount++
  g.hand[slot]=g.deck.shift()??null
  g.stars=stars(g,tile)
  if(g.active) g.next=toy
  else start(g,toy)
  return true
}
export function interval(g){
  return g.phase==='playing'?g.active.length:g.phase==='leaving' ? 0.85 : 1
}
export function advance(g,dt,emit=()=>{}){
  while(dt>0 && ['walking','playing','leaving'].includes(g.phase)){
    const length=interval(g)
    const delta=Math.min(dt,length-g.elapsed,duration-g.time)
    g.elapsed+=delta
    g.time+=delta
    dt-=delta
    if(g.time>=duration-1e-8){ g.phase='won'; emit('won'); break }
    if(g.elapsed<length-1e-8) break
    g.elapsed=0
    if(g.phase==='playing'){
      g.active=null
      if(g.next){ start(g,g.next); g.next=null; emit('walking') }
      else { g.phase='leaving'; emit('leaving') }
    } else {
      g.at=step(g.at,g.active?.tile??door)
      if(g.at===door){g.phase='lost';emit('lost')}
      else if(g.at===g.active?.tile){g.phase='playing';emit('playing')}
      else emit('step')
    }
  }
}
