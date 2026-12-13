// Wetland sprites and world-space crossing effects. Only read authoritative simulation state.
window.MigrationPaint=function({assets,X,Y,ink,paper,mint,gold,ruby,rect,dot,glow,sign,icon,context}){
 const M=window.Migration
 const boxes={reed:[25,80,580,473],lotus:[605,103,637,432],twins:[7,698,612,487],village:[622,663,626,525]}
 function cut(id,x,y,w,flip,max){
   const [u,v,sw,sh]=boxes[id],im=assets.guardians,scale=im.naturalWidth/1254
   const h=Math.min(w*sh/sw,max),ctx=context()
   w=Math.round(h*sw/sh)
   ctx.save();ctx.translate(Math.round(x),Math.round(y));if(flip)ctx.scale(-1,1)
   ctx.drawImage(im,u*scale,v*scale,sw*scale,sh*scale,-Math.floor(w/2),-Math.round(h),w,Math.round(h))
   ctx.restore()
 }
 function paw(x,y,t,bright){
   const c=bright?mint:gold
   dot(x,y+6,29,22,ink);dot(x,y+3,26,21,'#985035');dot(x,y,25,20,c)
   dot(x,y,20,16,'#24394e');dot(x,y+4,9,7,c)
   for(const side of [-1,0,1])dot(x+side*10,y-9+Math.abs(side)*3,4,4,side?c:paper)
   dot(x,y,28+Math.sin(t*4)*3,23+Math.sin(t*4)*3,bright?'#8fffd997':'#ffe575b8',2)
 }
 function item(x,y,lane){
   glow(x,y,49,lane?'#ffb051a1':'#5cffe4a1')
   if(lane){
     dot(x,y+13,7,8,ink);dot(x,y+12,4,6,gold)
     dot(x,y-7,16,16,ink);dot(x,y-6,13,14,'#ff923b')
     rect(x-16,y-2,33,13,ink);rect(x-13,y-7,26,15,'#ffa638')
     rect(x-15,y+3,31,7,ink);rect(x-12,y+5,25,3,gold)
     rect(x-7,y-15,9,13,gold);rect(x-8,y-13,5,6,paper)
     rect(x-4,y-26,9,7,ink);rect(x-2,y-24,5,4,gold)
   }else{
     rect(x-22,y-16,44,32,ink);rect(x-19,y-13,38,26,'#ffa75f')
     rect(x-18,y-12,36,22,paper)
     for(let i=0;i<6;i++)for(let a of [-1,1])rect(x+a*(16-3*i)-2,y-12+2*i,5,4,'#c56647')
     dot(x,y+1,6,6,'#ae3353');dot(x-1,y,4,4,ruby)
   }
   rect(x+14,y-26,4,13,paper);rect(x+10,y-22,12,4,paper)
 }
 function tile(s,p,k,t){
   const x=X(p),y=Y(p),f=s.field
   if(k==='G')paw(x,y,t,f.z===4?f.marks:f.used)
   else if(k==='Q')item(x,y-5+Math.sin(t*3)*4,f.lane)
   else if(k==='%'){
     for(let j=-2;j<=2;j++){rect(x+j*11-5,y-32,11,54,ink);rect(x+j*11-2,y-29,5,48,'#78649b')}
     rect(x-14,y-15,28,25,ink);rect(x-11,y-12,22,19,gold);dot(x,y-5,5,5,ink);rect(x-2,y-4,5,8,ink)
   }else if(k==='v'){
      dot(x,y+3,23,11,'#65ffb488',3);dot(x,y+4,8,6,'#86e8b6')
   }else if(k==='H'||k==='K'){
     if((k==='K'?1:0)!==f.tail)dot(x,y,19,11,'#ffcc7955',3)
   }
 }
 function ripple(x,y,w,t){
   dot(x,y,w,17,'#06152996')
   for(let i=0;i<3;i++){
     const q=(i/3+t*.49)%1
     dot(x,y,w*(.7+.45*q),15+17*q,'rgba(125,244,239,'+(.5*(1-q))+')',3)
   }
 }
 function tail(s,t){
   const f=s.field,side=f.tail?'K':'H',tiles=s.map.map((c,i)=>c===side?i:-1).filter(i=>i>=0)
   const x=X(tiles[0]),y=Y(tiles[0])-25,end=Y(tiles.at(-1))+26
   const delta=f.warn?Math.sin(21*t)*8:Math.sin(2*t)*2
   // A broad striped curve joins the back of the cat to the walkable stretch.
   const dir=x<384?-1:1
   for(let layer=0;layer<2;layer++)for(let n=0;n<=32;n++){
     const u=n/32,dx=384+dir*70+(x-384-dir*70)*(1-(1-u)**2)
     const dy=352+(y+23-352)*u+43*Math.sin(Math.PI*u)+delta*u*.4
     const w=24-5*u
     dot(dx,dy,w+3*(1-layer),w+3*(1-layer),layer?(n%9<3?'#bf562b':'#fb963b'):ink)
     if(layer)dot(dx,dy-w*.62,w*.32,4,n%9<3?'#eb7b32':'#ffd476')
   }
   for(let i=0;i<14;i++){
     const p=i/13,dx=x+Math.sin(Math.PI*p)*delta,dy=y+p*(end-y)
     dot(dx,dy,23,18,ink);dot(dx,dy,19,14,i%3===1?'#c85828':'#ff9a37')
   }
   for(let i=0;i<14;i++){
     const p=i/13,dx=x+Math.sin(Math.PI*p)*delta,dy=y+p*(end-y)
     rect(dx-18,dy-10,36,20,i%3===1?'#c45831':'#ffa546')
     rect(dx-15,dy-10,6,19,i%3===1?'#f78438':'#ffcf67')
   }
   dot(x,end,18,13,paper)
   if(f.warn)for(const p of tiles){dot(X(p),Y(p),22,17,ruby,4);sign('!',X(p),Y(p),paper,22)}
 }
 function paint(s,t,now,h,reduce){
   const f=s.field,z=f.z
   const u=reduce?1:Math.min(1,Math.max(0,(now-(h.since??-999))/(h.ms||1)))
   const bob=Math.sin(t*2.3)*4
   for(let j=0;j<18;j++){
     const x=131+(j*107+t*17)%480,y=283+(j*59)%133+4*Math.sin(t*2+j)
     rect(x,y,7+6*Math.sin(j+t),2,'#abffe844')
   }
   if(z===0){
     ripple(384,426,136,t)
     icon('reed',384,437+bob,269,f.flip,210)
     if(h.kind==='tongue'&&u<1){
       const x=X(h.from)*(1-u)+X(s.pos)*u,y=Y(h.from)*(1-u)+Y(s.pos)*u-53*4*u*(1-u)
       const start=f.flip?425:343
       for(let n=0;n<=24;n++){
         const w=n/24;dot(start*(1-w)+x*w,355*(1-w)+y*w+Math.sin(w*Math.PI)*22,8,8,'#ce455d')
         dot(start*(1-w)+x*w,351*(1-w)+y*w+Math.sin(w*Math.PI)*22,5,5,'#ff9a99')
       }
     }
   }else if(z===1){
     const crossing=h.kind==='ride'&&u<1,from=f.pads.indexOf(h.from)
     const q=crossing?from+(from===0?1:-1)*u:M.ferry(s)
     const x=326+q*116,y=Y(f.pads[0])+20+bob
     ripple(x,y-3,105,t)
     icon('lotus',x,y,201,q<.5,150)
     if(f.prior!==1&&!crossing&&q%1===0)dot(X(f.pads[q]),Y(f.pads[q]),29,23,mint,4)
   }else if(z===2){
     glow(384,261,122,'#e7976244');dot(384,333,109,13,'#0e152a9e')
     icon('twins',384,343+bob,228,f.flip,161)
     if(f.opened)for(let j=0;j<6;j++)rect(310+j*29,319-(t*29+j*49)%132,5,6,gold)
   }else if(z===3){
     ripple(384,428,142,t)
     icon('village',384,433+bob,274,f.flip,204)
     for(let i=0;i<5;i++){const y=305-(t*20+13*i)%63;dot(409+i*3,y,4,4,'#cffff07e')}
   }else{
     tail(s,t)
     const x=384+(f.warn?Math.sin(t*16)*8:0)
     ripple(x,422,127,t)
     icon(f.warn||f.marks?'awake':'cat',x,434+bob,335,X(s.map.indexOf(f.tail?'K':'H'))>384,237)
     if(f.marks||f.warn){
       for(let j=0;j<(f.warn?2:1);j++)dot(x+51,253,29+j*14+4*Math.sin(t*8),25+j*12,gold,4)
       sign(f.warn?'!!':'!',x+51,252,paper,28)
     }else sign('z',x+79,245+bob,paper,24)
   }
 }
 return {tile,paint,cut,boxes}
}
