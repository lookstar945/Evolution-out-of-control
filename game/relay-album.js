// A small, versioned local collection. The active puzzle, undo stack and
// route history never enter the portable album. Merging is idempotent.
globalThis.RoofAlbum=(()=>{
 const G=RoofRelay
 const lists={stamps:G.visitors,pairs:['01','02','03','12','13','23'],blooms:[0,1,2,3],
   endings:['bud','street','dawn'],gear:['wind','root','pipe','bell','wings','dew']}
 const peaks={reach:16,post:6,jars:16,both:1}
 const thresholds=[0,3,6,10]
 const fresh=()=>({stamps:[],pairs:[],blooms:[],endings:[],gear:[],reach:0,post:0,jars:0,both:0,style:0})
 const meters=p=>[
   [p.reach,1],[p.stamps.length,1],[p.pairs.length,1],[p.both,1],
   [p.blooms.length,4],[p.post,6],[p.reach,16],[p.jars,16],
   [p.pairs.length,6],[p.gear.length,6],[p.stamps.length,10],[p.endings.length,3]
 ].map(([v,n])=>[Math.min(v,n),n])
 const badges=p=>meters(p).flatMap(([v,n],i)=>v===n?[i]:[])
 function valid(p){
   if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==Object.keys(fresh()).length)return false
   for(const [k,items] of Object.entries(lists)){
     const a=p[k]
     if(!Array.isArray(a)||a.length>items.length||a.length!==new Set(a).size||a.some(x=>!items.includes(x)))return false
   }
   for(const [k,max] of Object.entries(peaks))if(!Number.isSafeInteger(p[k])||p[k]<0||p[k]>max)return false
   return p.jars<=p.reach&&p.post<=p.stamps.length&&p.post<=p.reach&&
     !!p.endings.length===(p.reach===16)&&(!p.both||p.post>0&&p.blooms.length>0)&&
     Number.isInteger(p.style)&&badges(p).length>=thresholds[p.style]
 }
 function merge(p,other){
   const result=fresh()
   for(const [k,items] of Object.entries(lists))result[k]=items.filter(x=>p[k].includes(x)||other[k].includes(x))
   for(const k of Object.keys(peaks))result[k]=Math.max(p[k],other[k])
   result.style=p.style
   return result
 }
 function bank(p,s){
   const a=fresh()
   a.reach=s.done.length
   a.post=G.stats(s).stamps
   a.jars=G.jars(s)
   a.both=Number(s.done.some(d=>d.stamp&&Number.isInteger(d.bloom)))
   a.stamps=s.done.map(d=>d.stamp)
   a.pairs=s.done.map(d=>d.combo)
   a.blooms=G.flowers(s)
   a.gear=[s.path,s.gift,s.trait]
   if(s.phase==='win')a.endings=[G.score(s).ending]
   return merge(p,a)
 }
 function hunt(id,seed){
   if(!G.visitors.includes(id))return null
   // Beginners meet an old neighbour at stop 2, the new pairs wait at 4.
   const room=G.visitors.indexOf(id)<6?1:3
   for(let n=0;n<256;n++){
     const k=((seed+n)>>>0)||1
     if(G.guests(k)[room]===id)return {seed:k,room}
   }
   return null
 }
 function pack(album){return JSON.stringify({format:'afterglow-garden-1',album})}
 function unpack(text){
   if(typeof text!=='string'||text.length>4096)return null
   try{
     const data=JSON.parse(text)
     return data?.format==='afterglow-garden-1'&&valid(data.album)?merge(data.album,fresh()):null
   }catch{return null}
 }
 return {lists,thresholds,meters,badges,valid,fresh,bank,merge,hunt,pack,unpack}
})()

