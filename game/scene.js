(function () {
  const canvas=document.querySelector('#play');let ctx=canvas.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let step=42
  const X=x=>400+56*x,Y=y=>65+step*y
  const spr={},sources={cat:'cast/sleep',awake:'cast/yawn',mint:'props/mint',door:'props/gate',till:'props/shop',spring:'snail/spring',cup:'snail/cup',plain:'snail/plain',berry:'props/berry',fruit:'props/cup',tin:'props/tin'}
  const ready=Promise.all(Object.entries(sources).map(([name,path])=>{
    const img=spr[name]=new Image()
    img.src='assets/gen/'+path+'.png'
    return img.decode()
  }))
  const colors=getComputedStyle(document.documentElement),tone=k=>colors.getPropertyValue('--'+k).trim()
  const glow=tone('glow'),ink=tone('ink'),cream=tone('cream')
  function image(name,x,y,w,flip=false,stretch=1){
    const img=spr[name],h=Math.round(w*img.height/img.width*stretch)
    ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1)
    ctx.drawImage(img,Math.round(-w/2),-h,w,h)
    ctx.restore()
  }
  function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function oval(x,y,w,h,c,outline=0){
    ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
    if(outline){ctx.strokeStyle=c;ctx.lineWidth=outline;ctx.stroke()}
    else{ctx.fillStyle=c;ctx.fill()}
  }
  function shine(x,y,r,c){
    const grad=ctx.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,c);grad.addColorStop(1,'transparent')
    box(x-r,y-r,r*2,r*2,grad)
  }
  function star(x,y,r,c){box(x-1.5,y-r,3,2*r,c);box(x-r,y-1.5,r*2,3,c)}
  const rnd=n=>Math.abs(Math.sin(n*12.429+71.4)*9871)%1
  let zone=0
  const tiles=[
    ['#b1939c','#bda69f','#a393a4','#9d8e9c','#c3a695','#a79da7'],
    ['#7295a3','#71889a','#83afab','#8a9eb4','#659798','#7696b9'],
    ['#937697','#ac6f7c','#957594','#876490','#9a7b83','#a07b89']
  ]
  function ledge(cx,cy,cols,rows,seed){
    const size=36,dy=28,x=cx-cols*size/2,y=cy-rows*dy/2,b=y+rows*dy,w=size*cols
    oval(cx,b+21,w*.56,22,'#0718349e')
    box(x-4,y+3,w+8,rows*dy+16,ink)
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
      const ix=x+i*size,iy=y+j*dy,k=seed+13*i+211*j
      const stone=tiles[zone][Math.floor(rnd(k)*6)]
      if(j===rows-1){
        box(ix,b,size,16,'#3c385c');box(ix+1,b,size-3,13,'#60557a');box(ix+3,b,6,11,'#766087')
        if(rnd(k+3)>.35) {box(ix,b+8,8,7,'#494161');box(ix+18,b+16,14,3,'#7cc6c650')}
      }
      box(ix,iy,size,dy,'#54486c');box(ix+1,iy+1,size-2,dy-2,stone)
      box(ix+1,iy+1,size-3,3,'#ead0ad');box(ix+1,iy+4,3,dy-7,'#d7bda7')
      box(ix+5,iy+dy-4,size-5,3,'#756281')
      if(rnd(k*13)<.45){
        box(ix+4,iy+5,9,2,'#fce1bb8c');box(ix+12,iy+7,7,2,'#fce1bb80')
        box(ix+31,iy+16,4,3,'#795f7c')
      }
      if(rnd(k*29)<.2){for(let a=0;a<6;a++)box(ix+22+Math.floor(a/2)*3,iy+a*3,3,4,'#655672')}
      if(j===rows-1 && rnd(k+2)<.46){
        for(let a=0;a<8;a++){
          const u=ix+a*4,h=5+Math.floor(7*rnd(k+a)+10*rnd(k+5*a))
          box(u,b-4,6,h+4,'#193649');box(u,b-5,6,h,'#34684b');box(u,b-7,5,5,'#83a634')
          if(a%3===0)box(u,b-8,4,4,'#bfd84a')
        }
      }
    }
    box(x+1,y+2,w-2,rows*dy-2,'#45326422')
  }
  function drop(x,y,t) {
    const off=Math.sin(t*3+x)*3
    y+=off
    shine(x,y,33,'#2dffe3b0')
    oval(x,y,9,12,ink);oval(x,y,7,10,glow)
    box(x-4,y-7,5,6,'#faffde');box(x,y+4,5,3,'#17b9b3')
    star(x+12,y-10,4,cream)
  }
  const memo=new Map()
  function tail(s,t){
    const sign=s.tail,turn=s.wobble?(8-s.wobble)/8:0
    const flick=reduced.matches?0:Math.round(Math.sin(turn*16)*13)
    const rndN=(i,j)=>rnd(i*17+j*61)
    const key=[step,sign,flick].join('/')
    let layer=memo.get(key)
    if(layer){ctx.drawImage(layer,0,0);return}
    layer=document.createElement('canvas');layer.width=800;layer.height=canvas.height
    if(memo.size>10)memo.clear()
    memo.set(key,layer)
    const dest=ctx;ctx=layer.getContext('2d')
    const pos=i=>{
      const u=i/100, a=1-u, k=3*a*a*u,l=3*a*u*u
      const x=400+sign*(a*a*a*53+k*405+l*241+u*u*u*(279+flick))
      const y=(a*a*a)*Y(6.8)+k*Y(7.4)+l*Y(3.9)+u*u*u*Y(2)
      return [x,y]
    }
    const r=i=>Math.min(38-i*.071+Math.sin(i*.07)*3,Math.sqrt(Math.max(0,1-Math.max(0,(i-93)/7)**2))*32)
    for(let i=0;i<=100;i++){
      const [x,y]=pos(i)
      oval(x,y+7,r(i)+1,Math.min(r(i)+1,Math.max(6,y-Y(2)+8)),'#1b1831')
    }
    const palette=[['#9e3d33','#cf512b','#eb6c29','#f88a34','#ffb143','#ffd16c'],['#763040','#983835','#af3b28','#bb4332','#ca5635','#e16c41'],['#ce7946','#eea45c','#ffc878','#ffe5a6','#fff1c5','#fffddd']]
    for(let i=0;i<=100;i+=.5){
      const [x,y]=pos(i),[xx,yy]=pos(i+.4)
      const stride=Math.hypot(xx-x,yy-y)
      for(let j=-r(i);j<=r(i);j+=2){
        const f=j/r(i),n=rndN(i|0,j|0)
        const band=(i+1.6*Math.sin(j*.11)+n*1.2+1.4*Math.abs(f))%14
        const colors=palette[i+Math.sin(j*.1)*.9+n*1.4>91?2:band<4+1.5*Math.cos(j*.23)?1:0]
        const shine=Math.round(Math.max(0,Math.min(5,4.1-3*Math.pow(f+.2,2)+n*.78-.55)))
        const px=x+((y-yy)/stride)*j*sign,py=y+((xx-x)/stride)*j*sign
        box(2*Math.round(px/2)-2,2*Math.round(py/2)-2,5,5,colors[shine])
      }
    }
    ctx=dest;ctx.drawImage(layer,0,0)
  }
  function lamp(x,y,on){
    const glass=on?glow:'#ffc640'
    shine(x,y,60,on?'#35ffc98a':'#ffab18de')
    oval(x,y+21,24,8,ink)
    box(x-18,y-21,36,43,ink);box(x-13,y-16,26,32,on?'#126263':'#b24e31')
    box(x-10,y-13,20,25,glass);box(x-16,y-1,32,3,'#422853')
    box(x-6,y-10,6,19,'#fffee5');box(x-23,y-22,46,7,ink);box(x-15,y-24,30,5,'#df8558')
    box(x-6,y-30,12,7,ink);box(x-13,y+17,26,4,glass)
    if(!on) {for(let i=0;i<4;i++)box(x-12+i*3,y-53+i*4,24-i*6,5,cream)}
    else star(x+21,y-24,7,glow)
  }
  function can(x,y,i) {
    const base=['#4b6488','#ec7963','#51879b'][i%3]
    box(x-26,y-40,52,45,ink);box(x-22,y-36,44,37,base)
    box(x-21,y-21,42,5,'#ffe295');box(x-16,y-30,6,26,'#ffeaad7d')
    box(x-23,y-5,46,5,'#c4ccca');box(x-23,y-6,46,2,'#5d516d')
    oval(x,y-39,27,10,ink);oval(x,y-39,23,6,'#f7dbab');oval(x,y-39,16,4,'#98848b')
    box(x-8,y-43,12,5,cream)
  }
  function cap(x,y,at,dir){
    oval(x,y+5,23,8,'#121c3e99')
    ctx.save();ctx.translate(x,y-16);ctx.rotate(reduced.matches?0:dir*at*.77)
    for(let i=0;i<12;i++){
      ctx.rotate(Math.PI/6);box(-6,-23,12,10,ink);box(-4,-20,8,9,'#f56046')
    }
    oval(0,0,17,17,'#e6433e');oval(0,0,12,12,'#ffc164',3)
    box(-9,-3,18,6,'#fff0bc')
    ctx.restore()
  }
  function props(s,t,portrait){
    if(zone===1){
      for(let d of [-1,1]){
        const x=X(5*d)+d*52
        can(x,Y(2)+21,1);can(x+d*45,Y(2)+21,2);can(x+d*20,Y(2)-22,0)
        can(x+d*40,Y(12)+25,1);can(x+d*37,Y(12)-17,2)
      }
    }
    if(zone===2){
      for(let d of [-1,1]){
        const x=X(5*d)+d*83
        box(x-19,Y(2)-56,38,Y(12)-Y(2)+81,'#121b3b')
        box(x-14,Y(2)-54,28,Y(12)-Y(2)+76,'#4a4668')
        box(x-12,Y(2)-54,7,Y(12)-Y(2)+76,'#897287')
        for(let n=0;n<5;n++){
          let y=Y(2+n*2.35)+16
          box(x-19,y,38,20,ink);box(x-16,y+3,32,12,'#d78753')
          for(let j=0;j<3;j++)box(x-12+j*10,y+5,6,8,'#4e3557')
        }
        box(x-21,Y(2)-56,42,18,ink)
        box(x-16,Y(2)-51,32,8,s.lit.includes(d)?glow:'#7b5062')
      }
    }
    if(s.status==='lost'||zone===2||s.ticks>1680||s.targets.length>s.lit.length){
      let locked=s.targets.length>s.lit.length
      const n=s.status==='lost'?10:locked?7:Math.max(2,Math.floor((s.ticks-1680)/32))
      const top=Y(2)-88
      for(let i=0;i<n;i++){
        box(357,top+9*i,86,10,ink);box(361,top+9*i,78,6,'#6a687c')
        box(362,top+9*i,76,2,'#adb0ad')
      }
      box(355,top+9*n,90,4,locked||s.status==='lost'?'#ff7653':glow)
    }
    for(let d of s.targets)lamp(X(5*d),Y(6)-10,s.lit.includes(d))
    if(s.cap>=0)for(let d of [-1,1]){
      if(s.cap<24)cap(X(d*(1+s.cap/6)),Y(2),s.cap,d)
      else if(s.cap>=38) {
        const k=X(1.4*d)
        for(let n=0;n<3;n++)for(let j=-2;j<=2;j++)box(k+d*(n*17-Math.abs(j)*5),Y(2)+j*5,6,5,'#ff8851')
      }
    }
    if(s.drip>0&&s.drip<=22){
      let x=X(5*s.gap),y=Y(8)-36-(s.drip-1)*7
      shine(x,y,49,'#7ceeffbf')
      oval(x,y,14,17,ink);oval(x,y,10,13,'#62dfff')
      box(x-7,y-8,5,8,'white');box(x-2,y-33,4,18,'#d5f8ff')
      box(x+23,y-27,8,18,cream);box(x+23,y-4,8,8,cream)
    }
    if(s.remains) {
      const x=X(s.remains.x),y=Y(s.remains.y)
      for(let j=0;j<4;j++)box(x-7+j*3,y+j*7,6,6,'#cbfbe9ac')
    }
    if(s.status==='won'){
      for(let n=0;n<16;n++)star(400+(n%2?1:-1)*(33+rnd(n+89)*95),Y(2)-rnd(n)*87,3+4*rnd(n+2),n%2?glow:cream)
    }
  }
  function draw(s,time,player,face){
    const portrait=canvas.clientHeight/canvas.clientWidth>1.08
    step=portrait?56:42
    if(canvas.height!==156+12*step)canvas.height=156+12*step
    ctx.clearRect(0,0,800,canvas.height);ctx.imageSmoothingEnabled=false
    zone=Math.floor(s.room/2)
    // Water and light follow the simulated clock.
    const t=reduced.matches||s.ticks<1?0:(s.ticks-s.stepAt)/8
    for(let i=1;i<=26;i++){
      const a=(rnd(i)+t*.39)%1
      oval(24+rnd(i*3)*752,170+rnd(i*7)*444,1+17*a,1+5*a,'rgba(130,213,234,'+(.33*(1-a))+')',2)
    }
    ledge(400,Y(2),19,2,2)
    image('mint',69,Y(2)+27,103);image('mint',724,Y(2)+32,93,true)
    image('door',400,Y(2)+6,portrait?174:149)
    shine(400,Y(2)-31,70,'#ffca6b66')
    for(let i=0;i<3;i++){const w=4+i*3;box(400-w,Y(2)+4+i*4,w*2,4,'#fffbba')}
    for(let d of [-1,1]){
      const x=X(d*5),gap=d===s.gap
      ledge(x,Y(7),3,portrait?5:4,10+d)
      if(!gap){
        const L=Y(8)-18, span=step*3+35
        box(x-30,L,60,span,ink);box(x-26,L,52,span,'#265067');box(x-21,L,41,span,'#338a8e')
        for(let i=0;i<Math.floor(span/23);i++){
          box(x-23,L+i*23,48,4,'#183851');box(x-22,L+i*23+4,37,2,'#71cfbf')
          box(x-15,L+8+i*23,6,9,'#86dbc3')
          box(x-8,L+11+i*23,4,6,'#5ac4aa')
        }
        for(let i=0;i<5;i++){
          const u=L+5+(i*39+t*15)%135
          box(x+11,u,5,9,'#93ffea')
        }
        image('mint',x+d*51,Y(8)+23,76,d<0)
      }else{
        image('tin',x,Y(8)+42,122)
        const r=3*Math.sin(4*t)
        oval(x+7,Y(8)-24,37+r,15+r/2,'#ffea80',3)
        if(s.signal)for(let i=0;i<2;i++)oval(x+7,Y(8)-24,43+(7-s.signal)*4+i*8,21+(7-s.signal)*3+i*5,'#fff6ab',3)
      }
      for(let i=0;i<3;i++){
        const y=Y(5)+6-i*step*.62
        box(x-43,y,6,14,'#89f6e489');box(x+37,y,6,14,'#89f6e489')
      }
    }
    ledge(400,Y(12)-12,19,3,37)
    image('mint',65,Y(12)+41,97);image('mint',724,Y(12)+33,91,true)
    tail(s,t)
    props(s,t,portrait)
    const yawning=s.wobble||s.sweep||s.notice==='switched'&&s.y===8
    const flip=s.room>0&&s.tail===1
    const catWidth=portrait?310:283,catY=Y(8)+34
    image(yawning?'awake':'cat',400,catY,catWidth,flip,1)
    const earX=400+(flip?-1:1)*101,earY=catY-catWidth*.70
    // One hollow notch per stored sound, both light during the one-second warning.
    for(let i=0;i<2;i++){
      let on=s.wobble || s.marks>i
      let x=earX+(flip?-1:1)*i*26,y=earY-i*4
      if(on)shine(x,y,29,'#ffe47aba')
      oval(x,y,12,12,ink);oval(x,y,8,8,on?'#ffcf54':'#75738e',4)
      if(on)oval(x,y,4,4,'#fffbed')
    }
    if(s.wobble){
      for(let i=0;i<2;i++) {
        box(390+16*i,earY+1,9,24,'#fff194');box(390+16*i,earY+30,9,8,'#fff194')
      }
      const x=X(-s.tail*5)
      for(let i=0;i<9;i++) box(x-10,Y(2)+23+i*step/3,20,7,'#ffe694')
    }
    if(!yawning) {
      ctx.save();ctx.font='bold 27px monospace';ctx.fillStyle='#fff8cd';ctx.strokeStyle=ink;ctx.lineWidth=5
      ctx.translate(409,earY+32+(reduced.matches?0:Math.round(Math.sin(time*2))*3));ctx.rotate(-.23);ctx.strokeText('z',0,0);ctx.fillText('z',0,0)
      ctx.scale(1.24,1.24);ctx.strokeText('Z',12,-13);ctx.fillText('Z',12,-13);ctx.restore()
    }
    if(s.phase!=='fruit' && s.body==='plain')for(let d of [-1,1]){
      const x=X(d*3)
      shine(x,Y(12)-22,55,'#46eaf065')
      image('berry',x-14,Y(12)+8+Math.sin(t*3)*2,44)
      image('fruit',x+14,Y(12)+10-Math.sin(t*3)*2,42)
    }
    for(let [x,y] of s.dew)drop(X(x),Y(y)-5,t)
    for(let j=0;j<16;j++){
      const x=rnd(j+4)*735+35,y=60+rnd(j+137)*526
      if(Math.sin(t*2+rnd(j*59)*32)>.55)star(x,y,4,'#fbfeb49c')
    }
    const x=X(player.x),y=Y(player.y),jump=player.z||0
    const hero=s.body,w=hero==='plain'?76:87
    if(s.hit)for(let j=0;j<6;j++)star(x+Math.cos(j*1.05)*55,y-26+Math.sin(j*1.05)*33,7,'#ff927a')
    if(s.pose==='cling' && t<.77)for(let j=0;j<5;j++)oval(x+(j%2?8:-8),Y(11-j*.55),6,4,glow,3)
    if(s.guard){shine(x,y-26,74,'#48ffecb8');oval(x,y-26,51,47,glow,4)}
    if(s.status==='won')shine(x,y-33,89,'#ffed89a8')
    oval(x,y+5,32,10,'#20173682')
    if(player.morph>0){shine(x,y-28,78,'#ffda7bca');for(let i=0;i<6;i++)star(x+Math.cos(i*1.04)*50,y-31+Math.sin(i*1.04)*47,6,cream)}
    if(player.aim){
      const tx=X(s.x),ty=Y(s.y===11?8:s.y)
      oval(tx,ty,37,17,cream,4)
    }
    image(hero,x,y+5-jump,w,face<0,1+(reduced.matches?0:.012*Math.sin(time*3)))
    if(s.ticks<1 || (s.y===12&&s.x===0)){
      const h=y-85-Math.sin(t*3)*4
      for(let i=0;i<4;i++)box(x-12+i*3,h+i*4,24-i*6,5,cream)
    }
    if(s.status==='won'){
      const k=x+27
      oval(k,y+8,20,13,ink);oval(k,y+6,18,11,'#ffce84')
      for(let i=-1;i<=1;i++)oval(k+12*i,y+2*i*i,6,9,'#fff2cf')
    }
    if(s.echo)star(x+22,y-65,12,glow)
  }
  window.river={draw,ready,reduced}
})()
