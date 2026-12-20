import test from 'node:test'
import assert from 'node:assert/strict'
import {round,advance,place,legal,tiles,toys,door,distance,origin} from './game.mjs'

function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
test('no timer before placing; two of each toy, no duplicates in opening hand',()=>{
  for(let i=1;i<=100;i++){
    const g=round(random(i))
    advance(g,80)
    assert.equal(g.time,0)
    assert.equal(new Set(g.hand).size,3)
    assert.deepEqual([...g.hand,...g.deck].sort(),[0,0,1,1,2,2,3,3])
    assert.equal(new Set(g.stars).size,3)
    assert(!g.stars.includes(g.at))
  }
})
test('range excludes the origin, invalid tiles and diagonals for Teddy',()=>{
  const g=round()
  g.hand[0]=0
  assert.deepEqual(tiles.filter(i=>legal(g,0,i)),[7,11,13,17])
  for(const tile of [12,6,25,-3])assert(!place(g,0,tile))
  assert.equal(g.used,0)
})
test('star time is locked in, queued toy is measured from first target',()=>{
  const g=round()
  g.hand=[3,0,1];g.stars=[0,2,4]
  assert(place(g,0,0))
  assert.equal(g.active.length,4)
  assert.equal(origin(g),0)
  assert(place(g,1,1))
  assert(!place(g,2,2))
  advance(g,4)
  assert.equal(g.phase,'playing')
  advance(g,3.99)
  assert.equal(g.at,0)
  advance(g,.01)
  assert.equal(g.phase,'walking')
  assert.equal(g.next,null)
  advance(g,1)
  assert.equal(g.at,1)
  assert.equal(g.phase,'playing')
})
test('a rescue on the threshold works; unattended Julia leaves',()=>{
  const g=round()
  g.hand=[0,0,2];g.stars=[1,3,5]
  place(g,0,7)
  advance(g,7.69)
  assert.equal(g.phase,'leaving')
  assert.equal(g.at,2)
  assert(place(g,1,7))
  advance(g,20)
  assert.equal(g.phase,'lost')
  assert.equal(g.at,door)
  assert(!place(g,2,2))
})
test('the timer wins an exact tie with departure',()=>{
  const g=round()
  Object.assign(g,{phase:'leaving',at:2,time:59.15})
  advance(g,1)
  assert.equal(g.phase,'won')
})
test('walking far to stars beats playing at random across the same deals',t=>{
  function simulate(seed,smart){
    const g=round(random(seed)),rng=random(seed+10000)
    while(g.used<8 && g.phase!=='won'){
      let best=-Infinity,chosen
      for(let s=0;s<3;s++) for(const i of tiles)if(legal(g,s,i)){
        const value=distance(g.at,i)-toys[g.hand[s]].range+
          (g.stars.includes(i)?2:0)+.05*distance(i,door)
        const score=(smart?value:0)+rng()*.01
        if(score>best){best=score;chosen=[s,i]}
      }
      assert(place(g,...chosen))
      advance(g,distance(g.at,g.active.tile)+g.active.length)
    }
    advance(g,10)
    assert(['won','lost'].includes(g.phase))
    return g.phase==='won'
  }
  let smart=0,randomWins=0
  for(let seed=1;seed<=500;seed++){
    smart+=simulate(seed,true)
    randomWins+=simulate(seed,false)
  }
  t.diagnostic('500 deals: planned '+smart+' wins; random '+randomWins+' wins')
  assert(smart>400 && randomWins<100)
})
