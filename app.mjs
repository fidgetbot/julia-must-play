import {round,toys,tiles,preview,play,advance,turns,target,count,hasStar,door,row,col} from './game.mjs'
import {render,toy,star,julia} from './art.mjs'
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
let plan=null
const cards=game.hand.map((_,i)=>{
  const b=document.createElement('button')
  b.className='card'
  b.onclick=()=>{
    picked=picked===i?null:i
    plan=null
    chime(440+i*55)
    update()
  }
  $('hand').append(b)
  return b
})
const cells=tiles.map(tile=>{
  const b=document.createElement('button')
  b.onclick=()=>{
    plan=preview(game,picked,tile)
    chime(plan?.end===door?247:659)
    update()
  }
  $('grid').append(b)
  return b
})
$('go').onclick=()=>{
  if(!plan||!play(game,picked,plan.tile))return
  plan=null;picked=null
  chime(523,659)
  update()
}
function update(){
  const g=game,score=target-count(g.stars)
  $('stars').textContent=score+' / '+target
  $('turns').textContent=g.left+(g.left===1?' turn':' turns')+' left'
  $('pips').innerHTML='<i class="lit"></i>'.repeat(score)+'<i></i>'.repeat(target-score)
  cards.forEach((b,i)=>{
    const type=g.hand[i],card=toys[type]
    b.disabled=g.phase!=='choose'
    b.setAttribute('aria-pressed',picked===i)
    if(b.dataset.type===String(type))return
    b.dataset.type=type
    b.style.setProperty('--tint',card.tint)
    b.innerHTML='<canvas width="21" height="21"></canvas><span class="card-name">'+card.name+'</span><span class="stats">'+card.pattern+'</span><span class="drift">'+(card.drift?card.drift+' toward door':'Stays put')+'</span>'
    toy(b.firstChild.getContext('2d',{willReadFrequently:true}),type,10,10)
  })
  cells.forEach((b,i)=>{
    const option=preview(g,picked,i)
    b.disabled=!option
    b.setAttribute('aria-label','Row '+(row(i)+1)+', column '+(col(i)+1)+(hasStar(g,i)?', star':'')+
      (!option?'':option.end===door?', exits room':', collects '+option.gain+', stops at row '+(row(option.end)+1)+' column '+(col(option.end)+1)))
  })
  let msg='Collect all 10 stars in 7 turns!'
  let action='Tap a toy, then a lit square'
  let hint='Julia collects stars on her way to the toy.'
  if(g.phase==='choose' && picked===null && g.left<turns){
    msg='Pick one toy for this turn'
    action='Tap a toy, then a lit square'
    hint=toys[g.rest].name+' is resting for one turn.'
  }else if(picked!==null){
    const card=toys[g.hand[picked]]
    msg='Tap a lit square to preview her path'
    hint=card.drift?'After play: '+card.drift+' step'+(card.drift===1?'':'s')+' toward the door.':'Teddy keeps Julia right where she lands.'
    action='Stars on the path count, too!'
    if(plan){
      if(plan.end===door){
        msg='She’d walk out! Try another square.'
        action='Choose a safer route'
      }else{
        msg=card.drift?'Gold collects stars · Flag marks stop':'Teddy hugs! No walk to the door.'
        action='Play '+card.name+'   ·   +'+plan.gain+' ★'
      }
    }
  }else if(g.active){
    msg=({chase:'Chasing '+toys[g.active.type].name+'!',play:'Playtime!',drift:'Wandering toward the door…'})[g.phase]
    action='One toy per turn'
    hint=g.phase==='drift'?'No stars collected on the way to the door.':'Next turn starts when Julia stops.'
  }else if(ended()){
    msg=g.phase==='won'?'All 10 stars!':'Out of turns!'
    action='Round over'
  }
  $('status').classList.toggle('warn',plan?.end===door)
  $('status').textContent=msg
  $('go').disabled=!plan||plan.end===door
  $('go').textContent=action
  document.querySelector('footer').textContent=hint
  render(ctx('scene'),g,picked,animation,plan)
}
function popup(){
  const won=game.phase==='won',score=target-count(game.stars)
  const p=ctx('portrait')
  p.clearRect(0,0,32,32)
  julia(p,15,28,0,false,won)
  if(won)star(p,25,9)
  $('headline').textContent=ended()?(won?'Star collector!':'Out of turns!'):'How to play'
  $('details').innerHTML=ended()?
    '<p>'+score+' of '+target+' stars · '+(turns-game.left)+' turns used</p><p>'+
    (won?'Julia got them all! Can you do it in fewer turns?':'Try this room again. Look for paths that cross two or three stars at once.')+'</p>':
    '<p>Collect all 10 stars in 7 turns. Pick one toy, tap a lit square to preview, then tap Play.</p><p>Julia picks up stars along the gold path, including the toy square. Then she steps toward the door without collecting. The pink flag shows her final spot.</p><p>Red squares lead out and can’t be played. Each toy rests for one turn after use.</p>'
  $('resume').hidden=ended()
  dialog.showModal()
}
function close(){
  last=performance.now()
  dialog.close()
}
$('pause').onclick=popup
$('resume').onclick=close
function reset(layout){
  game=round(layout);picked=null;plan=null;close();update()
}
$('retry').onclick=()=>reset(game.layout)
$('reset').onclick=()=>reset()
dialog.oncancel=e=>{e.preventDefault();if(!ended())close()}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!dialog.open&&game.active)popup()
})
function frame(now){
  const dt=Math.max(0,Math.min(.25,(now-last)/1000))
  last=now
  if(!dialog.open){
    animation+=dt
    advance(game,dt,event=>{
      if(event==='star')chime(784,988)
      if(event==='drift')chime(392)
      update()
      if(ended()){
        chime(...(event==='won'?[523,659,784,1047]:[440,370,294]))
        popup()
      }
    })
    render(ctx('scene'),game,picked,animation,plan)
  }
  requestAnimationFrame(frame)
}
soundIcon()
star(ctx('star'),6,6)
update()
requestAnimationFrame(frame)
