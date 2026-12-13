// Gecko theatre. The painted frames are separate poses. The floor, sight lines,
// moving lights and paths share the same coordinates as the simulation.
window.TillArt=function(cv,im,forms){
 const G=Gecko,g=cv.getContext('2d',{alpha:false}),S=64,W=768
 const frames=[[4,45,344,270],[360,45,356,273],[754,98,303,223],[1130,80,264,236],
  [1,378,357,313],[363,378,357,310],[724,388,355,300],[1085,375,360,272],
  [2,766,359,288],[365,720,333,328],[715,773,354,275],[1076,736,370,310]]
 const pal=[
  ['#274561','#203c56','#266a76','#558484','#cd914b','#875146'],
  ['#2d475f','#273a55','#4c5980','#94adb2','#b881cf','#774888'],
  ['#214654','#1a394b','#28546a','#5e9694','#56c1b9','#336385'],
  ['#463c5d','#3a3554','#695274','#bb8c8d','#ff9878','#ab5561'],
  ['#314960','#243d54','#41576e','#6c9e91','#ffe092','#a85748']]
 const X=p=>S+S*G.x(p),Y=p=>S+S*G.y(p)
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h)}
 const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 const shade=(x,y,w)=>oval(x,y,w,8,'#04102c9e')
 const label=(v,x,y,z=21,color='#fff6bd')=>{
   g.font='1000 '+z+'px system-ui,"Microsoft YaHei"';g.lineWidth=6;g.strokeStyle='#08142c'
   g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeText(v,x,y);g.fillStyle=color;g.fillText(v,x,y)
 }
 const ring=(x,y,r,c,w=3,amount=1)=>{
   g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,-Math.PI/2,Math.PI*(2*amount-.5));g.stroke()
 }
 const star=(x,y,c,r=7)=>{rect(x-2,y-r,4,2*r,c);rect(x-r,y-2,r*2,4,c)}
 const glow=(x,y,r,c)=>{
   const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent')
   rect(x-r,y-r,r*2,r*2,a)
 }
 const mutations=[[20,3,440,416],[479,20,480,411],[996,4,538,418],[5,469,452,460],[464,493,500,457],[973,472,560,549]]
 const formIndex=(f,rare=false)=>12+G.lineages.indexOf(f)+(rare?3:0)
 function visitor(s,t){
   const e=s.event
   if(!e||e.taken)return
   const p=e.pos,x=X(p),y=Y(p),nova=e.type==='nova',hue=nova?'#ffe188':'#f9b9ff'
   const a=y-4+Math.floor(3*Math.sin(t*.005))
   glow(x,y,51,nova?'#ffbe518f':'#d376ffa3')
   oval(x,y+18,21,7,'#130f38');oval(x,y+17,18,5,'#b871ec')
   g.save();g.translate(x,a);g.rotate(Math.PI/4)
   rect(-18,-18,36,36,'#1b1139');rect(-16,-16,32,32,hue)
   rect(-13,-13,26,26,nova?'#934456':'#573784');rect(-10,-10,20,20,nova?'#dc7577':'#764cbd')
   g.restore()
   if(nova){
     for(let i=0;i<5;i++){
       const r=2*Math.PI*i/5
       oval(x+Math.sin(r)*8,a-Math.cos(r)*8,5,5,'#ffdc68')
     }
     star(x,a,'#fffee3',9)
   }else label('?',x,a+1,25,'#fff6fa')
   star(x+16,a-15,hue,6);star(x-20,a+7,'#fff',4)
   if(e.type==='tram'&&s.phase==='encounter'){ring(X(e.end),Y(e.end),22,'#e6a3ff',4);label('➜',X(e.end),Y(e.end),20)}
 }
 function targeting(s,opts,sel,t){
   rect(0,0,W,W,'#04133470')
   const baseX=X(s.pos),baseY=Y(s.pos)
   const p=opts[sel],dx=X(p)-baseX,dy=Y(p)-baseY
   for(let i=1;i<12;i++){
     const n=(i+((t/110)%1))/13
     oval(baseX+dx*n,baseY+dy*n,3,3,'#ffe69b')
   }
   ring(baseX,baseY,26,'#ffecb3',3)
   opts.forEach((q,i)=>{
     const a=X(q),b=Y(q),on=i===sel,h=on?'#ffdc69':'#62ffe3'
     rect(a-30,b-30,60,60,on?'#ffce4760':'#53fff23b')
     g.strokeStyle=h;g.lineWidth=on?5:3;g.strokeRect(a-28,b-28,56,56)
     if(on){glow(a,b,44,'#ffdc8247');star(a+22,b-23,'#fffcc9',10)}
     if(i<9)label(i+1,a-17,b-16,19,h)
   })
 }
 function burst(s,t){
   const a=s.flash
   if(!a||s.time-a.when>6)return
   const dx=X(a.to)-X(a.from),dy=Y(a.to)-Y(a.from),k=Math.min(1,(s.time-a.when)/6)
   if(a.kind==='star'){
     const x=X(a.to)-dx*k,y=Y(a.to)-dy*k-Math.sin(Math.PI*k)*30
     for(let i=0;i<8;i++){
        const f=i/8,v=X(a.from)+(x-X(a.from))*f,u=Y(a.from)+(y-Y(a.from))*f
        oval(v,u,6,6,'#275893');oval(v,u-1,3,3,'#7adfff')
     }
     star(x,y,'#ffdb67',12);star(x,y,'#fffbcb',7)
   }else for(let i=0;i<8;i++){
     const h=(i+1)/9
     star(X(a.from)+dx*h+8*Math.sin(i*3),Y(a.from)+dy*h-18*Math.sin(h*Math.PI)-k*16,i%2?'#ffdf88':'#abffda',Math.round(7-5*k))
   }
 }
 function sprite(i,x,y,w,h,flip=false,a=0,ctx=g){
   const sheet=i>=12?forms:im; if(!sheet?.naturalWidth)return
   const [l,t,dx,dy]=i>=12?mutations[i-12]:frames[i],scale=sheet.naturalWidth/(i>=12?1536:1448),f=Math.min(w/dx,h/dy),ww=Math.round(dx*f),hh=Math.round(dy*f)
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip?-1:1,1)
   if(a)ctx.rotate(a)
   ctx.drawImage(sheet,l*scale,t*scale,dx*scale,dy*scale,-Math.floor(ww/2),-hh,ww,hh);ctx.restore()
 }
 function icon(el,i,width=132,height=108){
   el.width=width;el.height=height;sprite(i,width/2,height,width,height,false,0,el.getContext('2d'))
 }
 function paw(x,y,k,c){
   oval(x,y+4*k,8*k,6*k,c)
   for(let j=-1;j<=1;j++)oval(x+j*7*k,y-(6-3*Math.abs(j))*k,k*2.7,k*3.3,c)
 }
 function plant(x,y,v){
   shade(x,y+19,24)
   const a=['#39b798','#7ada75','#67dfcd'][v%3],b='#23756a'
   for(let i=-2;i<=2;i++){
      const dx=x+8*i,dy=y+2*Math.abs(i)
      rect(dx-4,dy-5,9,19,b);rect(dx-7,dy-7,12,13,a)
      rect(dx-4,dy-12,8,8,a);rect(dx-3,dy-10,3,8,'#b4ffb5')
      rect(dx-1,dy,4,14,'#135364')
   }
   rect(x-17,y+14,34,6,'#1b6863');rect(x-11,y+7,22,7,'#3aa276')
   star(x-7,y+7,'#ffe189',4);star(x+11,y+11,'#a7fa96',4)
 }
 function rack(x,y,p,c){
   const l=x-32,u=y-32
   rect(l,u,64,64,'#091b31')
   rect(l+2,u+4,60,53,c[5]);rect(l+2,u+3,60,28,c[4])
   rect(l+6,u+7,52,20,c[5]);rect(l+8,u+9,48,16,'#172c47')
   // Slatted steel top with a golden rail. Stock shows on the front.
   for(let i=0;i<3;i++)rect(l+12+i*15,u+11,9,12,'#40526a')
   rect(l+4,u+30,56,4,c[4]);rect(l+6,u+35,52,20,'#111e34')
   for(let i=0;i<4;i++){
     let a=l+10+12*i,v=(p+i*7)%4
     rect(a,u+40-v,9,13+v,['#b85e57','#8270a8','#529294','#bb894f'][v])
     rect(a+1,u+39-v,7,3,'#d6c69b');rect(a,u+45,9,4,'#ead8b291')
   }
   rect(l+4,u+54,56,4,c[4]);rect(l+5,u+3,13,3,'#ffebb4aa')
   for(const d of [-1,1])rect(x+25*d-2,u+6,4,4,'#ffecbc')
 }
 function cargo(x,y,shelf){
   rect(x-31,y-31,62,62,'#210f26');rect(x-28,y-28,56,55,shelf?'#a84752':'#bc6946')
   rect(x-25,y-25,50,42,shelf?'#e27455':'#edac61')
   if(shelf){
     for(let i=0;i<3;i++){
       rect(x-22,y-21+13*i,44,10,'#51243c')
       for(let j=0;j<4;j++)rect(x-20+10*j,y-19+13*i,7,8,j%2?'#ffc14a':'#78e6cc')
     }
   }else{
     rect(x-5,y-25,10,43,'#fce4a5');rect(x-24,y-12,48,3,'#b4663b')
     rect(x-23,y-9,46,2,'#ffe196')
   }
   for(let j=0;j<4;j++)rect(x-24+14*j,y+19,8,6,'#371d33')
   oval(x,y,16,15,'#99394b');paw(x,y,1.16,'#fff199')
 }
 function vent(x,y,s,p){
   g.save();g.translate(x,y)
   if([0,2].some(d=>G.high(s,G.at(p,d))))g.rotate(Math.PI/2)
   for(const dy of [-20,16]){
      rect(-33,dy-3,66,10,'#0f233c');rect(-32,dy,64,4,'#8ee4e9')
   }
   for(let i=-24;i<=24;i+=16)rect(i,-15,5,30,'#90d9e188')
   g.restore()
 }
 function ladder(x,y){
   rect(x-23,y-30,46,60,'#10273a')
   for(let n=-23;n<30;n+=12)rect(x-15,y+n,30,5,'#56deb8')
   for(const dx of [-19,14]){rect(x+dx,y-29,6,58,'#b5ffce');rect(x+dx,y-23,3,42,'#52ba90')}
   label('↑',x,y,29,'#efffc2')
 }
 function fruit(x,y,t,top){
   y+=Math.sin(t*.004+x)*3
   glow(x,y,44,'#ffb63cc7')
   if(top){
      oval(x,y+11,23,12,'#0c1c39');oval(x,y+10,21,9,'#6ffce0')
      rect(x-17,y+11,34,5,'#27877a');y-=5
   }
   oval(x,y+2,17,17,'#643344');oval(x,y,15,15,'#f56e1b');oval(x-2,y-3,12,11,'#ffbc33')
   rect(x-9,y-8,6,6,'#fff6cc');rect(x-1,y-17,4,7,'#88463c');rect(x+2,y-18,9,6,'#77eb6f');rect(x+9,y-21,6,5,'#c4f77a')
   star(x+16,y-10,'#ffed8f',Math.floor(5+Math.sin(t*.007)*2))
 }
 function nutrient(x,y,t){
   glow(x,y,34,'#51ffafa6')
   rect(x-10,y-9,20,24,'#092e47');rect(x-13,y-6,26,18,'#133e4c')
   rect(x-10,y-5,20,16,'#33c286');rect(x-6,y-12,12,7,'#aafcd6')
   rect(x-7,y-16,14,5,'#31b994');star(x,y+3,'#dcffca',7)
   rect(x+6,y-25+Math.sin(t*.005)*3,4,4,'#6bfac6')
 }
 function gate(x,y,on){
   if(on)glow(x,y,62,'#5effcceb')
   rect(x-27,y-29,54,57,'#081930');rect(x-25,y-28,50,54,on?'#a1ffd6':'#8b8498')
   rect(x-21,y-24,42,50,on?'#2e958c':'#293956')
   for(let i=-20;i<24;i+=8)rect(x-19,y+i,38,4,on?'#4fc8a4':'#435574')
   if(on)label('➜',x,y,29)
   else {rect(x-9,y-13,18,17,'#ffc068');rect(x-5,y-9,10,8,'#3b4258');rect(x-13,y-3,26,17,'#f58f51');rect(x-2,y+1,5,8,'#692741')}
   rect(x-27,y-31,54,5,on?'#fff699':'#f29871')
 }
 let hero={},ginger={},facing=1,catFace=-1,scene=null
 function locate(o,p,t,duration){
   if(o.pos!==p){
     o.x0=o.x??X(p);o.y0=o.y??Y(p);o.pos=p;o.since=t
   }
   const a=Math.min(1,Math.max(0,(t-o.since)/duration))
   o.x=o.x0+(X(p)-o.x0)*a;o.y=o.y0+(Y(p)-o.y0)*a;o.lift=Math.sin(a*Math.PI)
 }
 function draw(s,t,queue=[],soft=false,aim=null){
   if(scene!==s||s.time===0&&s.steps===0){hero={};ginger={};scene=s;facing=G.x(s.pos)>5?-1:1;catFace=-facing}
   const c=s.cat,colors=pal[s.room],is=kind=>kind===c.state
   const spots=s.map.some(a=>'AB'.includes(a)),v=soft?0:t
   const shake=soft?0:Math.max(0,4-(s.time-s.crashAt))*Math.cos(t*.12)
   g.save();rect(0,0,W,W,'#071226');g.translate(Math.round(shake),0)
   for(let j=0;j<2;j++){
     g.save()
     if(j){g.translate(W,W);g.rotate(Math.PI)}
     for(let n=0;n<12;n++){
       const x=32+n*64
       rect(x,8,60,18,colors[2]);rect(x,8,60,4,colors[3]);rect(x+6,18,46,4,'#1b2f4b')
       rect(8,x,18,60,colors[2]);rect(9,x+4,4,51,colors[3]);rect(17,x+6,4,46,'#1a354e')
       if(n%4===1){
         glow(x+29,14,52,'#5cfde488');rect(x+10,10,38,8,'#aeffda')
         glow(15,x+29,50,'#ffc31b78');rect(10,x+9,8,40,'#ffd393')
       }
     }
     rect(6,5,23,23,'#132f42');rect(10,9,15,15,colors[4]);rect(13,12,9,9,colors[5])
     g.restore()
   }
   const seen=!(s.high||is('dizzy')||is('sleep')||is('bait')||is('push'))
   for(let p=0;p<121;p++){
     const a=s.map[p],x=X(p),y=Y(p),n=(p*67+s.room*51)%97
     rect(x-32,y-32,64,64,'#11263e')
     rect(x-31,y-31,62,62,colors[p%2]);rect(x-29,y-30,58,2,'#9be1ec26')
     if(n%3===0){rect(x+n%18-23,y-17,14,3,'#90fffe14');rect(x+n%18-12,y-14,5,3,'#90fffe19')}
     if(n%5===0){rect(x+19,y+21,5,4,'#071a368f');rect(x+12,y+16,4,3,'#071a368f')}
     if(a==='~'){
       rect(x-32,y-32,64,64,'#081939')
       for(let i=-30;i<32;i+=12){
         const k=((n*i+Math.floor(v/90))%36+36)%36
         rect(x-30+k,y+i,16,4,'#1f557a');rect(x-24+k,y+i+1,8,3,'#60acd5')
       }
       for(const dx of [-31,27])rect(x+dx,y-32,4,64,'#29597c')
     }
     if(a==='='){
       for(let dy=-28;dy<30;dy+=15){
         rect(x-31,y+dy,62,13,'#b77753');rect(x-29,y+dy+1,60,4,'#e7ba78')
         for(const dx of [-24,22])rect(x+dx,y+dy+3,4,4,'#4c4260')
       }
     }
     if(a==='#')rack(x,y,p,colors)
     if(a==='A'||a==='B')cargo(x,y,a==='A')
     if(a==='h')plant(x,y,n)
     if(a===':')vent(x,y,s,p)
     if(a==='U')ladder(x,y)
     if(a==='!'&&spots){glow(x,y,42,'#ffbc3d77');ring(x,y,22+Math.sin(v*.006)*2,'#ffe28f',3);paw(x,y,1.4,'#ffcf60')}
     if(seen&&G.visible(s,p)){
       rect(x-30,y-30,60,60,is('chase')?'#fe583d4e':'#ffbe4633')
       for(const dx of [-26,22])rect(x+dx,y+21,5,5,'#ffc67988')
     }
     if(s.high){
       if(G.high(s,p)){
         rect(x-31,y-31,62,62,'#50ffbf32')
         for(let d=0;d<4;d++)if(!G.high(s,G.at(p,d))){
           const h=d%2===1;rect(x+(d===1?28:-32),y+(d===2?28:-32),h?4:64,h?64:4,'#7cffe6')
         }
       }else rect(x-32,y-32,64,64,'#05132f8e')
     }
   }
   gate(X(s.exit),Y(s.exit),G.open(s))
   for(let p=0;p<121;p++)if(s.map[p]==='N')nutrient(X(p),Y(p),v)
   if(!s.ticket){
      const x=X(s.receipt),y=Y(s.receipt)
      glow(x,y,34,'#f4b4fd72')
      rect(x-12,y-16,25,35,'#533d62');rect(x-11,y-16,22,31,'#fff3d2');rect(x-8,y-12,16,6,'#ef749b')
      for(let i=-2;i<12;i+=5)rect(x-7,y+i,i===8?9:14,3,'#ac7697')
   }
   visitor(s,v)
   for(const p of s.fruit)fruit(X(p),Y(p),v,false)
   for(const p of s.top)fruit(X(p),Y(p),v,true)
   for(const p of queue)oval(X(p),Y(p),5,5,'#d9fff2')
   if(queue.length)ring(X(queue.at(-1)),Y(queue.at(-1)),15,'#c6ffef')
   if(s.tail){
     const p=s.tail.pos,x=X(p),y=Y(p)
     for(const [i,q] of G.trail(s,p,true).entries()){
       oval(X(q),Y(q),5,5,'#2d1734')
       oval(X(q),Y(q),4,4,(i+s.time)%4===0?'#f88646':'#ffee88')
     }
     glow(x,y,46,'#7fffe5a3');shade(x,y+17,21)
     sprite(3,x,y+20,46,44,false,Math.sin(v*.02)*.2)
   }
   const target=is('aim')||is('push')?c.target:-1
   if(target>=0){
     const x=X(target),y=Y(target)
     rect(x-31,y-31,62,62,'#ff314480');glow(x,y,61,'#ff2437b2')
     ring(x,y,29,'#ff7486',5);paw(x,y,1.7,'#ffeecc')
   }
   if(s.dir===1||s.dir===3)facing=s.dir===1?1:-1
   if(c.dir===1||c.dir===3)catFace=c.dir===1?1:-1
   locate(ginger,c.pos,t,soft?1:is('dizzy')?124:218)
   const flying=s.flash?.kind==='wing'&&s.time-s.flash.when<4;locate(hero,s.pos,t,soft?1:flying?240:115)
   const leap=is('dizzy')&&ginger.lift>.05&&s.fx!=='fooled',catX=ginger.x,catY=ginger.y-(leap?18:5)*ginger.lift
   const pose=is('sleep')?8:leap?7:is('dizzy')?9:is('aim')||is('push')?6:is('alert')||is('sniff')?4:ginger.lift>.1?5:4
   const sign=is('alert')?'!':is('aim')||is('push')?'!!':is('sleep')?'Z z':is('chase')?'!':is('sniff')?'?':is('bait')?'♪':is('dizzy')?'✦':''
   shade(catX,ginger.y+20,48)
   const near=G.dist(s.pos,c.pos)===0
   g.save();if(s.high)g.globalAlpha=.78
   sprite(pose,catX+(near?catFace*18:0),catY+27,117,90,catFace===-1)
   g.restore()
   if(sign)label(sign,catX,catY<95?catY+39:catY-69+Math.sin(v*.006)*2,26,sign.includes('!')?'#ff9782':'#fff8b0')
   const x=hero.x-(near?catFace*15:0),y=hero.y-hero.lift*(flying?30:7)-(s.high?8:0)
   const cloak=G.concealed(s)&&!s.high&&!s.grace
   const evolved=G.shape(s)&&forms.naturalWidth,shape=!s.stock?2:evolved?formIndex(G.shape(s),s.rare):hero.lift>.08?1:0
   glow(x,y,53,cloak?'#72ffda88':'#abffbb70');shade(x,y+21,30)
   oval(x,y+19,30,10,'#6ffddb');oval(x,y+18,25,7,'#172f4e')
   g.save()
   if(cloak)g.globalAlpha=.74
   if(s.grace&&!soft&&s.time%2)g.globalAlpha=.48
   sprite(shape,x,y+(s.high&&s.map[s.pos]===':'?-37:23),79,66,facing===-1,s.high&&s.map[s.pos]===':'?Math.PI:0)
   g.restore()
   const badgeY=y<86?y+35:y-48
   if(cloak)label('◈',x,badgeY,23,'#89ffe6')
   else if(s.time<26&&s.steps===0)label('▼',x,badgeY+Math.sin(v*.007)*3,22,'#8dffce')
   if(target>=0){
     const tx=X(target),ty=Y(target),warn=is('push')?8:G.has(s,'ear')?13:9
     ring(tx,ty,30,'#ff4359',5);ring(tx,ty,30,'#fff3ce',5,(c.until-s.time)/warn)
     label('!',tx+23,ty-23,25,'#ff6c71')
   }
   if(!soft)burst(s,v)
   const age=s.time-s.fxAt
   if(age<7&&s.fx&&!soft&&!['seen','aim'].includes(s.fx)){
     const x=X(s.fxPos),y=Y(s.fxPos),crash=['box','bridge','ouch'].includes(s.fx)
     for(let i=0;i<9;i++){
       const a=i*2.39,r=18+age*5+i%3*6
       star(x+r*Math.cos(a),y+r*Math.sin(a)-age*3,crash?'#ffc190':i%2?'#fff69e':'#8effe2',8-age)
     }
   }
   if(aim)targeting(s,aim.opts,aim.sel,v)
   g.restore()
 }
 function pick(e){
   const b=cv.getBoundingClientRect(),x=Math.floor(((e.clientX-b.left)*W/b.width-32)/S),y=Math.floor(((e.clientY-b.top)*W/b.height-32)/S)
   return x<0||x>=11||y<0||y>=11?-1:y*11+x
 }
 return {draw,icon,pick,formIndex}
}
