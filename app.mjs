import {round,toys,tiles,place,legal,advance,duration,row,col,distance} from './game.mjs'
import {render,toy,star,sun,julia} from './art.mjs'
const $=id=>document.getElementById(id)
const ctx=id=>$(id).getContext('2d',{willReadFrequently:true})
const dialog=document.querySelector('dialog')
let game=round(), picked=null, sound=false, audio, last=performance.now(), animation=1
const ended=()=>['won','lost'].includes(game.phase)
function chime(...frequencies){
  if(!sound || !audio)return
  frequencies.forEach((frequency,i)=>{
    const start=audio.currentTime+i*.09
    const osc=audio.createOscillator(), gain=audio.createGain()
    osc.type='triangle'
    osc.frequency.value=frequency
    gain.gain.setValueAtTime(.001,start)
    gain.gain.exponentialRampToValueAtTime(.1,start+.012)
    gain.gain.exponentialRampToValueAtTime(.001,start+.22)
    osc.connect(gain).connect(audio.destination)
    osc.start(start);osc.stop(start+.24)
  })
}
function soundIcon(){
  $('sound').innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 6h3l4-4v12l-4-4H1z"/><path fill="none" stroke="currentColor" stroke-width="1.6" style="color:#fff2d4" d="'+(sound?'M10 5q3 3 0 6M12 2q6 6 0 12':'M10 6l5 5m0-5-5 5')+'"/></svg>'
  $('sound').setAttribute('aria-label',sound?'Mute':'Turn sound on')
}
$('sound').onclick=()=>{
  audio??=new AudioContext()
  audio.resume()
  sound=!sound
  soundIcon()
  chime(523,784)
}
const cards=game.hand.map((_,i)=>{
  const b=document.createElement('button')
  b.className='card'
  b.onclick=()=>{
    picked=picked===i?null:i
    chime(440+i*55)
    update()
  }
  $('hand').append(b)
  return b
})
const cells=tiles.map(tile=>{
  const b=document.createElement('button')
  b.onclick=()=>{
    if(picked===null || !place(game,picked,tile))return
    picked=null
    chime(...((game.next??game.active).star?[659,784,1047]:[523,659]))
    update()
  }
  $('grid').append(b)
  return b
})
function update(){
  const g=game
  $('count').textContent='Toys left: '+(8-g.used)
  cards.forEach((b,i)=>{
    const type=g.hand[i],card=toys[type]
    b.disabled=!card||!!g.next||ended()
    b.classList.toggle('empty',!card)
    b.setAttribute('aria-pressed',picked===i)
    if(!card){b.textContent='–';return}
    b.style.setProperty('--tint',card.tint)
    b.innerHTML='<canvas width="21" height="21"></canvas><span class="card-name">'+card.name+'</span><span class="stats">'+card.range+' step'+(card.range===1?'':'s')+' · '+card.play+'s play</span>'
    toy(b.firstChild.getContext('2d',{willReadFrequently:true}),type,10,10)
  })
  cells.forEach((b,i)=>{
    b.disabled=picked===null||!legal(g,picked,i)
    b.setAttribute('aria-label','Row '+(row(i)+1)+', column '+(col(i)+1)+(g.stars.includes(i)?', bonus star':''))
  })
  let msg='Tap a toy, then a spot on the rug!'
  if(ended())msg=g.phase==='won'?'A whole minute of giggles!':'Off on an adventure!'
  else if(picked!==null)msg=g.phase==='leaving'?'Quick! Tap a bright square!':'Tap a bright square · 1s per step'
  else if(g.next)msg=toys[g.next.type].name+' next: '+distance(g.active.tile,g.next.tile)+'s walk + '+g.next.length+'s play'
  else if(g.used===8)msg='Last toy! Will it last?'
  else if(g.phase==='leaving')msg='To the door! Quick, pick a toy!'
  else if(g.phase==='walking')msg='On her way to '+toys[g.active.type].name+'! Pick another toy.'
  else if(g.phase==='playing')msg='Pick her next toy while she plays!'
  $('status').textContent=msg
}
function popup(){
  const won=game.phase==='won'
  const p=ctx('portrait')
  p.clearRect(0,0,32,32)
  julia(p,15,28,0,false,won)
  if(won)star(p,25,9)
  $('headline').textContent=ended()?(won?'Julia’s delighted!':'Julia wandered out!'):'Playtime paused'
  $('details').innerHTML=ended()?
    '<p>'+Math.floor(game.time)+' seconds inside · '+game.bonusCount+' stars</p><p>'+
    (won?(game.used===8?'Eight toys and a whole lot of giggles.':'You even had toys to spare!'):
      game.used===8?'Try longer walks and more stars. Each step buys a second.':'Pick her next toy before she finishes playing.')+'</p>':
    '<p>Keep Julia inside for 60 seconds. When she runs out of things to do, she heads for the door.</p><p>Tap a toy, then a bright square. Each step takes 1 second. Stars add 2 seconds of play.</p><p>You have 8 toys. Set up the next one while she’s busy!</p>'
  $('resume').hidden=ended()
  $('reset').textContent=ended()?'Play again':'Start over'
  dialog.showModal()
}
function close(){
  last=performance.now()
  dialog.close()
}
$('pause').onclick=popup
$('resume').onclick=close
$('reset').onclick=()=>{
  game=round();picked=null;close();update()
}
dialog.oncancel=e=>{e.preventDefault();if(!ended())close()}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!dialog.open&&game.phase!=='ready'&&!ended())popup()
})
function frame(now){
  const dt=Math.max(0,Math.min(.25,(now-last)/1000))
  last=now
  if(!dialog.open){
    animation+=dt
    advance(game,dt,event=>{
      if(event==='playing')chime(784,988)
      if(event==='leaving')chime(392,330)
      if(ended()){
        chime(...(event==='won'?[523,659,784,1047]:[440,370,294]))
        popup()
      }
      if(event!=='step'||game.phase==='leaving')update()
    })
    const left=Math.max(0,Math.ceil(duration-game.time))
    const label=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
    if($('time').textContent!==label)$('time').textContent=label
    $('fill').style.transform='scaleX('+Math.max(0,1-game.time/duration)+')'
    render(ctx('scene'),game,picked,animation)
  }
  requestAnimationFrame(frame)
}
soundIcon()
sun(ctx('sun'));star(ctx('star'),6,6)
update()
requestAnimationFrame(frame)
