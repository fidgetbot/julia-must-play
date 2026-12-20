import {col,row,door,step,origin,interval,legal,tiles} from './game.mjs'

const ink='#482944', wood='#a2574e', cream='#fff5d4'
const palette={
  x:ink,b:'#7c4138',h:'#a75838',l:'#d87c42',s:'#ffb583',f:'#ffdaab',p:'#ff8b85',
  r:'#dd435d',R:'#ff6976',P:'#ffabc2',y:'#f29a32',Y:'#ffcf43',w:cream,W:'#ffffff',
  g:'#378f88',G:'#6eddb5',a:'#526cca',A:'#84cafa',o:'#c97942',O:'#eda359',n:'#855487'
}
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
}
function sprite(c,lines,x,y){
  lines.forEach((line,j)=>{
    for(let i=0;i<line.length;i++){
      const color=palette[line[i]]
      if(color)rect(c,x+i,y+j,1,1,color)
    }
  })
}
const hair=[
 '...xxx.........xxx...',
 '..xlhhxx.....xxhhlx..',
 '.xlhhbbrxxxxx rbhhlx.',
 '.xhhbrRrhhhhh rRrbhhx.',
 '.xbbxPrhhllhhhrP xbbx.',
 '..xxbhhhlhhhhhbbxx..',
 '...xhhhhhbhhhhhhbx...',
 '...xhhbbffbhbbhhbx...',
 '...xbbfffffff fbbbx...',
 '..xsbfWxfffffWxfbsx..',
 '..xsffxxfffffxxffsx..',
 '...xfppfffbfffppfx...',
 '....xsfffxrxffffx....',
 '.....xxsfffffsxx.....'
].map(s=>s.replaceAll(' ',''))
const body=[
 '......xwYwwwYwx......',
 '.....xwwYYYYYwwx.....',
 '....xsswyYwYYwssx....',
 '....xffxyYwYyx ffx....',
 '.....xxxyyyyYxxx.....',
 '.......xRRRRRx.......',
 '.......xPPxPPx.......',
 '.......xwwxwwx.......',
 '......xrrxxxrrx......',
 '......xxx...xxx......'
].map(s=>s.replaceAll(' ',''))
export function julia(c,x,y,walk=0,blink=false,happy=false){
  x-=10;y-=23
  sprite(c,hair,x,y)
  sprite(c,body,x,y+14)
  if(blink||happy){
    for(const i of [6,13]){
      rect(c,x+i,y+9,2,2,palette.f)
      rect(c,x+i,y+10,2,1,ink)
      if(happy)rect(c,x+i,y+9,1,1,ink)
    }
  }
  if(walk) {
    const a=x+(walk>0?6:11)
    rect(c,a,y+21,4,2,ink);rect(c,a,y+21,3,1,palette.r)
    rect(c,a,y+23,3,1,ink)
  }
}
const icons=[
 [
 '...xxx.....xxx...',
 '..xOOOxxxxxOOOx..',
 '.xOwOoooooooOOOx.',
 '.xOooOOOOOOOooOx.',
 '..xoOOwwOOOOOox..',
 '..xoOOOOOOOOOox..',
 '..xoOxOOOOOxOox..',
 '..xoOOOfffOOOox..',
 '...xooOfxbfOox...',
 '..xOxxxfffxxxOx..',
 '.xOOoxrRrRrxoOOx.',
 '.xOoxOfffffOx oOx.',
 '..xxxOfffffOxxx..',
 '.xOOOxofffoxOOOx.',
 '.xOwwOxoooxOwwOx.',
 '.xoOOoxxxxoOOOox.',
 '..xxxx.....xxxx..'
 ],
 [
 '......xxxxx......',
 '.....xRRRRrx.....',
 '....xRPPPRrrx....',
 '....xRRRRRrrx....',
 '....xRwwwRrrx....',
 '....xRRwRRrrx....',
 '....xRwwwRrrx....',
 '....xxxxxxxxx....',
 '..xxxxxxx xxxxxxx.',
 '.xYYYYYyxxGGGGGgx',
 'xYwwwYyyxGWWWGggx',
 'xYYYYYyyxGGGGGggx',
 'xYwywYyyxGgwgGggx',
 'xYwwwYyyxGwwwGggx',
 'xYYYYYyyxGGGGGggx',
 'xxxxxxxxxxxxxxxxx'
 ],
 [
 '....xx...........',
 '...xYYxxx........',
 '..xYwwYYYx.......',
 '.xYwYYYYYYx......',
 '.xYYYYYxYYx......',
 '.xYYYYYxYYxxxx...',
 '.xYYYppYYyOOOox..',
 '..xYYYYYYyooox...',
 '...xYYYYYxxxx..xx',
 '..xYYYYYYYYYxxxYx',
 '.xYYYYwwYYYYYYYyx',
 '.xYYwYYYYYYyYYyx.',
 '.xYYYyyyyyyYYYyx.',
 '..xyYYYYYYYYyyx..',
 '...xyyyyyyyyyx...',
 '....xxxxxxxxx....'
 ],
 [
 '......xxxxx......',
 '....xxwwRRRxx....',
 '...xAAwwwRRRRx...',
 '..xAAAAwwRRRRRx..',
 '.xAWWAAAwwRRRRrx.',
 '.xAWAAAAAwwRRRrx.',
 'xAAAAAAAwwwwRrrrx',
 'xaAAAAAwwYYYwrrrx',
 'xaaaaawwYYYYYwrrx',
 'xwwwwwwYYYYYYywwx',
 'xGGGwwwYYYYYyywwx',
 '.xGGGwwwYYyyywwx.',
 '.xgGGGwwyyyywwax.',
 '..xggGGwwwwwaax..',
 '...xggggwaaaax...',
 '....xxgggaaxx....',
 '......xxxxx......'
 ]
].map(icon=>icon.map(s=>s.replaceAll(' ','')))
export function toy(c,id,x,y){ sprite(c,icons[id],x-8,y-8) }
export function star(c,x,y){
  sprite(c,[
    '......b......','.....bYb.....','.....bYb.....','....bYwYb....',
    'bbbbYwwYYbbbb','bYYYYwYYYYYYb','.bYYYYYYYYYb.','..bYYYYYYYb..',
    '...bYYYYYb...','..bYYYyYYYb..','..bYyb.byyb..','..byb...byb..','..bb.....bb..'
  ],x-6,y-6)
}
export function sun(c){
  sprite(c,[
    '........Y........','...Y....Y....Y...','....Y.......Y....','.......yyy.......',
    '....yyYwwwYyy....','...yYwYYYYYYYy...','...yYYYYYYYYYy...','...yYYxYYYxYYy...',
    'YY.yYYxYYYxYYy.YY','...yYpYYYYYpYy...','...yYYYxxxYYYy...','...yyYYYYYYYyy...',
    '....yyyYYYyyy....','.......yyy.......','....Y.......Y....','...Y....Y....Y...','........Y........'
  ],0,0)
}
function sparkle(c,x,y,color){
  rect(c,x-1,y,3,1,color);rect(c,x,y-2,1,5,color)
}
function room(){
  const canvas=document.createElement('canvas')
  canvas.width=180;canvas.height=200
  const c=canvas.getContext('2d',{willReadFrequently:true}),r=(...args)=>rect(c,...args)
  r(0,4,180,192,ink);r(4,0,172,200,ink);r(2,2,176,196,ink)
  r(3,3,174,39,'#ffca98')
  for(let x=4;x<177;x+=8){
    r(x,3,4,35,'#ffdaab')
    for(let y=8;y<35;y+=12) sparkle(c,x+1,y+(x%16?2:0),'#ffefbd')
  }
  r(3,35,174,5,wood);r(3,36,174,2,'#ef9463')
  r(3,40,174,156,'#ed9964')
  for(let y=40;y<196;y+=12){
    r(3,y,174,1,'#c17757');r(3,y+1,174,1,'#ffc082')
    for(let x=3+(y%24?32:6)+(y%36)*.5;x<177;x+=47){
      r(x,y,1,12,'#cd8058')
      if(x<169) r(x+2,y+3,5,1,'#ffb378')
    }
    for(let x=7;x<170;x+=29)r(x,y+7,7,1,'#e58a5d')
  }
  // Window, clouds and gathered curtains
  r(14,5,40,28,wood);r(15,6,38,26,cream);r(17,8,34,22,'#82d1eb')
  r(17,17,34,12,'#bce8e5')
  r(19,14,12,3,'white');r(22,12,5,2,'white');r(39,19,11,3,cream);r(42,17,5,2,cream)
  for(let x=17;x<51;x++){
    const y=Math.round(24+2*Math.cos(x*.27))
    r(x,y,1,30-y,'#78bd77')
  }
  r(33,7,2,24,cream);r(16,18,35,1,cream)
  r(11,31,46,3,wood);r(11,31,46,2,cream)
  for(let j=0;j<25;j++){
    let w=Math.floor(4+Math.abs(j-15)*.48)
    for(const x of [12,56-w]){
      r(x,5+j,w,1,'#ca5a60');r(x+1,5+j,w-2,1,'#ff8781');r(x+2,5+j,1,1,'#ffc3a1')
    }
  }
  r(10,4,48,2,wood);r(11,19,6,2,'#ffcd53');r(51,19,6,2,'#ffcd53')
  // Door frame, light from the hall and a dark open doorway
  r(72,4,36,37,wood);r(74,5,32,35,cream);r(76,7,28,33,'#774355')
  r(77,8,26,32,'#503550');r(79,11,22,29,'#392742')
  r(79,35,22,5,'#664563');r(76,40,28,2,'#ffcb89')
  for(let x=0;x<7;x++)r(87+x,13+Math.abs(3-x),1,2,'#ffcb89')
  // Framed rainbow
  r(114,7,20,17,wood);r(115,8,18,15,cream)
  for(let x=-7;x<=7;x++) for(let y=-7;y<=0;y++){
    const band=Math.floor(Math.hypot(x,y))
    if(band<8 && band>=3)r(124+x,19+y,1,1,['#8a75c0','#5dbab0','#ffdb61','#ff9955','#eb6570'][band-3])
  }
  // Tiny shelf with books, sleepy rabbit and a trailing plant
  r(139,26,35,3,wood);r(139,26,35,1,'#ffe396')
  for(let i=0;i<4;i++){
    let h=8+(i%3)*2, x=140+i*3
    r(x,26-h,3,h,[ink,'#da5361','#559a98','#f9ab43'][i]);r(x,28-h,2,1,cream)
  }
  sprite(c,['.xx..xx.','.xwxxwx.','.xwxxwx.','xwwwwwwx','xwxwwxwx','xwpwwpwx','.xwwwwx.','.xwwwwx.','.xxxxxx.'],153,17)
  for(const [x,y] of [[164,12],[167,15],[169,10],[171,14],[165,16],[172,17],[173,21],[173,25],[172,29]]){
    r(x,y,3,4,'#438570');r(x,y,2,2,'#85c975')
  }
  r(164,19,8,7,'#b55c4e');r(163,18,10,3,'#f18d5c');r(165,21,4,4,'#ffaf75')
  // Tufted play mat
  r(15,42,150,149,'#aa6252')
  for(let y=44;y<188;y+=4){
    r(11,y,158,2,'#9b6253');r(11,y-1,158,2,'#fff3bd')
  }
  r(15,41,150,148,'#326364');r(16,42,148,146,'#51a29c')
  r(18,43,144,144,'#ffedb0')
  for(let i=0;i<144;i+=4){
    r(18+i,43,2,1,'#fca875');r(18+i,186,2,1,'#fca875')
    r(18,43+i,1,2,'#fca875');r(161,43+i,1,2,'#fca875')
  }
  for(const i of tiles){
    const x=20+28*col(i),y=45+28*row(i)
    r(x,y,28,28,i%2?'#8cd6be':'#a3e2c7')
    r(x+3,y+3,2,1,'#ffffff4a');r(x+5,y+4,1,1,'#ffffff4a')
    r(x+22,y+24,3,1,'#388d812b');r(x+23,y+23,1,1,'#388d812b')
  }
  return canvas
}
const background=room()
const X=i=>34+col(i)*28,Y=i=>59+row(i)*28
function shadow(c,x,y){
  rect(c,x-8,y,17,3,'#40747270')
  rect(c,x-6,y-1,13,1,'#40747270')
}
export function render(c,g,slot,t){
  c.drawImage(background,0,0)
  const active=g.active?.tile,queued=g.next?.tile
  const bounce=Math.floor(Math.sin(t*4)*1.2)
  if(slot!==null){
    for(const i of tiles){
      const x=X(i)-14,y=Y(i)-14
      if(legal(g,slot,i)){
        rect(c,x+1,y+1,26,26,'#fff9b8a8')
        for(const dx of [1,22])for(const dy of [1,22]){
          rect(c,x+dx,y+(dy===1?1:26),5,1,'#fffde1')
          rect(c,x+(dx===1?1:26),y+dy,1,5,'#fffde1')
        }
      }else if(i!==origin(g))rect(c,x,y,28,28,'#30476449')
    }
  }
  for(const i of g.stars){
    if(i===active||i===queued)continue
    const x=X(i),y=Y(i)
    if(i===g.at){sparkle(c,x+11,y-8+bounce,'#fff165');continue}
    star(c,x,y+bounce)
    if(Math.sin(t*5+i)>0)sparkle(c,x+8,y-6,cream)
  }
  for(const item of [g.active,g.next]){
    if(!item || (item===g.active && g.phase==='playing'))continue
    const x=X(item.tile),y=Y(item.tile)
    shadow(c,x,y+7);toy(c,item.type,x,y-1)
    if(item.star)sparkle(c,x+8,y-9,'#fff')
    if(item===g.next)rect(c,x-4,y+11,9,1,ink)
  }
  const moving=['walking','leaving'].includes(g.phase)
  const next=moving?step(g.at,active??door):g.at
  const f=moving?Math.min(g.elapsed/interval(g)*1.25,1):0
  let x=Math.round(X(g.at)+(X(next)-X(g.at))*f),y=Math.round(Y(g.at)+(Y(next)-Y(g.at))*f)
  shadow(c,x,y+10)
  const playing=g.phase==='playing'
  const hop=moving?Math.abs(Math.sin(f*Math.PI*2))*3:playing?Math.abs(Math.sin(t*7))*2:Math.sin(t*3)*.7
  julia(c,x,Math.round(y+11-hop),moving?(f>.5?1:-1):0,t%3.4<.14,playing)
  if(playing){
    toy(c,g.active.type,x+7,y+5+bounce)
    rect(c,x-11,y-16,23,4,ink);rect(c,x-10,y-15,Math.ceil(21*(1-g.elapsed/interval(g))),2,'#ffdd63')
    sprite(c,['.rr.rr.','rPRRRRr','rRRRRRr','.rRRRr.','..rRr..','...r...'],x-13,y-23+bounce)
  }
  if(g.phase==='leaving'){
    rect(c,x-1,y-22+bounce,3,6,'#d33350');rect(c,x-1,y-15+bounce,3,2,'#d33350')
  }
}