// Uses the game's modal and the same art cutouts as the live board.
globalThis.RoofBook=({z,el,bind,guests,combos,ends,gear,mission,icon,art,show,focus,btn,body,pop,put,back,profile,commit,request,random})=>{
 const A=RoofAlbum
 const medals=[
   [11,z('第一盏灯','Porch light'),z('通过第一站。','Clear your first stop.')],
   [4,z('街坊来信','First letter'),z('接应一位街坊并过站。','Get a visitor stamp and finish that stop.')],
   [1,z('默契搭档','In sync'),z('使用一次合技并过站。','Use a duo and finish that stop.')],
   [21,z('花与星','Full hands'),z('接应成功后带罐走温室，同站拿花种和邮戳。','Earn a stamp and bring the jar to the greenhouse at the same stop.')],
   [33,z('四季满园','Four seasons'),z('在四个街区的奇遇站带罐走温室，集齐四种花。','Bring jars to the greenhouse at visitor stops in all four districts.')],
   [31,z('夜班邮差','Night courier'),z('一趟旅程盖满 6 枚邮戳。','Collect all 6 stamps on one trip.')],
   [10,z('屋顶重逢','Reunion'),z('走完 16 站。','Finish all 16 stops.')],
   [12,z('整城萤火','Firefly dawn'),z('一趟旅程带回 16 罐萤火。','Collect all 16 jars in one trip.')],
   [2,z('配合无间','All together'),z('让六组搭档都用过合技并完成本站。','Finish stops using all six different duos.')],
   [25,z('另一种可能','New paths'),z('多次旅行，在第 4、8、12 站选齐六种进化。','Try both choices at stops 4, 8 and 12 across trips.')],
   [34,z('屋顶全家福','Everyone’s here'),z('跨路线接应全部 10 位街坊。','Collect all 10 visitor stamps across trips.')],
   [35,z('天亮以前','Before light'),z('读到 3 个萤火结局。','Find all 3 firefly endings.')]
 ]
 const titles=z(['成就','街坊','合技','结局'],['Badges','Friends','Duos','Endings'])
 const styles=z(['橙光','薄荷','晴空','星莓'],['Amber','Mint','Sky','Berry'])
 const flowerNames=z(['糖纸菊','奶酪铃','雨棚兰','晨星花'],['Candy','Cheese','Rain','Dawn'])
 const endingRules=z(['0～9 罐','10～15 罐','16 罐'],['0–9 jars','10–15 jars','16 jars'])
 const tabNames=['medals','stamps','pairs','endings']
 let tab=0,pick=0
 function initPage(title){
   show('album',title)
   const x=el('button','×','albumExit')
   x.setAttribute('aria-label',z('关闭图鉴','Close album'))
   body.append(bind(x,back))
   put('tTag',z('屋顶花园   ✦   本机收藏','ROOFTOP GARDEN   ✦   LOCAL'))
 }
 function finish(){
   btn('back',z('返回','Back'),back)
   btn('archive',z('图鉴备份','Backup'),backup)
   focus()
 }
 function open(which=0,selected=-1,refocus=''){
   const p=profile(),done=A.badges(p),meter=A.meters(p),count=done.length
   tab=which
   initPage(z('屋顶图鉴','Field album'))
   const banner=el('div','','panorama')
   const c=el('canvas')
   try{art.garden(c,p,count)}catch{c.hidden=true}
   banner.append(c,el('b',z('成就 ','Badges ')+count+'/12   ·   '+z('花种 ','Blooms ')+p.blooms.length+'/4'))
   body.append(banner)
   const tabs=el('div','','shelves')
   titles.forEach((t,i)=>{
     const name=tabNames[i],list=A.lists[name]
     const b=el('button',t)
     b.dataset.shelf=name;b.setAttribute('aria-pressed',String(i===tab))
     b.append(el('small',i?p[name].length+'/'+list.length:count+'/12'))
     tabs.append(bind(b,()=>open(i,-1,'[data-shelf="'+name+'"]')))
   })
   body.append(tabs)
   let cards
   if(tab===0)cards=medals.map(([id,t,how],i)=>({id,t,how,ok:done.includes(i),hint:meter[i].join('/')}))
   if(tab===1)cards=A.lists.stamps.map(key=>{
     const [id,t,lore]=guests[key],ok=p.stamps.includes(key)
     const how=key==='pup'?z('让小蚁认得的那位伙伴停在粉星上。','Bring the requested friend to the star.'):mission({friend:0},key)
     return {id,t,how,ok,key,lore:ok?lore:''}
   })
   if(tab===2)cards=A.lists.pairs.map(key=>({id:+key[0],second:+key[1],t:combos[key][0],how:combos[key][1],ok:p.pairs.includes(key),key}))
   if(tab===3)cards=A.lists.endings.map((key,i)=>({id:[25,16,12][i],t:p.endings.includes(key)?ends[key][0]:z('未读故事','Unread'),how:endingRules[i],ok:p.endings.includes(key),key,lore:p.endings.includes(key)?ends[key][1]:''}))
   pick=selected<0?Math.max(0,cards.findIndex(x=>!x.ok)):selected
   const grid=el('div','','specimens')
   grid.dataset.grid=tabNames[tab]
   cards.forEach(({id,second,t,ok,key},i)=>{
     const b=el('button','',ok?'known':'unknown')
     b.dataset.item=key??i
     b.setAttribute('aria-pressed',String(pick===i))
     b.setAttribute('aria-label',t+(ok?z(' 已点亮',' earned'):z(' 未点亮',' locked')))
     const pics=el('div','','portrait')
     for(const token of second===undefined?[id]:[id,second]){
       const face=el('canvas');icon(face,token);pics.append(face)
     }
     b.append(pics,el('span',tab===1?z(['橘子','蜻蜓','小蚁','蘑菇屋','蝴蝶','星盖','青蛙','水豚','双鸦','陆龟'],['Cat','Dragonfly','Ant','House','Butterfly','Cap','Frog','Capybara','Ravens','Turtle'])[i]:t))
     if(ok)b.append(el('i','✓'))
     grid.append(bind(b,()=>open(tab,i,'[data-item="'+b.dataset.item+'"]')))
   })
   body.append(grid)
   const it=cards[pick],desc=el('div','','catalogue')
   const label=el('b',it.t+'  ·  '+(it.ok?z('已点亮','Earned'):it.hint||z('待收集','Missing')))
   desc.append(label,el('span',it.how))
   if(it.lore)desc.append(el('span',it.lore,'flavour'))
   if(!tab&&pick===4)desc.append(el('span',flowerNames.map((x,i)=>(p.blooms.includes(i)?'✿ ':'○ ')+x).join('  '),'flavour'))
   if(!tab&&pick===9)desc.append(el('span',A.lists.gear.map(k=>(p.gear.includes(k)?'✓ ':'○ ')+gear[k][0]).join('  '),'flavour'))
   body.append(desc)
   if(tab===0){
     const colors=el('div','','trails')
     const chips=el('div','','swatches')
     styles.forEach((name,i)=>{
       const b=el('button',name);b.dataset.dye=i;b.disabled=count<A.thresholds[i]
       b.setAttribute('aria-pressed',String(i===p.style))
       b.style.setProperty('--dye',art.inks[i])
       if(b.disabled)b.append(el('small','★'+A.thresholds[i]))
       if(i===p.style)b.append(el('small','✓'))
       chips.append(bind(b,()=>{commit({...p,style:i});open(tab,pick,'[data-dye="'+i+'"]')}))
     })
     colors.append(el('b',z('传种光迹','Throw glow')),chips);body.append(colors)
   }
   if(tab===1){
     const found=A.hunt(it.key,random())
     if(found){
       const text=z('去第 ','Meet at stop ')+(found.room+1)+z(' 站找它','')
       btn('hunt',text,()=>request(found.seed,()=>open(tab,pick)),true)
       desc.append(el('small',z('开启含这位街坊的新路线，从第一站出发。','Start a new route from stop 1 with this neighbour.')))
     }
   }
   finish()
   if(refocus){
     body.querySelector(refocus)?.focus({preventScroll:true})
     if(refocus.startsWith('[data-item'))desc.scrollIntoView({block:'nearest'})
     if(refocus.startsWith('[data-dye'))body.querySelector('.trails')?.scrollIntoView({block:'nearest'})
   }
 }
 function backup(){
   initPage(z('图鉴备份','Album backup'))
   const close=()=>open(tab,pick)
   const tip=el('p',z('只保存花种、成就、图鉴收藏和光迹。文件由你保管，不含路线进度或个人信息。','Save your blooms, badges, album and glow locally. No current route or personal info.'))
   body.append(tip)
   btn('export',z('保存到文件','Save a copy'),()=>{
     const a=el('a')
     a.href=URL.createObjectURL(new Blob([A.pack(profile())],{type:'application/json'}))
     a.download='afterglow-garden.json';a.click()
     setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   },true)
   const f=el('input')
   f.type='file';f.accept='.json,application/json';f.hidden=true
   body.append(f)
   f.onchange=async()=>{
     const file=f.files?.[0];if(!file)return
     let parsed=null
     try{if(file.size<=4096)parsed=A.unpack(await file.text())}catch{}
     if(!pop.open||!f.isConnected)return
     f.value=''
     if(!parsed){tip.textContent=z('读不到这份图鉴。已有收藏已保留。','Invalid file. Current collection preserved.');return}
     const a=A.merge(profile(),parsed)
     initPage(z('合并收藏？','Merge collections?'))
     body.append(el('p',z('合并后，成就 ','After merging, badges ')+A.badges(a).length+'/12 · '+z('街坊 ','Friends ')+a.stamps.length+'/10'))
     body.append(el('p',z('保留当前旅程、已选光迹和全部收藏。','Your trip, equipped glow and existing finds stay intact.')))
     btn('merge',z('合并到本机','Merge locally'),()=>{commit(a);close()},true)
     btn('cancel',z('取消','Cancel'),backup);focus()
   }
   btn('import',z('读取备份','Load a copy'),()=>f.click())
   btn('back',z('返回','Back'),close);focus()
 }
 return {open,medals}
}
