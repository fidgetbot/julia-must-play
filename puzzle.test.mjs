import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,center,count,deal,door,hasStar,play,preview,round,solution,target,tiles,turns} from './game.mjs'
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const mask=(...xs)=>xs.reduce((s,i)=>s|(1<<i),0)
const start=(rest=0)=>round({stars:mask(10,11,5,0,1),rest})
test('four distinct paths and predictable return toward the doorway',()=>{
  const g=start()
  const l=preview(g,0,1)
  assert.deepEqual(l.path,[7,2,1])
  assert.deepEqual(l.drift,[2])
  assert.deepEqual(preview(g,1,0).path,[6,0])
  assert.deepEqual(preview(g,2,10).path,[11,10])
  assert.deepEqual(preview(g,2,10).drift,[5,0])
  assert.deepEqual(preview(start(3),0,6).drift,[])
  for(const tile of [12,25,null,-1,6])assert(!preview(g,2,tile))
})
test('a red exit preview cannot spend a turn; previews never mutate the room',()=>{
  const g=start(),before=structuredClone(g)
  assert.equal(preview(g,2,2).end,door)
  assert(!play(g,2,2))
  assert.deepEqual(g,before)
})
test('only chase collects; no queue or timer; the played toy rests for one turn',()=>{
  const g=start()
  advance(g,300)
  assert.equal(g.left,turns)
  assert.equal(preview(g,2,10).gain,2)
  assert(play(g,2,10))
  assert(!play(g,0,1))
  assert.equal(g.left,turns-1)
  const events=[]
  advance(g,3,e=>events.push(e))
  assert.equal(g.at,0)
  assert(hasStar(g,0)&&hasStar(g,5))
  assert.equal(events.filter(e=>e==='star').length,2)
  assert.deepEqual(g.hand,[1,2,0])
  assert(play(g,2,1))
  advance(g,3)
  assert.deepEqual(g.hand,[1,2,3])
  assert.deepEqual(round(g.layout),start())
})
test('last turn can win, no extra turns after loss',()=>{
  for(const stars of [mask(11),mask(11,5)]){
    const g=start()
    g.stars=stars;g.left=1
    play(g,2,10);advance(g,10)
    assert.equal(g.phase,stars===mask(11)?'won':'lost')
    assert.equal(g.left,0)
    assert(!play(g,0,7))
  }
})
test('preview, incremental animation and actual score agree from every square',()=>{
  for(const at of tiles)for(const rest of [0,1,2,3]){
    const g=start(rest)
    g.at=at
    let valid=0
    for(const slot of [0,1,2])for(const i of tiles){
      const p=preview(g,slot,i)
      if(!p||p.end===door)continue
      const sim=structuredClone(g)
      assert(play(sim,slot,i))
      for(let frame=0;frame<180;frame++)advance(sim,1/60)
      assert.equal(sim.at,p.end)
      assert.equal(count(g.stars)-count(sim.stars),p.gain)
      assert(!sim.active)
      valid++
    }
    assert(valid>0)
  }
})
test('500 random deals plus fallback can be solved via actual legal moves',()=>{
  const random=rng(5)
  const layouts=Array.from({length:500},()=>deal(random))
  layouts.push({stars:0b1111100000000000000011111,rest:0})
  for(const layout of layouts){
    const g=round(layout)
    assert.equal(count(g.stars),target)
    assert(!hasStar(g,center))
    const path=solution(center,g.stars,g.rest,turns)
    assert(path && path.length<=turns)
    for(const r of path){
      assert(play(g,g.hand.indexOf(r.type),r.tile))
      advance(g,3)
    }
    assert.equal(g.phase,'won')
  }
})
