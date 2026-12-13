// The HUD, world and animated throw use the same size-independent pixel cutouts.
window.RelayArt=function(canvas,images){
 const G=RoofRelay
 let g=canvas.getContext('2d',{alpha:false})
 const groundMap=document.createElement('canvas')
 groundMap.width=groundMap.height=900
 let key='',act=0
 const lands=[['#719698','#739092','#759a99','#719199'],
  ['#6789b3','#7498bc','#6e8db0','#759eb7'],['#9686a5','#85819e','#9185a0','#87859b'],
  ['#b68678','#b98d7e','#b98b76','#b48a7a']]
 const assets=['snail/plain','geckos','ants','roaches','geckos','roaches','geckos']
 const cast=[null,[12,40,337,280],[8,14,344,320],[24,23,335,323],[0,705,356,338],[735,65,330,282],[740,375,335,310]]
 const props=[[31,21,298,326],[365,4,356,340],[779,14,253,332],[1100,32,341,296],
   [14,378,328,322],[365,397,357,297],[796,364,216,345],[1086,366,353,341],
   [12,735,324,335],[380,725,326,361],[743,727,327,351],[1101,735,329,339]]
 const colors=['#5cf9fe','#b1ff87','#ff9764','#ffadec']
 function stamp(id,x,y,w,h=w,ctx=g,flip=false,angle=0){
   const extra={22:'props/tin',23:'roaches',24:'props/mint',25:'ants',26:'geckos',27:'ants',28:'ants',29:'ants',30:'geckos',31:'roaches',32:'guardians',33:'guardians',34:'guardians',35:'guardians'}
   const cut={23:[25,391,313,293],25:[726,438,348,240],26:[1130,80,264,236],
     27:[0,709,368,338],28:[20,403,300,260],29:[712,713,367,350],30:[1076,736,370,310],31:[391,401,299,267],
     32:[28,96,668,544],33:[704,110,720,515],34:[10,824,700,540],35:[722,776,710,590]}
   const who=id<10,img=images[extra[id]||(who?assets[id]:'rooftops')]
   if(!ctx||!img?.naturalWidth)return
   const r=img.naturalWidth/1448,[a,b,c,d]=(who?cast[id]:id>=22?cut[id]:props[id-10])||[0,0,1448,img.naturalHeight/r]
   const m=Math.min(w/c,h/d)
   ctx.save();ctx.imageSmoothingEnabled=false
   ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1)
   if(angle)ctx.rotate(angle)
   ctx.drawImage(img,a*r,b*r,c*r,d*r,Math.round(-m*c/2),Math.round(-m*d/2),Math.round(m*c),Math.round(m*d))
   ctx.restore()
 }
 function icon(el,id){el.width=136;el.height=120;stamp(id,68,60,134,118,el.getContext('2d'))}
 const xy=p=>[50+p%9*100,50+Math.floor(p/9)*100]
 const spot=(x,y)=>Math.min(8,Math.max(0,Math.floor(9*y)))*9+Math.min(8,Math.max(0,Math.floor(9*x)))
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function border(x,y,w,c,n=5){
   const h=w/2
   for(const i of [-1,1])for(const j of [-1,1]){
     const u=i===1?x+h-n:x-h,v=j===1?y+h-n:y-h
     box(u-(i===1?18:0),v,n+18,n,c);box(u,v-(j===1?18:0),n,n+18,c)
   }
 }
 function glyph(t,x,y,c,size=26){
   g.font='900 '+size+'px system-ui';g.textBaseline='middle';g.textAlign='center'
   g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#0c1633'
   g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)
 }
 function halo(x,y,w,c){
   if(!Number.isFinite(x+y+w)||w<=0)return
   const grad=g.createRadialGradient(x,y,0,x,y,w)
   grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
   g.fillStyle=grad;g.fillRect(x-w,y-w,2*w,2*w)
 }
 function ground(p,x,y,t,s,clock,labels){
   const n=(p*271+17)%41
   if(t==='-'){
     if(n<12)box(x+n-15,y-n,12+n,4,'#6eadd254')
     if(n<6){box(x-2,y+20,6,6,'#8bffed');box(x,y+17,2,12,'#b8fff4')}
     return
   }
   if(t==='~'||t==='='||t==='W'){
     box(x-49,y-49,98,99,'#075475');box(x-46,y-43,92,89,'#097f97')
     for(let k=0;k<4;k++){
       const left=x-30+Math.sin(clock*1.6+n+k*3)*12+(n*k)%27
       box(left,y-32+19*k,16+(k+n)%19,4,k===1?'#70eeef':'#34b5c4')
     }
     if(t==='='&&!(s.on&4)&&s.combo!=='02'){
       for(let d=-38;d<44;d+=16){
         box(x+d,y-31,10,5,'#f6c287');box(x+d,y+27,10,5,'#f6c287')
       }
       glyph('≋',x,y,'#ffc592',35)
     }
     if(t==='='&&(s.on&4||s.combo==='02'))stamp(19,x,y,99,103)
     if(s.lily.includes(p))stamp(13,x,y,94)
   }else{
     const floor=lands[act][n%4]
     box(x-50,y-49,100,105,'#0a203c');box(x-48,y-47,96,98,'#2a485b')
     box(x-47,y-49,94,91,'#a6d2b4');box(x-47,y-43,94,86,floor)
     box(x-44,y+37,90,5,'#557886');box(x+41,y-41,6,78,'#597f83')
     box(x-43,y-39,70+n%9,4,'#94b8af')
     box(x-42,y-36,4,41+n%15,'#8aaba8')
     box(x+35,y+27,6,5,'#4d7476')
     if(n%4===1){
       box(x-38,y+11,10,4,'#587779');box(x-31,y+15,11,5,'#5f8281');box(x-24,y+20,4,15,'#5f8281')
     }
     if(n%3!==0){
       box(x-30+n,y+19,11,5,'#668582');box(x-18+n,y+13,6,6,'#97b3a2')
       box(x-40,y-20+n,6,6,'#96c1ac')
     }
     if((s.board[p+9]==='-'||s.board[p-1]==='-'||s.board[p+1]==='-')&&n<28){
       for(let k=0;k<3;k++){box(x+k*7-32,y+35-k*4,6,12+k*5,'#164951');box(x+k*7-32,y+32-k*4,6,8,'#6bc96a')}
     }
   }
   if(t==='.'&&(s.board[p-1]==='-'||s.board[p+1]==='-')&&n%4===0)stamp(21,x+(s.board[p-1]==='-'?-46:46),y+24,33)
   if(t==='+')stamp(19,x,y,99,103)
   if(t==='#')stamp(20,x,y-1,103,104,g,!!(p%2))
   if(t==='X'&&!(s.on&2))stamp(18,x,y-5,96)
   if(t==='!'&&!(s.on&8)){
     box(x-46,y-46,92,88,'#f1a04a')
     for(let i=-40;i<43;i+=15)box(x+i,y-38,7,72,'#ffc569')
     glyph('!',x,y,'#fff5a0',46)
   }
   if(t==='o')stamp(17,x,y-1,85)
   if(t==='K'){
     if(!s.keyed){
       halo(x,y,72,colors[s.pair[0]]+'ee')
       stamp(G.stops[s.room].item,x,y-4,80)
       border(x,y,94,colors[s.pair[0]])
       glyph(labels[s.pair[0]],x-29,y+26,colors[s.pair[0]],27)
     }else glyph('✓',x,y,'#eeffbf',26)
   }
   const role=G.roles.indexOf(t)
   if(role>=0){
     const active=s.on&(1<<role),locked=!s.keyed&&s.pair[1]===role
     if(locked)g.globalAlpha=.55
     if(!active)halo(x,y,75,colors[role]+'fc')
     stamp([21,14,15,16][role],x,y-3,active?62:87)
     g.globalAlpha=1
     if(locked)glyph('×',x+21,y-26,'#ffb164',34)
     if(active)glyph('✓',x+24,y+19,'#aaffba',37)
     else {border(x,y,94,colors[role]);glyph(labels[role],x-30,y+24,colors[role],29)}
   }
   if(t==='H'){
     const live=!G.missing(s).length&&G.count(s.held)>=s.need
     halo(x,y,live?100:65,live?'#ffe887ff':'#67e7ffbc')
     stamp(11,x,y-5,107)
     if(live)glyph('▼',x,y-58+4*Math.sin(clock*4),'#fff799',30)
   }
   if(t==='F'&&!s.jar){
     halo(x,y,72,'#fff586df');stamp(12,x,y-3+4*Math.cos(clock*3),77)
     for(let k=0;k<3;k++)box(x+38*Math.sin(k*3+clock),y+31*Math.cos(k*5+clock*2),5,5,'#ffffba')
   }
 }
 // A living album cover. Draw only when the player opens a page, never in the game loop.
 const inks=['#ffbd59','#69ffac','#67dfff','#ff85d7']
 function garden(canvas,p,count){
   canvas.width=560;canvas.height=148
   const c=canvas.getContext('2d')
   const dot=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   for(let x=0;x<560;x+=4){
     const y=6+Math.round(14*Math.sin(Math.PI*x/560))
     dot(x,y,4,3,'#131639')
   }
   for(let i=0;i<12;i++){
     const x=16+i*48,y=6+Math.round(14*Math.sin(Math.PI*x/560)),lit=i<count
     dot(x-1,y,3,8,'#351e40');dot(x-6,y+7,13,12,'#1a1630')
     dot(x-4,y+8,9,11,lit?inks[i%4]:'#677193')
     dot(x-2,y+9,4,6,lit?'#fffde2':'#8896ad')
     if(lit){dot(x-10,y+10,21,6,inks[i%4]+'51');dot(x-8,y+5,16,16,'#fff98522')}
   }
   for(let x=0;x<=560;x+=56){dot(x,82,8,48,'#141733');dot(x,82,5,33,'#44657a')}
   dot(0,88,560,6,'#172c42');dot(0,85,560,3,'#7397a0')
   dot(0,125,560,26,'#172038')
   for(let i=0;i<14;i++){
     dot(40*i,125,38,17,'#774858');dot(40*i,125,38,4,'#ce886c')
     dot(40*i+2,130,5,4,'#f3bd80');dot(40*i+13,136,20,3,'#553954')
   }
   for(let i=0;i<4;i++){
     const x=187+62*i,lit=p.blooms.includes(i)
     dot(x-18,107,36,23,'#352138');dot(x-15,112,30,15,'#bc6649')
     dot(x-21,104,42,10,'#391f39');dot(x-18,106,36,5,'#f8ab6d')
     dot(x-5,116,9,6,lit?inks[i]:'#724253')
     dot(x-2,lit?71:93,5,lit?33:11,lit?'#63bc64':'#579453')
     dot(x-11,92,11,5,'#61bc54');dot(x-14,88,7,6,'#9be165')
     dot(x+3,96,10,5,'#80ec65');dot(x+10,92,7,5,'#b4ff8a')
     if(lit){
       const y=70,petal=inks[i]
       for(const [a,b] of [[-8,-19],[-18,-7],[4,-7],[-13,4],[0,4]]){
         dot(x+a-2,y+b-2,18,19,'#572458')
         dot(x+a,y+b,14,15,petal);dot(x+a+2,y+b,9,5,'#fffece')
       }
       dot(x-7,64,14,14,'#f09332');dot(x-5,65,10,8,'#ffed80')
     }
   }
   stamp(0,64,98,100,70,c)
   stamp(1,130,103,73,61,c)
   if(p.reach>=2)stamp(2,438,100,73,66,c,true)
   if(p.reach>=3)stamp(3,507,95,83,75,c,true)
 }
 function paint(s,time,state){
   const {selected,pass,guide,hover,soft,motion}=state
   const clock=soft?0:time/1000
   if(!g)throw Error('context unavailable')
   const id=[s.room,s.board,s.on,s.jar,s.keyed,s.combo,s.lily.join('.'),state.labels.join('')].join('/')
   act=Math.floor(s.room/4)
   if(id!==key){
     const live=g
     try{
       g=groundMap.getContext('2d',{alpha:false})||live
       g.imageSmoothingEnabled=false
       box(0,0,900,900,'#0d354f')
       const img=images.districts
       if(img?.naturalWidth){
         const w=img.naturalWidth/2,h=img.naturalHeight/2
         g.drawImage(img,act%2*w,Math.floor(act/2)*h,w,h,0,0,900,900)
         box(0,0,900,900,'#03194144')
       }
       for(let p=0;p<81;p++)ground(p,...xy(p),s.board[p],s,0,state.labels)
       if(g!==live)key=id
     }finally{g=live}
   }
   g.imageSmoothingEnabled=false
   if(key===id)g.drawImage(groundMap,0,0)
   if(!s.jar){
     const [x,y]=xy(G.pos(s,'F'))
     for(let k=0;k<3;k++)box(x+38*Math.sin(k*3+clock),y+31*Math.cos(k*5+clock*2),5,5,'#ffffba')
   }
   const tiles=state.tiles
   if(pass){
     for(let p=0;p<81;p++)if(G.distance(p,s.at[s.owner])<=G.range(s)){
       const [x,y]=xy(p);box(x-50,y-50,100,100,'#fff6962e')
     }
   }else if(!motion){
     tiles.forEach((path,p)=>{
       if(!path?.length||path.length>G.limit(s,selected))return
       const [x,y]=xy(p)
       if(!'.~'.includes(s.board[p]))return
       if(state.contrast){border(x,y,88,'#b7fffc',4);box(x-12,y-12,24,24,'#09122d');box(x-7,y-7,14,14,'#fff')}
       else{box(x-6,y-4,12,12,'#19384893');box(x-5,y-5,10,9,'#c2fff4ce')}
     })
   }
   const goal=guide?.startsWith('p')?s.at[+guide[1]]:guide?+guide.slice(2):hover
   if(!pass&&goal>=0&&!motion){
     const path=tiles[goal]
     if(path){
       const cap=G.limit(s,selected)
       let from=s.at[selected]
       for(let i=0;i<path.length;i++){
         const [x,y]=xy(path[i]),[a,b]=xy(from)
         const ink=i<cap?'#fff59c':'#ffaf91'
         if(G.distance(path[i],from)<=2)for(const t of [.24,.5,.76]){
           const u=a+(x-a)*t,v=b+(y-b)*t
           box(u-7,v-7,14,14,'#142742');box(u-4,v-4,8,8,ink)
         }
         if(i<path.length-1){box(x-10,y-10,20,20,'#142742');box(x-6,y-6,12,12,ink)}
         if(i+1===cap&&path.length>cap)border(x,y,82,'#ffff96',6)
         from=path[i]
       }
     }
     border(...xy(goal),86,guide?'#ffef75':'#ffffff',6)
   }
   const trail=s.visit?.status==='live',portal=G.won(s),sugar=G.flowerPath(s)
   const second=trail&&s.visit.q!==undefined,ink=inks[state.style]||inks[0]
   if(second||sugar){
     for(const p of sugar?[G.pos(s,'F'),G.pos(s,'H')]:[s.visit.q]){
       const [x,y]=xy(p),c=sugar?'#ffdd72':'#8aeaff'
       halo(x,y,63,c+'83');border(x,y,96,'#151833',10);border(x,y,91,c,6)
       if(!sugar&&!s.at.includes(p))stamp(s.guest==='frog'?13:s.guest==='raven'?34:21,x,y,67)
     }
   }
   if(trail||portal){
     for(const p of portal?[s.visit.p,G.pos(s,'F')]:[s.visit.p]){
       const [x,y]=xy(p),color=portal?'#9bffec':'#ffcbfa',high=p===s.visit.p
       halo(x,y,74,color+'b8')
       border(x,y,96,'#231a49',11);border(x,y,91,color,7)
       if(high){
         if(trail)stamp(state.guestIcon,x,y-3+Math.sin(clock*3)*3,83)
         else if(!s.at.includes(p))stamp(29,x,y-2,80)
       }
       for(let k=0;k<3;k++){
         const dx=38*Math.cos(clock*2+k*2.09),dy=38*Math.sin(clock*2+k*2.09)
         box(x+dx-3,y+dy-3,7,7,'#fffbd2')
       }
     }
   }
   const moving=motion?.hero,point=[]
   for(const h of G.party(s)){
     const p=s.at[h],cluster=G.party(s).filter(i=>s.at[i]===p&&i!==moving)
     let [x,y]=xy(p),w=94,hop=0,flip=false
     if(h===moving&&motion.route.length>1){
       const t=Math.max(0,Math.min(1,motion.progress||0))*(motion.route.length-1),n=Math.min(motion.route.length-2,Math.floor(t)),f=t-n
       const [a,b]=xy(motion.route[n]),[c,d]=xy(motion.route[n+1])
       const span=G.distance(motion.route[n],motion.route[n+1])
       const through=span>1&&!(span===2&&s.board[(motion.route[n]+motion.route[n+1])/2]==='-')
       flip=c<a
       if(through){
         // A drain or a linked flower has two endpoints, not a walk through walls.
         const exit=f>=.5,t=Math.abs(2*f-1)
         x=exit?c:a;y=exit?d:b;w=Math.max(16,Math.round(94*t))
         const circle=22+24*(1-t)
         for(let j=0;j<10;j++){
           const theta=j*Math.PI/5+f*3
           box(x+Math.cos(theta)*circle-3,y+Math.sin(theta)*circle-3,7,7,'#91ffef')
         }
       }else{
         const stride=f*f*(3-2*f)
         x=a+(c-a)*stride;y=b+(d-b)*stride
         hop=4*f*(1-f)*(span===2?42:[5,16,10,6][h])
         if(h===0&&s.board[motion.route[n+1]]==='~'){
           for(const sign of [-1,1])box(x+sign*35-8,y+21+6*f,16,4,'#99f9f8')
         }
       }
     }else if(cluster.length>1){
       const i=cluster.indexOf(h);w=60;x+=(i%2?21:-21);y+=cluster.length<=2?i*16-8:i<2?-19:21
     }
     const selectedNow=h===selected,catchable=pass&&G.canPass(s,h)
     box(x-w*.38,y+w*.29,Math.round(w*.76),10,'#1225398a')
     if(selectedNow||catchable){
       const c=catchable?'#ffea86':colors[h]
       border(x,y,w,'#0c2142',8);border(x,y,w-3,c,5);halo(x,y,w*.67,c+'90')
     }
     y-=hop+Math.sin(clock*3+h)*2
     const dead=h===3&&(s.board[p]==='!'&&!(s.on&8)||motion?.switch===3)
     stamp(dead?5:h,x,y-4,w,w,g,flip,Math.sin(clock*3+h)*.03)
     if(w>70)glyph(state.labels[h],x-32,y+29,colors[h],24)
     point[h]=[x,y-w*.34]
     if(h===s.owner&&!motion?.toss){
       const X=x-w*.29,Y=y-w*.42
       if(state.style){
         halo(X,Y,39,ink+'cf')
         for(let k=0;k<3;k++)box(X+Math.sin(clock*2+2*k)*23-3,Y+Math.cos(clock*2+2*k)*21-3,7,7,ink)
       }
       stamp(10,X,Y,Math.min(52,w*.6))
     }
     if(catchable)glyph('▼',x,y-w*.56+4*Math.cos(clock*6),'#fff79c',31)
   }
   if(motion?.toss){
     const [a,b]=point[motion.from],[c,d]=point[s.owner],t=motion.progress
     const x=a+(c-a)*t,y=b+(d-b)*t-Math.sin(t*Math.PI)*80
     if(state.style){
       for(let k=0;k<15;k++){
         const u=Math.max(0,t-k*.032),xx=a+(c-a)*u,yy=b+(d-b)*u-Math.sin(u*Math.PI)*80
         const r=9-Math.floor(k/2)
         box(xx-r,yy-r,r*2,r*2,k%3?ink:'#fff2c2')
         if(k%3===1)box(xx-3,yy+Math.cos(k)*22,7,7,ink)
       }
     }
     if(motion.joint){
       for(let j=0;j<9;j++){
         const v=Math.max(0,t-j*.045),cx=a+(c-a)*v,cy=b+(d-b)*v-Math.sin(v*Math.PI)*80
         const r=11-j
         box(cx-r,cy-r,r*2,r*2,colors[j%2?s.owner:motion.from])
       }
       for(let j=0;j<9;j++){
         const r=t*125,dx=Math.round(r*Math.cos(j*.7)),dy=Math.round(r*Math.sin(j*.7))
         box(x+dx-5,y+dy-5,10,10,'#fffabf')
       }
     }
     halo(x,y,62,state.style?ink:motion.joint?'#ffb0ff':'#ffc34d');stamp(10,x,y,72)
   }
   if(motion?.switch===1){
     const t=motion.progress
     stamp(26,875-1200*t,395+Math.sin(t*6)*110,112)
     stamp(6,1050-1200*t,395+Math.sin(t*6)*160,270,232)
   }
   if(trail||portal){
     const [x,y]=xy(s.visit.p)
     glyph(second?'②':'★',x+31,y-32,portal?'#99ffdc':'#ffdafc',37)
     if(second){
       const [a,b]=xy(s.visit.q)
       glyph(s.visit.lead===undefined?'①':'✓',a+30,b-32,'#8aeaff',37)
     }
     if(portal){
       const [a,b]=xy(G.pos(s,'F'))
       glyph('★',a+31,b-32,'#99ffdc',37)
     }
   }
   if(sugar)for(const p of [G.pos(s,'F'),G.pos(s,'H')]){
     const [a,b]=xy(p);glyph('✿',a+30,b-32,'#ffdf80',37)
   }
   if(state.inspect>=0&&!motion){
     const [x,y]=xy(state.inspect)
     border(x,y,94,'#071022',10);border(x,y,94,'#fff',5)
   }
   if(guide&&!motion&&goal>=0){
     if(guide[0]==='p'){
       const [x0,y0]=xy(s.at[s.owner]),[x1,y1]=xy(goal)
       for(let i=2;i<=8;i++){
         const a=i/10,x=x0+a*(x1-x0),y=y0+a*(y1-y0)-Math.sin(a*Math.PI)*Math.min(70,Math.max(0,Math.min(y0,y1)-10))
         box(x-8,y-8,16,16,'#142742');box(x-5,y-5,10,10,'#fff59c')
       }
     }
     const [x,y]=xy(goal)
     border(x,y,96,'#201c48',8);border(x,y,96,'#fff577',5)
     glyph('▼',x,y-58+Math.sin(clock*5)*7,'#fff577',33)
   }
 }
 return {icon,stamp,paint,spot,colors,garden,inks,reset(){key='';g=canvas.getContext('2d',{alpha:false})}}
}
