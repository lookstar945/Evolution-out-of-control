// A small original rooftop diorama. Its 16 lamps and four flower colours
// come from the trip. Each pose can be rendered directly, including the last.
window.RoofFinale=function({stamp,z,ends,gear,soft}){
 let timer=0
 const pieces=new Map()
 if(location.protocol==='file:'&&window.embeddedArt?.card1){
   for(const id of [0,1,2,3,10]){
     const piece=new Image()
     piece.src=window.embeddedArt[id===0?'snail/plain':'card'+id]
     pieces.set(id,piece)
   }
 }
 function cutout(id,x,y,w,h,g,flip){
   const img=pieces.get(id)
   if(!img?.naturalWidth){stamp(id,x,y,w,h,g,flip);return}
   const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight)
   const a=Math.round(img.naturalWidth*scale),b=Math.round(img.naturalHeight*scale)
   g.save();g.translate(Math.round(x),Math.round(y))
   if(flip)g.scale(-1,1)
   g.drawImage(img,-(a>>1),-(b>>1),a,b);g.restore()
 }
 const stop=()=>{clearTimeout(timer);timer=0}
 const mix=(a,b,f)=>a+(b-a)*f
 const clip=t=>Math.max(0,Math.min(1,t))
 const ease=t=>1-(1-clip(t))**3
 const palettes={
   bud:['#101947','#343a82','#6356a8','#e180ae','#ffd5b6','#594879','#253968','#122a4b','#8efbca'],
   street:['#131d53','#59498d','#b0528d','#ff906d','#ffdc81','#884773','#4b3267','#231e43','#ff8c96'],
   dawn:['#3348a4','#9874c0','#ff949e','#ffbb79','#fff8a3','#bf707c','#644678','#292b51','#ffdf57']
 }
 function draw(c,a,t){
   const g=c.getContext('2d')
   if(!g)return false
   const p=palettes[a.ending],dawn=a.ending==='dawn',bud=a.ending==='bud'
   g.imageSmoothingEnabled=false
   const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
   const disc=(x,y,r,col)=>{
     for(let j=-r;j<=r;j+=2){
       const w=Math.round(Math.sqrt(r*r-j*j))
       box(x-w,y+j,2*w+1,2,col)
     }
   }
   const star=(x,y,col,w=3)=>{box(x-w,y,2*w+2,2,col);box(x,y-w,2,2*w+2,col)}
   const light=(x,y,r,col)=>{
     const fade=g.createRadialGradient(x,y,0,x,y,r)
     fade.addColorStop(0,col);fade.addColorStop(1,col.slice(0,7)+'00')
     box(x-r,y-r,r*2,r*2,fade)
   }
   const sky=g.createLinearGradient(0,0,0,127)
   p.slice(0,5).forEach((color,i)=>sky.addColorStop(i/4,color))
   box(0,0,480,200,sky)
   for(let i=0;i<56;i++){
     const x=(i*101+13)%480,y=i*31%66
     if(i%7)box(x,y,i%2+1,1,'#ffe7c8a8')
     else star(x,y,'#ffedc7',2)
   }
   const sunY=Math.round(115-(bud?55:dawn?70:57)*ease(t*1.7))
   const sunX=bud?308:dawn?247:190
   light(sunX,sunY,93,'#ffb552e6')
   disc(sunX,sunY,bud?21:43,bud?'#fff6cf':'#fff7aa')
   if(bud)disc(sunX-8,sunY-6,18,'#6056a1')
   for(let i=0;i<15;i++){
     const x=(i*89%542)-47+Math.round(13*t),y=31+(i*19)%52,w=10+(i*21%40)
     box(x,y,w,3,'#ffbe988e');box(x+6,y-3,w>>1,4,'#ffb69b83')
     box(x+8,y+3,w+10,1,'#fff5aea6')
   }
   for(let k=0;k<3;k++){
     let x=-3
     for(let i=0;x<480;i++){
       const w=8+k*7+((i+13*k)*19)%13
       const y=60+k*17+((i*i+31*k)*17)%38+Math.round((1-Math.abs(x-240)/240)*17)
       box(x,y,w,148-y,p[5+k]);box(x+2,y-3,w-4,3,p[5+k])
       if(i%3===1){box(x+4,y-10,4,8,p[5+k]);box(x+5,y-15,1,8,p[5+k])}
       if(k)for(let u=x+4;u<x+w-4;u+=6)for(let v=y+5;v<143;v+=8){
         const on=(u*61+v*19)%47<Math.floor((a.jars+1)*1.6*ease(t*1.26))
         box(u,v,3,4,on?'#ffeaa1':'#a98ab330')
       }
       x+=w+2
     }
   }
   // A cord from each corner, hung with one glass lamp per stop.
   for(let side=0;side<2;side++){
     const at=x=>side?479-x:x,cord=x=>Math.round(7+24*Math.sin(x*Math.PI/190)+x*.046)
     for(let x=0;x<=190;x++)box(at(x),cord(x),1,3,'#232341')
     for(let i=0;i<8;i++){
       const n=side?15-i:i,u=11+i*23,x=at(u),y=cord(u)+9
       const lit=!!(a.stops[n][2]&1)&&t>=(n+1)*.034
       if(lit)light(x,y,19,'#ffee69e0')
       box(x-1,y-8,3,6,'#241e3a');box(x-4,y-4,9,11,'#281d40')
       box(x-3,y-6,7,3,lit?'#c77649':'#53526b')
       box(x-3,y-2,7,7,lit?'#ffb733':'#4d5778')
       box(x-2,y-1,4,4,lit?'#fff8ac':'#7187a0')
     }
   }
   // Rooftop brickwork, pipes and leaves.
   box(0,145,480,55,'#111b39')
   box(0,145,480,4,'#ffc07d')
   for(let y=150;y<=195;y+=12)for(let x=y%24<12?-22:0;x<480;x+=44){
     box(x,y,42,10,y===150?'#885270':'#44375a')
     box(x+1,y,40,2,'#bc776d5e');box(x+26,y+4,9,2,'#281a4090')
   }
   for(let i=0;i<60;i++){
     const x=i*71%480,y=175+i*23%17
     box(x-7,y-3,14,25,'#072738')
     box(x-5,y-8,10,10,'#12534b');box(x-2,y-10,7,3,'#43a175')
   }
   // The four friends gather around the seed. No artwork is stretched.
   for(const [id,x,w,flip] of [[0,54,83,false],[1,142,86,false],[2,338,77,true],[3,425,83,true]]){
     const jump=clip((t-.30-id*.083)*4)
     const y=149-w*.35-12*4*jump*(1-jump)
     box(x-31,148,62,5,'#1d1e3dbd')
     cutout(id,x,y,w,w,g,flip)
   }
   const garden=new Set(a.stops.flatMap((r,i)=>r[2]&4?[i>>2]:[]))
   const hues=['#ffa15c','#6dffd6','#6cddff','#ffa6ee']
   function bloom(x,y,h,scale,col){
     const high=Math.round(h*scale)
     if(!high)return
     box(x-3,y-high,7,high+1,'#103746');box(x-1,y-high,3,high,'#74bd53')
     for(const side of [-1,1]){
       const v=y-Math.round(high*(side<0 ? .38 : .60))
       for(let i=0;i<5;i++){
         box(x+side*(4+i*3)-4,v-i*2,9,6,'#13534b')
         box(x+side*(4+i*3)-3,v-i*2-1,7,3,i>2?'#d8f967':'#7ed44d')
       }
     }
     if(scale<.65)return
     const rad=Math.round((h<35?4:7)*scale)
     light(x,y-high,rad*4,col+'a8')
     for(let i=0;i<6;i++){
       const a=i*Math.PI/3
       disc(x+Math.cos(a)*rad*1.45,y-high+Math.sin(a)*rad*1.45,rad,col)
     }
     disc(x,y-high,rad,dawn?'#a05325':'#a25135');disc(x,y-high-1,rad-2,'#ffed86');box(x-2,y-high-3,3,3,'#fff')
   }
   for(const [i,x] of [47,128,354,427].entries()){
     if(garden.has(i))bloom(x,191,25,ease((t-.58-i*.047)*5),hues[i])
   }
   box(184,146,112,15,'#221e36');box(190,149,100,15,'#863d43')
   box(184,146,112,6,'#db6f50');box(185,146,110,2,'#ffcd7e')
   box(201,154,76,3,'#bc5040')
   const growth=ease((t-.21)*1.7)
   if(!bud){
     for(const d of [-1,1])bloom(240+d*34,144,dawn?46:33,ease((t-.48)*2.3),dawn?'#ffb34b':'#ff91b1')
   }
   light(240,123,50,'#ffb52998')
   if(bud){
     const h=30*growth
     box(237,145-h,6,h,'#7ff977')
     for(const side of [-1,1])for(let i=0;i<8*growth;i++){
       box(235+side*i*3,145-h-i*2,10,8,'#2dc67b');box(235+side*i*3,144-h-i*2,8,3,'#baff78')
     }
     light(240,119-h,23,'#79ffe986');star(240,123-h,'#fff998',5)
   }else bloom(240,144,dawn?81:72,growth,dawn?'#ff9e23':p[8])
   cutout(10,240,139,40,41,g)
   for(let i=0;i<24;i++){
     const x=(i*101+53)%480+Math.sin(i+t*3)*6,y=178-((i*73+t*53)%114)
     if(i%3===0)star(x,y,'#fff8b8',3);else box(x,y,3,3,'#fff790')
   }
   return true
 }
 function scene(host,a){
   stop()
   const c=document.createElement('canvas');c.width=480;c.height=200;c.id='tDawn'
   c.setAttribute('role','img')
   c.setAttribute('aria-label',ends[a.ending][0]+z(' · 屋顶上亮起的灯笼数 ',' · Lit rooftop lamps ')+a.jars)
   host.append(c)
   const start=performance.now()
   function frame(){
     timer=0
     if(!c.isConnected)return
     const t=soft()||document.hidden?1:clip((performance.now()-start)/2080)
     try{
       if(!draw(c,a,t))throw Error('no canvas')
       host.classList.add('dawnReady')
       if(t<1)timer=setTimeout(frame,55)
     }catch{c.remove();host.classList.remove('dawnReady')}
   }
   frame()
 }
 function card(a){
   const c=document.createElement('canvas'),r=document.createElement('canvas')
   c.width=960;c.height=814;r.width=480;r.height=200
   const g=c.getContext('2d')
   if(!g||!draw(r,a,1))return null
   g.imageSmoothingEnabled=false;g.fillStyle='#101d39';g.fillRect(0,0,960,814)
   g.drawImage(r,0,0,960,400)
   function title(value,y,size,color,max=891){
     g.fillStyle=color;g.font='900 '+size+'px system-ui, sans-serif'
     g.textAlign='center';g.fillText(value,480,y,max)
   }
   title(z('末 日 异 变   ·   进 化 失 控','AFTERGLOW   /   WILD SHIFT'),448,28,'#83f6d7')
   title(ends[a.ending][0],526,61,'#ffdf82')
   title([a.path,a.gift,a.trait].map(id=>gear[id][0]).join('   ·   '),583,30,'#ffebce')
   const labels=z(['萤火罐','星邮戳','花种','步数'],['Jars','Stamps','Blooms','Moves'])
   const values=[a.jars+'/16',a.stamps+'/6',a.flowers+'/4',String(a.steps)]
   for(let i=0;i<4;i++){
     const x=44+220*i
     g.fillStyle='#18354e';g.fillRect(x,617,210,100)
     g.fillStyle='#90f7d9';g.font='700 25px system-ui';g.fillText(labels[i],x+105,650)
     g.fillStyle='#fff0bf';g.font='900 41px system-ui';g.fillText(values[i],x+105,698)
   }
   title(z('屋顶花园    /    旅途手记里输入 #','Rooftop Garden    /    Enter #')+a.seed+z('  挑战同路',' in Journal to replay'),779,29,'#fff3cd')
   return c.toDataURL('image/png')
 }
 return {scene,stop,card}
}
