// Crisp 900-pixel playfield, shared by pointer navigation, the flight preview and animation.
window.NightPantry=function(canvas,img,wood){
 const g=canvas.getContext('2d',{alpha:false}),G=CrumbRun
 const atlas=[[24,23,335,323],[384,24,345,321],[735,65,330,282],[1083,28,342,307],
 [25,391,313,293],[391,401,299,267],[747,396,288,296],[1098,376,318,328],
 [32,718,286,347],[365,723,354,332],[793,722,192,342],[1057,760,385,294]]
 function sprite(i,x,y,w,h=w,flip=false,angle=0,ctx=g){
   if(!img.naturalWidth)return
   const [a,b,c,d]=atlas[i],q=img.naturalWidth/1448,m=Math.min(w/c,h/d)
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle)
   if(flip)ctx.scale(-1,1)
   ctx.drawImage(img,q*a,q*b,q*c,q*d,Math.round(-c*m/2),Math.round(-d*m/2),Math.round(c*m),Math.round(d*m))
   ctx.restore()
 }
 function icon(el,id){el.width=129;el.height=116;sprite(id,64,58,128,114,false,0,el.getContext('2d'))}
 const point=p=>[66+96*G.col(p),66+96*G.row(p)]
 function spot(x,y){
   const c=Math.min(8,Math.max(0,Math.floor((x*900-18)/96))),r=Math.min(8,Math.max(0,Math.floor((y*900-18)/96)))
   return c+r*9
 }
 const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 const oval=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 function light(x,y,r,c){
   const v=g.createRadialGradient(x,y,0,x,y,r)
   v.addColorStop(0,c);v.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,v)
 }
 function sparkle(x,y,d,c='#fffbd3'){box(x-2,y-d,4,2*d,c);box(x-d,y-2,d*2,4,c)}
 function text(str,x,y,size=28,color='#fff7c4'){
   g.font='1000 '+size+'px system-ui,"Microsoft YaHei"';g.textAlign='center';g.textBaseline='middle'
   g.lineWidth=7;g.lineJoin='round';g.strokeStyle='#130f27';g.strokeText(str,x,y);g.fillStyle=color;g.fillText(str,x,y)
 }
 function frame(x,y,c,r=43){
   for(const i of [-1,1])for(const j of [-1,1]){
     box(x+i*r-(i>0?20:0),y+j*r-2,20,5,c)
     box(x+i*r-2,y+j*r-(j>0?20:0),5,20,c)
   }
 }
 function tin(x,y,i){
   const [main,sh,hi]=[['#256073','#123651','#428d97'],['#5b5581','#332653','#9878a0'],['#425776','#263554','#6b8999']][i%3]
   oval(x,y+29,45,15,'#040d22ad')
   for(const [k,w] of [[30,38],[34,33],[38,22]]){box(x-w,y-k,2*w,2*k+5,'#0a1228')}
   box(x-32,y-27,64,57,sh);box(x-32,y+16,64,13,main)
   box(x-34,y-27,68,44,main);box(x-29,y-32,58,54,main);box(x-24,y-35,48,6,hi)
   box(x-33,y-20,4,26,hi);box(x+26,y-24,6,51,sh)
   box(x-19,y-26,38,36,sh);box(x-24,y-19,48,22,sh)
   for(let j=0;j<3;j++){
     box(x-15,y-19+j*10,30,5,'#0b2439')
     box(x-15,y-14+j*10,30,2,hi)
   }
   for(const j of [-1,1])box(x+27*j-2,y+17,4,5,'#b0bdb7')
   if(i%4===0)for(let j=0;j<3;j++){
     box(x-29+j*10,y-36,12,10,'#154656');box(x-29+j*10,y-35,9,6,'#63ac81')
   }
 }
 function dark(x,y,t){
   box(x-44,y-41,88,82,'#0e746ebd');box(x-39,y-36,78,72,'#052036')
   box(x-42,y-28,84,57,'#052036')
   frame(x,y,'#73f7cf',39)
   const h=y+3+Math.round(Math.sin(t*.004+x)*2)
   oval(x,h,22,22,'#83f2cb');oval(x+9,h-8,20,20,'#052036')
   sparkle(x+14,h-6,7,'#c1ffe0')
 }
 function shelf(s,t){
   if(wood.naturalWidth)g.drawImage(wood,0,0,900,900)
   else box(0,0,900,900,'#17233e')
   box(0,0,900,900,['#11183e24','#00375045','#341e4440','#1c194e38','#66213a3b'][s.room])
   if(G.lit(s)){
     const beam=g.createLinearGradient(0,0,720,900)
     beam.addColorStop(0,'#fff4aece');beam.addColorStop(.5,'#ffbf6b89');beam.addColorStop(1,'#ca61275e')
     box(0,0,900,900,beam)
     for(let k=0;k<22;k++){
       const x=(k*87+Math.sin(t*.003+k)*10+12)%900
       box(x,(k*481+t*.033)%900,4,4,'#ffffcd')
     }
   }
   for(let i=0;i<81;i++){
     const [x,y]=point(i)
     box(x-46,y-46,92,92,(G.col(i)+G.row(i))%2?'#658ba517':'#7bbcba18')
     box(x-46,y-46,92,2,'#96d4ef29')
     box(x-46,y-46,2,92,'#96d4ef21')
   }
   const e=G.now(s),hot=G.lit(s),warn=G.alert(s)
   if(e?.kind==='fridge'&&(warn===e||s.age>=e.at)){
     const l=18+96*(e.ice-1)
     box(l,18,288,864,s.age>=e.at?'#78ecff70':'#69dbff20')
     for(let k=0;k<2;k++)box(l+k*283,18,5,864,'#94edfa')
     if(s.age>=e.at)for(let k=0;k<14;k++)sparkle(l+14+(k*57)%260,23+(t*.068+k*43)%848,6,'#f3feff')
   }
   if(e?.kind==='cart'&&(warn===e||hot&&s.age<e.at+12)){
     const [x,y]=point(s.map.slots[1-s.cart])
     box(x-44,y-44,88,88,'#ff614974');frame(x,y,'#ffdd8b')
     text(s.map.slots[s.cart]<s.map.slots[1-s.cart]?'➜':'◀',x,y,49)
   }
   const b=G.broom(s)
   if(b){
     const y=66+96*b.y
     box(18,y-45,864,90,b.wait?'#ff4b455c':'#f4486454')
     for(const m of [-1,1])box(18,y+m*42,864,4,'#ff8564')
     for(let j=0;j<18;j++)text(b.dir===1?'›':'‹',36+(j*48+b.dir*(t*.08%48)),y,32,'#ffdb87')
   }
   for(const p of [...s.map.shade,s.map.start])dark(...point(p),t)
   for(const p of s.map.tins)tin(...point(p),p+s.room)
   for(const p of s.boxes){
     const [x,y]=point(p);oval(x,y+31,43,16,'#051229ad');sprite(6,x,y-4,93,97,p%2===0)
     if(G.has(s,'iron'))sparkle(x+28,y-24,10,'#e1ff86')
   }
   if(s.map.slots.length){
     const [x,y]=point(s.map.slots[s.cart])
     box(x-45,y+20,90,14,'#462950');box(x-42,y+18,84,8,'#ffb357')
     for(const d of [-24,24]){oval(x+d,y+34,11,11,'#170f34');oval(x+d,y+34,5,5,'#86b6bf')}
     sprite(7,x,y-10,78,87)
   }
   const [vx,vy]=point(s.map.vent)
   if(!s.food.length){light(vx,vy,93,'#59ffd5d9');frame(vx,vy,'#94ffb9')}
   sprite(9,vx,vy,102,94)
   if(s.food.length){
     box(vx-24,vy+3,48,29,'#15223e');box(vx-18,vy+6,36,20,'#9a959c')
     for(const d of [-11,0,11])box(vx+d-2,vy+7,5,18,'#3b3b54')
   }else text('↑',vx,vy+6+Math.sin(t*.006)*4,40,'#adffbb')
   for(const p of s.food){
     const [x,y]=point(p)
     light(x,y,72,'#ffab408f');oval(x,y+30,29,9,'#11152b94')
     sprite(4,x,y-4+5*Math.sin(.004*t+p),79,79)
     sparkle(x+26,y-28,5+Math.round(4*Math.sin(t*.005+p)))
   }
   if(!s.star){
     const [x,y]=point(s.map.star)
     light(x,y,72,'#2aedb975');sprite(5,x,y+3*Math.sin(t*.003),70,70);sparkle(x-25,y-26,7,'#a4ffdb')
   }
 }
 function scene(s,t,sub,path,soft,aim){
   if(soft)t=0
   shelf(s,t)
   const b=G.broom(s)
   if(b){
     const y=66+96*b.y
     const x=b.x===-1?(b.dir===1?43:857):66+96*b.x
     light(x,y,75,'#ff6954b0');sprite(8,x,y-45,127,168,b.dir<0,.29*b.dir)
     if(b.wait)text('!',x,y,48,'#ffed86')
   }
   if(path.length){
     for(const p of path){
       const [x,y]=point(p)
       oval(x,y,10,10,'#061839');oval(x,y,6,6,'#ffe992')
     }
     frame(...point(path.at(-1)),'#fff0ae')
   }
   if(aim)for(const d of G.dirs){
     const target=G.flight(s,d)
     if(target>=0){
       const [x,y]=point(target)
       box(x-40,y-40,80,80,'#6ffff348');frame(x,y,'#80fff6')
       text(['↑','→','↓','←'][G.dirs.indexOf(d)],x,y,41)
     }
   }
   const a=point(s.last),z=point(s.pos),flying=s.age<s.glide
   const walk=!soft&&!s.lying&&s.age<s.ready&&s.motion>0
   const f=walk?Math.max(0,(s.ready-s.age-sub)/s.motion):0
   const x=z[0]+(a[0]-z[0])*f,y=z[1]+(a[1]-z[1])*f
   if(s.decoy>s.age){
     const [cx,cy]=point(s.bait)
     g.save();g.globalAlpha=.7
     for(const d of [-1,1])sprite(1,cx+d*(32+15*Math.sin(t*.006)),cy-3,77,75,d<0)
     g.restore()
   }
   const pulse=Math.sin(t*.006),Y=y-(flying?90*Math.sin(f*Math.PI):walk?8*Math.sin(f*Math.PI):pulse*2)
   const w=(G.has(s,'iron')?125:106)-(s.legs===1?9:0),look=s.lying?2:flying?3:walk?Math.floor(t/112)%2:0
   oval(x,y+31,44,15,'#050926ba')
   const c=G.exposure(s)?'#ff604d':G.safe(s)?'#82ffcb':'#fed75a'
   frame(z[0],z[1],c,42)
   light(x,Y,83,G.exposure(s)?'#f35168a1':'#ffb45360')
   if(G.has(s,'wing')&&!flying&&!s.lying)for(const d of [-1,1]){
     oval(x+d*34,Y-15,21,21,'#3ed1c399');oval(x+d*35,Y-15,16,16,'#c5ffffb8')
   }
   if(G.has(s,'feel')&&!s.lying)for(const d of [-1,1]){
      g.beginPath();g.moveTo(x,Y-19);g.quadraticCurveTo(x+d*38,Y-87,x+d*55,Y-55+pulse*6)
      g.strokeStyle='#ffc479';g.lineWidth=4;g.stroke()
      sparkle(x+d*55,Y-55+pulse*6,8)
   }
   g.save()
   if(s.ghost>s.age)g.globalAlpha=.53
   sprite(look,x,Y-7,w,w,s.face<0,walk?.06*Math.sin(t*.03):0)
   g.restore()
   if(s.legs<3){
     box(x-19,y+28,38,8,'#441c37')
     for(let k=0;k<s.legs;k++)box(x-16+k*12,y+29,10,6,'#ff9781')
   }
   if(s.ghost>s.age||s.immune>s.age){
     g.strokeStyle='#bcf9f6';g.lineWidth=3;g.beginPath();g.arc(x,Y-5,48,0,Math.PI*2);g.stroke()
     sparkle(x+34,Y-39,7)
   }
   if(s.lying)text('z Z',x+23,Math.max(32,Y-58-pulse*4),24,'#cbf8ff')
   else if(G.exposure(s))text('!',x+30,Math.max(33,Y-51),36,'#ffe685')
   if(s.fxCell>=0&&s.age-s.fxAt<9&&['star','cheese','gain','crunch','regrow','revive'].includes(s.fx)){
     const [ux,uy]=point(s.fxCell)
     for(let n=0;n<9;n++){const r=25+6*(s.age-s.fxAt),v=n*6.28/9;sparkle(ux+r*Math.cos(v),uy+r*Math.sin(v),7,n%2?'#ffd266':'#aaffbb')}
   }
   if(s.fxAt+5>s.age&&['seen','swept','caught'].includes(s.fx))for(const edge of [0,887]){box(0,edge,900,13,'#ff7565');box(edge,0,13,900,'#ff7565')}
 }
 return {scene,icon,spot,point}
}
