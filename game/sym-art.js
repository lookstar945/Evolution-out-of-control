// Sprite crops remain in source pixels so the lossless and WebP builds share geometry.
window.SymPaint=function({assets,X,Y,ink,paper,mint,gold,ruby,rect,dot,glow,sign,icon,ctx}){
 const S=Symbiosis
 const areas=[[6,6,361,323],[369,7,345,324],[728,5,353,323],[1087,6,359,320],
 [5,372,356,329],[374,366,340,350],[721,369,359,332],[1082,366,360,344],
 [7,733,355,325],[363,722,352,343],[723,731,357,332],[1087,717,355,350]]
 function sprite(id,x,y,w,flip,hMax){
   const idx=S.sprite.indexOf(id)
   if(idx<0)return false
   const [u,v,a,b]=areas[idx],im=assets.sym,scale=im.naturalWidth/1448,g=ctx()
   const h=Math.round(Math.min(hMax,w*b/a))
   w=Math.round(h*a/b)
   g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1)
   g.drawImage(im,u*scale,v*scale,a*scale,b*scale,-Math.round(w/2),-h,w,h);g.restore()
   return true
 }
 const color=s=>({frogDNA:'#9cff98',poolDNA:'#73e5ff',ravenDNA:'#ca9aff',groveDNA:'#a2e663',tabbyDNA:'#ffac54',glassCoil:'#f8b6ff',novaCoil:'#c1afff',gearCoil:'#ffb16c'})[s.sym.active||window.bondLook]||mint
 function splat(p,c,r,t,label){
   const x=X(p),y=Y(p)
   glow(x,y,44,c+'60')
   const pulse=r+Math.sin(t*5)*3
   dot(x,y,pulse,Math.round(pulse*.74),ink,6);dot(x,y,pulse,Math.round(pulse*.74),c,3)
   if(label)sign(label,x,y-4,paper,26)
 }
 function world(s,t,now,h,reduced){
   const b=s.sym,c=color(s),g=ctx(),j=b.job
   g.save()
   for(const [i,p] of b.trail.entries()){
     const x=X(p),y=Y(p)+9
     g.globalAlpha=.55-i*.058
     dot(x,y,13-i,6-i*.47,c)
     rect(x-6,y-4,8,3,paper)
     if(b.active==='groveDNA')for(const a of [-1,1]){rect(x+a*5-3,y-11,6,7,'#7bdf57');rect(x+a*9-3,y-15,6,6,'#b5fa79')}
   }
   g.restore()
   if(b.echo){
     const x=X(b.echo.pos),y=Y(b.echo.pos)
     glow(x,y,58,'#a785ffc4');dot(x,y+9,33,12,'#dca7ff',3)
     g.save();g.globalAlpha=.8
     icon(b.echo.wing?'skyPair':'ravenDNA',x,y+4+Math.sin(t*6)*4,66,!h.flip,62);g.restore()
     sign(b.echo.n,x+23,y-29,paper,21)
   }
   const a=S.plan(s)
   if(a.ok&&a.to!==s.pos){
     const x=X(a.to)+22,y=Y(a.to)-20+Math.sin(5*t)*3
     dot(x,y,11,11,ink);dot(x,y,8,8,c)
     sign('E',x,y,ink,13)
   }
   if(j){
     if(j.id==='acid'&&j.state==='active'){
       for(let i=0;i<53;i++){
         const x=45+(i*59+Math.floor(t*49))%675,y=43+(i*211+Math.floor(t*345))%624
         rect(x,y,3,13,'#c7ff7877')
       }
     }
     if(j.state==='active'&&j.goal>=0)splat(j.goal,mint,26,t,j.id==='acid'?'☂':'✉')
     if((j.state==='active'||j.state==='won')&&j.id==='caravanWay')
       for(const p of j.spots)splat(p,'#ffce6b',25,t,'↔')
     if(j.state==='active'&&j.id==='catWake')splat(S.jumpTarget(s),'#ffae69',25,t,'F')
   }
   const u=reduced?1:Math.min(1,Math.max(0,(now-(h.since??-999))/490))
   if(u<1&&b.beam>=0&&['tongueGrab','twinLight'].includes(h.kind)){
      const x=X(s.pos),y=Y(s.pos)-18,q=Math.sin(Math.PI*u)
      for(let i=1;i<=24;i++){
       const w=i/24*q,tx=x+(X(b.beam)-x)*w,ty=y+(Y(b.beam)-y)*w-22*Math.sin(w*Math.PI)
       dot(tx,ty,6,6,'#541f40');dot(tx,ty,4,4,'#ff8d96')
      }
   }
   if(u<1&&['burstGene','double','green','reward'].includes(h.kind)){
     const x=X(s.pos),y=Y(s.pos)-14
     glow(x,y,56+58*u,c+'80')
     g.save();g.globalAlpha=1-u
     for(let i=0;i<18;i++){
       const angle=i*Math.PI/9+u,r=20+u*83
       rect(x+Math.cos(angle)*r,y+Math.sin(angle)*r,6,8,i%2?paper:c)
     }
     dot(x,y,38+53*u,27+36*u,c,4);g.restore()
   }
 }
 return {world,sprite}
}
