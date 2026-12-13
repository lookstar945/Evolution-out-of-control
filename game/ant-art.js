// The painted playfield and the live ants are separate. Each visible order
// travels its route using simulation progress, never an independent timer.
window.AntTheatre=function(canvas,sheet,river){
 const g=canvas.getContext('2d',{alpha:false}),G=Colony,W=900
 const crops=[
  [8,14,344,320],[407,30,285,306],[765,10,301,325],[1120,20,308,319],
  [64,415,254,268],[383,353,320,356],[726,438,348,240],[1113,371,308,339],
  [0,709,368,338],[376,713,312,350],[712,713,367,350],[1087,712,351,351]]
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function ellipse(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
 function glow(x,y,r,c){
   const a=g.createRadialGradient(x,y,0,x,y,r)
   a.addColorStop(0,c);a.addColorStop(1,'transparent')
   rect(x-r,y-r,2*r,2*r,a)
 }
 function drawPic(i,x,y,w,h=w,flip=false,roll=0,ctx=g){
   if(!sheet.naturalWidth)return
   const [l,t,dx,dy]=crops[i],scale=sheet.naturalWidth/1448,f=Math.min(w/dx,h/dy)
   ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(x),Math.round(y))
   if(flip)ctx.scale(-1,1)
   if(roll)ctx.rotate(roll)
   ctx.drawImage(sheet,l*scale,t*scale,dx*scale,dy*scale,-Math.round(dx*f/2),-Math.round(dy*f/2),Math.round(dx*f),Math.round(dy*f))
   ctx.restore()
 }
 function icon(el,id,w=148,h=128){
   el.width=w;el.height=h;drawPic(id,w/2,h/2,w,h,false,0,el.getContext('2d'))
 }
 const shine=(x,y,r,c)=>{rect(x-2,y-r,4,2*r,c);rect(x-r,y-2,2*r,4,c)}
 function txt(x,y,str,c='#fff2ae',px=24){
   g.textAlign='center';g.textBaseline='middle';g.font='1000 '+px+'px system-ui,"Microsoft YaHei"'
   g.lineWidth=7;g.strokeStyle='#160f31';g.lineJoin='round';g.strokeText(str,x,y);g.fillStyle=c;g.fillText(str,x,y)
 }
 function line(pts,color,width,dashes=[],offset=0){
   g.beginPath();g.lineCap='round';g.lineJoin='round';g.strokeStyle=color;g.lineWidth=width
   g.setLineDash(dashes);g.lineDashOffset=offset
   for(const [i,p] of pts.entries())if(!i)g.moveTo(...p);else g.lineTo(...p)
   g.stroke();g.setLineDash([]);g.lineDashOffset=0
 }
 function path(s,i,via){
   const p=s.plan.p,from=p[0],to=p[i],sign=to[0]>450?1:-1
   if(i===1||i===2)return [from,[450+sign*109,738],[to[0]-sign*90,to[1]-13],to]
   if(i===3)return [from,[476,668],to]
   const r=via||s.path||(G.job(s,5)?5:4),x=p[r][0],d=x>450?1:-1
   const pts=[from,[450+d*124,700],[x-d*40,592],[x,514],[x,443]]
   if(i<=5)return pts
   pts.push([x,344],[x+12*d,290])
   if(i===8)pts.push([450+148*d,241],to)
   else if(Math.sign(to[0]-450)===d)pts.push(to)
   else pts.push([450,260],[to[0]+91*d,261],to)
   return pts
 }
 function locate(pts,t){
   const ls=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1]))
   let a=Math.min(1,Math.max(0,t))*ls.reduce((n,l)=>n+l,0)
   for(let i=0;i<ls.length;i++){
     if(a<=ls[i]||i===ls.length-1){
       const [x,y]=pts[i],dx=pts[i+1][0]-x,dy=pts[i+1][1]-y
       return [x+dx*a/ls[i],y+dy*a/ls[i],dx<0]
     }
     a-=ls[i]
   }
 }
 function walk(id,x,y,w,flip,t,phase=0,moving=true){
   const beat=moving?Math.sin(t*.018+phase):0
   ellipse(x,y+w*.32,w*.4,w*.098,'#090e2bb0')
   drawPic(id,x,y-Math.abs(beat)*w*.054,w,w,flip,beat*.064)
 }
 function trail(pts,c,t,moving){
   line(pts,'#031c2aba',18)
   line(pts,c,10,[2,15],moving?-t*.038:1)
   line(pts,'#fffee4b0',4,[1,16],moving?-t*.038:1)
 }
 function crossing(s,id,t){
   const [x,y]=s.plan.p[id],built=s.path===id,other=s.path&&!built
   const q=G.job(s,id),amount=built?1:q?q.progress/q.limit:0
   g.save()
   if(other)g.globalAlpha=.47
   if(id===4){
     for(const k of [0,1]){
       const y=k?498:360
       for(const sign of [-1,1]){
         rect(x+sign*48-9,y-16,18,39,'#2a2032')
         rect(x+sign*48-6,y-14,12,32,'#ba7140')
         rect(x+sign*48-6,y-14,6,31,'#f3ac5a')
         rect(x+sign*48-9,y-19,18,8,'#ffcb7b')
       }
     }
     for(const d of [-42,42]){
       line([[x+d,363],[x+d,495]],'#2a1638',7)
       line([[x+d,363],[x+d,495]],built?'#ffd876':'#bc8250',4)
     }
     if(amount){
       const n=Math.ceil(amount*10)
       for(let i=0;i<n;i++){
         const yy=497-i*14
         rect(x-40,yy,80,11,'#5e302a');rect(x-40,yy,80,6,i%2?'#ebb85f':'#d79950')
       }
       const count=built?G.crew(s,4):0
       for(let a=0;a<count;a++)walk(2,x+(a%2?12:-12),484-(a+.5)*124/count,47,!!(a%2),t,a,false)
       if(built&&(!G.leftBehind(s)))drawPic(6,x+67,420+Math.sin(t*.004)*4,79,69)
     }else{
       drawPic(3,x,413,93,82)
     }
   }else{
     // Hollow fallen tree, water under the bark. The dark knot opens as diggers work.
     const branch=[[x+4,513],[x-14,454],[x+8,395],[x,352]]
     line(branch,'#24192f',103);line(branch,'#764239',92);line(branch,'#a75c35',72)
     for(let i=0;i<5;i++)line(branch.map(([x,y],j)=>[x-32+i*16+(j%2)*5,y]),i%2?'#673639':'#cb8449',5,[23,15],i*7)
     for(const k of [-1,1]){ellipse(x+k*31,364,24,15,'#2e6541');ellipse(x+k*32,358,20,8,'#81ba52')}
     if(built){
       line([[x,491],[x,371]],'#2d1e34',61)
       line([[x,491],[x,371]],'#ffdfa2',6,[3,14],-t*.02)
       for(const yy of [358,500]){ellipse(x,yy,38,19,'#d19a4e');ellipse(x,yy,29,14,'#231f32')}
     }else{
       ellipse(x,419,41,36,'#ebac61');ellipse(x,419,33,29,'#67373a')
       ellipse(x,418,17+amount*14,14+amount*12,'#181e32')
       drawPic(3,x+27,404,70,68,true)
     }
   }
   g.restore()
 }
 function task(s,j,t,sub){
   const i=j.i,pts=path(s,i,i===4||i===5?i:0)
   const pct=Math.min(1,(j.progress+sub*G.rate(s,i))/j.limit)
   const haul=i===8,back=i!==4&&pct>.64
   const progress=haul?pct:i===4?Math.min(1,pct*1.3):Math.min(1,pct/.43,(1-pct)/.36)
   const [x,y,flip]=locate(pts,progress)
   const moving=G.rate(s,i)>0
   if(haul){
     glow(x,y-34,100,'#ffcb4899')
     for(let k=0;k<j.n;k++){
       const offset=k-(j.n-1)/2
       walk(2,x+offset*31,y+8+(k%2)*11,57,flip,t,k*1.7,moving)
     }
     drawPic(G.final(s)?5:7,x,y-48-(moving?Math.sin(t*.01)*4:0),120,107,flip)
   }else{
     const followers=back&&[1,2,6].includes(i)?G.added(s,i):0
     for(let k=j.n+followers-1;k>=0;k--){
       const [px,py,dir]=locate(pts,progress+(back?1:-1)*k*.063)
       walk(k>=j.n?4:s.jobs[0]===j&&!k&&G.free(s)===0?0:i===5||i===4?3:i===3&&back?2:1,px+((k%3)-1)*15,py+Math.floor(k/3)*23,48,back?!dir:dir,t,k,moving)
     }
     if(i===3&&back)drawPic(6,x-7,y-29,76,54)
     if(i===7&&back)drawPic(9,x,y-29,49,50)
     if(!moving)txt(x,y-40,'Ⅱ','#fff8a8',25)
   }
 }

 // Small original pixel landmarks sit under all trails and hit targets.
 const foil=[
  '..........nnnnnn..........',
  '.nn.....nnhhhhhhnn.....nn.',
  '.nhnn..nhhhpwwppphn..nnhn.',
  'nhpppnnwhppwwpppppwnnppphn',
  'nrhhppnsppwwppprrpsnpphhrn',
  '.nrppsnspwwppprrrrsnspprn.',
  'nrpppsnrrppprrrrrrsnsppprn',
  'nrssnn.nrsrrrrrrrsn.nnssrn',
  '.nnn....nnssssssnn....nnn.',
  '..........nnnnnn..........']
 const wellie=[
  '....nnnnnnnnnnnnnnnn..',
  '...nlllllllllllllllyn.',
  '...nyyyyyyyyyyyyyyyyn.',
  '...noooooooooooooooon.',
  '....nylyyyyyyyyyyoon..',
  '....nylyyyyyyyyyyoon..',
  '....nylyyyynnyyyyoon..',
  '....nylyyynhhnyyyoon..',
  '....nylyyyynnyyyyoon..',
  '....nylyyyyyyyyyyoon..',
  '....nylyyyyyyyyyyoon..',
  '....nyyyyyyyyyyyyoon..',
  '...nllyyyyyyyyyyyoon..',
  '..nlyyyyyyyyyyyyyoon..',
  '.nlyyyyyyyyyyyyyooon..',
  'nyyyyyyyyyyyyyooooon..',
  'noooooooooooooooooon..',
  'nkkkkkkkkkkkkkkkkkkn..',
  '.nnnnnnnnnnnnnnnnnn...']
 function stamp(grid,x,y,unit,angle,palette){
   g.save();g.translate(x,y);g.rotate(angle)
   const w=grid[0].length/2,h=grid.length/2
   for(const [j,row] of grid.entries()){
     for(let i=0;i<row.length;i++){
       const color=palette[row[i]]
       if(color)rect((i-w)*unit,(j-h)*unit,unit,unit,color)
     }
   }
   g.restore()
 }
 function scenery(s,t){
   if(s.room===0){
     const pink={n:'#211c37',r:'#b02a52',p:'#ff5367',h:'#ffbd83',s:'#76294b',w:'#fffacc'}
     for(const [x,y,size,rot] of [[125,195,4,-.32],[767,249,3,.46],[689,136,2,-.61]]){
       ellipse(x,y+14,size*12,size*4,'#06182da1')
       stamp(foil,x,y,size,rot,x<200?pink:{...pink,p:'#32deb5',r:'#2298a5',s:'#245785',h:'#a8ffbc'})
       shine(x+size,y-size*3,7+4*Math.sin(t*.002+x),'#fff1c1')
     }
   }else if(s.room===1){
     ellipse(446,345,100,22,'#06182da1')
     stamp(wellie,445,293,7,Math.PI-.36,{n:'#201f3c',l:'#ffe595',y:'#eaa441',o:'#a15340',h:'#83cab5',k:'#406369'})
     for(let k=0;k<6;k++){
       const y=(t*.05+k*9)%54
       rect(462+(k%3)*9,y+349,6,10,'#8fe2ffbe')
     }
   }else if(s.room===2){
     const lit=G.lamp(s)
     if(!lit)rect(0,0,W,W,'#07063359')
     const cord=[[0,273],[185,306],[450,339],[710,306],[900,268]]
     line(cord,'#070e20',11);line(cord,'#755a6d',4)
     for(let j=0;j<11;j++){
       const [x,y]=locate(cord,(j+.5)/11)
       rect(x-6,y,13,16,'#282438');rect(x-9,y+12,19,6,'#bf855b')
       const tone=lit?j%2?'#84ffe9':'#ffda5c':'#536592'
       if(lit)glow(x,y+26,58,j%2?'#75ffcebd':'#ffc146ce')
       rect(x-9,y+18,19,13,tone);rect(x-6,y+31,13,5,tone)
       if(lit)rect(x-5,y+19,5,9,'#fffdda')
     }
   }else if(s.room===3){
     const on=G.storm(s)==='wing',c=on?'#ff957a':'#ffe5a8'
     ellipse(450,287,104,49,'#1e182e');ellipse(450,282,104,48,'#917974')
     ellipse(450,282,96,43,'#40445c');ellipse(450,282,75,34,c);ellipse(450,282,70,30,'#45475e')
     rect(418,262,14,40,c);rect(468,262,14,40,c);rect(430,276,41,11,c)
     for(const x of [364,537]){glow(x,280,26,'#ff7846be');shine(x,280,7,c)}
     const e=G.weather(s)
     if(e?.kind==='wing'&&!on&&e.at-s.age<=50)drawPic(8,450,243+5*Math.sin(t*.006),116,91)
   }else{
     for(let k=0;k<34;k++){
       const x=27+(k*239)%850,y=k<17?318+(k*31)%40:514+(k*43)%39
       const aura=k%3?'#fac0dc':'#ffe18a'
       rect(x-2,y-12,5,27,'#93c954')
       if(G.lamp(s)||k%3===0){
         const r=5+Math.round(2*Math.sin(k+t*.002))
         for(const [u,v] of [[0,1],[0,-1],[-1,0],[1,0]])rect(x+u*r-r/2,y-12+v*r-r/2,r+2,r+2,aura)
         rect(x-2,y-14,6,6,'#ef9422')
       }else rect(x-4,y-14,10,10,'#69aa58')
     }
     if(s.delivered)for(let k=0;k<27;k++){
       const x=(k*37+.03*t)%940-20,y=(k*83+.048*t)%940-40
       rect(x+Math.sin(y*.033)*7,y,7,5,k%2?'#ffeca0':'#ffbad9')
     }
   }
 }
 function scene(s,time,sub,soft=false){
   const t=soft?0:time,p=s.plan.p,bad=G.storm(s),call=s.speedUntil>s.age
   const rain=bad==='rain',tide=bad==='tide',fly=bad==='wing'
   rect(0,0,W,W,'#0c3742')
   if(river.naturalWidth){
     g.save();if(s.room%2){g.translate(W,0);g.scale(-1,1)}
     g.drawImage(river,0,0,W,W);g.restore()
   }
   rect(0,0,W,W,['#04142a25','#0628465f','#1b124979','#46184944','#8e522a22'][s.room])
   scenery(s,t)
   const shimmer=tide?44:8
   if(tide){rect(0,340,W,190,'#1fb9f242');rect(0,359,W,149,'#0d95d970')}
   for(let k=0;k<84;k++){
     const x=(k*157+t*(tide?.22:.057))%950-25,y=380-shimmer+((k*71+12)%(108+2*shimmer))
     rect(x,y,10+(k%7)*3,k%2?3:2,k%3?'#aefff478':'#42daff72')
     if(k%7===0)shine(x+3,y,Math.round(4+Math.sin(k+t*.005)*3),'#fffbaa')
   }
   for(let i=0;i<46;i++){
      const x=22+(i*237)%860,y=22+(i*637)%852+Math.sin(i+t*.003)*7
      const r=Math.max(0,Math.sin(t*.002+i))
      if(r>.2){glow(x,y,16,'#80e99974');rect(x,y,3,3,'#fffb99')}
   }
   for(const i of [1,2,3])if(!s.done.includes(i)&&!(i===3&&(s.path===5||G.has(s,'silk'))))trail(path(s,i),G.job(s,i)?'#ffe58f':'#cfad7175',t,!!G.job(s,i))
   for(const r of [4,5]){
     const active=s.path===r||G.job(s,r)
     const pts=path(s,8,r)
     if(active||!s.path)trail(pts,active?'#acef9e':'#c7b97d72',t,active)
   }
   if(s.path)for(const i of [6,7])if(G.live(s,i)&&!s.done.includes(i)&&!(i===6&&s.drifted)){
     trail(path(s,i).slice(5),G.job(s,i)?'#ffe58f':'#aad3c1b5',t,!!G.job(s,i))
   }
   crossing(s,4,t);crossing(s,5,t)
   for(const i of s.jobs)if(i.i>=6)trail(path(s,i.i),'#ffef93',t,true)
   for(const i of [1,2,3,6,7,8]){
     if(!G.live(s,i))continue
     const [x,y]=p[i],done=s.done.includes(i),j=G.job(s,i)
     const spent=done||i===6&&s.drifted||i===3&&(s.path===5||G.has(s,'silk'))
     if(i===8){
       glow(x,y,126,s.path?'#fff2898f':'#354573aa')
       drawPic(10,x,y-7,168,140)
       if(s.delivered)drawPic(7,x-64,y+9,55,55)
     }else if(i===7){
       g.save();if(!done)g.globalAlpha=.65
       glow(x,y,90,done?'#ffe154ee':'#37deff5a');drawPic(9,x,y-7,105,103);g.restore()
     }else if(!spent&&!(j&&j.progress>j.limit*.64)){
       ellipse(x,y+13,58,14,'#071425b5')
       if(i===3){glow(x,y,87,'#96f080aa');drawPic(6,x,y-14+Math.sin(t*.0035)*4,137,96)}
       else{
         if(i===6){
           drawPic(6,x,y+9+Math.sin(t*.004)*5,161,107)
           if(G.usesRaft(s)&&!j){
             const left=Math.ceil((s.plan.deadline-s.age)/10)
             txt(x,y-88,left+'s',left<=10?'#ff8775':'#fff3a6',29)
           }
         }
         const n=G.added(s,i)
         for(let k=0;k<n;k++)drawPic(4,x+42*(k-(n-1)/2),y-19+4*Math.cos(k+t*.004),85,81,x>450)
         if(!j)txt(x+60,y-56,'+'+n,'#ddff8c',32)
       }
     }else if(spent&&i!==3)drawPic(6,x,y-5,61,57,true)
   }
   const [bx,by]=p[0],n=G.free(s),cargo=G.job(s,8)
   ellipse(bx,by+35,121,34,'#141f2eb5')
   if(!cargo&&s.delivered<G.here(s).loads){
      glow(bx+33,by-8,113,'#ffc035bc')
      drawPic(G.final(s)?5:7,bx+36,by-16,121,119)
      if(!G.final(s))drawPic(5,bx+91,by-29,77,75)
   }
   if(n>0)walk(0,bx-63,by,100,false,t,0,false)
   for(let k=1;k<n;k++){
      const a=k-1,dx=(a%8-3.5)*37
      walk(1,bx+dx,by+54+Math.floor(a/8)*22+6*Math.sin(k),42,k%8>4,t,k,false)
   }
   if(call){
     glow(bx-56,by,91,'#50ffbc66')
     for(let k=0;k<8;k++)shine(bx-53+67*Math.sin(.785*k+t*.003),by+58*Math.cos(k*.785+t*.003),7,'#b0ffd6')
   }
   for(const j of s.jobs)task(s,j,t,soft?0:sub)
   if(s.age-s.fxAt<8&&s.fxSite&&['open','rescued','leaf','lamp','safe','clear'].includes(s.fx)){
     const [x,y]=p[s.fxSite],age=s.age-s.fxAt
     for(let i=0;i<11;i++){
       const a=i*2.4,r=36+age*9
       shine(x+r*Math.cos(a),y+r*Math.sin(a)-age*6,10-age,i%2?'#b5ffb2':'#fff186')
     }
   }
   if(rain){
     rect(0,0,W,W,'#08224033')
     for(let i=0;i<105;i++){
       const x=960-(i*317+t*.15)%990,y=(i*675+t*.67)%960-30
       line([[x,y],[x-6,y+26]],'#a6e7fa96',2)
     }
   }
   if(fly){
     const e=G.weather(s),k=(s.age-e.at)/(e.end-e.at),x=soft?718:-140+1180*k,y=240+Math.sin(6.28*k)*100
     ellipse(x-10,y+104,113,46,'#07122480')
     drawPic(8,x,y,241,197,false,Math.sin(t*.007)*.11)
   }
 }
 return {scene,icon}
}
