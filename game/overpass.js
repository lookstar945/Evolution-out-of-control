// Painting and hit testing share the same 11x11 grid. Interaction rules live in expedition.js.
window.Overpass=function(canvas,bg,assets){
 const V=window.Crossing,{at,cycle}=V,ctx=canvas.getContext('2d'),W=768,H=716
 const X=p=>64+64*(p%11),Y=p=>76+58*Math.floor(p/11)
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const atlas=assets.exp
 const rects={wing:[10,10,336,335],horn:[370,29,332,319],slug:[737,68,305,282],bloom:[1091,6,342,337],shell:[24,406,322,278],fly:[374,403,313,256],bell:[717,367,353,336],fan:[1111,368,319,338],frog:[6,752,341,302],crab:[370,741,340,309],crystal:[732,736,328,316],radio:[1092,721,347,343]}
 const ink='#161630',paper='#fff5c6',mint='#7cffe5',gold='#ffcd58',ruby='#ff627d'
 const palettes=[
 ['#223451','#406663','#689681','#87b399','#afd1a4','#375148','#84d17f'],
 ['#18294d','#2f5479','#6895af','#81b6d4','#b6eefd','#284e77','#90e8f8'],
 ['#281a45','#544369','#90749b','#a688ac','#d5a3d3','#614074','#fa80b8'],
 ['#311e3a','#834959','#ad766f','#c38e7d','#f8c48d','#753b41','#ffb451']]
 let g=ctx,zone=-1,cache='',layer=document.createElement('canvas')
 layer.width=W;layer.height=H;canvas.width=W;canvas.height=H
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function dot(x,y,w,h,c,l=0){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
  if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke()}else {g.fillStyle=c;g.fill()}
 }
 function glow(x,y,r,c){
  const a=g.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,c);a.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,a)
 }
 const wild=MigrationPaint({assets,X,Y,ink,paper,mint,gold,ruby,rect,dot,glow,sign,icon,context:()=>g})
 const bond=SymPaint({assets,X,Y,ink,paper,mint,gold,ruby,rect,dot,glow,sign,icon,ctx:()=>g})
 function icon(id,x,y,w,flip=false,hLimit=1000){
  if(bond.sprite(id,x,y,w,flip,hLimit))return
  if(wild.boxes[id]){wild.cut(id,x,y,w,flip,hLimit);return}
  const [l,t,r,b]=rects[id]||[0,0,assets[id].width,assets[id].height]
  const img=rects[id]?atlas:assets[id],h=Math.round(Math.min(hLimit,w*b/r))
  w=Math.round(h*r/b)
  g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1)
  const scale=rects[id]?img.naturalWidth/1448:1
  g.drawImage(img,l*scale,t*scale,r*scale,b*scale,Math.round(-w/2),-h,w,h);g.restore()
 }
 function thumb(el,id){
   const prev=g;el.width=112;el.height=112;g=el.getContext('2d');g.imageSmoothingEnabled=false
   icon(id,56,106,108,false,102);g=prev
 }
 function sign(s,x,y,color=paper,font=26){
   g.font='900 '+font+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle'
   g.strokeStyle=ink;g.lineWidth=7;g.lineJoin='round';g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)
 }
 function gem(x,y){
   for(let i=-5;i<6;i++){let w=4+3*(5-Math.abs(i));rect(x-w-3,y+i*4-3,w*2+6,10,ink)}
   for(let i=-5;i<6;i++){
     let w=4+3*(5-Math.abs(i))
     rect(x-w,y+i*4,2*w,4,i<-2?'#ffea73':i<1?'#ffb535':'#e46129')
     rect(x,y+i*4,w,4,i<1?'#ff9121':'#a83849')
   }
   rect(x-8,y-10,6,11,paper);rect(x-10,y-7,11,5,paper)
 }
 const random=n=>Math.abs(Math.sin(n*154.9+42)*9315)%1
 function paintTile(s,p,k){
  const pal=palettes[zone],x=X(p)-32,y=Y(p)-26
  const no=i=>i<0||s.map[i]==='_'||s.map[i]==='~'||s.map[i]==='l'
  if(k==='_'||k==='~'||k==='l'||'-vHK'.includes(k))return
  const ledge=no(at(p,2)),west=no(at(p,3)),east=no(at(p,1)),top=no(at(p,0))
  const panel=k==='#'
  rect(x-(west?3:0),y-(top?3:0),64+(east?3:0)+(west?3:0),61+(ledge?15:0),ink)
  if(ledge){
   rect(x+1,y+53,62,20,pal[1]);rect(x+4,y+61,53,9,pal[5]);rect(x+6,y+61,4,10,pal[2])
   rect(x+22,y+68,34,4,pal[0])
   if(random(p+19)<.38){
    const col=zone===0?'#58a459':pal[6]
    for(let i=0;i<7;i++){
      const u=x+5+i*5,t=6+random(p+i*22)*13
      rect(u,y+54,6,t+2,pal[0]);rect(u,y+54,5,t,col);rect(u,y+54,4,5,paper)
    }
   }
  }
  rect(x,y,64,58,pal[1]);rect(x+1,y+1,62,55,pal[2+Number(random(p*3)>0.63)])
  rect(x+2,y+2,59,3,pal[4]);rect(x+2,y+3,3,47,pal[3])
  rect(x+4,y+51,56,4,pal[1]+'88')
  if(k==='i'){
   rect(x+1,y+1,62,55,'#7ce0f1')
   for(let j=0;j<8;j++)rect(x+9+5*j,y+36-4*j,12,5,'#e6fffcbb')
   rect(x+2,y+51,61,5,'#4c91c2')
  }else for(let j=0;j<4;j++){
   let dx=x+7+random(89*p+j)*43,dy=y+8+random(31*p+j*8)*34
   rect(dx,dy,6,3,j===0?pal[4]+'88':pal[1]+'6b')
   if(!j)rect(dx+5,dy+3,6,3,pal[4]+'69')
  }
  if(top)rect(x+3,y+1,58,4,pal[4])
  if(west)rect(x+1,y+3,4,50,pal[4])
  if(east)rect(x+59,y+3,4,52,pal[5])
  if(!panel)return
  // Raised non-traversable riveted casings.
  rect(x,y-10,64,65,ink);rect(x+3,y-8,58,60,pal[0]);rect(x+4,y-8,56,49,pal[1])
  rect(x+4,y-8,56,5,pal[3]);rect(x+8,y-3,48,38,pal[0])
  for(let j=0;j<4;j++){rect(x+16,y+2+j*8,32,5,ink);rect(x+16,y+6+j*8,32,2,pal[1])}
  for(const u of [8,52])for(const v of [-3,33])rect(x+u,y+v,4,4,pal[4])
  if(random(p+2)<.28&&zone!==1)icon('mint',x+33,y+39,54,west,52)
 }
 function plates(s,p,c,t){
  const x=X(p),y=Y(p),color=c.toLowerCase()==='a'?'#50e4ff':'#ffd45d'
  const a=c.toLowerCase()==='a',on=V.gate(s,c.toUpperCase())
  if(c==='a'||c==='b'){
   dot(x,y+6,28,18,ink);dot(x,y+4,25,16,color);dot(x,y+3,21,12,'#24415d')
   sign(a?'●':'◆',x,y+2,color,23)
   if(!on)glow(x,y,37,color+'88')
  }else if(on||c==='='){
   for(const i of [-24,24]){rect(x+i-4,y-5,8,22,ink);rect(x+i-2,y-4,4,15,mint)}
  }else{
   rect(x-32,y-38,64,60,ink);rect(x-29,y-34,58,50,'#425570')
   for(let k=0;k<4;k++){rect(x-25,y-29+k*11,50,9,'#1c2a48');rect(x-25,y-29+k*11,50,2,'#93a2a9')}
   for(let i of [-29,24])rect(x+i,y-32,5,45,color)
   sign(a?'●':'◆',x,y-10,color,27)
  }
 }
 function drawObj(s,p,k,t,wind){
  if(s.field&&'GQ%vHK'.includes(k)){wild.tile(s,p,k,t);return}
  const x=X(p),y=Y(p),a=reduce.matches?0:Math.sin(t*3+p)*4
  const shadow=()=>dot(x,y+12,22,8,'#15142b82')
  if(k==='~'){
    dot(x,y+4,26,26,ink)
    for(let d=0;d<4;d++){
      const n=s.map[at(p,d)];if(!n||'_#*'.includes(n))continue
      g.save();g.translate(x,y);g.rotate(d*Math.PI/2)
      rect(-23,-34,46,36,ink);rect(-20,-32,40,33,'#266686')
      rect(-16,-32,28,33,'#26afac');rect(-12,-32,6,33,'#8bf7e7')
      rect(-22,-29,44,9,'#143e65');rect(-21,-29,42,4,mint);g.restore()
    }
    dot(x,y,17,17,'#11657a');dot(x,y,11,11,'#5ae2d4',3);dot(x-4,y-4,3,3,'#edfaff');return
  }
  if(k==='l'){dot(x,y,30,24,ink);dot(x,y-2,27,22,'#65be5d');rect(x-2,y-21,4,27,'#a6e95c');return}
  if(k==='E'){
    const yes=V.unlocked(s);shadow()
    if(yes)glow(x,y-18,64,'#ffdc69d6')
    icon(s.room===15&&!s.field?(yes?'awake':'cat'):'door',x,y+21,s.room===15&&!s.field?107:77,false,78)
    if(!yes){
     rect(x-20,y-16,40,27,ink);for(let j=0;j<3;j++)rect(x-18,y-15+j*8,36,5,'#69677a')
     rect(x-5,y-10,11,12,ruby)
    }else sign('▼',x,y-54+a,gold,20)
    return
  }
  if(k==='*'){shadow();icon('crystal',x,y+18,63,p%3===1);return}
  if(k==='X'){
    const safe=V.protectedSpore(s),tint=safe?mint:'#ff6172'
    dot(x,y+2,29,25,ink);dot(x,y+2,25,21,safe?'#126562':'#631e44')
    dot(x,y+2,24,20,tint,4)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+t*.55
      rect(x+24*Math.cos(a)-3,y+20*Math.sin(a)-2,6,6,tint)
    }
    sign(safe?'✓':'!',x,y+1,safe?mint:'#ffe6bd',25)
    return
  }
  if(k==='!'){
    if(V.protectedSpore(s)){dot(x,y+3,24,17,ink);dot(x,y+3,22,16,mint,4);sign('✓',x,y-1,mint,19);return}
    const red=wind.pulse,near=wind.part+8>=wind.period-wind.red
    const color=red?'#ff364f':near?'#ffc037':'#a14d82'
    dot(x,y+3,27,21,ink);dot(x,y+3,24,17,color,6)
    if(red||near){glow(x,y-3,47,color+'88');sign('!',x,y-6,red?paper:gold,29)}
    else for(let j=-1;j<=1;j++)dot(x+j*10,y,3,3,'#f6a8d7')
    return
  }
  if(k==='O'){
    dot(x,y,29,23,ink);dot(x,y,25,19,'#8361e2',5)
    for(let i=0;i<4;i++){let u=(reduce.matches?0:t*1.7)+1.57*i;dot(x+16*Math.cos(u),y+12*Math.sin(u),5,5,mint)}
    dot(x,y,6,6,'#fcf4da');return
  }
  if('aAbB='.includes(k)){plates(s,p,k,t);return}
  if(k==='D'){glow(x,y-8,38,'#ffce5688');shadow();gem(x,y-8+a);return}
  if(k==='f'||k==='F'||k==='+'||k==='r'||k==='c'||k==='?'){
    const id={f:'fly',F:'bell',c:'crab',r:'frog','?':['frog','fan','crab'][s.stranger]}[k]
    const color=k==='f'?'#ffc03a':k==='F'?'#ff6587':mint
    shadow();glow(x,y-12,39,color+'ad')
    if(k==='+'){
      dot(x,y-3+a,12,15,ink);dot(x,y-3+a,9,12,mint)
      rect(x-6,y-10+a,7,7,'#fff');rect(x+2,y+2+a,5,3,'#1294a7')
    }else icon(id,x,y+10+(k==='f'?a:0),k==='F'?80:k==='f'?51:58,false,67)
    if(k==='?')sign('?',x+20,y-39,gold,30)
    if(k==='F'&&s.drop===s.flyGoal)sign('✓',x+17,y-35,mint)
    return
  }
  if('123Tt'.includes(k)){
    shadow();const done=k==='t'
    if(!done)glow(x,y,44,'#ffc1538c')
    icon('radio',x,y+16,51)
    if(done)sign('✓',x,y-14,mint)
    else if(k!=='T')sign(k,x,y-11,k===String(s.next)?gold:paper,28)
  }
 }
 function backdrop(i){
  zone=i
  if(!assets.zones.complete||!assets.zones.naturalWidth)return
  const b=bg.getContext('2d');bg.width=768;bg.height=512;b.imageSmoothingEnabled=false
  b.drawImage(assets.zones,768*(i%2),512*(i>>1),768,512,0,0,768,512)
 }
 // Attachments follow the moving snail, including during jumps. Geometry uses world pixels.
 function subject(s,x,y,flip,t,moving,kind){
   const body=V.animal(s),back=flip?1:-1
   const large=s.shellType==='giant'&&body!=='slug'
   const prism=s.shellType==='prism'&&body!=='slug'
   const jet=V.combo(s,'rocket')&&body==='wing'
   if((s.shellType==='veil'&&body!=='slug')||prism||jet){
     const feather=prism?'#ff9df0':jet?'#ffcc5b':mint
     for(const side of [-1,1]){
       g.save();g.translate(x+back*9,y-16)
       g.rotate(side*(.66+Math.sin(t*(moving?21:8))*.22))
       for(let i=0;i<6;i++){
         const w=(6-i)*3
         rect(-w/2,-9-i*7,w+5,12,ink)
         rect(3-w/2,-8-i*7,w,9,feather)
         rect(2,-7-i*7,3,6,paper)
       }
       g.restore()
     }
   }
   if(jet&&kind==='glide'&&moving)for(let i=0;i<9;i++){
     const q=i/9
     rect(x+back*20+back*q*36,y-17+5*Math.sin(2*i+t*19),8-5*q,6,i%2?gold:paper)
   }
   const w=large?81:68
   const evolved=s.sym&&body!=='slug'&&(Symbiosis.idOf(s)||window.bondLook)
   if(evolved){
     const dark=s.sym.nap&&s.sym.active==='tabbyDNA'
     glow(x,y-9,49,'#a5ffbf4a')
     icon(evolved,x,y+16,large?87:78,flip,large?78:72)
     if(dark)sign('z',x+20,y-49,paper,19)
     if(!s.sym.active&&body!=='spring')icon(body,x+22,y+17,30,false,27)
   }else icon(body,x,y+14,w,flip,large?76:64)
   const u=x+back*(large?12:8),v=y-(large?24:17)
   if(large){
     for(let i=-2;i<=2;i++){
       const dy=Math.abs(i)*5
       rect(u+i*10-6,v+dy-24,14,14,ink);rect(u+i*10-4,v+dy-22,10,10,'#88b5c7')
       rect(u+i*10-3,v+dy-21,8,3,'#e5f6ec')
     }
     dot(u,v-2,8,8,ink);dot(u,v-2,5,5,gold)
   }
   if(V.has(s,'shade')&&body!=='slug'){
     dot(u,v,large?28:23,large?26:22,'#123444',5)
     dot(u,v,large?28:23,large?26:22,mint,3)
     for(let i=-1;i<=1;i++)rect(u+9*i-3,v-25+Math.abs(i)*3,7,6,i?mint:paper)
   }
   if(prism){
     for(let i=0;i<7;i++)rect(u+30*Math.cos(t+i*.897),v+28*Math.sin(t+i*.897),6,6,[mint,gold,'#fd8df5'][i%3])
   }
 }
 function waypoint(p,color,time,focus){
   const x=X(p),y=Y(p),size=26+2*Math.sin(time*8)
   dot(x,y+3,size,19,ink,7);dot(x,y+3,size,19,color,4)
   if(focus)for(const side of [-1,1])for(const up of [-1,1]){
     rect(x+side*27-5,y+up*23+1,11,4,color)
     rect(x+side*31-2,y+up*19-2,4,12,color)
   }
 }
 function render(s,now,motion,aim,trail){
   const time=reduce.matches?0:now/1000
   if(zone!==V.zone(s))backdrop(V.zone(s))
   const k=zone+'|'+s.map.join('')
   if(k!==cache){
     g=layer.getContext('2d');g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false
     s.map.forEach((ch,p)=>paintTile(s,p,ch))
     cache=k;g=ctx
   }
   g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false
   for(let i=0;i<31;i++){
     let t=(random(i)+time*.37)%1
     dot(28+random(i+5)*710,65+random(i+39)*590,25*t,7*t,'rgba(127,230,238,'+(.3*(1-t))+')',2)
   }
   g.drawImage(layer,0,0)
   if(s.event==='rain'&&!reduce.matches)for(let i=0;i<60;i++){
     let y=(random(i)*H+time*236)%H
     rect(random(5*i)*W,y,2,11,'#cef8fc76')
   }
   if(s.field)wild.paint(s,time,now,motion||{},reduce.matches)
   const wind=cycle(s)
   s.map.forEach((ch,p)=>drawObj(s,p,ch,time,wind))
   if(s.sym)bond.world(s,time,now,motion||{},reduce.matches)
   if(s.shell>=0){glow(X(s.shell),Y(s.shell),47,'#82fffaaa');icon('shell',X(s.shell),Y(s.shell)+12,54)}
   if(trail?.length)for(const p of trail)dot(X(p),Y(p),5,5,'#fff9cb')
   const a=V.aimAt(s)
   if(a.to>=0&&(aim||a.kind!=='step'&&a.kind!=='turn'&&a.kind!=='void')&&a.to!==s.pos){
    const col=a.danger?ruby:a.ok?mint:'#ffab54'
    if(a.kind==='leap'||a.kind==='glide'||aim)for(let i=1;i<10;i++){
      let u=i/10;dot(X(s.pos)*(1-u)+X(a.to)*u,Y(s.pos)*(1-u)+Y(a.to)*u-20*Math.sin(u*Math.PI),3,3,col)
    }
    if(a.slides||a.warps){
      dot(X(a.to),Y(a.to),19,13,ink,4);dot(X(a.to),Y(a.to),19,13,paper,2)
      if(a.slides&&!a.warps)for(let i=1;i<12;i++)dot(X(a.to)+(X(a.landing)-X(a.to))*i/12,Y(a.to)+(Y(a.landing)-Y(a.to))*i/12,3,3,mint)
    }
    const dest=a.landing??a.to
    waypoint(dest,col,time,!!aim)
    if('123'.includes(s.map[dest]))sign(s.map[dest],X(dest),Y(dest)-7,gold,29)
   }
   const h=motion||{},u=!reduce.matches&&h.from!=null?Math.min(1,Math.max(0,(now-h.since)/h.ms)):1
   const from=h.from??s.pos,jump=['leap','glide','tongue','ride','pounce','swim'].includes(h.kind)
   const f=jump?u:u*u*(3-2*u)
   const x=X(from)*(1-f)+X(s.pos)*f,land=Y(from)*(1-f)+Y(s.pos)*f
   const y=land-(h.kind==='ride'?83:h.kind==='swim'?6:jump?52:4)*4*u*(1-u)+2*Math.sin(time*3)
   const dx=[0,1,0,-1][s.dir],dy=[-1,0,1,0][s.dir]
   dot(x,land+11,31,10,'#101128ad')
   glow(x,y-16,46,'#ffffbf65')
   if(s.shield)dot(x,y-12,37,38,mint,4)
   subject(s,x,y,h.flip,time,u<1,h.kind)
   const flash=reduce.matches?1:Math.max(0,Math.min(1,(now-(h.burst??-500))/380))
   if(flash<1&&h.kind==='hurt'){
     g.save();g.globalAlpha=1-flash;dot(x,y-15,40+18*flash,38+15*flash,ruby,6)
     sign('−1',x+30,y-34-flash*36,ruby,27);g.restore()
   }
   if(flash<1&&h.kind==='grow')dot(x,y-8,20+28*flash,12+31*flash,'#92ffe991',3)
   if(jump&&u<1)for(let n=1;n<=4;n++){
     const q=Math.max(0,u-n*.047)
     dot(X(from)*(1-q)+X(s.pos)*q,Y(from)*(1-q)+Y(s.pos)*q-49*4*q*(1-q)+7,6-n,6-n,n%2?gold:paper)
   }
   for(let i=0;i<s.carry;i++)icon('fly',x+(i-(s.carry-1)/2)*20,y-48+Math.sin(time*4+i)*3,23)
   g.save();g.translate(x+dx*35,land-10+dy*(dy<0?55:32));g.rotate(s.dir*Math.PI/2)
   for(let i=0;i<4;i++){rect(-i*3-3,i*3-2,i*6+6,6,ink);rect(-i*3,i*3,i*6+1,4,gold)}
   g.restore()
   const v=reduce.matches?1:Math.max(0,Math.min(1,(now-(h.burst??-600))/470))
   if(v<1)for(let i=0;i<12;i++){
      const l=i*.524
      rect(x+Math.sin(l)*v*62,y-18+Math.cos(l)*v*48,8*(1-v)+2,8*(1-v)+2,i%2?paper:h.kind==='hurt'?ruby:mint)
   }
 }
 function hit(e){
  const r=canvas.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H)
  const a=Math.round(((e.clientX-r.left-r.width/2)/s+W/2-64)/64)
  const b=Math.round(((e.clientY-r.top-r.height/2)/s+H/2-76)/58)
  return a<0||a>10||b<0||b>10?-1:b*11+a
 }
 // A slow scenic background must never prevent the tile palette from initializing.
 assets.zones.addEventListener('load',()=>{if(zone>=0)backdrop(zone)},{once:true})
 return {render,thumb,hit}
}
